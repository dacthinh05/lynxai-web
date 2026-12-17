/* Product camera v1. Original geometry. No CDN, fetch or external runtime. */
(function(root){
'use strict';
const pi=Math.PI, sin=Math.sin, cos=Math.cos;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], mul=(v,k)=>[v[0]*k,v[1]*k,v[2]*k], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm=(v)=>mul(v,1/(Math.hypot(...v)||1)), lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const vlerp=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t)), smooth=(x)=>x*x*(3-2*x);
const hex=(x)=>x.match(/../g).slice(0,3).map(p=>parseInt(p,16)/255);
const material=(color,shine=.28,alpha=1,metal=0)=>({color:hex(color.replace('#','')),shine,alpha,metal});
class Mesh{
 constructor(){this.groups={};}
 group(name,part='all'){const k=part+'|'+name;return this.groups[k]||(this.groups[k]={name,part,data:[]});}
 tri(g,a,b,c,na,nb,nc){const n=norm(cross(sub(b,a),sub(c,a)));g.data.push(...a,...(na||n),...b,...(nb||n),...c,...(nc||n));}
 quad(g,a,b,c,d){this.tri(g,a,b,c);this.tri(g,a,c,d);}
 tube(g,p,q,r0,r1=r0,detail=12,cap=true){
  let d=norm(sub(q,p)),u=norm(cross(d,Math.abs(d[1])>.94?[0,0,1]:[0,1,0])),v=norm(cross(d,u));
  for(let i=0;i<detail;i++){let a=2*pi*i/detail,b=2*pi*(i+1)/detail,na=add(mul(u,cos(a)),mul(v,sin(a))),nb=add(mul(u,cos(b)),mul(v,sin(b))),p0=add(p,mul(na,r0)),p1=add(p,mul(nb,r0)),q0=add(q,mul(na,r1)),q1=add(q,mul(nb,r1));this.tri(g,p0,p1,q1,na,nb,nb);this.tri(g,p0,q1,q0,na,nb,na);if(cap){this.tri(g,p,p1,p0,mul(d,-1),mul(d,-1),mul(d,-1));this.tri(g,q,q0,q1,d,d,d);}}
 }
 tubePath(g,ps,rs,detail=12){const x=typeof rs==='number'?ps.map(()=>rs):rs;for(let i=1;i<ps.length;i++){this.tube(g,ps[i-1],ps[i],x[i-1],x[i],detail,true);}}
 torus(g,p,rad,rx,rz=rx,ns=56,nt=12){
  const at=(a,b)=>{const u=cos(a),v=sin(a),w=cos(b),z=sin(b);return [add(p,[(rad+rx*w)*u,(rad+rx*w)*v,rz*z]),norm([u*w,v*w,z*rx/rz])];};
  for(let i=0;i<ns;i++)for(let j=0;j<nt;j++){const a=at(2*pi*i/ns,2*pi*j/nt),b=at(2*pi*(i+1)/ns,2*pi*j/nt),c=at(2*pi*(i+1)/ns,2*pi*(j+1)/nt),d=at(2*pi*i/ns,2*pi*(j+1)/nt);this.tri(g,a[0],b[0],c[0],a[1],b[1],c[1]);this.tri(g,a[0],c[0],d[0],a[1],c[1],d[1]);}
 }
 box(g,p,sz){
  const [x,y,z]=sz.map(s=>s*.5),pts=[[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]].map(v=>add(p,v));
  [[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]].forEach(ix=>this.quad(g,...ix.map(i=>pts[i])));
 }
 oriented(g,p,q,thick,width){
  let axis=norm(sub(q,p)),n=norm(cross(axis,[0,0,1])),h=[0,0,width*.5];if(Math.hypot(...n)<.5)n=[1,0,0];
  n=mul(n,thick*.5);const pts=[add(add(p,n),h),add(sub(p,n),h),sub(sub(p,n),h),sub(add(p,n),h),add(add(q,n),h),add(sub(q,n),h),sub(sub(q,n),h),sub(add(q,n),h)];
  [[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]].forEach(ix=>this.quad(g,...ix.map(i=>pts[i])));
 }
 ring(g,inner,outer,front,back,bevel=.016){
  const tips=(arr,z)=>arr.map(([x,y])=>[x,y,z]),n=outer.length;
  const of=tips(outer,front-bevel),ob=tips(outer,back+bevel),ff=tips(outer.map((p,i)=>vlerp(p,inner[i],.18)),front),fb=tips(outer.map((p,i)=>vlerp(p,inner[i],.18)),back);
  const ii=tips(inner,front-bevel),ib=tips(inner,back+bevel),fi=tips(inner.map((p,i)=>vlerp(p,outer[i],.12)),front),bi=tips(inner.map((p,i)=>vlerp(p,outer[i],.12)),back);
  const belt=(a,b,i,j)=>this.quad(g,a[i],a[j],b[j],b[i]);
  for(let i=0;i<n;i++){const j=(i+1)%n;[[of,ff],[ff,fi],[fi,ii],[ii,ib],[ib,bi],[bi,fb],[fb,ob],[ob,of]].forEach(([a,b])=>belt(a,b,i,j));}
 }
}
function round(cx,cy,w,h,r,seg=9){
 const out=[];for(let j=0;j<4;j++){const a=j*pi*.5, x=cx+(j===0||j===3?1:-1)*(w/2-r),y=cy+(j<2?1:-1)*(h/2-r);for(let i=0;i<=seg;i++){const q=a+(pi*.5)*i/seg;out.push([x+cos(q)*r,y+sin(q)*r]);}}return out;
}
function cameraMatrix(p,aspect){
 const theta=p.az||0,e=p.el||0,at=p.at||[0,0,0],d=p.dist||2.5,eye=add(at,[sin(theta)*cos(e)*d,sin(e)*d,cos(theta)*cos(e)*d]), back=norm(sub(eye,at)),right=norm(cross([0,1,0],back)),up=cross(back,right),k=1/Math.tan((p.fov||.60)*.5),near=.03,far=36;
 return {eye,right,up,back,at,aspect,k,v:new Float32Array([right[0],up[0],back[0],0,right[1],up[1],back[1],0,right[2],up[2],back[2],0,-dot(right,eye),-dot(up,eye),-dot(back,eye),1]),p:new Float32Array([k/aspect,0,0,0,0,k,0,0,0,0,-(far+near)/(far-near),-1,0,0,-2*far*near/(far-near),0])};
}
const vert='attribute vec3 p;attribute vec3 n; uniform mat4 view;uniform mat4 proj;uniform vec3 shift;varying vec3 wn;varying vec3 wp;void main(){wp=p+shift;wn=n;gl_Position=proj*view*vec4(wp,1.); }';
const frag='precision mediump float;varying vec3 wn;varying vec3 wp;uniform vec3 eye;uniform vec3 col;uniform vec3 ground;uniform float alpha;uniform float gloss;uniform float metal;uniform float plane;uniform vec2 halo;void main(){ if(plane>.5){float s=max(.0,1.-length(wp.xz/halo));float d=exp(-3.6*dot(wp.xz/halo,wp.xz/halo));vec3 fc=ground*(.66+.40*exp(-.16*length(wp.xz)));gl_FragColor=vec4(fc*(1.-.26*d-.10*s),1.);return;}vec3 v=normalize(eye-wp), n=normalize(wn);if(dot(n,v)<0.)n=-n;vec3 l=normalize(vec3(-.52,.81,.57));vec3 l2=normalize(vec3(.67,.53,-.69));float nd=max(0.,dot(n,l)),nr=max(0.,dot(n,l2)),rim=pow(1.-clamp(dot(n,v),0.,1.),3.7);float spec=pow(max(.0,dot(n,normalize(l+v))),mix(18.,125.,gloss));vec3 r=reflect(-v,n);float card=exp(-68.*pow(r.y-.65,2.))*smoothstep(-.89,-.1,r.x);vec3 tint=vec3(1.,.91,.78);vec3 result=col*(.33+.63*nd+.22*nr)+ tint*spec*(.25+metal*.42)*gloss + vec3(.76,.87,1.)*rim*(.06+metal*.13)+ card*.20*gloss*(.24+metal);if(alpha<.99)result=mix(result,result+.24*card+.16*rim,.74);gl_FragColor=vec4(result,alpha); }';
function stage(canvas,{background='d6c0b1',floor=-.24,halo=[.95,1.06]}={}){
 const bg=hex(background);let gl=null,ctx=null,program=null,un={},at={},model=null,visible=false,paintCache=[];
 try{gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,powerPreference:'low-power',preserveDrawingBuffer:false});}catch(_){}
 if(gl){
  const shader=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
  try{program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vert));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('camera shader link failed');
   gl.useProgram(program);['view','proj','shift','eye','col','ground','alpha','gloss','metal','plane','halo'].forEach(k=>un[k]=gl.getUniformLocation(program,k));['p','n'].forEach(k=>at[k]=gl.getAttribLocation(program,k));
   gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
   canvas.dataset.engine='webgl';
  }catch(_){gl=null;canvas.dataset.engine='none';}
 }
 if(!gl){try{ctx=canvas.getContext('2d',{alpha:false});}catch(_){};if(ctx)canvas.dataset.engine='canvas-perspective';}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();canvas.dataset.engine='lost';canvas.classList.remove('camera-ready');});
 if(!gl&&!ctx)return null;
 function encode(g){
  const d=new Float32Array(g.data);let b=null,levels=null;
  if(gl){b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);}
  else{
   levels=new Uint8Array(d.length/18);const light=norm([-.50,.81,.51]);
   for(let j=0;j<d.length;j+=18){const i=j+3,nn=norm([d[i]+d[i+6]+d[i+12],d[i+1]+d[i+7]+d[i+13],d[i+2]+d[i+8]+d[i+14]]);levels[j/18]=Math.round(31*Math.abs(dot(nn,light)));}
  }
  return {...g,data:d,b,levels};
 }
 const ground=new Mesh();ground.quad(ground.group('floor'),[-40,floor,-40],[-40,floor,40],[40,floor,40],[40,floor,-40]);const pg=encode(ground.group('floor'));
 function set(mesh){
  if(gl)paintCache.forEach(x=>gl.deleteBuffer(x.b));model=mesh;
  paintCache=Object.values(mesh.groups).map(encode);
 }
 function projected(p,mtx,w,h){
  const v=sub(p,mtx.eye),z=-dot(mtx.back,v);return [(1+dot(mtx.right,v)*mtx.k/(z*mtx.aspect))*w*.5,(1-dot(mtx.up,v)*mtx.k/z)*h*.5,z];
 }
 function render(params,mats,shifts={}){
  if(!model||canvas.dataset.engine==='lost')return false;
  const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return false;
  const pr=gl?Math.min(devicePixelRatio||1,1.5,980/r.width,660/r.height):Math.min(1,680/r.width,430/r.height),w=Math.max(1,Math.round(r.width*pr)),h=Math.max(1,Math.round(r.height*pr));
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;}
  const c=cameraMatrix(params,w/h);
  if(gl){
   gl.viewport(0,0,w,h);gl.clearColor(...bg,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniformMatrix4fv(un.view,false,c.v);gl.uniformMatrix4fv(un.proj,false,c.p);gl.uniform3fv(un.eye,c.eye);gl.uniform3fv(un.ground,bg);gl.uniform2fv(un.halo,halo);
   const draw=(g,m,shift,plane=0)=>{gl.uniform3fv(un.shift,shift);gl.uniform3fv(un.col,m.color);gl.uniform1f(un.alpha,m.alpha);gl.uniform1f(un.gloss,m.shine);gl.uniform1f(un.metal,m.metal);gl.uniform1f(un.plane,plane);
    gl.bindBuffer(gl.ARRAY_BUFFER,g.b);gl.enableVertexAttribArray(at.p);gl.vertexAttribPointer(at.p,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(at.n);gl.vertexAttribPointer(at.n,3,gl.FLOAT,false,24,12);gl.drawArrays(gl.TRIANGLES,0,g.data.length/6);};
   const z=[0,0,0];draw(pg,{color:bg,alpha:1,metal:0,shine:0},z,1);
   for(const blend of [false,true]){gl.depthMask(!blend);for(const g of paintCache){const m=mats[g.name];if(!m||(m.alpha<.99)!==blend)continue;draw(g,m,shifts[g.part]||z);}}
   gl.depthMask(true);
  }else{
   const cc=(rgb,a=1)=>'rgba('+rgb.map(n=>Math.round(clamp(n)*255)).join(',')+','+a+')';
   const radial=ctx.createRadialGradient(w*.51,h*.54,0,w*.51,h*.54,Math.max(w,h)*.65);radial.addColorStop(0,cc(mul(bg,1.04)));radial.addColorStop(1,cc(mul(bg,.69)));ctx.fillStyle=radial;ctx.fillRect(0,0,w,h);
   const sx=projected([0,floor,-.22],c,w,h);ctx.save();ctx.scale(1,.40);const sh=ctx.createRadialGradient(sx[0],sx[1]/.4,0,sx[0],sx[1]/.4,w*.31);sh.addColorStop(0,'rgba(17,14,13,.27)');sh.addColorStop(1,'rgba(17,14,13,0)');ctx.fillStyle=sh;ctx.fillRect(0,0,w,h/.4);ctx.restore();
   const elems=[],light=norm([-.50,.81,.51]);
   const kx=c.k*w/(2*c.aspect),ky=c.k*h*.5,wx=w*.5,hy=h*.5;
   const Rx=c.right[0],Ry=c.right[1],Rz=c.right[2],Ux=c.up[0],Uy=c.up[1],Uz=c.up[2],Bx=c.back[0],By=c.back[1],Bz=c.back[2];
   // Transform each flat triangle once. Quantized colors avoid thousands of repeated
   // color conversions per frame; intentional WebGL-free users still see perspective.
   for(const g of paintCache){
    const m=mats[g.name];if(!m)continue;
    const s=g.part==='all'?[0,0,0]:(shifts[g.part]||[0,0,0]),ex=s[0]-c.eye[0],ey=s[1]-c.eye[1],ez=s[2]-c.eye[2],d=g.data,lev=g.levels;
    const palette=Array.from({length:32},(_,k)=>{const nd=k/31,shine=Math.max(0,nd-.7)*m.shine;return cc(m.color.map(q=>q*(.37+.61*nd)+shine*.28),m.alpha);});
    for(let j=0;j<d.length;j+=18){
     const x0=d[j]+ex,y0=d[j+1]+ey,z0=d[j+2]+ez,x1=d[j+6]+ex,y1=d[j+7]+ey,z1=d[j+8]+ez,x2=d[j+12]+ex,y2=d[j+13]+ey,z2=d[j+14]+ez;
     const dz0=-(Bx*x0+By*y0+Bz*z0),dz1=-(Bx*x1+By*y1+Bz*z1),dz2=-(Bx*x2+By*y2+Bz*z2);
     if(dz0<.03||dz1<.03||dz2<.03)continue;
     const a=wx+kx*(Rx*x0+Ry*y0+Rz*z0)/dz0,b=hy-ky*(Ux*x0+Uy*y0+Uz*z0)/dz0;
     const ccx=wx+kx*(Rx*x1+Ry*y1+Rz*z1)/dz1,ddy=hy-ky*(Ux*x1+Uy*y1+Uz*z1)/dz1;
     const e=wx+kx*(Rx*x2+Ry*y2+Rz*z2)/dz2,f=hy-ky*(Ux*x2+Uy*y2+Uz*z2)/dz2;
     const area=(ccx-a)*(f-b)-(e-a)*(ddy-b);if(Math.abs(area)<.066)continue;
     elems.push([dz0+dz1+dz2,a,b,ccx,ddy,e,f,palette[lev[j/18]]]);
    }
   }
   elems.sort((a,b)=>b[0]-a[0]);
   let co='';for(const q of elems){if(co!==q[7])ctx.fillStyle=co=q[7];ctx.beginPath();ctx.moveTo(q[1],q[2]);ctx.lineTo(q[3],q[4]);ctx.lineTo(q[5],q[6]);ctx.closePath();ctx.fill();}

  }
  if(!visible){canvas.classList.add('camera-ready');visible=true;}
  return true;
 }
 return {set,render,engine:canvas.dataset.engine};
}
const api={Mesh,round,material,pi,sin,cos,lerp,vlerp,clamp,smooth,add,sub,mul,norm,cross,dot,cameraMatrix,stage};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ProductCamera=api;
})(globalThis);

