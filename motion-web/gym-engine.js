'use strict';
const GymTour=(()=>{
  const faces=[],knots=[
   [0,[0,1.6,2],[0,1.45,10]], [.165,[0,1.6,9],[1.6,1.43,17]],
   [.34,[.25,1.85,19],[-2.5,1.65,28]], [.53,[-.5,1.66,28],[2.6,1.8,36]],
   [.67,[.75,1.8,38],[0,1.7,48]], [.82,[4.7,6.2,44],[-2,1,39]],
   [1,[0,42,25],[0,0,30]]
  ];
  const colors={wall:'#172b2b',roof:'#202d37',frame:'#425452',edge:'#73827d',teal:'#318680',lime:'#d3f759',glass:'#24505b',steel:'#4b5a61',deep:'#203131',clay:'#bd7156',white:'#bfc8c0'};
  const lit=(hex,s)=>'#'+hex.slice(1).match(/../g).map(x=>Math.min(255,Math.round(parseInt(x,16)*s)).toString(16).padStart(2,'0')).join('');
  function polygon(v,c,name=''){faces.push({v,c,name})}
  function box(x,y,z,w,h,d,c){
   const a=[x,y,z], b=[x+w,y,z], g=[x+w,y,z+d], f=[x,y,z+d];
   const u=[x,y+h,z], v=[x+w,y+h,z], r=[x+w,y+h,z+d], s=[x,y+h,z+d];
   polygon([a,b,v,u],lit(c,.79));polygon([b,g,r,v],lit(c,.61));
   polygon([g,f,s,r],lit(c,.68));polygon([f,a,u,s],lit(c,.89));
   polygon([u,v,r,s],lit(c,1.16));
  }
  const plane=(x,z,w,d,c,y=.012)=>polygon([[x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d]],c);
  function circle(x,y,z,r,segments,color){
   const v=[];for(let i=0;i<segments;i++){const a=i*2*Math.PI/segments;v.push([x+r*Math.sin(a),y+r*Math.cos(a),z])}polygon(v,color);
  }
  for(let x=-12;x<12;x+=4)for(let z=0;z<60;z+=4)plane(x,z,3.98,3.98,((z/4+x/4)%2===0?'#273631':'#293a34'),-.012);
  for(const x of [-12,11.8]){
   for(let z=0;z<60;z+=4){
    if(z%8===4){box(x,0,z,.2,5.4,4,colors.glass);
     for(let j=0;j<4;j++)box(x<0?x+.12:x-.05,1.2+j*.8,z,.08,.038,4,'#466d71');
    }else box(x,0,z,.2,5.4,4,colors.wall);
   }
   for(let z=1;z<60;z+=8)box(x+(x<0?.2:-.22),0,z,.28,5.45,.5,colors.edge);
  }
  box(-12,0,59.75,24,5.4,.25,colors.wall);
  for(let z=1;z<60;z+=8){
   box(-12,5.25,z,24,.2,.22,colors.roof);
   for(const x of [-8,-3,3,8])box(x-.7,5.08,z-.08,1.4,.12,.33,'#a0c7bd');
  }
  for(let z=0;z<60;z+=3){
   plane(-1.25,z,2.5,2.96,'#263c32');
   for(const x of [-1.25,1.2])plane(x,z,.05,2.93,colors.lime,.025);
   plane(-.075,z+.35,.15,1,colors.edge,.04);
  }
  for(let z=6;z<20;z+=4){
   for(const x of [-8.2,-4.9,4.1,7.3]){
    box(x,.04,z,1.57,.17,2.75,colors.deep);box(x+.15,.2,z+.2,1.27,.12,2.27,colors.steel);
    box(x+.14,.32,z+2.16,.13,1.04,.13,colors.edge);box(x+1.31,.32,z+2.16,.13,1.04,.13,colors.edge);
    box(x+.04,1.32,z+2.13,1.51,.12,.34,colors.frame);box(x+.46,1.44,z+2.16,.65,.15,.22,colors.lime);
   }
  }
  for(let z=23;z<=36;z+=5.5){
   for(const x of [-8.5,4.5]){
    plane(x-.38,z-.22,4.1,4.3,'#294e44',.025);
    for(const a of [x,x+3.2]){
     box(a,0,z,.15,2.93,.16,colors.edge);box(a,0,z+2.25,.15,2.93,.16,colors.edge);box(a,2.78,z,.17,.17,2.41,colors.edge);
    }
    box(x,2.77,z+2.27,3.35,.16,.16,colors.edge);box(x-.3,1.55,z+1.88,3.94,.065,.065,colors.white);
    for(const a of [x-.17,x+3.5])circle(a,1.58,z+1.92,.37,14,colors.deep);
    box(x+1.08,.28,z+.45,.9,.16,2.1,colors.deep);box(x+1.3,0,z+1.03,.43,.3,1.04,colors.frame);
   }
  }
  for(let z=44;z<56;z+=4.2){
   for(const x of [-8.6,-4.5,3.1,7.2]){
    plane(x,z,2.8,3.2,'#33665a',.025);plane(x+.18,z+.13,2.43,2.87,((x>0)?'#597b6c':'#396756'),.042);
    box(x+.46,.045,z+.4,.48,.33,.4,colors.clay);box(x+.96,.045,z+.4,.48,.33,.4,colors.clay);
   }
  }
  for(const x of [-11.5,11.02]) for(let z=2;z<58;z+=3)box(x,.1,z,.32,.11,1.4,'#74a69b');
  const sub=(a,b)=>a.map((n,i)=>n-b[i]),dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=a=>{const l=Math.hypot(...a);return a.map(s=>s/l)};
  const interpolate=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const near=.35;
  function clip(v){
   const out=[];
   for(let i=0;i<v.length;i++){
    const a=v[i],b=v[(i+1)%v.length],insideA=a[2]>=near,insideB=b[2]>=near;
    if(insideA)out.push(a);
    if(insideA!==insideB)out.push(interpolate(a,b,(near-a[2])/(b[2]-a[2])));
   }
   return out;
  }
  function catmull(a,b,c,d,t){
   const x=t,y=x*x,z=y*x;
   return b.map((v,i)=>.5*((2*v)+(-a[i]+c[i])*x+(2*a[i]-5*v+4*c[i]-d[i])*y+(-a[i]+3*v-3*c[i]+d[i])*z));
  }
  function track(t){
   let i=0;while(i<knots.length-2&&t>knots[i+1][0])i++;
   const a=knots[Math.max(0,i-1)], b=knots[i], c=knots[i+1], d=knots[Math.min(knots.length-1,i+2)];
   const part=Math.max(0,Math.min(1,(t-b[0])/(c[0]-b[0])));
   return [catmull(a[1],b[1],c[1],d[1],part),catmull(a[2],b[2],c[2],d[2],part)];
  }
  function frame(t,w,h){
   const [pos,look]=track(t),f=norm(sub(look,pos)),r=norm(cross([0,1,0],f)),u=cross(f,r);
   const zoom=h*(.79+.045*Math.cos(t*3.1)), out=[];
   for(const face of faces){
    const v=clip(face.v.map(p=>{const q=sub(p,pos);return [dot(q,r),dot(q,u),dot(q,f)]}));
    if(v.length<3)continue;
    const flat=v.map(([x,y,z])=>[Math.round(w*.5+zoom*x/z),Math.round(h*.5-zoom*y/z)]);
    if(flat.every(p=>p[0]<0)||flat.every(p=>p[1]<0)||flat.every(p=>p[0]>w)||flat.every(p=>p[1]>h))continue;
    const dep=v.reduce((s,x)=>s+x[2],0)/v.length;
    out.push([dep,face.c,flat]);
   }
   return out.sort((a,b)=>b[0]-a[0]);
  }
  function draw(canvas,t){
   const cx=canvas.getContext('2d',{alpha:false}),w=canvas.width,h=canvas.height;
   const bg=cx.createLinearGradient(0,0,0,h);
   bg.addColorStop(0,'#355660');bg.addColorStop(.58,'#121f22');bg.addColorStop(1,'#192620');
   cx.fillStyle=bg;cx.fillRect(0,0,w,h);
   for(const [,color,poly] of frame(t,w,h)){
    cx.fillStyle=color;cx.beginPath();cx.moveTo(...poly[0]);for(const pt of poly.slice(1))cx.lineTo(...pt);cx.closePath();cx.fill();
   }
   const beam=cx.createRadialGradient(w*.5,h*.57,h*.2,w*.5,h*.6,w*.65);
   beam.addColorStop(0,'#203e3900');beam.addColorStop(.75,'#14231c28');beam.addColorStop(1,'#080d12b0');
   cx.fillStyle=beam;cx.fillRect(0,0,w,h);
  }
  return {frame,draw};
})();
if(typeof module!=='undefined')module.exports=GymTour;
