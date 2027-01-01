/* "The model": the board rebuilt as an architect's model, for the Atelier only (exhibits V7, N3, N4, E3, E4). Nothing in the game loads this.
   Three ideas carry it:
   - one euro, one plate: a connection is made of as many plates as it costs, and each plate paid for turns over to its owner's colour;
   - the roof is the mark: a building's footprint is its company's shape, so ownership reads from above without a floating icon;
   - the picture develops: a board game mostly stands still. While something moves, light is approximated; as soon as the table rests, the renderer adds up
     SAMPLES views, each lit from another point of the window and the sky, through another point of the lens. The result is true area shadow, true
     occlusion, true depth of field, and then it stops drawing altogether.
   Immediate mode: scene(draw) is called for every drawn frame and pushes instances; only plain state objects are animated. */
import { earcut } from '../../studio/geo.js';

const SAMPLES = 96, TABLE = -.42, SUNK = -.24, V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm: (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); } };
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const look = (e, t, up) => { const z = V.nrm(V.sub(e, t)), x = V.nrm(V.cross(up, z)), y = V.cross(z, x); return { m: [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1], x, y, z }; };
const ortho = (r, n, f) => [1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1];
export const lin = (h) => [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });

/* ---------- the country: cities, land and one slab per region, cut with straight tools ---------- */
const dp = (p, eps) => { const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1; const st = [[0, p.length - 1]];
  while (st.length) { const [a, b] = st.pop(), [ax, az] = p[a], [bx, bz] = p[b], L = Math.hypot(bx - ax, bz - az); let md = 0, mi = -1;
    for (let i = a + 1; i < b; i++) { const d = L < 1e-6 ? Math.hypot(p[i][0] - ax, p[i][1] - az) : Math.abs((bx - ax) * (az - p[i][1]) - (ax - p[i][0]) * (bz - az)) / L; if (d > md) { md = d; mi = i; } }
    if (md > eps) { keep[mi] = 1; st.push([a, mi], [mi, b]); } } return p.filter((_, i) => keep[i]); };
