/* GM2 round 15: the in-game board renderer, moved from prototypes/placement/gl2.js (the prototype stays as it was).
   Round 15 changes: six player lights (uPCol[6]), eight regions (uLift/uRegOn/uRegC[8], Europe and North America have 7),
   and destroy(), since every game phase mounts a fresh screen. Original note:
   GM2 placement prototype: the studio renderer, rebuilt for a photographed physical board.
   Fork of bauhaus/r15/gl.js (same instanced API: mesh / add / remove / hold / project / groundHit) with the causes of the
   "browser game" look removed:
   - shadows: contact-hardening soft shadows (blocker search + rotated Poisson PCF), normal-offset bias instead of a large
     depth bias (no detached or doubled shadows), a tight light frustum that follows the camera, 4096 map where possible;
   - light in linear space into an HDR target (RGBA16F, or an encoded RGBA8 fallback), ACES filmic tonemap and a warm grade;
   - a shallow depth of field focused on the camera target, as a macro lens would;
   - no screen-space ink outline or depth-crease AO (they drew the halos); occlusion is baked into the materials instead;
   - materials: ivory board with engraved channels cut by a baked distance field (mode 5), deep water (3), ceramic (4),
     painted piece with base occlusion (6), soft contact shadow (7), warm light pool (8); up to 4 small amber point lights. */
import { M4, hex } from './gl.js';
export { M4, hex };

/* regions: the nearest city decides a point's region (the official assignment, the same Voronoi the seams are cut on);
   each region's lift moves everything standing on it, so a region rises or sinks whole: slab, foundations, channels, type */
