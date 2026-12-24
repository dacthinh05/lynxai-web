(()=>{'use strict';
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,t)=>a.map(x=>x*t),dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,t)=>a+(b-a)*t,fromTo=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t)),clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),rnd=(i)=>((Math.sin(i*127.1+311.7)*43758.5453)%1+1)%1;
function camera(g,w,h,eye,look,focal){
 const f=norm(sub(look,eye)),r=norm(cross(f,[0,1,0])),u=cross(r,f), F=Math.min(w,h*1.48)*focal, near=.23; let cmds=[];
 function loc(p){const d=sub(p,eye);return [dot(d,r),dot(d,u),dot(d,f)]}
 function proj([x,y,z]){return [w*.5+x*F/z,h*.47-y*F/z,z]}
 function graph(points){
  const a=points.map(loc),b=[];for(let i=0;i<a.length;i++){const A=a[i],B=a[(i+1)%a.length]; if(A[2]>=near)b.push(A);if((A[2]<near)!==(B[2]<near))b.push(fromTo(A,B,(near-A[2])/(B[2]-A[2])));}
  if(b.length<3)return null;const avg=b.reduce((s,p)=>s+p[2],0)/b.length;return{p:b.map(proj),avg};
 }
 function path(p){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();}
 function poly(points,fill,edge,bias=0){const a=graph(points);if(!a)return;cmds.push([a.avg+bias,()=>{path(a.p);g.fillStyle=fill;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=.7;g.stroke();}}]);}
 function line(a,b,c,width=.01,bias=-.01,glow=0){let A=loc(a),B=loc(b);if(A[2]<near&&B[2]<near)return;if(A[2]<near)A=fromTo(A,B,(near-A[2])/(B[2]-A[2]));if(B[2]<near)B=fromTo(B,A,(near-B[2])/(A[2]-B[2]));const q=proj(A),s=proj(B),d=(A[2]+B[2])/2;cmds.push([d+bias,()=>{g.beginPath();g.moveTo(q[0],q[1]);g.lineTo(s[0],s[1]);g.strokeStyle=c;const sw=Math.min(42,Math.max(.5,width*F/d));g.lineCap='round';if(glow&&sw<6){g.globalAlpha=.11;g.lineWidth=sw+Math.min(glow,7);g.stroke();g.globalAlpha=.27;g.lineWidth=sw+Math.min(glow,4);g.stroke();g.globalAlpha=1;}g.lineWidth=sw;g.stroke();}]);}
 function dot3(p,radius,c,glow=''){const v=loc(p);if(v[2]<near)return;const q=proj(v),s=radius*F/v[2];cmds.push([v[2],()=>{g.beginPath();g.arc(q[0],q[1],s,0,6.284);if(glow){const light=g.createRadialGradient(q[0],q[1],0,q[0],q[1],s);light.addColorStop(0,c);light.addColorStop(1,glow);g.fillStyle=light;}else g.fillStyle=c;g.fill()}]);}
 function ellipse(center,a,b,fill,num=28,bias=0){poly(Array.from({length:num},(_,i)=>add(center,add(mul(a,Math.cos(i*2*Math.PI/num)),mul(b,Math.sin(i*2*Math.PI/num))))),fill,null,bias);}
 function box(x,y,z,a,b,c,colors){const d=[[x,y,z],[x+a,y,z],[x+a,y+b,z],[x,y+b,z],[x,y,z+c],[x+a,y,z+c],[x+a,y+b,z+c],[x,y+b,z+c]];[[0,1,2,3],[4,7,6,5],[0,3,7,4],[1,5,6,2],[3,2,6,7]].forEach((face,i)=>poly(face.map(j=>d[j]),colors[i%colors.length]));}
 function tex(image,center,a,b,bias=0){if(!image?.naturalWidth)return;const points=[add(center,sub(b,a)),add(center,add(a,b)),sub(center,add(a,b)),add(center,sub(a,b))].map(loc);if(points.some(p=>p[2]<near))return;const [p,q,s,t]=points.map(proj),iw=image.naturalWidth,ih=image.naturalHeight;cmds.push([points.reduce((n,p)=>n+p[2],0)/4+bias,()=>{drawTex(g,image,[p,q,s],[[0,0],[iw,0],[0,ih]]);drawTex(g,image,[q,t,s],[[iw,0],[iw,ih],[0,ih]]);}]);}
 function draw(){cmds.sort((a,b)=>b[0]-a[0]).forEach(c=>c[1]());cmds=[];}
 return {poly,line,dot3,box,ellipse,tex,draw};
}
function drawTex(g,img,out,src){
 const [[u,v],[x,y],[z,t]]=src,[[U,V],[X,Y],[Z,T]]=out, determinant=(x-u)*(t-v)-(z-u)*(y-v);
 const a=((X-U)*(t-v)-(Z-U)*(y-v))/determinant,c=((Z-U)*(x-u)-(X-U)*(z-u))/determinant,
 b=((Y-V)*(t-v)-(T-V)*(y-v))/determinant,d=((T-V)*(x-u)-(Y-V)*(z-u))/determinant;
 g.save();g.beginPath();out.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();
 g.transform(a,b,c,d,U-a*u-c*v,V-b*u-d*v);g.drawImage(img,0,0);g.restore();
}
function fit(canvas){
 const g=canvas.getContext('2d',{alpha:false});if(!g)return null;let info=[0,0,0];
 return function(draw){const {clientWidth:w,clientHeight:h}=canvas;if(w<12||h<12)return false;
  const dpi=Math.min(devicePixelRatio||1,Math.sqrt(750000/(w*h)),w<460?1.15:1.4);
  if(info[0]!==w||info[1]!==h||info[2]!==dpi){canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi);info=[w,h,dpi];}
  g.setTransform(dpi,0,0,dpi,0,0);draw(g,w,h);return true;
 };
}
function backdrop(g,w,h,colors,center=[.52,.32]){const bg=g.createRadialGradient(w*center[0],h*center[1],0,w*center[0],h*center[1],Math.hypot(w,h)*.80);bg.addColorStop(0,colors[0]);bg.addColorStop(.55,colors[1]);bg.addColorStop(1,colors[2]);g.fillStyle=bg;g.fillRect(0,0,w,h);}
const flowerColors=[['#ec6385','#f48f98','#f5c45a','#f7dcc1','#db5182'],['#dc7496','#f29fb1','#eeacbf','#f8cdd2','#e38297'],['#ae6374','#c27483','#cf8091','#e6a9a5','#f1bab6']];
const branch=[[.04,.34,.15,.32],[-.60,.68,-.06,.30],[.52,.80,-.18,.29],[-.24,1.12,-.24,.30],[.48,1.38,.06,.33],[-.58,1.48,-.33,.26],[-.03,1.67,.18,.33],[.49,1.88,-.18,.25],[-.37,1.98,-.30,.24],[.07,2.26,-.12,.26],[-.78,.99,-.28,.18],[.79,1.14,-.20,.21]];
function leaf(c,k,base,tip,width,color){
 const vec=norm(sub(tip,base)), side=norm(cross(vec,[.14,.2,1])),mid=fromTo(base,tip,.55), left=add(mid,mul(side,width)),right=add(mid,mul(side,-width)),fold=add(mid,[0,.02,.022]);const l=Array.from({length:9},(_,i)=>{const f=i/8;return add(fromTo(base,tip,f),mul(side,width*Math.sin(f*Math.PI)**1.15*(.91+.08*Math.sin(f*26))));}), rr=Array.from({length:9},(_,i)=>{const f=i/8;return add(fromTo(base,tip,f),mul(side,-width*Math.sin(f*Math.PI)**1.26));});
 c.poly([...l,fold],color);c.poly([base,fold,...rr.reverse()],k);
 c.line(base,tip,'#85936a88',.006,-.008);
 for(let i=1;i<=4;i++){const f=i*.179, v=fromTo(base,tip,f),r=rr[8-Math.min(8,Math.round((f+.17)*8))];c.line(v,r,'#8fa17844',.004,-.010);}
}
function flower(g,w,h,p,t,opt,envelope,textures){
 const rose=opt===2, tulip=opt===1;backdrop(g,w,h,rose?['#ead6d0','#dba8aa','#a96e70']:tulip?['#e9d4cf','#d4a8b0','#8f6679']:['#f5cec5','#dca7ac','#a26971'],[.52,.22]);
 const sw=Math.sin(p*3.14159/2), eye=[mix(-2.18,2.15,smooth(p)),1.63+.96*sw,mix(5.70,4.34,p)],look=[mix(-.10,.32,p),mix(1.19,.72,clamp((p-.65)*2.86)),0];
 const c=camera(g,w,h,eye,look,w/h>1.35?1.22:1.16), table=-.10;
 c.poly([[-14,table,5],[14,table,5],[14,table,-11],[-14,table,-11]],'#b38180');
 for(let i=0;i<10;i++){let z=4-i*.75;const k=['#cc9d98','#cea09a','#ce9e99','#cb9e99','#ce9e9a'][i%5];c.poly([[-10,table+.002,z],[10,table+.002,z],[10,table+.002,z-.749],[-10,table+.002,z-.749]],k);
  c.line([-10,table+.003,z],[10,table+.003,z],'#a776796a',.008,.1);
 }
 for(let i=0;i<20;i++){const z=3.6-i*.34;c.line([-4,table+.008,z],[4,table+.008,z+.21],'#e4ada933',.007,-.3);}
 for(let i=14;i>0;i--)c.ellipse([-.1,table+.013+(14-i)*.0003,.17],[.50+i*.045,0,0],[0,0,.30+i*.035],'#57323a09',28,-1.9-(14-i)*.006);
 const wrapA=tulip?'#d2c4bf':'#ead1bc', wrapB=tulip?'#a599a4':'#b68a83', wrapC=rose?'#f3d6c7':'#ca9b8b';
 let cylinder=tulip?18:9;
 for(let i=0;i<cylinder;i++){
  const a=i*Math.PI*2/cylinder,b=(i+1)*Math.PI*2/cylinder;
  const foot=.29, top=tulip?.45:.59;
  const Y=(i)=>tulip?.63:.63+.15*Math.cos(i*2.17)+.08*Math.sin(t+i);
  c.poly([[Math.cos(a)*foot,table+.025,Math.sin(a)*foot],[Math.cos(b)*foot,table+.025,Math.sin(b)*foot],[Math.cos(b)*top,Y(i+1),Math.sin(b)*top],[Math.cos(a)*top,Y(i),Math.sin(a)*top]],i%3===0?wrapB:i%4===0?wrapC:wrapA,'#996d6a76');
  if(tulip)c.line([Math.cos(a)*foot,table+.032,Math.sin(a)*foot],[Math.cos(a)*top,Y(i)*.99,Math.sin(a)*top],'#fff3e18a',.013,-.025);
 }
 c.ellipse([0,.21,.003],[.33,0,0],[0,0,.33],'#965a64',32,-.028);
 for(let i=0;i<branch.length;i++){
  if(tulip&&i>8||rose&&i>9)continue;
  const [x,y,z,size]=branch[i], sway=.035*Math.sin(t*.82+i*.64), q=[x+sway,y+.11+(tulip?i*.027:0),z], r=[x*.38,y*.56,z*.66];
  c.line([x*.06,.16,z*.1],r,i%2?'#456041':'#64734c',.035);
  c.line(r,q,'#476540',.033);
  const f=rnd(i+31), side=i%2?1:-1;
  leaf(c,'#58674b',fromTo(r,q,.29),[r[0]+side*(.39+.15*f),r[1]+.07+.19*f,q[2]+.21],.13+.05*f,'#7d8360');
  leaf(c,'#354e3d',fromTo(r,q,.62),[r[0]-side*.46,r[1]+.42,q[2]-.13],.109,'#69785b');
  const a=[size*(tulip?.63:1.20),size*(i%2?.12:-.09),size*(i%2?.20:-.19)],b=[-size*.09,size*(tulip?1.08:1.12),size*(.30-i%3*.18)];
  const picture=textures[opt*5+i%5];
  if(picture?.naturalWidth){c.tex(picture,q,a,b,-.025+i*.001);}
  else{const shades=flowerColors[opt];for(let j=0;j<8;j++){const f=j*Math.PI/4;const v=add(q,add(mul(a,Math.cos(f)*.51),mul(b,Math.sin(f)*.51)));c.ellipse(v,mul(a,.48),mul(b,.52),shades[(i*3+j)%5],12,-.03-j*.002);}c.ellipse(add(q,[0,0,.025]),mul(a,.22),mul(b,.22),shades[(i+2)%5],12,-.075);}
 }
 // Foreground gift ribbon and loose foliage cross the optical path independently.
 for(const a of [[-1.59,.12,.75,-2.15,.54,1.42],[1.7,.04,1.36,2.17,.34,1.64],[-1.47,.03,1.42,-1.27,.44,1.64]]){
  const [x,y,z,A,B,C]=a;leaf(c,'#43583e',[x,y,z],[A,B+Math.sin(t*.57)*.09,C],.22,'#6b7755');
 }
 for(let i=0;i<35;i++){
  const f=i/35,l=(i+1)/35, ribbon=k=>[-2.35+k*4.4,.015+.11*Math.sin(k*13)**2,1.41+.17*Math.sin(k*10)+.24*k], a=ribbon(f),b=ribbon(l);
  c.poly([add(a,[0,.006,-.042]),add(b,[0,.006,-.042]),add(b,[0,.007,.042]),add(a,[0,.007,.042])],i%3?'#843f64':'#915375');
 }
 // Hinged card: front cover rotates upwards around the physical back edge.
 const card=[.95,.042,.68],a=[.70,0,-.16],b=[.20,0,.70], corner=sub(sub(card,mul(a,.5)),mul(b,.5)); const x=add(corner,a);
 c.poly([corner,x,add(x,b),add(corner,b)],'#eed9c4','#9f6674',-.005);
 for(let i=1;i<=3;i++){const base=add(corner,add(mul(a,.19),mul(b,.19+i*.132)));c.line(base,add(base,mul(a,.59)),'#c48e93',.015,-.026);}
 const angle=envelope*2.39, rotate=[b[0]*Math.cos(angle),Math.hypot(b[0],b[2])*Math.sin(angle),b[2]*Math.cos(angle)];
 c.poly([add(corner,[0,.016,0]),add(x,[0,.016,0]),add(x,rotate),add(corner,rotate)],angle>1.57?'#f6e6d4':'#cf9e9e','#9d6479',-.041);
 for(let i=0;i<6;i++){const a0=add(corner,add(mul(a,.15+i*.145),mul(rotate,.75)));c.dot3(add(a0,[0,.023,0]),.014,'#fff1d1');}
 c.draw();
}
function rail(c,x,z0,z1,color){
 const m=Math.round(Math.abs(z1-z0)/.65); for(let j=0;j<=m;j++){const z=mix(z0,z1,j/m);c.box(x-.022,.008,z-.03,.044,.79,.065,['#302330','#1c141e','#3e2e44','#271e29','#df8195']);c.line([x,.65,z],[x,.79,z],color,.039,-.025);}
 for(const y of [.43,.78]){
  c.line([x,y,z0],[x,y,z1],'#493443',.073,-.016);
  for(let j=0;j<8;j++)c.line([x,y+.03,mix(z0,z1,j/8)],[x,y+.03,mix(z0,z1,(j+.92)/8)],color,.017,-.029);
 }
}
function after(g,w,h,p,t,set,art){
 const hot=['#e884ac','#b28afa','#ff77b0'][set], bright=['#f8adc5','#d0afff','#ffd3e4'][set], haze=['#5e274c','#4d3269','#691d4e'][set];
 backdrop(g,w,h,[haze,'#140c1f','#06050b'],[.56,.43]);
 const x=p<.54?mix(-.85,.45,smooth(p/.54)):mix(.45,1.48,smooth((p-.54)/.46)),
       eye=[x,mix(1.36,1.86,p),mix(8.6,2.54,p)],to=[mix(-.40,.08,p),1.41+.95*p,-2.55];
 const c=camera(g,w,h,eye,to,w/h>1.35?1.11:1.08);
 c.poly([[-15,0,11],[15,0,11],[15,0,-14],[-15,0,-14]],'#17121e');
 c.poly([[-5.7,0,11],[-5.7,0,-12],[-5.7,5.5,-12],[-5.7,5.5,11]],'#1d1320');
 c.poly([[5.7,0,11],[5.7,5.5,11],[5.7,5.5,-12],[5.7,0,-12]],'#211323');
 c.poly([[-5.7,0,-11.3],[5.7,0,-11.3],[5.7,5.5,-11.3],[-5.7,5.5,-11.3]],'#160d1b');
 // Original venue photograph becomes an opaque rear projection across the back wall.
 c.tex(art,[0,2.2,-10.81],[5.65,0,0],[0,2.23,0],.05);
 c.poly([[-5.65,-.1,-10.75],[5.65,-.1,-10.75],[5.65,4.5,-10.75],[-5.65,4.5,-10.75]],['#12091cde','#130a24d9','#150a23cb'][set]);
 for(let j=0;j<20;j++){const z=7.8-j*.90; c.line([-5.7,.004,z],[5.7,.004,z],'#402a42',.010,-.20);
  if(j%2===0)c.line([-.57,.008,z],[.57,.008,z],hot,.026,-.65);}
 for(let j=-5;j<=5;j++)c.line([j,.006,8],[j,.006,-10],'#342639',.013,-.10);
 c.box(-3.8,.01,-7.18,7.6,.39,2.8,['#442340','#34263b','#592d54','#562844','#271d32']);
 c.box(-1.15,.395,-6.23,2.3,.89,.52,['#382438','#282633','#443045','#443424','#776880']);
 c.line([-1.11,.42,-5.70],[1.11,.42,-5.70],hot,.055,-.040,7);
 for(const x of [-2.8,2.8]){c.box(x-.32,.385,-6.15,.64,1.52,.53,['#2d2433','#160f1c','#27172d','#322239','#5d435f']);for(const y of [.86,1.38])c.ellipse([x,y,-5.58],[.22,0,0],[0,.22,0],'#100d18',16,-.03);}
 const limbs=set===0?11:24;
 for(let i=0;i<limbs;i++){
  const x=-4.5+9*rnd(i*17+6),z=-4.14+1.85*rnd(i*13+1.5),step=.28+1.03*rnd(i+72),body=.14+rnd(i*8)*.105, y=.82+step*.24+.054*Math.cos(t*(.81+.2*rnd(i))+i), sway=.085*Math.sin(t*.81+i*.9), col=i%3?'#29192d':'#392237';
  if(Math.abs(x)<.95&&z>-3.4)continue;
  c.poly([[x-body,.13,z],[x+body,.13,z],[x+sway+body*.85,y-.04,z],[x+sway-body*.8,y-.09,z]],col,'#a55a9354');
  c.ellipse([x+sway,y+.10,z],[body*.69,0,0],[0,.13,0],col,14,-.013);
  if(set>0&&i%6===0)c.line([x+sway,y-.14,z],[x+sway+body*.9,y+.38+.09*Math.sin(t+i),z+.03],col,.075,-.019);
 }
 for(const v of [-1,1]) rail(c,1.18*v,5.2,-2.18,hot);
 // Heavy iron doors rotate around the jambs as the camera clears the threshold.
 const open=smooth((p+.06)/.59);
 for(const side of [-1,1]){
  const px=2.68*side,z=4.35, end=[px-side*2.1*Math.cos(open*1.43),.01,z-2.1*Math.sin(open*1.43)],base=[px,.01,z];
  c.box(px-.087,0,z-.08,.174,3.62,.16,['#42293a','#24182a','#402b42','#513447','#654257']);
  const ext=[0,3.55,0];
  c.poly([base,end,add(end,ext),add(base,ext)],'#221524','#724958');
  for(let i=1;i<12;i++){const v=fromTo(base,end,i/12);c.line(v,add(v,ext),i%3?'#453040':'#654254',i%3?.018:.038,-.025);}
  c.line(end,add(end,ext),hot,.041,-.034,5);
  c.line(add(base,[0,.63,0]),add(end,[0,.63,0]),'#7e536a',.05,-.02);
 }
 // Suspended physical ring truss, split into emissive tubes, with separate geometry for lights.
 const seg=52;
 for(let i=0;i<seg;i++){
  const a=i*2*Math.PI/seg,b=(i+1)*2*Math.PI/seg, point=(v,y)=>[Math.cos(v)*2.94,3.4+y+.29*Math.cos(v),-5.32+Math.sin(v)*2.0],light=set===0&&i%3!==0?'#76334e':hot;
  c.line(point(a,.00),point(b,.00),'#704861',.082,-.013);
  c.line(point(a,-.085),point(mix(a,b,.91),-.085),light,.049,-.028,set===0?1:8);
  c.line(point(a,-.102),point(mix(a,b,.83),-.102),set===0?light:bright,.014,-.033,set===0?0:5);
  if(i%8===0)c.line(point(a,.013),add(point(a,.013),[0,2.3,0]),'#554454',.017,-.022);
 }
 for(let i=0;i<(set===0?4:7);i++){
  const alpha=i*6.283/7,start=[Math.cos(alpha)*2.9,3.22+.30*Math.cos(alpha),-5.32+Math.sin(alpha)*1.98], f=.6*Math.sin(t*.55+i*1.18), dest=[start[0]+f+(set===1?1.25:-.30),set===1?.34:.16,-4.15+2.95*Math.sin(alpha+.39*Math.sin(t*.66))];
  const hazeColor=set===1?'#ad72ff23':set===2?'#ff72b027':'#c67ca617';c.dot3(start,.12,bright,hot+'00');
  c.poly([start,add(dest,[-.24,0,.12]),add(dest,[.4,0,-.12])],hazeColor,null,-.05);
  c.line(start,dest,hazeColor,.020,-.04,7);
  c.ellipse(dest,[.38,0,0],[0,0,.22],hazeColor,16,-1.32);
 }
 for(let i=0;i<36;i++){
  const x=rnd(i*15)*9-4.5,z=-9+rnd(i*8+3)*7.1,y=.18+3.8*rnd(i*6+.9)+.12*Math.sin(t*.31+i);
  c.dot3([x,y,z],.01+.014*rnd(i+.22),(i%3?'#efabc366':'#a087ff66'));
 }
 c.draw();
 const v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,'#11071760');v.addColorStop(.25,'#130e2000');v.addColorStop(.72,'#130e2000');v.addColorStop(1,'#0b0710af');g.fillStyle=v;g.fillRect(0,0,w,h);
}
window.LynxArchiveDepth={fit,flower,after,clamp,smooth};
})();
