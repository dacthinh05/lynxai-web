(()=>{'use strict';
function mount(frame,d,view,allowMotion){
 const scene=window.LynxArchiveDepth;if(!scene||frame.dataset.tulipDepth)return()=>{};
 const stage=document.createElement('div');stage.className='tulip-world';
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');stage.append(canvas);
 const paint=scene.fit(canvas);if(!paint)return()=>{};
 const guide=document.createElement('div');guide.className='tulip-shots';guide.setAttribute('role','group');guide.setAttribute('aria-label','Góc máy ở bàn hoa');
 guide.innerHTML='<button type="button" data-shot="0" aria-pressed="true"><b>01</b> Toàn bàn</button><button type="button" data-shot=".54" aria-pressed="false"><b>02</b> Qua tán lá</button><button type="button" data-shot="1" aria-pressed="false"><b>03</b> Cận thiệp</button>';
 const strip=document.createElement('p');strip.className='tulip-inset';strip.textContent='BÀN GÓI HOA / CUỘN ĐỂ ĐỔI GÓC QUAY';strip.setAttribute('aria-hidden','true');stage.append(strip);
 frame.prepend(stage);frame.querySelector('.florist')?.append(guide);frame.dataset.tulipDepth='v1';
 const greeting=frame.querySelector('.greeting');if(greeting){const flap=document.createElement('span');flap.className='tulip-flap';flap.setAttribute('aria-hidden','true');greeting.append(flap);}
 const crops=[
  [[.42,.27,.17],[.47,.355,.20],[.71,.335,.19],[.78,.405,.16],[.55,.49,.14]],
  [[.49,.35,.21],[.63,.34,.20],[.39,.48,.22],[.57,.41,.20],[.36,.33,.16]],
  [[.54,.294,.38],[.73,.53,.40],[.32,.56,.40],[.26,.33,.34],[.70,.24,.29]]
 ], textures=[], held=new Set(), cleanup=new AbortController();
 const on=(obj,name,handler,opts={})=>obj.addEventListener(name,handler,{signal:cleanup.signal,...opts});
 let alive=true,visible=true,p=0,manual=null,raf=0,card=0,prev=0,elapsed=0,last=0,option=Number(frame.dataset.choice||0),lastLabel=-1,ready=false,previousMotion=null;
 function flowerTextures(i){
  if(held.has(i))return;held.add(i);
  const source=frame.querySelector('.pane'+i+' img');if(!source)return;
  const build=()=>{if(!alive||!source.naturalWidth)return;
   crops[i].forEach(([x,y,s],j)=>{
    const copy=document.createElement('canvas');copy.width=230;copy.height=230;const c=copy.getContext('2d');if(!c)return;
    const side=Math.min(source.naturalWidth,source.naturalHeight)*s, l=Math.max(0,Math.min(source.naturalWidth-side,x*source.naturalWidth-side/2)), u=Math.max(0,Math.min(source.naturalHeight-side,y*source.naturalHeight-side/2));
    c.drawImage(source,l,u,side,side,0,0,230,230);
    c.globalCompositeOperation='destination-in';
    const a=c.createRadialGradient(115,113,45,115,113,113);a.addColorStop(0,'rgba(0,0,0,1)');a.addColorStop(.70,'rgba(0,0,0,1)');a.addColorStop(.84,'rgba(0,0,0,.78)');a.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=a;c.fillRect(0,0,230,230);
    const out=new Image();on(out,'load',queue,{once:true});out.src=copy.toDataURL('image/webp',.87);textures[i*5+j]=out;
   });queue();};
  if(source.complete)build();else on(source,'load',build,{once:true});
 }
 function status(){
  const i=p<.30?0:p<.78?1:2;if(i===lastLabel)return;lastLabel=i;
  guide.querySelectorAll('[data-shot]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  stage.dataset.shot=String(i+1);strip.textContent=['01 / TOÀN BÀN','02 / QUA TÁN LÁ','03 / CẬN THIỆP'][i];
 }
 function queue(){if(!raf&&alive)raf=requestAnimationFrame(tick);}
 function tick(now){
  raf=0;if(!visible||document.hidden||!alive)return;
  const motion=allowMotion(),dt=prev?Math.min(50,now-prev):0;prev=now;
  if(previousMotion===true&&!motion)manual=null;previousMotion=motion;
  if(now-last<39&&motion){queue();return;}elapsed+=motion?Math.min(70,now-last||dt)/1000:0;last=now;
  const rect=frame.getBoundingClientRect(),height=innerHeight,w=innerWidth;
  const scrollP=scene.clamp(((w<=690?72:125)-rect.top)/Math.max(145,rect.height*(w<=690?.46:.72)));
  const target=manual===null?(motion?scrollP:p):manual;
  const greetingOpen=greeting&&!greeting.hidden;
  p=motion?(Math.abs(p-target)<.008?target:p+(target-p)*.27):target;
  card=motion?card+((greetingOpen?1:0)-card)*.22:(greetingOpen?1:0);
  option=Number(frame.dataset.choice||0);flowerTextures(option);
  if(paint((g,w,h)=>scene.flower(g,w,h,p,elapsed,option,scene.smooth(card),textures))){
   if(!ready){ready=true;frame.classList.add('tulip-camera-ready');}
   stage.dataset.camera=p.toFixed(3);stage.dataset.flap=card.toFixed(2);status();
  }
  if(motion)queue();
 }
 on(guide,'click',e=>{const b=e.target.closest('[data-shot]');if(b){manual=Number(b.dataset.shot);queue();}});
 on(frame,'click',e=>{const b=e.target.closest('button');if(!b)return;
   if(b.dataset.act==='card'){manual=.96;}
   if(b.dataset.act==='close-card'){manual=.48;}
   queue();
 });
 on(window,'scroll',queue,{passive:true});
 const release=()=>{manual=null;queue();};on(window,'wheel',release,{passive:true});on(window,'touchmove',release,{passive:true});
 on(window,'keydown',e=>{if(/^(PageDown|PageUp|Home|End|ArrowDown|ArrowUp)$/.test(e.key)&&!e.target.closest('input,textarea,[contenteditable]'))release();});
 on(window,'pointerdown',e=>{if(e.clientX>=document.documentElement.clientWidth-3)release();},{passive:true});
 on(window,'resize',queue,{passive:true});on(document,'visibilitychange',queue);
 const io='IntersectionObserver' in window?new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){prev=0;last=0;queue();}},{rootMargin:'10px'}):null;io?.observe(frame);
 const mo=new MutationObserver(queue);mo.observe(document.documentElement,{attributeFilter:['class']});if(greeting)mo.observe(greeting,{attributeFilter:['hidden']});
 flowerTextures(option);queue();
 return ()=>{alive=false;cancelAnimationFrame(raf);cleanup.abort();io?.disconnect();mo.disconnect();};
}
window.LynxSceneModules ||= Object.create(null);window.LynxSceneModules.tulip=mount;
})();