const LIFT = `uniform vec4 uCity[64]; uniform int uCityN; uniform float uLift[8]; uniform float uLiftOn;
float regionOf(vec2 p){ float d1=1e9, r=0.; for(int i=0;i<64;i++){ if(i>=uCityN) break; vec2 d=p-uCity[i].xy; float q=dot(d,d); if(q<d1){ d1=q; r=uCity[i].z; } } return r; }
/* a vertex's region: baked into the board's own vertices (emit + 1000·(r+1)), else the whole object goes with the region under
   its origin, so nothing rigid ever tears across a border; only geometry baked at the world origin falls back to per vertex */
float regionAt(vec2 w, vec2 org, float ae){ if(ae>500.) return floor(ae/1000.+.5)-1.; return regionOf(dot(org,org)>1e-8?org:w); }
float emitOf(float ae){ return ae>500.?ae-(floor(ae/1000.+.5))*1000.:ae; }`;
const VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec4 aCol; layout(location=3) in float aEmit;
layout(location=4) in vec4 iM0; layout(location=5) in vec4 iM1; layout(location=6) in vec4 iM2; layout(location=7) in vec4 iM3;
layout(location=8) in vec4 iTint; layout(location=9) in vec4 iEx;
uniform mat4 uVP; uniform mat4 uLVP; uniform float uNOff; ${LIFT} flat out float vReg;
out vec3 vN; out vec3 vW; out vec4 vCol; out float vEmit; out vec4 vEx; out vec4 vL; out vec3 vLocal; out float vTm; out float vAO; out vec4 vT; out vec3 vA0; out vec3 vA2;
void main(){ mat4 M=mat4(iM0,iM1,iM2,iM3); vec4 w=M*vec4(aPos,1.);
  vW=w.xyz; vN=normalize(mat3(M)*aNrm); vCol=vec4(mix(aCol.rgb,iTint.rgb,aCol.a*iTint.a),1.);
  float ae=emitOf(aEmit); vEmit=max(ae,0.); vAO=ae<-.001?-ae:1.; vTm=aCol.a*iTint.a; vEx=iEx; vLocal=aPos; vT=iTint; vA0=iM0.xyz; vA2=iM2.xyz;
  float rg=-1., lf=0.; if(uLiftOn>.5||abs(iEx.w-5.)<.5){ rg=regionAt(w.xz,iM3.xz,aEmit); if(uLiftOn>.5&&abs(iEx.w-3.)>.5) lf=uLift[int(rg+.5)]; } vReg=rg; /* the sea never moves */
  vec4 wl=w+vec4(0.,lf,0.,0.); vL=uLVP*vec4(wl.xyz+vN*uNOff,1.); gl_Position=uVP*wl; }`; /* vW stays unlifted: the surface logic (top, floor, cut) reads the board's own frame */

const COMMON = `
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 q){ return vnoise(q)*.5+vnoise(q*2.03+7.1)*.3+vnoise(q*4.11+3.3)*.2; }
uniform sampler2D uGroove; uniform vec4 uGBox; uniform float uGMin, uGRange;
float groove(vec2 xz){ return texture(uGroove,(xz-uGBox.xy)*uGBox.zw).r; }`;

const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vN; in vec3 vW; in vec4 vCol; in float vEmit; in vec4 vEx; in vec4 vL; in vec3 vLocal; in float vTm; in float vAO; in vec4 vT; in vec3 vA0; in vec3 vA2; flat in float vReg;
uniform float uRegOn[8]; uniform vec2 uRegDim; uniform float uLiftOn;
uniform sampler2D uText; uniform vec3 uInk, uInkHot, uPlate, uInk2;
uniform vec3 uEye, uLdir, uKey, uSky, uGround, uEmitCol, uWater, uSeam; uniform vec3 uPCol[6]; uniform vec4 uShock; uniform float uBoard, uWrap, uShadowOn, uAmb, uShK, uEnc, uChD, uPen, uSearch, uTime, uSBias, uPenMin;
uniform sampler2DShadow uShadow; uniform sampler2D uShadowRaw;
uniform vec4 uPL[4]; uniform vec3 uPLCol; uniform float uMat, uGlowPass, uGS, uCoreOwn; uniform vec2 uSeamK; uniform vec4 uRect, uRectL, uSpot; uniform vec4 uMatA, uMatB, uMatC; uniform vec3 uRegC[8];
${COMMON}
out vec4 o;
/* mineral board materials, world-space so the grain keeps one physical scale everywhere (a plinth is ~0.22 units, a grain
   ~0.001). Every layer fades by its own screen footprint, so nothing shimmers at gameplay zoom: there the surface reads as
   tone and roughness, close up as pores and aggregate. 0 honed limestone, 1 cast plaster, 2 fine mineral composite */
float pit(vec2 p, float sc, float dens, float rad, out vec2 dir){ vec2 q=p*sc, c=floor(q), f=fract(q); float h=h21(c); dir=vec2(0.);
  if(h>dens) return 0.; vec2 o=vec2(h21(c+3.1),h21(c+7.7))*.6+.2; vec2 d=f-o; float r=rad*(.6+.8*h21(c+1.7)), l=length(d); dir=d/max(l,1e-4);
  return 1.-smoothstep(r*.45,r,l); }
float fade(vec2 q){ return 1.-smoothstep(.25,.7,length(fwidth(q))); }
/* aggregate chip: a rounded, slightly elongated grain with its own colour key hc; round shapes, never square cells */
float chip(vec2 p, float sc, float dens, float rad, out float hc){ vec2 q=p*sc, c=floor(q), f=fract(q); float h=h21(c); hc=h21(c+5.3); if(h>dens) return 0.;
  vec2 o=vec2(h21(c+3.1),h21(c+7.7))*.5+.25; float r=rad*(.5+.9*h21(c+1.7)), l=length((f-o)*vec2(1.,.75+.5*h21(c+2.2))); return 1.-smoothstep(r*.78,r,l); }
/* five manufacturing concepts, each its own physical model (not one texture re-tinted): 0 honed limestone, 1 unglazed
   pigmented porcelain, 2 machined mineral composite, 3 micro-terrazzo, 4 satin enamel, 5 the porcelain/ivory synthesis.
   The body colour comes from the caller (uMatA); here only what the process leaves in the surface */
void mineral(vec2 p, float k, float flat_, inout vec3 n, inout vec3 alb, inout float rough){
  int M=int(uMat+.5); vec3 t=vec3(1,0,0), b=vec3(0,0,1); rough=uMatA.w; vec2 dir, g=vec2(0.);
  float c1=fbm(p*1.8), c2=fbm(p*9.+5.);
  if(M==0){ /* quarried and honed: bedding veils, a soft cloud, pale shell fragments, open pores that hold their own shadow */
    float bd=fbm(vec2(p.x*1.4+p.y*.35,p.y*7.5)+2.); alb*=1.+((c1-.5)*.07+(bd-.5)*.09+(c2-.5)*.035)*k;
    float sf=pit(p,70.,.06,.34,dir)*fade(p*210.); alb*=1.+sf*.07*k;
    float pp=pit(p,240.,.15,.22,dir)*fade(p*720.)*k; alb*=1.-pp*.09; n=normalize(n-vec3(dir.x,0.,dir.y)*pp*.4*flat_);
    vec2 gq=p*600.; g=vec2(vnoise(gq)-.5,vnoise(gq*1.13+9.)-.5)*.03*fade(gq); rough=clamp(rough+(c2-.5)*.14,.3,.95); }
  else if(M==1||M==5){ /* slip-cast and fired: pigment through the body, almost no texture, a faint cloud from the firing and
       a satin bloom where the kiln burnished it */
    alb*=1.+(c1-.5)*.022*k; vec2 gq=p*240.; g=vec2(vnoise(gq)-.5,vnoise(gq+9.)-.5)*.014*fade(gq);
    rough=clamp(rough+(c2-.5)*.08,.2,.9);
    if(M==5){ /* + the composite's machining: a whisper of linear tooling that breaks up the sheen, not the tone */
      vec2 mq=vec2(p.x*6.,p.y*900.); float st=vnoise(mq)*.6+vnoise(mq*vec2(.5,.47)+3.)*.4, sf2=fade(vec2(0.,mq.y*.25));
      g+=vec2(0.,(st-.5)*.016*sf2); rough=clamp(rough+(st-.5)*.12*sf2,.2,.9);
      /* round 16 (DEC-034, "more stone structure"): the composite shows its stone: faint bedding veils, a cloud and fine
         closed pores in the tone, never a pattern that competes with the cities */
      float bd=fbm(vec2(p.x*1.4+p.y*.35,p.y*7.5)+2.); alb*=1.+((c1-.5)*.045+(bd-.5)*.06+(c2-.5)*.03)*k;
      float pp=pit(p,240.,.15,.22,dir)*fade(p*720.)*k; alb*=1.-pp*.06; n=normalize(n-vec3(dir.x,0.,dir.y)*pp*.25*flat_); } }
  else if(M==2){ /* machined: fine parallel tooling along the slab, perfectly even tone, the sheen broken into streaks */
    vec2 mq=vec2(p.x*7.,p.y*1200.); float st=vnoise(mq)*.6+vnoise(mq*vec2(.5,.43)+3.)*.4, sf2=fade(vec2(0.,mq.y*.25));
    alb*=1.+((st-.5)*.018*sf2+(c1-.5)*.012)*k; g=vec2(0.,(st-.5)*.03*sf2); rough=clamp(rough+(st-.5)*.18*sf2,.2,.9); }
  else if(M==3){ /* poured, ground and polished: two sizes of aggregate in a fine binder, each chip its own mineral */
    float hc, hc2; float a1=chip(p,170.,.5,.3,hc)*fade(p*510.), a2=chip(p+.31,380.,.5,.3,hc2)*fade(p*1140.);
    vec3 m1=hc<.3?vec3(.7,.69,.68):hc<.55?vec3(1.07,.97,.82):hc<.8?vec3(.82,.82,.83):vec3(1.07,1.06,1.04);
    vec3 m2=hc2<.4?vec3(.76,.75,.74):hc2<.7?vec3(1.05,.98,.88):vec3(.9,.9,.9);
    alb*=mix(vec3(1.),m1,a1*.55*k)*mix(vec3(1.),m2,a2*.45*k)*(1.+(c1-.5)*.02*k); rough=clamp(rough-a1*.05+(c2-.5)*.05,.15,.9); }
  else if(M==4){ /* sprayed and stoved satin enamel over a steel sheet: the faint orange-peel of the coat, nothing else */
    vec2 oq=p*130.; g=vec2(vnoise(oq)-.5,vnoise(oq+4.)-.5)*.018*fade(oq*.4); alb*=1.+(c1-.5)*.01*k; rough=clamp(rough+(c2-.5)*.04,.15,.9); }
  if(M==6){ rough=uMatA.w; alb*=1.+(c1-.5)*.012*k; g=vec2(0.); }
  n=normalize(n+(t*g.x+b*g.y)*flat_*k); }
const vec2 PD[16]=vec2[](vec2(-.94,-.4),vec2(.95,-.77),vec2(-.09,-.93),vec2(.34,.29),vec2(-.92,.46),vec2(-.82,-.15),vec2(-.38,.28),vec2(-.27,-.76),
  vec2(.97,.19),vec2(.44,-.88),vec2(.54,.79),vec2(-.24,.97),vec2(.14,-.25),vec2(.76,-.25),vec2(-.6,.73),vec2(.2,.65));
float sh(){ if(uShadowOn<.5) return 1.; vec3 p=vL.xyz/vL.w*.5+.5; if(p.z>1.||p.x<0.||p.x>1.||p.y<0.||p.y>1.) return 1.;
  float a=6.2832*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))); mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));
  /* contact-hardening: the blocker search sees occluders down to twice the bias above the receiver (it used to ignore the
     last 6 mm, which detached every shadow from its base), the penumbra is the light's angular size times the blocker's
     distance, from a texel-and-a-half at contact to the search radius in the air */
  /* Vogel (golden-angle) disc: even coverage at any radius, so a wide penumbra is a smooth gradient, not a stipple */
  float bs=0., bn=0.; for(int i=0;i<12;i++){ float fi=float(i)+.5, ra=sqrt(fi/12.), th=fi*2.39996+a; float d=texture(uShadowRaw,p.xy+vec2(cos(th),sin(th))*ra*uSearch).r; if(d<p.z-uSBias*2.){ bs+=d; bn+=1.; } }
  if(bn<.5) return 1.;
  float pen=clamp((p.z-bs/bn)*uPen,uPenMin,uSearch), s=0.;
  /* a crisp edge needs few taps; a wide one (a city high in the air) takes 32 so its gradient stays clean */
  int N=pen>uPenMin*6.?32:16; float fN=float(N);
  for(int i=0;i<32;i++){ if(i>=N) break; float fi=float(i)+.5, ra=sqrt(fi/fN), th=fi*2.39996+a; s+=texture(uShadow,vec3(p.xy+vec2(cos(th),sin(th))*ra*pen,p.z-uSBias)); }
  return s/fN; }
vec3 lin(vec3 c){ return pow(c,vec3(2.2)); }
void main(){
  vec3 n=normalize(vN); vec3 l=normalize(-uLdir); vec3 v=normalize(uEye-vW); float mode=vEx.w;
  vec3 alb=vCol.rgb; float ao=vAO, spec=.5, rough=.6, metal=0.; float alpha=vEx.y; float shg=0.;
  if(abs(mode-7.)<.5){ float k;
    if(vEx.x>0.){ /* footprint contact occlusion: a rounded rectangle the shape of the base, falling off over vEx.x (world units)
         outside it; the quad's world size comes from the instance matrix, so the falloff is even on all four sides */
      vec2 hs=.5*vec2(length(vA0),length(vA2)), pw=vLocal.xz*2.*hs, fp=max(hs-vEx.x,vec2(.001)); float rc=min(.004,min(fp.x,fp.y));
      float d=length(max(abs(pw)-fp+rc,0.))+min(max(abs(pw.x)-fp.x,abs(pw.y)-fp.y),0.)-rc;
      k=1.-smoothstep(-vEx.x*.2,vEx.x,d); k*=k; }
    else { float r=length(vLocal.xz); k=1.-smoothstep(vEx.z,1.,r); k*=k; }
    o=vec4(0.,0.,0.,k*vEx.y); return; } /* contact shadow, solid out to vEx.z */
  if(abs(mode-8.)<.5){ float r=length(vLocal.xz); float k=1.-smoothstep(.0,1.,r); k*=k;
    o=vec4(lin(uEmitCol)*vEx.x*k*.7*uGS,1.); return; } /* warm light pool: light reflected off the stone, added in the light pass */
  /* light colour of a current: amber, or a player's colour lifted toward white when the mode carries one (x.1–x.4) */
  float pk=round((mode-round(mode))*10.); vec3 pcol=pk<.5?lin(uEmitCol):lin(mix(uPCol[int(pk)-1],vec3(1.),.08))*.9; if(pk>.5){ float pl=dot(pcol,vec3(.2126,.7152,.0722)); pcol*=min(1.,.24/max(pl,1e-3)); } /* user, 10 Dec: yellow glowed far brighter than the other companies; light colours are capped to one luminance */
  /* ---- light pass (uGlowPass): everything below up to the board writes linear radiance, added (ONE, ONE) into an HDR
     light buffer that alone feeds the bloom. Anatomy of every light: a small white-hot core (intensity high enough that the
     tonemap saturates it to white), a narrow amber wing, the wide amber halo from the bloom, and real spill on the stone
     from the analytic lights further down (uRect, uShock, uPL) */
  vec3 AMB=lin(uEmitCol), HOT=mix(AMB,vec3(1.),.55);
  if(abs(mode-11.)<.5){ /* docking plateau: a crisp contour closes in on the seat (vEx.z 0→1), concentrated corners, fine
       dashed diagonals to a precise centre point. No fill: the docking volume stays dark, the light is at its edges */
    vec2 q=vLocal.xz*3.2; float b=max(abs(q.x),abs(q.y)), t=clamp(vEx.z,0.,1.), te=t*t*(3.-2.*t), I=vEx.x, aa=fwidth(b);
    float r0=mix(1.36,1.,te), dr=abs(b-r0), core=1.-smoothstep(0.,aa*1.2+.005,dr), wing=exp(-dr*dr*700.)*step(b,r0+.3);
    float inner=0.; for(int i=1;i<3;i++){ float fi=float(i), r=mix(1.36-fi*.06,1.-fi*.16,te); inner+=(1.-smoothstep(0.,aa*1.2+.004,abs(b-r)))*(.5-fi*.15); }
    vec2 cq=abs(q)-vec2(r0); float cd2=dot(cq,cq), corner=exp(-cd2*160.)*(.5+1.5*te)*step(b,r0+.25);
    float ax=min(abs(q.x),abs(q.y)), dg=min(abs(q.x-q.y),abs(q.x+q.y))*.7071, dash=step(.45,fract(length(q)*5.-uTime*1.2)), inside=1.-smoothstep(r0-.06,r0-.02,b);
    float sight=((1.-smoothstep(0.,fwidth(dg)*1.2+.004,dg))*.7+(1.-smoothstep(0.,fwidth(ax)*1.2+.003,ax))*.35)*dash*inside*(.4+.6*te);
    float r2=dot(q,q), cen=(1.-smoothstep(.0,.004+fwidth(r2)*1.5,r2))*5.+exp(-r2*120.)*.9;
    vec3 rad=(HOT*(core*(2.5+2.5*te)+corner*3.+cen)+AMB*(wing*.9+inner*1.1+sight*1.3))*I;
    o=vec4(rad*uGS,1.); return; }
  if(abs(mode-12.)<.5){ /* plumb beam: a dashed vertical guide whose dashes stream down toward the seat, the magnet's pull made visible */
    float d=vEx.z>0.?1.:step(.4,fract(vW.y*58.+uTime*2.4)), fade=vEx.z>0.?1.:smoothstep(0.,.06,vLocal.y)*smoothstep(1.,.8,vLocal.y), k=vEx.x*(.4+.6*d)*fade;
    if(vEx.z>0.){ float q=vEx.z*1.3-fract((atan(vLocal.z,vLocal.x)+2.3562)/6.2832); k+=vEx.x*4.*smoothstep(0.,.05,q)*(1.-smoothstep(.05,.3,q)); } /* the selection frame: ex.z = how far its one pulse has run round */
    o=vec4(mix(AMB,HOT,.6)*k*3.2*vEx.y*uGS,1.); return; }
  if(abs(mode-13.)<.5){ /* glow solid (contours, brackets, the pulse head): emitter colour, intensity e·a·gain */
    vec3 c=pk>.5?mix(pcol,vec3(1.),.25):mix(AMB,vec3(1.),.3); o=vec4(c*vEx.x*vEx.y*vEx.z*uGS,1.); return; }
  if(abs(mode-14.)<.5){ /* ground ripple (annulus .95→1): a white-hot crest with amber wings, never thinner than a pixel */
    /* not a drawn circle: the crest wavers in radius, breaks into brighter and spent arcs, and broadens and cools as it runs (vEx.z = progress) */
    float pr=vEx.z, r=length(vLocal.xz), an=atan(vLocal.z,vLocal.x);
    float wob=(vnoise(vec2(an*3.2+1.7,pr*2.5))-.5)*.035+(vnoise(vec2(an*9.,pr*4.+5.))-.5)*.012;
    float br=vnoise(vec2(an*2.4+11.,pr*3.))*.6+vnoise(vec2(an*7.7,pr*6.+2.))*.4, m=mix(.04,1.,smoothstep(.42,.62,br));
    float w=mix(.014,.05,pr), x=(r+wob-.9)/w, fw=fwidth(r)/w, xs=x<0.?x*.45:x; /* soft wake behind, sharp front */
    float core=exp(-x*x/max(.3,fw*fw*1.5)), wing=exp(-xs*xs/3.);
    o=vec4((HOT*core*3.2*(1.-pr*.7)+AMB*wing*.6)*m*vEx.x*vEx.y*uGS,1.); return; }
  if(abs(mode-10.)<.5){ /* supply halo: warm light spilling over the trench lips, following the current's front */
    float f=vEx.z, t=vLocal.x; float lit=1.-smoothstep(f-.06,f,t), head=exp(-pow((t-f)*12.,2.))*step(f,1.05);
    float k=1.-smoothstep(.0,1.,abs(vLocal.z)/.065); k*=k; k*=smoothstep(.0,.04,t)*smoothstep(1.,.96,t); if(vT.a>.2) k*=smoothstep(vT.g*.8,vT.g*1.2,abs(t-vT.r)); /* tint carries a hole: the spill passes under a cost terminal, not over it */
    vec3 e=vEx.x*((pk>.5?pcol:AMB)*lit*2.+pcol*head*3.5); o=vec4(e*clamp(k*(lit*.55+head*.5),0.,1.)*1.1*uGS,1.); return; } /* spill off the lips: reflected light */
  if(abs(mode-9.)<.5&&uGlowPass>.5){ /* the supply current, emission only (its body is drawn in the scene pass): it fills in the
       direction of flow (vLocal.x 0→1) behind a hot head; an amber-white core with a hint of the owner */
    float f=vEx.z, t=vLocal.x; float lit=1.-smoothstep(f-.05,f,t), head=exp(-pow((t-f)*14.,2.))*step(f,1.05);
    vec3 core=mix(vec3(1.,.8,.55)*1.6,pcol,uCoreOwn); /* owner's share of the wire's light (Shared, DEC-230: was .25) */ float sg=max(.0016,fwidth(vLocal.z)*1.3), pf=vLocal.y<.01?exp(-pow(vLocal.z/sg,2.))*.0016/sg:1.; /* y<.01: the trench wire, not an overhead span or drop (same mode) */ /* a Gaussian across the wire, never narrower than ~a pixel: no hard edge to stair-step */
    o=vec4(vEx.x*(core*lit*6.5+mix(pcol,vec3(1.),.3)*head*9.)*pf*uGS,1.); if(vT.a>.2&&vLocal.y<.01) o.rgb*=smoothstep(vT.g*.55,vT.g*.95,abs(t-vT.r)); return; } /* the cost terminal's hole is the trench wire's alone: an overhead cable's tint is its company colour */
  if(abs(mode-5.)<.5){ /* the board: ivory composite, engraved channels from the distance field, region seams */
    float f=groove(vW.xz); bool top=vW.y>-.003&&n.y>.7, floor_=vW.y<-uChD+.003&&n.y>.7, wall=n.y<.7&&f<.012;
    if(top){ float fw=max(fwidth(f),1e-5); float cv=smoothstep(-fw*.7,fw*.7,f); if(cv<.01) discard; alpha=cv; } /* coverage-AA'd lip, no staircase */
    { /* the landing's shockwave: a travelling crest tilts the surface normal and catches the light as it runs out */
      vec2 dv=vW.xz-uShock.xy; float d=length(dv), x=(d-uShock.z)/.03, g=exp(-x*x)*uShock.w; n=normalize(n-vec3(dv.x,0.,dv.y)/max(d,1e-4)*x*g*.45); shg=g; }
    alb=(floor_||wall)?uMatB.rgb*(wall?1.:.82):uMatA.rgb*(vCol.r/.863); /* body from the material; the channels are inlays of their own */
    float mr=.62; if(floor_||wall){ mr=uMatB.w; metal=uMatC.w; vec2 aq=vW.xz*vec2(1.,1.)*700.; float an=vnoise(aq); alb*=1.+(an-.5)*.05*fade(aq); }
    else mineral(vW.xz+vec2(vW.y*1.3,-vW.y*.9),1.,step(.7,n.y),n,alb,mr);
    if(top){ /* the chamfered lip of the cut: the normal tips into the channel over its last 4 mm, so light catches one edge */
      vec2 e=vec2(.004,0.); vec2 gr=vec2(groove(vW.xz+e.xy)-groove(vW.xz-e.xy),groove(vW.xz+e.yx)-groove(vW.xz-e.yx))/(2.*e.x);
      float c=clamp(1.-f/.006,0.,.96), sl=c/sqrt(1.-c*c); n=normalize(n+vec3(-gr.x*sl,0.,-gr.y*sl)); /* quarter-round bevel: the lip rolls into the cut */
      ao*=mix(.8,1.,smoothstep(.0,.03,f));
    }
    if(!floor_&&!wall&&vReg>-.5){ /* the region's pigment is the body itself: top, bevel and the exposed wall, keeping the process's own
         microtexture (its ratio to the plain body) on top of it. Ivory keeps a whisper of a cast per region */
      vec3 body=max(uMatA.rgb*(vCol.r/.863),vec3(1e-3)), tex=alb/body; alb*=1.+(h21(vec2(vReg,3.7))-.5)*uSeamK.y*(1.-uMatC.z);
      alb=mix(alb,uRegC[int(vReg+.5)]*(vCol.r/.863)*tex,uMatC.z*(uLiftOn>.5?uRegOn[int(vReg+.5)]:1.)); } /* out of play: no pigment, plain ivory body */
    if((floor_||wall)&&vReg>-.5&&uLiftOn>.5) alb=mix(uMatA.rgb*.8,alb,uRegOn[int(vReg+.5)]);
    if(floor_){ ao*=mix(.5,.85,smoothstep(.0,.012,-f)); }
    if(wall){ ao*=mix(.45,.95,clamp((vW.y+uChD)/uChD,0.,1.)); }
    if(!top&&!floor_&&!wall){ ao*=mix(.7,1.,smoothstep(-.14,-.0,vW.y)); } /* board edge falling to the water */
    alb*=uBoard; spec=1.; rough=mr; } /* the board's value is set per lighting set-up: it recedes so the pieces lead */
  if(abs(mode-3.)<.5){ /* deep, desaturated water: slow broad swell in the normal, dark under the coast, a faint sky sheen */
    vec2 q=vW.xz; float w1=fbm(q*1.3+vec2(uTime*.01,0.)), w2=fbm(q*5.+vec2(0.,uTime*.015));
    n=normalize(vec3((w1-.5)*.12+(w2-.5)*.05,1.,(w2-.5)*.12)); n=normalize(vec3(n.x*.25,1.,n.z*.25)); alb=uWater*(.84+w1*.03); spec=.6; rough=.5; }
  if(abs(mode-4.)<.5||abs(mode-6.)<.5){ /* matte ceramic / pigment: barely-there grain and speckle, no gloss */
    vec2 q=vLocal.xz*7.+vLocal.y*3.; float vn=vnoise(q), vn2=vnoise(vLocal.xz*31.+vLocal.y*17.);
    alb*=1.+(vn-.5)*.025+(vn2-.5)*.02; spec=1.; rough=mode>5.5?.42:uMatC.x; /* dense honed ceramic: no pores, no grain squares */
    if(mode<4.5&&abs(vTm-.9)<.04){ metal=uMatC.y; rough=mix(rough,.3,metal); } /* infrastructure (terminals, masts) in the material's metal */
    if(vEmit>.5&&vTm<.5){ rough=.14; alb*=1.35; } } /* glazing: smoother and darker than the body */
  if(mode>3.5&&mode<6.5&&abs(mode-5.)>.5){ /* micro-relief: a faint fired-clay tooth in the normal, faded out before it can alias */
    vec3 q=mode>5.5?vLocal*900.:vW*420.; float fw=length(fwidth(q)); float am=.05*(1.-smoothstep(.35,1.,fw));
    vec2 g=vec2(vnoise(q.xz+q.y*.7)-.5,vnoise(q.zy*1.13+q.x*.6+9.)-.5)*am; vec3 t=normalize(cross(n,abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0)));
    /* plus a broad, soft undulation (hand-pressed slip) that never aliases, and a roughness map: satin with drier and
       more burnished patches, so the key's highlight breaks up across a face instead of sliding as one flat sheen */
    vec3 qb=mode>5.5?vLocal*55.:vW*26.; vec2 gb=vec2(vnoise(qb.xz+qb.y*.9+4.)-.5,vnoise(qb.zy*.9+qb.x*.7+2.)-.5)*.035;
    n=normalize(n+t*gb.x+cross(n,t)*gb.y);
    float rm=vnoise(qb.xz*.7+qb.y*1.3)*.65+vnoise(qb.xz*2.9-qb.y*2.)*.35; rough=clamp(rough+(rm-.5)*.2,.1,.9); }
  if(abs(mode-15.)<.5){ /* lettering set into the board or a plinth face. Glyph atlas: R ink coverage, G the same blurred (the walls
       of the cut), B a plate. iTint carries the glyph's atlas rect; vEx.x relief (+ cut in, - raised, 0 printed), vEx.y ink, vEx.z amber */
    vec2 uv=mix(vT.xy,vT.zw,vLocal.xz+.5); vec3 tx=texture(uText,uv,-.75).rgb; /* biased toward the sharper mip: small type stays crisp */ float c=tx.r, pl=tx.b, cov=max(c,pl); if(cov<.004) discard;
    vec2 d=max(fwidth(uv),1.5/vec2(textureSize(uText,0)));
    float gu=texture(uText,uv+vec2(d.x,0.)).g-texture(uText,uv-vec2(d.x,0.)).g, gv=texture(uText,uv+vec2(0.,d.y)).g-texture(uText,uv-vec2(0.,d.y)).g;
    vec3 g3=normalize(vA0)*gu+normalize(vA2)*gv; n=normalize(n+g3*vEx.x*1.6); /* the cut's walls catch or lose the key light */
    alb=mix(uPlate,vEx.z<-.5?uInk2:mix(uInk,uInkHot,max(vEx.z,0.)),step(pl,c)); /* z -1: the light ink of a plate */ ao*=1.-.22*c*max(vEx.x,0.); alpha=clamp((cov-.5)*1.45+.5,0.,1.)*vEx.y; spec=.6; rough=.72; }
  if(uLiftOn>.5&&vReg>-.5&&abs(mode-3.)>.5&&uGlowPass<.5){ float off=1.-uRegOn[int(vReg+.5)]; float g=dot(alb,vec3(.3,.59,.11)); alb=mix(alb,vec3(g),off*uRegDim.x)*mix(1.,uRegDim.y,off); } /* a sunk region: greyed and held back */
  alb=lin(alb);
  float diff=clamp((dot(n,l)+uWrap)/(1.+uWrap),0.,1.); float s=sh();
  /* GGX microfacet specular (Trowbridge-Reitz D, Schlick-GGX G, Schlick F, dielectric F0 .04) */
  vec3 hh=normalize(l+v); float NoV=max(dot(n,v),1e-3), NoL=max(dot(n,l),0.), NoH=max(dot(n,hh),0.), VoH=max(dot(v,hh),0.);
  float a2=rough*rough; a2*=a2; float dd=NoH*NoH*(a2-1.)+1.; float D=a2/(3.14159*dd*dd);
  float kk=(rough+1.)*(rough+1.)/8.; float Gv=NoV/(NoV*(1.-kk)+kk), Gl=NoL/(NoL*(1.-kk)+kk);
  vec3 F0=mix(vec3(.04),alb,metal), F=F0+(1.-F0)*pow(1.-VoH,5.); float Fv=.04+.96*pow(1.-NoV,5.)*(1.-rough*.7);
  vec3 hemi=mix(lin(uGround),lin(uSky),n.y*.5+.5)*uAmb;
  vec3 col=alb*(1.-metal*.88)*(1.-Fv*spec)*(hemi*ao+uKey*diff*mix(uShK,1.,s)*mix(1.,ao,.5));
  col+=min(uKey*(D*Gv*Gl*F/(4.*NoV))*s*spec,vec3(.8));
  vec3 rf=reflect(-v,n); col+=mix(lin(uGround),lin(uSky),smoothstep(-.2,.6,rf.y))*uAmb*mix(vec3(Fv),F0*2.5,metal)*ao*spec*.6; /* soft environment sheen */
  if(uSpot.w>0.) col*=1.-uSpot.w*smoothstep(uSpot.z,uSpot.z*4.,distance(vW.xz,uSpot.xy)); /* the room light falls away from the site; its own lights below are not dimmed */
  for(int i=0;i<4;i++){ vec4 pl=uPL[i]; if(pl.w<=0.) continue; vec3 d=vec3(pl.x,pl.y,pl.z)-vW; float dd=dot(d,d);
    col+=alb*lin(uPLCol)*pl.w*max(dot(n,normalize(d))*.7+.3,0.)/(1.+dd*900.)*(1.-smoothstep(.02,.09,dd)); }
  if(uRectL.y>0.){ /* the docking contour as a rectangular line light hovering just over the seat: nearest point on its
       perimeter plus its four corners. Lights the plinth's rim, the stone around it and the underside of the city above */
    vec2 rel=vW.xz-uRect.xy, h=uRect.zw, ar=abs(rel), cq=clamp(rel,-h,h);
    if(ar.x<h.x&&ar.y<h.y){ if(h.x-ar.x<h.y-ar.y) cq.x=sign(rel.x)*h.x; else cq.y=sign(rel.y)*h.y; }
    vec3 d=vec3(cq.x+uRect.x,uRectL.x,cq.y+uRect.y)-vW, dc=vec3(sign(rel.x)*h.x+uRect.x,uRectL.x,sign(rel.y)*h.y+uRect.y)-vW;
    float dd=dot(d,d), dc2=dot(dc,dc);
    float un=(ar.x<h.x&&ar.y<h.y&&vW.y<uRectL.x-.006&&n.y>.5)?1.-uRectL.w:1.; /* the seat under the closing gap loses the contour's light: the shadow there concentrates */
    col+=un*alb*AMB*uRectL.y*(max(dot(n,normalize(d))*.8+.2,0.)/(1.+dd*2600.)+uRectL.z*max(dot(n,normalize(dc))*.8+.2,0.)/(1.+dc2*5000.)); }
  if(uShock.w>0.){ /* the ripple's crest is a travelling ring of light: it lights the stone it crosses and the foot of what stands there */
    vec2 sv=vW.xz-uShock.xy; float an=atan(sv.y,sv.x), x=length(sv)-uShock.z; float br=mix(.06,1.,smoothstep(.42,.62,vnoise(vec2(an*2.4+11.,uShock.z*7.)))); /* the spill frays with the ring */
    float sp=(exp(-x*x/.0002)*1.5+exp(-x*x/.0015)*.3)*br*uShock.w*exp(-max(vW.y,0.)*22.);
    col+=alb*AMB*sp*max(n.y*.7+.3,0.); }
  if(abs(mode-9.)<.5&&vLocal.y<.01) alpha*=1.-smoothstep(.0022,.0042,abs(vLocal.z)); /* the wire's body: soft-edged via alpha-to-coverage */
  float hz=(abs(mode-9.)<.5||abs(mode-6.)<.5||abs(mode-15.)<.5)?0.:vEx.z; /* mode 9 uses z as its flow front, not a highlight */
  col*=1.+hz*.12; col+=lin(uEmitCol)*hz*(alb+.25)*1.6; /* highlight: warm light added, not a brighten, so it reads on pale stone */
  if(abs(mode-6.)<.5&&vEx.x>0.){ /* a supplied city: warm light rising from its foundation, strongest at the foot */
    col+=lin(uEmitCol)*vEx.x*(.3+.7*exp(-max(vLocal.y,0.)*26.))*(alb+.12)*1.5; }
  if(abs(mode-6.)<.5&&vEx.z>0.){ /* energising: a band of light climbs the building from its plinth and leaves it briefly lit */
    float f=vEx.z*.24-.02, y=vLocal.y, band=exp(-pow((y-f)/.012,2.)), below=step(y,f)*clamp(1.25-vEx.z,0.,1.)*exp(-y*14.);
    col+=pcol*(band*3.2+below*.6)*(alb+.15); }
  vec3 ec=pk>.5?pcol:lin(mix(uEmitCol,vCol.rgb,step(.5,vTm)));
  col+=ec*vEmit*vEx.x*(1.-step(.5,vTm))*5.;
  col=mix(col,ec*vEx.x*3.,clamp(vEmit*vEx.x,0.,1.)*step(.5,vTm));
  col=clamp(col,0.,40.); o=vec4(col/(1.+col),alpha); }`; /* always Reinhard-encoded so the MSAA resolve averages tonemapped-ish values: no bright-edge aliasing */

