/* Tách/Apex: rasterized original 3-D scenes, rendered at 40 discrete physical poses.
   Only the current gallery detail mounts this layer. Motion follows the live controls. */
(() => {
  'use strict';
  const clamp = n => Math.min(1, Math.max(0, n));
  const configs = {
    'ca-phe': {path: 'tach', name:'Rót nước qua phễu gốm', info:'Ấm nghiêng · Cà phê dâng trong bình', id:'brew', first:2},
    apex: {path: 'apex', source:'apex-arc', name:'Apex chạy trên đường thử', info:'Bánh xe quay theo tốc độ đã chọn', id:'speed', first:0}
  };
  function openPilotMotion(d, frame, motionAllowed) {
    const cfg=configs[d.id]; if(!cfg)return ()=>{};
    const range=frame.querySelector('input[type="range"]');if(!range)return ()=>{};
    const media = 'pilot-media/'+(cfg.source||cfg.path)+'/';
    const block = document.createElement('figure'); block.className='pilot-photo'; block.dataset.pilot=cfg.path; block.dataset.frame='0';
    const photo = document.createElement('img');photo.alt=cfg.name;photo.width=640;photo.height=360;
    photo.addEventListener('error',()=>{if(!block.classList.contains('has-frame')){block.hidden=true;frame.classList.remove('with-pilot');}},{once:true});
    photo.src=media+'still.webp';
    const canvas=document.createElement('canvas');canvas.width=640;canvas.height=360;canvas.setAttribute('aria-hidden','true');
    const label=document.createElement('figcaption');label.textContent=cfg.info;block.append(photo,canvas,label);frame.append(block);frame.classList.add('with-pilot');
    const ctx=canvas.getContext('2d');if(!ctx)return ()=>block.remove();
    const sprites=new Map();let time=cfg.first/39, frameIndex=-1,t=0,raf=0,inView=false,active=true;
    const speed=()=>Number(range.value);
    function canRun(){return active&&frame.isConnected&&inView&&!document.hidden&&motionAllowed()&&(cfg.path!=='apex'||speed()>0);}
    function paint(index){
      const chunk=Math.floor(index/8), display=sprites.get(chunk);
      if(display?.complete&&display.naturalWidth){
        ctx.clearRect(0,0,640,360);const slot=index%8;
        ctx.drawImage(display,(slot%4)*640,Math.floor(slot/4)*360,640,360,0,0,640,360);
        block.classList.add('has-frame');block.dataset.frame=String(index);frameIndex=index;
        return true;
      }
      return false;
    }
    function load(chunk){
      if(chunk<0||chunk>4||sprites.has(chunk))return;
      const img=new Image(); img.decoding='async';sprites.set(chunk,img);
      img.onload=()=>{if(!active||!canRun())return;const requested=Math.min(39,Math.floor(time*40));if(Math.floor(requested/8)===chunk)paint(requested);tickStart();};
      img.onerror=()=>{sprites.set(chunk,null);block.dataset.motionFallback='still';};
      img.src=media+'poses-'+chunk+'.webp';
    }
    function tick(now){
      raf=0;if(!canRun()){t=0;return;}
      const passed=t?Math.min(.064,(now-t)/1000):0;t=now;
      const idx=Math.min(39,Math.floor(time*40));
      load(Math.floor(idx/8));
      if(idx%8>=4)load((Math.floor(idx/8)+1)%5);
      if(frameIndex!==idx&&!paint(idx)){
        if(sprites.has(Math.floor(idx/8))&&sprites.get(Math.floor(idx/8))===null){
          block.classList.remove('has-frame');t=0;return;
        }
        raf=requestAnimationFrame(tick);return;
      }
      const factor=cfg.path==='tach'?.115+.028*speed():.074+.29*speed()/160;
      time=(time+passed*factor)%1;
      raf=requestAnimationFrame(tick);
    }
    function tickStart(){
      if(!canRun()){if(raf)cancelAnimationFrame(raf);raf=0;t=0;return;}
      if(!raf)raf=requestAnimationFrame(tick);
    }
    function events(){block.dataset.subjectRate=String(speed());tickStart();}
    const io=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;tickStart()},{threshold:.15});
    io.observe(block);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const mutations=new MutationObserver(tickStart);
    mutations.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    mutations.observe(document.body,{attributes:true,attributeFilter:['class']});
    range.addEventListener('input',events);document.addEventListener('visibilitychange',events);reduced.addEventListener('change',events);window.addEventListener('pageshow',events);events();
    return ()=>{active=false;if(raf)cancelAnimationFrame(raf);io.disconnect();mutations.disconnect();range.removeEventListener('input',events);document.removeEventListener('visibilitychange',events);reduced.removeEventListener('change',events);window.removeEventListener('pageshow',events);};
  }
  const registry=window.LynxSceneModules ||= Object.create(null);
  for(const id of Object.keys(configs))registry[id]=(frame,d,_view,motionAllowed)=>openPilotMotion(d,frame,motionAllowed);
})();
