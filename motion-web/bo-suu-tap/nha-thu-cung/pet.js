(()=>{'use strict';
const $=s=>document.querySelector(s),NS='http://www.w3.org/2000/svg',kep=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),em=x=>{x=kep(x);return x*x*(3-2*x)};
const it=matchMedia('(prefers-reduced-motion:reduce)').matches;
const tao=(t,a,cha)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);cha&&cha.append(e);return e};
const LONG=['#9a3b16','#3b2a24','#d98a35'],TAI=['#6d2509','#211612','#b0661b'];
/* Đầu, chân, mông vẽ theo thân dày 100 đơn vị, mặt quay về bên phải */
const dau=(m,t)=>`<g class="dau"><path d="M-46 -48C-20 -84 34 -104 72 -84C96 -72 112 -50 142 -42C172 -36 186 -26 184 -10C182 6 160 10 136 10C96 12 70 26 40 40C10 54 -30 52 -46 50Z" fill="${m}"/><path d="M92 6C120 14 160 12 178 0C170 16 140 24 110 20Z" fill="${t}"/><path class="luoi" d="M118 14c4 30 30 30 30 4z" fill="#ff7f8e"/><ellipse cx="180" cy="-24" rx="17" ry="14" fill="#1c0d07"/><g class="mat"><circle cx="82" cy="-50" r="12" fill="#fff"/><circle class="ng" cx="85" cy="-49" r="7.5" fill="#1c0d07"/></g><path class="nham" d="M68 -48q13 10 26 0" stroke="#1c0d07" stroke-width="6" fill="none" stroke-linecap="round" opacity="0"/><path class="tai" d="M26 -84C-14 -88 -40 -40 -36 18C-34 50 6 52 18 20C28 -10 50 -44 26 -84Z" fill="${t}"/><path d="M-62 -52h24v104h-24z" fill="#232a63"/><circle cx="-50" cy="62" r="13" fill="#ffd24f"/></g>`;
const chan=(m)=>`<path d="M-18 0h36v62c22 0 30 10 30 24h-66z" fill="${m}"/>`;
const mong=(m)=>`<g class="duoi"><path d="M-34 -22C-80 -40 -100 -84 -96 -128" stroke="${m}" stroke-width="22" fill="none" stroke-linecap="round"/></g><circle r="50" fill="${m}"/>`;