const area = (p) => p.reduce((s, [x, z], i) => { const [u, w] = p[(i + 1) % p.length]; return s + x * w - u * z; }, 0) / 2;
export function country(DE, islands) {
  const ids = DE.cities.map((c) => c.id), G0 = Object.fromEntries(DE.cities.map((c) => [c.id, [c.x, c.y]])), len = DE.edges.map(([a, b]) => Math.hypot(G0[a][0] - G0[b][0], G0[a][1] - G0[b][1])).sort((a, b) => a - b);
  const k = 1.42 / len[len.length >> 1], A = Object.fromEntries(ids.map((i) => [i, G0[i].map((v) => v * k)])), P = Object.fromEntries(ids.map((i) => [i, [...A[i]]]));
  /* long links give, short ones hold: the pieces can be large without the shape of the country going */
  const E0 = DE.edges.map(([a, b]) => [a, b, Math.hypot(A[a][0] - A[b][0], A[a][1] - A[b][1])]), T = E0.map((e) => 1.25 * (e[2] / 1.25) ** .62);
  for (let n = 0; n < 400; n++) { E0.forEach(([a, b], j) => { const p = P[a], q = P[b], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1e-6, f = (l - T[j]) / l * .08; p[0] += dx * f; p[1] += dz * f; q[0] -= dx * f; q[1] -= dz * f; });
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const p = P[ids[i]], q = P[ids[j]], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1e-6; if (l < 1.02) { const f = (1.02 - l) / l * .3; p[0] -= dx * f; p[1] -= dz * f; q[0] += dx * f; q[1] += dz * f; } } }
  const mean = (Q) => [0, 1].map((n) => ids.reduce((s, i) => s + Q[i][n], 0) / ids.length), ma = mean(A), mp = mean(P); let sa = 0, sd = 0; ids.forEach((i) => { const x = A[i][0] - ma[0], z = A[i][1] - ma[1]; sa += x * (P[i][0] - mp[0]) + z * (P[i][1] - mp[1]); sd += x * x + z * z; }); const sc = sa / sd;
  const warp = ([x, y]) => { x *= k; y *= k; let w = 0, dx = 0, dz = 0; for (const i of ids) { const g = 1 / ((A[i][0] - x) ** 2 + (A[i][1] - y) ** 2 + .6) ** 2; w += g; dx += (P[i][0] - mp[0] - sc * (A[i][0] - ma[0])) * g; dz += (P[i][1] - mp[1] - sc * (A[i][1] - ma[1])) * g; } return [sc * (x - ma[0]) + dx / w, sc * (y - ma[1]) + dz / w]; };
  ids.forEach((i) => { P[i][0] -= mp[0]; P[i][1] -= mp[1]; }); mp.fill(0);
  const land = islands ? [] : DE.land.map((p) => (p.length > 1 && p[0][0] === p.at(-1)[0] && p[0][1] === p.at(-1)[1] ? p.slice(0, -1) : p)).filter((p) => p.length > 3).map((p) => { const q = p.map(warp), h = q.length >> 1; return [...dp(q.slice(0, h + 1), .13), ...dp([...q.slice(h), q[0]], .13).slice(1, -1)]; }).filter((p) => p.length > 3 && Math.abs(area(p)) > .12);
  /* raster: land coverage, joined by a square of ground under every city, then nearest city gives the region (the game's own rule) */
  const all = [...land.flat(), ...ids.map((i) => P[i])], x0 = Math.min(...all.map((p) => p[0])) - .7, x1 = Math.max(...all.map((p) => p[0])) + .7, z0 = Math.min(...all.map((p) => p[1])) - .7, z1 = Math.max(...all.map((p) => p[1])) + .7, C = Math.max(x1 - x0, z1 - z0) / 760, NX = Math.ceil((x1 - x0) / C) + 1, NZ = Math.ceil((z1 - z0) / C) + 1;
  const cv = Object.assign(document.createElement('canvas'), { width: NX, height: NZ }), cx = cv.getContext('2d', { willReadFrequently: true }), at = ([x, z]) => [(x - x0) / C + .5, (z - z0) / C + .5];
  cx.beginPath(); land.forEach((p) => { p.map(at).forEach((q, i) => cx[i ? 'lineTo' : 'moveTo'](...q)); cx.closePath(); }); cx.fill('nonzero'); ids.forEach((i) => { const [x, z] = at(P[i]), h = .5 / C; cx.fillRect(x - h, z - h, 2 * h, 2 * h); });
  const px = cx.getImageData(0, 0, NX, NZ).data, REG = Object.keys(DE.regions), cs = DE.cities.map((c) => [...P[c.id], REG.indexOf(c.reg)]), cov = new Float32Array(NX * NZ), own = new Int8Array(NX * NZ), brd = REG.map(() => new Float32Array(NX * NZ));
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const n = j * NX + i, x = x0 + i * C, z = z0 + j * C; cov[n] = (px[n * 4 + 3] / 255 - .5) * C; const b = REG.map(() => [1e9, null]); for (const c of cs) { const d = (c[0] - x) ** 2 + (c[1] - z) ** 2; if (d < b[c[2]][0]) b[c[2]] = [d, c]; }
    const o = b.reduce((m, v, r) => (v[0] < b[m][0] ? r : m), 0); own[n] = o; REG.forEach((_, r) => { let s = 1e9; b.forEach((v, q) => { if (q === r || !v[1] || !b[r][1]) return; s = Math.min(s, (v[0] - b[r][0]) / (2 * Math.hypot(v[1][0] - b[r][1][0], v[1][1] - b[r][1][1]) || 1)); }); brd[r][n] = s; }); }
  const loops = (r, t) => { const f = brd[r].map((v, n) => Math.min(cov[n], v - t)), nb = new Map(), pt = new Map(), join = (a, b) => { (nb.get(a) ?? nb.set(a, []).get(a)).push(b); (nb.get(b) ?? nb.set(b, []).get(b)).push(a); };
    const e = (i, j, v) => { const id = (j * NX + i) * 2 + v; if (!pt.has(id)) { const a = f[j * NX + i], b = v ? f[(j + 1) * NX + i] : f[j * NX + i + 1], q = a / (a - b); pt.set(id, [x0 + (i + (v ? 0 : q)) * C, z0 + (j + (v ? q : 0)) * C]); } return id; };
    for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = f[j * NX + i] > 0, b = f[j * NX + i + 1] > 0, c = f[(j + 1) * NX + i + 1] > 0, d = f[(j + 1) * NX + i] > 0, s = [a !== b && e(i, j, 0), b !== c && e(i + 1, j, 1), d !== c && e(i, j + 1, 0), a !== d && e(i, j, 1)]; if (a !== b && b !== c && c !== d) { join(s[0], a ? s[3] : s[1]); join(s[2], a ? s[1] : s[3]); } else { const u = s.filter((v) => v !== false); if (u.length === 2) join(u[0], u[1]); } }
    const seen = new Set(), out = []; for (const s of nb.keys()) { if (seen.has(s)) continue; const L = []; let prev = -1, cur = s; while (cur !== undefined && !seen.has(cur)) { seen.add(cur); L.push(pt.get(cur)); const [a, b] = nb.get(cur); const nx = a !== prev ? a : b; prev = cur; cur = nx; } if (L.length > 8) { const h = L.length >> 1, q = [...dp(L.slice(0, h + 1), C * .55), ...dp([...L.slice(h), L[0]], C * .55).slice(1, -1)]; if (q.length > 2 && Math.abs(area(q)) > .05) out.push(q); } } return out; };
  const inside = (x, z) => { const n = Math.round((z - z0) / C) * NX + Math.round((x - x0) / C); return cov[n] > 0; };
  const regs = REG.map((id, r) => { const cc = cs.filter((c) => c[2] === r); return { id, name: DE.regions[id].name, loops: loops(r, .022), c: [cc.reduce((s, c) => s + c[0], 0) / (cc.length || 1), cc.reduce((s, c) => s + c[1], 0) / (cc.length || 1)] }; });
  /* distance to the nearest cut, for the arris the shader rounds: a two-pass chamfer distance is plenty over a few cells */
  const D = new Float32Array(NX * NZ); for (let n = 0; n < D.length; n++) { const v = Math.min(cov[n] >= C * .49 ? 1e3 : cov[n], brd[own[n]][n] - .022); D[n] = v; } const g = 1.41 * C;
  for (let j = 1; j < NZ; j++) for (let i = 1; i < NX - 1; i++) { const n = j * NX + i; D[n] = Math.min(D[n], D[n - 1] + C, D[n - NX] + C, D[n - NX - 1] + g, D[n - NX + 1] + g); } for (let j = NZ - 2; j >= 0; j--) for (let i = NX - 2; i > 0; i--) { const n = j * NX + i; D[n] = Math.min(D[n], D[n + 1] + C, D[n + NX] + C, D[n + NX + 1] + g, D[n + NX - 1] + g); }
  return { P, regs, REG, regOf: Object.fromEntries(DE.cities.map((c) => [c.id, REG.indexOf(c.reg)])), inside, box: [x0, z0, x1, z1], NX, NZ, D };
}

