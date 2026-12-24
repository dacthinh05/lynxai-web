(()=>{
 'use strict';
 const $=s=>document.querySelector(s),o=$('#hiep'),so=$('#giay'),pha=$('#pha'),nut=$('#chay'),bao=$('#bao'),v=$('#phim-ta'),it=matchMedia('(prefers-reduced-motion: reduce)');
 const LAM=20,NGHI=10;let nghi=false,con=LAM,moc=0,h=0;
 const ve=()=>{so.textContent=Math.ceil(con);o.style.setProperty('--con',con/(nghi?NGHI:LAM));o.classList.toggle('nghi',nghi);};
 const phim=chay=>{if(!chay||it.matches)return v.pause();if(!v.src)v.src='media/ta.mp4?v=2';v.play().catch(()=>{});};
 function dung(chu){clearInterval(h);h=0;nut.textContent=chu;phim(false);}
 function lai(){dung('Bắt đầu');nghi=false;con=LAM;pha.textContent='Sẵn sàng';bao.textContent='';ve();}
 function nhip(){
  const n=performance.now();con-=(n-moc)/1000;moc=n;
  if(con<=0){
   if(nghi){lai();bao.textContent='Xong một hiệp. Bấm bắt đầu nếu còn sức.';return;}
   nghi=true;con=NGHI;pha.textContent='Nghỉ';bao.textContent='Hết 20 giây. Nghỉ 10 giây.';phim(false);
  }
  ve();
 }
 nut.addEventListener('click',()=>{
  if(h){dung('Chạy tiếp');pha.textContent='Đang dừng';bao.textContent='';return;}
  moc=performance.now();h=setInterval(nhip,100);nut.textContent='Dừng';pha.textContent=nghi?'Nghỉ':'Tập';bao.textContent=nghi?'':'Đang tính giờ.';phim(!nghi);
 });
 $('#lai').addEventListener('click',lai);ve();
 $('#giu').addEventListener('submit',e=>{e.preventDefault();$('#giu-ra').textContent='Đã giữ thử lớp '+new FormData(e.target).get('lop')+'. Đây là trang mẫu nên không có lịch thật.';});
 $('#giu').addEventListener('change',()=>{$('#giu-ra').textContent='';});
})();
