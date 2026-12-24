'use strict';
const InspectStage=(()=>{
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),mul=(a,t)=>a.map(v=>v*t),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],u=a=>mul(a,1/(Math.hypot(...a)||1));
 const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),smooth=t=>t*t*(3-2*t),clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
 const css=a=>'rgb('+a.map(v=>Math.round(clamp(v,0,255))).join(',')+')', rot=(p,a)=>[p[0]*Math.cos(a)+p[2]*Math.sin(a),p[1],-p[0]*Math.sin(a)+p[2]*Math.cos(a)];
 const orbit=(p,r,ang,h)=>add(p,[r*Math.sin(ang),h,-r*Math.cos(ang)]), material=(c,s=0)=>({c,s});
 function face(out,a,m){for(let q=1;q<a.length-1;q++)out.push({p:[a[0],a[q],a[q+1]],m})}
 function box(out,p,s,m,a=0){const [x,y,z]=s.map(v=>v/2),v=[[-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z],[-x,y,-z],[x,y,-z],[x,y,z],[-x,y,z]].map(v=>add(p,rot(v,a)));for(const f of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7],[3,2,1,0]])face(out,[...f].reverse().map(i=>v[i]),m)}
 function wheel(out,p,prof,m,N=28){const rings=prof.map(([r,y])=>Array.from({length:N},(_,i)=>{let a=2*Math.PI*i/N;return add(p,[r*Math.cos(a),y,r*Math.sin(a)])}));for(let j=0;j<rings.length-1;j++)for(let i=0;i<N;i++)face(out,[rings[j][i],rings[j+1][i],rings[j+1][(i+1)%N],rings[j][(i+1)%N]],m)}
 function paint(c,scene){
  const mx=c.getContext('2d',{alpha:false}),W=c.width,H=c.height,forward=u(sub(scene.at,scene.eye)),r=u(cross([0,1,0],forward)),y=cross(forward,r),light=u(scene.light),F=scene.f||750,list=[];
  const p=v=>{const d=sub(v,scene.eye),z=dot(d,forward);return [W*.50+F*dot(r,d)/z,H*.51-F*dot(y,d)/z,z]};
  const grad=mx.createLinearGradient(0,0,W,H);grad.addColorStop(0,css(scene.bg[0]));grad.addColorStop(.53,css(scene.bg[1]));grad.addColorStop(1,css(scene.bg[2]));mx.fillStyle=grad;mx.fillRect(0,0,W,H);
  const trace=(a)=>{mx.beginPath();mx.moveTo(a[0][0],a[0][1]);for(let i=1;i<a.length;i++)mx.lineTo(a[i][0],a[i][1]);mx.closePath()};
  for(const o of scene.mesh){
   const pp=o.p.map(p);if(pp.some(v=>v[2]<.32))continue;
   const m=mul(o.p.reduce(add),1/3),v=u(sub(scene.eye,m)),h=u(add(light,v));let n=u(cross(sub(o.p[1],o.p[0]),sub(o.p[2],o.p[0])));const back=dot(n,v)<0;if(back&&!o.m.double)continue;if(back)n=mul(n,-1);
   const d=clamp(.56+.35*dot(n,light)+.23*Math.max(0,n[1]),.42,1.11),gloss=Math.pow(Math.max(0,dot(n,h)),33)*o.m.s*100,rim=(1-Math.abs(dot(v,n)))**2*o.m.s*62;
   const col=css(o.m.c.map((x,i)=>x*d+gloss+rim+(scene.tint[i]||0)));
   list.push([(pp[0][2]+pp[1][2]+pp[2][2])/3,()=>{trace(pp);mx.fillStyle=mx.strokeStyle=col;mx.lineWidth=.52;mx.fill();mx.stroke()},o.m.layer||0]);
  }
  for(const s of scene.shades||[]){const q=Array.from({length:32},(_,i)=>{const a=i*Math.PI/16;return p([s.x+s.rx*Math.cos(a),s.y,s.z+s.rz*Math.sin(a)])});if(q.some(v=>v[2]<.32))continue;list.push([p([s.x,s.y,s.z])[2]-(s.bias||.62),()=>{trace(q);mx.fillStyle=s.c;mx.fill()},s.layer??-1])}
  for(const mark of scene.labels||[]){
   const [a,b,d]=mark.p.map(p);if([a,b,d].some(v=>v[2]<.33))continue;
   const x=[b[0]-a[0],b[1]-a[1]],y=[d[0]-a[0],d[1]-a[1]];if(x[0]*y[1]-x[1]*y[0]<.6)continue;
   list.push([(a[2]+b[2]+d[2])/3-(mark.bias||.07),()=>{mx.save();mx.setTransform(x[0]/300,x[1]/300,y[0]/200,y[1]/200,a[0],a[1]);mark.draw(mx,300,200);mx.restore()},mark.layer??2])
  }
  list.sort((a,b)=>(a[2]-b[2])||(b[0]-a[0])).forEach(q=>q[1]());
  const fog=mx.createRadialGradient(W*.48,H*.48,W*.12,W*.48,H*.48,W*.68);fog.addColorStop(0,'#13091400');fog.addColorStop(.67,'#13091400');fog.addColorStop(1,'#13091468');mx.fillStyle=fog;mx.fillRect(0,0,W,H);
  mx.fillStyle=scene.captionColor||'#f7eada';mx.font='600 13px system-ui';mx.letterSpacing='2px';mx.fillText(scene.caption,19,28);mx.letterSpacing='0px';
 }
 function attach(d){
  const old=d.view.querySelector('.presentation');if(!old)return()=>{};
  const el=document.createElement('section');el.className='inspect3 '+d.theme;el.setAttribute('aria-labelledby',d.id+'-camera-title');
  el.innerHTML='<div class="in3head"><div><span>'+d.kicker+'</span><h2 id="'+d.id+'-camera-title">'+d.heading+'</h2></div><p>'+d.intro+'</p></div><div class="in3track"><figure><canvas width="960" height="540" role="img" aria-label="'+d.alt+'"></canvas><figcaption><p><strong></strong><span></span></p><div><div class="in3choice" aria-label="Điều khiển góc máy">'+d.shots.map((s,i)=>'<button type="button" data-shot="'+i+'" aria-pressed="'+(i===0)+'">'+s[0]+'</button>').join('')+(d.actions||[]).map((a,i)=>'<button type="button" data-local-action="'+i+'">'+a[0]+'</button>').join('')+'<button type="button" class="in3follow" hidden>Theo cuộn</button></div><p class="in3notice" aria-live="polite" hidden></p></div></figcaption></figure></div>';
  old.after(el);const cn=el.querySelector('canvas');if(!cn.getContext('2d')){el.remove();return()=>{}}
  const fixed=matchMedia('(prefers-reduced-motion: reduce)'),btns=[...el.querySelectorAll('[data-shot]')],follow=el.querySelector('.in3follow'),track=el.querySelector('.in3track'),fig=el.querySelector('figure'),note=el.querySelector('.in3notice');let show=-1,pick=null,remember=0,phase=-1,raf=0,dead=false,near=false,k='',state={};
  function read(){const s=d.read?.()||{},nk=JSON.stringify(s);if(nk!==k){k=nk;state=s;show=-1;if(d.note){const t=d.note(state);note.hidden=!t;note.textContent=t}sched()}}
  function update(){raf=0;if(dead)return;const still=fixed.matches||document.documentElement.classList.contains('paused');el.classList.toggle('in3still',still);follow.hidden=still||pick===null;
   if(!near&&show>=0&&!still)return;
   const box=track.getBoundingClientRect(),top=parseFloat(getComputedStyle(fig).top)||0,t=pick??(still?remember:clamp((top-box.top)/Math.max(80,box.height-fig.offsetHeight)));remember=t;const i=t<.24?0:t<.76?1:2;
   if(i!==phase){phase=i;btns.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));el.querySelector('figcaption strong').textContent=d.shots[i][1];el.querySelector('figcaption p span').textContent=d.shots[i][2]}
   if(Math.abs(t-show)>.001){paint(cn,d.scene(t,state));cn.dataset.camera=t.toFixed(3);show=t}
  }
  function sched(){if(!dead&&!raf)raf=requestAnimationFrame(update)}
  function click(e){const b=e.target.closest('button');if(!b)return;if(b===follow){pick=null;sched()}else if(b.dataset.shot!==undefined){pick=[0,.5,1][+b.dataset.shot];sched()}else if(b.dataset.localAction!==undefined){d.actions[+b.dataset.localAction][1]();read()}}
  const watcher=new MutationObserver(sched);watcher.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  const reader=new MutationObserver(read);if(d.read)reader.observe(old,{subtree:true,childList:true,attributes:true,characterData:true});
  const observer=new IntersectionObserver(r=>{near=r[0].isIntersecting;sched()},{rootMargin:'70px'});observer.observe(el);
  window.addEventListener('scroll',sched,{passive:true});window.addEventListener('resize',sched);fixed.addEventListener?.('change',sched);el.addEventListener('click',click);read();sched();
  return()=>{dead=true;if(raf)cancelAnimationFrame(raf);observer.disconnect();watcher.disconnect();reader.disconnect();window.removeEventListener('scroll',sched);window.removeEventListener('resize',sched);fixed.removeEventListener?.('change',sched);el.remove()};
 }
 return {add,sub,mul,lerp,smooth,clamp,rot,orbit,material,face,box,wheel,attach};
})();