/* ---------- pieces: a prism over any footprint, with an arris that keeps its width whatever the piece's size ---------- */
const ring = (n, a0 = 0, a1 = 2 * Math.PI, r = 1) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [Math.cos(a) * r, Math.sin(a) * r]; });
export const FOOT = { square: [[-.9, -.9], [.9, -.9], [.9, .9], [-.9, .9]], circle: ring(40), diamond: [[0, -1.2], [1.2, 0], [0, 1.2], [-1.2, 0]], semi: [...ring(24, Math.PI, 2 * Math.PI, 1.14), [1.14, 0]].map(([x, z]) => [x, z + .5]), triangle: [[0, -1.18], [1.15, .82], [-1.15, .82]], cross: [[-.38, -1.1], [.38, -1.1], [.38, -.38], [1.1, -.38], [1.1, .38], [.38, .38], [.38, 1.1], [-.38, 1.1], [-.38, .38], [-1.1, .38], [-1.1, -.38], [-.38, -.38]] };
function prism(poly, smooth) { const o = [], n = poly.length, E = poly.map((p, i) => { const q = poly[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; });
  const IN = poly.map((_, i) => { const a = E[(i + n - 1) % n], b = E[i], d = 1 + a[0] * b[0] + a[1] * b[1]; return [-(a[0] + b[0]) / Math.max(.3, d), -(a[1] + b[1]) / Math.max(.3, d)]; }), VN = poly.map((_, i) => V.nrm([-IN[i][0], 0, -IN[i][1]]));
  const v = (p, y, c, cy, N) => o.push(p[0], y, p[1], c[0], cy, c[1], ...N), Z = [0, 0];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, p = poly[i], q = poly[j], F = [E[i][0], 0, E[i][1]], a = smooth ? VN[i] : F, b = smooth ? VN[j] : F, up = (m, s) => V.nrm([m[0], s, m[2]]), quad = (A, B, C, D) => { [A, B, C, A, C, D].forEach((f) => v(...f)); };
    quad([p, 0, Z, 1, a], [p, 1, Z, -1, a], [q, 1, Z, -1, b], [q, 0, Z, 1, b]); quad([p, 1, Z, -1, up(a, 1)], [p, 1, IN[i], 0, up(a, 1)], [q, 1, IN[j], 0, up(b, 1)], [q, 1, Z, -1, up(b, 1)]); quad([p, 0, IN[i], 0, up(a, -1)], [p, 0, Z, 1, up(a, -1)], [q, 0, Z, 1, up(b, -1)], [q, 0, IN[j], 0, up(b, -1)]);
    v([0, 0], 1, Z, 0, [0, 1, 0]); v(q, 1, IN[j], 0, [0, 1, 0]); v(p, 1, IN[i], 0, [0, 1, 0]); v([0, 0], 0, Z, 0, [0, -1, 0]); v(p, 0, IN[i], 0, [0, -1, 0]); v(q, 0, IN[j], 0, [0, -1, 0]); }
  return new Float32Array(o); }
export function slabMesh(loops) { const o = [], v = (x, y, z, N) => o.push(x, y, z, 0, 0, 0, ...N);
  for (const q0 of loops) { const q = area(q0) < 0 ? [...q0].reverse() : q0, n = q.length; for (let i = 0; i < n; i++) { const p = q[i], r = q[(i + 1) % n], l = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1, N = [(r[1] - p[1]) / l, 0, -(r[0] - p[0]) / l]; [[p, 0], [p, 1], [r, 1], [p, 0], [r, 1], [r, 0]].forEach(([a, y]) => v(a[0], y, a[1], N)); }
    for (const t of earcut(q)) { const T = t.map((i) => (Array.isArray(i) ? i : q[i])); T.forEach((a) => v(a[0], 1, a[1], [0, 1, 0])); } } return new Float32Array(o); }

