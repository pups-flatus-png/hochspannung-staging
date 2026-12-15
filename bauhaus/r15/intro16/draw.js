/* The replica's renderer. Coordinates are the reference film's own pixels (1311×603, y down, origin top left);
   z is height towards the viewer. Painter's order. Soft shadows are silhouettes, blurred at two widths.
   The stage may be taller than the film (iPad): the film stays centred and keeps its width. */
export const RW = 1311, RH = 603, CX = 655.5, CY = 301.5, D = 520; /* camera height: a cube beside the centre shows one side */

export const rgb = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export const P = { paper: rgb('#F7EAE1'), red: rgb('#E5212D'), blue: rgb('#1B60DF'), yellow: rgb('#F6B712'), black: rgb('#0E0C0D'), ivory: rgb('#EDE2D8'), line: rgb('#141112') };
export const mix = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p);
/* screen position of a point at height z */
export const persp = (x, y, z, Dc = D) => { const k = Dc / (Dc - z); return [CX + (x - CX) * k, CY + (y - CY) * k]; };

const VS = `#version 300 es
layout(location=0) in vec2 p; layout(location=1) in vec4 c; layout(location=2) in vec4 u; uniform vec4 uView; out vec4 vC; out vec4 vU;
void main(){ vC=c; vU=u; gl_Position=vec4(p.x*uView.x+uView.z, p.y*uView.y+uView.w, 0, 1); }`;
/* vU: uv inside a ball, shading 0 (flat disc) … 1 (sphere), softness; uv = (9,9) for flat polygons */
const FS = `#version 300 es
precision highp float; in vec4 vC; in vec4 vU; out vec4 o; uniform float uG;
void main(){
  float gr = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) - .5; /* a fixed microtexture, like pigment in ceramic */
  if (vU.x > 5.) { o = vec4(vC.rgb * (1. + gr * uG) * vC.a, vC.a); return; }
  float r = length(vU.xy), e = max(vU.w, fwidth(r) * 1.2), a = vC.a * (1. - smoothstep(1. - e, 1. + e * .5, r)); if (a <= 0.) discard;
  vec3 n = vec3(vU.x, vU.y, sqrt(max(0., 1. - min(1., r * r))));
  float d = dot(n, normalize(vec3(.62, -.3, .72)));
  float k = mix(1., .2 + .78 * smoothstep(-.4, 1., d), vU.z);
  vec3 col = vC.rgb * k + vU.z * .07 * pow(max(0., d), 6.);
  o = vec4(col * (1. + gr * uG) * a, a);
}`;
const QVS = `#version 300 es
layout(location=0) in vec2 p; out vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0, 1); }`;
const BLUR = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D t; uniform vec2 d;
void main(){ float s = 0., w = 0.; for (int i = -12; i <= 12; i++) { float g = exp(-float(i*i) / 40.); s += texture(t, v + d * float(i)).r * g; w += g; } o = vec4(s / w); }`;
const COMP = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D a, b;
void main(){ float s = min(.92, texture(a, v).r * .7 + texture(b, v).r * .55); o = vec4(vec3(.155, .12, .115) * s, s); }`;

