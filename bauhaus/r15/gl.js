/* GM2 round 13 — the studio renderer, made for a manufactured board: shadows actually on (the uWrap/uShadowOn uniforms
   had slipped into a comment), an orthographic camera, a matte ceramic material (vEx.w = 4) with fine grain and a soft
   edge sheen, and screen-space ambient occlusion in the composite pass.
   Based on: GM2 studio — minimal WebGL2 renderer (no dependencies).
   Instanced meshes, one matte "painted miniature" material, PCF soft shadows,
   hemisphere ambient, procedural terrain mode, fog, render-on-demand. */

/* ---------- mat4 / vec3 ---------- */
export const M4 = {
  id: () => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]),
  mul(a, b, o = new Float32Array(16)) {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s;
    } return o;
  },
  persp(fovy, asp, n, f) { const t = 1 / Math.tan(fovy / 2), o = new Float32Array(16);
    o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; },
  ortho(l, r, b, t, n, f) { const o = M4.id();
    o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n); o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); return o; },
  look(e, c, u) {
    let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2]; let l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
    let xx = u[1] * zz - u[2] * zy, xy = u[2] * zx - u[0] * zz, xz = u[0] * zy - u[1] * zx; l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return new Float32Array([xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
      -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]);
  },
  inv(m) {
    const o = new Float32Array(16), [a00,a01,a02,a03,a10,a11,a12,a13,a20,a21,a22,a23,a30,a31,a32,a33] = m;
    const b00=a00*a11-a01*a10,b01=a00*a12-a02*a10,b02=a00*a13-a03*a10,b03=a01*a12-a02*a11,b04=a01*a13-a03*a11,b05=a02*a13-a03*a12,
      b06=a20*a31-a21*a30,b07=a20*a32-a22*a30,b08=a20*a33-a23*a30,b09=a21*a32-a22*a31,b10=a21*a33-a23*a31,b11=a22*a33-a23*a32;
    let d = b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06; if (!d) return o; d = 1 / d;
    o[0]=(a11*b11-a12*b10+a13*b09)*d; o[1]=(a02*b10-a01*b11-a03*b09)*d; o[2]=(a31*b05-a32*b04+a33*b03)*d; o[3]=(a22*b04-a21*b05-a23*b03)*d;
    o[4]=(a12*b08-a10*b11-a13*b07)*d; o[5]=(a00*b11-a02*b08+a03*b07)*d; o[6]=(a32*b02-a30*b05-a33*b01)*d; o[7]=(a20*b05-a22*b02+a23*b01)*d;
    o[8]=(a10*b10-a11*b08+a13*b06)*d; o[9]=(a01*b08-a00*b10-a03*b06)*d; o[10]=(a30*b04-a31*b02+a33*b00)*d; o[11]=(a21*b02-a20*b04-a23*b00)*d;
    o[12]=(a11*b07-a10*b09-a12*b06)*d; o[13]=(a00*b09-a01*b07+a02*b06)*d; o[14]=(a31*b01-a30*b03-a32*b00)*d; o[15]=(a20*b03-a21*b01+a22*b00)*d;
    return o;
  },
  /* translate * rotY * scale */
  trs(x, y, z, ry = 0, sx = 1, sy = sx, sz = sx) { const c = Math.cos(ry), s = Math.sin(ry);
    return new Float32Array([c * sx, 0, -s * sx, 0, 0, sy, 0, 0, s * sz, 0, c * sz, 0, x, y, z, 1]); },
  xf(m, p) { const x = p[0], y = p[1], z = p[2], w = m[3] * x + m[7] * y + m[11] * z + m[15];
    return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w]; },
};
export const hex = (h, a = 1) => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255, a]; };

