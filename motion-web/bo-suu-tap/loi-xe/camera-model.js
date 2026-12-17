/* Original Lối R1 mesh. Scene units are meters. */
(function(root){
const C=typeof require==='function'?require('./camera-core.js'):root.ProductCamera;
const {Mesh,material:mat,pi,sin,cos,lerp,vlerp,clamp,smooth,add,sub,mul,norm,cross}=C;
const sizes={S:[.440,1.053],M:[.470,1.085],L:[.510,1.115]}, colors={ngoc:'64ae9d',dado:'bb7769',den:'636f80'};
function mesh(opt={size:'M',color:'ngoc',battery:'360'}){
 const [seatM,base]=sizes[opt.size]||sizes.M,w=.34925,rear=[-base/2,w,0],front=[base/2,w,0],bb=[-.034,.291,0],yS=add(bb,[-seatM*cos(70*pi/180),seatM*sin(70*pi/180),0]);
 const headlo=[.363+(.53*(base-1.085)),.65,0],headhi=add(headlo,[-.046,.142+(.6*(seatM-.47)),0]),m=new Mesh();
 const paint=m.group('paint'), ink=m.group('rubber'), metal=m.group('metal'), chrome=m.group('chrome'), edge=m.group('edge'), wire=m.group('wire'), gold=m.group('gold'), led=m.group('led'), red=m.group('red'), decal=m.group('decal');
 const pB=m.group('pack','battery'), pE=m.group('packEnd','battery'), pLed=m.group('led','battery'), hG=m.group('darkRotor','hub'), hR=m.group('metal','hub'), fG=m.group('metal','disc'),fP=m.group('darkRotor','disc');
 for(const [point,isFront] of [[rear,false],[front,true]]){
  m.torus(ink,point,w-.025,.025,.028,62,12);
  m.torus(edge,point,w-.053,.008,.012,62,8);
  for(const zz of [-.016,.016]){
   m.torus(metal,add(point,[0,0,zz]),w-.053,.0035,.004,60,6);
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
 m.tube(paint,yS,bb,.024,.023,14);
 m.tube(paint,add(yS,[.002,-.032,0]),add(headhi,[0,-.034,0]),.025,.027,14);
 m.tube(paint,bb,headlo,.042,.037,16);
 m.tube(paint,headlo,headhi,.033,.040,16);
 for(const d of [-1,1]){
  m.tubePath(paint,[add(rear,[.006,.004,d*.056]),[-.358,.35,d*.056],add(bb,[0,.017,d*.031])],[.013,.016,.019],12);
  m.tubePath(paint,[add(yS,[-.014,-.018,d*.016]),[-.362,.560,d*.05],add(rear,[.003,.009,d*.055])],[.012,.014,.012],12);
  m.tubePath(paint,[add(headlo,[.012,.001,d*.022]),[headlo[0]+.052,.537,d*.054],add(front,[-.003,.009,d*.06])],[.022,.019,.013],14);
 }
 const bbL=add(bb,[0,0,-.063]),bbR=add(bb,[0,0,.083]);m.tube(edge,bbL,bbR,.071,.074,27);
 m.tube(metal,add(bb,[0,0,.083]),add(bb,[0,0,.091]),.071,.071,32);
 const sprocket=add(rear,[0,0,.077]),chainSide=add(bb,[0,0,.094]);m.torus(gold,chainSide,.073,.0028,.0025,43,8);
 m.torus(gold,sprocket,.038,.0028,.0025,36,8);
 m.tube(gold,add(sprocket,[.005,.037,0]),add(chainSide,[-.006,.072,0]),.0037,.0037,8);
 m.tube(gold,add(sprocket,[-.005,-.038,0]),add(chainSide,[-.006,-.073,0]),.0037,.0037,8);
 for(const [sg,dx,dy] of [[1,.105,-.062],[-1,-.105,.062]]){
  const a=add(bb,[0,0,sg*.098]), b=add(bb,[dx,dy,sg*.110]);m.tube(metal,a,b,.011,.010,12);m.oriented(edge,add(b,[-.045,0,0]),add(b,[.048,0,0]),.018,.105);m.box(gold,add(b,[.044,.001,sg*.030]),[.005,.013,.051]);
 }
 const upS=add(yS,[-.026,.107,0]);m.tube(chrome,yS,upS,.013,.011,12);
 m.oriented(ink,add(upS,[-.071,.011,0]),add(upS,[.082,.012,0]),.027,.115);m.oriented(edge,add(upS,[-.058,-.001,0]),add(upS,[.066,.002,0]),.019,.109);
 for(const d of [-1,1])m.tube(chrome,add(upS,[-.049,-.010,d*.029]),add(upS,[.059,-.016,d*.015]),.0041,.0041,8);
 const top=add(headhi,[-.02,.070,0]), stem=add(top,[.057,.025,0]);m.tube(edge,headhi,top,.019,.018,14);m.tube(metal,top,stem,.014,.014,12);
 for(const d of [-1,1]){
  const e=[add(stem,[0,0,0]),add(stem,[.005,.006,d*.120]),add(stem,[-.022,.033,d*.222]),add(stem,[-.036,.029,d*.295])];
  m.tubePath(chrome,e,[.014,.013,.011,.011],12);m.tube(ink,e[2],e[3],.018,.017,13);
  m.tubePath(edge,[add(e[2],[.011,-.013,-d*.021]),add(e[2],[.037,-.030,d*.008]),add(e[3],[.038,-.029,-d*.010])],[.007,.005,.005],9);
  const cable=[add(e[1],[.022,-.012,0]),add(stem,[.098,-.067,d*.054]),add(headlo,[.078,.098,d*.037]),add(headlo,[.023,.009,d*.049]),add(headlo,[.062,-.040,d*.055])];m.tubePath(wire,cable,.0027,6);
 }
 const lamp=add(headlo,[.046,.014,.003]);m.box(edge,lamp,[.065,.068,.066]);m.box(led,add(lamp,[.035,0,0]),[.014,.049,.049]);
 m.box(red,add(upS,[-.082,-.013,0]),[.013,.018,.053]);
 const p0=vlerp(bb,headlo,.19),p1=vlerp(bb,headlo,opt.battery==='480'?.80:.73),d=norm(sub(headlo,bb)),inside=norm(cross([0,0,1],d));
 const a=add(p0,mul(inside,.043)),b=add(p1,mul(inside,.043));
 m.oriented(pB,a,b,.074,.092);m.oriented(pE,add(b,mul(d,-.017)),add(b,mul(d,.008)),.076,.095);
 m.oriented(pE,add(a,mul(d,-.008)),add(a,mul(d,.025)),.081,.095);
 for(let i=0;i<3;i++){let c=add(vlerp(a,b,.70+i*.037),[0,0,.048]);m.tube(pLed,c,add(c,[0,0,.003]),.0038,.0038,8);}
 // Thin raised serial strokes on the front of the downtube and a physical brass badge.
 for(let i=0;i<4;i++){const p=add(vlerp(bb,headlo,.57+i*.047),[0,0,.042]);m.tube(decal,add(p,mul(inside,-.016)),add(p,mul(inside,-.005)),.003,.003,6);}
 m.tube(gold,add(headhi,[.008,-.038,.038]),add(headhi,[.019,-.041,.039]),.008,.008,12);
 if(opt.rack){
  for(const d of [-1,1]){m.tubePath(edge,[add(rear,[-.098,.329,d*.081]),add(rear,[.259,.329,d*.081]),add(yS,[0,-.04,d*.034])],.010,10);m.tube(chrome,add(rear,[.014,.005,d*.055]),add(rear,[-.039,.328,d*.082]),.008,.007,9);}
  for(let i=0;i<6;i++){const p=add(rear,[-.08+i*.052,.331,0]);m.tube(edge,add(p,[0,0,-.081]),add(p,[0,0,.081]),.006,.006,7);}
 }
 if(opt.lock){
  const p=[-.174,.514,.098],ps=[[p[0]-.022,p[1]-.09,p[2]],[p[0]-.022,p[1]+.005,p[2]],[p[0]-.008,p[1]+.023,p[2]],[p[0]+.038,p[1]+.023,p[2]],[p[0]+.052,p[1]+.006,p[2]],[p[0]+.052,p[1]-.09,p[2]]];m.tubePath(edge,ps,.009,10);m.oriented(gold,ps[0],ps[5],.025,.020);
 }
 return m;
}
function mats(color='ngoc'){
 return {paint:mat(colors[color]||colors.ngoc,.72,1,.28), rubber:mat('222b33',.17,1,.03),metal:mat('a5b5b6',.56,1,.60),chrome:mat('cbd2ca',.65,1,.75),edge:mat('263e40',.48,1,.40),wire:mat('8eaaad',.27,1,.46),gold:mat('c4b280',.51,1,.53),led:mat('ccedca',.82),red:mat('c65c42',.70),decal:mat('d4e5cf',.47),pack:mat('425e54',.61,1,.38),packEnd:mat('26372f',.39,1,.28),darkRotor:mat('3a5250',.56,1,.40)};
}
const pose=[{az:.34,el:.18,dist:2.90,at:[0,.54,0],fov:.64},{az:-.40,el:.36,dist:2.86,at:[.04,.549,.018],fov:.66},{az:.72,el:.19,dist:2.82,at:[-.082,.49,.011],fov:.65}];
function shot(t){
 const q=clamp(t)*2,i=Math.min(1,Math.floor(q)),f=smooth(q-i),a=pose[i],b=pose[i+1];
 return {az:lerp(a.az,b.az,f),el:lerp(a.el,b.el,f),dist:lerp(a.dist,b.dist,f),at:vlerp(a.at,b.at,f),fov:lerp(a.fov,b.fov,f)};
}
function shifts(t){
 const p=clamp(1-Math.abs(t-.495)/.39),e=smooth(clamp((t-.64)/.33)),b=smooth(p);
 return {battery:[.032*b,.092*b,.24*b],hub:[0,0,.173*e],disc:[0,0,.117*e]};
}
const def={mesh,mats,shot,shifts,floor:.006,halo:[1.16,.61],background:'263e3b'};
if(typeof module!=='undefined'&&module.exports)module.exports=def;else root.ProductModel=def;
})(globalThis);

