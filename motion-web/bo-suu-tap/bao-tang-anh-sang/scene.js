/* Original perspective renderer; used in-browser and offline for the Motion Web preview. */
(function(root,factory){const api=factory();if(typeof module!=='undefined')module.exports=api;else root.QuangScene=api;})(typeof window==='undefined'?globalThis:window,()=>{
'use strict';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const lerp=(a,b,f)=>a+(b-a)*f;
const stops=[[0,-6.1,-.94,1.51],[.11,-2.65,-.41,1.54],[.18,.45,-.22,1.58],[.295,3.78,-.58,1.60],[.42,6.98,.41,1.62],[.64,13.5,-.68,1.62],[.86,20.38,.5,1.69],[1,24.4,.53,1.71]];
const pi=Math.PI;
function camera(p){
 let j=1;while(j<stops.length-1&&p>stops[j][0])j++;
 const [a,za,xa,ya]=stops[j-1],[b,zb,xb,yb]=stops[j];
 let t=clamp((p-a)/(b-a)), l=t*t*(3-2*t);
 return {z:lerp(za,zb,t),x:lerp(xa,xb,l),y:lerp(ya,yb,l)};
}
function frame(input=0,W=1024,H=580){
 const p=clamp(input),c=camera(p),raw=[],near=.34,F=W*.87;
 const screen=(v)=>[W*.5+F*(v[0]-c.x)/(v[2]-c.z),H*.49-F*(v[1]-c.y)/(v[2]-c.z)];
 const clip=(a)=>{
  const b=[];for(let i=0;i<a.length;i++){
   const v=a[i],u=a[(i+1)%a.length],vp=v[2]-c.z>=near,up=u[2]-c.z>=near;
   if(vp)b.push(v);
   if(vp!==up){const q=(c.z+near-v[2])/(u[2]-v[2]);b.push([lerp(v[0],u[0],q),lerp(v[1],u[1],q),c.z+near]);}
  }return b;
 };
 const px=v=>v.map(x=>Number(clamp(x,-9900,9900).toFixed(2))).join(',');
 function poly(a,color,opacity=1){
   a=clip(a);if(a.length<3)return '';
   return '<polygon points="'+a.map(v=>px(screen(v))).join(' ')+'" fill="'+color+'"'+(opacity<1?' opacity="'+opacity+'"':'')+'/>';
 }
 function line(a,color,width=1,op=1){
  let parts=[],now=[];
  for(let i=0;i<a.length-1;i++){
   let u=a[i],v=a[i+1],up=u[2]-c.z>=near,vp=v[2]-c.z>=near;
   if(!up&&!vp){if(now.length>1)parts.push(now);now=[];continue;}
   if(up!==vp){const t=(c.z+near-u[2])/(v[2]-u[2]);const mid=[lerp(u[0],v[0],t),lerp(u[1],v[1],t),c.z+near];if(up)v=mid;else u=mid;}
   if(!now.length)now.push(px(screen(u)));now.push(px(screen(v)));
  }
  if(now.length>1)parts.push(now);
  return parts.map(v=>'<polyline fill="none" stroke="'+color+'" stroke-width="'+width+'" opacity="'+op+'" stroke-linecap="round" stroke-linejoin="round" points="'+v.join(' ')+'"/>').join('');
 }
 function oriented(x,y,z,w,h,fill,op){
  return poly([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],fill,op);
 }
 function cube(x,y,z,w,h,d,colors){
  const lx=x-w/2,rx=x+w/2,bot=y,top=y+h,f=z-d/2,b=z+d/2;
  const items=[
   {k:b,s:poly([[lx,bot,b],[rx,bot,b],[rx,top,b],[lx,top,b]],colors[0])},
   {k:(b+f)/2,s:poly([[lx,bot,f],[lx,bot,b],[lx,top,b],[lx,top,f]],colors[1])},
   {k:(b+f)/2,s:poly([[rx,bot,f],[rx,bot,b],[rx,top,b],[rx,top,f]],colors[2])},
   {k:(b+f)/2-.007,s:poly([[lx,top,b],[rx,top,b],[rx,top,f],[lx,top,f]],colors[3])},
   {k:f,s:poly([[lx,bot,f],[rx,bot,f],[rx,top,f],[lx,top,f]],colors[0])}
  ];
  return items.sort((a,b)=>b.k-a.k).map(v=>v.s).join('');
 }
 const intervals=[[-8,0,'#352c28','#15181a','#2b292b','#17191c'],[0,9,'#41352a','#242121','#342c27','#1d2122'],[9,17.5,'#123135','#141c20','#1c3435','#152226'],[17.5,33,'#312a38','#171722','#2f2630','#151725']];
 for(let i=intervals.length-1;i>=0;i--){
  const [a,b,left,right,floor,roof]=intervals[i];
  if(b<c.z+near)continue;
  raw.push(poly([[-3.7,0,a],[-3.7,0,b],[-3.7,4.34,b],[-3.7,4.34,a]],left));
  raw.push(poly([[3.7,0,a],[3.7,0,b],[3.7,4.34,b],[3.7,4.34,a]],right));
  raw.push(poly([[-3.7,0,a],[3.7,0,a],[3.7,0,b],[-3.7,0,b]],floor));
  raw.push(poly([[-3.7,4.34,a],[3.7,4.34,a],[3.7,4.34,b],[-3.7,4.34,b]],roof));
  for(let k=a+.45;k<b;k+=.73)raw.push(line([[-3.7,.006,k],[3.7,.006,k]],i===1?'#867658':'#61706c',.52,.24));
  for(const x of [-3.62,-2.65,-1.04,1.04,2.65,3.62]){
   raw.push(line([[x,.014,a+.01],[x,.014,b]],'#9ca29b',.55,Math.abs(x)>3?.5:.15));
  }
  raw.push(line([[-3.55,.11,a],[-3.55,.11,b]],i===1?'#baa47b':'#739593',1.6,.52));
  raw.push(line([[3.55,.11,a],[3.55,.11,b]],'#867a71',1.6,.45));
  for(const side of [-1,1]){
   for(let k=a+.35;k<b;k+=1.37)raw.push(line([[side*3.69,.14,k],[side*3.69,4.32,k]],'#b3aa90',.75,.16));
  }
 }
 const objects=[];
 const push=(z,s)=>objects.push({z,s});
 for(let z=-3.6;z<=31;z+=2.1){
  if(z<c.z+.45)continue;
  push(z,cube(0,4.23,z,7.23,.10,.11,['#2b2d2d','#3c3834','#3d3b37','#65564a']));
  const col=z<10?'#f6dca9':z<18?'#b8e4dc':'#ffdcba';
  push(z-.018,poly([[-1.8,4.19,z-.075],[1.8,4.19,z-.075],[1.8,4.19,z+.075],[-1.8,4.19,z+.075]],col,.90));
  push(z-.020,line([[-1.8,4.185,z],[1.8,4.185,z]],col,Math.max(2,F*.032/(z-c.z)),.35));
 }
 for(const [z,opw,col] of [[-.15,2.14,'#90715a'],[9,1.81,'#7e6956'],[17.5,1.88,'#628184'],[30.8,1.23,'#a78160']]){
  if(z<c.z+.32)continue;
  const side=(x0,x1,y0,y1)=>poly([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],col);
  // Broad side wings slice across the field of view as the camera passes a doorway.
  let v=side(-3.72,-opw,0,4.35)+side(opw,3.72,0,4.35)+side(-opw,opw,3.63,4.35);
  if(z<0){
   const d=.57;
   v+=poly([[-opw,0,z],[-opw,0,z+d],[-opw,3.63,z+d],[-opw,3.63,z]],'#594438')
     +poly([[opw,0,z],[opw,0,z+d],[opw,3.63,z+d],[opw,3.63,z]],'#493a34')
     +poly([[-opw,3.63,z],[opw,3.63,z],[opw,3.63,z+d],[-opw,3.63,z+d]],'#5e4938')
     +poly([[-opw,.022,z],[opw,.022,z],[opw,.022,z+.59],[-opw,.022,z+.59]],'#b98657',.48);
  }
  v+=line([[-opw,0,z],[-opw,3.63,z],[opw,3.63,z],[opw,0,z]],z>10?'#b5cfbd':'#f6d1a0',Math.max(1,Math.min(5,F*.015/(z-c.z))),.76);
  v+=line([[-opw,0,z-.01],[opw,0,z-.01]],'#a99172',2,.42);
  push(z,v);
 }
 const pl=['#453e3b','#282528','#574d44','#a69377'];
 for(const [x,z,name] of [[-.86,5.65,'wire'],[.94,14.25,'glass'],[-.74,23.3,'prism']]){
  if(z<c.z+.3)continue;
  const depth=z-c.z;
  push(z+.59, poly([[x-.84,.006,z-.65],[x+1.2,.006,z-1.92],[x+1.55,.006,z+.68],[x-.99,.006,z+.75]],name==='wire'?'#e3a66c':name==='glass'?'#67ccc9':'#c87ca2',.17));
  push(z+.04,cube(x,0,z,1.55,.91,1.22,pl));
  if(name==='wire'){
   const halo=Math.max(1,Math.min(6,F*.027/depth));
   const spin=.33+.16*Math.sin(p*pi);
   for(let j=0;j<15;j++){
    const rr=.61+.09*Math.sin(j*.42), ay=1.77+.025*j,off=(j-7)*.038;
    const a=Array.from({length:70},(_,i)=>{let w=i*(2*pi/69);let s=Math.sin(w),co=Math.cos(w);const bend=.11*Math.sin(2*w+j*.31);return [x+co*rr+off+s*bend,ay+s*.82+Math.sin(3*w+j*.15)*.043,z+.07+j*.014+co*spin+s*.19]});
    push(z-.066-j*.005,line(a,'#803e24',halo+1.4,.60)+line(a, ['#ffc58f','#e98d58','#f1af79'][j%3],halo*.72,.84));
   }
  }else if(name==='glass'){
   const panels=[];
   for(let j=0;j<6;j++){
    const u=x-.59+j*.198,q=z-.39+j*.145,t=2.67-j*.053;
    const a=[[u,.92,q],[u+.52,.92,q+.63],[u+.52,t,q+.63],[u,t+.15,q]];
    panels.push(poly(a,['#87f4e2','#86d3cf','#daf6e1'][j%3],.21)+line([...a,a[0]],'#c8fafa',Math.max(.8,Math.min(2.5,F*.014/depth)),.68));
   }
   for(let j=panels.length-1;j>=0;j--)push(z+.03+j*.02,panels[j]);
  }else{
   let a=[x-.65,.92,z], b=[x+.59,.92,z-.28], e=[x+.34,2.57,z+.34],e2=[x+.37,2.37,z+.71];
   push(z-.08,poly([a,b,e],'#c392ca',.47)+poly([b,e,e2,[x+.74,.92,z+.29]],'#f9b47d',.53)+poly([a,e,e2,[x-.56,.92,z+.48]],'#75c5db',.4)+line([a,b,e,a],'#f9e0fc',Math.max(1,Math.min(3,F*.018/depth)),.89));
   for(let i=0;i<7;i++){
    const q=.18+i*.073;const cc=['#f5b17d','#e4a4a4','#f5c470','#bca4d4','#9fc8d5','#bbd2e4','#e3aac0'][i];
    push(z+.19+i*.017,poly([[x+.25,1.67,z+.22],[x+.30,1.73,z+.22],[3.64,.035,z+.32+q*1.79],[3.64,.035,z+.26+q*1.79]],cc,.37));
   }
  }
 }
 for(const o of objects.sort((a,b)=>b.z-a.z))raw.push(o.s);
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'"><defs><radialGradient id="film"><stop offset=".36" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs><rect width="100%" height="100%" fill="#18191c"/>'+raw.join('')+'<rect width="100%" height="100%" fill="url(#film)"/></svg>';
}
return {frame,camera};
});