const svg=$('#cho'),lan=[...document.querySelectorAll('.lan')];
let P=[],S=0,khuc=[],moc=[],B=100,nhan=[],mang=null,bien=null;
const DAY=[0,.74,.79,.86,.84,.77,.82];
/* Ảnh tròn nằm giữa vòng thân, mép ảnh giấu dưới thân */
function datVong(s,i,x,y,r){const l=lan[i].getBoundingClientRect(),e=$(s).style;e.left=x-r+'px';e.top=y-r-l.top-scrollY+'px';e.width=e.height=2*r+'px'}
/* Đường đi: chạy ngang trong từng làn, vòng xuống ở hai mép */
function dung(){svg.innerHTML='';const W=document.documentElement.clientWidth,nho=W<761;B=nho?50:W<1200?84:104;const R=nho?70:150,mep=nho?-B*1.9:Math.min(100,W*.075),H=innerHeight,top=scrollY;
 const y=[0];lan.forEach((l,i)=>{const r=l.getBoundingClientRect();y.push(r.top+top+r.height*DAY[i+1]-B*1.32)});
 svg.setAttribute('height',document.documentElement.scrollHeight-$('footer').offsetHeight);
 const q=[];const den=(x,yy)=>{const a=q[q.length-1],d=Math.hypot(x-a[0],yy-a[1]),n=Math.max(1,Math.ceil(d/6));for(let i=1;i<=n;i++)q.push([a[0]+(x-a[0])*i/n,a[1]+(yy-a[1])*i/n])};
 const cung=(cx,cy,r,a,b,r2=r,dx=0)=>{const n=Math.ceil(Math.abs(b-a)*Math.max(r,r2)/6);for(let i=1;i<=n;i++){const k=i/n,g=a+(b-a)*k,rr=r+(r2-r)*k;q.push([cx+dx*k+Math.cos(g)*rr,cy+Math.sin(g)*rr])}};
 const PI=Math.PI,nga=[];q.push([nho?W*.2:W*.15,y[1]]);nga.push([0]);
 const xuong=(ph,i,ra=0)=>{const x=ph?W-mep+ra:mep;if(ph){den(x-R,y[i]);nga[i-1][1]=q.length-1;cung(x-R,y[i]+R,R,-PI/2,0);den(x,y[i+1]-R);cung(x-R,y[i+1]-R,R,0,PI/2)}else{den(x+R,y[i]);nga[i-1][1]=q.length-1;cung(x+R,y[i]+R,R,-PI/2,-PI);den(x,y[i+1]-R);cung(x+R,y[i+1]-R,R,PI,PI/2)}nga.push([q.length-1])};
 xuong(1,1);xuong(0,2);
 {const cx=W*(nho?.56:.64),r=nho?122:W<1200?190:225,d=nho?14:40;den(cx,y[3]);cung(cx,y[3]-r,r,PI/2,PI/2-2*PI,r,d);datVong('.anh-chay',2,cx+d/2,y[3]-r,r)}
 xuong(1,3);
 {const cx=W*(nho?.5:.44),r=nho?122:W<1200?200:245,r2=nho?104:W<1200?172:212;den(cx,y[4]);cung(cx,y[4]-r,r,PI/2,PI/2+4*PI,r2,0);datVong('.anh-ngu',3,cx,y[4]-r,r2);meo.c=[q.length-1-Math.ceil(4*PI*r/6),q.length-1];{const a=q[q.length-1],x2=cx-(nho?130:345),n=60;for(let i=1;i<=n;i++){const k=i/n;q.push([a[0]+(x2-a[0])*k,a[1]+(y[4]-a[1])*em(k)])}}}
 xuong(0,4);xuong(1,5,nho?0:mep+B*1.9);den(W*(nho?.6:.72),y[6]);nga[5][1]=q.length-1;
 P=[];let s=0;const luy=[0];for(let i=1;i<q.length;i++)luy.push(s+=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));S=s;
 for(let d=0,i=0;d<=S;d+=6){while(i<q.length-2&&luy[i+1]<d)i++;const k=(d-luy[i])/((luy[i+1]-luy[i])||1);P.push([q[i][0]+(q[i+1][0]-q[i][0])*k,q[i][1]+(q[i+1][1]-q[i][1])*k])}
 const ngan=B*3.1;moc=[[0,ngan]];nga.forEach((n,i)=>{const yy=y[i+1];if(i)moc.push([yy-H*(nho?1.02:i===2||i===3?.98:.9),luy[n[0]]]);/* điện thoại: đi hết làn chậm hơn để đầu chó ở lại trên màn, đoạn vòng ngoài mép thì lướt nhanh */moc.push([yy-H*(i===5?.62:nho?.1:i===0?.52:.34),luy[n[1]]])});
 const cuoi=document.documentElement.scrollHeight-H;moc.forEach(m=>m[0]=Math.min(Math.max(0,m[0]),cuoi-40));for(let i=1;i<moc.length;i++){moc[i][0]=Math.max(moc[i][0],moc[i-1][0]+1);moc[i][1]=Math.max(moc[i][1],moc[i-1][1])}
 mang=tao('g',{},svg);bien=[0,0].map(()=>tao('g',{},svg));khuc=[];const L=nho?300:600;
 for(let a=0;a<S;a+=L){const b=Math.min(S,a+L),i0=Math.floor(a/6),i1=Math.min(P.length-1,Math.ceil(b/6)+1);khuc.push({a:i0*6,b:i1*6,e:tao('polyline',{points:P.slice(i0,i1+1).map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' '),fill:'none',stroke:LONG[0],'stroke-width':B,'stroke-linejoin':'round',visibility:'hidden'},mang),t:''})}
 nhan=[];const nhoW=nho;const chu=['07:45','08:30','09:15','11:00','13:00','14:30','15:30','16:30'];const cho=[[0,.62],[1,.2],[1,nhoW?.9:.86],[2,.16],[3,.12],[3,.93],[4,.5],[5,.4]];
 chu.forEach((c,i)=>{const n=nga[cho[i][0]],s=luy[n[0]]+(luy[n[1]]-luy[n[0]])*cho[i][1],p=diem(s);let g=p[2]*180/PI;if(Math.cos(p[2])<0)g+=180;const e=tao('text',{class:'nhan-gio','text-anchor':'middle',dy:'.36em',transform:`translate(${p[0]} ${p[1]}) rotate(${g})`,opacity:0},mang);e.textContent=c;nhan.push({s,e,x:p[0],y:p[1]})});
 const k=B/100;bien[0].innerHTML=`<g class="c3"></g><g class="c4"></g><g class="m"></g>`;bien[1].innerHTML=`<g class="c1"></g><g class="c2"></g><g class="d"></g>`;
 for(const c of ['c1','c2','c3','c4'])svg.querySelector('.'+c).innerHTML=`<g class="x">${chan(c==='c1'||c==='c3'?TAI[0]:LONG[0])}</g>`;svg.querySelector('.m').innerHTML=mong(LONG[0]);svg.querySelector('.d').innerHTML=dau(LONG[0],TAI[0]);
 svg.insertBefore(bien[0],mang);svg.insertBefore(bien[1],mang);svg.append(svg.querySelector('.d'));svg.append(svg.querySelector('.m'));
 const m=$('.meo'),r4=lan[3].getBoundingClientRect(),py=y[4]-r4.top-top;const mx=W*.73,mh=nho?86:174;m.style.left=mx+'px';m.style.top=py-B/2-mh*.74+'px';meo.ha=r4.height*DAY[4]-(py-B/2)-mh*.02;for(let i=Math.floor(luy[nga[3][0]]/6);i<P.length;i++)if(P[i][0]<mx+mh*.9){meo.s=i*6;break}meo.c=meo.c.map(i=>luy[i]);meo.n=luy[nga[3][0]]+(luy[nga[3][1]]-luy[nga[3][0]])*.45;meo.y=s1>meo.s?0:meo.ha;
 K={d:svg.querySelector('.d'),m:svg.querySelector('.m'),c:['c1','c2','c3','c4'].map(c=>svg.querySelector('.'+c)),tai:svg.querySelector('.d .tai'),mat:svg.querySelector('.d .mat'),nham:svg.querySelector('.d .nham'),ng:svg.querySelector('.d .ng'),duoi:svg.querySelector('.m .duoi'),luoi:svg.querySelector('.d .luoi'),k};cu=[-1,-1]}