/* ---------- shaders ---------- */
const VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec4 aCol; layout(location=3) in float aEmit;
layout(location=4) in vec4 iM0; layout(location=5) in vec4 iM1; layout(location=6) in vec4 iM2; layout(location=7) in vec4 iM3;
layout(location=8) in vec4 iTint; layout(location=9) in vec4 iEx;
uniform mat4 uVP; uniform mat4 uLVP;
out vec3 vN; out vec3 vW; out vec4 vCol; out float vEmit; out vec4 vEx; out vec4 vL; out vec3 vLocal; out float vTm;
void main(){ mat4 M=mat4(iM0,iM1,iM2,iM3); vec4 w=M*vec4(aPos,1.);
  vW=w.xyz; vN=normalize(mat3(M)*aNrm); vCol=vec4(mix(aCol.rgb,iTint.rgb,aCol.a*iTint.a),1.);
  vEmit=aEmit; vTm=aCol.a*iTint.a; vEx=iEx; vL=uLVP*w; vLocal=aPos; gl_Position=uVP*w; }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vN; in vec3 vW; in vec4 vCol; in float vEmit; in vec4 vEx; in vec4 vL; in vec3 vLocal; in float vTm;
uniform vec3 uEye, uLdir, uKey, uSky, uGround, uFog, uEmitCol, uRim; uniform float uFogD, uWrap, uShadowOn, uAmb, uSat, uExpo, uShK, uShoulder;
uniform sampler2DShadow uShadow; uniform vec4 uTerr[8]; uniform vec3 uTerrCol[8]; uniform int uTerrN; uniform vec3 uField[4]; uniform float uTime;
out vec4 o;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float sh(){ if(uShadowOn<.5) return 1.; vec3 p=vL.xyz/vL.w*.5+.5; if(p.z>1.||p.x<0.||p.x>1.||p.y<0.||p.y>1.) return 1.;
  float s=0.; vec2 t=1./vec2(textureSize(uShadow,0)); float b=.0009;
  for(int i=-2;i<=2;i++) for(int j=-2;j<=2;j++) s+=texture(uShadow,vec3(p.xy+vec2(i,j)*t*1.25,p.z-b));
  return s/25.; }
vec3 terrain(vec3 base){
  // region tint: nearest of uTerrN centroids, soft borders
  float d1=1e9,d2=1e9; int k=0;
  for(int i=0;i<8;i++){ if(i>=uTerrN) break; float d=distance(vW.xz,uTerr[i].xy); if(d<d1){d2=d1;d1=d;k=i;} else if(d<d2) d2=d; }
  vec3 reg=uTerrCol[0]; for(int i=0;i<8;i++){ if(i==k) reg=uTerrCol[i]; }
  // field patchwork (cell noise)
  vec2 g=vW.xz*2.6; vec2 c=floor(g); vec2 f=fract(g); float md=9.; vec2 mc=c;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 n=c+vec2(x,y); vec2 r=vec2(h21(n),h21(n+7.1))*.8+.1; float d=length(vec2(x,y)+r-f); if(d<md){md=d;mc=n;} }
  float hsh=h21(mc*1.7); vec3 fc=hsh<.33?uField[0]:hsh<.66?uField[1]:uField[2];
  vec3 col=mix(base,fc,.55); col=mix(col,reg,.22);
  float border=smoothstep(.0,.06,d2-d1); col=mix(uField[3],col,mix(.55,1.,border)); // faint region border
  return col; }
