/* Frame atlases from a physical, stationary scene with a moving perspective camera.
 * Sparse decoding and SVG-free switch back to the original photography on request. */
(function(root){
 'use strict';
 const clamp=n=>Math.min(1,Math.max(0,Number(n)||0));
 root.LynxPhysicalCamera=function(canvas,{url,count=41,position=.64,initial=0,portrait=false}={}){
  if(!canvas||!url||count<2)return null;
  const g=canvas.getContext('2d',{alpha:false,desynchronized:true});if(!g)return null;
  const phone=matchMedia('(max-width:650px)');
  const sheets=new Map();const pack=8,cols=4,rows=2;let at=initial,mode='',life=0,closed=false,visible=true,allowed=false,ready=-1,attempts=0;
  let width=640,height=360,lastMap='';
  function show(n){
   if(!visible||!allowed||closed)return;
   const tile=n%pack, page=Math.floor(n/pack), slot=read(page);
   if(!slot?.sheet)return;
   const k=width+'x'+height+':'+n;
   if(k!==lastMap){
    const rect=canvas.getBoundingClientRect();
    if(rect.width<1||rect.height<1)return;
    const ratio=Math.min(1.55,devicePixelRatio||1,1180/rect.width,720/rect.height),outW=Math.round(rect.width*ratio),outH=Math.round(rect.height*ratio);
    if(canvas.width!==outW||canvas.height!==outH){canvas.width=outW;canvas.height=outH;}
    const aspect=outW/outH;
    const sw=Math.min(width,height*aspect),sh=Math.min(height,width/aspect);
    // Keep space for the left editorial UI on desktop, centre the bottle on portrait screens.
    const sx=(width-sw)*(mode==='m'&&portrait?.50:(typeof position==='function'?position(n/(count-1)):position)),sy=(height-sh)*.45;
    g.drawImage(slot.sheet,tile%cols*width+sx,Math.floor(tile/cols)*height+sy,sw,sh,0,0,outW,outH);
    canvas.classList.add('physical-camera-ready');canvas.dataset.frame=String(n);lastMap=k;ready=n;
   }
   if(mode==='d'){read(page-1,false);read(page+1,false);}
   for(const x of sheets.keys())if(Math.abs(x-page)>2)sheets.delete(x);
  }
  function read(page,urgent=true){
   if(page<0||page>=Math.ceil(count/pack))return undefined;
   if(sheets.has(page))return sheets.get(page);
   const item={};sheets.set(page,item);
   const im=new Image(),token=life;
   im.decoding='async';im.fetchPriority=urgent?'high':'low';
   im.onload=()=>{if(closed||token!==life||sheets.get(page)!==item)return;item.sheet=im;if(page===Math.floor(at/pack))show(at);};
   im.onerror=()=>{if(closed||token!==life||sheets.get(page)!==item)return;if(page===Math.floor(at/pack)){canvas.classList.remove('physical-camera-ready');delete canvas.dataset.frame;canvas.dataset.cameraError='media';}attempts++;if(attempts<3){sheets.delete(page);setTimeout(()=>{if(!closed&&page===Math.floor(at/pack))show(at);},700);}};
   im.src=new URL(mode+'-'+page+'.webp',url).href;return item;
  }
  function resize(){
   const key=phone.matches||navigator.connection?.saveData?'m':'d';
   if(mode!==key){mode=key;[width,height]=mode==='m'?(portrait?[432,768]:[464,261]):[768,432];life++;sheets.clear();attempts=0;}
   lastMap='';show(at);
  }
  const watcher='ResizeObserver'in window?new ResizeObserver(resize):null;watcher?.observe(canvas);
  phone.addEventListener?.('change',resize);
  function paint(p,enabled=true){
   at=Math.round(clamp(p)*(count-1));
   allowed=enabled;
   if(!allowed){canvas.classList.remove('physical-camera-ready');delete canvas.dataset.frame;lastMap='';return;}
   if(mode==='')resize();
   if(visible){
    if(Math.abs(ready-at)>pack)canvas.classList.remove('physical-camera-ready');
    show(at);
   }
  }
  return {
   paint,
   visible(ok){visible=ok;if(ok&&allowed)show(at);},
   dispose(){closed=true;life++;sheets.clear();watcher?.disconnect();phone.removeEventListener?.('change',resize);canvas.classList.remove('physical-camera-ready');}
  };
 };
})(window);

