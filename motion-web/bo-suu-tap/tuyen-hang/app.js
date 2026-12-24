const $=s=>document.querySelector(s),kep=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),em=x=>{x=kep(x);return x*x*(3-2*x)},tron=(a,b,k)=>a+(b-a)*k;
const it=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Dự toán ---------- */
/* xe rời bãi lúc 09:30, chạy trung bình 60 km/h, thêm 10 phút vào cửa kho */
let kmT=120,duong=120,den=700;const gio=m=>{m=Math.round(m/5)*5;return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const TOI=12,BOC=35000;let kmCu=-1,n=6,ghep=true,phieu='',doiHang=()=>{};const tien=x=>Math.round(x).toLocaleString('vi-VN')+'\u00a0đ';
function tinh(){const km=+$('#tuyen').value;kmT=duong=km;den=570+km+10;kmCu=-1;$('#moc li:last-child b').textContent=gio(den);const ten=$('#tuyen').selectedOptions[0].textContent;ghep=$('[name=kieu]:checked').value==='ghep';if(ghep&&n>TOI)n=TOI;const cuoc=ghep?n*(115000+km*950):910000+km*13200,T=cuoc+n*BOC;
 const nguyen=910000+km*13200,re=ghep&&cuoc>nguyen;$('#n').textContent=n+' pallet';$('#gia').textContent=tien(T);$('#chi').textContent=re?`Đi nguyên xe rẻ hơn ${tien(cuoc-nguyen)}`:ghep?`Còn trống ${TOI-n} chỗ, 8 chỗ đã có hàng khác`:`Cả thùng là của bạn, còn trống ${20-n} chỗ`;$('#bot').setAttribute('aria-disabled',n<2);$('#them').setAttribute('aria-disabled',n>=(ghep?TOI:20));
 phieu=`Chào Tuyến Hàng, mình cần chở: ${ten}, ${n} pallet, ${ghep?'ghép lô':'nguyên xe'}. Trang tạm tính ${tien(T)}, đã gồm ${tien(BOC)} bốc xếp mỗi pallet, chưa gồm thuế, bảo hiểm, cầu đường.`;doiHang()}
$('#bot').onclick=()=>{n=kep(n-1,1,20);tinh()};$('#them').onclick=()=>{n=kep(n+1,1,20);tinh()};$('#ban').addEventListener('change',tinh);$('#ban').addEventListener('submit',e=>e.preventDefault());
$('#chep').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(phieu)}catch(e){ok=false}const c=$('#chep');if(ok){c.textContent='Đã chép';setTimeout(()=>c.textContent='Chép giá tạm tính',2400)}$('#xong').textContent=ok?'':phieu};
tinh();

/* ---------- Sơ đồ thùng xe: 2 hàng x 10 ô, ô 1 sát đầu xe ---------- */
const thung=$('#thung');thung.insertAdjacentHTML('beforeend',Array.from({length:20},(_,i)=>`<i style="grid-column:${10-(i/2|0)};grid-row:${i%2+1};--i:${i}"></i>`).join(''));
const O=[...thung.querySelectorAll('i')];
doiHang=()=>O.forEach((o,i)=>{const cua=i<n;o.className=cua?'cua':ghep&&i>=TOI?'khac':''});doiHang();
thung.onclick=e=>{const i=O.indexOf(e.target);if(i>=0){n=i+1;tinh()}};

