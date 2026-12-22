/* Rendered-geometry probe for tools/gm-visual.mjs: evaluated in the game page, returns clipped, hit-covered and clipped-text findings.
   Ported from the external 22 Dec audit (qa9/visual.cjs); intentional scrolling and modal backdrops are not reported. */
function measure(){
 const root=window.game.root; const box=e=>{let r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
 const cls=e=>typeof e.className==='string'?e.className:'svg'; 
 const rect=(r)=>({x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom});
 const summary=e=>({tag:e.tagName,cls:cls(e),text:(e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ').slice(0,100),b:box(e),parent:cls(e.parentElement)});
 let flags=[],hit=[],txt=[],hs=[],tg=[],boxes={},cache=new Map();
 function visible(e){for(let a=e;a&&a!==root.parentElement;a=a.parentElement){let s=getComputedStyle(a);if(a.hidden||a.inert||a.getAttribute('aria-hidden')==='true'||s.display==='none'||s.visibility!=='visible'||+s.opacity<.03||s.clipPath==='inset(50%)')return false;}return true;}
 function clip(e,r,includeSelf=false){let x1=Math.max(0,r.x),x2=Math.min(innerWidth,r.right),y1=Math.max(0,r.y),y2=Math.min(innerHeight,r.bottom),ancestor=[],scroll=[],intended=false;
 for(let a=includeSelf?e:e.parentElement;a;a=a.parentElement){let s=getComputedStyle(a);if(s.display==='contents'||!/(hidden|clip|auto|scroll)/.test(s.overflowX+' '+s.overflowY))continue; /* display:contents has no box: its overflow clips nothing */let b=box(a),sx=b.w/a.offsetWidth||1,sy=b.h/a.offsetHeight||1,l=b.x+a.clientLeft*sx,t=b.y+a.clientTop*sy,rr=l+a.clientWidth*sx,bb=t+a.clientHeight*sy;
 if(/hidden|clip/.test(s.overflowX)){if(l>x1+1.5||rr<x2-1.5){ancestor.push([cls(a),'x']);if(s.textOverflow==='ellipsis')intended=true;}x1=Math.max(x1,l);x2=Math.min(x2,rr)}
 if(/hidden|clip/.test(s.overflowY)){if(t>y1+1.5||bb<y2-1.5)ancestor.push([cls(a),'y']);y1=Math.max(y1,t);y2=Math.min(y2,bb)}
 if(/auto|scroll/.test(s.overflowX)&& (l>r.x+1||rr<r.right-1)&&a.scrollWidth>a.clientWidth+2)scroll.push([cls(a),'x']);
 if(/auto|scroll/.test(s.overflowY)&& (t>r.y+1||bb<r.bottom-1)&&a.scrollHeight>a.clientHeight+2)scroll.push([cls(a),'y']);
 }
 let pct=Math.round(100*Math.max(0,x2-x1)*Math.max(0,y2-y1)/Math.max(1,r.w*r.h));
 return {pct,ancestor,scroll,intended,clippedBottom:Math.round(r.bottom-y2),clippedRight:Math.round(r.right-x2)};}
 const RA=root.getBoundingClientRect(),RAREA=RA.width*RA.height;
 /* a dialog or any positioned layer that covers most of the screen is an intended modal: what it hides is not a defect, what is inside it is measured as usual */
 function modalCover(t){if(!t)return false;for(let a=t;a&&a!==root;a=a.parentElement){let s=getComputedStyle(a);if(a.matches('[role=dialog],[aria-modal=true]'))return true;if(/absolute|fixed/.test(s.position)){let r=a.getBoundingClientRect();if(r.width*r.height>=.6*RAREA&&+s.zIndex>0)return true;}}return false;}
 const sel='button,[role="button"],.bid9,.pm18,.bid-v,.mk-now,.mk-fut,.mine-r,.mine-r .po,.po-foot,.you,.mat-cash,.mat-id,.pxc16,.dec,.commit,.op,.rail,.pl,.ws13-p,.fuel9,.pw15-sw,.endph,.eg15-acts,.mkt9,.rules17p,.rv-pop,.bo-pop,.co-pop,.menu';
 let elems=[...root.querySelectorAll(sel)];
 for(let e of elems){let r=box(e),s=getComputedStyle(e);
 if(r.w<6||r.h<6||!visible(e)||e.closest('.names,.eg15-sr,.turn20'))continue;
 let v=clip(e,r),a=summary(e),isBtn=e.matches('button,[role="button"]'),disabled=e.disabled||e.getAttribute('aria-disabled')==='true';
 if(e.matches('.dec,.you,.bid9,.mk-now,.mk-fut,.commit,.pxc16,.mine-r,.eg15-acts'))boxes[cls(e)]={...a,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,minHeight:s.minHeight};
 if(v.pct<97&&v.ancestor.length&&!v.scroll.length) flags.push({...a,...v,disabled});
 if(isBtn&&!disabled&&v.pct>=97&&Math.min(r.w,r.h)<44&&!e.closest('.eg15-sr')&&r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight){ /* real hit area: probe what the browser hit-tests around the drawn box (a ::after or padding can enlarge it) */
  const mine=t=>t&&(e===t||e.contains(t)),cx=r.x+r.w/2,cy=r.y+r.h/2,ext=(dx,dy)=>{let n=0;for(let d=1;d<=30;d++){if(!mine(document.elementFromPoint(cx+dx*(dx?r.w/2+d-1:0)+(dx?0:0),cy+dy*(dy?r.h/2+d-1:0))))break;n=d}return n};
  const W=Math.round(r.w+ext(1,0)+ext(-1,0)-0),H=Math.round(r.h+ext(0,1)+ext(0,-1)-0);
  if(Math.min(W,H)<44)tg.push({cls:cls(e),text:a.text.slice(0,24),w:W,h:H,dw:Math.round(r.w),dh:Math.round(r.h)})} /* effective size, not drawn size */
 if(isBtn&&!disabled&&v.scroll.some(q=>q[1]==='x'))hs.push({...a,pct:v.pct,scroll:v.scroll}); /* a decision button that needs a sideways scroll to reach is hidden, not scrollable */
 if(isBtn&&!disabled&&!v.scroll.length&&v.pct>=97&&r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&s.pointerEvents!=='none'){
 let pts=[.2,.5,.8].flatMap(a=>[.2,.5,.8].map(b=>document.elementFromPoint(r.x+r.w*a,r.y+r.h*b)));let covered=pts.filter(t=>!t||!(e===t||e.contains(t)));
 if(covered.length>=3&&!covered.every(modalCover))hit.push({...a,covered:covered.length,outOf:9,by:[...new Set(covered.map(t=>t?cls(t):'none'))],center:!(pts[4]===e||e.contains(pts[4]))});
 }}
 // Text glyph rectangles: inspect direct DOM text, not SVG/canvas or accessibility-only nodes.
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let t;
 while(t=walker.nextNode()){let text=t.textContent.trim(),e=t.parentElement;if(!text||!e||!/[\p{L}\p{N}]/u.test(text)||e.closest('svg,canvas,script,style,.names,.eg15-sr')||!visible(e))continue;let range=document.createRange();range.selectNodeContents(t);let rs=[...range.getClientRects()];if(!rs.length)continue;
 for(let rr of rs){let r=rect(rr);if(r.w<6||r.h<6)continue;let v=clip(e,r,true);if(v.pct<90&&v.ancestor.length&&!v.scroll.length&&!v.intended){txt.push({tag:e.tagName,cls:cls(e),text:text.slice(0,100),b:r,...v});break;}}
 }
 /* strategic figures on every plant card (number, fuel in, output): any clipping is a defect, whatever the class of the text node */
 let figs=[];for(let e of root.querySelectorAll('.po .po-n,.po .po-in,.po .po-out')){let r=box(e);if(r.w<4||r.h<4||!visible(e)||e.closest('.names,.eg15-sr'))continue;let v=clip(e,r,true);let card=e.closest('.po');if(v.pct<90&&!v.scroll.length)figs.push({cls:cls(e),plant:card.dataset.n||'',text:(e.innerText||e.getAttribute('aria-label')||'').trim().slice(0,30),pct:v.pct,where:cls(card.parentElement)});}
 const cards=[...root.querySelectorAll('.mk-now .po')].map(e=>{let a=e.querySelector('.po-top'),b=e.querySelector('.po-foot');if(!a||!b)return null;let x=box(a),y=box(b);return {plant:e.innerText,top:x,foot:y,topFootOverlap:Math.round(Math.max(0,Math.min(x.bottom,y.bottom)-Math.max(x.y,y.y)))}}).filter(Boolean);
 const S=game.C.ES;return{tg,hs,figs,cards,fsm:S.fsm,round:S.round,actor:game.C.E.actor(S),step:S.step,player:S.players[0],root:root.className,boxes,flags,hit,txt,body:root.innerText.slice(0,250),canvas:!!root.querySelector('canvas'),endText:root.querySelector('.eg15-sr')?.textContent};
}

/* what counts as a defect, shared by tools/gm-visual.mjs and the in-browser GMAudit.visual: critical controls under 95% visible, text under 70% (rolling counters, labels
   that end in an ellipsis and plant-figure text are judged by the dedicated figure check), controls whose hit area is covered, plant cards whose number overlaps the footer */
function classify(r){
 const hard=(r.flags||[]).filter(f=>!f.disabled&&(/bid9|b-st|pm18|po-foot|pxc16|mat-cash|pmx|promo/.test(f.cls)||f.tag==='BUTTON')&&f.pct<95).map(f=>`${f.cls} ${f.pct}%`);
 const text=(r.txt||[]).filter(f=>f.pct<70&&!/lbl|po-ar|po-in|fuel|num roll/.test(f.cls)&&!/^reg|^po-n|^num$/.test(f.cls)).map(f=>`${f.cls} "${f.text.slice(0,24)}" ${f.pct}%`);
 const covered=(r.hit||[]).filter(h=>h.covered>=5).map(h=>`${h.cls} ${h.covered}/9 by ${h.by}`);
 const cardOverlap=(r.cards||[]).filter(k=>k.topFootOverlap>3).map(k=>`plant ${k.plant.split('\n')[0]} top/foot ${k.topFootOverlap}px`);
 const figs=(r.figs||[]).map(f=>`plant ${f.plant} ${f.cls} "${f.text}" ${f.pct}% in ${f.where}`);
 const hscroll=(r.hs||[]).map(f=>`${f.cls} "${f.text.slice(0,20)}" ${f.pct}% behind sideways scroll`);
 const advisory=(r.tg||[]).filter(f=>Math.min(f.w,f.h)>=24||f.cls==='on').map(f=>`${f.cls} "${f.text}" ${f.w}x${f.h}px`); /* reported, not failed: 24-43px real hit area (Apple asks 44) */
 const smallHit=(r.tg||[]).filter(f=>Math.min(f.w,f.h)<24&&f.cls!=='on').map(f=>`${f.cls} "${f.text}" hit ${f.w}x${f.h}px (drawn ${f.dw}x${f.dh})`); /* FAILS: under 24px real hit area */
 return {clipped:hard,text,covered,cardOverlap,figs,hscroll,smallHit,advisory};
}
