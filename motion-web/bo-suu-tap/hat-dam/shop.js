'use strict';
(()=>{
 const q=s=>document.querySelector(s),cart=q('#cart'),rows=q('#lines'),actions=q('#cart-actions'),slots=q('#slots');
 const items=[
  {k:64,n:'DỊU / DỄ BẮT ĐẦU',t:'Dịu ở cuối vị',d:'Đường nâu đến trước, vị hạt rang đến sau. Dễ bắt đầu nếu ít ăn sô-cô-la đen.',v:85000,a:'Miếng sô-cô-la đen xếp chồng, rắc vụn'},
  {k:72,n:'RÕ HƯƠNG HẠT',t:'Hương hạt rang',d:'Đắng vừa phải, có vị hạt rang và một chút chua giống quả chín. Thử ngay sau thanh 64%.',v:98000,a:'Hạt ca cao khô trong lòng bàn tay'},
  {k:85,n:'ĐẬM / ÍT NGỌT',t:'Đắng dài hơn',d:'Ít ngọt, vị ca cao kéo dài. Bẻ miếng nhỏ rồi để tan để cảm nhận rõ hơn.',v:115000,a:'Hai miếng sô-cô-la đen đặt chồng góc'}
 ];
 const money=n=>new Intl.NumberFormat('vi-VN').format(n)+' đ';
 let active=0,box=[],done=false;
 const total=()=>box.reduce((m,i)=>m+items[i].v,0);
 function selected(){
  const z=items[active];q('#active-grade').textContent=z.k+'% / '+z.n;q('#grade-title').textContent=z.t;q('#grade-copy').textContent=z.d;q('#grade-price').textContent=money(z.v);
  const image=q('#flavor-image');image.src='media/vi-'+active+'.webp';image.alt=z.a;
  document.querySelectorAll('[data-grade]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));
 }
 function render(){
  q('#count').textContent=box.length+'/3';q('#bag').setAttribute('aria-label','Hộp nếm: '+box.length+' trên 3 thanh');
  q('#add').disabled=box.length===3;q('#add').textContent=box.length===3?'Hộp đã đủ ba thanh':'Thêm vào hộp ↗';
  q('#open-box').disabled=!box.length;
  slots.innerHTML=[0,1,2].map(i=>box[i]===undefined?'<span>Chỗ '+(i+1)+'</span>':'<button type="button" data-gap="'+i+'" aria-label="Bỏ thanh '+items[box[i]].k+'% ở chỗ '+(i+1)+'">'+items[box[i]].k+'% ×</button>').join('');
  q('#box-output').textContent=box.length?money(total())+' · giá minh họa · '+(box.length===3?'đã đủ hộp':'còn '+(3-box.length)+' chỗ'):'Hộp trống · còn 3 chỗ';
  q('#cart-title').textContent=done?'Đã xếp xong hộp':'Hộp nếm thử';
  if(done){
   rows.innerHTML='<p>Xong một hộp ba thanh. Đây là trang mẫu nên chưa giao thật.</p>';actions.innerHTML='<button type="button" id="done" class="cta">Đóng</button>';q('#done').onclick=()=>cart.close();return;
  }
  if(!box.length){rows.innerHTML='<p>Hộp chưa có thanh nào. Chọn ba thanh rồi xem lại nhé.</p>';actions.textContent='';return;}
  rows.innerHTML=box.map((i,n)=>'<div class="line"><span>Chỗ '+(n+1)+' · '+items[i].k+'% ca cao / 60 g</span><b>'+money(items[i].v)+'</b><button type="button" class="plain" data-remove="'+n+'" aria-label="Bỏ thanh '+items[i].k+'% ở chỗ '+(n+1)+'">Bỏ</button></div>').join('');
  actions.innerHTML='<div class="total"><span>Giá minh họa</span><strong>'+money(total())+'</strong></div>'+(box.length===3?'<button type="button" class="cta" id="finish">Xong</button>':'<p>Còn '+(3-box.length)+' chỗ. Đóng hộp để chọn thêm.</p>')+'<p class="muted">Bản mẫu, không thanh toán.</p>';
  if(q('#finish'))q('#finish').onclick=()=>{done=true;box=[];render();q('#done').focus();};
 }
 document.querySelectorAll('[data-grade]').forEach((b,i)=>b.onclick=()=>{active=i;selected();});
 function open(){done=false;render();cart.showModal();}
 q('#open-box').onclick=open;q('#bag').onclick=open;
 q('#add').onclick=()=>{if(box.length===3)return;box.push(active);render();if(box.length===3)q('#open-box').focus();};
 slots.onclick=e=>{const b=e.target.closest('[data-gap]');if(!b)return;box.splice(+b.dataset.gap,1);render();q('#add').focus();};
 rows.onclick=e=>{const b=e.target.closest('[data-remove]');if(!b)return;box.splice(+b.dataset.remove,1);render();(q('#finish')||q('.close')).focus();};
 q('.close').onclick=()=>cart.close();selected();render();
})();
