'use strict';
function openLuaCamera(model,view){
 if(model.id!=='lua')return()=>{};
 const G=InspectStage,{box,wheel,material:m,orbit,lerp,smooth}=G;
 const clay=m([163,118,111],.02),rock=m([204,159,148],.12),paper=m([245,205,176]),iron=m([64,46,55],.23);
 const brown=m([153,81,50],.89),gold=m([204,133,68],.8),aqua=m([104,163,156],.69),ivory=m([228,191,172],.31), cream=m([248,211,190],.65);
 const mesh=[], labels=[], shades=[];
 box(mesh,[0,-.34,.30],[8.2,.61,6.5],{...clay,layer:-4},.12);box(mesh,[.05,-.03,.32],[7.15,.14,5.5],{...rock,layer:-3},.12);
 box(mesh,[1.64,.21,1.24],[1.85,.41,1.55],{...ivory,layer:-2},.26);
 box(mesh,[-.29,.07,-.89],[3.77,.16,1.04],{...paper,layer:-2},.15);
 function label(x,y,z,w,h,name,sub,light){
  labels.push({p:[[x-w/2,y+h/2,z],[x+w/2,y+h/2,z],[x-w/2,y-h/2,z]],bias:.023,draw(c,W,H){
   c.fillStyle=light?'#eed8c3':'#4d282e';c.fillRect(0,0,W,H);
   c.strokeStyle=light?'#987067':'#d49b72';c.lineWidth=1.8;c.strokeRect(10,10,W-20,H-20);
   c.textAlign='center';c.fillStyle=light?'#432b31':'#f9d5af';c.font='600 18px system-ui';c.fillText('L  Ụ  A   ·   STUDIO',W/2,39);
   c.font='500 64px Georgia';c.fillText(name,W/2,119);c.font='650 19px system-ui';c.fillText(sub,W/2,156)
  }});
 }
 function bottle(x,z,type){
  const isOil=type==='tra',mat=isOil?brown:aqua,r=isOil?.49:.55,H=isOil?2.04:1.80,p=[x,.05,z];
  wheel(mesh,p,[[0,0],[r*.72,0],[r*.96,.045],[r,.14],[r,H*.78],[r*.96,H*.83],[r*.79,H*.88],[r*.46,H*.91],[r*.38,H],[0,H]],mat,36);
  wheel(mesh,[x,H+.02,z],[[0,0],[r*.39,0],[r*.39,.32],[r*.30,.40],[0,.4]],isOil?gold:iron,27);
  if(!isOil){
   wheel(mesh,[x,H+.37,z],[[0,0],[.079,0],[.079,.19],[0,.19]],iron,17);
   box(mesh,[x+.18,H+.55,z],[.51,.106,.205],iron,-.03);
  }
  label(x,H*.49,z-r-.009,r*1.23,H*.46,isOil?'Trà':'Mây',isOil?'DẦU / 80 ML':'GEL / 120 ML',!isOil);
  shades.push({x:x+.22,y:.052,z:z+.14,rx:r*1.61,rz:r*1.31,c:'#51324744',bias:.75})
 }
 bottle(-1.42,.67,'may');bottle(-.07,1.35,'tra');
 wheel(mesh,[1.66,.425,1.23],[[0,0],[.65,0],[.77,.07],[.79,.18],[.79,.53],[.75,.57],[0,.57]],ivory,37);
 wheel(mesh,[1.66,.987,1.23],[[0,0],[.78,0],[.804,.039],[.80,.13],[.735,.153],[0,.153]],cream,37);
 label(1.66,.742,.419,1.12,.35,'Bông','KEM DƯỠNG · 45 G',true);
 // Glass droplet and perfume-studio sample plate, each independently modelled.
 wheel(mesh,[.81,.123,-.79],[[0,0],[.16,.02],[.175,.093],[.132,.179],[.062,.293],[.034,.351],[0,.398]],m([218,157,101],.91),24);
 wheel(mesh,[.81,.114,-.79],[[0,0],[.49,0],[.51,.021],[.44,.056],[0,.056]],m([169,116,113],.45),28);
 box(mesh,[1.48,.13,-.51],[.06,.035,.87],gold,.69);
 const old=view.querySelector('.presentation'),shell=()=>old?.querySelector('.stage')||old;
 const title=()=>old?.querySelector('[data-key="ritual"]')?.textContent?.trim()||'Làm sạch';
 const read=()=>({night:/Đêm/.test(old?.querySelector('[data-key="skin"]')?.textContent||''),step:title()});
 const scene=(t,state)=>{
  const k=smooth(t),night=state.night ? .88 : .03+k*.83,at=[-.03+.51*k,1.17-.12*k,.16+.37*k],rad=6.5-1.57*k,a=-.51+1.17*k;
  return {eye:orbit(at,rad,a,2.15+1.19*k),at,f:813,bg:[lerp([209,159,144],[108,81,137],night),lerp([167,117,117],[79,53,95],night),lerp([123,77,83],[43,31,66],night)],light:lerp([-4,8,-4],[5,8,-1.5],night),tint:lerp([15,8,3],[9,3,17],night),mesh,labels,shades,caption:night>.55?'LỤA  /  ÁNH ĐÈN MUỘN':'LỤA  /  ÁNH CỬA SỔ'}
 };
 return G.attach({id:'lua',theme:'beauty3',view,kicker:'LỤA / BÀN CHĂM SÓC DA',heading:'Qua kệ của Lụa.',intro:'Cuộn hoặc chọn ba góc để xem vòi chai, giọt dầu và hũ kem. Các món trên kệ là mô hình minh họa.',alt:'Mô hình ba chiều chai gel Mây, chai dầu Trà, hũ kem Bông và một giọt dầu trên đĩa thử',scene,read,note:s=>(s.night?'Buổi tối':'Buổi sáng')+' · '+s.step,
  shots:[['Buổi sớm','Ánh sáng qua cửa sổ','Nhìn thấy vòi nhấn của Mây và thân thủy tinh của Trà.'],['Gần mặt kệ','Từ chai xuống giọt dầu','Máy quay vòng ngang qua khay thử. Hũ kem dịch trước chai vì đứng ở độ sâu khác.'],['Ánh tối','Đèn tím cuối ngày','Cùng ba món trên kệ khi ánh sáng đổi hướng.']],
  actions:[['Bước chăm sóc tiếp',()=>shell()?.querySelector('[data-act="ritual"]')?.click()]]});
}
(window.LynxSceneModules||(window.LynxSceneModules={})).lua=(frame,model,view)=>openLuaCamera(model,view);
