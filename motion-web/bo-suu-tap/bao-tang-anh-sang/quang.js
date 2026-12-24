(()=>{
 const $=s=>document.querySelector(s),kep=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),it=matchMedia('(prefers-reduced-motion: reduce)').matches;

 /* ---------- Nhật thực: giờ và tốc độ màn trập lấy từ thông tin máy ảnh ghi trong từng tấm ---------- */
 const KHUNG=[['15:16:17','1/250'],['15:16:23','1/4'],['15:16:25','1/30'],['15:17:11','1/60'],['15:17:14','1/8']];
 const nhat=$('#nhat'),keo=$('#nhat-keo'),anh=[...document.querySelectorAll('.nhat-anh picture')];
 let hien=-1,no=0;
 function veNhat(){
  const t=+keo.value,gan=Math.round(t);
  anh.forEach((e,i)=>{if(i)e.style.opacity=kep(t-i+1)});
  nhat.style.setProperty('--diu',kep(t-3).toFixed(3));
  if(gan===hien)return;
  hien=gan;$('#nhat-luc').textContent=KHUNG[gan][0];$('#nhat-man').textContent='Màn trập '+KHUNG[gan][1]+' giây';
  keo.setAttribute('aria-valuetext',KHUNG[gan][0]+', màn trập '+KHUNG[gan][1]+' giây');
 }
 keo.addEventListener('input',()=>{cancelAnimationFrame(no);veNhat()});
 /* Phím mũi tên đi nửa khung một lần; bước 0,01 của thanh kéo chỉ hợp với chuột và ngón tay */
 keo.addEventListener('keydown',e=>{const b={ArrowRight:.5,ArrowUp:.5,ArrowLeft:-.5,ArrowDown:-.5}[e.key];if(!b)return;e.preventDefault();cancelAnimationFrame(no);keo.value=(Math.round(+keo.value*2)+b*2)/2;veNhat()});
 $('.nhat-gio').hidden=false;veNhat();
 /* Mở trang: vành mảnh nở thành quầng rộng một lần rồi đứng yên, người xem kéo tiếp */
 Promise.all(anh.slice(0,2).map(p=>p.querySelector('img').decode().catch(()=>{}))).then(()=>{
  if(+keo.value)return;
  if(it){keo.value=1;veNhat();return}
  let dau=0;no=requestAnimationFrame(function buoc(now){dau||=now;const k=kep((now-dau-500)/2600);keo.value=1-(1-k)**3;veNhat();if(k<1)no=requestAnimationFrame(buoc)});
 });

 /* ---------- Đi qua ba phòng: cảnh sau mở từ một vòng tròn. Mốc tính bằng số màn hình đã cuộn ---------- */
 const canh=[...document.querySelectorAll('.canh')],MO=[[0,1.35],[2.05,3.15],[3.85,4.95]],duong=$('#duong');
 let cho=0;
 function tam(i,w,h){
  if(i===0){const d=anh[0].querySelector('img').offsetWidth/(w>760?3.5156:1.7578);return [w/2,parseFloat(getComputedStyle(nhat.querySelector('h1')).top),d/2]}
  /* Phòng quầng băng mở từ chỗ mặt trời của nó, phòng cầu vồng cũng mở từ đúng mặt trời ấy */
  const m=canh[2].querySelector('picture img');return [m.offsetLeft+m.offsetWidth*.478,m.offsetTop+m.offsetHeight*.504,m.offsetWidth*(i===1?.1:.06)];
 }
 function veDuong(){
  cho=0;const w=innerWidth,h=canh[0].offsetHeight,s=kep(-duong.getBoundingClientRect().top/innerHeight,0,9);
  const P=MO.map(([a,b])=>kep((s-a)/(b-a)));
  P.forEach((p,i)=>{
   const c=canh[i+1],kin=p>=1;c.style.visibility=p>0&&!(P[i+1]>=1)?'visible':'hidden';
   if(p>0&&!kin){const [x,y,r]=tam(i,w,h),xa=Math.hypot(Math.max(x,w-x),Math.max(y,h-y)),q=p<.36?r*(p/.36)**.7:r+(xa-r)*((p-.36)/.64)**2;c.style.clipPath='circle('+q.toFixed(1)+'px at '+x.toFixed(1)+'px '+y.toFixed(1)+'px)'}
   else c.style.clipPath=kin?'none':'circle(0px)';
   const mo=kep((p-.8)/.2)*(1-kep((P[i+1]||0)*5));c.querySelectorAll('.loi,.nguon').forEach(e=>e.style.opacity=mo);
  });
  const ra=1-kep(P[0]*4);nhat.querySelectorAll('h1,.nhat-loi,.nhat-gio,.nguon').forEach(e=>e.style.opacity=ra);
  nhat.inert=P[0]>.3;nhat.style.visibility=P[0]>=1?'hidden':'visible';
 }
 if(!it){document.documentElement.classList.add('chay');const xin=()=>{cho||=requestAnimationFrame(veDuong)};addEventListener('scroll',xin,{passive:true});addEventListener('resize',xin);document.querySelectorAll('.canh img').forEach(m=>m.addEventListener('load',xin));veDuong();}

 /* ---------- Giờ vào cửa ---------- */
 const gio=p=>String(Math.floor(p/60)).padStart(2,'0')+':'+String(p%60).padStart(2,'0');
 /* Buổi nào cũng tính từ ngày mai trở đi, để giờ xem không rơi vào lúc đã qua */
 const buoi=ten=>{const d=new Date();do d.setDate(d.getDate()+1);while(d.getDay()!==(ten==='Chủ nhật'?0:6));return ten+' '+d.getDate()+'/'+(d.getMonth()+1);};
 const tien=n=>n.toLocaleString('vi-VN')+' đ';
 let tin='',thieu='';
 function lich(){
  const [h,m]=$('#slot').value.split(':').map(Number),dau=h*60+m,dai=+$('#route').value;
  document.querySelectorAll('#lo-trinh b').forEach((b,i)=>b.textContent=gio(dau+dai/4*i));
  const lon=+$('#lon').value,tre=+$('#tre').value,ngay=buoi($('#day').value),ai=[lon&&lon+' người lớn',tre&&tre+' trẻ em'].filter(Boolean).join(', '),het=tien(lon*90000+tre*45000);
  thieu=!lon&&!tre?'Bạn chọn số người trước nhé.':!lon?'Trẻ em cần có người lớn đi cùng.':'';
  $('#visit').textContent=ngay+', vào cửa lúc '+gio(dau)+', ra ngoài trời lúc '+gio(dau+dai)+'. '+(ai?ai[0].toUpperCase()+ai.slice(1)+', '+het+'.':'');
  tin='Nhà Quầng, '+ngay[0].toLowerCase()+ngay.slice(1)+'. '+ai+', vé '+het+'.\n'+[...document.querySelectorAll('#lo-trinh li')].map(l=>l.querySelector('b').textContent+' '+l.querySelector('span').textContent.toLowerCase()).join('\n')+'\n'+gio(dau+dai)+' ra ngoài trời';
  $('.ket').classList.remove('che');$('#bao').textContent='';
 }
 ['#day','#slot','#route','#lon','#tre'].forEach(s=>$(s).addEventListener('change',lich));lich();
 $('#chep').addEventListener('click',async()=>{
  if(thieu){$('#bao').textContent=thieu;$('#lon').focus({preventScroll:true});return}
  $('.ket').classList.add('che');
  try{await navigator.clipboard.writeText(tin);$('#bao').textContent='Đã chép giờ xem của cả bốn chặng. Đây là nơi trưng bày giả định nên không bán vé.'}catch{$('#bao').textContent=tin}
 });
})();
