/* Mono Lab/Gom: original meshes and true XYZ camera paths; no external 3-D engine. */
(function(root){
'use strict';
const pi=Math.PI,tw=2*pi,W=896,H=504,
 c=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),mx=(a,b,t)=>a+(b-a)*t,e=t=>{t=c(t);return t*t*(3-2*t)},
 add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),scl=(a,k)=>a.map(v=>v*k),
 dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cr=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d],unit=a=>scl(a,1/(Math.hypot(...a)||1));
const col=(hex,k)=>'#'+[1,3,5].map(i=>Math.round(c(parseInt(hex.slice(i,i+2),16)*k,0,255)).toString(16).padStart(2,'0')).join('');
const line=(o,p,c,w=1)=>o.push({type:'line',p,c,w}),face=(o,p,c)=>o.push({type:'face',p,c});
function join(o,a,b,col){for(let j=0;j<a.length;j++){const i=(j+1)%a.length;face(o,[a[j],a[i],b[i],b[j]],col)}}
function box(o,[x,y,z],[a,b,d],col,r=0){
 const co=Math.cos(r),si=Math.sin(r),p=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([i,j,k])=>[x+i*a*co+k*d*si,y+j*b,z-i*a*si+k*d*co]);
 for(const ids of [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[0,1,5,4],[3,7,6,2]])face(o,ids.map(i=>p[i]),col);
}
function platter(o,r,y,h,color){
 const p=Array.from({length:32},(_,i)=>[r*Math.cos(tw*i/32),y+h/2,r*Math.sin(tw*i/32)]);
 face(o,p.slice().reverse(),color);join(o,p,p.map(v=>[v[0],y-h/2,v[2]]),color);
}
function ear(o,x,y,d,stacks,n=28,reverse=false){
 const p=stacks.map(([dist,r])=>Array.from({length:n},(_,i)=>[x+d*dist,y+r*Math.cos(tw*i/n),r*.84*Math.sin(tw*i/n)]));
 for(let i=0;i<p.length-1;i++)join(o,(d<0)!==reverse?p[i+1]:p[i],(d<0)!==reverse?p[i]:p[i+1],stacks[i][2]);
}
function arc(o,a,b,n,f,c){
 let q;for(let i=0;i<=n;i++){const p=f(mx(a,b,i/n));if(q)join(o,p,q,c);q=p;}face(o,f(a),c);face(o,f(b).slice().reverse(),c);
}
function mono(o,t,m){
 const accent=['#e7a655','#d1b597','#98c8b9'][m],between=e((t-.18)/.77),metal='#ba936a';
 platter(o,2.29,.066,.16,'#302729');platter(o,2.11,.165,.038,'#4b3b38');
 arc(o,0,pi,32,v=>{const a=Math.cos(v),b=Math.sin(v);return [[1.86*a,1.60+2.39*b,.34],[1.63*a,1.60+2.14*b,.34],[1.63*a,1.60+2.14*b,-.34],[1.86*a,1.60+2.39*b,-.34]]},'#614c44');
 arc(o,.22,pi-.22,24,v=>{const a=Math.cos(v),b=Math.sin(v);return [[1.65*a,1.59+2.18*b,.39],[1.48*a,1.59+1.95*b,.32],[1.48*a,1.59+1.95*b,-.32],[1.65*a,1.59+2.18*b,-.39]]},'#332c2c');
 for(let d of [-1,1]){
  const x=d*1.70,y=1.44;
  ear(o,x,y,d,[[-.34,.56,'#221f1f'],[-.25,.84,'#4b3a34'],[.15,.91,'#6a5349'],[.34,.80,'#a67d60'],[.37,.67,'#aa8566'],[.37,0]]);
  ear(o,x,y,d,[[-.35,.69,'#403032'],[-.45,.80,'#574842'],[-.62,.73,'#433737'],[-.73,.61,'#291e20'],[-.73,.39,'#302221'],[-.58,.35,'#171315'],[-.56,0]],28,true);
  for(const z of [-.53,.53]){
   box(o,[d*1.79,2.07,z*.67],[.10,.40,.044],metal,d*.10);
   box(o,[d*1.80,1.82,z],[.13,.08,.07],'#7d614e',d*.12);
  }
  if(d===-1){
   ear(o,x,y,d,[[.374,.53,'#635044'],[.40,.66,'#a4805b'],[.48,.61,'#745243'],[.49,0]]);
   continue;
  }
  // Separately modelled speaker plate and shell along local X, each with real depth.
  const a=.40+between*.33,b=.45+between*1.15;
  ear(o,x,y,d,[[a-.065,.62,'#67534c'],[a+.035,.65,metal],[a+.09,.56,'#b68968'],[a+.10,.46,'#524339'],[a+.054,.32,'#725140'],[a+.027,0]],32);
  const ring=(rr,xx,co,w)=>line(o,Array.from({length:33},(_,j)=>[xx,y+rr*Math.cos(tw*j/32),rr*.84*Math.sin(tw*j/32)]),co,w);
  ring(.53,x+a+.102,'#b48f68',1.12);
  ring(.335,x+a+.074,accent,2);
  for(let i=0;i<14;i++){
   const th=tw*i/14;line(o,[[x+a+.101,y+Math.cos(th)*.40,Math.sin(th)*.34],[x+a+.101,y+Math.cos(th)*.53,Math.sin(th)*.45]],'#e0ae7a',1);
  }
  ear(o,x,y,d,[[b-.03,.64,'#634e43'],[b+.02,.71,'#ad8866'],[b+.10,.67,'#8e6b53'],[b+.11,.51,'#694a40'],[b+.103,.44,'#463530'],[b-.025,.42,'#2e221f'],[b-.041,.59]],32);
  ring(.595,x+b+.114,'#d5b486',1.1);
 }
}
function envelope(o,x,y,z,paint,r=0,s=1){
 const a=.81*s,b=.49*s,co=Math.cos(r),si=Math.sin(r);
 const L=(u,v)=>[x+u*co+v*si,y+.029,z-u*si+v*co];
 box(o,[x,y,z],[a,.026,b],paint,r);
 line(o,[L(-a,.35*s),L(0,-.23*s),L(a,.35*s)],'#442e247c',.86);
 line(o,[L(a,-b),L(0,.02*s),L(-a,-b)],'#fff5c799',.86);
}
function gom(o,t,mode,money){
 box(o,[0,-.28,0],[4.18,.26,2.25],'#264335');
 box(o,[0,.006,0],[4.17,.025,2.24],'#577964');
 // Resolve the large desk separately before local object faces so its centre's depth never occludes a near end of a paper stack.
 for(let j=0;j<13;j++)line(o,[[-4.15,.036,-2.08+j*.33],[4.15,.036,-2.08+j*.33]],'#31574470',.66);
 o.forEach((v,i)=>v.base=v.type==='line'?44:57-i*.001);
 for(let j=0;j<3;j++){
  const term=[6,12,24][j],x=(j-1)*2.57,z=(j-1)*.29,q=mode===j;
  const y=.162+(q?.13+.11*t:0),edge=q?'#bdad83':'#648575';
  box(o,[x,y-.048,z],[1.08,.063,.83],q?'#b1a277':'#769282');
  box(o,[x,y+.019,z],[1.025,.023,.79],q?'#c3b180':'#527064');
  for(let s of [-1,1]){
   box(o,[x+s*1.05,y+.067,z],[.032,.13,.835],edge);box(o,[x,y+.067,z+s*.812],[1.05,.13,.023],edge);
  }
  const height=.066+money*term*.0047, layers=Math.round(3+height*9);
  for(let i=0;i<layers;i++){
   const ink=(q?['#cbaa76','#dfc097','#ead2a9']:['#a4b6a3','#c9d6b6','#afc2af'])[i%3];
   box(o,[x+Math.sin(i*.71)*.016,y+.047+(i+.5)*height/layers,z],[.74,height/layers*.36,.442],ink,j*.026);
  }
  const top=y+.066+height;envelope(o,x,top,z,q?'#deb06f':'#a7b89e',j*.026);
  box(o,[x+.41,top+.034,z-.233],[.142,.015,.061],q?'#9b6a49':'#758c6b',j*.026);
  box(o,[x,y+.10,z+.848],[.53,.083,.016],q?'#ac8b58':'#335247');
  o.push({type:'tag',p:[[x,y+.099,z+.867]],c:q?'#29281e':'#eff1d9',s:term+' THÁNG'});
  if(q){
   line(o,[[x+1.13,y+.095,z+.586],[x+1.13,top+.052,z+.586]],'#f1c57d',1.7);
   for(const Y of [y+.095,top+.052])line(o,[[x+1.068,Y,z+.586],[x+1.20,Y,z+.586]],'#f1c57d',1.4);
  }
 }
 box(o,[.82,.078,-1.20],[1.13,.039,.48],'#78957e',-.13);
 box(o,[.89,.13,-1.24],[1.02,.024,.417],'#c4c5a6',-.13);
 for(let j=0;j<6;j++)line(o,[[.22,.155,-1.53+j*.106],[1.55,.155,-1.35+j*.106]],'#6d847177',.73);
 box(o,[.73,.177,-.99],[.59,.019,.013],'#e8bd85',.42);
 envelope(o,-2.36,.095,1.48,'#759883',.18,.68);
 box(o,[-.57,.08,1.49],[.62,.032,.32],'#3c6050',-.16);
}
const palette={mono:['#171415','#5f4238','#241c1b','#e6bf93'],gom:['#15362a','#4c785e','#182e25','#eeddb0']};
function picture(id,t,mode=1,money=2){
 t=c(t);mode=c(+mode||0,0,2);money=c(+money||2,1,10);
 const a=id==='mono'?mx(.26,1.49,e(t)):mx(-.53,.56,e(t)),s=id==='mono'?mx(8.7,7.9,t):8.8;
 const eye=[Math.sin(a)*s,id==='mono'?mx(4.85,3.07,t):mx(8.15,4.90,t),Math.cos(a)*s];
 const target=id==='mono'?[mx(-.22,1.39,t),mx(2.00,1.57,t),0]:[mx(-.11,.17,t)+(mode-1)*.81*e(t),.36,mx(-.02,.20,t)];
 const f=id==='mono'?780:930, F=unit(sub(target,eye)),R=unit(cr(F,[0,1,0])),U=cr(R,F);
 const project=p=>{const v=sub(p,eye),d=dot(v,F);return d>.12?[W/2+dot(v,R)*f/d,H/2-dot(v,U)*f/d,d]:null};
 const o=[];id==='mono'?mono(o,t,mode):gom(o,t,mode,money);
 const out=[], light=unit([-2,6,4]);
 for(const item of o){
  let fill=item.c;
  if(item.type==='face'){
   const n=cr(sub(item.p[1],item.p[0]),sub(item.p[2],item.p[0]));
   if(dot(n,sub(eye,item.p[0]))<=0)continue;
   fill=col(fill,.55+.57*Math.max(0,dot(unit(n),light)));
  }
  const v=item.p.map(project);if(v.includes(null))continue;
  out.push({...item,v,c:fill,z:(item.base||0)+v.reduce((s,e)=>s+e[2],0)/v.length-(item.type==='face'?0:.035)});
 }
 out.sort((a,b)=>b.z-a.z);
 return {id,t,mode,money,out, eye:eye.map(v=>v.toFixed(2)).join(',')};
}
function draw(ctx,p){
 const [edge,hot,low,ink]=palette[p.id],bg=ctx.createRadialGradient(525,149,15,448,232,555);
 bg.addColorStop(0,hot);bg.addColorStop(.71,edge);bg.addColorStop(1,low);ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 ctx.fillStyle=ink;ctx.globalAlpha=.13;for(let j=24;j<H;j+=24)for(let k=24;k<W;k+=24)ctx.fillRect(k,j,1,1);ctx.globalAlpha=1;
 for(const x of p.out){
  if(x.type==='tag'){ctx.font='700 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=x.c;ctx.fillText(x.s,x.v[0][0],x.v[0][1]);continue;}
  ctx.beginPath();x.v.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));
  if(x.type==='face'){ctx.closePath();ctx.fillStyle=x.c;ctx.fill();ctx.lineWidth=.44;}else{ctx.lineWidth=x.w;}
  ctx.strokeStyle=x.c;ctx.stroke();
 }
}
function svg(p,poster=false){
 const [low,hot,edge,ink]=palette[p.id],fp=n=>n.toFixed(1),pts=v=>v.map(a=>fp(a[0])+','+fp(a[1])).join(' ');
 const shape=p.out.map(k=>k.type==='face'?'<polygon points="'+pts(k.v)+'" fill="'+k.c+'" stroke="'+k.c+'" stroke-width=".5"/>':k.type==='line'?'<polyline points="'+pts(k.v)+'" fill="none" stroke="'+k.c+'" stroke-width="'+k.w+'"/>':'<text x="'+fp(k.v[0][0])+'" y="'+fp(k.v[0][1]+4)+'" fill="'+k.c+'" text-anchor="middle" font-size="12">'+k.s+'</text>').join('');
 const is=p.id==='mono';
 const sub=is?['TRẦM','CÂN BẰNG','GIỌNG NÓI'][p.mode]:p.money+' TRIỆU / THÁNG · '+p.money*[6,12,24][p.mode]+' TRIỆU';
 const head=is?'MONO / LAB':'GOM.';
 const caption=is?'M–1 / BÊN TRONG CỦ TAI':'SỔ GÓP / KHÔNG TÍNH LÃI';
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" font-family="DejaVu Sans,sans-serif"><defs><radialGradient id="bg" cx="57%" cy="33%" r="68%"><stop offset="0" stop-color="'+hot+'"/><stop offset=".72" stop-color="'+low+'"/><stop offset="1" stop-color="'+edge+'"/></radialGradient><pattern id="g" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="'+ink+'" opacity=".16"/></pattern></defs><rect width="100%" height="100%" fill="url(#bg)"/><rect width="100%" height="100%" fill="url(#g)"/>'+shape+(poster?'<g fill="'+ink+'" font-weight="700"><path d="M28 62V28H62M834 476h34v-34" fill="none" stroke="'+ink+'"/><text x="46" y="51" font-size="16" letter-spacing="2.2">'+head+'</text><text x="46" y="446" font-size="12" letter-spacing="1.1">'+caption+'</text><text x="46" y="471" font-size="16">'+sub+'</text></g>':'')+'</svg>';
}
if(typeof module==='object'&&module.exports){module.exports={picture,svg,draw,W,H};return;}
const configs={
 mono:{label:'MONO / LAB · M–1',head:'Bên trong một củ tai nghe',lead:'Theo góc máy từ toàn bộ khung tới mặt màng loa. Chọn cấu hình để xem vùng tương ứng trên đồ thị; mẫu không phát âm thanh.',names:['Trầm','Cân bằng','Giọng nói'],notes:['Đồ thị nhấn phần tần số thấp.','Đồ thị giữ điểm nhấn ở quãng giữa.','Đồ thị đẩy điểm nhấn lên phía cao hơn.'],alt:'Mô hình 3D tai nghe trùm đầu, có vành đệm, vỏ và màng loa tách lớp.',cam:['Thấy cả khung tai nghe','Màng loa và vành đệm']},
 gom:{label:'GOM. · BA MỐC',head:'Từ khoản góp tới chồng phong bì',lead:'Mỗi khay ứng với một kỳ hạn. Đổi số tiền để so ba chồng phong bì; đây là phép nhân, không có lãi hay giao dịch.',names:['6 tháng','12 tháng','24 tháng'],alt:'Mô hình 3D ba khay giấy theo kỳ hạn 6, 12 và 24 tháng. Chồng phong bì cao hơn khi tổng tiền lớn hơn.',cam:['Thấy cả ba khay','Nhìn sát các lớp phong bì']}
};
const mediaBase=new URL('pilot-media/',document.currentScript.src).href;
const registry=root.LynxSceneModules ||= Object.create(null);
for(const [id,cfg] of Object.entries(configs))registry[id]=(frame,d,view,allow)=>{
 const range=frame.querySelector('input[type=range]'), source=[...frame.querySelectorAll('button[data-select]')],themes=['Theo cuộn','Toàn cảnh','Cận cảnh'];
 let dead=false,inView=false,raf=0,last=0,t=0,desired=0,mode=1,amount=2,hold=-1,painted='',wasAllowed=allow();
 const el=document.createElement('section');
 el.className='mg-camera';
 el.setAttribute('aria-labelledby','mg-camera-title-'+id);
 el.dataset.mgCamera=id;
 el.innerHTML='<header class="mg-top"><div><p>'+cfg.label+'</p><h2 id="mg-camera-title-'+id+'">'+cfg.head+'</h2></div><p>'+cfg.lead+'</p></header><figure class="mg-view"><img alt="" width="'+W+'" height="'+H+'" src="'+mediaBase+id+'-cam/still.webp"><canvas width="'+W+'" height="'+H+'" role="img" aria-label="'+cfg.alt+'"></canvas><figcaption><span data-mg-caption></span><small data-mg-angle></small></figcaption></figure><div class="mg-panel"><div class="mg-group" role="group" aria-label="'+(id==='mono'?'Cấu hình âm thanh':'Kỳ hạn góp')+'">'+cfg.names.map((s,i)=>'<button type="button" data-mg-mode="'+i+'" aria-pressed="false">'+s+'</button>').join('')+'</div><div class="mg-group" role="group" aria-label="Góc máy">'+themes.map((s,i)=>'<button type="button" data-mg-angle-choice="'+(i-1)+'" aria-pressed="'+(i===0)+'">'+s+'</button>').join('')+'</div>'+(id==='gom'?'<div class="mg-monthly" role="group" aria-label="Số tiền mỗi tháng"><button type="button" data-mg-step="-1" aria-label="Giảm một triệu">−</button><strong data-mg-amount></strong><button type="button" data-mg-step="1" aria-label="Tăng một triệu">+</button></div>':'')+'</div><p class="mg-status" data-mg-note aria-live="polite"></p>';
 frame.closest('.presentation').after(el);
 const can=el.querySelector('canvas'),ctx=can.getContext('2d',{alpha:false}),cap=el.querySelector('[data-mg-caption]'),angle=el.querySelector('[data-mg-angle]'),note=el.querySelector('[data-mg-note]');
 const steps=[...el.querySelectorAll('[data-mg-step]')],modes=[...el.querySelectorAll('[data-mg-mode]')],angles=[...el.querySelectorAll('[data-mg-angle-choice]')];
 const reduced=root.matchMedia('(prefers-reduced-motion: reduce)');
 function calc(){
  mode=c(Number(frame.dataset.choice||1),0,2);amount=range?Number(range.value):2;
  modes.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===mode)));
  steps.forEach(b=>{b.disabled=Number(b.dataset.mgStep)<0?amount<=1:amount>=10;});
  const val=id==='mono'?cfg.names[mode]:amount*[6,12,24][mode]+' triệu đồng';
  const next=id==='mono'?cfg.notes[mode]:amount+' triệu × '+[6,12,24][mode]+' tháng = '+amount*[6,12,24][mode]+' triệu đồng. Không tính lãi.';
  if(cap.textContent!==val)cap.textContent=val;
  if(note.textContent!==next)note.textContent=next;
  if(steps.length)el.querySelector('[data-mg-amount]').textContent=amount+' triệu/tháng';
  el.dataset.mgMode=String(mode);el.dataset.mgAmount=String(amount); if(id==='gom')el.dataset.mgTotal=String(amount*[6,12,24][mode]);
 }
 function paint(){
  const snap=Math.round(t*84)/84, key=[snap,mode,amount].join('/');
  if(key===painted)return;
  if(ctx){const p=picture(id,snap,mode,amount);draw(ctx,p); el.dataset.mgEye=p.eye;el.classList.add('mg-ready');}
  angle.textContent=cfg.cam[snap<.48?0:1];
  el.dataset.mgPosition=snap.toFixed(3);painted=key;
 }
 function scrollEvent(){if(inView)schedule();}
 function schedule(){if(!dead&&!raf)raf=root.requestAnimationFrame(tick);}
 function seek(){
  if(hold!==-1){desired=hold;return;}
  if(!allow()){desired=.13;return;}
  const box=el.querySelector('.mg-view').getBoundingClientRect(),vh=root.innerHeight;
  const through=c((vh*.86-box.top)/(vh*.64+box.height*.34));
  desired=id==='mono'?c(.06+.73*through+[-.035,.06,.20][mode]):c(.06+.80*through+[-.04,.065,.19][mode]);
 }
 function tick(now){
  raf=0;if(dead||document.hidden)return;
  if(!inView&&painted)return;
  seek();const still=!allow();const gap=desired-t;
  if(still||Math.abs(gap)<.005)t=desired;else t+=gap*.19;
  if(now-last>30||Math.abs(desired-t)<.005||still){paint();last=now;}
  if(Math.abs(desired-t)>=.005&&!still)schedule();
 }
 function onMotion(){
  if(allow()===wasAllowed)return;
  wasAllowed=allow();
  if(!wasAllowed&&hold===-1){seek();t=desired;paint();}
  schedule();
 }
 function change(ev){
  const b=ev.target.closest('button');if(!b||!el.contains(b))return;
  if(b.hasAttribute('data-mg-mode')){source[Number(b.dataset.mgMode)]?.click();}
  if(b.hasAttribute('data-mg-angle-choice')){
   hold=Number(b.dataset.mgAngleChoice);angles.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  }
  if(b.hasAttribute('data-mg-step')&&range){
   range.value=String(c(Number(range.value)+Number(b.dataset.mgStep),1,10));
   range.dispatchEvent(new Event('input',{bubbles:true}));
  }
  calc();if(!allow()){seek();t=desired;paint();}schedule();
 }
 function input(){calc();if(!allow()){seek();t=desired;paint();}schedule();}
 const visibility=new IntersectionObserver(([x])=>{inView=x.isIntersecting;if(inView)schedule();else if(raf){root.cancelAnimationFrame(raf);raf=0;}},{rootMargin:'42px 0px'});
 const mutation=new MutationObserver(records=>{if(records.some(x=>x.target===frame))input();if(records.some(x=>x.target===document.documentElement))onMotion();});
 mutation.observe(frame,{attributes:true,attributeFilter:['data-choice']});
 mutation.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 calc();t=.13;paint();
 visibility.observe(el.querySelector('.mg-view'));root.addEventListener('scroll',scrollEvent,{passive:true});root.addEventListener('resize',schedule);root.addEventListener('pageshow',schedule);
 document.addEventListener('visibilitychange',schedule);reduced.addEventListener('change',onMotion);el.addEventListener('click',change);range?.addEventListener('input',input);
 return ()=>{dead=true;if(raf)root.cancelAnimationFrame(raf);visibility.disconnect();mutation.disconnect();root.removeEventListener('scroll',scrollEvent);root.removeEventListener('resize',schedule);root.removeEventListener('pageshow',schedule);document.removeEventListener('visibilitychange',schedule);reduced.removeEventListener('change',onMotion);el.removeEventListener('click',change);range?.removeEventListener('input',input);el.remove();};
};
})(typeof window==='object'?window:null);