/* ---------- shaders ---------- */
const VS = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aC; layout(location=2) in vec3 aN;
layout(location=3) in vec4 m0; layout(location=4) in vec4 m1; layout(location=5) in vec4 m2; layout(location=6) in vec4 aS; layout(location=7) in vec4 aCol; layout(location=8) in vec4 aM;
uniform mat4 uVP; invariant gl_Position; out vec3 vW, vN, vL; flat out vec4 vCol, vM;
void main(){ vec3 l=aP*aS.xyz+aC*vec3(aS.w); vL=vec3(aP.x,l.y,aP.z); mat3 R=mat3(m0.xyz,m1.xyz,m2.xyz); vW=R*l+vec3(m0.w,m1.w,m2.w); vN=R*aN; vCol=aCol; vM=aM; gl_Position=uVP*vec4(vW,1.); }`;
const NOISE = `float h3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
const FS_TOP = `#version 300 es
precision highp float; in vec3 vW,vN,vL; flat in vec4 vCol,vM; uniform vec3 uSunC; out vec4 o; void main(){ if(vM.x>4.5||vM.z>3.5) discard; o=vec4(vCol.rgb*vCol.a*3.+vCol.rgb*uSunC*.16,vW.y); }`;
const FS_DEPTH = `#version 300 es
precision highp float; flat in vec4 vM; void main(){ if(vM.x>4.5||vM.z>3.5) discard; }`;
/* before the picture: only how far away everything is, so that the long shader runs once for each point and not for what is covered (GM-187) */
const FS_VOR = `#version 300 es
precision highp float; flat in vec4 vM; out vec4 o; void main(){ if(vM.z>3.5) discard; o=vec4(0.); }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2D; in vec3 vW,vN,vL; flat in vec4 vCol,vM; out vec4 o;
uniform sampler2D uSh,uSk,uTop,uSdf,uInk; uniform mat4 uSunVP,uSkyVP; uniform vec3 uSun,uSunC,uSky,uSkyC,uHor,uWinD,uWinC,uEye,uBg; uniform vec4 uBox,uTopB; uniform vec4 uP; /* live 1/still 0, shadow texel, sun size, frame */
uniform float uInkA,uGrain,uFar,uShR; uniform highp sampler2DShadow uShC;
${NOISE}
float slate(vec2 p){ vec2 w=p+.9*vec2(n3(vec3(p*.45,3.)),n3(vec3(p*.45,11.))); float a=n3(vec3(w.x*.38,w.y*1.05,1.))*7.,l=floor(a)+smoothstep(.86,1.,fract(a)); return l*.075+.12*n3(vec3(w.x*3.4,w.y*9.,5.))+.05*n3(vec3(p*24.,9.)); }
float tap(sampler2D s,vec3 q){ return q.z-.0004>texture(s,q.xy).r?0.:1.; }
vec3 toSh(mat4 m,vec3 p){ vec4 q=m*vec4(p,1.); return q.xyz*.5+.5; }
float bil(sampler2D s,vec3 q){ if(max(abs(q.x-.5),abs(q.y-.5))>.495) return 1.; vec2 sz=vec2(textureSize(s,0)),f=fract(q.xy*sz-.5),b=(floor(q.xy*sz-.5)+.5)/sz,t=1./sz; return mix(mix(tap(s,vec3(b,q.z)),tap(s,vec3(b+vec2(t.x,0),q.z)),f.x),mix(tap(s,vec3(b+vec2(0,t.y),q.z)),tap(s,vec3(b+t,q.z)),f.x),f.y); }
/* moving picture: look for what blocks the light, then blur by its distance (contact stays sharp) */
float soft(vec3 q){ if(max(abs(q.x-.5),abs(q.y-.5))>.495) return 1.; float rot=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))*6.283,avg=0.,n=0.; float R=uP.z*.9/uShR;
  int A=uP.x>1.5?6:10,B=uP.x>1.5?9:16; for(int i=0;i<A;i++){ float r=sqrt((float(i)+.5)/float(A)),a=float(i)*2.4+rot; float d=texture(uSh,q.xy+vec2(cos(a),sin(a))*r*R).r; if(d<q.z-.0006){ avg+=d; n+=1.; } } if(n<.5) return 1.;
  float w=clamp((q.z-avg/n)*40.*uP.z/uShR,1.2/float(textureSize(uSh,0).x),R),s=0.; for(int i=0;i<B;i++){ float r=sqrt((float(i)+.5)/float(B)),a=float(i)*2.4+rot; s+=texture(uShC,vec3(q.xy+vec2(cos(a),sin(a))*r*w,q.z-.0004)); } return s/float(B); }
void main(){ vec3 N=normalize(vN),E=normalize(uEye-vW),A=vCol.rgb; float id=vM.x,rough=.62,spec=.035; vec3 em=vec3(0.);
  if(id>4.5){ vec3 c=A*vCol.a; o=vec4(mix(c,uBg,vM.y),1.); return; } /* the disc behind the country: paint, not light */
  float g=n3(vW*vec3(46.,46.,46.)),f=n3(vW*170.),fl=smoothstep(.80,.86,n3(vW*23.+7.));
  if(id<-.5){ /* honed slate: thin layers that end in soft edges, a long fine grain, a cool and a warm vein */
    vec2 q=vW.xz; float e=.012; float s0=slate(q); N=normalize(N+(N.y>.5?vec3(slate(q-vec2(e,0.))-slate(q+vec2(e,0.)),0.,slate(q-vec2(0.,e))-slate(q+vec2(0.,e))):vec3(0.))*1.15*uGrain);
    float cl=n3(vec3(q.x*.42+3.,2.,q.y*.9)),st=n3(vec3(q.x*5.+cl*4.,4.,q.y*46.)); A*=1.+uGrain*((s0-.5)*.34+(st-.5)*.20+(f-.5)*.16); A=mix(A,A*vec3(1.14,1.03,.88),smoothstep(.56,.84,cl)*.55*uGrain); A+=vec3(.05,.052,.05)*step(.965,h3(floor(vW*62.)))*uGrain*.5; rough=.50+.16*st; spec=.060; }
  else if(id<.5){ /* stone composite: a cloudy body, fine grain, a few dark and light flecks, a rounded arris at every cut */
    float cl=n3(vW*vec3(2.1,5.,2.1))*.6+n3(vW*vec3(6.3,9.,6.3))*.4; A*=1.+uGrain*((cl-.5)*.16+(g-.5)*.10+(f-.5)*.10); A=mix(A,A*mix(.72,1.22,step(.5,h3(floor(vW*23.)))),fl*.34*uGrain);
    if(N.y>.5&&vM.y<.5){ vec2 uv=(vW.xz-uBox.xy)*uBox.zw; vec2 e=vec2(uBox.z,uBox.w)*.02; float d=texture(uSdf,uv).r*.25; vec2 gr=vec2(texture(uSdf,uv+vec2(e.x,0)).r-texture(uSdf,uv-vec2(e.x,0)).r,texture(uSdf,uv+vec2(0,e.y)).r-texture(uSdf,uv-vec2(0,e.y)).r);
      float b=1.-smoothstep(.0,.038,d); if(length(gr)>1e-3) N=normalize(N+vec3(-normalize(gr).x,0.,-normalize(gr).y)*b*.85); A*=1.+.10*b;
      float ink=texture(uInk,uv).r*min(uInkA,1.); A=mix(A,vec3(.014,.013,.012)+step(dot(vCol.rgb,vec3(.33)),.16)*vec3(.5,.49,.46),ink*.82); }
    N=normalize(N+(vec3(n3(vW*90.),n3(vW*90.+9.),n3(vW*90.+17.))-.5)*.10*uGrain); rough=.78; spec=.028; }
  else if(id<1.5){ A*=1.+uGrain*((n3(vW*vec3(.7,1.,.7))-.5)*.10+(f-.5)*.07); rough=.9; spec=.02; }
  else if(id<2.5){ A*=1.+uGrain*((g-.5)*.05+(f-.5)*.05); N=normalize(N+(vec3(n3(vW*60.),n3(vW*60.+9.),n3(vW*60.+17.))-.5)*.035*uGrain); rough=.42; spec=.045; }
  else if(id<3.5){ A=vec3(.018,.02,.024); rough=.16; spec=.06; em=vec3(1.,.60,.24)*vCol.a; }
  else if(id>4.2){ /* satin metal, turned or brushed: a dark body that lives from what it mirrors */ float br=n3(vW*vec3(18.,240.,240.)); rough=.30; spec=.55; vec3 r=reflect(-E,N); em=A*(mix(uHor*.35,uSkyC*1.5+uWinC*.6,smoothstep(-.25,.9,r.y))+uWinC*1.6*pow(max(dot(r,uWinD)*.5+.5,0.),6.))*(.88+.24*br); A*=.34; }
  else { rough=.36; spec=.05; A*=1.+uGrain*(f-.5)*.08; }
  if(vM.z>3.5){ if(texture(uInk,(vec2(mod(vM.w,8.),floor(vM.w/8.))+vL.xz+.5)/8.).r<.5) discard; A=mix(vM.z>4.5?vec3(.80,.78,.72):vec3(.014,.013,.012),vM.z>4.5?vec3(.16,.18,.20):vec3(.30,.285,.25),vM.y); } /* 4, 5: lettering alone, dark or white, without the plate it was printed on */
  else if(vM.z>.5&&N.y>(vM.z>1.5?.25:.9)){ vec2 iu=vM.z>1.5?(vec2(mod(vM.w,8.),floor(vM.w/8.))+clamp(vL.xz+.5,.004,.996))/8.:(vW.xz-uBox.xy)*uBox.zw; A=mix(A,vec3(.014,.013,.012),texture(uInk,iu).r*min(uInkA,1.)); } /* 1: printed where it lies; 2: printed on the piece itself, from its own cell, so it travels along */
  if(id>1.5&&(id<2.5||(id>3.5&&id<4.2))) em=vCol.rgb*vCol.a;
  if(uInkA>1.5&&id>1.5&&id<2.5&&vM.z<.5&&vCol.a<.01){ /* L.ink 2: coloured parts are matt ceramic, pigmented through, with a soft bloom at the grazing edge */ float hi=max(vCol.r,max(vCol.g,vCol.b)),sat=(hi-min(vCol.r,min(vCol.g,vCol.b)))/max(hi,.001);
    if(sat>.45){ float f1=n3(vW*60.),wk=n3(vW*2.4),gl=pow(1.-max(dot(N,E),0.),3.); A*=.88*(1.+(f1-.5)*.12+(wk-.5)*.14); A+=vec3(.045)*gl; rough=.48; spec=.080; N=normalize(N+(vec3(n3(vW*46.),n3(vW*46.+9.),n3(vW*46.+17.))-.5)*.06); } }
  vec3 off=vW+N*.018; vec2 tu=(vW.xz-uTopB.xy)*uTopB.zw; float ndl=max(dot(N,uSun),0.),sh=ndl<=0.?0.:uP.x>.5?soft(toSh(uSunVP,off)):bil(uSh,toSh(uSunVP,off));
  vec3 bounce=vec3(0.); float occ=0.; for(int i=0;i<4;i++){ float r=.09*exp2(float(i)),lod=log2(r*uTopB.z*1536.)+.3; vec4 t=textureLod(uTop,tu+N.xz*r*1.1*uTopB.zw,lod); bounce+=t.rgb*(i<3?.34:.5); occ+=clamp((t.a-vW.y)/(r*1.5),0.,1.)*.30+(1.-abs(N.y))*clamp(1.-(vW.y-t.a)/r,0.,1.)*.07; }
  { vec2 e=abs(tu-.5); float innen=1.-smoothstep(.46,.5,max(e.x,e.y)); occ*=innen; bounce*=innen; } /* beyond the picture from above there is nothing to say, never its last row drawn out into streaks */
  vec3 amb; if(uP.x>.5){ float ao=1.-min(occ,.86); vec3 H=mix(uHor,uSkyC,.55+.45*N.y); amb=(H*(.5+.5*N.y)*1.02+uWinC*max(dot(N,uWinD)*.75+.25,0.)*.40)*ao; }
  else { float nk=max(dot(N,uSky),0.),w=pow(max(dot(uSky,uWinD),0.),5.); amb=nk<=0.?vec3(0.):(mix(uHor,uSkyC,uSky.y)+uWinC*w*2.4)*nk*2.*bil(uSk,toSh(uSkyVP,off)); }
  vec3 col=A*(uSunC*ndl*sh+amb+bounce*(1.-.45*N.y));
  vec3 H=normalize(uSun+E); float a2=rough*rough*rough*rough,nh=max(dot(N,H),0.),D=a2/(3.1416*pow(nh*nh*(a2-1.)+1.,2.)),fr=pow(1.-max(dot(N,E),0.),5.); col+=uSunC*ndl*sh*min(D*spec*.7,3.)+(uHor*.5+uWinC*pow(max(dot(reflect(-E,N),uWinD),0.),mix(40.,4.,rough))*1.6)*(spec+fr*.22*(1.-rough))*(1.-min(occ,.9));
  col+=em; float fog=smoothstep(uFar*.55,uFar,length(vW.xz)); o=vec4(mix(col,uBg,id>.5&&id<1.5?fog:0.),1.); }`;
