/* Exhibit E5: five openings without the Mondrian vocabulary (no ruled black lines, no trio of primaries, no blocks cut by the frame). Atelier only, the game never loads this.
   One small renderer: every scene is a signed-distance plan (letters, the country, its network, engraving) raised or cut in the shader and lit by one sun and a sky.
   Moving: three shadow rays a pixel and approximate sky occlusion. At rest: SAMPLES views with a real area light, real sky occlusion and one bounce are added up, then drawing stops.
   Kept from the game: 1180 × 820 stage, the throw switch (DEC-160), the red square that shrinks, turns and flies to Essen (DEC-185, DEC-193), no sound.
   ?treat=0..5 (0 = today). Parent page: window.STAGE, the same calls as stage.js. */
import { GERMANY as DE } from '../bauhaus/r15/mapdata.js';
import { fit, clamp, sp, lerp, MECH, DRAW, IO, bez, kf } from './intro-art/kit.js';
import { menu, DOOR, BUILD_AT, FLY_SIZE, MENU_END } from './intro-art/menu.js';

const q = new URLSearchParams(location.search), $ = (s) => document.querySelector(s), W = 1180, H = 820, SAMPLES = 160, FALL = bez(.5, 0, .9, .6), SOFT = bez(.3, 0, .1, 1);
const P = { pace: 1, hold: .8 }; for (const [k, v] of q) if (k.startsWith('p.')) P[k.slice(2)] = +v;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- plans: distance fields in stage units (1 = 100 px) ---------- */
const TW = 1770, TH = 1230, U = 150; /* texels per unit */
function edt(f, n, d, v, z) { let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; for (let i = 1; i < n; i++) { let s; do { const r = v[k]; s = (f[i] - f[r] + i * i - r * r) / (i - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = i; z[k] = s; z[k + 1] = 1e20; } for (let i = 0, j = 0; i < n; i++) { while (z[j + 1] < i) j++; const r = v[j]; d[i] = f[r] + (i - r) * (i - r); } }
/* signed distance of whatever paint() fills, from antialiased coverage so edges are exact to a fraction of a texel */
function sdf(paint, n = 1) { const c = Object.assign(document.createElement('canvas'), { width: TW, height: TH }), g = c.getContext('2d', { willReadFrequently: true }); g.scale(U, U); paint(g); const px = g.getImageData(0, 0, TW, TH).data, N = TW * TH, A = new Float32Array(N), B = new Float32Array(N), big = 1e9;
  for (let i = 0; i < N; i++) { const a = px[i * 4 + 3] / 255; A[i] = a >= 1 ? 0 : a <= 0 ? big : Math.max(0, .5 - a) ** 2; B[i] = a >= 1 ? big : a <= 0 ? 0 : Math.max(0, a - .5) ** 2; }
  const m = TW, f = new Float64Array(m), d = new Float64Array(m), v = new Uint16Array(m), z = new Float64Array(m + 1); for (const D of [A, B]) { for (let x = 0; x < TW; x++) { for (let y = 0; y < TH; y++) f[y] = D[y * TW + x]; edt(f, TH, d, v, z); for (let y = 0; y < TH; y++) D[y * TW + x] = d[y]; } for (let y = 0; y < TH; y++) { for (let x = 0; x < TW; x++) f[x] = D[y * TW + x]; edt(f, TW, d, v, z); for (let x = 0; x < TW; x++) D[y * TW + x] = d[x]; } }
  return soften(A.map((a, i) => (Math.sqrt(a) - Math.sqrt(B[i])) / U), n); }
/* box blur, two passes: takes the texel steps out of an edge, or (wide) turns a coastline into something a mill could cut */
function soften(F, r) { const G = new Float32Array(F.length), k = 1 / (2 * r + 1); for (let e = 0; e < 2; e++) { for (let y = 0; y < TH; y++) { let s = 0; const o = y * TW, at = (x) => F[o + Math.max(0, Math.min(TW - 1, x))]; for (let x = -r; x <= r; x++) s += at(x); for (let x = 0; x < TW; x++) { G[o + x] = s * k; s += at(x + r + 1) - at(x - r); } } for (let x = 0; x < TW; x++) { let s = 0; const at = (y) => G[Math.max(0, Math.min(TH - 1, y)) * TW + x]; for (let y = -r; y <= r; y++) s += at(y); for (let y = 0; y < TH; y++) { F[y * TW + x] = s * k; s += at(y + r + 1) - at(y - r); } } } return F; }
const FONT = (w, s) => `${w} ${s}px Futura, "Futura PT", Jost, "Century Gothic", sans-serif`;
const word = (g, t, x, y, size, o = {}) => { g.font = FONT(o.w ?? 700, 100); g.letterSpacing = (o.ls ?? 0) + 'px'; g.textAlign = 'left'; const k = size / 100, w = (g.measureText(t).width - (o.ls ?? 0)) * k; g.save(); g.translate(o.mid ? x - w / 2 : x, y); g.scale(k, k); g.fillText(t, 0, 0); g.restore(); return w; };
const fitW = (g, t, w, o) => { g.font = FONT(o?.w ?? 700, 100); g.letterSpacing = (o?.ls ?? 0) + 'px'; return w / (g.measureText(t).width - (o?.ls ?? 0)) * 100; };
/* distance to line work, plus how far along the current it lies; only texels within R are touched */
function lines(segs, R = .4, sq = false) { const D = new Float32Array(TW * TH).fill(R), A = new Float32Array(TW * TH).fill(9);
  for (const [a, b, ta = 0, tb = 0, w = 0] of segs) { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1e-9, i0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - R) * U)), i1 = Math.min(TW - 1, Math.ceil((Math.max(a[0], b[0]) + R) * U)), j0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - R) * U)), j1 = Math.min(TH - 1, Math.ceil((Math.max(a[1], b[1]) + R) * U));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = (i + .5) / U - a[0], y = (j + .5) / U - a[1], h = clamp((x * dx + y * dy) / l2), d = (sq ? Math.max(Math.abs(x), Math.abs(y)) + .29 * Math.max(0, Math.min(Math.abs(x), Math.abs(y)) - .06) : Math.hypot(x - dx * h, y - dy * h)) - w, n = j * TW + i; if (d < D[n]) { D[n] = d; A[n] = lerp(ta, tb, h); } } } return [D, A]; }

/* the country as every scene needs it: outline, links with arrival times from Essen (0 to 1), towns */
function country(x, y, w, h) { const m = fit(x * 100, y * 100, w * 100, h * 100), at = {}, C = DE.cities.map((c) => ({ id: c.id, p: m.P(c.x, c.y).map((v) => v / 100) })); C.forEach((c) => (at[c.id] = c.p)); const src = (DE.cities.find((c) => c.name === 'Essen') || DE.cities[0]).id, T = { [src]: 0 };
  for (let n = 0; n < 60; n++) for (const [a, b] of DE.edges) { const l = Math.hypot(at[a][0] - at[b][0], at[a][1] - at[b][1]); if (T[a] != null && !(T[b] <= T[a] + l)) T[b] = T[a] + l; if (T[b] != null && !(T[a] <= T[b] + l)) T[a] = T[b] + l; }
  const mx = Math.max(...Object.values(T)); for (const k in T) T[k] /= mx; return { src: at[src], land: (g) => { g.save(); g.scale(.01, .01); g.lineJoin = 'round'; g.lineWidth = 9; g.fill(m.land); g.stroke(m.land); g.restore(); }, segs: DE.edges.map(([a, b]) => [at[a], at[b], T[a], T[b]]), towns: C.filter((c) => c.id !== src).map((c) => [c.p, c.p, T[c.id], T[c.id]]), n: C.length }; }

