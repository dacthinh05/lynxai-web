'use strict';
/* Original illustrative diorama. Geometry is projected in camera space, not a photo pan. */
function openVanCamera(model,view){
 if(model.id!=='vay')return()=>{};
 const presentation=view.querySelector('.presentation');if(!presentation)return()=>{};
 const shots=[
  ['Rời bến','Nhìn từ thấp, chiếc thuyền đi qua mũi đá gần máy quay.','Rời bến',0],
  ['Qua khe đá','Đổi góc nhìn để thấy lạch nước giữa hai cụm đảo.','Khe đá',.53],
  ['Nhìn toàn vịnh','Nhìn từ cao để thấy đoạn đường thuyền đã đi.','Toàn vịnh',1]
 ];
 const W=880,H=495, sec=document.createElement('section');sec.className='vd-camera';sec.setAttribute('aria-labelledby','vd-camera-title');
 sec.innerHTML='<div class="vd-camera-head"><div><span>VÂN DU / MỘT GÓC VỊNH</span><h2 id="vd-camera-title">Theo đường nước.</h2></div><p>Mô hình minh họa một chuyến thuyền trên vịnh, không phải bản đồ tuyến thật. Cuộn hoặc chọn góc để quan sát.</p></div><div class="vd-camera-pin"><figure><div class="vd-camera-frame"><canvas width="880" height="495" role="img" aria-label="Mô hình ba chiều vịnh đá vôi, chiếc thuyền và đường nước"></canvas></div><figcaption><p><strong></strong><span></span></p><div class="vd-cam-nav" aria-label="Góc máy trên vịnh">'+shots.map((s,i)=>'<button type="button" data-vd-shot="'+i+'" aria-pressed="'+(i===0)+'">'+s[2]+'</button>').join('')+'<button type="button" class="vd-camera-follow" hidden>Theo cuộn</button></div></figcaption></figure></div>';
 presentation.after(sec);
 const canvas=sec.querySelector('canvas'),cx=canvas.getContext('2d',{alpha:false}),pin=sec.querySelector('.vd-camera-pin'),figure=sec.querySelector('figure'),follow=sec.querySelector('.vd-camera-follow');
 if(!cx){sec.remove();return()=>{}}
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),domRoot=document.documentElement;
 const btns=[...sec.querySelectorAll('[data-vd-shot]')], title=sec.querySelector('figcaption strong'),info=sec.querySelector('figcaption span');
 const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),soft=x=>x*x*(3-2*x);
 const add=(a,b)=>a.map((x,i)=>x+b[i]),diff=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,s)=>a.map(x=>x*s),dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0);
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/(Math.hypot(...a)||1));
 const tint=(a,b,n)=>a.map((x,i)=>Math.round(x+(b[i]-x)*n));
 const rgb=x=>'rgb('+x.join(',')+')', mist=[171,202,183],light=unit([-5,9,-5]);
 const rocks=[],lines=[],flock=[];
 let seed=6961;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
 function tri(a,b,c,col){
  const n=unit(cross(diff(b,a),diff(c,a))), mid=mul(add(add(a,b),c),1/3);
  const v=clamp(.38+.79*Math.max(0,dot(n,light))+.16*Math.abs(n[1]),.45,1.31);
  return{p:[a,b,c],mid,n,col:col.map(x=>Math.round(x*v)),two:false}
 }
 function tess(rings,pal,dest=rocks){
  for(let j=0;j<rings.length-1;j++)for(let k=0;k<rings[0].length;k++){
   const p=rings[j][k],p2=rings[j][(k+1)%rings[0].length],q=rings[j+1][k],q2=rings[j+1][(k+1)%rings[0].length];
   const base=pal[Math.min(j,pal.length-1)],c=tint(base,[174,171,127],rnd()*.20);
   if((j+k)%2===0){dest.push(tri(p,q,p2,c),tri(q,q2,p2,tint(c,[87,99,70],rnd()*.1)))}
   else dest.push(tri(p,q,q2,c),tri(p,q2,p2,tint(c,[65,108,79],rnd()*.1)));
  }
 }
 function karst(x,z,rx,rz,h,k){
  const N=16,phase=rnd()*TAU;
  const camb=[1,1.03,.78,.60,.39,.12];const hh=[-.13,.24,h*.35,h*.63,h*.92,h];
  const angles=Array.from({length:N},(_,a)=>{const q=TAU*a/N;return [q,1+.11*Math.sin(3*q+phase)+.18*(rnd()-.5)]});
  const rings=camb.map((r,j)=>angles.map(([a,sk],i)=>[x+.14*j*rx*Math.sin(phase)+r*sk*rx*Math.cos(a),hh[j]+.12*j*rx*Math.cos(a+phase),z+.087*j*rz*Math.cos(phase)+r*sk*rz*Math.sin(a)]));
  tess(rings,k?[[112,125,96],[122,137,103],[73,112,79],[60,98,65],[84,116,72]]:[[114,121,98],[126,139,110],[66,103,73],[55,95,63],[80,117,74]]);
  const last=rings.at(-1),c=[x+.62*rx*Math.sin(phase),h+.09,z+.46*rz*Math.cos(phase)];
  for(let i=0;i<N;i++)rocks.push(tri(last[(i+1)%N],last[i],c,[80,116,75]));
  // Pale waterline broken by the facets; no photos or textures are reused.
  const rr=camb[0]*1.10;
  for(let a=0;a<N;a++){const q=TAU*a/N,Q=q+TAU/N*.75;lines.push({pts:[[x+rr*rx*Math.cos(q),-.006,z+rr*rz*Math.sin(q)],[x+rr*rx*Math.cos(Q),-.006,z+rr*rz*Math.sin(Q)]],type:1});}
 }
 [[-4.4,-1.5,2.05,1.45,5.8,0],[-5.5,3.1,1.8,1.91,4.1,0],[-1.7,5.4,1.5,.9,3.1,1],[4.4,1.8,2.05,1.45,6.4,0],[5.4,5.6,2.31,1.6,4.65,1],[6.9,-2.1,1.15,1.17,3.95,1],[-7.4,-6.9,1.5,1.31,3.62,1],[.55,11.5,1.92,1.70,4.05,1],[-4.7,12.5,1.85,1.93,5.4,1],[5.9,13.8,2.4,1.8,4.92,1],[-11.5,9,2,2.4,5.2,1],[9.4,8.1,2.2,1.7,4.6,1],[-10.2,18,2.7,2.1,5.25,1],[10.1,20.8,2.5,2.3,4.7,1],[1.9,20,1.8,2.1,4.8,1]].forEach(a=>karst(...a));
 for(let i=0;i<205;i++){
  const x=(rnd()-.5)*55,z=(rnd()-.30)*69,e=.15+rnd()*.60;
  lines.push({pts:[[x,-.018,z],[x+e*.45,-.018,z+.03],[x+e,-.018,z]],type:rnd()<.16?2:0});
 }
 for(let i=0;i<10;i++)flock.push([-6+i*.73,4.82+rnd()*.44,8.7+rnd()*3,.1+rnd()*.11]);
 const boat=[];
 const hh=[[-.32,.035,-.57],[.34,.035,-.57],[.43,.13,.36],[0,.21,1.07],[-.42,.13,.35]];
 const top=hh.map(([x,y,z])=>[x,y+.22,z]);
 for(let i=0;i<5;i++){
  let j=(i+1)%5;
  boat.push(tri(hh[i],top[i],hh[j],[117,68,43]),tri(hh[j],top[i],top[j],[194,84,51]),tri(top[j],top[i],[0,.29,.0],[224,198,154]));
 }
 function prism(x,y,z,w,h,d,col,a){
  const p=Array.from({length:8},(_,i)=>[x+(i&1?w:0),y+(i&2?h:0),z+(i&4?d:0)]);
  for(let [i,j,k,l] of [[0,1,3,2],[5,4,6,7],[4,0,2,6],[1,5,7,3],[2,3,7,6],[4,5,1,0]])a.push(tri(p[i],p[j],p[k],col),tri(p[k],p[l],p[i],col));
 }
 prism(-.29,.28,-.33,.58,.31,.57,[219,209,166],boat);
 prism(-.33,.59,-.39,.66,.075,.69,[63,92,62],boat);
 prism(-.095,.28,.58,.19,.22,.21,[69,76,49],boat);
 function path(t){return [1.24*Math.sin(t*5.2)-.4,.04,-6.7+t*17.9]}
 function shape(P){cx.beginPath();cx.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)cx.lineTo(P[i][0],P[i][1]);cx.closePath()}
 function draw(t){
  const v=soft(t),theta=Math.PI/180*(-26+97*v),radius=14.3+4.3*v,look=[0,1.59+1.35*v,2.27+1.01*v];
  const eye=add(look,[Math.sin(theta)*radius,2.65+12.0*v,-Math.cos(theta)*radius]);
  const forward=unit(diff(look,eye)),right=unit(cross(forward,[0,1,0])),up=cross(right,forward),focal=671+23*v;
  const proj=p=>{const q=diff(p,eye),d=dot(q,forward);return[W*.50+focal*dot(q,right)/d,H*.525-focal*dot(q,up)/d,d]};
  const horizon=clamp(H*.525+focal*forward[1]/Math.hypot(forward[0],forward[2]),0,H);
  const sky=cx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#bfcdb3');sky.addColorStop(.42,'#e5dbb7');sky.addColorStop(1,'#a3c7ae');cx.fillStyle=sky;cx.fillRect(0,0,W,H);
  const waterLine=Math.max(0,horizon-2);
  const water=cx.createLinearGradient(0,waterLine,0,H);
  water.addColorStop(0,v>.45?'#8bb69e':'#a8bea4');water.addColorStop(.44,'#619688');water.addColorStop(1,'#286759');
  cx.fillStyle=water;cx.fillRect(0,waterLine,W,H-waterLine);
  cx.globalAlpha=.43;const shine=cx.createRadialGradient(W*.22,waterLine+4,0,W*.22,waterLine+5,W*.59);
  shine.addColorStop(0,'#f7dac2');shine.addColorStop(.44,'#fde0b56e');shine.addColorStop(1,'#f5d5a000');cx.fillStyle=shine;cx.fillRect(0,0,W,H);cx.globalAlpha=1;
  function line(points,style,width){
   const p=points.map(proj);if(p.some(q=>q[2]<.65))return;
   cx.strokeStyle=style;cx.lineWidth=width;cx.beginPath();cx.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)cx.lineTo(p[i][0],p[i][1]);cx.stroke();
  }
  for(let o of lines)line(o.pts,o.type===1?'#d4e4c45e':o.type===2?'#cbdac15d':'#8bc3ad55',o.type===1?.85:.52);
  const head=.12+.70*v,P=path(head),Q=path(clamp(head+.008,0,1)),a=Math.atan2(Q[0]-P[0],Q[2]-P[2]),c=Math.cos(a),s=Math.sin(a),world=([x,y,z])=>[x*c+z*s+P[0],y+P[1],z*c-x*s+P[2]];
  for(let side of [-1,1]){
   for(let k=0;k<6;k++){
    const t0=head-(k*.015),alpha=.47-k*.052;
    const w=Array.from({length:4},(_,i)=>{let p=path(t0-.0035*i);return[p[0]+side*(.16+(.07*k)+i*.038),p[1]-.02,p[2]-.49]});
    line(w,'rgba(240,246,222,'+alpha+')',1.6-k*.14)
   }
  }
  const surfaces=rocks.map(g=>({p:g.p,mid:g.mid,n:g.n,col:g.col})).concat(boat.map(g=>({p:g.p.map(world),mid:world(g.mid),n:[g.n[0]*c+g.n[2]*s,g.n[1],g.n[2]*c-g.n[0]*s],col:g.col})));
  const list=[];
  for(const g of surfaces){
   const p=g.p.map(proj);if(p.some(q=>q[2]<.65)||dot(g.n,diff(eye,g.mid))<.001)continue;
   const depth=(p[0][2]+p[1][2]+p[2][2])/3;list.push({p,depth,c:tint(g.col,mist,clamp((depth-11)/60,0,.61))});
  }
  list.sort((a,b)=>b.depth-a.depth);
  for(const o of list){shape(o.p);cx.fillStyle=cx.strokeStyle=rgb(o.c);cx.lineWidth=.61;cx.fill();cx.stroke();}
  for(let [x,y,z,l] of flock){
   line([[x-l,y-.03,z],[x-l*.38,y+.06,z],[x,y,z],[x+l*.4,y+.06,z],[x+l,y-.03,z]],'#426b5b9e',.72)
  }
  canvas.dataset.position=t.toFixed(3);
 }
 let picked=null,remembered=0,frame=0,near=false,last=-2,phase=-1,dead=false;
 const fixed=()=>motion.matches||domRoot.classList.contains('paused');
 function render(){
  frame=0;if(dead)return;
  const c=fixed();sec.classList.toggle('vd-static',c);follow.hidden=c||picked===null;
  if(!near&&!c&&last>=0)return;
  const box=pin.getBoundingClientRect(),p=clamp(((parseFloat(getComputedStyle(figure).top)||0)-box.top)/Math.max(100,box.height-figure.offsetHeight),0,1);
  const t=picked??(c?remembered:p);remembered=t;
  const j=t<.27?0:t<.77?1:2;
  if(j!==phase){phase=j;title.textContent=shots[j][0];info.textContent=shots[j][1];btns.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===j)))}
  if(Math.abs(t-last)>.001){last=t;draw(t)}
 }
 function schedule(){if(!dead&&!frame)frame=requestAnimationFrame(render)}
 function click(e){const b=e.target.closest('button');if(!b)return;if(b===follow)picked=null;else if(b.dataset.vdShot!==undefined)picked=shots[+b.dataset.vdShot][3];else return;schedule()}
 const watcher=new MutationObserver(schedule);watcher.observe(domRoot,{attributes:true,attributeFilter:['class']});
 const observed=typeof IntersectionObserver==='function'?new IntersectionObserver(a=>{near=a[0].isIntersecting;schedule()},{rootMargin:'120px'}):null;
 if(observed)observed.observe(sec);else near=true;
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);sec.addEventListener('click',click);motion.addEventListener?.('change',schedule);
 render();return()=>{dead=true;if(frame)cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);sec.removeEventListener('click',click);motion.removeEventListener?.('change',schedule);watcher.disconnect();observed?.disconnect();sec.remove()}
}