const VS_SH = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=3) in float aEmit; layout(location=4) in vec4 iM0; layout(location=5) in vec4 iM1; layout(location=6) in vec4 iM2; layout(location=7) in vec4 iM3; layout(location=9) in vec4 iEx;
uniform mat4 uLVP; ${LIFT} out float vA; out float vM; out vec3 vW;
void main(){ vA=iEx.y; vM=iEx.w; vec4 w=mat4(iM0,iM1,iM2,iM3)*vec4(aPos,1.); vW=w.xyz; float lf=0.; if(uLiftOn>.5&&abs(iEx.w-3.)>.5) lf=uLift[int(regionAt(w.xz,iM3.xz,aEmit)+.5)]; gl_Position=uLVP*(w+vec4(0.,lf,0.,0.)); }`;
const FS_SH = `#version 300 es
precision highp float; in float vA; in float vM; in vec3 vW; ${COMMON} out vec4 o;
void main(){ if(vA<.6||vM>8.5||abs(vM-4.3)<.05) discard; if(abs(vM-5.)<.5&&vW.y>-.003&&groove(vW.xz)<0.) discard; o=vec4(1.); }`;

/* ---------- post: half-res depth of field, quarter-res bloom, filmic composite ---------- */
const VS_FS = `#version 300 es
out vec2 vUv; void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); vUv=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
const DEC = `uniform float uEnc; vec3 dec(vec3 c){ return uEnc>.5?c/max(1.-c,vec3(.004)):c; }`;
const FS_DOWN = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uTex, uGlow; uniform float uTh, uGlowK; uniform vec3 uHalo; ${DEC} out vec4 o;
void main(){ vec2 t=1./vec2(textureSize(uTex,0)); vec3 c=(dec(texture(uTex,vUv+t*vec2(-1,-1)).rgb)+dec(texture(uTex,vUv+t*vec2(1,-1)).rgb)+dec(texture(uTex,vUv+t*vec2(-1,1)).rgb)+dec(texture(uTex,vUv+t*vec2(1,1)).rgb))*.25;
  if(uTh>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uTh,uTh*1.6,l); }
  if(uGlowK>0.){ vec2 g=1./vec2(textureSize(uGlow,0)); c+=(texture(uGlow,vUv+g*vec2(-1,-1)).rgb+texture(uGlow,vUv+g*vec2(1,-1)).rgb+texture(uGlow,vUv+g*vec2(-1,1)).rgb+texture(uGlow,vUv+g*vec2(1,1)).rgb)*.25*uGlowK*uHalo; } /* the halo is warmer than its white-hot core */
  o=vec4(min(c,vec3(64.)),1.); }`;
const FS_BLUR = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uTex; uniform vec2 uDir; out vec4 o;
void main(){ vec2 t=uDir/vec2(textureSize(uTex,0)); vec3 c=texture(uTex,vUv).rgb*.227;
  c+=(texture(uTex,vUv+t*1.385).rgb+texture(uTex,vUv-t*1.385).rgb)*.316; c+=(texture(uTex,vUv+t*3.23).rgb+texture(uTex,vUv-t*3.23).rgb)*.07; o=vec4(c,1.); }`;