void main(){
  vec3 n=normalize(vN); vec3 l=normalize(-uLdir); vec3 v=normalize(uEye-vW);
  vec3 alb=vCol.rgb; if(vEx.w>.5&&vEx.w<1.5) alb=terrain(alb);
  if(vEx.w>2.5&&vEx.w<3.5){ // stylised water: flat colour, lighter shallows towards the coast (+z), static ripple lines
    float sh=smoothstep(-9.,-6.6,vW.z); alb=mix(alb,alb*1.25+.06,sh*.6);
    float rp=sin(vW.x*9.+sin(vW.z*3.)*1.6)*sin(vW.z*13.+vW.x*1.3); alb=mix(alb,alb*1.18+.03,smoothstep(.82,.98,rp)*.5); }
  if(vEx.w>1.5&&vEx.w<2.5){ // planning paper: fine and major grid, ink tone = uField[3]
    vec2 q=vW.xz*2.; vec2 fw=fwidth(q); vec2 gq=abs(fract(q-.5)-.5)/fw; float ln=1.-min(min(gq.x,gq.y),1.);
    vec2 q2=vW.xz*.4; vec2 f2=fwidth(q2); vec2 g2=abs(fract(q2-.5)-.5)/f2; float l2=1.-min(min(g2.x,g2.y),1.);
    alb=mix(alb,uField[3],ln*.10+l2*.22); }
  float cer=step(3.5,vEx.w)*step(vEx.w,4.5);
  if(cer>.5){ // grain in the piece's own coordinates, so it rides along when a region rises. matte ceramic / mineral composite: two octaves of value noise, barely there, plus a fine speckle
    vec2 q=vLocal.xz*7.; vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f);
    float a=h21(i), b=h21(i+vec2(1,0)), c=h21(i+vec2(0,1)), d=h21(i+vec2(1,1)); float vn=mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
    vec2 q2=vLocal.xz*31.+vLocal.y*17.; vec2 i2=floor(q2), f2=fract(q2); f2=f2*f2*(3.-2.*f2);
    float vn2=mix(mix(h21(i2),h21(i2+vec2(1,0)),f2.x),mix(h21(i2+vec2(0,1)),h21(i2+vec2(1,1)),f2.x),f2.y);
    float sp=step(.985,h21(floor(vLocal.xz*260.)+floor(vLocal.y*260.)));
    alb*=1.+(vn-.5)*.035+(vn2-.5)*.03-sp*.025; }
  float diff=clamp((dot(n,l)+uWrap)/(1.+uWrap),0.,1.); float s=sh();
  vec3 hemi=mix(uGround,uSky,n.y*.5+.5)*uAmb;
  vec3 col=alb*(hemi+uKey*diff*mix(uShK,1.,s));
  col+=uRim*pow(1.-max(dot(n,v),0.),3.)*.35;
  if(cer>.5){ vec3 hh=normalize(l+v); col+=uKey*pow(max(dot(n,hh),0.),18.)*.05*s; // a broad, faint sheen: unglazed, never plastic
    col*=mix(.9,1.,smoothstep(-.6,.2,vW.y)); } // walls darken towards the paper
  col=mix(col,col*1.25+.06,vEx.z); // highlight
  vec3 ec=mix(uEmitCol,vCol.rgb,step(.5,vTm)); col=mix(col,col*.25+ec*1.05,clamp(vEmit*vEx.x,0.,1.)*step(.5,vTm)); col+=ec*vEmit*vEx.x*(1.-step(.5,vTm))*1.6;
  float g=dot(col,vec3(.299,.587,.114)); col=mix(vec3(g),col,uSat);
  float fd=length(uEye-vW); col=mix(col,uFog,1.-exp(-max(fd-uFogD,0.)*.055));
  col*=uExpo; col=col/(1.+max(col-.8,0.)*uShoulder); // gentle shoulder only above .8 (0 = off, for flat graphic looks)
  o=vec4(pow(clamp(col,0.,1.),vec3(1./1.0)),vEx.y); }`;
const VS_SH = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=4) in vec4 iM0; layout(location=5) in vec4 iM1; layout(location=6) in vec4 iM2; layout(location=7) in vec4 iM3; layout(location=9) in vec4 iEx;
uniform mat4 uLVP; out float vA; void main(){ vA=iEx.y; gl_Position=uLVP*mat4(iM0,iM1,iM2,iM3)*vec4(aPos,1.); }`;
const FS_SH = `#version 300 es
precision mediump float; in float vA; out vec4 o; void main(){ if(vA<.6) discard; o=vec4(1.); }`;