/* ---------- shader ---------- */
const VS = `#version 300 es
void main(){ gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.); }`;
const FS = (n) => `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
#define SCENE ${n > 5 ? 2 : n}
#define MENU ${n < 6 ? 0 : n < 9 ? 1 : 2}
uniform sampler2D uA,uB; uniform vec2 uRes,uJit; uniform vec3 uEye,uR,uU,uF,uSun,uSunC,uSky,uHor,uRed,uSw,uBg; uniform vec4 uQ,uRnd,uK,uM,uN; uniform float uTan,uStill,uTop,uSunS,uRedR,uRedS; out vec4 o;
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return n2(p)*.5+n2(p*2.1+7.)*.3+n2(p*4.3+3.)*.2; }
const vec2 PL=vec2(11.8,8.2);
vec4 A(vec2 p){ vec2 c=clamp(p,vec2(0),PL); vec4 t=texture(uA,c/PL); float e=length(p-c); t.r+=e; t.b+=e; if(e>0.) t.g=.4; return t; }
vec4 B(vec2 p){ vec2 c=clamp(p,vec2(0),PL); vec4 t=texture(uB,c/PL); float e=length(p-c); t.r+=e; t.g+=e; return t; }
float ext(float d,float z,float h,float r){ vec2 w=vec2(d+r,abs(z-h*.5)-h*.5+r); return min(max(w.x,w.y),0.)+length(max(w,0.))-r; }
float rbox(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float groove(float d,float w,float b){ return 1.-smoothstep(w,w+b,d); }
/* uSw: centre of the slab at rest, uK: travel now, half length of the track, half height, slab half width */
float track(vec2 p){ return rbox(p-vec2(uSw.x-uK.w+uK.y,uSw.y),vec2(uK.y,uK.z)+.035,uSw.z); }
float slab(vec3 p,float h,float r){ return ext(rbox(p.xy-vec2(uSw.x+uK.x,uSw.y),vec2(uK.w,uK.z)-.02,uSw.z*.8),p.z,h,r); }
float red(vec3 p,float r){ vec3 q=p-uRed; float c=cos(uRedR),s=sin(uRedR); q.xy=mat2(c,-s,s,c)*q.xy; vec3 e=abs(q)-uRedS+r; return length(max(e,0.))+min(max(e.x,max(e.y,e.z)),0.)-r; }
vec2 mn(vec2 a,vec2 b){ return a.x<b.x?a:b; }
#if SCENE==1
/* Cast: one pour of ivory mineral. Letters stand proud, the country lies sunk in it, its network is engraved */
vec2 map(vec3 p){ vec4 a=A(p.xy),b=B(p.xy); float in_=smoothstep(.022,-.022,a.b),h=-.11*in_-.075*groove(a.g,.012,.030)*in_-.10*smoothstep(.02,-.02,track(p.xy)); h-=.1*smoothstep(.02,-.02,rbox(p.xy-uRed.xy,vec2(.235),.04));
  vec2 r=vec2((p.z-h)*.72,1.); r=mn(r,vec2(ext(a.r,p.z,.24,.035),2.)); r=mn(r,vec2(ext(b.g-.058,p.z+.115,.20,.016),2.)); r=mn(r,vec2(slab(p,.17,.035),4.)); return mn(r,vec2(red(p,.035),3.)); }
#elif SCENE==2
/* Night shift: graphite table, ivory letters, the towns are small houses with a lit window band */
#if MENU==0
vec2 map(vec3 p){ vec4 a=A(p.xy),b=B(p.xy); float in_=smoothstep(.02,-.02,a.b),h=.12*in_-.05*groove(a.g,.012,.026)*in_-.08*smoothstep(.02,-.02,track(p.xy));
  vec2 r=vec2((p.z-h)*.66,1.); r=mn(r,vec2(ext(a.r,p.z,.26,.03),2.)); r=mn(r,vec2(ext(b.g-.058,p.z-.05,.17+.20*fract(b.b*7.3),.008),5.)); r=mn(r,vec2(slab(p,.17,.035),4.)); return mn(r,vec2(red(p,.03),3.)); }
#else
/* the menu (exhibit E6). uM: how far the name has slid up, PLAY sunk (0 to 1), time of the keys' rise (s), keys held down (0 or 1); uN: first row, row pitch, wells from y to y */
float rise(float y){ float i=y<1.2?3.:clamp(floor((y-uN.x)/uN.y),0.,4.),t=clamp((uM.z-.09*i)/.36,0.,1.); return t*t*(3.-2.*t); }
float well(vec2 p){ vec2 c=vec2(.6+1.68+clamp(floor((p.x-.47)/3.62),0.,2.)*3.62,(uN.z+uN.w)*.5); return rbox(p-c,vec2(1.68,(uN.w-uN.z)*.5),.06); }
vec2 map(vec3 p){ vec4 a=A(p.xy),b=B(p.xy); float in_=smoothstep(.02,-.02,a.b),h=.12*in_-.05*groove(a.g,.012,.026)*in_-.08*(1.-uM.y)*smoothstep(.02,-.02,track(p.xy)),fl=0.,k=rise(p.y);
#if MENU==2
  fl=p.y>1.6?-.16-.10*uM.w:0.; h+=fl*smoothstep(.02,-.02,well(p.xy)); a.r=min(a.r,9.);
#endif
  h-=.10*smoothstep(.012,-.012,b.a-.03)*min(1.,k*5.);
  vec2 r=vec2((p.z-h)*.66,1.); r=mn(r,vec2(ext(A(p.xy+vec2(0.,p.y<6.4?uM.x:0.)).r,p.z-fl,.26,.03),2.)); r=mn(r,vec2(ext(b.g-(MENU>1?.036:.058),p.z-.05-fl,MENU>1?.17:.17+.20*fract(b.b*7.3),.008),5.));
  if(uM.y<.999) r=mn(r,vec2(slab(p+vec3(0,0,uM.y*.3),.17,.035),4.)); r=mn(r,vec2(ext(b.a,p.z+.28-.24*k+.10*uM.w,.24,.03),4.3)); return mn(r,vec2(red(p,.03),3.)); }
#endif
#elif SCENE==3
/* Red city: the name is the architecture. Ground, walls and roofs are one pigment */
float tall(vec2 p){ return uQ.x*1.02; }
vec2 map(vec3 p){ vec4 a=A(p.xy); float h=-.10*smoothstep(.02,-.02,track(p.xy)),H=tall(p.xy); vec2 pp=p.xy-PL*.5; float g=ext(rbox(pp-vec2(0,uQ.w),vec2(8.6),.06),p.z+3.,3.,.05);
  g=max(g,(p.z-h)*.8); vec2 r=vec2(g,1.); r=mn(r,vec2(ext(a.r,p.z,H,.018)*.86,2.)); r=mn(r,vec2(slab(p,.2,.035),4.)); return mn(r,vec2(red(p,.03),3.)); }
#elif SCENE==4
/* Instrument: a moulded housing; the country is a field of drilled holes with lamps behind them */
const float PT=.137; vec2 cell(vec2 p){ return (floor((p-vec2(7.98,4.1))/PT)+.5)*PT+vec2(7.98,4.1); }
float hole(vec2 p){ vec2 c=cell(p); float in_=step(length(c-vec2(7.98,4.1)),2.72); return in_>.5?length(p-c)-.041:.1; }
vec2 map(vec3 p){ float b=rbox(p.xy-PL*.5,vec2(5.42,3.62),.42),h=-.14*groove(hole(p.xy),0.,.018)-.12*smoothstep(.02,-.02,track(p.xy)); h-=.022*groove(abs(length(p.xy-vec2(7.98,4.1))-2.98),.006,.014);
  h-=.05*smoothstep(.015,-.015,rbox(p.xy-uRed.xy,vec2(.255),.05)); vec2 r=vec2(p.z+.9,6.); float body=ext(b,p.z+.9,.9,.09); if(b<-.12) body=(p.z-h)*.6; r=mn(r,vec2(body,1.)); r=mn(r,vec2(slab(p,.16,.05),4.)); return mn(r,vec2(red(p,.035),3.)); }
#else
/* Long shadow: a plaster wall in late sun. What we see of the grid is the shadow it throws */
vec2 map(vec3 p){ vec4 a=A(p.xy); float h=-.09*smoothstep(.02,-.02,track(p.xy)); vec2 r=vec2((p.z-h)*.8,1.); r=mn(r,vec2(ext(a.r,p.z,.10,.012),2.)); r=mn(r,vec2(slab(p,.16,.035),4.)); return mn(r,vec2(red(p,.03),3.)); }
#endif
vec3 nor(vec3 p){ vec2 e=vec2(.0035,-.0035); return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x); }
float march(vec3 ro,vec3 rd,float t,float tmax,int n){ for(int i=0;i<n;i++){ vec3 p=ro+rd*t; if(p.z>uTop&&rd.z>=0.) return -1.; float d=map(p).x; if(d<.0009*(1.+t*.05)) return t; t+=max(d,.0012); if(t>tmax) return -1.; } return -1.; }
float hard(vec3 p,vec3 l){ return march(p,l,.006,uTop/max(l.z,.04)+.4,64)>0.?0.:1.; }
/* moving picture: three true shadow rays spread over the sun, turned from pixel to pixel; the same light the still picture converges to, so nothing pops */
float soft(vec3 p,vec3 l){ vec3 x=normalize(cross(l,vec3(.31,.2,.93))),y=cross(l,x); float w=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.; for(int i=0;i<3;i++){ float a=w+float(i)*2.4,r=uSunS*sqrt((float(i)+.5)/3.); s+=hard(p,normalize(l+(x*cos(a)+y*sin(a))*r)); } return s/3.; }
#if SCENE==5
/* the pylons stand between sun and wall: the further a part is from the wall, the softer its edge. uQ.xy: how far the sun has moved */
float ln(float d,float w,float s){ return smoothstep(-s,s,w-d)*min(1.,w/s*1.3+.12); }
float grid(vec2 p,vec2 j){ float hi=clamp((8.2-p.y)/8.2,0.,1.),s=.010+.058*hi; vec2 c=p+j*s*1.1; c.x+=(8.2-c.y)*uQ.x+uQ.y; vec2 m=(c+vec2(2.7,0.))*.8; if(m.x<0.||m.x>11.8||c.y<0.) return 1.; vec4 b=B(m)/.8; float ed=smoothstep(0.,.9,m.x)*smoothstep(11.8,10.9,m.x); float w=.028; float k=uStill>.5?ln(b.g,w,.006):ln(b.g,w,s); float wi=uStill>.5?ln(b.b,.017,.006):ln(b.b,.017,s); return 1.-.93*ed*max(k,wi); }
#endif
vec2 jit(){ if(uStill<.5) return vec2(0.); float a=6.2832*fract(uRnd.x+h2(gl_FragCoord.xy+13.)),r=sqrt(fract(uRnd.y+h2(gl_FragCoord.yx+29.))); return r*vec2(cos(a),sin(a)); }
vec3 alb(vec3 p,vec3 n,float id,out float ro){ ro=.8; vec2 q=p.xy+p.z*.7; float c=fb(q*1.3),f=n2(q*85.),g=n2(q*31.); vec3 a;
#if SCENE==1
  a=vec3(.76,.725,.655)*mix(.86,1.,smoothstep(-.10,-.02,p.z))*(1.+(c-.5)*.09+(f-.5)*.07+(g-.5)*.04); a*=mix(1.,.74,step(.965,h2(floor(q*42.)))*step(.45,f));
#elif SCENE==2
  a=vec3(.052,.054,.058)*(1.+(c-.5)*.3+(f-.5)*.35); if(id>1.5&&id<2.5||id>3.5) a=vec3(.78,.74,.66)*(1.+(f-.5)*.05); if(id>4.5) a=vec3(.20,.195,.185);
#if MENU>0
  if(id>4.1&&id<4.5&&(p.y<1.2||p.y>uN.x+uN.y)) a=vec3(.105,.108,.114)*(1.+(c-.5)*.2+(f-.5)*.25); /* one ivory key: the one you most likely want */
#endif
#elif SCENE==3
  a=vec3(.56,.034,.014)*(1.+(c-.5)*.16+(f-.5)*.12); if(id>1.5&&id<2.5) a=vec3(.62,.042,.018)*(1.+(c-.5)*.12+(f-.5)*.08); if(id>3.5) a=vec3(.84,.80,.72);
#elif SCENE==4
  a=vec3(.735,.72,.685)*(1.+(f-.5)*.035); ro=.5; if(id>5.5) a=vec3(.30,.27,.235)*(1.+(fb(q*.7)-.5)*.12+(f-.5)*.06); if(id>3.5&&id<4.5) a=vec3(.060,.060,.062);
#else
  a=vec3(.80,.735,.64)*(1.+(c-.5)*.10+(f-.5)*.05+(fb(q*vec2(9.,3.))-.5)*.05); if(id>1.5&&id<2.5) a=vec3(.017,.016,.016); if(id>3.5) a=vec3(.84,.79,.70);
#endif
  if(id>2.5&&id<3.5){ a=vec3(.68,.045,.020)*(1.+(f-.5)*.08+(c-.5)*.05); ro=.42; }
  /* engraving: words on slab and housing, one coat of ink */
  vec2 s=p.xy; bool sl=id>3.5&&id<4.2; if(sl) s.x-=uK.x; bool on=abs(p.x-uSw.x-(sl?uK.x:0.))<uK.w&&abs(p.y-uSw.y)<uK.z; if((sl||(id<1.5&&!on))&&n.z>.7){ float k=smoothstep(.006,-.006,B(s).r)*(1.-uM.y);
#if SCENE==4
    a=mix(a,sl?vec3(.8,.78,.74):vec3(.07),k);
#elif SCENE==2
    a=mix(a,sl?vec3(.03):vec3(.5,.47,.42),k);
#elif SCENE==3
    a=mix(a,sl?vec3(.30,.02,.01):vec3(.84,.80,.72),k);
#else
    a=mix(a,vec3(.045,.04,.036),k);
#endif
  }
  return a; }
/* lamps and the light they lay on what is near them; kept analytic so the still picture has no speckle */
vec3 glow(vec3 p,vec3 n,float id,vec3 a){ vec3 e=vec3(0.);
#if SCENE==2
  vec4 t=A(p.xy),b=B(p.xy); vec3 w=vec3(1.,.53,.20); float on=smoothstep(0.,.03,uQ.x-t.a),tw=smoothstep(0.,.05,uQ.x-b.b),head=exp(-abs(uQ.x-t.a-.012)*46.)*step(uQ.x,1.1); if(id<1.5&&t.b<.0){ e+=w*groove(t.g,.006,.014)*(on*1.5+head*5.); e+=a*w*(on*.75+head*3.)*exp(-t.g*13.)*(1.-t.g/.4)*3.2; }
  if(id<1.5||id>1.5&&id<2.5) e+=a*w*tw*4.6*exp(-max(b.g-.05,0.)*5.)*pow(clamp(1.-b.g/.4,0.,1.),1.6)*(id<1.5?1.:.25);
  if(id>4.5){ float z=fract((p.z-.05)*14.); e+=w*tw*(n.z<.5?smoothstep(.25,.35,z)*smoothstep(.85,.75,z)*2.6:.05); }
#elif SCENE==4
  if(id<1.5&&p.z<-.03){ vec2 c=cell(p.xy); float d=hole(p.xy); if(d<.02){ float in_=smoothstep(.03,-.03,A(c).b),ds=length(c-uRed.xy)/5.6,r=length(c-vec2(6.75,3.85))/4.2,on=smoothstep(0.,.05,uQ.x-r)*in_,hd=exp(-abs(uQ.x-r-.03)*26.); float v=1.-smoothstep(.0,.06,length(p.xy-c)); e+=vec3(1.,.41,.06)*(on*(.52+.62*v)*(.86+.14*h2(c*9.))+hd*in_*2.); } }
#endif
  return e; }
void main(){ vec2 f=(gl_FragCoord.xy+uJit-.5*uRes)/uRes.y*2.*uTan; vec3 rd=normalize(uF+uR*f.x+uU*f.y),ro=uEye; float t=(ro.z-uTop)/max(-rd.z,.001); if(t<0.) t=0.; float h=march(ro,rd,t,t+60.,140); vec3 col=uBg;
  if(h>0.){ vec3 p=ro+rd*h,n=nor(p); float id=map(p).y,rg; vec3 a=alb(p,n,id,rg); vec3 q=p+n*.004; float nl=max(dot(n,uSun),0.),sh=1.; 
#if SCENE==5
    float gs=grid(p.xy,jit()); 
#else
    float gs=1.;
#endif
    vec3 am; if(uStill>.5){ sh=nl>0.?hard(q,uSun):0.; float r1=fract(h2(gl_FragCoord.xy)+uRnd.x),r2=fract(h2(gl_FragCoord.yx+71.)+uRnd.y),ph=6.2832*r1,z=1.-2.*r2,s=sqrt(max(0.,1.-z*z)); vec3 d=normalize(n+vec3(cos(ph)*s,sin(ph)*s,z)*.999); float k=march(q,d,.01,5.,40);
      if(k<0.) am=mix(uHor,uSky,clamp(d.z,0.,1.)); else { vec3 b=q+d*k,m=nor(b); float ii,rr; ii=map(b).y; vec3 c=alb(b,m,ii,rr); am=c*(uSunC*max(dot(m,uSun),0.)*hard(b+m*.005,uSun)+mix(uHor,uSky,.5+.5*m.z)*.6); } }
    else { sh=nl>0.?soft(q,uSun):0.; float oc=0.,w=1.; for(int i=1;i<6;i++){ float d=.045*float(i*i)*.6; oc+=max(0.,d-map(q+n*d).x)*w/d; w*=.72; } am=mix(uHor,uSky,.5+.5*n.z)*mix(1.,.28,clamp(oc*.42,0.,1.)); }
    col=a*(uSunC*nl*sh*gs+am); vec3 hv=normalize(uSun-rd); float al=rg*rg,al2=al*al,nh=max(dot(n,hv),0.),D=al2/(3.1416*pow(nh*nh*(al2-1.)+1.,2.)),fr=pow(1.-max(dot(n,-rd),0.),5.); col+=uSunC*nl*sh*gs*min(D*.028,2.)+uSky*fr*.10*(1.-rg);
    col+=glow(p,n,id,a); }
  o=vec4(col,1.); }`;
