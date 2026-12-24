/* Original Lối R1 mesh. Scene units are meters. */
(function(root){
const C=typeof require==='function'?require('./camera-core.js'):root.ProductCamera;
const {Mesh,pi,sin,cos,lerp,vlerp,clamp,smooth,add,sub,mul,norm,cross}=C;
const sizes={S:[.440,1.053],M:[.470,1.085],L:[.510,1.115]};
// Khối bo: nối các mặt cắt kín, pháp tuyến lấy trung bình nên mặt cong mượt.
function loft(m,g,rings){
 const n=rings[0].length,at=(i,j)=>rings[i][(j+n)%n],nor=(i,j)=>{const a=sub(at(Math.min(i+1,rings.length-1),j),at(Math.max(i-1,0),j)),b=sub(at(i,j+1),at(i,j-1)),c=norm(cross(b,a));return c;};
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){const a=at(i,j),b=at(i,j+1),c=at(i+1,j+1),d=at(i+1,j),na=nor(i,j),nb=nor(i,j+1),nc=nor(i+1,j+1),nd=nor(i+1,j);m.tri(g,a,b,c,na,nb,nc);m.tri(g,a,c,d,na,nc,nd);}
 for(const [k,f] of [[0,-1],[rings.length-1,1]]){const ax=mul(norm(sub(rings[rings.length-1][0],rings[0][0])),f),mid=mul(rings[k].reduce((a,b)=>add(a,b),[0,0,0]),1/n);for(let j=0;j<n;j++){const a=at(k,j),b=at(k,j+1);f>0?m.tri(g,mid,a,b,ax,ax,ax):m.tri(g,mid,b,a,ax,ax,ax);}}
}
const oval=(c,u,v,ru,rv,e=2,n=36)=>Array.from({length:n},(_,i)=>{const t=2*pi*i/n,x=cos(t),y=sin(t),q=2/e;return add(c,add(mul(u,ru*Math.sign(x)*Math.abs(x)**q),mul(v,rv*Math.sign(y)*Math.abs(y)**q)));});
// Thân bo hai đầu dọc theo p→q, mặt cắt ru×rv.
function pod(m,g,p,q,u,v,ru,rv,e=4,cap=.014){
 const d=norm(sub(q,p)),l=Math.hypot(...sub(q,p)),rs=[];
 for(let i=0;i<=6;i++){const a=i/6*pi/2;rs.push(oval(add(p,mul(d,cap*(1-cos(a)))),u,v,ru-cap*(1-sin(a)),rv-cap*(1-sin(a)),e));}
 for(let i=6;i>=0;i--){const a=i/6*pi/2;rs.push(oval(add(p,mul(d,l-cap*(1-cos(a)))),u,v,ru-cap*(1-sin(a)),rv-cap*(1-sin(a)),e));}
 loft(m,g,rs);
}
function curve(ps,k=8){const o=[],q=[ps[0],...ps,ps[ps.length-1]];for(let i=1;i<q.length-2;i++)for(let j=0;j<k;j++){const t=j/k,[a,b,c,d]=q.slice(i-1,i+3);o.push(a.map((_,x)=>.5*(2*b[x]+(c[x]-a[x])*t+(2*a[x]-5*b[x]+4*c[x]-d[x])*t*t+(3*b[x]-a[x]-3*c[x]+d[x])*t*t*t)));}o.push(ps[ps.length-1]);return o;}
// Ống cong liền mạch, không gãy khúc ở chỗ nối.
function pipe(m,g,ps,rad,n=16,k=8){
 const c=curve(ps,k),rs=typeof rad==='number'?ps.map(()=>rad):rad;let u=null;
 loft(m,g,c.map((p,i)=>{const d=norm(sub(c[Math.min(i+1,c.length-1)],c[Math.max(i-1,0)]));u=norm(u?sub(u,mul(d,u[0]*d[0]+u[1]*d[1]+u[2]*d[2])):cross(d,Math.abs(d[1])>.9?[0,0,1]:[0,1,0]));const f=i/k,j=Math.min(rs.length-2,Math.floor(f)),r=lerp(rs[j],rs[j+1],f-j);return oval(p,cross(u,d),u,r,r,2,n);}));
}
function mesh(opt={size:'M',color:'ngoc',battery:'360'}){
 const [seatM,base]=sizes[opt.size]||sizes.M,w=.34925,rear=[-base/2,w,0],front=[base/2,w,0],bb=[-.034,.291,0],yS=add(bb,[-seatM*cos(70*pi/180),seatM*sin(70*pi/180),0]);
 const headlo=[.363+(.53*(base-1.085)),.65,0],headhi=add(headlo,[-.046,.142+(.6*(seatM-.47)),0]),m=new Mesh();
 const paint=m.group('paint'), ink=m.group('rubber'), metal=m.group('metal'), chrome=m.group('chrome'), edge=m.group('edge'), wire=m.group('wire'), gold=m.group('gold'), led=m.group('led'), red=m.group('red'), decal=m.group('decal');
 const pB=m.group('pack','battery'), pE=m.group('packEnd','battery'), pLed=m.group('led','battery'), hG=m.group('darkRotor','hub'), hR=m.group('metal','hub'), fG=m.group('metal','disc'),fP=m.group('darkRotor','disc');
 for(const [point,isFront] of [[rear,false],[front,true]]){
  m.torus(ink,point,w-.025,.025,.027,128,18);
  m.torus(ink,point,w-.0035,.0045,.013,128,8);
  m.torus(edge,point,w-.053,.010,.013,128,10);
  for(const zz of [-.016,.016]){
   m.torus(metal,add(point,[0,0,zz]),w-.053,.0030,.0034,128,8);
   for(let i=0;i<12;i++){const a=2*pi*i/12+(zz>.0?.11:0), q=a+.151*(i%2?1:-1);const qR=w-.054;
    m.tube(wire,add(point,[.018*cos(q),.018*sin(q),zz*2.0]),add(point,[qR*cos(a),qR*sin(a),zz*.5]),.0013,.0013,5,false);}
  }
  m.tube(edge,add(point,[0,0,-.053]),add(point,[0,0,.052]),isFront?.024:.050,isFront?.024:.048,20);
  m.tube(chrome,add(point,[0,0,-.073]),add(point,[0,0,.073]),.009,.009,12);
 }
 function rotor(g,edg,center,outer,inner){
  const pts=(r,i,z)=>add(center,[r*cos(i*pi/24),r*sin(i*pi/24),z]);
  for(let i=0;i<48;i++){const j=i+1;
   m.quad(g,pts(outer,i,0),pts(outer,j,0),pts(inner,j,0),pts(inner,i,0));
   if(i%4<2)m.quad(edg,pts(inner*.38,i,0),pts(inner*.38,j,0),pts(inner,j,0),pts(inner,i,0));
  }
  m.tube(edg,add(center,[0,0,-.006]),add(center,[0,0,.007]),.023,.023,16);
 }
 rotor(fG,fP,add(front,[0,0,.051]),.077,.060);
 m.tube(hG,add(rear,[0,0,.034]),add(rear,[0,0,.067]),.062,.062,32);m.tube(hR,add(rear,[0,0,.065]),add(rear,[0,0,.072]),.049,.047,24);
 m.tube(hG,add(rear,[0,0,.071]),add(rear,[0,0,.078]),.038,.037,18);
 for(let i=0;i<7;i++){const a=i*2*pi/7;const p=add(rear,[cos(a)*.040,sin(a)*.040,.072]);m.tube(hR,p,add(p,[0,0,.008]),.0038,.0038,8);}
 m.tube(paint,yS,bb,.021,.022,32);
 m.tube(paint,add(yS,[.002,-.032,0]),add(headhi,[0,-.034,0]),.021,.024,32);
 pod(m,paint,bb,add(headlo,mul(norm(sub(headlo,bb)),.012)),norm(cross([0,0,1],norm(sub(headlo,bb)))),[0,0,1],.043,.034,2.6,.012);
 m.tube(paint,headlo,headhi,.030,.029,36);m.tube(edge,add(headlo,mul(norm(sub(headhi,headlo)),-.006)),add(headlo,mul(norm(sub(headhi,headlo)),.004)),.031,.031,36);
 for(const d of [-1,1]){
  pipe(m,paint,[add(rear,[.006,.004,d*.056]),[-.358,.35,d*.056],add(bb,[0,.017,d*.031])],[.011,.014,.019]);
  pipe(m,paint,[add(yS,[-.014,-.018,d*.016]),[-.362,.560,d*.05],add(rear,[.003,.009,d*.055])],[.011,.012,.010]);
  pipe(m,paint,[add(headlo,[.012,.001,d*.022]),[headlo[0]+.052,.537,d*.054],add(front,[-.003,.009,d*.06])],[.022,.019,.012],18);
 }
 const bbL=add(bb,[0,0,-.063]),bbR=add(bb,[0,0,.083]);m.tube(edge,bbL,bbR,.058,.060,48);
 m.tube(metal,add(bb,[0,0,.083]),add(bb,[0,0,.091]),.071,.071,32);
 const sprocket=add(rear,[0,0,.077]),chainSide=add(bb,[0,0,.094]);m.torus(gold,chainSide,.073,.0028,.0025,43,8);
 m.torus(gold,sprocket,.038,.0028,.0025,36,8);
 m.tube(gold,add(sprocket,[.005,.037,0]),add(chainSide,[-.006,.072,0]),.0037,.0037,8);
 m.tube(gold,add(sprocket,[-.005,-.038,0]),add(chainSide,[-.006,-.073,0]),.0037,.0037,8);
 for(const [sg,dx,dy] of [[1,.105,-.062],[-1,-.105,.062]]){
  const a=add(bb,[0,0,sg*.098]), b=add(bb,[dx,dy,sg*.110]);m.tube(metal,a,b,.011,.010,12);pod(m,edge,add(b,[-.046,0,sg*.052]),add(b,[.046,0,sg*.052]),[0,1,0],[0,0,1],.010,.047,5,.006);pod(m,decal,add(b,[.044,0,sg*.052]),add(b,[.049,0,sg*.052]),[0,1,0],[0,0,1],.0045,.020,4,.002);
 }
 const upS=add(yS,[-.026,.107,0]);m.tube(chrome,yS,upS,.013,.011,12);
 // Yên: rộng phía sau, thu về mũi, lưng hơi võng.
 const seatRings=[];for(let i=0;i<=26;i++){const t=i/26,x=-.128+.262*t,e=Math.min(1,Math.sqrt(1-(1-Math.min(1,t/.10))**2)),n=Math.min(1,Math.sqrt(1-(1-Math.min(1,(1-t)/.07))**2)),half=(.021+.056*(1-smooth(clamp((t-.12)/.58))))*Math.max(.25,Math.min(e,n)),top=.024+.010*(1-smooth(clamp(t/.35)))-.004*sin(pi*t);
  seatRings.push(Array.from({length:40},(_,k)=>{const a=2*pi*k/40,c=cos(a),q=sin(a);return add(upS,[x,q>0?.004+top*Math.max(.3,Math.min(e,n))*Math.pow(q,.75):.004+.020*q*Math.max(.3,Math.min(e,n)),half*Math.sign(c)*Math.abs(c)**.8]);}));}
 loft(m,ink,seatRings);
 for(const d of [-1,1])m.tube(chrome,add(upS,[-.049,-.010,d*.029]),add(upS,[.059,-.016,d*.015]),.0041,.0041,8);
 const top=add(headhi,[-.02,.070,0]), stem=add(top,[.057,.025,0]);m.tube(edge,headhi,top,.019,.018,14);m.tube(metal,top,stem,.014,.014,12);
 for(const d of [-1,1]){
  const e=[add(stem,[0,0,0]),add(stem,[.005,.006,d*.120]),add(stem,[-.022,.033,d*.222]),add(stem,[-.036,.029,d*.295])];
  pipe(m,edge,e,[.0145,.013,.011,.011],20);m.tube(ink,vlerp(e[2],e[3],-.25),e[3],.0165,.0165,24);m.tube(edge,vlerp(e[2],e[3],-.32),vlerp(e[2],e[3],-.25),.0185,.0185,24);
  pipe(m,edge,[add(e[2],[.011,-.013,-d*.021]),add(e[2],[.037,-.030,d*.008]),add(e[3],[.038,-.029,-d*.010])],[.007,.005,.004],10);
  const cable=[add(e[1],[.022,-.012,0]),add(stem,[.098,-.067,d*.054]),add(headlo,[.078,.098,d*.037]),add(headlo,[.023,.009,d*.049]),add(headlo,[.062,-.040,d*.055])];pipe(m,edge,cable,.0024,8);
 }
 const lamp=add(headlo,[.046,.014,.003]);pod(m,edge,add(lamp,[-.034,0,0]),add(lamp,[.034,0,0]),[0,1,0],[0,0,1],.031,.031,2.4,.012);pod(m,led,add(lamp,[.026,0,0]),add(lamp,[.0375,0,0]),[0,1,0],[0,0,1],.024,.024,2.4,.004);
 pod(m,edge,add(upS,[-.018,-.050,0]),add(upS,[.008,-.050,0]),[0,1,0],[0,0,1],.017,.017,3,.004);pod(m,red,add(upS,[-.026,-.050,0]),add(upS,[-.017,-.050,0]),[0,1,0],[0,0,1],.014,.014,3,.004);
 const p0=vlerp(bb,headlo,.19),p1=vlerp(bb,headlo,opt.battery==='480'?.80:.73),d=norm(sub(headlo,bb)),inside=norm(cross([0,0,1],d));
 const a=add(p0,mul(inside,.043)),b=add(p1,mul(inside,.043));
 pod(m,pB,add(a,mul(d,.020)),add(b,mul(d,-.006)),inside,[0,0,1],.036,.041,3.4,.012);pod(m,pE,add(b,mul(d,-.008)),add(b,mul(d,.016)),inside,[0,0,1],.037,.042,3.4,.010);
 pod(m,pE,add(a,mul(d,-.004)),add(a,mul(d,.024)),inside,[0,0,1],.037,.042,3.4,.010);
 for(let i=0;i<3;i++){let c=add(vlerp(a,b,.70+i*.037),[0,0,.0405]);m.tube(pLed,c,add(c,[0,0,.0025]),.0036,.0036,16);}
 // Thin raised serial strokes on the front of the downtube and a physical brass badge.
 for(let i=0;i<4;i++){const p=add(vlerp(bb,headlo,.57+i*.047),[0,0,.0325]);m.tube(decal,add(p,mul(inside,-.016)),add(p,mul(inside,-.005)),.003,.003,6);}
 m.tube(gold,add(headhi,[.008,-.038,.038]),add(headhi,[.019,-.041,.039]),.008,.008,12);
 // Chân chống bên trái, giữ xe đứng khi không có người.
 m.tube(edge,[-.150,.262,-.050],[-.185,.012,-.175],.009,.008,16);pod(m,ink,[-.205,.010,-.180],[-.165,.010,-.170],[0,1,0],[0,0,1],.009,.016,3,.005);
 if(opt.rack){
  for(const d of [-1,1]){m.tubePath(edge,[add(rear,[-.098,.329,d*.081]),add(rear,[.259,.329,d*.081]),add(yS,[0,-.04,d*.034])],.010,10);m.tube(chrome,add(rear,[.014,.005,d*.055]),add(rear,[-.039,.328,d*.082]),.008,.007,9);}
  for(let i=0;i<6;i++){const p=add(rear,[-.08+i*.052,.331,0]);m.tube(edge,add(p,[0,0,-.081]),add(p,[0,0,.081]),.006,.006,7);}
 }
 if(opt.lock){
  const p=[-.174,.514,.098],ps=[[p[0]-.022,p[1]-.09,p[2]],[p[0]-.022,p[1]+.005,p[2]],[p[0]-.008,p[1]+.023,p[2]],[p[0]+.038,p[1]+.023,p[2]],[p[0]+.052,p[1]+.006,p[2]],[p[0]+.052,p[1]-.09,p[2]]];m.tubePath(edge,ps,.009,10);m.oriented(gold,ps[0],ps[5],.025,.020);
 }
 return m;
}
// Ba góc máy: cả xe, pin rời khỏi ống chéo, cụm bánh nhìn từ phía sau.
const pose=[{az:.46,el:.13,at:[.05,.50,0],span:2.06},{az:.30,el:.17,at:[.04,.49,0],span:2.04},{az:-.62,el:.20,at:[-.03,.46,0],span:2.04}];
function shot(t){
 const q=clamp(t)*2,i=Math.min(1,Math.floor(q)),f=smooth(q-i),a=pose[i],b=pose[i+1];
 return {az:lerp(a.az,b.az,f),el:lerp(a.el,b.el,f),at:vlerp(a.at,b.at,f),span:lerp(a.span,b.span,f)};
}
function shifts(t){
 const b=smooth(clamp(1-Math.abs(t-.5)/.34)),e=smooth(clamp((t-.68)/.28));
 return {battery:[-.030*b,.075*b,.20*b],hub:[0,0,.15*e],disc:[0,0,.12*e]};
}
// Điểm gắn nhãn, theo cỡ khung và pin đang chọn.
function marks(size,battery,t){
 const [seat,base]=sizes[size],s=shifts(t),b=add([.17,.50,.05],s.battery);
 return [
  [{p:[-.034-seat*.55*cos(70*pi/180),.291+seat*.55*sin(70*pi/180),.02],t:'Ống yên '+Math.round(seat*1000)+' mm',x:-1},{p:[base/2-.17,.57,.03],t:'Ống chéo',x:1}],
  [{p:b,t:'Pin '+battery+' Wh, tháo rời',x:1},{p:[-.034,.291,.10],t:'Trục giữa',x:-1}],
  [{p:add([-base/2,.349,.08],s.hub),t:'Moay-ơ trợ lực sau',x:-1},{p:add([base/2,.349,.055],s.disc),t:'Đĩa phanh trước',x:-1}]
 ];
}
const def={mesh,shot,shifts,marks,loft,pipe,pod,oval};
if(typeof module!=='undefined'&&module.exports)module.exports=def;else root.ProductModel=def;
})(globalThis);

