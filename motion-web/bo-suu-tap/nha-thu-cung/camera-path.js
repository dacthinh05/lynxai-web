/* Local, pre-rendered 3D camera frames. A bad sprite cannot freeze the view. */
(() => {
 'use strict';
 window.LynxCameraPath=(canvas,still,base)=>{
  if(!canvas||!still)return ()=>{};
  const g=canvas.getContext('2d',{alpha:false}),mq=matchMedia('(max-width:680px)');if(!g)return ()=>{};
  const files=new Map(),clamp=p=>Math.max(0,Math.min(1,p));
  let width=0,height=0,key='',last=-1,now=0,scene=0,live=false,pass=0,fallback=-1;
  const WIDTH={d:640,s:432},HEIGHT={d:360,s:243},N=61,Columns=3,ROWS=3,PACK=Columns*ROWS;
  function showStill(s){
   if(fallback!==s){still.src=base+'still-'+s+'.webp';fallback=s;}
  }
  function render(){
   if(!live)return;const tile=Math.floor(now/PACK), index=now%PACK;
   const x=take(tile,true);
   if(x?.img){
    if(last!==now||!canvas.classList.contains('ready')){
      g.drawImage(x.img,index%Columns*width,Math.floor(index/Columns)*height,width,height,0,0,width,height);
      last=now;canvas.dataset.frame=String(now);canvas.classList.add('ready');delete canvas.dataset.fallback;
    }
    if(key==='d'){take(tile+1,false);take(tile-1,false);}
   }else{
    if(last<0||x?.error||Math.abs(last-now)>PACK-2){
      showStill(scene);canvas.classList.remove('ready');delete canvas.dataset.frame;canvas.dataset.fallback=String(scene);
    }
   }
  }
  function take(n,priority){
   if(n<0||n>=Math.ceil(N/PACK))return null;
   let item=files.get(n),stamp=pass;
   if(item&&(!item.error||item.retries===2||performance.now()<item.next))return item;
   if(!item){item={retries:0};files.set(n,item);}item.retries++;item.error=false;
   const sheet=new Image();sheet.fetchPriority=priority?'high':'low';sheet.decoding='async';
   sheet.onload=()=>{if(pass!==stamp||files.get(n)!==item)return;item.img=sheet;
    if(n===Math.floor(now/PACK))render();
    for(const k of files.keys())if(Math.abs(k-Math.floor(now/PACK))>2)files.delete(k);
   };
   sheet.onerror=()=>{if(pass!==stamp||files.get(n)!==item)return;item.error=true;item.next=performance.now()+580;
    if(n===Math.floor(now/PACK))render();
    if(item.retries<2)setTimeout(()=>{if(pass===stamp&&live&&n===Math.floor(now/PACK))render();},610);
   };
   sheet.src=base+key+'-'+n+'.webp'+(item.retries>1?'?retry=1':'');return item;
  }
  function size(){
   const k=mq.matches||navigator.connection?.saveData?'s':'d';if(k===key)return;
   key=k;width=WIDTH[key];height=HEIGHT[key];canvas.width=width;canvas.height=height;pass++;last=-1;files.clear();canvas.classList.remove('ready');
  }
  function camera(p,s,allowed=true){
    now=Math.round(clamp(p)*(N-1));scene=s;live=allowed;
    if(!allowed){showStill(s);canvas.classList.remove('ready');delete canvas.dataset.frame;return;}
    size();render();
  }
  mq.addEventListener?.('change',()=>{if(live){size();render();}});
  addEventListener('pageshow',()=>{if(live)render();});
  return camera;
 };
})();