const FADD = `#version 300 es
precision highp float; uniform highp sampler2D uA,uB; uniform float uK; out vec4 o; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); o=mix(texelFetch(uA,p,0),min(texelFetch(uB,p,0),vec4(12.)),uK); }`;
const FOUT = `#version 300 es
precision highp float; uniform highp sampler2D uA,uB; uniform float uK,uExp,uVig; out vec4 o;
vec3 tone(vec3 c){ float x=min(c.r,min(c.g,c.b)),f=x<.08?x-6.25*x*x:.04; c-=f; float p=max(c.r,max(c.g,c.b)); if(p<.76) return c; float d=.24,n=1.-d*d/(p+d-.76); c*=n/p; return mix(c,vec3(n),1.-1./(.15*(p-n)+1.)); }
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec2 s=vec2(textureSize(uA,0)),u=gl_FragCoord.xy/s-.5; vec3 c=mix(texelFetch(uA,p,0).rgb,texelFetch(uB,p,0).rgb,uK)*uExp*(1.-uVig*dot(u,u)*1.6); c=tone(max(c,0.)); c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)); o=vec4(c+(h2(gl_FragCoord.xy)-.5)/200.,1.); }`;

/* ---------- the five scenes: a plan, and a pose for every moment t (s) and slab position s (0 to 1) ---------- */
const sun = (az, h) => [Math.sin(az) * Math.cos(h), -Math.cos(az) * Math.cos(h), Math.sin(h)]; /* az 0 = from the top of the sheet, negative = from the left */
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), lamp = (c, k) => c.map((v) => v * k);
const flat = { tx: 5.9, ty: 4.1, dist: 30, pitch: Math.PI / 2, yaw: 0, tan: 4.1 / 30 };
const SW = (x, y, r = .05) => ({ c: [x + .69, y + .255], r, L: 1.4, h: .215, w: .66 }); /* same size and reach as the game's switch */
const label = (g, s, o = {}) => { word(g, 'PLAY', s.c[0], s.c[1] + .112, .31, { mid: true, ls: 6, w: 700, ...o }); };
const chev = (g, s) => { const x = s.c[0] - s.w + 2 * s.L - .34, y = s.c[1]; g.lineWidth = .032; for (const d of [0, .12]) { g.beginPath(); g.moveTo(x + d - .05, y - .1); g.lineTo(x + d + .06, y); g.lineTo(x + d - .05, y + .1); g.stroke(); } };
const titleL = (g, x, y1, w) => { const z = fitW(g, 'MASTER', w, { ls: -1 }); word(g, 'GRID', x, y1, z, { ls: -1 }); word(g, 'MASTER', x, y1 + z * .84, z, { ls: -1 }); };
const land3 = (t, a, b, z0, z1) => { const k = FALL(sp(t, a, b)), r = t - b, bounce = r > 0 && r < .16 ? .035 * Math.sin(r / .16 * Math.PI) : 0; return lerp(z0, z1, k) + bounce; };