export function createDraw(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) throw new Error('This browser has no 3D (WebGL2).');
  const prog = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return { p, u: (n) => gl.getUniformLocation(p, n) };
  };
  const main = prog(VS, FS), blur = prog(QVS, BLUR), comp = prog(QVS, COMP);
  const vao = gl.createVertexArray(), vbo = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  [[0, 2, 0], [1, 4, 8], [2, 4, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); });
  const qvao = gl.createVertexArray(), qbo = gl.createBuffer(); gl.bindVertexArray(qvao); gl.bindBuffer(gl.ARRAY_BUFFER, qbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const SW = 384; let SH = 240;
  const target = () => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, SW, SH, 0, gl.RED, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f }; };
  let soft, near, tmp;

  /* the four buckets of a frame: ground polygons, two shadow layers, solids */
  let ground = [], shFar = [], shNear = [], solid = [], into = ground;
  let zoom = 1, view = [0, 0, 0, 0], sx = 0, sy = 0;
  const Z = (x, y) => [CX + (x - CX) * zoom + sx, CY + (y - CY) * zoom + sy];
  const shift = (x = 0, y = 0) => { sx = x; sy = y; }; /* the world slides under a fixed camera */
  const vert = (list, x, y, c, a, u) => { const [px, py] = Z(x, y); list.push(px, py, c[0], c[1], c[2], a, u ? u[0] : 9, u ? u[1] : 9, u ? u[2] : 0, u ? u[3] : 0); };
  /* a convex polygon; cols: one colour or one per corner */
  function poly(pts, cols, a = 1, list = into) {
    if (a <= 0) return;
    const many = Array.isArray(cols[0]);
    for (let i = 1; i < pts.length - 1; i++) for (const j of [0, i, i + 1]) vert(list, pts[j][0], pts[j][1], many ? cols[j] : cols, a);
  }
  const rect = (x, y, w, h, c, a = 1) => { if (w > 0 && h > 0) poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, a); };
  function line(x0, y0, x1, y1, w, c = P.line, a = 1) {
    const l = Math.hypot(x1 - x0, y1 - y0); if (l < .5 || w <= 0) return;
    const nx = -(y1 - y0) / l * w / 2, ny = (x1 - x0) / l * w / 2;
    poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c, a);
  }
  const frame = (x0, y0, x1, y1, w, c, a) => { line(x0 - w / 2, y0, x1 + w / 2, y0, w, c, a); line(x1, y0, x1, y1, w, c, a); line(x1 + w / 2, y1, x0 - w / 2, y1, w, c, a); line(x0, y1, x0, y0, w, c, a); };
  /* a hairline arc; angles in degrees, anticlockwise from the right */
  function arc(x, y, r, a0, a1, w, c = P.line, a = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 3)), at = (i, rr) => { const t = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [x + Math.cos(t) * rr, y - Math.sin(t) * rr]; };
    for (let i = 0; i < n; i++) poly([at(i, r - w / 2), at(i + 1, r - w / 2), at(i + 1, r + w / 2), at(i, r + w / 2)], c, a);
  }
  /* a flat disc (shade 0) or a sphere (shade 1); softness is the lens */
  function ball(x, y, r, c, shade = 1, softness = 0, a = 1) {
    if (r <= .5 || a <= 0) return;
    const e = softness / r, R = r * (1 + e + 2 / r);
    const k = R / r;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) vert(into, x + i * R, y + j * R, c, a, [i * k, j * k, shade, e]);
  }

  /* ---------- shadows: a silhouette thrown towards the lower left, more spread the higher its caster ---------- */
  const SX = -.74, SY = .5, OX = -8, OY = 5.5; /* light from the upper right: the shadow falls to the lower left and nowhere else */
  const hull = (pts) => { const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (l) => { const h = []; for (const p of l) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(s), ...half(s.reverse())]; };
  /* pts3: points of a solid as x, y, z (height); the shadow is the hull of where they touch the sheet and where the light throws them */
  function cast(pts3, strength = 1, hmax = 40) {
    if (strength <= 0) return;
    const k = Math.min(1, strength), far = pts3.map(([x, y, z]) => [x + SX * z * 1.4 + OX, y + SY * z * 1.4 + OY]), base = pts3.map(([x, y]) => [x + OX, y + OY]);
    poly(hull([...base, ...far]), [1, 1, 1], k * Math.min(1, .35 + hmax / 90), shFar);
    poly(hull([...pts3.map(([x, y]) => [x, y]), ...pts3.map(([x, y, z]) => [x + SX * z * .5, y + SY * z * .5])]), [1, 1, 1], k * Math.min(1, hmax / 40), shNear);
  }
  function shadow(pts, height, strength = 1) { if (strength > 0 && height > .5) cast([...pts.map(([x, y]) => [x, y, 0]), ...pts.map(([x, y]) => [x, y, height])], strength, height); }
  const circle = (x, y, r, n = 24) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.2832) * r, y + Math.sin(i / n * 6.2832) * r]);

  /* a box standing on the sheet: footprint x, y (centre), w × h, from z0 to z1; faces: top, right, left, up, down */
  function box(x, y, w, h, z0, z1, f, o = {}) {
    const a = o.a ?? 1, q = (z) => [persp(x - w / 2, y - h / 2, z), persp(x + w / 2, y - h / 2, z), persp(x + w / 2, y + h / 2, z), persp(x - w / 2, y + h / 2, z)];
    const t = q(z1), b = q(z0);
    if (o.shadow !== 0) shadow([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], z1 * .9, o.shadow ?? 1);
    if (x + w / 2 < CX) poly([t[1], b[1], b[2], t[2]], f.right, a);
    if (x - w / 2 > CX) poly([b[0], t[0], t[3], b[3]], f.left, a);
    if (y + h / 2 < CY) poly([t[3], t[2], b[2], b[3]], f.down, a);
    if (y - h / 2 > CY) poly([b[0], b[1], t[1], t[0]], f.up, a);
    poly(t, f.top, a);
    return t;
  }

    /* a cube of side s that stands with its footprint centred on (cx, cy) and has tipped th radians over its bottom right edge */
  function cube(cx, cy, s, th, f, o = {}) {
    const Dc = o.D ?? D, a = o.a ?? 1, c = Math.cos(th), sn = Math.sin(th), h = s / 2, cam = [CX, CY, Dc];
    const W = (dx, dy, z) => { const rx = dx - h; return [cx + h + rx * c + z * sn, cy + dy, -rx * sn + z * c]; };
    const FACES = [[[-h, -h, s], [h, -h, s], [h, h, s], [-h, h, s], [0, 0, 1]], [[h, -h, 0], [h, h, 0], [h, h, s], [h, -h, s], [1, 0, 0]], [[-h, -h, 0], [-h, -h, s], [-h, h, s], [-h, h, 0], [-1, 0, 0]],
      [[-h, -h, 0], [h, -h, 0], [h, -h, s], [-h, -h, s], [0, -1, 0]], [[-h, h, 0], [-h, h, s], [h, h, s], [h, h, 0], [0, 1, 0]], [[-h, -h, 0], [h, -h, 0], [h, h, 0], [-h, h, 0], [0, 0, -1]]];
    const faces = [], all = [];
    for (const fc of FACES) {
      const v = fc.slice(0, 4).map(([dx, dy, z]) => W(dx, dy, z)); all.push(...v);
      const [nx, ny, nz] = fc[4], n = [nx * c + nz * sn, ny, -nx * sn + nz * c], m = [0, 1, 2].map(i => (v[0][i] + v[1][i] + v[2][i] + v[3][i]) / 4);
      if (m[2] >= Dc - 5 || n[0] * (cam[0] - m[0]) + n[1] * (cam[1] - m[1]) + n[2] * (cam[2] - m[2]) <= 0) continue;
      const w = [Math.max(0, n[2]), Math.max(0, n[0]), Math.max(0, -n[0]), Math.max(0, -n[1]), Math.max(0, n[1])], tot = w.reduce((p, q) => p + q, 0) || 1, cols = [f.top, f.right, f.left, f.up, f.down];
      faces.push({ z: m[2], pts: v.map(p => persp(p[0], p[1], p[2], Dc)), col: [0, 1, 2].map(i => cols.reduce((p, cc, j) => p + cc[i] * w[j], 0) / tot) });
    }
    if (o.shadow !== 0) cast(all.map(p => [p[0], p[1], Math.max(0, p[2])]), o.shadow ?? 1, Math.max(...all.map(p => p[2])) * .9);
    faces.sort((p, q) => p.z - q.z).forEach((fc) => poly(fc.pts, fc.col, a));
  }

  /* a quarter sphere towards the viewer: the half of a dome on one side of the line at angle th (degrees) */
  function dome(x, y, r, th, c, tilt = 0, a = 1) {
    if (r <= 1 || a <= 0) return;
    const NA = 40, NB = 14, ct = Math.cos(tilt), st = Math.sin(tilt);
    const L = [.6, .34, .72];
    const at = (i, j) => { const psi = (th + 180 * i / NA) * Math.PI / 180, phi = j / NB * Math.PI / 2; let px = Math.sin(phi) * Math.cos(psi), py = Math.sin(phi) * Math.sin(psi), pz = Math.cos(phi);
      const qx = px * ct + pz * st, qz = -px * st + pz * ct; const d = Math.max(0, qx * L[0] + py * L[1] + qz * L[2]);
      return { p: [x + qx * r, y - py * r], c: c.map(v => Math.min(1, v * (.3 + .86 * d) + .05 * d ** 8)) }; };
    for (let j = NB - 1; j >= 0; j--) for (let i = 0; i < NA; i++) { const v = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; poly(v.map(q => q.p), v.map(q => q.c), a); }
  }

  function begin(z = 1) { ground = []; shFar = []; shNear = []; solid = []; into = ground; zoom = z; sx = sy = 0; }
  const onGround = () => into = ground, above = () => into = solid;

  const run = (list) => { if (!list.length) return; gl.useProgram(main.p); gl.uniform4fv(main.u('uView'), view); gl.uniform1f(main.u('uG'), .05); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLES, 0, list.length / 10); };
  const quad = (p, fb, w, h, set) => { gl.useProgram(p.p); set(p); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, h); gl.bindVertexArray(qvao); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const tex = (unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); };

  /* clear = null leaves the canvas see-through (the hand-over to the board) */
  function end(clear = P.paper, shadows = true) {
    const w = canvas.width, h = canvas.height, s = w / RW;
    view = [2 * s / w, -2 * s / h, -1, 2 * (CY * s) / h]; /* film width fills the stage; film centre on stage centre */
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (shadows) {
      const sh = Math.round(SW * h / w); if (!soft || sh !== SH) { [soft, near, tmp].forEach(t => { if (t) { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); } }); SH = sh; soft = target(); near = target(); tmp = target(); }
      for (const [t, list, spread] of [[soft, shFar, 1.9], [near, shNear, .7]]) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.viewport(0, 0, SW, SH); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); run(list);
        gl.disable(gl.BLEND);
        for (const pass of [0, 1]) { const from = pass ? tmp : t, to = pass ? t : tmp;
          quad(blur, to.f, SW, SH, (p) => { tex(0, from.t); gl.uniform1i(p.u('t'), 0); gl.uniform2f(p.u('d'), pass ? 0 : spread / SW, pass ? spread / SH : 0); }); }
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h);
    gl.clearColor(...(clear || [0, 0, 0]), clear ? 1 : 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND);
    run(ground);
    if (shadows) quad(comp, null, w, h, (p) => { tex(0, soft.t); tex(1, near.t); gl.uniform1i(p.u('a'), 0); gl.uniform1i(p.u('b'), 1); });
    run(solid);
  }

  return { gl, begin, end, onGround, above, poly, rect, line, frame, arc, ball, box, cube, dome, shadow, cast, circle, shift };
}
