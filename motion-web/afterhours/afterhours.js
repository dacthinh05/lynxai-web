(()=>{
 'use strict';
 const $=s=>document.querySelector(s),dau=$('#dau'),gio=$('#gio'),f=$('#dat'),anh=$('#anh');
 /* Đồng hồ đi từ 20:00 tới 23:00 theo quãng đã cuộn, mỗi bước 5 phút. */
 const chay=()=>{const p=1200+Math.round((+dau.style.getPropertyValue('--di')||0)*36)*5,t=Math.floor(p/60)+':'+String(p%60).padStart(2,'0');if(gio.textContent!==t)gio.textContent=t;};
 new MutationObserver(chay).observe(dau,{attributes:true,attributeFilter:['style']});
 const G=[['20:00','2 tiếng rưỡi',250,'mo-d','Sân khấu ngập đèn hồng'],['21:00','2 tiếng',200,'tay-d','Khán giả giơ tay dưới ánh đèn xanh'],['22:00','1 tiếng',120,'den-d','Giàn đèn trắng xanh sau lưng ban nhạc']];
 const ve=$('.the'),bao=$('#bao'),tien=n=>(n*1000).toLocaleString('vi-VN')+'\u00a0đ';
 /* Đêm nhạc mỗi tháng một lần: thứ Bảy cuối tháng. Qua đêm đó rồi thì sang tháng sau. */
 const dem=(()=>{const n=new Date();for(let i=0;;i++){const d=new Date(n.getFullYear(),n.getMonth()+1+i,0,22,30);d.setDate(d.getDate()-(d.getDay()+1)%7);if(d>n)return 'thứ Bảy '+d.getDate()+'/'+(d.getMonth()+1);}})();
 $('#ngay').textContent=dem[0].toUpperCase()+dem.slice(1);
 let tin='';
 function doi(){
  ve.classList.remove('xe');bao.textContent='';$('#xe').textContent='Xé vé';
  const d=new FormData(f);if(d.get('gio')===null){tin='';$('#ra').textContent='Chọn giờ vào thì vé in ra ở đây.';$('#tien').textContent='Từ '+tien(120)+' một người';return;}
  const [t,nghe,gia,tep,alt]=G[d.get('gio')],so=+d.get('so'),src='media/'+tep+'.webp';
  $('#to').textContent=t;$('#ra').textContent=so+' người vào lúc '+t+', nghe được '+nghe+' nhạc. Đây là vé mẫu, không dùng để vào cửa.';$('#tien').textContent=tien(so*gia);
  tin=(so>1?'Đi Afterhours với mình nhé: ':'Vé Afterhours: ')+'Nhà Kho 07, '+dem+', vào cửa lúc '+t+', '+so+' người, hết '+(so*gia*1000).toLocaleString('vi-VN')+' đ. Nhạc chơi tới 23:00.';
  if(anh.getAttribute('src')!==src){anh.src=src;anh.alt=alt;}
 }
 $('#xe').addEventListener('click',async()=>{
  if(!tin){bao.textContent='Bạn chọn giờ vào trước nhé.';f.querySelector('input').focus({preventScroll:true});return;}
  ve.classList.add('xe');$('#xe').textContent='Chép lại';
  try{await navigator.clipboard.writeText(tin);bao.textContent='Đã chép vé. Dán gửi bạn đi cùng là xong.';}catch{bao.textContent=tin;}
 });
 f.addEventListener('change',doi);f.addEventListener('submit',e=>e.preventDefault());doi();
 /* Menu trong suốt khi phim đang chạy. Phim trôi lên thì menu có nền đặc để chữ bên dưới không lẫn vào. */
 const khung=$('[data-khung]'),menu=$('header'),nen=()=>menu.classList.toggle('dac',khung.getBoundingClientRect().top<-1);
 addEventListener('scroll',nen,{passive:true});nen();
})();