const round = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }, signs = (g) => { for (let i = 0; i < 3; i++) round(g, 9.46 + i * .72, .4, .58, .58, .07); };
const KEYS = { 3: [3.36, 1.42, 1.2], 4: [3.3, 1.1, .92], 5: [3.0, .92, .8] }; /* first key, pitch, height; with 5 the first row is only the close key */
const SC = [null,
  { name: 'Cast', end: 4.6, sw: SW(.62, 6.86), top: .3, build() { const c = this.c = country(6.55, .72, 4.6, 6.76); return { a: [sdf((g) => titleL(g, .58, 4.98, 5.2)), ...lines(c.segs), sdf(c.land, 8)], b: [sdf((g) => { label(g, this.sw); chev(g, this.sw); }), ...lines(c.towns, .3, true), null] }; },
    pose(t, s) { const k = SOFT(sp(t, .15, 3.5)), z = land3(t, 2.75, 3.3, 5, .1); return { cam: flat, sun: sun(lerp(-1.95, -.86, k), lerp(.045, .50, k)), sunC: lamp([2.95, 2.62, 2.18], lerp(.0, 1, DRAW(sp(t, .1, 1.5)))), sunS: .055, sky: lamp([.21, .24, .29], lerp(.12, 1, k)), hor: lamp([.16, .15, .14], lerp(.12, 1, k)), red: [...this.c.src, z], rs: .2, rr: 0, top: z > .4 ? 5.4 : .34, exp: .80, vig: .22, bg: [.6, .57, .5] }; } },
  { name: 'Night shift', end: 4.7, sw: SW(.62, 6.86), build() { const c = this.c = country(6.35, .55, 5, 7.1); return { a: [sdf((g) => titleL(g, .58, 4.98, 5.1)), ...lines(c.segs), sdf(c.land, 8)], b: [sdf((g) => { label(g, this.sw); chev(g, this.sw); }), ...lines(c.towns, .4, true), null] }; },
    pose(t, s) { const k = SOFT(sp(t, 0, 4.4)), f = lerp(-.12, 1.2, IO(sp(t, .9, 3.6))), g = MECH(s), rs = lerp(.18, .0675, g), z = land3(t, .35, .95, 5, .12 + rs), n = SOFT(sp(t, 1.7, 4.2)); /* pulling PLAY turns the cube and shrinks it to its plant size (DEC-193) */ return { cam: { tx: lerp(7.6, 5.9, k), ty: lerp(3.6, 4.22, k), dist: lerp(15, 30.5, k), pitch: lerp(.62, 1.12, k), yaw: lerp(.42, 0, k), tan: 4.1 / 30 }, sun: sun(-.95, .42), sunC: mix3([.42, .50, .66], [1.5, 1.46, 1.42], n), sunS: .09, sky: lamp([.17, .21, .29], lerp(.6, 1, n)), hor: [.10, .105, .12], q: [f, 0, 0, 0], red: [...this.c.src, z], rs, rr: g * Math.PI / 2, top: z > .6 ? 5.4 : .56, exp: 1.12, vig: .5, bg: [.012, .012, .013] }; } },
  { name: 'Red city', end: 5, sw: SW(1.27, 6.98), build() { return { a: [sdf((g) => { const z = fitW(g, 'MASTER', 9.3, { ls: 1 }), o = { mid: true, ls: 1 }; word(g, 'GRID', 5.9, 3.72, z, { ...o, ls: 9 }); word(g, 'MASTER', 5.9, 6.02, z, o); }), null, null, null], b: [sdf((g) => { label(g, this.sw); chev(g, this.sw); }), null, null, null] }; },
    pose(t, s) { const k = SOFT(sp(t, .75, 4.4)), e = this.out ?? 0; return { cam: { tx: 5.9, ty: lerp(4.1, 4.02, k), dist: lerp(24, 26, k), pitch: lerp(Math.PI / 2, 1.02, k), yaw: 0, tan: 4.1 / 24 }, sun: sun(lerp(-.2, -.98, k), lerp(1.45, .36, k)), sunC: mix3([1.75, 1.7, 1.6], [3.5, 2.85, 2.1], k), sunS: .035, sky: mix3([.3, .3, .32], [.34, .35, .42], k), hor: [.3, .22, .2], q: [lerp(.02, 1, SOFT(sp(t, .55, 2.6))), 0, 0, 0], red: [0, 0, -9], rs: .01, rr: 0, top: 1.1, exp: .92, vig: .34, bg: [.5, .05, .02] }; } },
  { name: 'Instrument', end: 4.6, sw: SW(1.22, 6.3, .2), build() { const c = this.c = country(5.98, 1.72, 4, 4.86); return { a: [null, null, null, sdf(c.land, 8)], b: [sdf((g) => { word(g, 'Grid', 1.2, 2.55, .98, { w: 500, ls: -2 }); word(g, 'Master', 1.2, 3.42, .98, { w: 500, ls: -2 }); label(g, this.sw, { w: 500, ls: 8 }); chev(g, this.sw); word(g, 'Germany', 1.94, 4.86, .235, { w: 500, ls: 2 }); word(g, `${c.n} cities`, 1.94, 5.15, .235, { w: 500, ls: 2 }); }), null, null, null] }; },
    pose(t, s) { const k = SOFT(sp(t, 0, 3.6)), f = IO(sp(t, 1.25, 3.4)) * 1.15; return { cam: { tx: lerp(3.6, 5.9, k), ty: lerp(4.6, 4.1, k), dist: lerp(17, 31.5, k), pitch: lerp(.95, Math.PI / 2, k), yaw: lerp(-.3, 0, k), tan: 4.1 / 30 }, sun: sun(-.8, lerp(.5, .72, k)), sunC: [2.0, 1.86, 1.66], sunS: .11, sky: [.27, .29, .33], hor: [.19, .18, .17], q: [f + .2 * s, 0, 0, 0], red: [1.46, 4.94, lerp(.16, .055, FALL(sp(t, .8, 1.0)))], rs: .2, rr: 0, top: .4, exp: .86, vig: .26, bg: [.3, .27, .23] }; } },
  { name: 'Long shadow', end: 5, sw: SW(.62, 6.86), build() { /* two lattice masts and the lines between them, drawn as elevations; the shader throws them on the wall */
      const mast = (x, y0, h, w) => { const o = [], X = (u, s) => x + s * w * (u < .62 ? lerp(.5, .13, u / .62) : lerp(.13, .045, (u - .62) / .38)), Y = (u) => y0 - u * h, L = (u, s, v, r, k = 0) => o.push([[X(u, s), Y(u)], [X(v, r), Y(v)], 0, 0, k]); for (const s of [-1, 1]) { L(0, s, .62, s, .012); L(.62, s, 1, s, .006); }
        const N = [0, .17, .31, .43, .53, .62, .70, .78, .86, .93, 1]; for (let i = 0; i < 10; i++) { L(N[i], -1, N[i + 1], 1); L(N[i], 1, N[i + 1], -1); L(N[i + 1], -1, N[i + 1], 1); } for (const [u, a] of [[.66, .62], [.78, .78], [.90, .52]]) for (const s of [-1, 1]) { const T = [x + s * w * a, Y(u) - .02 * h]; o.push([[X(u, s), Y(u)], T], [[X(u + .06, s), Y(u + .06)], T], [T, [T[0], T[1] + .035 * h], 0, 0, .012]); } return { o, tip: (u, a, s) => [x + s * w * a, Y(u) + .015 * h] }; };
      const m1 = mast(8.6, 8.3, 7.7, 2.1), m2 = mast(4.1, 8.3, 4.3, 1.15), wire = []; for (const [u, a] of [[.66, .62], [.78, .78], [.90, .52]]) for (const s of [-1, 1]) for (const [A, B, g] of [[m2.tip(u, a, s), m1.tip(u, a, s), .75], [m1.tip(u, a, s), [14.2, m1.tip(u, a, s)[1] - 1.1], .9], [[-4.2, m2.tip(u, a, s)[1] + .7], m2.tip(u, a, s), .8]]) { let p = A; for (let i = 1; i <= 22; i++) { const k = i / 22, n = [lerp(A[0], B[0], k), lerp(A[1], B[1], k) + g * 4 * k * (1 - k)]; wire.push([p, n]); p = n; } }
      const E = (l) => l.map(([a, b, , , k = 0]) => [[(a[0] + 2.7) * .8, a[1] * .8], [(b[0] + 2.7) * .8, b[1] * .8], 0, 0, k * .8]);
      return { a: [sdf((g) => titleL(g, .58, 1.92, 5.4)), null, null, null], b: [sdf((g) => { label(g, this.sw); chev(g, this.sw); }), lines(E([...m1.o, ...m2.o]), .3)[0], lines(E(wire), .3)[0], null] }; },
    pose(t, s) { const k = SOFT(sp(t, 0, 4.3)), z = land3(t, 2.9, 3.4, 4, .2); return { cam: flat, sun: sun(lerp(-1.75, -1.02, k), lerp(.16, .46, k)), sunC: mix3([3.2, 1.35, .62], [3.15, 2.42, 1.66], SOFT(sp(t, 0, 3.6))), sunS: .03, sky: mix3([.22, .24, .38], [.25, .31, .44], k), hor: [.17, .17, .21], q: [lerp(-1.5, -.26, k) - .5 * s, lerp(1.6, -.1, k), 0, 0], red: [10.15, 6.3, z], rs: .2, rr: 0, top: z > .5 ? 4.5 : .44, exp: .86, vig: .5, bg: [.6, .5, .4] }; } },
  /* the menu in Night shift's world, exhibit E6. Only tools/render-opening.mjs --menu draws these; menus.js shows the pictures. A, same table: 6 without, 7 with a saved game, 8 the challenges */
  ...[3, 4, 5].map((rows) => { const [y0, step, h] = KEYS[rows], N = () => SC[2]; return { name: 'Same table ' + rows, end: 1.35, sw: SW(.62, 6.86), build() { const c = this.c = country(6.35, .55, 5, 7.1); return { a: [sdf((g) => titleL(g, .58, 4.98, 5.1)), ...lines(c.segs), sdf(c.land, 8)], b: [sdf((g) => { label(g, this.sw); chev(g, this.sw); }), ...lines(c.towns, .4, true), sdf((g) => { for (let i = 0; i < rows; i++) if (rows !== 5 || i) round(g, .6, y0 + i * step, 5.1, h, .07); else round(g, 5.14, y0 + .04, .56, .56, .07); signs(g); })] }; },
    pose(t, s) { N().c = this.c; const o = N().pose(9, 1); return { ...o, s: 1, m: [3.4 * MECH(sp(t, .08, .92)), MECH(sp(t, 0, .34)), t - .58, this.down || 0], n: [y0 - (step - h) / 2, step, 0, 0] }; } }; }),
  /* B, three wells: 9 without, 10 with a saved game, 11 the challenges in the third well */
  ...[0, 1, 2].map((v) => { const bot = v === 1 ? 6.42 : 7.72, my = (1.95 + bot) / 2 - .42, X = (i) => .6 + 1.68 + i * 3.62; return { name: 'Three wells ' + v, end: 1.35, sw: SW(.62, 6.86), build() { const hh = v === 1 ? 2.9 : 3.7, c = this.c = country(X(0) - 1.3, my - hh / 2, 2.6, hh); return {
      a: [sdf((g) => { word(g, 'GRID MASTER', .58, 1.18, .92, { ls: -1 }); const z = v === 1 ? .95 : 1.12; g.beginPath(); for (const d of [-.62, .28]) { g.moveTo(X(1) + (d - .28) * z, my - z); g.lineTo(X(1) + (d + .12) * z, my - z); g.lineTo(X(1) + (d + .82) * z, my); g.lineTo(X(1) + (d + .12) * z, my + z); g.lineTo(X(1) + (d - .28) * z, my + z); g.lineTo(X(1) + (d + .42) * z, my); g.closePath(); } g.fill();
        if (v < 2) for (const [x, y, n] of [[-.5, -.55, 1], [.5, -.55, 0], [-.5, .55, 0], [.5, .55, 0]]) { g.beginPath(); if (n) g.arc(X(2) + x * z, my + y * z, .36 * z, 0, 7); else g.rect(X(2) + (x - .32) * z, my + (y - .32) * z, .64 * z, .64 * z); g.fill(); } }), ...lines(c.segs), sdf(c.land, 4)],
      b: [null, ...lines(c.towns, .4, true), sdf((g) => { signs(g); if (v === 1) round(g, .6, 6.72, 7.9, .84, .07); if (v === 2) { round(g, X(2) + 1.0, 2.05, .56, .56, .07); for (let i = 0; i < 4; i++) round(g, X(2) - 1.56, i ? 3.26 + i * 1.12 : 2.76, 3.12, i ? 1 : 1.5, .07); } })] }; },
    pose() { const N = SC[2]; N.c = this.c; const o = N.pose(9, 1); return { ...o, red: [this.c.src[0], this.c.src[1], .0], rs: .085, m: [0, 1, 9, this.down || 0], n: [v === 1 ? 6.6 : -9, 1, 1.95, bot] }; } }; }),
];

