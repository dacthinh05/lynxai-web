'use strict';
/* Cảnh cuộn bằng hình thật, dùng chung cho Tách và Bếp Vui.
   shots: ảnh chụp {photo,n,from,to} lia chậm từ khung from tới to ([cx,cy,tỉ lệ khung]),
   hoặc đoạn phim {sheet,n} xếp 9 khung một tấm. Hai cảnh liền nhau cắt thẳng, để dừng cuộn ở đâu cũng là một hình trọn vẹn. */
window.LynxFootage=(canvas,base,shots,redraw)=>{
 const ctx=canvas.getContext('2d',{alpha:false}),small=matchMedia('(max-width:750px)').matches,suffix=small?'-sm.webp':'.webp',COL=3,PER=9;
 const W=canvas.width=small?640:1200,H=canvas.height=small?360:675,images=new Map();
 let total=0;for(const s of shots){s.start=total;total+=s.n;}
 const load=name=>{
  let im=images.get(name);
  if(!im){im=new Image();im.decoding='async';im.onload=redraw;im.onerror=()=>{im.onload=im.onerror=null;};im.src=base+name+suffix;images.set(name,im);}
  return im.complete&&im.naturalWidth?im:null;
 };
 const name=(s,k)=>s.photo||s.sheet+'-'+Math.floor(k/PER);
 function paint(s,k){
  const im=load(name(s,k));if(!im)return false;
  if(s.photo){
   const t=s.n>1?k/(s.n-1):0,e=t*t*(3-2*t),[x,y,z]=s.from.map((v,i)=>v+(s.to[i]-v)*e),w=im.naturalWidth*z,h=im.naturalHeight*z;
   ctx.drawImage(im,Math.min(Math.max(0,x*im.naturalWidth-w/2),im.naturalWidth-w),Math.min(Math.max(0,y*im.naturalHeight-h/2),im.naturalHeight-h),w,h,0,0,W,H);
  }else{
   const c=k%PER,w=im.naturalWidth/COL,h=w*9/16;ctx.drawImage(im,(c%COL)*w,Math.floor(c/COL)*h,w,h,0,0,W,H);
  }
  return true;
 }
 return{
  count:total,
  draw(n){
   if(!ctx)return false;
   const i=Math.max(0,shots.findLastIndex(s=>n>=s.start)),s=shots[i],k=Math.min(s.n-1,n-s.start);
   if(s.sheet&&k+PER<s.n)load(name(s,k+PER));
   if(shots[i+1]&&k>s.n/3)load(name(shots[i+1],0));
   return paint(s,k);
  },
  stop(){for(const im of images.values())im.onload=im.onerror=null;images.clear();}
 };
};
