/* Other surfaces for this round only: the shader of model.js is changed as it is handed to the browser, the file itself and the game stay as they are.
   L.grain 1 today · 3 sandstone on the land · 4 sandstone on every pale part · 5 shell limestone on the land. L.ink 1 today · 2 satin ceramic · 3 raw pigmented stone, for coloured parts */
const P = WebGL2RenderingContext.prototype, alt = P.shaderSource, KOPF = 'uniform float uInkA,uGrain,uFar,uShR;';
const um = (s) => { if (!s.includes(KOPF)) return s; const [a, b] = s.split(KOPF), zeile = '  else if(id<1.5){ A*=1.+gK', i = 'float id=vM.x,rough=.62,spec=.035;';
  let c = b.replaceAll('uGrain', 'gK').replaceAll('uInkA', 'iK'); for (const q of [zeile, i, 'vec3 off=vW+N*.018;']) if (!c.includes(q)) throw new Error('linse: ' + q);
  c = c.replace('vec3 off=vW+N*.018;', `{ float hi=max(vCol.r,max(vCol.g,vCol.b)),lo=min(vCol.r,min(vCol.g,vCol.b)),sat=(hi-lo)/max(hi,.001); bool land=id>-.5&&id<.5&&hi>.3, hell=id>1.5&&id<2.5&&hi>.55&&sat<.34&&vCol.a<.01;
    if(uGrain>2.5&&vM.z<3.5&&(land||(uGrain>3.5&&uGrain<4.5&&hell))){ float gr=n3(vW*vec3(34.,34.,34.)),fe=n3(vW*110.),wo=n3(vW*vec3(1.3,3.,1.3));
      if(uGrain<4.5){ A*=vec3(.86,.735,.565)*(1.+(gr-.5)*.26+(fe-.5)*.30+(wo-.5)*.16); float pore=smoothstep(.74,.86,n3(vW*52.+3.)); A*=1.-.38*pore; if(abs(N.y)<.5) A*=.90+.16*n3(vec3(vW.x*3.,vW.y*42.,vW.z*3.)); N=normalize(N+(vec3(n3(vW*70.),n3(vW*70.+9.),n3(vW*70.+17.))-.5)*.34); }
      else { float mu=smoothstep(.60,.66,n3(vW*vec3(9.,9.,9.)+2.)),mk=smoothstep(.68,.73,n3(vW*vec3(16.,16.,16.)+31.)); A*=vec3(.93,.90,.84); A=mix(A,A*vec3(.70,.63,.52),mu*.75); A=mix(A,vec3(.80,.78,.72),mk*.7); N=normalize(N+(vec3(n3(vW*50.),0.,n3(vW*50.+17.))-.5)*.10); }
      rough=.86; spec=.018; }
    if(uInkA>1.5&&id>1.5&&id<2.5&&sat>.45&&vCol.a<.01){ float f1=n3(vW*vec3(60.,60.,60.)),f2=n3(vW*150.),wk=n3(vW*vec3(2.4,2.4,2.4)); if(uInkA<2.5){ A*=.86*(1.+(f1-.5)*.12+(wk-.5)*.14); rough=.50; spec=.075; N=normalize(N+(vec3(n3(vW*46.),n3(vW*46.+9.),n3(vW*46.+17.))-.5)*.07); } else { A=mix(A,vec3(dot(A,vec3(.4,.5,.1))),.22)*.92*(1.+(f1-.5)*.36+(f2-.5)*.30); rough=.92; spec=.012; N=normalize(N+(vec3(f1,f2,n3(vW*80.))-.5)*.36); } } }
  vec3 off=vW+N*.018;`);
  return a + KOPF + '\n#define gK (uGrain>1.5?1.:uGrain)\n#define iK (min(uInkA,1.))' + c; };
P.shaderSource = function (h, s) { return alt.call(this, h, um(s)); };