/* ---------- renderer ---------- */
const cv = $('#gl'), ov = $('#ov'), sw = $('#sw'), stage = $('#s'), hud = $('#hud'), gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }), g2 = ov.getContext('2d');
if (!gl) { stage.insertAdjacentHTML('beforeend', '<p id="err">This study needs WebGL 2.</p>'); throw new Error('no WebGL 2'); }
gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_color_buffer_half_float');
const prog = (f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return { p, u: new Proxy({}, { get: (o, k) => (o[k] ??= gl.getUniformLocation(p, k)) }) }; };
const tex = (w, h, i, f, t, m, d = null) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, d); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, m], [gl.TEXTURE_MAG_FILTER, m], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x; };
const PA = prog(FADD), PO = prog(FOUT), made = {}; gl.bindVertexArray(gl.createVertexArray()); let T = null, n = 0, dirty = true;
/* a: title, link distance, link arrival, land (stored r g a b); b: engraving, town distance, town arrival */
function make(i) { if (made[i]) return made[i]; const s = SC[i], { a, b } = s.build(), pack = (c) => { const d = new Float32Array(TW * TH * 4); for (let k = 0; k < 4; k++) { const v = c[k]; for (let j = 0; j < TW * TH; j++) d[j * 4 + k] = v ? v[j] : 9; } return tex(TW, TH, gl.RGBA16F, gl.RGBA, gl.FLOAT, gl.LINEAR, d); }; return (made[i] = { a: pack([a[0], a[1], a[3], a[2]]), b: pack(b), pr: prog(FS(i)) }); }
const size = () => { const r = document.documentElement, k = Math.min(r.clientWidth / W, r.clientHeight / H); stage.style.transform = `scale(${k}) translate(-50%,-50%)`; const d = Math.min(+(q.get('dpr') ?? 1.5), devicePixelRatio || 1) /* shortcut: 1.5 for smooth motion, render the rest frame at 2 once a direction is picked */, w = Math.max(2, Math.round(W * k * d)), h = Math.max(2, Math.round(H * k * d)); if (cv.width === w && T) return; cv.width = ov.width = w; cv.height = ov.height = h;
  if (T) T.forEach((t) => { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); }); T = [0, 1, 2, 3].map(() => { const t = tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.NEAREST), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f }; }); dirty = true; };