let K,cu=[-1,-1];const meo={y:0,v:0,s:1e9,ha:0};
function diem(s){s=kep(s,0,S-.01);const f=s/6,i=Math.min(P.length-2,Math.floor(f)),k=f-i,a=P[i],b=P[i+1],c=P[Math.max(0,i-3)],d=P[Math.min(P.length-1,i+4)];return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,Math.atan2(d[1]-c[1],d[0]-c[0])]}
function doDai(y){let i=1;while(i<moc.length-1&&moc[i][0]<y)i++;const a=moc[i-1],b=moc[i];return a[1]+(b[1]-a[1])*kep((y-a[0])/(b[0]-a[0]||1))}
let s1=0,s0=0,lat=1,latM=1,taiG=0,taiV=0,t=0,gon=0,luc=0,sCu=0,chop=3,bx=0,by=0;
function ve(dt){t+=dt;const y=scrollY,cuoi=document.documentElement.scrollHeight-innerHeight,ngan=B*3.1,D=doDai(y);s1+=(D-s1)*(it?1:1-Math.exp(-dt*8));if(Math.abs(D-s1)<.3)s1=D;
 const thu=y>moc[moc.length-1][0]-30||y>=cuoi-170;gon=kep(gon+(thu?dt/.95:-dt/.9));const g=it?(thu?1:0):gon*gon*(3-2*gon),keo=Math.max(0,s1-ngan-B*.3);s0=keo*g;
 const v=(s1-sCu)/Math.max(dt,.001);sCu=s1;
 if(s0!==cu[0]||s1!==cu[1]){for(const k of khuc){const a=Math.max(k.a,s0),b=Math.min(k.b,s1);const c=b>a?`0 ${(a-k.a).toFixed(1)} ${(b-a).toFixed(1)} 99999`:'';if(c!==k.t){k.t=c;if(c){k.e.setAttribute('stroke-dasharray',c);k.e.setAttribute('visibility','visible')}else k.e.setAttribute('visibility','hidden')}}
  const q1=diem(s1+B*.8);for(const n of nhan){const o=n.s<s1-B*1.6&&n.s>s0+B&&Math.hypot(n.x-q1[0],n.y-q1[1])>B*2.3;if(o!==n.o){n.o=o;n.e.setAttribute('opacity',o?1:0)}}cu=[s0,s1]}
 const p=diem(s1),m=diem(s0);const huong=(a,c)=>Math.abs(Math.cos(a))<.25?c:Math.sign(Math.cos(a)),k1=it?1:1-Math.exp(-dt*12);const lh=it?2:dt/.05,q1=huong(p[2],lat>=0?1:-1),q2=huong(m[2],latM>=0?1:-1);lat+=kep(q1-lat,-lh,lh);latM+=kep(q2-latM,-lh,lh);const L=lat>=0?Math.max(lat,.45):Math.min(lat,-.45),LM=latM>=0?Math.max(latM,.45):Math.min(latM,-.45);
 const nhap=it?0:Math.sin(t*2.1)*1.4,dg=q=>q*180/Math.PI;
 K.d.setAttribute('transform',`translate(${p[0]} ${p[1]}) rotate(${dg(p[2])}) scale(${K.k} ${K.k*L}) rotate(${nhap+kep(v*.004,-5,5)})`);
 K.m.setAttribute('transform',`translate(${m[0]} ${m[1]}) rotate(${dg(m[2])}) scale(${K.k} ${K.k*LM})`);
 const ph=s1/(B*.62),buoc=kep(Math.abs(v)/160);
 [[s1-B*.62,0,0],[s1-B*1.02,Math.PI,0],[s0+B*.1,0,1],[s0+B*.52,Math.PI,1]].forEach(([s,o,sau],i)=>{const q=diem(s),l=sau?LM:L,di=sau?(gon>0&&gon<1?Math.sin(t*26+o)*32:0):Math.sin(ph+o)*30*buoc;K.c[i].setAttribute('opacity',!sau&&s1>meo.c[0]+B&&s1<meo.c[1]+B?0:1);K.c[i].setAttribute('transform',`translate(${q[0]} ${q[1]}) rotate(${dg(q[2])}) scale(${K.k} ${K.k*l}) translate(0 26) rotate(${di})`)});
 taiV+=(-taiG*60-taiV*6-v*.02*(lat>0?1:1))*dt*3;taiG=kep(taiG+taiV*dt*3,-34,46);K.tai.setAttribute('transform',`rotate(${it?0:-taiG} 12 -78)`);
 K.duoi.setAttribute('transform',`rotate(${it?0:Math.sin(t*(gon>.9?19:8))*(gon>.9?24:13)} -34 -22)`);
 chop-=dt;if(chop<-.14)chop=2+Math.random()*3;const r4=lan[3].getBoundingClientRect(),ngu=s1>meo.n&&r4.top<innerHeight*.52&&r4.bottom>innerHeight*.42,nh=ngu||chop<0&&!it;K.mat.setAttribute('opacity',nh?0:1);K.nham.setAttribute('opacity',nh?1:0);K.luoi.setAttribute('opacity',ngu?0:1);
 {const d=s1>meo.s&&s0<meo.s?0:meo.ha;meo.v+=((d-meo.y)*140-meo.v*13)*dt;meo.y=it?d:meo.y+meo.v*dt;$('.meo').style.transform=`translateY(${meo.y}px)`;$('.zz').style.visibility=ngu?'visible':'hidden'}
 const sv=svg.getBoundingClientRect(),dx=bx-p[0],dy=by-sv.top-p[1],h=Math.hypot(dx,dy)||1,c=Math.cos(-p[2]),n=Math.sin(-p[2]);K.ng.setAttribute('transform',`translate(${(dx*c-dy*n)/h*4} ${(dx*n+dy*c)/h*4*Math.sign(L)})`)}