/* ---------- post-processing (High tier): depth outline + quarter-res bloom + vignette ---------- */
const VS_FS = `#version 300 es
out vec2 vUv; void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); vUv=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
const FS_BRIGHT = `#version 300 es
precision mediump float; in vec2 vUv; uniform sampler2D uTex; uniform float uTh; out vec4 o;
void main(){ vec2 t=1./vec2(textureSize(uTex,0)); vec3 c=(texture(uTex,vUv+t*vec2(-1,-1)).rgb+texture(uTex,vUv+t*vec2(1,-1)).rgb+texture(uTex,vUv+t*vec2(-1,1)).rgb+texture(uTex,vUv+t*vec2(1,1)).rgb)*.25;
  float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(uTh,uTh+.25,l),1.); }`;
const FS_BLUR = `#version 300 es
precision mediump float; in vec2 vUv; uniform sampler2D uTex; uniform vec2 uDir; out vec4 o;
void main(){ vec2 t=uDir/vec2(textureSize(uTex,0)); vec3 c=texture(uTex,vUv).rgb*.227;
  c+=(texture(uTex,vUv+t*1.385).rgb+texture(uTex,vUv-t*1.385).rgb)*.316; c+=(texture(uTex,vUv+t*3.23).rgb+texture(uTex,vUv-t*3.23).rgb)*.07; o=vec4(c,1.); }`;
const FS_COMP = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uTex, uDepth, uBloom; uniform vec3 uInk; uniform float uInkA, uBloomK, uVig, uNear, uFar, uOrtho, uAO, uAOr; out vec4 o;
float lin(float d){ if(uOrtho>.5) return uNear+d*(uFar-uNear); float z=d*2.-1.; return 2.*uNear*uFar/(uFar+uNear-z*(uFar-uNear)); }
void main(){ vec3 c=texture(uTex,vUv).rgb; vec2 t=1./vec2(textureSize(uDepth,0));
  float d0=lin(texture(uDepth,vUv).r); float e=0.;
  e=max(e,abs(lin(texture(uDepth,vUv+vec2(t.x,0.)).r)-d0)); e=max(e,abs(lin(texture(uDepth,vUv-vec2(t.x,0.)).r)-d0));
  e=max(e,abs(lin(texture(uDepth,vUv+vec2(0.,t.y)).r)-d0)); e=max(e,abs(lin(texture(uDepth,vUv-vec2(0.,t.y)).r)-d0));
  float edge=smoothstep(.04*d0*.06+.012,.04*d0*.06+.05,e)*step(texture(uDepth,vUv).r,.9999);
  c=mix(c,uInk,edge*uInkA);
  if(uAO>0.){ // ambient occlusion from depth, plane-safe: a pixel is occluded only where it sits deeper than the mean of two opposite neighbours (a crease), never on a flat tilted face
    float occ=0.; for(int i=0;i<8;i++){ float a=float(i)*.3927; vec2 o=vec2(cos(a),sin(a))*uAOr*(i<4?1.:.5)*t;
      float dm=.5*(lin(texture(uDepth,vUv+o).r)+lin(texture(uDepth,vUv-o).r)); float dz=d0-dm; occ+=smoothstep(.003,.03,dz)*(1.-smoothstep(.25,.6,dz)); }
    c*=1.-uAO*occ/8.*step(texture(uDepth,vUv).r,.9999); }
  c+=texture(uBloom,vUv).rgb*uBloomK;
  vec2 q=vUv-.5; c*=1.-uVig*dot(q,q)*1.6;
  o=vec4(c,1.); }`;
function prog(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); gl.attachShader(p, sh);
  }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); }
  return { p, u };
}