const basis = (c) => { const cp = Math.cos(c.pitch), e = [c.tx + Math.sin(c.yaw) * cp * c.dist, c.ty + Math.cos(c.yaw) * cp * c.dist, Math.sin(c.pitch) * c.dist], f = [c.tx - e[0], c.ty - e[1], -e[2]].map((v) => v / c.dist), r = [Math.cos(c.yaw), -Math.sin(c.yaw), 0], u = [-Math.sin(c.yaw) * Math.sin(c.pitch), -Math.cos(c.yaw) * Math.sin(c.pitch), cp]; return { e, f, r, u }; };
const project = (c, p) => { const { e, f, r, u } = basis(c), d = p.map((v, i) => v - e[i]), dot = (a) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2], z = dot(f); return [W / 2 + dot(r) / z / c.tan * H / 2, H / 2 - dot(u) / z / c.tan * H / 2]; };
const bind = (u, i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); }, tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3), into = (f) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, cv.width, cv.height); };
function draw(i, o, live) { const m = make(i), s = SC[i].sw, u = m.pr.u, k = live ? 0 : n + 1, r = [.7548777, .5698403, .8191725, .6710436].map((v) => (v * k + .5) % 1), b = basis(o.cam); let L = o.sun; if (!live) { const a = 6.2832 * r[2], q = Math.sqrt(r[3]) * o.sunS, x = [Math.cos(a) * q, Math.sin(a) * q, 0], w = L[0] * x[0] + L[1] * x[1]; L = L.map((v, j) => v + x[j] - v * w); const l = Math.hypot(...L); L = L.map((v) => v / l); }
  into(live ? T[0].f : T[3].f); gl.useProgram(m.pr.p); bind(u.uA, 0, m.a); bind(u.uB, 1, m.b); gl.uniform2f(u.uRes, cv.width, cv.height); gl.uniform2f(u.uJit, live ? 0 : r[0] - .5, live ? 0 : r[1] - .5); for (const [a, v] of [['uEye', b.e], ['uR', b.r], ['uU', b.u], ['uF', b.f], ['uSun', L], ['uSunC', o.sunC], ['uSky', o.sky], ['uHor', o.hor], ['uRed', o.red], ['uSw', [...s.c, s.r]], ['uBg', o.bg]]) gl.uniform3fv(u[a], v);
  const ra = 6.2832 * r[2], rq = Math.sqrt(r[3]); gl.uniform4fv(u.uQ, o.q || [0, 0, 0, 0]); gl.uniform4fv(u.uM, o.m || [0, 0, 0, 0]); gl.uniform4fv(u.uN, o.n || [0, 1, 0, 0]); gl.uniform4f(u.uRnd, r[0], r[1], Math.cos(ra) * rq, Math.sin(ra) * rq); gl.uniform4f(u.uK, (o.s || 0) * 2 * (s.L - s.w), s.L, s.h, s.w); for (const [a, v] of [['uTan', o.cam.tan], ['uStill', live ? 0 : 1], ['uTop', o.top], ['uSunS', o.sunS], ['uRedR', o.rr], ['uRedS', o.rs]]) gl.uniform1f(u[a], v); tri();
  if (live) n = 0; else { into(T[2].f); gl.useProgram(PA.p); bind(PA.u.uA, 0, T[1].t); bind(PA.u.uB, 1, T[3].t); gl.uniform1f(PA.u.uK, 1 / k); tri(); [T[1], T[2]] = [T[2], T[1]]; n = k; }
  into(null); gl.useProgram(PO.p); bind(PO.u.uA, 0, T[0].t); bind(PO.u.uB, 1, T[1].t); const f = clamp((n - 10) / 34); gl.uniform1f(PO.u.uK, f * f * (3 - 2 * f)); gl.uniform1f(PO.u.uExp, o.exp); gl.uniform1f(PO.u.uVig, o.vig); tri(); }