/* ---------- Phim flycam: cuộn tới đâu xe chạy tới đó. Tải thưa trước, dày sau, vẽ khung gần nhất đã có ---------- */
/* mỗi khung: x, y của xe trong khung ngang; x của xe trong khung dọc */
const XE=[[0.285,0.855,0.415],[0.295,0.842,0.42],[0.304,0.83,0.424],[0.312,0.818,0.427],[0.321,0.807,0.43],[0.329,0.795,0.432],[0.337,0.784,0.436],[0.344,0.773,0.438],[0.351,0.762,0.439],[0.358,0.752,0.44],[0.365,0.742,0.441],[0.371,0.732,0.442],[0.378,0.722,0.442],[0.384,0.713,0.443],[0.389,0.703,0.443],[0.395,0.694,0.442],[0.4,0.686,0.443],[0.406,0.677,0.442],[0.411,0.669,0.441],[0.416,0.661,0.442],[0.42,0.654,0.44],[0.425,0.646,0.44],[0.429,0.639,0.439],[0.434,0.632,0.438],[0.438,0.626,0.438],[0.442,0.619,0.437],[0.446,0.613,0.436],[0.45,0.607,0.435],[0.453,0.602,0.434],[0.457,0.596,0.433],[0.46,0.591,0.433],[0.464,0.586,0.432],[0.467,0.581,0.431],[0.47,0.576,0.431],[0.473,0.571,0.43],[0.476,0.567,0.429],[0.479,0.563,0.429],[0.482,0.559,0.43],[0.485,0.555,0.429],[0.488,0.551,0.429],[0.49,0.548,0.428],[0.493,0.544,0.428],[0.496,0.541,0.427],[0.498,0.538,0.427],[0.5,0.534,0.428],[0.503,0.531,0.427],[0.505,0.528,0.428],[0.507,0.526,0.429],[0.51,0.523,0.429],[0.512,0.52,0.429],[0.514,0.517,0.43],[0.516,0.515,0.429],[0.518,0.512,0.431],[0.52,0.51,0.431],[0.522,0.507,0.432],[0.524,0.505,0.431],[0.526,0.502,0.432],[0.527,0.5,0.433],[0.529,0.497,0.433],[0.531,0.495,0.434],[0.533,0.492,0.434],[0.534,0.49,0.434],[0.536,0.488,0.436],[0.537,0.485,0.436],[0.539,0.483,0.436],[0.54,0.48,0.437],[0.542,0.478,0.437],[0.543,0.476,0.438],[0.545,0.473,0.438],[0.546,0.471,0.439],[0.547,0.468,0.44],[0.549,0.466,0.439],[0.55,0.463,0.439],[0.551,0.461,0.438],[0.552,0.458,0.439],[0.554,0.456,0.44],[0.555,0.454,0.438],[0.556,0.451,0.439],[0.557,0.449,0.439],[0.558,0.446,0.438],[0.559,0.444,0.438],[0.56,0.442,0.438],[0.561,0.44,0.437],[0.563,0.438,0.437],[0.564,0.436,0.435],[0.565,0.434,0.436],[0.566,0.432,0.434],[0.567,0.431,0.434],[0.568,0.429,0.433],[0.569,0.428,0.432],[0.571,0.427,0.431],[0.572,0.426,0.431],[0.573,0.426,0.43],[0.574,0.425,0.429],[0.576,0.425,0.429],[0.577,0.426,0.426]];
const phim=$('#phim'),but=phim.getContext('2d'),DOC=innerWidth<761,KH=[];let daVe=-1;
if(DOC){phim.width=500;phim.height=900}
function taiPhim(){const ds=[];for(const b of [16,8,4,2,1])for(let i=0;i<XE.length;i+=b)if(!ds.includes(i))ds.push(i);if(it)ds.length=0,ds.push(30);
 let dang=0;const tiep=()=>{while(dang<6&&ds.length){const i=ds.shift(),a=new Image;dang++;a.onload=()=>{KH[i]=a;daVe=-1;dang--;tiep()};a.onerror=()=>{dang--;tiep()};a.src=`duong/${DOC?'m/':''}${String(i).padStart(2,'0')}.webp`}};tiep()}
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();taiPhim()}},{rootMargin:'200% 0px'}).observe($('.s4'));
function vePhim(k){let g=-1;for(let d=0;d<XE.length&&g<0;d++)g=KH[k-d]?k-d:KH[k+d]?k+d:-1;if(g<0||g===daVe)return;daVe=g;but.drawImage(KH[g],0,0,phim.width,phim.height)}

/* ---------- Các chặng bằng ảnh thật: thẻ TH-029 đi theo lô hàng từ ảnh này sang ảnh kia, bám đúng chỗ trong ảnh ----------
   f: điểm bám trong ảnh; m, d: điểm đó nằm ở đâu trên màn hình (máy tính, điện thoại) lúc vào và lúc ra; z: độ phóng */
