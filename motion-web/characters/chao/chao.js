(()=>{
 'use strict';
 const $=s=>document.querySelector(s),f=$('#goi'),anh=$('#anh'),nut=document.querySelectorAll('[data-so]');
 const mon=[['Bò áp chảo tỏi',129,'ap-chao-tinh','Bò áp chảo với tỏi, xẻng gỗ đang lật thịt'],['Bò xào ớt chuông',99,'xao-tinh','Bò thái mỏng xào ớt chuông trong chảo đen'],['Nồi tôm rau củ',149,'bay-xong','Nồi gang đen có tôm, ớt chuông và rau thơm']];
 /* Quán mở 17:00, nghỉ thứ Hai. Giờ khách chọn đã qua thì hẹn sang ngày mở kế tiếp. */
 const THU=['Chủ nhật','thứ Hai','thứ Ba','thứ Tư','thứ Năm','thứ Sáu','thứ Bảy'];
 function ngay(gio){const n=new Date(),d=new Date(n),[h,p]=gio.split(':');d.setHours(h,p,0,0);let i=0;while(d<=n||d.getDay()===1){d.setDate(d.getDate()+1);i++;}return (i?i<2?'ngày mai, ':'':'hôm nay, ')+THU[d.getDay()]+' '+d.getDate()+'/'+(d.getMonth()+1);}
 const phieu=$('#phieu'),bao=$('#bao');
 /* Màn hẹp: ảnh nằm cách nút cả một màn, nên phiếu ghim ngay dưới nút. */
 const gim=$('#gim'),hep=matchMedia('(max-width:760px)'),dat=()=>hep.matches?$('.chot').after(gim):document.querySelector('figure').append(gim);
 hep.addEventListener('change',dat);dat();
 let so=1;
 function doi(){
  const d=new FormData(f),[ten,gia,tep,alt]=mon[d.get('mon')],src='media/'+tep+'.webp';
  if(anh.getAttribute('src')!==src){anh.src=src;anh.alt=alt;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)anh.animate([{opacity:.2,transform:'scale(1.05)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});}
  phieu.hidden=true;bao.textContent='';
  $('#so').textContent=so;[so<2,so>7].forEach((het,i)=>nut[i].setAttribute('aria-disabled',het));
  $('#ra').textContent=so+' phần '+ten.toLowerCase()+' với '+d.get('an')+': '+(so*gia*1000).toLocaleString('vi-VN')+'\u00a0đ';
 }
 f.addEventListener('change',doi);
 f.addEventListener('submit',async e=>{
  e.preventDefault();const d=new FormData(f),gio=d.get('gio'),[ten,gia]=mon[d.get('mon')],tien=(so*gia*1000).toLocaleString('vi-VN')+' đ';
  if(!gio){bao.textContent='Bạn chọn giờ tới trước nhé.';f.querySelector('[name=gio]').focus({preventScroll:true});return;}
  const luc=ngay(gio),dong=[['b',gio],['span',luc.replace(/^(hôm nay|ngày mai), /,'')],['i',so+' × '+ten],['span','ăn với '+d.get('an')],['b',tien]];
  phieu.replaceChildren(...dong.map(([t,c])=>{const x=document.createElement(t);x.textContent=c;return x;}));phieu.hidden=false;
  const tin='Chào quán Chảo Lửa, mình tới lúc '+gio+' '+luc+'. Cho mình '+so+' phần '+ten.toLowerCase()+' ăn với '+d.get('an')+', hết '+tien+'. Giữ giúp mình chỗ ở quầy nhé.';
  try{await navigator.clipboard.writeText(tin);bao.textContent='Đã chép lời nhắn cho quán. Đây là quán mẫu nên chưa có ai nhận.';}catch{bao.textContent=tin;}
 });
 nut.forEach(b=>b.addEventListener('click',()=>{so=Math.max(1,Math.min(8,so+ +b.dataset.so));doi();}));
 doi();
})();