const QUAD = `#version 300 es
void main(){ gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.); }`;
const FS_ADD = `#version 300 es
precision highp float; uniform highp sampler2D uA,uB; uniform float uK; out vec4 o; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); o=mix(texelFetch(uA,p,0),min(texelFetch(uB,p,0),vec4(24.)),uK); }`;
const FS_OUT = `#version 300 es
precision highp float; uniform highp sampler2D uA,uB,uGl; uniform float uK,uExp,uVig,uBloom; out vec4 o; ${NOISE}
vec3 neutral(vec3 c){ float x=min(c.r,min(c.g,c.b)),of=x<.08?x-6.25*x*x:.04; c-=of; float p=max(c.r,max(c.g,c.b)); if(p<.76) return c; float d=.24,n=1.-d*d/(p+d-.76); c*=n/p; float g=1.-1./(.15*(p-n)+1.); return mix(c,vec3(n),g); }
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec2 sz=vec2(textureSize(uB,0)),uv=gl_FragCoord.xy/sz; vec3 c=mix(textureLod(uA,uv,0.).rgb,texelFetch(uB,p,0).rgb,uK); vec3 b=vec3(0.); for(int i=2;i<7;i++) b+=max(textureLod(uGl,uv,float(i)).rgb-1.05,0.)*.2; c+=b*uBloom;
  vec2 q=(uv-.5)*vec2(sz.x/sz.y,1.); c*=uExp*(1.-uVig*dot(q,q)); c=neutral(max(c,0.)); c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)); o=vec4(c+(h3(vec3(gl_FragCoord.xy,3.))-.5)/255.,1.); }`;