/* ---------- renderer ---------- */
export function createRenderer(canvas, opt = {}) {
  let gone = false; canvas.addEventListener('webglcontextlost', (e) => { if (gone) return; e.preventDefault(); dispatchEvent(new CustomEvent('gm2-gl-lost')); }); /* GM-14: the end screen's map too */
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: !!opt.alpha, premultipliedAlpha: true, powerPreference: 'default', preserveDrawingBuffer: !!opt.preserve });
  if (!gl) throw new Error('WebGL2 not available');
  const P = prog(gl, VS, FS), PS = prog(gl, VS_SH, FS_SH);
  const SHN = Math.min(opt.shadowSize || 2048, gl.getParameter(gl.MAX_TEXTURE_SIZE)); /* round 14: the filter step follows the real map size */
  const shTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, shTex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHN, SHN);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const shFB = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shFB);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shTex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const POST = opt.post ? { comp: prog(gl, VS_FS, FS_COMP), bright: prog(gl, VS_FS, FS_BRIGHT), blur: prog(gl, VS_FS, FS_BLUR), vao: gl.createVertexArray(), w: 0, h: 0 } : null;
  function tex(w, h, internal, fmt, type, filter = gl.LINEAR) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, internal, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  function fbo(colorTex, depthTex) { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (colorTex) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colorTex, 0); if (depthTex) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depthTex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return f; }
  function postSize(W, H) {
    if (!POST || (POST.w === W && POST.h === H)) return; POST.w = W; POST.h = H; const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    /* free the previous size's buffers first: a resize animation used to leak ~50 MB of GPU memory per frame and crashed iPad Safari */
    [POST.ms, POST.resolve, POST.f1, POST.f2].forEach(f => f && gl.deleteFramebuffer(f)); [POST.rc, POST.rd].forEach(b => b && gl.deleteRenderbuffer(b)); [POST.color, POST.depth, POST.b1, POST.b2].forEach(t => t && gl.deleteTexture(t));
    POST.ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, POST.ms);
    const rc = POST.rc = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rc);
    const rd = POST.rd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rd);
    POST.color = tex(W, H, gl.RGBA8); POST.depth = tex(W, H, gl.DEPTH_COMPONENT24, 0, 0, gl.NEAREST); POST.resolve = fbo(POST.color, POST.depth);
    const qw = Math.max(1, W >> 2), qh = Math.max(1, H >> 2); POST.b1 = tex(qw, qh, gl.RGBA8); POST.b2 = tex(qw, qh, gl.RGBA8); POST.f1 = fbo(POST.b1); POST.f2 = fbo(POST.b2); POST.qw = qw; POST.qh = qh;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  const meshes = []; const items = []; let dirty = true, raf = 0; const stats = { frames: 0, ms: 0, draws: 0, tris: 0 };
  const R = {
    gl, canvas, items, stats, look: null, onFrame: null, animating: 0,
    cam: { tx: 0, tz: 0, ty: 0, dist: 14, yaw: 0, pitch: 0.9, fov: 0.62 },
    mesh(g) {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      const buf = (data, loc, size) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); };
      buf(g.pos, 0, 3); buf(g.nrm, 1, 3); buf(g.col, 2, 4); buf(g.emit, 3, 1);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib);
      for (let i = 0; i < 6; i++) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribDivisor(4 + i, 1); gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, 96, i * 16); }
      gl.bindVertexArray(null);
      const m = { vao, ib, n: g.pos.length / 3, cap: 0, data: null, list: [] }; meshes.push(m); return m;
    },
    add(mesh, m, tint = [1, 1, 1, 0], ex = [0, 1, 0, 0]) { const it = { mesh, m, tint, ex, visible: true }; items.push(it); dirty = true; return it; },
    remove(it) { const i = items.indexOf(it); if (i >= 0) items.splice(i, 1); dirty = true; },
    clear() { items.length = 0; dirty = true; },
    invalidate() { dirty = true; if (!raf) raf = requestAnimationFrame(frame); },
    /* keep rendering while an animation runs; returns a stop() */
    hold() { R.animating++; R.invalidate(); let on = true; return () => { if (on) { on = false; R.animating--; } }; },
    /* project world -> canvas layout px (unscaled CSS px, works inside transformed device frames) */
    project(p) { const v = M4.xf(R.vp, p);
      return { x: (v[0] * .5 + .5) * canvas.clientWidth, y: (-v[1] * .5 + .5) * canvas.clientHeight, z: v[2] }; },
    /* ray from a viewport client point (clientX/clientY) */
    ray(cx, cy) { const r = canvas.getBoundingClientRect(); const x = (cx - r.left) / r.width * 2 - 1, y = -((cy - r.top) / r.height * 2 - 1);
      const iv = M4.inv(R.vp); const a = M4.xf(iv, [x, y, -1]), b = M4.xf(iv, [x, y, 1]); return { o: a, d: [b[0] - a[0], b[1] - a[1], b[2] - a[2]] }; },
    groundHit(cx, cy, y0 = 0) { const { o, d } = R.ray(cx, cy); if (Math.abs(d[1]) < 1e-6) return null; const t = (y0 - o[1]) / d[1]; return t > 0 ? [o[0] + d[0] * t, y0, o[2] + d[2] * t] : null; },
    eye() { const c = R.cam; return [c.tx + Math.sin(c.yaw) * Math.cos(c.pitch) * c.dist, c.ty + Math.sin(c.pitch) * c.dist, c.tz + Math.cos(c.yaw) * Math.cos(c.pitch) * c.dist]; },
    resize() { const dpr = Math.min(devicePixelRatio || 1, opt.maxDpr || 2); const r = canvas.getBoundingClientRect(); const sc = Math.max(.35, r.width / Math.max(1, canvas.clientWidth));
      const w = Math.max(1, Math.round(canvas.clientWidth * sc * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * sc * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } R.invalidate(); },
    destroy() { gone = true; cancelAnimationFrame(raf); raf = 0; R._ro && R._ro.disconnect(); const ext = gl.getExtension('WEBGL_lose_context'); ext && ext.loseContext(); },
  };
  R.vp = M4.id();
  R._frameNow = () => render(performance.now());
  if ('ResizeObserver' in window) { const ro = new ResizeObserver(() => R.resize()); ro.observe(canvas); R._ro = ro; }

  function frame(t) {
    raf = 0; const t0 = performance.now();
    if (R.onFrame) R.onFrame(t);
    render(t);
    stats.ms = performance.now() - t0; stats.frames++;
    if (R.animating > 0 || dirty) { dirty = false; if (R.animating > 0) raf = requestAnimationFrame(frame); }
  }
  function upload(mesh, list) {
    const need = list.length * 24; if (!mesh.data || mesh.data.length < need) { mesh.data = new Float32Array(Math.max(need, 24 * 8) * 1.5 | 0); mesh.cap = 0; }
    const d = mesh.data; let o = 0;
    for (const it of list) { d.set(it.m, o); d.set(it.tint, o + 16); d.set(it.ex, o + 20); o += 24; }
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.ib);
    if (mesh.cap < d.length) { gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); mesh.cap = d.length; } else gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, o);
  }
  function render(t) {
    const L = R.look; if (!L) return; const c = R.cam;
    const W = canvas.width, H = canvas.height; const eye = R.eye();
    const hv = c.dist * Math.tan(c.fov / 2); const proj = L.ortho ? M4.ortho(-hv * W / H, hv * W / H, -hv, hv, .3, 120) : M4.persp(c.fov, W / H, .3, 120); const view = M4.look(eye, [c.tx, c.ty, c.tz], [0, 1, 0]); R.vp = M4.mul(proj, view);
    // group
    const opaque = new Map(), trans = new Map();
    for (const it of items) { if (!it.visible || it.ex[1] <= 0.001) continue; const g = it.ex[1] < 0.999 ? trans : opaque; if (!g.has(it.mesh)) g.set(it.mesh, []); g.get(it.mesh).push(it); }
    // light matrix (fixed over the board)
    const ld = L.ldir, span = L.shadowSpan || 11, lc = [c.tx * .0, 0, c.tz * .0];
    const leye = [lc[0] - ld[0] * 30, lc[1] - ld[1] * 30, lc[2] - ld[2] * 30];
    const lvp = M4.mul(M4.ortho(-span, span, -span, span, 1, 70), M4.look(leye, lc, [0, 1, 0]));
    stats.draws = 0; stats.tris = 0;
    if (L.shadows) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, shFB); gl.viewport(0, 0, SHN, SHN); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.colorMask(false, false, false, false); gl.useProgram(PS.p); gl.uniformMatrix4fv(PS.u.uLVP, false, lvp);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 4);
      for (const [mesh, list] of opaque) { if (list[0].noShadow) continue; upload(mesh, list); gl.bindVertexArray(mesh.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, mesh.n, list.length); }
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    const usePost = POST && L.post !== false; if (usePost) { postSize(W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, POST.ms); }
    gl.viewport(0, 0, W, H); const bg = L.bg; gl.clearColor(bg[0], bg[1], bg[2], opt.alpha ? 0 : 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.useProgram(P.p); const u = P.u;
    gl.uniformMatrix4fv(u.uVP, false, R.vp); gl.uniformMatrix4fv(u.uLVP, false, lvp);
    gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uLdir, ld); gl.uniform3fv(u.uKey, L.key); gl.uniform3fv(u.uSky, L.sky); gl.uniform3fv(u.uGround, L.ground);
    gl.uniform3fv(u.uFog, L.fog); gl.uniform1f(u.uFogD, L.fogD + c.dist * .75); /* fog starts relative to the camera, so far framings stay crisp */ gl.uniform1f(u.uWrap, L.wrap); gl.uniform1f(u.uShadowOn, L.shadows ? 1 : 0);
    gl.uniform1f(u.uAmb, L.amb); gl.uniform3fv(u.uEmitCol, L.emit); gl.uniform3fv(u.uRim, L.rim); gl.uniform1f(u.uSat, L.sat ?? 1); gl.uniform1f(u.uShK, L.shadowK ?? .35); gl.uniform1f(u.uExpo, L.expo ?? 1); gl.uniform1f(u.uShoulder, L.shoulder ?? .9);
    gl.uniform1f(u.uTime, t / 1000);
    if (L.terr) { gl.uniform4fv(u.uTerr, L.terr.pos); gl.uniform3fv(u.uTerrCol, L.terr.col); gl.uniform1i(u.uTerrN, L.terr.n); gl.uniform3fv(u.uField, L.field); }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shTex); gl.uniform1i(u.uShadow, 0);
    const draw = (map) => { for (const [mesh, list] of map) { upload(mesh, list); gl.bindVertexArray(mesh.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, mesh.n, list.length); stats.draws++; stats.tris += mesh.n / 3 * list.length; } };
    gl.disable(gl.BLEND); draw(opaque);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); draw(trans); gl.depthMask(true); gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
    if (usePost) {
      // resolve MSAA colour + depth
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, POST.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, POST.resolve);
      gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.LINEAR); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.bindVertexArray(POST.vao);
      const pass = (P2, fb, w, h, set) => { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, h); gl.useProgram(P2.p); set(P2.u); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      const bind = (unit, t, loc) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit); };
      const bk = L.bloom ?? .35;
      if (bk > 0) {
        pass(POST.bright, POST.f1, POST.qw, POST.qh, u => { bind(0, POST.color, u.uTex); gl.uniform1f(u.uTh, L.bloomTh ?? .82); });
        for (let i = 0; i < 2; i++) { pass(POST.blur, POST.f2, POST.qw, POST.qh, u => { bind(0, POST.b1, u.uTex); gl.uniform2f(u.uDir, 1 + i, 0); }); pass(POST.blur, POST.f1, POST.qw, POST.qh, u => { bind(0, POST.b2, u.uTex); gl.uniform2f(u.uDir, 0, 1 + i); }); }
      }
      pass(POST.comp, null, W, H, u => { bind(0, POST.color, u.uTex); bind(1, POST.depth, u.uDepth); bind(2, POST.b1, u.uBloom);
        gl.uniform3fv(u.uInk, L.ink || [.22, .18, .14]); gl.uniform1f(u.uInkA, L.inkA ?? .45); gl.uniform1f(u.uBloomK, bk); gl.uniform1f(u.uVig, L.vig ?? .18); gl.uniform1f(u.uNear, .3); gl.uniform1f(u.uFar, 120); gl.uniform1f(u.uOrtho, L.ortho ? 1 : 0); gl.uniform1f(u.uAO, L.ao ?? 0); gl.uniform1f(u.uAOr, (L.aoR ?? 14) * H / 1000); });
      gl.bindVertexArray(null);
    }
  }
  return R;
}
