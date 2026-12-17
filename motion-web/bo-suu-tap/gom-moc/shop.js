'use strict';
(()=>{
 const q=s=>document.querySelector(s), cart=q('#cart'), rows=q('#lines'), actions=q('#cart-actions');
 const pieces=[
  {title:'Bát Vòm',desc:'Thành vát nhẹ, sâu vừa đủ cho cháo, mì trộn hoặc cơm chan.',spec:'Ø 16 cm · Cao 7 cm · 600 ml',v:320000},
  {title:'Bình Giọt',desc:'Đáy tròn, cổ gọn. Vừa một nhánh khô, không cần bó lớn.',spec:'Ø thân 11 cm · Cao 18 cm · Miệng 3,4 cm',v:450000},
  {title:'Cốc Trụ',desc:'Thân hơi loe để ấm tay, chân thấp để đặt vững trên bàn.',spec:'Ø 8,2 cm · Cao 9 cm · 280 ml',v:260000}
 ];
 const glazes=[{s:'Rêu',add:0},{s:'Gạo',add:20000},{s:'Sắt',add:30000}];
 const cost=(a,b)=>pieces[a].v+glazes[b].add, money=n=>new Intl.NumberFormat('vi-VN').format(n)+' đ';
 let a=0,b=0,list=[],done=false;
 const controls=(sel,n)=>document.querySelectorAll(sel).forEach((button,i)=>button.setAttribute('aria-pressed',String(n===i)));
 function update(){
  const p=pieces[a], z=glazes[b];
  q('#shop-title').textContent=p.title;q('#product-desc').textContent=p.desc;q('#specs').textContent=p.spec;
  const price=q('#price'); price.textContent=money(cost(a,b))+' ';
  const tag=document.createElement('small');tag.textContent='Giá minh họa';price.append(tag);
  const image=q('#product-image');image.src='media/product-'+a+'-'+b+'.webp';image.alt=p.title+' men '+z.s;
  q('#pic-label').textContent='MEN '+z.s.toUpperCase()+' / MÔ HÌNH 3D';
  controls('[data-shape]',a);controls('[data-glaze]',b);
 }
 function render(){
  const count=list.reduce((s,i)=>s+i.n,0);q('#count').textContent=count;q('#bag').setAttribute('aria-label','Giỏ gốm: '+count+' món');
  q('#cart-title').textContent=done?'Đã hoàn tất bản thử':'Giỏ gốm thử';
  if(done){rows.innerHTML='<p>Đây là bản minh họa. Không có đơn hàng hay thanh toán.</p>';actions.innerHTML='<button type="button" class="cta" id="done">Quay lại trang gốm</button>';q('#done').onclick=()=>cart.close();return;}
  if(!list.length){rows.innerHTML='<p>Giỏ đang trống. Chọn một dáng gốm và men để thử.</p>';actions.textContent='';return;}
  rows.innerHTML=list.map((i,j)=>'<div class="line"><span>'+pieces[i.a].title+' / Men '+glazes[i.b].s+' × '+i.n+'</span><b>'+money(cost(i.a,i.b)*i.n)+'</b><button class="plain" type="button" data-remove="'+j+'" aria-label="Bỏ '+pieces[i.a].title+' men '+glazes[i.b].s+'">Bỏ</button></div>').join('');
  actions.innerHTML='<div class="total"><span>Giá minh họa</span><strong>'+money(list.reduce((s,i)=>s+cost(i.a,i.b)*i.n,0))+'</strong></div><button type="button" class="cta" id="finish">Hoàn tất bản thử</button><p class="muted">Bản mẫu, không thanh toán.</p>';
  q('#finish').onclick=()=>{done=true;list=[];render();q('#done').focus();};
 }
 document.querySelectorAll('[data-shape]').forEach((btn,i)=>btn.onclick=()=>{a=i;update();});
 document.querySelectorAll('[data-glaze]').forEach((btn,i)=>btn.onclick=()=>{b=i;update();});
 q('#bag').onclick=()=>{done=false;render();cart.showModal();};
 q('#add').onclick=()=>{
  const entry=list.find(i=>i.a===a&&i.b===b);
  if(entry)entry.n=Math.min(9,entry.n+1);else list.push({a,b,n:1});
  q('#cart-hint').textContent='Đã chọn '+pieces[a].title+' men '+glazes[b].s+'. Bản mẫu, không thanh toán.';
  done=false;render();cart.showModal();
 };
 rows.onclick=e=>{
  const n=e.target.closest('[data-remove]');if(!n)return;
  list.splice(+n.dataset.remove,1);render();(q('#finish')||q('.close')).focus();
 };
 q('.close').onclick=()=>cart.close();
 render();update();
})();