/* ---------- the take: opening, rest, throw, hand-over to the menu ---------- */
let treat = clamp(+(q.get('treat') ?? 1), 0, SC.length - 1) | 0, state = 'idle', t0 = 0, S = 0, out = -1, frames = [], shot = null, last = '';
const now = () => CLOCK.t, END = () => (treat ? SC[treat].end : .4), time = () => (state === 'idle' || still ? END() : Math.min(END(), (now() - t0) / 1000 * P.pace));
const OUT = .62; /* s: the slab has hit the stop; the scene leaves, the square goes on alone */
const pic = new Image(); pic.src = 'shots/nowopen.jpg'; pic.onload = () => (dirty = true);
function paint() { const g = g2, k = ov.width / W; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, ov.width, ov.height); g.setTransform(k, 0, 0, k, 0, 0); if (!treat) { if (pic.complete) g.drawImage(pic, 0, 0, W, H); return null; }
  const o = SC[treat].pose(time(), S); o.s = S; if (out < 0) return o; const tt = (now() - out) / 1000; let c, sz, rot = 0; if (treat === 3) { /* the whole city is the red square: draw back until it is one */ const e = MECH(sp(tt, 0, OUT + .2)); o.cam = { ...o.cam, dist: lerp(26, 300, e * e), pitch: lerp(1.02, Math.PI / 2, MECH(sp(tt, 0, .5))) }; c = project(o.cam, [5.9, 4.1, 0]); sz = 17.2 / o.cam.dist / o.cam.tan * H / 2; } else { c = project(o.cam, o.red); sz = 2 * o.rs / o.cam.dist / o.cam.tan * H / 2; }
  const a = MECH(sp(tt, .05, OUT)), f = MECH(sp(tt, treat === 3 ? OUT * .7 : OUT * .55, OUT + BUILD_AT)); if (tt > OUT + .05) menu(g, Math.min(tt - OUT, MENU_END)); else if (treat === 3) { /* paper all round, the live city still inside the square */ g.fillStyle = '#EEEDE8'; g.beginPath(); g.rect(0, 0, W, H); g.rect(c[0] - sz / 2, c[1] - sz / 2, sz, sz); g.fill('evenodd'); } else { g.globalAlpha = a; g.fillStyle = '#EEEDE8'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  if (tt < OUT + BUILD_AT) { rot = Math.PI / 2 * f; g.save(); g.globalAlpha = treat === 3 ? sp(tt, .22, OUT * .62) : sp(tt, 0, .12); g.translate(lerp(c[0], DOOR.src[0], f), lerp(c[1], DOOR.src[1], f)); g.rotate(rot); const z = lerp(sz, FLY_SIZE, f); g.fillStyle = '#D7301F'; g.fillRect(-z / 2, -z / 2, z, z); g.restore(); }
  o.gone = tt > OUT + .05; return o; }