const SO=[.179,.1987,.219,.2387,.2713,.29,.3084,.3274,.3448,.3577,.3887],ROC=.0184;
const CHG=[{s:'.s1',f:[.293,.127],m:[.62,.34,.62,.34],d:[.5,.3,.5,.3],z:[1.35,1.6],zd:[1.0,1.02],le:[0,64],o:p=>p<.72?['07:15','Đang đọc số']:['07:20','Số khớp, mời qua']},
 {s:'.s2',f:[.8,.4],m:[.7,.42,.76,.36],d:[.52,.34,.5,.3],z:[1.02,1.22],zd:[1.0,1.15],le:[20,40],o:()=>['08:10',n+' pallet của bạn ở kệ này']},
 {s:'.s3',f:[.731,.198],m:[.56,.4,.5,.4],d:[.5,.36,.5,.36],z:[1.0,1.12],zd:[1.0,1.08],le:[40,0],o:p=>p<.3?['09:05','Xe vừa vào bãi']:['09:20','Đang xếp lên xe']},
 {s:'.s4',f:[.5,.5],m:[.5,.5,.5,.5],d:[.5,.5,.5,.5],z:[1,1.05],zd:[1,1.04],le:[86,-74],o:()=>[gio(570+Math.max(0,kmCu)),kmCu<duong*.5?'Đang chạy':'Đang chạy, đúng giờ']},
 {s:'.s5',f:[.318,.362],m:[.6,.42,.62,.46],d:[.5,.26,.5,.3],z:[1.05,1.75],zd:[1.0,1.5],le:[60,20],o:p=>p<.45?[gio(den),'Đã đậu ở cửa 3']:[gio(den+20),'Đã giao']}
].map(c=>{c.e=$(c.s);c.c=c.e.querySelector('.canh');c.i=c.c.querySelector('img,canvas');c.i.style.objectFit='fill';return c});
/* thanh đầu nhường chỗ cho biển khi cuộn xuống */
let yT=0;addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-yT)>5){$('header').classList.toggle('an',y>yT&&y>innerHeight*.3);yT=y}},{passive:true});
const the_=$('#the'),mocs=[...document.querySelectorAll('#moc li')],ban=$('#ban');let bayX=0,bayY=0,dangBay=false,oChu='',pPhim=0,phu=1;
/* Thùng xe trong ảnh bãi: tâm, dài, rộng tính theo cỡ ảnh gốc; góc là hướng từ cửa sau lên đầu xe */
const TX={x:1184,y:223,l:418,r:92,g:-10.7};
function chang(dt){const w=innerWidth,nho=w<761;let giu=false;
 for(const c of CHG){const q=c.e.getBoundingClientRect(),h=c.c.clientHeight;if(q.top>innerHeight||q.bottom<0)continue;
  const thap=nho&&c.s==='.s3'?(h-ban.offsetHeight-14)/h:0,p=kep(-q.top/(q.height-h)),e=em(p),v=nho?c.d:c.m,Z=nho?c.zd:c.z,nw=+c.i.getAttribute('width'),nh=+c.i.getAttribute('height'),k=Math.max(w/nw,h/nh)*(thap&&thap<.6?1.45:1)*(it?Z[0]:tron(Z[0],Z[1],e)),iw=nw*k,ih=nh*k;let f=c.f,bx=v[0],by=v[1];if(!it){bx=tron(v[0],v[2],e);by=tron(v[1],v[3],e)}if(thap)by=thap*.55;
  const x=kep(w*bx-f[0]*iw,w-iw,0),y=kep(h*by-f[1]*ih,h-ih,0),top=c.c.getBoundingClientRect().top;let [lx,ly]=c.le;
  c.i.style.width=nw+'px';c.i.style.height=nh+'px';c.i.style.transform=`translate(${x}px,${y}px) scale(${k})`;
  if(c.s==='.s1'){/* khung soi đi qua từng chữ số của số niêm phong */const n=it?SO.length:Math.round(kep((p-.18)/.56)*SO.length),g=$('#soi');g.style.opacity=n?1:0;if(n){const a=x+SO[0]*iw-9,b=x+(SO[n-1]+ROC)*iw+9;g.style.width=b-a+'px';g.style.height=ih*.062+'px';g.style.transform=`translate(${a}px,${y+ih*.1035}px)`}g.classList.toggle('khop',n===SO.length)}
  let mx=null,my=0;const tw=the_.offsetWidth||180;
  if(c.s==='.s1'){/* thẻ nằm hẳn dưới khung soi, không che số */mx=x+f[0]*iw-(nho?tw/2:0);my=y+ih*.1655+14}
  if(c.s==='.s3'){/* khung vàng bắt đúng một thùng xe trong ảnh, rồi thùng đó xoay ra thành sơ đồ xếp hàng */
   const u=it?1:em((p-.1)/.3),bh=ban.offsetHeight+34,tr=nho?64:84,dung=nho&&h-bh-tr>300,L=dung?Math.min(h-bh-tr-20,440):nho?w-92:Math.min(w*.8,1080),R=dung?Math.min(L*.36,132):nho?L*.26:Math.min(L*.2,h-bh-tr-120),cx=dung?w*.36:nho?w*.5-14:w*.5,cy=tr+(h-bh-tr)/2-(nho?0:26),gx=x+TX.x*k,gy=y+TX.y*k;
   thung.style.width=L+'px';thung.style.height=R+'px';thung.style.transform=`translate(${tron(gx,cx,u)-L/2}px,${tron(gy,cy,u)-R/2}px) rotate(${tron(TX.g,dung?-90:0,u)}deg) scale(${tron(TX.l*k/L,1,u)},${tron(TX.r*k/R,1,u)})`;thung.style.setProperty('--u',u.toFixed(3));thung.classList.toggle('mo',u>.86);c.c.style.setProperty('--toi',(u*.62).toFixed(3));
   mx=nho?tron(gx-tw/2,dung?cx+R/2+14:cx-L/2,u):tron(gx-60,cx-L/2,u);my=nho?Math.min(tron(gy+44,dung?cy-20:cy+R/2+16,u),h-bh-22):tron(gy+66,cy+R/2+20,u)}
  if(c.s==='.s4'){pPhim+=(p-pPhim)*(it?1:1-Math.exp(-dt*9));const j=it?30:Math.round(kep(pPhim*1.04)*(XE.length-1)),a=XE[j];vePhim(j);const g=it?kmT:Math.round(kmT*kep((p+.12)/.95));if(g!==kmCu)$('#km').textContent=kmCu=g;const xa=1-j/XE.length*.75;mx=x+a[DOC?2:0]*iw+lx*xa*(nho?.55:1)+14;my=y+a[1]*ih+(nho?-125*xa-34:ly*xa);if(nho){const d=c.c.querySelector('.bien');if(my<d.offsetTop+d.offsetHeight+8)my=y+a[1]*ih+36*xa+22}}
  if(c.s==='.s5'&&!it)mocs.forEach((l,i)=>l.classList.toggle('chua',p<[0,.18,.45][i]));
  if(q.top<innerHeight*.5&&q.bottom>innerHeight*.5){giu=true;const [a,b]=c.o(it?1:p),X=kep(mx??x+f[0]*iw+lx-(nho?tw/2:0),10,w-tw-10),Y=kep(top+(mx===null?y+f[1]*ih+ly:my),c.s==='.s1'&&top<0?-70:70,innerHeight-90);
   if(!dangBay){bayX=X;bayY=Y;dangBay=true}
   const u=it?1:1-Math.exp(-dt*(c.s==='.s4'?16:7));bayX+=(X-bayX)*u;bayY+=(Y-bayY)*u;the_.style.transform=`translate(${bayX.toFixed(1)}px,${bayY.toFixed(1)}px)`;the_.style.opacity=(1-phu)*kep((top+h-90)/60)*(nho&&c.s==='.s3'?kep(1+top/50):1);if(a+b!==oChu){oChu=a+b;$('#the-o').textContent=a+' '+b}}}
 if(!giu&&dangBay){dangBay=false;oChu='';the_.style.opacity=0}}