const FS_COMP = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uTex, uDepth, uBloom, uBloom2, uDof, uGlow; uniform float uBloomK, uBloomK2, uGlowS, uVig, uNear, uFar, uFocus, uDofK, uExpo, uGrain, uTime; uniform vec3 uLift, uGain; ${DEC} out vec4 o;
float lz(float d){ float z=d*2.-1.; return 2.*uNear*uFar/(uFar+uNear-z*(uFar-uNear)); }
vec3 aces(vec3 x){ return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec3 c=dec(texture(uTex,vUv).rgb);
  if(uDofK>0.){ float z=lz(texture(uDepth,vUv).r); float coc=clamp(abs(z-uFocus)/z*uDofK,0.,1.);
    c=mix(c,texture(uDof,vUv).rgb,smoothstep(.05,.9,coc)); }
  c+=texture(uGlow,vUv).rgb*uGlowS; /* the light pass, linear radiance */
  c+=texture(uBloom,vUv).rgb*uBloomK+texture(uBloom2,vUv).rgb*uBloomK2; /* tight halo + wide halo */
  c=aces(c*uExpo); c=c*uGain+uLift*(1.-c); /* warm grade: lifted warm shadows, a touch of warmth in the light */
  vec2 q=vUv-.5; c*=1.-uVig*dot(q,q)*1.6;
  c=pow(c,vec3(1./2.2));
  float g=fract(sin(dot(gl_FragCoord.xy+fract(uTime)*61.,vec2(12.9898,78.233)))*43758.5453); c+=(g-.5)*uGrain;
  o=vec4(c,1.); }`;

/* all programs are handed to the driver first and asked for their result after: it can compile them side by side */
function progs(gl, list) {
  return list.map(([vs, fs]) => {
    const p = gl.createProgram(), sh = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); return x; });
    gl.linkProgram(p); return { p, sh };
  }).map(prog.bind(null, gl));
}
function prog(gl, { p, sh }) {
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(sh.map(x => gl.getShaderParameter(x, gl.COMPILE_STATUS) ? '' : gl.getShaderInfoLog(x)).join('') || gl.getProgramInfoLog(p));
  const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); }
  return { p, u };
}

/* what this device has taught the quality governor (shared by every screen of the session). Only MOTION may be lowered: a resting board always
   returns to native resolution. cap: pixel-ratio cap that kept the last animation fluid (probed upward after each calm one); slow: sustained
   slow animations seen; px: the pixel budget for one board, trimmed if the context was ever lost. */
const learn = { cap: Infinity, slow: 0, flaps: 0, px: 0 };
/* Persistent table: one canvas and context serve every phase screen. Shaders compile once; every other GL object a screen made is
   deleted when it goes. `?persist=0` brings back a context per screen (the comparison in tools/gm-renderbench.mjs). Not yet measured on the iPad. */
let parked = null;
export function tableCanvas() { const c = parked; parked = null; if (!c || c.gm2gl.isContextLost()) return null; c.getAnimations().forEach(a => a.cancel()); c.removeAttribute('style'); return c; }
const OWNED = ['Texture', 'Buffer', 'Framebuffer', 'Renderbuffer', 'VertexArray', 'Sampler'];
function track(gl) { if (gl.gm2own) return; gl.gm2own = []; for (const k of OWNED) { const make = gl['create' + k].bind(gl); gl['create' + k] = () => { const o = make(); gl.gm2own.push([k, o]); return o; }; } }
function release(gl) { for (const [k, o] of gl.gm2own.splice(0)) gl['delete' + k](o); gl.bindVertexArray(null); gl.useProgram(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindRenderbuffer(gl.RENDERBUFFER, null); }
/* set by game.js when the 3D context keeps dropping: boards are then built without a picture, every control still works */
export const flat = { on: false };
export function createRenderer(canvas, opt = {}) {
  if (!opt.none && !flat.on) try { return renderer(canvas, opt, canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.preserve })); } catch (e) { console.warn('no 3D board:', e.message); }
  return renderer(canvas, opt, NOGL); }
/* no WebGL2 to be had (an iPad short of memory hands out null): everything but the picture keeps working, so the game goes on;
   the next phase screen asks for a context again */
const NOGL = new Proxy({}, { get: (_, k) => k === 'none' ? true : k === 'getExtension' ? () => null : k === 'getParameter' ? () => 2048 : k === 'getShaderParameter' ? () => true : k === 'getProgramParameter' ? (p, x) => x === 'ACTIVE_UNIFORMS' ? 0 : true
  : /^[A-Z0-9_]+$/.test(String(k)) ? k : /^create/.test(String(k)) ? () => ({}) : () => null });
function renderer(canvas, opt, gl) {
  if (!gl) throw new Error('WebGL2 not available');
  /* round 18 (q33): iPad Safari drops a WebGL context under memory pressure and the board went blank but for its HTML;
     the game remounts the screen on this event (game.js) */
  let gone = false; const off = new AbortController(); canvas.addEventListener('webglcontextlost', (e) => { if (gone) return; e.preventDefault(); learn.px = Math.max(1e6, canvas.width * canvas.height * .75); /* a context lost under memory pressure: every later board is allowed fewer pixels */ dispatchEvent(new CustomEvent('gm2-gl-lost')); }, { signal: off.signal });
  const HDR = !!gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_float_linear');
  const CF = HDR ? gl.RGBA16F : gl.RGBA8;
  const keep = opt.persist && gl !== NOGL; if (keep) track(gl);
  /* quality governor state; Q.cap is the pixel-ratio cap in force (Infinity = as sharp as the budget allows, the resting state) */
  const Q = { born: performance.now(), cap: Infinity, drops: 0, restores: 0, changed: 0, p75: 0, calm: 0, compileMs: 0, firstMs: 0, sc: 1, dpr: 1, rest: 1, skip: 0, rt: 0 };
  const tC = performance.now();
  const [P, PS, comp, down, blur] = (keep && canvas.gm2progs) || progs(gl, [[VS, FS], [VS_SH, FS_SH], [VS_FS, FS_COMP], [VS_FS, FS_DOWN], [VS_FS, FS_BLUR]]);
  Q.compileMs = Math.round(performance.now() - tC); if (keep) { canvas.gm2progs = [P, PS, comp, down, blur]; canvas.gm2gl = gl; }
  const SHN = Math.min(opt.shadowSize || 4096, gl.getParameter(gl.MAX_TEXTURE_SIZE));
  const shTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, shTex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHN, SHN);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  /* the same depth texture read raw (no compare) for the blocker search */
  const rawS = gl.createSampler(); gl.samplerParameteri(rawS, gl.TEXTURE_COMPARE_MODE, gl.NONE);
  gl.samplerParameteri(rawS, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.samplerParameteri(rawS, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.samplerParameteri(rawS, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.samplerParameteri(rawS, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const shFB = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shFB);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shTex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  let grooveTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, grooveTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, 1, 1, 0, gl.RED, gl.FLOAT, new Float32Array([1]));
  let grooveU = { box: [0, 0, 1, 1], min: 1, range: 0 };
  let textTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, textTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  const ANISO = gl.getExtension('EXT_texture_filter_anisotropic');

  const POST = { comp, down, blur, vao: gl.createVertexArray(), w: 0, h: 0 };
  function tex(w, h, internal, filter = gl.LINEAR) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, internal, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  function fbo(colorTex, depthTex) { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (colorTex) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colorTex, 0); if (depthTex) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depthTex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return f; }
  function postSize(W, H) {
    if (POST.w === W && POST.h === H) return; POST.w = W; POST.h = H; const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    [POST.ms, POST.resolve, POST.f1, POST.f2, POST.f3, POST.f4, POST.g1, POST.g2, POST.gfb].forEach(f => f && gl.deleteFramebuffer(f)); [POST.rc, POST.rd].forEach(b => b && gl.deleteRenderbuffer(b));
    [POST.color, POST.depth, POST.b1, POST.b2, POST.b3, POST.b4, POST.d1, POST.d2, POST.glow].forEach(t => t && gl.deleteTexture(t));
    POST.ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, POST.ms);
    const rc = POST.rc = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, CF, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rc);
    const rd = POST.rd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rd);
    POST.color = tex(W, H, CF); POST.depth = tex(W, H, gl.DEPTH_COMPONENT24, gl.NEAREST); POST.resolve = fbo(POST.color, POST.depth);
    const hw = Math.max(1, W >> 1), hh = Math.max(1, H >> 1); POST.d1 = tex(hw, hh, CF); POST.d2 = tex(hw, hh, CF); POST.g1 = fbo(POST.d1); POST.g2 = fbo(POST.d2); POST.hw = hw; POST.hh = hh;
    const qw = Math.max(1, W >> 2), qh = Math.max(1, H >> 2); POST.b1 = tex(qw, qh, CF); POST.b2 = tex(qw, qh, CF); POST.f1 = fbo(POST.b1); POST.f2 = fbo(POST.b2); POST.qw = qw; POST.qh = qh;
    const ew = Math.max(1, W >> 3), eh = Math.max(1, H >> 3); POST.b3 = tex(ew, eh, CF); POST.b4 = tex(ew, eh, CF); POST.f3 = fbo(POST.b3); POST.f4 = fbo(POST.b4); POST.ew = ew; POST.eh = eh;
    POST.glow = tex(W, H, CF); POST.gfb = fbo(POST.glow, POST.depth); /* the light pass, depth-tested against the resolved scene */
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  const meshes = []; const items = []; let dirty = true, raf = 0; const stats = { frames: 0, ms: 0, draws: 0, tris: 0, hdr: HDR, shadow: SHN };
  const lights = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  const R = {
    gl, canvas, items, stats, lights, look: null, onFrame: null, animating: 0, cities: new Float32Array(256), cityN: 0, lift: new Float32Array(8), regOn: new Float32Array(8).fill(1), liftOn: 0, rect: [0, 0, 0, 0], rectL: [0, 0, 0, 0], spot: [0, 0, .25, 0],
    cam: { tx: 0, tz: 0, ty: 0, dist: 14, yaw: 0, pitch: 0.9, fov: 0.62 },
    mesh(g) {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      const buf = (data, loc, size) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); };
      buf(g.pos, 0, 3); buf(g.nrm, 1, 3); buf(g.col, 2, 4); buf(g.emit, 3, 1);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib);
      for (let i = 0; i < 6; i++) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribDivisor(4 + i, 1); gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, 96, i * 16); }
      gl.bindVertexArray(null);
      const m = { vao, ib, n: g.pos.length / 3, cap: 0, data: null }; meshes.push(m); return m;
    },
    add(mesh, m, tint = [1, 1, 1, 0], ex = [0, 1, 0, 0]) { const it = { mesh, m, tint, ex, visible: true }; items.push(it); dirty = true; return it; },
    remove(it) { const i = items.indexOf(it); if (i >= 0) items.splice(i, 1); dirty = true; },
    /* the channel field: a W×H R16F grid of signed distance (Float32Array) over box [x0, z0, x1, z1], values (d - min) / range */
    setGroove(data, W, H, box, min, range) { gl.deleteTexture(grooveTex); grooveTex = tex(W, H, gl.R16F); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, gl.RED, gl.FLOAT, data); grooveU = { box: [box[0], box[1], 1 / (box[2] - box[0]), 1 / (box[3] - box[1])], min, range }; R.invalidate(); },
    /* the lettering atlas (a canvas): mipmapped and anisotropic, so text lying flat at a grazing angle stays crisp */
    setText(cv) { gl.bindTexture(gl.TEXTURE_2D, textTex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (ANISO) gl.texParameterf(gl.TEXTURE_2D, ANISO.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(ANISO.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); R.invalidate(); },
    /* cities for the region seams: [x, z, regionIndex] each */
    setCities(list) { R.cityN = Math.min(64, list.length); list.slice(0, 64).forEach((c, i) => R.cities.set([c[0], c[1], c[2], 0], i * 4)); },
    invalidate() { dirty = true; if (!raf) raf = requestAnimationFrame(frame); },
    hold() { if (R.animating++ === 0) enterMotion(); R.invalidate(); let on = true; return () => { if (on) { on = false; if (--R.animating === 0) leaveMotion(); } }; },
    project(p) { const v = M4.xf(R.vp, p);
      return { x: (v[0] * .5 + .5) * (cw || canvas.clientWidth), y: (-v[1] * .5 + .5) * (ch || canvas.clientHeight), z: v[2] }; },
    ray(cx, cy) { const r = canvas.getBoundingClientRect(); const x = (cx - r.left) / r.width * 2 - 1, y = -((cy - r.top) / r.height * 2 - 1);
      const iv = M4.inv(R.vp); const a = M4.xf(iv, [x, y, -1]), b = M4.xf(iv, [x, y, 1]); return { o: a, d: [b[0] - a[0], b[1] - a[1], b[2] - a[2]] }; },
    groundHit(cx, cy, y0 = 0) { const { o, d } = R.ray(cx, cy); if (Math.abs(d[1]) < 1e-6) return null; const t = (y0 - o[1]) / d[1]; return t > 0 ? [o[0] + d[0] * t, y0, o[2] + d[2] * t] : null; },
    eye() { const c = R.cam; return [c.tx + Math.sin(c.yaw) * Math.cos(c.pitch) * c.dist, c.ty + Math.sin(c.pitch) * c.dist, c.tz + Math.cos(c.yaw) * Math.cos(c.pitch) * c.dist]; },
    resize() { cw = canvas.clientWidth; ch = canvas.clientHeight; const r = canvas.getBoundingClientRect(); const sc = Math.max(.35, r.width / Math.max(1, canvas.clientWidth)); const dpr = Math.min(Q.cap, restCap(sc)); Q.sc = sc; Q.dpr = dpr; Q.skip = 3; /* the frames after a reallocation are not a measurement */
      const w = Math.max(1, Math.round(canvas.clientWidth * sc * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * sc * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } R.invalidate(); },
  };
  R.vp = M4.id(); R.signal = off.signal;
  let cw = 0, ch = 0; /* the canvas' size as of the last resize: read per projected point it forced a layout hundreds of times a frame */
  if ('ResizeObserver' in window) { const ro = new ResizeObserver(() => R.resize()); ro.observe(canvas); R._ro = ro; }
  /* round 15: a phase screen is thrown away after use; losing the context frees every buffer, texture and framebuffer at once */
  if (gl.none) R._poll = setInterval(() => R.invalidate(), 100); /* the flat plan repaints as the camera flies: a repaint costs far less than a 3D frame */
  R.destroy = () => { if (gone) return; clearInterval(R._poll); /* once only: the canvas may already belong to the next screen, and releasing again deletes its objects */ gone = true; cancelAnimationFrame(raf); raf = 0; R.animating = 0; R.invalidate = R.resize = () => {}; R._ro?.disconnect(); off.abort(); /* a kept canvas must not hold on to a finished board */
    if (keep && !gl.isContextLost()) { release(gl); if (parked && parked !== canvas) parked.gm2gl.getExtension('WEBGL_lose_context')?.loseContext(); /* only one is ever kept */ parked = canvas; } else gl.getExtension('WEBGL_lose_context')?.loseContext();
    canvas.width = canvas.height = 1; }; /* 1 px: Safari keeps the drawing buffer until then */
  /* the last picture as a plain 2D canvas in the board's place, and the context with its ~150 MB given back */
  R.still = () => { if (gone || gl.none) return; R.onFrame = null; render(performance.now()); const c = canvas.cloneNode(); c.width = canvas.width; c.height = canvas.height; c.getContext('2d').drawImage(canvas, 0, 0); canvas.replaceWith(c); R.destroy(); };

  /* round 19: bidirectional quality governor. The board RESTS at native pixel ratio (up to a pixel budget, which bounds GPU memory: the
     multisampled HDR chain costs ~72 bytes a pixel) and drops its resolution only while an animation measurably cannot hold ~47 fps; it returns
     to native shortly after the board is still. Start-up (shader compile, first frames, reallocations) never counts as a measurement, and what
     a slow animation teaches (learn.cap) applies to motion only, so a temporary stutter can never leave the resting board soft.
     shortcut: the pixel budget is a fixed number of pixels, not a query of the device's memory (Safari offers none); a lost context trims it. */
  const BYTES_PX = 72, SNAP = (v) => Math.floor(v * 4 + 1e-6) / 4;
  function restCap(sc = Q.sc) { const nat = Math.min(devicePixelRatio || 1, opt.maxDpr || 2), px = Math.max(1, canvas.clientWidth * canvas.clientHeight * sc * sc);
    const budget = learn.px || opt.maxPx || 2e6; Q.rest = Math.max(1, Math.min(nat, SNAP(Math.sqrt(budget / px)))); return Q.rest; }
  const gov = { last: 0, iv: [] };
  function govern(t) { const d = t - gov.last; gov.last = t;
    if (Q.skip > 0) { Q.skip--; gov.iv.length = 0; return; }
    if (R.animating === 0 || document.hidden || opt.adaptive === false) { gov.iv.length = 0; return; }
    if (performance.now() - Q.born < 1500 || stats.frames < 10) return; /* warm-up: shader compile and the first draws are not sustained load */
    if (!(d > 0 && d < 100)) return; gov.iv.push(d);
    if (gov.iv.length < 30) return; const m = Q.p75 = gov.iv.sort((a, b) => a - b)[22]; gov.iv = []; /* the 75th percentile: one slow frame in four already reads as stutter */
    const cur = Math.min(Q.cap, restCap());
    if (m > 21 && cur > 1 && performance.now() - Q.changed > 1200) { const to = Math.max(1, SNAP(Math.min(cur - .25, learn.cap))); learn.cap = to; setCap(to); Q.drops++; if (!Q.epi) { Q.epi = 1; learn.slow++; } }
    else if (m < 15) Q.calm++; }
  function setCap(c) { if (c === Q.cap) return; Q.cap = c; Q.changed = performance.now(); R.resize(); }
  /* motion starts: a device that has already stalled twice goes straight to the cap that worked; the rest of the time the first frames decide */
  function enterMotion() { clearTimeout(Q.rt); Q.epi = 0; Q.calm = 0; if (learn.slow >= 2 && learn.cap < Math.min(Q.cap, restCap())) setCap(learn.cap); }
  /* motion ends: after a still, hysteresis-long moment the board returns to native resolution, and a calm animation lets the learned cap creep back up */
  function leaveMotion() { clearTimeout(Q.rt); if (Q.cap === Infinity) return; if (Q.calm >= 2 && Q.drops) learn.cap = Math.max(Q.cap, learn.cap) + .25;
    Q.rt = setTimeout(() => { if (gone || R.animating > 0) return; Q.restores++; if (performance.now() - Q.changed < 4000) learn.flaps = Math.min(3, learn.flaps + 1); Q.cap = Infinity; Q.changed = performance.now(); R.resize(); }, 700 * (1 + learn.flaps)); }
  off.signal.addEventListener('abort', () => clearTimeout(Q.rt));
  /* what Audit Mode and the studio read: the effective pixel ratio is the drawing buffer over the device pixels it is shown on (1 = native) */
  R.quality = () => { const r = canvas.getBoundingClientRect(), dp = devicePixelRatio || 1, px = canvas.width * canvas.height, S = gl.none ? 0 : Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    return { dpr: +Q.dpr.toFixed(2), sharp: +(canvas.width / Math.max(1, r.width * dp)).toFixed(2), device: dp, cap: Q.cap === Infinity ? null : Q.cap, rest: Q.rest, buffer: [canvas.width, canvas.height], px, estMB: Math.round(px * BYTES_PX / 1e6),
      msaa: S, shadow: SHN, hdr: HDR, p75: +Q.p75.toFixed(1), drops: Q.drops, restores: Q.restores, learned: learn.cap === Infinity ? null : learn.cap, slowMotions: learn.slow, compileMs: Q.compileMs, firstFrameMs: Q.firstMs, animating: R.animating, frames: stats.frames }; };
  canvas.gm2q = R.quality; canvas.gm2r = R; /* tools/gm-quality.mjs and Audit Mode reach the renderer through its canvas */
  function frame(t) {
    raf = 0; const t0 = performance.now(); govern(t);
    if (R.onFrame) R.onFrame(t);
    render(t);
    stats.ms = performance.now() - t0; if (!stats.frames) Q.firstMs = Math.round(stats.ms); stats.frames++;
    if (R.animating > 0 || dirty) { dirty = false; if (R.animating > 0 && !raf) raf = requestAnimationFrame(frame); } /* never book a second frame: an invalidate() during this one already did */
  }
  function upload(mesh, list) {
    const need = list.length * 24; if (!mesh.data || mesh.data.length < need) { mesh.data = new Float32Array(Math.max(need, 24 * 8) * 1.5 | 0); mesh.cap = 0; }
    const d = mesh.data; let o = 0;
    for (const it of list) { d.set(it.m, o); d.set(it.tint, o + 16); d.set(it.ex, o + 20); o += 24; }
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.ib);
    if (mesh.cap < d.length) { gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); mesh.cap = d.length; } else gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, o);
  }
  /* the shadow pass draws the whole board a second time; it is needed only when the light box, a piece or a region moved */
  let shKey = new Float32Array(0), shN = -1, shLast = [];
  function shadowStale(lvp, opaque) { const ms = [], k = [...lvp, R.liftOn, R.cityN, ...R.lift, ...R.cities, grooveU.min, grooveU.range, ...grooveU.box];
    for (const [mesh, list] of opaque) { ms.push(mesh, list.length); for (const it of list) { for (let i = 0; i < 16; i++) k.push(it.m[i]); k.push(it.ex[0], it.ex[1], it.ex[2], it.ex[3]); } }
    let same = k.length === shN && ms.length === shLast.length && ms.every((m, i) => m === shLast[i]); if (shKey.length < k.length) shKey = new Float32Array(k.length * 2);
    for (let i = 0; i < k.length; i++) { const v = Math.fround(k[i]); if (shKey[i] !== v) { same = false; shKey[i] = v; } }
    shN = k.length; shLast = ms; if (same) return false; stats.shadows = (stats.shadows || 0) + 1; return true; }
  let NEAR = .05; const FAR = 60, /* NEAR follows the camera (see render): a fixed .05 spent the 24-bit depth range on the first centimetres and let the inlays and ink flicker at distance */  GLOWM = new Set([8, 10, 11, 12, 13, 14]), GS = HDR ? 1 : 1 / 16; /* RGBA8 fallback stores the light buffer scaled down */
  function render(t) {
    const L = R.look; if (!L) return; const c = R.cam; NEAR = Math.max(.05, c.dist * .12);
    const W = canvas.width, H = canvas.height; const eye = R.eye();
    const proj = M4.persp(c.fov, W / H, NEAR, FAR); const view = M4.look(eye, [c.tx, c.ty, c.tz], [0, 1, 0]); R.vp = M4.mul(proj, view); if (gl.none) { R.flat?.(canvas); return; } /* no 3D context: the board paints its plan instead (board15.js) */
    const opaque = new Map(), trans = new Map(), glow = new Map(), put = (g, it) => { if (!g.has(it.mesh)) g.set(it.mesh, []); g.get(it.mesh).push(it); };
    for (const it of items) { if (!it.visible || it.ex[1] <= 0.001) continue; const m = Math.round(it.ex[3]);
      if (GLOWM.has(m)) { put(glow, it); continue; } /* lights go only to the light pass */
      put(it.ex[1] < 0.999 || m === 7 || m === 15 ? trans : opaque, it); if (m === 9 && it.ex[0] > 0) put(glow, it); } /* a live filament: body in the scene, emission in the light pass */
    /* light frustum: follows the camera target, sized in steps to what is on screen, snapped to whole texels so edges never crawl */
    const ld = L.ldir, span = Math.pow(1.2, Math.ceil(Math.log(Math.max(1.2, c.dist * (L.shadowFit ?? .62) * 1.06)) / Math.log(1.2))); /* 1.06: room for the coarse steps below */
    const lview0 = M4.look([-ld[0], -ld[1], -ld[2]], [0, 0, 0], [0, 1, 0]); const tl = M4.xf(lview0, [c.tx, 0, c.tz]); const tx = 2 * span / SHN * Math.round(SHN / 16); /* whole-texel steps an eighth of the box wide: while the camera flies, most frames keep the shadow map they have */
    const lc = M4.xf(M4.inv(lview0), [Math.round(tl[0] / tx) * tx, Math.round(tl[1] / tx) * tx, tl[2]]);
    const leye = [lc[0] - ld[0] * 8, lc[1] - ld[1] * 8, lc[2] - ld[2] * 8];
    const lvp = M4.mul(M4.ortho(-span, span, -span, span, .5, 16), M4.look(leye, lc, [0, 1, 0]));
    stats.draws = 0; stats.tris = 0;
    gl.bindVertexArray(null);
    const setGroove = (u, unit) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, grooveTex); gl.uniform1i(u.uGroove, unit);
      gl.uniform4fv(u.uGBox, grooveU.box); gl.uniform1f(u.uGMin, grooveU.min); gl.uniform1f(u.uGRange, grooveU.range); };
    if (shadowStale(lvp, opaque)) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, shFB); gl.viewport(0, 0, SHN, SHN); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.colorMask(false, false, false, false); gl.useProgram(PS.p); gl.uniformMatrix4fv(PS.u.uLVP, false, lvp); setGroove(PS.u, 2); gl.uniform4fv(PS.u.uCity, R.cities); gl.uniform1i(PS.u.uCityN, R.cityN); gl.uniform1fv(PS.u.uLift, R.lift); gl.uniform1f(PS.u.uLiftOn, R.liftOn);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
      for (const [mesh, list] of opaque) { upload(mesh, list); gl.bindVertexArray(mesh.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, mesh.n, list.length); }
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    postSize(W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, POST.ms);
    gl.viewport(0, 0, W, H); const bg = L.bg; gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.useProgram(P.p); const u = P.u;
    gl.uniformMatrix4fv(u.uVP, false, R.vp); gl.uniformMatrix4fv(u.uLVP, false, lvp); gl.uniform1f(u.uNOff, 2.5 * span / SHN);
    gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uLdir, ld); gl.uniform3fv(u.uKey, L.key); gl.uniform3fv(u.uSky, L.sky); gl.uniform3fv(u.uGround, L.ground);
    gl.uniform1f(u.uBoard, L.board ?? 1); gl.uniform1f(u.uMat, L.mat ?? 5); gl.uniform4fv(u.uMatA, L.matA || [.9, .87, .8, .48]); gl.uniform4fv(u.uMatB, L.matB || [.19, .19, .19, .34]); gl.uniform4fv(u.uMatC, L.matC || [.4, 0, 0, .4]); gl.uniform3fv(u.uRegC, L.regC || new Array(24).fill(1)); gl.uniform2fv(u.uSeamK, L.seamK || [.0034, .035]); gl.uniform1f(u.uGlowPass, 0); gl.uniform1f(u.uGS, GS); gl.uniform1f(u.uCoreOwn, L.coreOwn ?? .5); gl.uniform4fv(u.uRect, R.rect); gl.uniform4fv(u.uRectL, R.rectL); gl.uniform4fv(u.uSpot, R.spot); gl.uniform1f(u.uWrap, L.wrap); gl.uniform1f(u.uShadowOn, 1); gl.uniform1f(u.uAmb, L.amb); gl.uniform3fv(u.uEmitCol, L.emit.map(v => v * (L.elec ?? 1))); gl.uniform4fv(u.uShock, L.shock || [0, 0, 0, 0]); if (L.pcol) gl.uniform3fv(u.uPCol, L.pcol); gl.uniform1f(u.uShK, L.shadowK ?? .0);
    gl.uniform3fv(u.uWater, L.water); gl.uniform3fv(u.uSeam, L.seam); gl.uniform1f(u.uEnc, 1); gl.uniform1f(u.uChD, L.chD); gl.uniform1f(u.uTime, t / 1000);
    /* penumbra: light size (world units of blur per unit of occluder distance) over the shadow map's world extent */
    const depthRange = 16 - .5, ls = L.lightSize ?? .06; gl.uniform1f(u.uPen, ls * depthRange / (2 * span));
    gl.uniform1f(u.uSearch, Math.min(.08, ls * (L.shadowReach ?? 1.2) / (2 * span))); gl.uniform1f(u.uPenMin, 1.5 / SHN); /* widest penumbra: a blocker shadowReach units up */
    gl.uniform1f(u.uSBias, (L.shadowBias ?? .0012) / depthRange); /* depth bias in world units; slope and normal offset do the rest */
    gl.uniform4fv(u.uCity, R.cities); gl.uniform1i(u.uCityN, R.cityN); gl.uniform1fv(u.uLift, R.lift); gl.uniform1f(u.uLiftOn, R.liftOn); gl.uniform1fv(u.uRegOn, R.regOn); gl.uniform2fv(u.uRegDim, L.regDim || [.55, .8]); gl.uniform4fv(u.uPL, lights.flat()); gl.uniform3fv(u.uPLCol, L.plCol || L.emit);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shTex); gl.uniform1i(u.uShadow, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shTex); gl.bindSampler(1, rawS); gl.uniform1i(u.uShadowRaw, 1);
    setGroove(u, 2); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, textTex); gl.uniform1i(u.uText, 3);
    gl.uniform3fv(u.uInk, L.ink || [.23, .2, .17]); gl.uniform3fv(u.uInkHot, L.inkHot || [.72, .46, .08]); gl.uniform3fv(u.uPlate, L.plate || [.18, .17, .16]); gl.uniform3fv(u.uInk2, L.ink2 || [.9, .87, .8]);
    const draw = (map) => { for (const [mesh, list] of map) { upload(mesh, list); gl.bindVertexArray(mesh.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, mesh.n, list.length); stats.draws++; stats.tris += mesh.n / 3 * list.length; } };
    gl.disable(gl.BLEND); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); draw(opaque); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); draw(trans); gl.depthMask(true); gl.disable(gl.BLEND);
    gl.bindVertexArray(null);

    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, POST.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, POST.resolve);
    gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    /* light pass: emitters add linear HDR radiance, occluded by the scene's depth but writing none of their own */
    gl.bindFramebuffer(gl.FRAMEBUFFER, POST.gfb); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (glow.size) { gl.uniform1f(u.uGlowPass, 1); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -4); draw(glow);
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.disable(gl.BLEND); gl.depthMask(true); gl.depthFunc(gl.LESS); gl.uniform1f(u.uGlowPass, 0); gl.bindVertexArray(null); }
    gl.bindSampler(1, null);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.bindVertexArray(POST.vao);
    const pass = (P2, fb, w, h, set) => { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, h); gl.useProgram(P2.p); set(P2.u); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const bind = (unit, tx2, loc) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tx2); gl.uniform1i(loc, unit); };
    const enc = (u2) => gl.uniform1f(u2.uEnc, 1);
    const dofK = L.dof ?? 0, bk = L.bloom ?? .2;
    if (dofK > 0) {
      pass(POST.down, POST.g1, POST.hw, POST.hh, u2 => { bind(0, POST.color, u2.uTex); bind(1, POST.glow, u2.uGlow); gl.uniform1f(u2.uTh, 0); gl.uniform1f(u2.uGlowK, 0); enc(u2); });
      for (const s of [1, 2]) { pass(POST.blur, POST.g2, POST.hw, POST.hh, u2 => { bind(0, POST.d1, u2.uTex); gl.uniform2f(u2.uDir, s, 0); }); pass(POST.blur, POST.g1, POST.hw, POST.hh, u2 => { bind(0, POST.d2, u2.uTex); gl.uniform2f(u2.uDir, 0, s); }); }
    }
    if (bk > 0) {
      /* selective bloom: only what clears the threshold in the scene, plus the whole light buffer; a tight quarter-res halo
         and a wide eighth-res one, so a light reads as core → amber wing → soft room glow without washing the board */
      pass(POST.down, POST.f1, POST.qw, POST.qh, u2 => { bind(0, POST.color, u2.uTex); bind(1, POST.glow, u2.uGlow); gl.uniform1f(u2.uTh, L.bloomTh ?? 1.4); gl.uniform1f(u2.uGlowK, (L.glowBloom ?? .7) / GS); gl.uniform3fv(u2.uHalo, L.halo || [1, .62, .3]); enc(u2); });
      for (const s of [1, 2]) { pass(POST.blur, POST.f2, POST.qw, POST.qh, u2 => { bind(0, POST.b1, u2.uTex); gl.uniform2f(u2.uDir, s, 0); }); pass(POST.blur, POST.f1, POST.qw, POST.qh, u2 => { bind(0, POST.b2, u2.uTex); gl.uniform2f(u2.uDir, 0, s); }); }
      pass(POST.down, POST.f3, POST.ew, POST.eh, u2 => { bind(0, POST.b1, u2.uTex); bind(1, POST.glow, u2.uGlow); gl.uniform1f(u2.uTh, 0); gl.uniform1f(u2.uGlowK, 0); gl.uniform1f(u2.uEnc, 0); });
      for (const s of [1, 2.5]) { pass(POST.blur, POST.f4, POST.ew, POST.eh, u2 => { bind(0, POST.b3, u2.uTex); gl.uniform2f(u2.uDir, s, 0); }); pass(POST.blur, POST.f3, POST.ew, POST.eh, u2 => { bind(0, POST.b4, u2.uTex); gl.uniform2f(u2.uDir, 0, s); }); }
    }
    pass(POST.comp, null, W, H, u2 => { bind(0, POST.color, u2.uTex); bind(1, POST.depth, u2.uDepth); bind(2, POST.b1, u2.uBloom); bind(3, POST.d1, u2.uDof); bind(4, POST.b3, u2.uBloom2); bind(5, POST.glow, u2.uGlow); enc(u2);
      gl.uniform1f(u2.uBloomK, bk); gl.uniform1f(u2.uBloomK2, bk > 0 ? (L.bloom2 ?? bk * .8) : 0); gl.uniform1f(u2.uGlowS, (L.elec ?? 1) / GS); gl.uniform1f(u2.uVig, L.vig ?? .2); gl.uniform1f(u2.uNear, NEAR); gl.uniform1f(u2.uFar, FAR);
      gl.uniform1f(u2.uFocus, c.dist); gl.uniform1f(u2.uDofK, dofK); gl.uniform1f(u2.uExpo, L.expo ?? 1); gl.uniform1f(u2.uGrain, L.grain ?? .012); gl.uniform1f(u2.uTime, t / 1000);
      gl.uniform3fv(u2.uLift, L.lift || [0, 0, 0]); gl.uniform3fv(u2.uGain, L.gain || [1, 1, 1]); });
    gl.bindVertexArray(null);
  }
  return R;
}
