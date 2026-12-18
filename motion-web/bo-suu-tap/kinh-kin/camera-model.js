/* Original Mạch 02 geometry. One scene unit = 100 mm. */
(function(root){
const C=typeof require==='function'?require('./camera-core.js'):root.ProductCamera;
const {Mesh,round,material:mat,lerp,vlerp,clamp,smooth}=C;
const dims={S:{width:131,eye:49,bridge:18,arm:140},M:{width:138,eye:52,bridge:19,arm:145}};
const tones={man:'772637',reu:'68714e',than:'282a33'};
const tints={trong:['d0c9b2',.20],ghi:['485365',.56],mat:['b97028',.49]};
function mesh(size='M'){
 const d=dims[size],w=d.width/100,eye=d.eye/100,b=d.bridge/100,arm=d.arm/100,m=new Mesh();
 const frame=m.group('frame'), trim=m.group('trim'), steel=m.group('steel'), dark=m.group('dark'), glass=m.group('glass');
 const o=(eye+b)/2,ry=.176,wall=.025,base=-.031,front=.045;
 function pp(x,y,z){return [x,y,z-(x/.72)**2*.025];}
 for(const k of [-1,1]){
  const center=k*o,h=(size==='M'?.339:.321),inner=round(center,-.010,eye,h,.075,18),outer=round(center,-.010,eye+wall*2,h+wall*2,.091,18);
  m.ring(frame,inner,outer,front,base,.013);
  const cc=[center,-.010,.012];const v=round(center,-.010,eye-.004,h-.004,.074,18);
  for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length];m.tri(glass,cc,[a[0],a[1],.016],[b[0],b[1],.016],[0,.04,1],[0,.04,1],[0,.04,1]);}
  const outerX=k*(o+eye/2+wall),wing=k*(w/2-.025);
  m.tubePath(frame,[pp(outerX-.006*k,.096,.011),pp(outerX+.027*k,.109,.003),pp(wing,.103,-.027)],[.029,.033,.024],12);
  // Concentric barrel, end caps and pin on the same original hinge axes.
  m.tube(dark,[wing,.064,-.054],[wing,.129,-.054],.021,.021,22);
  m.tube(trim,[wing,.063,-.054],[wing,.075,-.054],.022,.022,22);
  m.tube(trim,[wing,.114,-.054],[wing,.127,-.054],.022,.022,22);
  m.tube(steel,[wing,.062,-.054],[wing,.131,-.054],.009,.009,20);
  m.tube(trim,[wing-.009*k,.102,.003],[wing+.016*k,.102,.003],.007,.007,12);
  const xg=w/2-.032,z0=-.068;
  m.tubePath(frame,[
   [k*xg,.099,z0],[k*(xg+.007),.103,z0-.11],[k*(xg+.009),.104,z0-.39],[k*(xg-.005),.087,z0-.73],[k*(xg-.023),.062,z0-arm*.73],
   [k*(xg-.039),.027,z0-arm*.84],[k*(xg-.065),-.052,z0-arm*.94],[k*(xg-.074),-.107,z0-arm]
  ],[.024,.024,.020,.017,.016,.017,.020,.018],12);
  m.tube(trim,[k*(xg+.022),.107,z0-.09],[k*(xg+.024),.105,z0-.13],.009,.007,10);
  m.tube(trim,[k*(xg+.026),.102,z0-.158],[k*(xg+.028),.101,z0-.19],.006,.006,9);
 }
 const bend=[];
 for(let i=0;i<=12;i++){const x=-b*.58+b*1.16*i/12;const y=.073+.056*(1-(x/(b*.58))**2);bend.push([x,y,.005+.016*Math.sin(Math.PI*i/12)]);}
 m.tubePath(frame,bend,bend.map((_,i)=>.022+(.009*Math.abs(i-6)/6)),12);
 return m;
}
function mats(frame='man',lens='trong'){
 const [l,a]=tints[lens]||tints.trong;
 return {frame:mat(tones[frame]||tones.man,.77,1,.12),trim:mat('b58e65',.85,1,.66),steel:mat('d7c9b4',.90,1,.73),dark:mat('49333a',.40,1,.28),glass:mat(l,.88,a,.07)};
}
const lab=angle=>({at:[0,-.005,-.49],az:angle*Math.PI/180,el:.34,dist:2.56,fov:.62});
function story(t){
 const ps=[
  {at:[0,.025,-.46],az:-.70,el:.32,dist:2.44,fov:.60},
  {at:[-.02,.014,-.50],az:.035,el:.30,dist:2.20,fov:.61},
  {at:[.653,.102,-.075],az:.87,el:.28,dist:.73,fov:.57}
 ];
 const q=clamp(t)*2,k=Math.min(1,Math.floor(q)),p=smooth(q-k),a=ps[k],b=ps[k+1];return {at:vlerp(a.at,b.at,p),az:lerp(a.az,b.az,p),el:lerp(a.el,b.el,p),dist:lerp(a.dist,b.dist,p),fov:lerp(a.fov,b.fov,p)};
}
const def={mesh,mats,lab,story,floor:-.221,background:'c9b29d',halo:[1.05,1.6]};
if(typeof module!=='undefined'&&module.exports)module.exports=def;else root.ProductModel=def;
})(globalThis);