/* ---------- Mở đầu: từ trên cao lao xuống bãi, ảnh tan vào cánh cửa container ---------- */
const anhC=$('#anh-cao'),caoE=$('.cao'),theA=$('#the-anh'),lonE=$('#lon');
function anhDau(){const h=caoE.clientHeight,w=caoE.clientWidth,s=scrollY/h;phu=1-em((s-1.02)/.15);if(s>1.3){caoE.style.visibility='hidden';phu=0;return}caoE.style.visibility='visible';
 const nw=anhC.naturalWidth||2420,nh=anhC.naturalHeight||1512,k=Math.max(w/nw,h/nh),[fx,fy]=nw<nh?[.5,.36]:[.362,.348],x=(w-nw*k)/2+nw*k*fx,y=(h-nh*k)/2+nh*k*fy,z=it?1:1+.9*em(s/1.15),q=it?0:em(s/1.1);
 anhC.style.transformOrigin=x+'px '+y+'px';anhC.style.transform=`translate(${kep((w*.5-x)*q,(z-1)*(x-w),(z-1)*x)}px,${kep((h*.45-y)*q,(z-1)*(y-h),(z-1)*y)}px) scale(${z})`;caoE.style.opacity=phu;
 theA.style.transform=`translate(${kep(x+(w*.5-x)*q+66,0,w-theA.offsetWidth-10)}px,${y+(h*.45-y)*q-28}px)`;
 /* tiêu đề đi lên cùng trang, không tan trên nền ảnh rối */
 lonE.style.transform=`translateY(${-scrollY}px)`;
 /* thẻ mờ đi trong lúc biển lướt qua nó */
 const a=lonE.getBoundingClientRect(),b=theA.getBoundingClientRect(),che=b.left<a.right+6&&b.right>a.left-6?kep(Math.max(a.top-b.bottom,b.top-a.bottom)/26):1;theA.style.opacity=(1-em((s-.86)/.12))*che}
let luc=0;function khung(ms){const dt=Math.min(.05,(ms-luc)/1000||.016);luc=ms;anhDau();chang(dt);requestAnimationFrame(khung)}requestAnimationFrame(khung);
