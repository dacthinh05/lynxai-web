(() => {
const must=(x)=>document.querySelector(x), orbit=must('#orbit'), cfg=must('#configured'), rail=must('.tour'), slider=must('#scrub'), follow=must('#follow');
const preference=matchMedia('(prefers-reduced-motion: reduce)');
const fabrics={moss:{name:'Rêu dệt',rgb:[139,149,91],price:0},sand:{name:'Cát mịn',rgb:[208,190,157],price:1200000},clay:{name:'Đất đỏ',rgb:[167,92,67],price:1900000}};
const layouts={straight:{name:'Băng ba',n:354,d:112,price:27600000},chaise:{name:'Góc dài',n:354,d:169,price:32400000},pair:{name:'Đôi + đôn',n:258,d:224,price:23800000}};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)); const ease=(x)=>{x=clamp(x);return x*x*(3-2*x)};const lerp=(a,b,p)=>a+(b-a)*p;
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), diff=(a,b)=>a.map((x,i)=>x-b[i]), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const lit=[-.4,-.47,.79], cache=new Map();
const fabric=(x)=>x.scale?x.rgb.map(v=>Math.round(v*x.scale)):x.rgb;
function meshes(type){
 const key=type.join(',');
 if(cache.has(key))return cache.get(key);
 const d=type,corner=Math.min(...type)*.3, segments=[-1,-.98,-.92,-.79,-.47,0,.47,.79,.92,.98,1], batch=[];
 // Single continuous rounded box, with correctly wound quads and one shared bevel.
 for(let a=0;a<3;a++){let u=(a+1)%3,v=(a+2)%3;
 for(const sign of [-1,1])for(let i=0;i<segments.length-1;i++)for(let j=0;j<segments.length-1;j++){
 const p=(x,y)=>{const k=[0,0,0];k[a]=d[a]/2*sign;k[u]=x*d[u]/2;k[v]=y*d[v]/2;const center=k.map((s,i)=>clamp(s,-d[i]/2+corner,d[i]/2-corner));const normal=diff(k,center);const q=Math.hypot(...normal)||1;return k.map((s,i)=>center[i]+normal[i]*corner/q)};
 const f=[p(segments[i],segments[j]),p(segments[i+1],segments[j]),p(segments[i+1],segments[j+1]),p(segments[i],segments[j+1])];
 if(sign<0)f.reverse();
 let n=cross(diff(f[1],f[0]),diff(f[2],f[0]));const len=Math.hypot(...n)||1;n=n.map(z=>z/len);
 batch.push({f,n});
 }}
 cache.set(key,batch);return batch
}
function sofa(layout){
 const standard=[[-1.18,.02,1.12,true],[0,.02,1.12,false],[1.18,.02,1.12,false]];
 if(layout==='chaise')standard[2]=[1.18,-.24,1.69,false];
 if(layout==='pair'){standard[0]=[-.85,.02,1.12,true];standard[1]=[.33,.02,1.12,false];standard[2]=[.58,-1.33,.65,false]}
 return standard
}
function render(canvas,layout,material,p,show){
 const ctx=canvas.getContext('2d'), W=canvas.width,H=canvas.height;
 const view=show?ease(p):.78, Y=show?lerp(-.28,.58,view):.59,P=show?lerp(.66,.44,view):.58;
 const range=show?lerp(4.9,6.75,view):6.9, zoom=show?lerp(2.13,1.48,view):1.56;
 const right=[Math.cos(Y),Math.sin(Y),0];const up=[-Math.sin(Y)*Math.sin(P),Math.cos(Y)*Math.sin(P),Math.cos(P)];const ahead=[Math.sin(Y)*Math.cos(P),-Math.cos(Y)*Math.cos(P),Math.sin(P)];
 const aim=show?[lerp(-.82,0,view),-.12,lerp(.47,.36,view)]:[0,layout==='pair'?-.37:-.20,.33];
 function project(q) {const pos=diff(q,aim), z=dot(pos,ahead);const scale=range/(range-z)*W*zoom/7;return [W/2+dot(pos,right)*scale,H*.5-dot(pos,up)*scale,z]}
 function path(vs){ctx.beginPath();vs.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
 const bg=ctx.createRadialGradient(W*.55,H*.43,0,W*.49,H*.5,W*.68);
 bg.addColorStop(0,'#4d634a');bg.addColorStop(.7,'#283b2e');bg.addColorStop(1,'#233129');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='#b6d2a827';ctx.lineWidth=1.1;
 for(let i=-12;i<=12;i++){let q=i*.35;for(const line of [[[q,-3,0],[q,3,0]],[[-4,q,0],[4,q,0]]]){path(line.map(project));ctx.stroke()}}
 const pile=sofa(layout), objs=[]; const eng=show?ease((p-.12)/.72):1, lid=show?ease((p-.06)/.68):1;
 pile.forEach(([x,y,d,arm],i)=>{
  const N=1-eng, t=i-1, floating=show?((1-lid)*(.55+i*.16)):0, middle=i!==2||layout!=='pair';
  x+=t*N*.66; y+=((i%2)-.45)*N*.29;
  const shape=(cx,cy,cz,s,c,fac=1)=>{
   const surface=meshes(s), C=[cx,cy,cz];
   surface.forEach(({f,n})=>{
    if(dot(n,ahead)<-.045)return;
    const pts=f.map(p=>project(p.map((v,i)=>v+C[i]))), depth=pts.reduce((s,q)=>s+q[2],0)/4;
    const brightness=(.73+Math.max(0,dot(lit,n))*.36)*fac;
    const tones=c.map((x,i)=>Math.round(clamp(x*brightness,0,255)));
    objs.push({pts,depth,fill:'rgb('+tones.join(',')+')'});
   });
  };
  const col=fabrics[material].rgb, feet=[81,54,36];
  // Bases settle, then upholstery and backs lower into their real footprints.
  shape(x,y,.229,[1.15,d,.30],col,.86);
  shape(x+(arm?.111:0),y-.022,.442+floating,[arm?.885:1.105,d-.08,.218],col,1.02);
  if(middle)shape(x,.507+(y-.02)*N*.3,.75+floating*.83,[1.11,.365,.505],col,.96);
  if(arm)shape(x-.477,y-.082,.67+floating*.69,[.225,.75,.34],col,.91);
  for(const off1 of [-.41,.41])for(const off2 of [-.35,.35])shape(x+off1,y+off2*d,.083,[.12,.14,.128],feet,.94);
  const g=project([x,y,0]);ctx.save();ctx.translate(g[0],g[1]);ctx.rotate(-.14*Y);const sh=ctx.createRadialGradient(0,0,3,0,0,106);sh.addColorStop(0,'#0f1a13c9');sh.addColorStop(1,'#14211600');ctx.scale(1.27,.43);ctx.fillStyle=sh;ctx.fillRect(-105,-105,210,210);ctx.restore();
 });
 objs.sort((a,b)=>a.depth-b.depth).forEach(({pts,fill})=>{path(pts);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=fill;ctx.lineWidth=.69;ctx.stroke()});
 // Final drafting marks indicate overall width without overlapping the model.
 if(p>.78||!show){
  const l=project([layout==='pair'?-1.44:-1.77,-1.34,0]),r=project([layout==='pair'?1.16:1.77,-1.34,0]);
  ctx.strokeStyle='#d4e3b855';ctx.fillStyle='#e4efce';ctx.lineWidth=1.15;
  ctx.beginPath();ctx.moveTo(l[0],l[1]);ctx.lineTo(r[0],r[1]);ctx.stroke();
  for(const q of [l,r]){ctx.beginPath();ctx.moveTo(q[0]-2,q[1]-5);ctx.lineTo(q[0]+2,q[1]+5);ctx.stroke()}
  ctx.font='600 15px system-ui';ctx.textAlign='center';ctx.fillText(layouts[layout].n+' cm',(l[0]+r[0])/2,(l[1]+r[1])/2+18);
 }
}
let busy=0, mode='scroll', last=-1, userP=0;
function tick(){
 busy=0;
 let p=mode==='manual'?userP:preference.matches?1:clamp(-rail.getBoundingClientRect().top/(rail.offsetHeight-must('.tour-frame').offsetHeight||1));
 if(Math.abs(p-last)<.003)return;last=p;slider.value=Math.round(p*100);
 const a=p<.23?0:p<.52?1:p<.82?2:3;
 must('#phase-number').textContent='0'+(a+1);must('#phase-caption').textContent=['Xem thớ vải và đường may','Đặt đệm vào đế','Ghép mô-đun cạnh nhau','Lùi lại xem toàn bộ ghế'][a];slider.setAttribute('aria-valuetext',must('#phase-caption').textContent);
 render(orbit,'chaise','moss',p,true);
}
const queue=()=>{if(!busy)busy=requestAnimationFrame(tick)};
slider.addEventListener('input',()=>{mode='manual';userP=slider.value/100;follow.hidden=preference.matches;queue()});
follow.addEventListener('click',()=>{mode='scroll';follow.hidden=true;slider.focus();queue()});
addEventListener('scroll',()=>{if(mode==='scroll')queue()},{passive:true});addEventListener('resize',()=>{last=-1;queue()},{passive:true});
preference.addEventListener('change',()=>{mode='scroll';follow.hidden=true;last=-1;queue()});
function configurator(){
 const l=must('input[name=layout]:checked').value,f=must('input[name=fabric]:checked').value,o=layouts[l];
 render(cfg,l,f,1,false);cfg.setAttribute('aria-label',o.name+', vải '+fabrics[f].name+', ngang '+o.n+' cm, sâu '+o.d+' cm');
 const plan=must('#plan');let rects=sofa(l).map(([x,y,d],i)=>'<rect x="'+(150+x*55-30.8)+'" y="'+(48-y*24-d*12)+'" width="61.6" height="'+d*24+'" rx="5" fill="rgb('+fabrics[f].rgb.join(',')+')" stroke="#e4e9d8"/><path d="M'+(150+x*55-25)+' '+(48-y*24-d*12+5)+'h50" stroke="#f5f3de" opacity=".44"/>').join('');
 plan.innerHTML=rects+'<path d="M51 95H249m-198-4v8m198-8v8" stroke="#dbe6c781"/><text x="150" y="108" text-anchor="middle" fill="#e8f2d1" font-size="10">'+o.n+' × '+o.d+' cm</text>';
 must('#measure').textContent=o.n+' × '+o.d+' cm';must('#quote').textContent=(o.price+fabrics[f].price).toLocaleString('vi-VN')+' ₫';
}
must('.builder-form').addEventListener('change',configurator);
configurator();queue();
})();