addEventListener('pointermove',e=>{bx=e.clientX;by=e.clientY},{passive:true});

/* Bảng tính: mỗi ngày là một khúc thân */
const GOI=[['Gửi trong ngày',180,'ngày'],['Qua đêm, Hiên Nhỏ',320,'đêm'],['Qua đêm, Phòng Yên',390,'đêm']],keo=$('#keo'),dai=$('#dai'),lich=$('#lich');let ld=3,lv=0,bans=[],phieu='';
const lay=n=>+$(`[name=${n}]:checked`).value;
function dungLich(){const n=lay('ban');lich.innerHTML='';bans=[];for(let i=0;i<n;i++){const g=tao('g',{},lich);g.innerHTML=`<g class="cs">${chan(TAI[i])}</g><g class="cs">${chan(LONG[i])}</g><g class="ct">${chan(TAI[i])}</g><g class="ct">${chan(LONG[i])}</g><g class="m">${mong(LONG[i])}</g><rect class="th" fill="${LONG[i]}"/><g class="so"></g><g class="d">${dau(LONG[i],TAI[i])}</g>${i?'':'<path class="goi-y" d="M0 0h58M36 -20l22 20-22 20" fill="none" stroke="#c8401f" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>'}`;bans.push({g,x:ld,v:0})}tinh()}
function tinh(){const n=+dai.value,b=lay('ban'),g=GOI[lay('goi')],T=n*b*g[1]*1000;$('#tong').textContent=T.toLocaleString('vi-VN')+'\u00a0đ';$('#chi').textContent=`${b} bạn × ${n} ${g[2]}, giá minh họa`;dai.setAttribute('aria-valuetext',n+' '+g[2]);phieu=`Nhà Nắng: ${g[0].toLowerCase()}, ${b} bạn, ${n} ${g[2]}. Tạm tính ${T.toLocaleString('vi-VN')} đ.`}
function veLich(dt){const r=keo.getBoundingClientRect();if(r.bottom<-300||r.top>innerHeight+600)return;const W=r.width,H=r.height,n=bans.length,nho=W<700,b=Math.min(nho?46:104,H/n*(n>1?.46:.4)),k=b/100,x0=b*1.35,toi=W-b*2.6,buoc=(toi-x0)/10,muc=+dai.value;
 bans.forEach((c,i)=>{c.v+=((muc-c.x)*(150-i*34)-c.v*(13-i*1.5))*dt;c.x=it?muc:c.x+c.v*dt;const y=H/n*(i+.5)-b*.12,x1=x0+Math.max(.5,c.x)*buoc+b*.55,e=c.g,q=s=>e.querySelector(s),nhun=it?0:Math.sin(t*3+i)*2;
  q('.th').setAttribute('x',x0);q('.th').setAttribute('width',Math.max(1,x1-x0));q('.th').setAttribute('y',y-b/2);q('.th').setAttribute('height',b);q('.m').setAttribute('transform',`translate(${x0} ${y}) scale(${k})`);q('.duoi').setAttribute('transform',`rotate(${it?0:Math.sin(t*9+i)*13} -34 -22)`);q('.d').setAttribute('transform',`translate(${x1} ${y}) scale(${k}) rotate(${nhun})`);if(!i){const a=e.querySelector('.goi-y');a.setAttribute('transform',`translate(${x1+b*2.02+(it?0:Math.sin(t*4)*5)} ${y-b*.1}) scale(${Math.max(k,.62)})`);a.setAttribute('opacity',muc>9||dai.dataset.da?0:1)}
  const cs=e.querySelectorAll('.cs'),ct=e.querySelectorAll('.ct'),d=kep(c.v*3,-24,24);cs[0].setAttribute('transform',`translate(${x0+b*.55} ${y+b*.26}) scale(${k})`);cs[1].setAttribute('transform',`translate(${x0+b*.08} ${y+b*.26}) scale(${k})`);ct[0].setAttribute('transform',`translate(${x1-b*.98} ${y+b*.26}) scale(${k}) rotate(${-d})`);ct[1].setAttribute('transform',`translate(${x1-b*.6} ${y+b*.26}) scale(${k}) rotate(${d})`);
  if(c.n!==muc||c.W!==W||c.H!==H){c.n=muc;c.W=W;c.H=H;let h='';if(nho)h=`<text x="${x0+Math.min(muc*buoc*.5,muc*buoc-b*.29)}" y="${y}" dy=".36em" text-anchor="middle" font-family="Dela" font-size="${b*.52}" fill="#ffd9a0">${muc}</text>`+Array.from({length:muc},(_,j)=>`<circle cx="${x0+(j+.5)*buoc}" cy="${y+b*.36}" r="2.6" fill="#ffd9a0"/>`).join('');else for(let j=1;j<=muc;j++){const x=x0+(j-.6)*buoc;h+=`<text x="${x}" y="${y}" dy=".36em" text-anchor="middle" font-family="Dela" font-size="${Math.min(b*.42,buoc*.7)}" fill="#ffd9a0">${j}</text>`}q('.so').innerHTML=h}
  e.querySelectorAll('.so text').forEach((o,j)=>o.setAttribute('opacity',nho||x0+(j+.5)*buoc<x1-b*.6?1:0))})}