/* ---------- the renderer ---------- */
export { prism, ring };
export function createModel(canvas, land, scene, o = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('no WebGL 2'); gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
  const full = !!gl.getExtension('EXT_color_buffer_float'), AC = new AbortController(), prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  const PM = prog(VS, FS), PD = prog(VS, FS_DEPTH), PV = prog(VS, FS_VOR), PT = prog(VS, FS_TOP), PA = prog(QUAD, FS_ADD), PO = prog(QUAD, FS_OUT), empty = gl.createVertexArray();
  const tex = (w, h, i, f, t, min, mag = gl.LINEAR, data = null) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, data); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, mag], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x; };
  const fbo = (c, d) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (c) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); else { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); } if (d) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0); return f; };
  const depth = (n) => { const t = tex(n, n, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST, gl.NEAREST); return { t, f: fbo(null, t), n }; }, glatt = gl.createSampler(), SUN = depth(3072), SKY = depth(1536), TOPN = 1536;
  const topC = tex(TOPN, TOPN, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR_MIPMAP_LINEAR), topF = fbo(topC, tex(TOPN, TOPN, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST, gl.NEAREST));

  for (const [k, v] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.samplerParameteri(glatt, k, v);

  /* meshes and their instance streams */
  const M = {}; const mesh = (name, data) => { const vao = gl.createVertexArray(), b = gl.createBuffer(), i = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); for (let k = 0; k < 3; k++) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 3, gl.FLOAT, false, 36, k * 12); }
    gl.bindBuffer(gl.ARRAY_BUFFER, i); for (let k = 0; k < 6; k++) { gl.enableVertexAttribArray(3 + k); gl.vertexAttribPointer(3 + k, 4, gl.FLOAT, false, 96, k * 16); gl.vertexAttribDivisor(3 + k, 1); } M[name] = { vao, i, n: data.length / 9, a: new Float32Array(96 * 24), c: 0 }; };
  mesh('box', prism([[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]])); for (const k in FOOT) mesh(k, prism(FOOT[k], k === 'circle')); mesh('disc', prism(ring(160), true)); land.regs.forEach((r, i) => mesh('reg' + i, slabMesh(r.loops)));
  /* put(mesh, position, size, colour, { emission, id, arris, frame:[x,y,z axes] }) */
  const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], put = (name, p, s, col, x = {}) => { const m = M[name]; if ((m.c + 1) * 24 > m.a.length) { const n = new Float32Array(m.a.length * 2); n.set(m.a); m.a = n; } const F = x.frame || I3, a = m.a; let k = m.c++ * 24;
    for (let i = 0; i < 3; i++) { a[k++] = F[i][0]; a[k++] = F[i][1]; a[k++] = F[i][2]; a[k++] = p[i]; } a[k++] = s[0]; a[k++] = s[1]; a[k++] = s[2]; a[k++] = x.arris ?? 0; a[k++] = col[0]; a[k++] = col[1]; a[k++] = col[2]; a[k++] = x.em ?? 0; a[k++] = x.id ?? 2; a[k++] = x.fade ?? 0; a[k++] = x.ink ?? 0; a[k] = x.cell ?? 0; };

  const B = land.box, ink = Object.assign(document.createElement('canvas'), { width: 4096, height: 4096 }), inkT = tex(1, 1, gl.R8, gl.RED, gl.UNSIGNED_BYTE, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, new Uint8Array(1));
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); const sdfT = tex(land.NX, land.NZ, gl.R8, gl.RED, gl.UNSIGNED_BYTE, gl.LINEAR, gl.LINEAR, Uint8Array.from(land.D, (v) => Math.max(0, Math.min(255, v / .25 * 255))));
  /* lettering is printed on the stone, in the stone's own coordinates */
  function print(items) { const c = ink.getContext('2d', { willReadFrequently: true }), sx = 4096 / (B[2] - B[0]), sz = 4096 / (B[3] - B[1]); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, 4096, 4096); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const t of items) { if (t.cell != null) c.setTransform(512 / t.cw, 0, 0, 512 / t.cd, (t.cell % 8 + .5 + t.x / t.cw) * 512, (Math.floor(t.cell / 8) + .5 + t.z / t.cd) * 512); else c.setTransform(sx, 0, 0, sz, (t.x - B[0]) * sx, (t.z - B[1]) * sz); c.textAlign = t.align || 'center'; const k = t.size / 100; c.scale(k, k); c.font = `${t.w || 600} 100px ${t.f || "Futura, Jost, 'Century Gothic', sans-serif"}`; c.letterSpacing = (t.track || 0) + 'px'; c.fillText(t.t, 0, 0); }
    const px = c.getImageData(0, 0, 4096, 4096).data, r = new Uint8Array(4096 * 4096); for (let i = 0; i < r.length; i++) r[i] = px[i * 4]; gl.bindTexture(gl.TEXTURE_2D, inkT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 4096, 4096, 0, gl.RED, gl.UNSIGNED_BYTE, r); gl.generateMipmap(gl.TEXTURE_2D);
    const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); touch(); }

  let T = null, W = 0, H = 0, n = 0, dirty = true, holds = 0, dead = false, drawn = 0; const cam = { tx: 0, ty: 0, tz: 0, dist: 30, pitch: 1, yaw: 0, fov: .32 }, touch = () => { dirty = true; };
  const L = { sun: [-.62, .62], sunC: [3.1, 2.85, 2.5], sunSize: .075, sky: [.44, .50, .60], hor: [.30, .29, .28], win: [-.75, .55, -.35], winC: [.55, .55, .56], exp: 1, vig: .22, bg: [.1, .1, .1], table: [.1, .1, .1], grain: 1, bloom: .5, ink: 1, lens: .012, far: 60, ...o.look }; /* sun: [azimuth, height] in radians */
  function resize() { const r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = Math.max(2, Math.round(r.width * d)); H = Math.max(2, Math.round(r.height * d)); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    if (T) { [T.live, T.a, T.b].forEach((t) => { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); }); gl.deleteRenderbuffer(T.c); gl.deleteRenderbuffer(T.d); gl.deleteFramebuffer(T.ms); weg(); }
    const t16 = (min) => { const t = tex(W, H, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, min); return { t, f: fbo(t) }; }, t32 = () => { const t = tex(W, H, full ? gl.RGBA32F : gl.RGBA16F, gl.RGBA, full ? gl.FLOAT : gl.HALF_FLOAT, gl.NEAREST, gl.NEAREST); return { t, f: fbo(t) }; };
    T = { live: t16(gl.LINEAR_MIPMAP_LINEAR), a: t32(), b: t32(), c: gl.createRenderbuffer(), d: gl.createRenderbuffer(), ms: gl.createFramebuffer() }; const sm = Math.min(4, gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)?.[0] || 0); gl.bindFramebuffer(gl.FRAMEBUFFER, T.ms);
    gl.bindRenderbuffer(gl.RENDERBUFFER, T.c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, sm, gl.RGBA16F, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, T.c); gl.bindRenderbuffer(gl.RENDERBUFFER, T.d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, sm, gl.DEPTH_COMPONENT24, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, T.d); klein(); touch(); }
  /* While things move a tablet may draw fewer points, the resting picture is always drawn in full. Off unless a page calls api.fluid(): then the size follows the measured frame time. */
  const QS = [1, .88, .76]; /* below three quarters the edges of the pieces show steps */ let qi = 0, lo = null, SUN2 = null, mess = null, flott = false, vor = 0; const weg = () => { if (!lo) return; gl.deleteTexture(lo.live.t); gl.deleteFramebuffer(lo.live.f); gl.deleteRenderbuffer(lo.c); gl.deleteRenderbuffer(lo.d); gl.deleteFramebuffer(lo.ms); lo = null; };
  const klein = () => { weg(); if (!qi) return; const w = Math.round(W * QS[qi]), h = Math.round(H * QS[qi]), t = tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR_MIPMAP_LINEAR), c = gl.createRenderbuffer(), d = gl.createRenderbuffer(), sm = Math.min(4, gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)?.[0] || 0); lo = { live: { t, f: fbo(t) }, c, d, ms: gl.createFramebuffer(), w, h }; SUN2 ??= depth(2048);
    gl.bindFramebuffer(gl.FRAMEBUFFER, lo.ms); for (const [b, f, a] of [[c, gl.RGBA16F, gl.COLOR_ATTACHMENT0], [d, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) { gl.bindRenderbuffer(gl.RENDERBUFFER, b); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, sm, f, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, b); } };
  /* the middle of 24 moving frames decides; if even the smallest picture is not faster, the points were not the reason and they come back */
  const fuehlen = (t) => { const d = t - vor; vor = t; if (!flott || !mess || d > 250) return; if (mess.aus-- > 0) return; mess.l.push(d); if (mess.l.length < 14) return; const m = mess.l.sort((a, b) => a - b)[7]; mess.l = []; mess.aus = 3; if (m < 19) return; mess.erst ??= [m, qi]; if (qi < QS.length - 1) { qi++; klein(); api.gemerkt?.(qi); } else { if (m > mess.erst[0] * .93) { qi = mess.erst[1]; klein(); api.gemerkt?.(qi); } mess = null; } };
  const eyeOf = () => { const c = Math.cos(cam.pitch); return [cam.tx + Math.sin(cam.yaw) * c * cam.dist, cam.ty + Math.sin(cam.pitch) * cam.dist, cam.tz + Math.cos(cam.yaw) * c * cam.dist]; };
  function view(jx = 0, jy = 0, lx = 0, ly = 0) { const t = [cam.tx, cam.ty, cam.tz]; let e = eyeOf(); const up = [-Math.sin(cam.yaw) * Math.sin(cam.pitch), Math.cos(cam.pitch), -Math.cos(cam.yaw) * Math.sin(cam.pitch)], k = look(e, t, up); if (lx || ly) e = V.add(V.add(e, k.x, lx), k.y, ly); const v = lx || ly ? look(e, t, up) : k, f = 1 / Math.tan(cam.fov / 2), N = .3, F = 220;
    return { vp: mul([f * H / W, 0, 0, 0, 0, f, 0, 0, jx * 2 / W, jy * 2 / H, -(F + N) / (F - N), -1, 0, 0, -2 * F * N / (F - N), 0], v.m), e }; }
  const lightVP = (d, r) => { const c = [cam.tx * .9, 0, cam.tz * .9], q = look(V.add(c, d, 40), c, Math.abs(d[1]) > .98 ? [0, 0, 1] : [0, 1, 0]); return mul(ortho(r, 5, 75), q.m); };
  const vdc = (i, b) => { let r = 0, f = 1 / b; while (i) { r += (i % b) * f; i = Math.floor(i / b); f /= b; } return r; };
  function pass(P, vp, f, w, h) { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.uVP, false, vp); }
  const drawAll = () => { for (const k in M) { const m = M[k]; if (m.c) { gl.bindVertexArray(m.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, m.n, m.c); } } };
  const bind = (u, unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, unit); };
  function draw(live) { gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.depthMask(true);
    const R = L.reach || Math.max(B[2] - B[0], B[3] - B[1]) / 2 + 1, sr = Math.min(R * 1.25, cam.dist * .42 + 2) /* L.reach: how far from the middle things stand that cast shadows; the country alone needs less than a whole board */, dir = (a, h) => [Math.sin(a) * Math.cos(h), Math.sin(h), -Math.cos(a) * Math.cos(h)], S0 = dir(...L.sun), i = n + 1, Z = (live && lo) || T, zw = Z.w || W, zh = Z.h || H, SU = live && lo ? SUN2 : SUN; if (live) bild = Z.live.t;
    if (live) { for (const k in M) M[k].c = 0; scene(put, L); put('box', [0, TABLE - .5, 0], [400, .5, 400], L.table, { id: 1 }); for (const k in M) { const m = M[k]; if (!m.c) continue; gl.bindBuffer(gl.ARRAY_BUFFER, m.i); gl.bufferData(gl.ARRAY_BUFFER, m.a.subarray(0, m.c * 24), gl.DYNAMIC_DRAW); }
      /* seen from straight above: colour and height of everything, blurred by its own mip levels, gives bounce light, glow on the stone and live occlusion */
      const q = { x0: (B[0] + B[2]) / 2 - R, z0: (B[1] + B[3]) / 2 - R }, vp = new Float32Array([1 / R, 0, 0, 0, 0, 0, -.1, 0, 0, 1 / R, 0, 0, -(q.x0 + R) / R, -(q.z0 + R) / R, 0, 1]); L._top = [q.x0, q.z0, 1 / (2 * R), 1 / (2 * R)]; pass(PT, vp, topF, TOPN, TOPN); gl.uniform3fv(PT.u.uSunC, L.sunC); gl.clearColor(0, 0, 0, TABLE); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); drawAll(); gl.bindTexture(gl.TEXTURE_2D, topC); gl.generateMipmap(gl.TEXTURE_2D); }
    let sun = S0; if (!live) { const r = Math.sqrt(vdc(i, 2)) * L.sunSize, a = vdc(i, 3) * 6.283, q = look(S0, [0, 0, 0], [0, 1, 0]); sun = V.nrm(V.add(V.add(S0, q.x, Math.cos(a) * r), q.y, Math.sin(a) * r)); }
    const sunVP = lightVP(sun, sr); gl.colorMask(false, false, false, false); pass(PD, sunVP, SU.f, SU.n, SU.n); gl.clear(gl.DEPTH_BUFFER_BIT); drawAll(); let sky = [0, 1, 0], skyVP = sunVP; if (!live) { const y = .06 + .94 * vdc(i, 5), a = vdc(i, 7) * 6.283, c = Math.sqrt(1 - y * y); sky = [Math.cos(a) * c, y, Math.sin(a) * c]; skyVP = lightVP(sky, sr); pass(PD, skyVP, SKY.f, SKY.n, SKY.n); gl.clear(gl.DEPTH_BUFFER_BIT); drawAll(); } gl.colorMask(true, true, true, true);
    const la = vdc(i, 2) * 6.283, lr = Math.sqrt(vdc(i, 3)) * L.lens * cam.dist, cv = live ? view() : view(vdc(i, 2) - .5, vdc(i, 3) - .5, Math.cos(la * 3) * lr, Math.sin(la * 3) * lr); if (flott) { pass(PV, cv.vp, Z.ms, zw, zh); gl.clearColor(...L.bg, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.colorMask(false, false, false, false); drawAll(); gl.colorMask(true, true, true, true); gl.depthFunc(gl.LEQUAL); } pass(PM, cv.vp, Z.ms, zw, zh); const u = PM.u; if (!flott) { gl.clearColor(...L.bg, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
    gl.uniformMatrix4fv(u.uSunVP, false, sunVP); gl.uniformMatrix4fv(u.uSkyVP, false, skyVP); const f3 = { uSun: sun, uSunC: L.sunC, uSky: sky, uSkyC: L.sky, uHor: L.hor, uWinD: V.nrm(L.win), uWinC: L.winC, uEye: cv.e, uBg: L.bg }; for (const k in f3) gl.uniform3fv(u[k], f3[k]);
    gl.uniform4f(u.uBox, B[0], B[1], 1 / (B[2] - B[0]), 1 / (B[3] - B[1])); gl.uniform4fv(u.uTopB, L._top); gl.uniform4f(u.uP, live ? (lo ? 2 : 1) : 0, 1 / SU.n, L.sunSize, i); gl.uniform1f(u.uInkA, L.ink); gl.uniform1f(u.uGrain, L.grain); gl.uniform1f(u.uFar, L.far); gl.uniform1f(u.uShR, sr); bind(u.uSh, 0, SU.t); bind(u.uSk, 1, SKY.t); bind(u.uTop, 2, topC); bind(u.uSdf, 3, sdfT); bind(u.uInk, 4, inkT); bind(u.uShC, 5, SU.t); gl.bindSampler(5, glatt); drawAll(); gl.bindSampler(5, null); gl.depthMask(true); gl.depthFunc(gl.LESS);
    const dst = live ? Z.live : (R2 && R2.w === W && R2.h === H ? R2 : (R2 = mk2())); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, Z.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, dst.f); gl.blitFramebuffer(0, 0, zw, zh, 0, 0, zw, zh, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(empty);
    if (live) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, bild); gl.generateMipmap(gl.TEXTURE_2D); n = 0; } else { gl.bindFramebuffer(gl.FRAMEBUFFER, T.b.f); gl.viewport(0, 0, W, H); gl.useProgram(PA.p); bind(PA.u.uA, 0, T.a.t); bind(PA.u.uB, 1, dst.t); gl.uniform1f(PA.u.uK, 1 / i); gl.drawArrays(gl.TRIANGLES, 0, 3); [T.a, T.b] = [T.b, T.a]; n = i; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(PO.p); bind(PO.u.uA, 0, bild); bind(PO.u.uB, 1, T.a.t); bind(PO.u.uGl, 2, bild); const k = live ? 0 : Math.min(1, Math.max(0, (n - 6) / 26)); gl.uniform1f(PO.u.uK, k * k * (3 - 2 * k)); gl.uniform1f(PO.u.uExp, L.exp); gl.uniform1f(PO.u.uVig, L.vig); gl.uniform1f(PO.u.uBloom, L.bloom); gl.drawArrays(gl.TRIANGLES, 0, 3); drawn++; }
  let bild = null, R2 = null; const mk2 = () => { if (R2) { gl.deleteTexture(R2.t); gl.deleteFramebuffer(R2.f); } const t = tex(W, H, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.NEAREST, gl.NEAREST); return { t, f: fbo(t), w: W, h: H }; };
  const loop = (t) => { if (dead) return; requestAnimationFrame(loop); if (window.CLOCK?.seeking || !T || gl.isContextLost()) return; if (dirty || holds) { dirty = false; fuehlen(t); draw(true); api.onFrame?.(); } else if (n < SAMPLES) draw(false); };
  const api = { fluid: (start = 0) => { flott = true; mess = { l: [], aus: 30, erst: null }; if (qi !== start) { qi = start; klein(); touch(); } }, get punkte() { return QS[qi]; }, gl, cam, look: L, print, mesh, put, resize, touch, invalidate: touch, onFrame: null, signal: AC.signal, hold: () => { holds++; let d = false; return () => { if (!d) { d = true; holds--; touch(); } }; }, get developed() { return n / SAMPLES; }, get drawn() { return drawn; }, get instances() { return Object.values(M).reduce((s, m) => s + m.c, 0); },
    project(p) { const m = view().vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15], x = (m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w, y = (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w, r = canvas.getBoundingClientRect(); return { x: (x * .5 + .5) * r.width, y: (.5 - y * .5) * r.height, w }; },
    destroy() { dead = true; AC.abort(); gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
  resize(); loop(); return api;
}
export const LEVEL = { TABLE, SUNK }, vec = V;
