'use strict';
(()=>{
 const q=s=>document.querySelector(s), cart=q('#cart'), rows=q('#lines'), actions=q('#cart-actions');
 const pieces=[
  {title:'Bát Nấc',desc:'Gờ xoay để rõ từng nấc. Men xám xanh loang sang nâu, mỗi mặt một khác.',spec:'Ø 14,6 cm · Cao 8,9 cm',v:420000,alt:'thành có gờ xoay rõ, men xám xanh loang nâu'},
  {title:'Bát Loe',desc:'Miệng rộng, thành mỏng dần lên vành. Vừa một bát mì trộn hoặc rau.',spec:'Ø 18,4 cm · Cao 9,5 cm',v:460000,alt:'miệng loe rộng, đất nâu hồng, men rạn li ti'},
  {title:'Bát Ngà',desc:'Lớp đất trắng quét mỏng dưới men trong, còn thấy vệt chổi khi nghiêng bát.',spec:'Cao 8,1 cm · Chân 5,5 cm',v:390000,alt:'men trắng ngà, chân nhỏ'},
  {title:'Chén Đen',desc:'Men sắt chảy thành sợi mảnh như lông thỏ, dồn dày sát chân.',spec:'Ø 12,7 cm · Cao 7 cm',v:350000,alt:'men nâu đen có sợi mảnh, chân để mộc'},
  {title:'Chén Sen',desc:'Cánh sen khắc chìm dưới men ngọc, đi cùng một đĩa lót rộng.',spec:'Chén Ø 10,3 cm · Đĩa Ø 15,1 cm',v:520000,alt:'chén men ngọc khắc cánh sen trên đĩa lót'}
 ];
 const cost=a=>pieces[a].v,money=n=>new Intl.NumberFormat('vi-VN').format(n)+' đ';
 const TOI_DA=9;
 let a=0,list=[],done=false;
 const controls=(sel,n)=>document.querySelectorAll(sel).forEach((button,i)=>button.setAttribute('aria-pressed',String(n===i)));
 function update(){
  const p=pieces[a];
  q('#shop-title').textContent=p.title;q('#product-desc').textContent=p.desc;q('#specs').textContent=p.spec;
  const price=q('#price'); price.textContent=money(cost(a))+' ';
  const tag=document.createElement('small');tag.textContent='Giá minh họa';price.append(tag);
  const image=q('#product-image');image.src='media/mon-'+a+'.webp';image.alt=p.title+', '+p.alt;
  q('#pic-label').textContent='0'+(a+1)+' / '+p.title.toUpperCase();
  controls('[data-shape]',a);
 }
 function render(){
  const count=list.reduce((s,i)=>s+i.n,0);q('#count').textContent=count;q('#bag').setAttribute('aria-label','Giỏ gốm: '+count+' món');
  q('#cart-title').textContent=done?'Xem thử xong rồi':'Giỏ gốm thử';
  if(done){rows.innerHTML='<p>Đây là bản minh họa. Không có đơn hàng hay thanh toán.</p>';actions.innerHTML='<button type="button" class="cta" id="done">Quay lại trang gốm</button>';q('#done').onclick=()=>cart.close();return;}
  if(!list.length){rows.innerHTML='<p>Giỏ đang trống. Chọn một chiếc để thử.</p>';actions.textContent='';return;}
  rows.innerHTML=list.map((i,j)=>'<div class="line"><span>'+pieces[i.a].title+' × '+i.n+(i.n>=TOI_DA?', tối đa':'')+'</span><b>'+money(cost(i.a)*i.n)+'</b><button class="plain" type="button" data-remove="'+j+'" aria-label="Bỏ '+pieces[i.a].title+'">Bỏ</button></div>').join('');
  actions.innerHTML='<div class="total"><span>Giá minh họa</span><strong>'+money(list.reduce((s,i)=>s+cost(i.a)*i.n,0))+'</strong></div><button type="button" class="cta" id="finish">Xong</button><p class="muted">Bản mẫu, không thanh toán.</p>';
  q('#finish').onclick=()=>{done=true;list=[];render();q('#done').focus();};
 }
 document.querySelectorAll('[data-shape]').forEach((btn,i)=>btn.onclick=()=>{a=i;update();});
 q('#bag').onclick=()=>{done=false;render();cart.showModal();};
 q('#add').onclick=()=>{
  const entry=list.find(i=>i.a===a);
  const het=entry&&entry.n>=TOI_DA;
  if(!entry)list.push({a,n:1});else if(!het)entry.n++;
  q('#cart-hint').textContent=het?'Mỗi dáng chọn được tối đa '+TOI_DA+' chiếc.':'Đã chọn '+pieces[a].title+'. Bản mẫu, không thanh toán.';
  done=false;render();cart.showModal();
 };
 rows.onclick=e=>{
  const n=e.target.closest('[data-remove]');if(!n)return;
  list.splice(+n.dataset.remove,1);render();(q('#finish')||q('.close')).focus();
 };
 q('.close').onclick=()=>cart.close();
 render();update();
})();