/* kéo thẳng vào mũi chó: đổi tọa độ con trỏ ra số ngày */
let giu=false;const theo=e=>{const r=keo.getBoundingClientRect(),b=r.width<700?46:104,x0=b*1.35,toi=r.width-b*2.6;const v=kep(Math.round((e.clientX-r.left-b*1.9-x0)/((toi-x0)/10)),1,10);if(v!==+dai.value){dai.value=v;tinh()}};
dai.addEventListener('keydown',()=>keo.classList.remove('chuot'));dai.addEventListener('blur',()=>keo.classList.remove('chuot'));/* ngón tay chỉ đổi ngày khi rê ngang rõ ràng hoặc chạm một cái, vuốt dọc vẫn là cuộn trang */
let dau0=null;keo.addEventListener('pointerdown',e=>{if(e.button)return;dau0=[e.clientX,e.clientY];if(e.pointerType!=='touch'){e.preventDefault();bat(e)}});
function bat(e){keo.classList.add('chuot');dai.dataset.da=1;giu=true;dai.focus({preventScroll:true});try{keo.setPointerCapture(e.pointerId)}catch(_){}theo(e)}
keo.addEventListener('pointermove',e=>{if(giu)return theo(e);if(!dau0)return;const dx=Math.abs(e.clientX-dau0[0]),dy=Math.abs(e.clientY-dau0[1]);if(dx>8&&dx>dy*1.3)bat(e);else if(dy>10)dau0=null});
keo.addEventListener('pointerup',e=>{if(!giu&&dau0)bat(e);giu=false;dau0=null});keo.addEventListener('pointercancel',()=>{giu=false;dau0=null});
dai.addEventListener('input',tinh);$('#goi').addEventListener('change',tinh);$('#ban').addEventListener('change',dungLich);
$('#chep').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(phieu)}catch(e){ok=false}$('#xong').textContent=(ok?'Đã chép. ':'')+phieu};
function vong(ms){const dt=Math.min(.04,(ms-luc)/1000||.016);luc=ms;ve(dt);veLich(dt);requestAnimationFrame(vong)}
let cao=0;const lam=()=>{dung();cao=document.documentElement.scrollHeight;s1=sCu=doDai(scrollY)};
document.fonts.ready.then(()=>{lam();dungLich();let w=innerWidth;new ResizeObserver(()=>{if(innerWidth!==w||Math.abs(document.documentElement.scrollHeight-cao)>4){w=innerWidth;lam()}}).observe($('#main'));requestAnimationFrame(vong)});
})();