function hit(o) { const s = SC[treat]?.sw; sw.hidden = !s; if (!s) return; const x = s.c[0] - s.w, p = project(o.cam, [x, s.c[1] - s.h, .15]), r = project(o.cam, [x + 2 * s.L, s.c[1] + s.h, .15]); sw.style.cssText = `left:${p[0] - 6}px;top:${p[1] - 8}px;width:${r[0] - p[0] + 12}px;height:${r[1] - p[1] + 16}px;pointer-events:${state === 'done' && out < 0 ? 'auto' : 'none'}`; }
function loop() { requestAnimationFrame(loop); if (state === 'film' || CLOCK.seeking || !T || gl.isContextLost()) return; if (state === 'playing' && now() - t0 >= END() * 1000 / P.pace) { state = 'done'; dirty = true; } const moving = state === 'playing' || out >= 0 && now() - out < (OUT + MENU_END + .1) * 1000, key = `${treat}|${state === 'playing' ? now() : ''}|${S.toFixed(4)}|${out >= 0 ? Math.min(now(), out + 9000) : ''}`;
  if (dirty || key !== last) { dirty = false; last = key; const o = paint(); if (o) { shot = o; hit(o); if (!o.gone) draw(treat, o, true); } else sw.hidden = true; } else if (!moving && treat && out < 0 && n < SAMPLES && shot) draw(treat, shot, false); }

/* the throw switch, DEC-160: heavy, a detent at a third, falls back if let go early; a tap only nudges it */
let drag = null, vel = 0, goal = 0, run = 0; const spring = () => { const step = (p) => { const m = now(), d = Math.min(.05, (m - p) / 1000); for (let i = 0, h = d / 8; i < 8 && d; i++) { vel += (-230 * (S - goal) - 24 * vel) * h; S += vel * h; if (S > 1) { S = 1; if (vel > 1 && out < 0) { setTimeout(() => { if (S > .9 && out < 0) { out = now(); } }, 160); } vel *= -.28; } if (S < 0) { S = 0; vel *= -.28; } } if (Math.abs(vel) > .002 || Math.abs(S - goal) > .0008) run = requestAnimationFrame(() => step(m)); else { S = goal; run = 0; dirty = true; } }; if (still) { S = goal; if (S === 1) out = now(); } else if (!run) step(now()); };
sw.onpointerdown = (e) => { const r = sw.getBoundingClientRect(), s = SC[treat].sw; sw.setPointerCapture(e.pointerId); drag = { x: e.clientX, k: r.width * (1 - s.w / s.L), past: false, far: 0 }; }; sw.onpointermove = (e) => { if (!drag) return; const p = clamp((e.clientX - drag.x) / drag.k, 0, 1.1); drag.far = Math.max(drag.far, p); if (p > .42) drag.past = true; goal = drag.past ? p : Math.min(p, .33); spring(); };
sw.onpointerup = sw.onpointercancel = () => { if (!drag) return; const d = drag; drag = null; if (d.far < .02) { goal = .22; spring(); setTimeout(() => { if (!drag) { goal = 0; spring(); } }, 220); } else { goal = d.past && S > .62 ? 1.06 : 0; spring(); } }; const throwIt = () => { goal = 1.06; spring(); }; sw.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); throwIt(); } };
stage.addEventListener('pointerdown', (e) => { if (e.target !== sw && state === 'playing') { t0 = now() - END() * 1000 / P.pace; } });

const reset = () => { S = vel = goal = 0; cancelAnimationFrame(run); run = 0; out = -1; drag = null; frames = []; dirty = true; };
function play() { reset(); if (treat && !made[treat]) { t0 = now(); state = 'playing'; const o = SC[treat]; make(treat); draw(treat, { ...o.pose(0, 0), s: 0 }, true); draw(treat, { ...o.pose(0, 0), s: 0 }, false); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); } t0 = now(); state = 'playing'; CLOCK.paused = false; }
let want = null, seeking = false; async function seek(ms) { want = ms; if (seeking) return; seeking = true; try { while (want != null) { const m = want; want = null; play(); await CLOCK.ahead(m); } } finally { seeking = false; CLOCK.paused = true; dirty = true; } }
const pct = (a, p) => (a.length ? [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))] : 0);
CLOCK.onReal = (d) => { if (state === 'playing' && !CLOCK.paused && frames.length < 3000) frames.push(d); if (!hud.hidden) { const p = pct(frames.slice(-90), .5); hud.textContent = `${p ? Math.round(1000 / p) : 0} fps\npicture ${cv.width}×${cv.height}\nlight ${Math.round(100 * n / SAMPLES)} %`; } };
window.STAGE = { play, idle: () => { reset(); state = 'done'; t0 = now() - 1e6; }, seek, throwIt, params: P, step: (d = 1) => { CLOCK.paused = true; const t = now() - t0; return d > 0 ? CLOCK.ahead(1000 / 60) : seek(Math.max(0, t - 1000 / 60)); },
  set(o) { if (o.params) Object.assign(P, o.params); if (o.hud != null) hud.hidden = !o.hud; if (o.rate) CLOCK.rate = o.rate; if (o.paused != null) CLOCK.paused = o.paused; if (o.treat != null) { treat = o.treat; CLOCK.paused = false; play(); } },
  get state() { return { state, seeking, t: Math.min(now() - t0, END() * 1000 / P.pace), dur: END() * 1000 / P.pace, paused: CLOCK.paused, light: n / SAMPLES, out: out >= 0 }; }, /* tools/render-opening.mjs: one finished picture at time t (s), slab at s, with spp samples spread over the shutter */
  shot(t, s = 0, spp = 48, shutter = 0, box = null, gone = false) { if (box) { const k = cv.width / W; gl.enable(gl.SCISSOR_TEST); gl.scissor(box[0] * k, cv.height - (box[1] + box[3]) * k, box[2] * k, box[3] * k); } else gl.disable(gl.SCISSOR_TEST); state = 'film'; CLOCK.paused = true; n = 0; make(treat); SC[treat].down = STAGE.down; for (let j = 0; j < spp; j++) { const o = { ...SC[treat].pose(t + shutter * (j / spp - .5), s), s }; if (gone) o.red = [o.red[0], o.red[1], -9]; draw(treat, o, false); if (j % 4 === 3) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); /* small batches: the GPU watchdog drops the context otherwise */ } if (gl.isContextLost()) throw new Error('context lost'); return cv; }, place: (t, s, p) => { const o = SC[treat].pose(t, s); return project(o.cam, p || o.red); },
  report: () => ({ frames: frames.length, p50: pct(frames, .5), p95: pct(frames, .95), max: Math.max(0, ...frames), work95: 0, slow: frames.filter((x) => x > 25).length }), debug: () => SC };
await document.fonts?.ready; addEventListener('resize', size); size(); play(); loop(); document.documentElement.dataset.ready = '1';
