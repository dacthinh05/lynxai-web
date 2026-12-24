'use strict';
const deepData = {
 gian: [
  ['Nhà trong cây','nhavuon0','240 m²','Nhà ở, hai tầng','Gỗ sẫm bên ngoài, hiên kính mở ra bãi cỏ. Thân cây có sẵn được giữ lại ngay trước nhà.'],
  ['Phòng nhìn hồ','nhavuon1','38 m²','Cải tạo phòng khách','Vách gỗ mộc hai bên, sofa thấp ở giữa. Cửa kính cuối phòng nhìn ra hồ.'],
  ['Hồ vườn dừa','nhavuon2','150 m²','Khu nghỉ','Hồ bơi có đèn âm nước, ghế nằm xếp dọc dưới hàng dừa.']
 ],
 forme: [
  ['Đỏ son','wear3','1.180.000','Rộng vai','Áo khoác khối thẳng, tạo khoảng trống để mặc thêm lớp bên trong.'],
  ['Nắng','wear5','1.490.000','Ống suông','Bộ màu vàng đất, áo vừa vai và quần suông để gập gấu.'],
  ['Sương','wear1','980.000','Dáng dài','Áo xanh xám dài qua gối, có thể mở khuy để thấy lớp bên trong.']
 ],
 bep: [
  ['Pizza','food2',185000,'Phần 6 miếng','Sốt cà chua, ba loại phô mai và hương thảo.'],
  ['Mì Ý','food3',145000,'Phần một người','Nấm hương, kem tươi và tiêu đen.'],
  ['Salad','food4',95000,'Phần một người','Bơ, hạt, rau xanh và củ quả.']
 ]
};
const deepText = {
 gian: ['So ba công trình','Ô càng rộng thì diện tích càng lớn. Chạm vào từng ô để xem ảnh và ghi chú.','Công trình và diện tích đều là minh họa.'],
 forme: ['Phòng thử Forme','Chọn một bộ phối rồi xem thông số theo cỡ.','Ảnh và thông số minh họa, không bán hàng từ bản xem thử.'],
 bep: ['Gọi món thử ở Bếp Vui','Chọn món, chỉnh khẩu vị và xem tổng bàn ngay trên trang.','Giá minh họa. Không gửi đơn hoặc nhận thanh toán.']
};
const deepSizes=['S','M','L'];
const deepSizeList=i=>i===1?['XS',...deepSizes,'XL']:deepSizes;
const deepMeasures={
 gian:[],
 forme:[[[104,60],[108,62],[112,64]],[[96,61],[100,63],[104,65]],[[102,98],[106,102],[110,106]]]
};
const deepDong=n=>new Intl.NumberFormat('vi-VN').format(n)+' đ';
const deepEsc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function setupDetails(d,view){
 if(!deepData[d.id]) return ()=>{};
 const story=view.querySelector('.story');
 const chapter=story?.querySelector('.story-chapter');
 if(!chapter)return ()=>{};
 const set=deepData[d.id],strings=deepText[d.id];
 const qs=new URLSearchParams(location.hash.split('?')[1]||'');
 const claimed=Number(qs.get('chitiet'));
 let cur=Number.isInteger(claimed)&&claimed>=0&&claimed<set.length?claimed:0;
 let size=deepSizeList(cur).includes(qs.get('co'))?qs.get('co'):'M', qty=1, seasoned='Vị gốc', pinned=false;
 let order=[];
 const el=document.createElement('section');el.className='deep deep-'+d.id;
 el.innerHTML='<header><p class="story-label">Bản thử tương tác</p><h3>'+strings[0]+'</h3><p>'+strings[1]+'</p></header><div class="deep-body"><section class="deep-picker" aria-label="Chọn chi tiết"><div class="deep-choices"></div><section class="deep-extra"></section></section><section class="deep-show" aria-label="Chi tiết đã chọn"><div class="deep-image"><img alt="" width="800" height="500" loading="lazy" decoding="async"></div><div class="deep-info"><h4></h4><p class="deep-blurb"></p><p class="deep-meta"></p></div></section></div><p class="deep-status" role="status"></p><p class="deep-notice">'+strings[2]+'</p>';
 chapter.before(el);
 const $d=s=>el.querySelector(s), $$d=s=>[...el.querySelectorAll(s)];
 const chunks=$d('.deep-choices'), extra=$d('.deep-extra'), status=$d('.deep-status');
 const act=(a,c)=>'<button type="button" data-act="'+a+'">'+c+'</button>';
 const opt=(i,label,cl='')=>'<button type="button" class="'+cl+'" data-choice="'+i+'" aria-pressed="'+(i===cur)+'">'+label+'</button>';
 if(d.id==='gian'){
  chunks.classList.add('deep-plan');
  chunks.innerHTML='<div class="deep-plan-map">'+opt(0,'Nhà trong cây<br>240 m²','zone0')+opt(1,'Phòng nhìn hồ<br>38 m²','zone1')+opt(2,'Hồ vườn dừa<br>150 m²','zone2')+'</div><p class="deep-plan-key">Vẽ theo tỷ lệ diện tích, không phải mặt bằng.</p>';
 }else chunks.innerHTML=set.map((z,i)=>opt(i,z[0])).join('');
 function detailHref(){
  const p=new URLSearchParams();p.set('chitiet',String(cur));if(d.id==='forme')p.set('co',size);
  history.replaceState(null,'','#mau/'+d.id+'?'+p.toString());
 }
 function refresh(commit){
  const [label,img,metric,other,copy]=set[cur];
  $$d('[data-choice]').forEach(t=>t.setAttribute('aria-pressed',String(Number(t.dataset.choice)===cur)));
  $d('.deep-image img').src='assets/'+img+'-sm.webp';$d('.deep-image img').alt=label+' · ảnh minh họa';
  $d('.deep-info h4').textContent=label;
  $d('.deep-blurb').textContent=copy;
  $d('.deep-meta').textContent=(d.id==='bep'?deepDong(metric):metric+(d.id==='forme'?' đ':''))+' · '+other;
  if(d.id==='gian')extra.innerHTML='<p class="deep-caption">Đang xem</p><strong>'+deepEsc(label)+'</strong><p>'+deepEsc(metric+' · '+other)+'</p>';
  if(d.id==='forme'){
   const lookup=size==='XS'?0:size==='XL'?2:deepSizes.indexOf(size);
   const basis=deepMeasures.forme[cur][lookup], delta=size==='XS'?-1:size==='XL'?1:0;
   const chest=basis[0]+delta*4,length=basis[1]+delta*2;
   extra.innerHTML='<p class="deep-caption">Chọn cỡ để xem số đo của trang phục</p><div class="deep-sizes">'+deepSizeList(cur).map(k=>'<button type="button" data-size="'+k+'" aria-pressed="'+(k===size)+'">'+k+'</button>').join('')+'</div><dl><div><dt>Vòng ngực áo</dt><dd>'+chest+' cm</dd></div><div><dt>Dài áo</dt><dd>'+length+' cm</dd></div></dl>'+act('pin',pinned?'Đã ghim bộ phối':'Ghim bộ phối');
  }
  if(d.id==='bep'){
   const total=order.reduce((sum,o)=>sum+set[o.index][2]*o.qty,0);
   extra.innerHTML='<label>Khẩu vị <select aria-label="Khẩu vị"><option>Vị gốc</option><option>Không cay</option><option>Cay nhẹ</option></select></label><div class="deep-cart-tools">'+act('less','−')+'<output aria-label="Số phần">'+qty+'</output>'+act('more','+')+act('cart','Thêm vào bàn thử')+'</div><div class="deep-order"><strong>Bàn thử</strong>'+(order.length?'<ul>'+order.map((o,i)=>'<li><span>'+o.qty+' × '+deepEsc(set[o.index][0])+' · '+deepEsc(o.seasoned)+'</span><button type="button" data-delete="'+i+'" aria-label="Bỏ '+deepEsc(set[o.index][0])+'">Bỏ</button></li>').join('')+'</ul>':'<p>Chưa chọn món.</p>')+'<p>Tổng tạm tính <b>'+deepDong(total)+'</b></p></div>';
   $d('select').value=seasoned;
   $d('[data-act=less]').setAttribute('aria-label','Giảm số phần');
   $d('[data-act=more]').setAttribute('aria-label','Tăng số phần');
  }
  if(commit)detailHref();
 }
 function select(i){cur=i;if(!deepSizeList(cur).includes(size))size='M';qty=1;pinned=false;refresh(true);status.textContent='Đang xem: '+set[i][0];}
 function action(e){
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.choice!==undefined){select(+b.dataset.choice);return;}
  if(b.dataset.size){
   size=b.dataset.size;pinned=false;refresh(true);
   $d('[data-size="'+size+'"]').focus();status.textContent='Đã chọn cỡ '+size;return;
  }
  if(b.dataset.delete!==undefined){
   const removed=order.splice(+b.dataset.delete,1)[0];
   refresh(false);$d('[data-act=cart]').focus();status.textContent='Đã bỏ '+set[removed.index][0];return;
  }
  switch(b.dataset.act){
   case 'pin':pinned=true;refresh(true);$d('[data-act=pin]').focus();status.textContent='Đã ghim '+set[cur][0]+', cỡ '+size+' trong bản thử.';break;
   case 'less':case 'more':
    qty=Math.min(8,Math.max(1,qty+(b.dataset.act==='more'?1:-1)));
    refresh(false);$d('[data-act="'+b.dataset.act+'"]').focus();break;
   case 'cart':
    const existing=order.find(o=>o.index===cur&&o.seasoned===seasoned);
    if(existing)existing.qty=Math.min(32,existing.qty+qty);
    else order.push({index:cur,seasoned,qty});
    refresh(false);$d('[data-act=cart]').focus();status.textContent='Đã thêm '+set[cur][0]+' vào bàn thử.';break;
  }
 }
 function change(e){if(e.target.matches('select'))seasoned=e.target.value;}
 el.addEventListener('click',action);el.addEventListener('change',change);
 const teaser=view.querySelector('.story-teaser');
 const panelLink=document.createElement('button');
 panelLink.type='button';panelLink.className='deep-teaser-link';
 panelLink.textContent=d.id==='gian'?'So ba công trình':d.id==='forme'?'Mở phòng thử':'Mở menu tương tác';
 panelLink.onclick=()=>{el.scrollIntoView({behavior:allowMotion()?'smooth':'instant',block:'start'});$d('[data-choice="'+cur+'"]').focus({preventScroll:true});};
 if(teaser)teaser.append(panelLink);
 const offerItems=[...story.querySelectorAll('.story-offers li')];
 const links=offerItems.map((item,i)=>{
  const jump=document.createElement('button');jump.type='button';jump.className='deep-jump';
  jump.textContent=d.id==='gian'?'Xem công trình':d.id==='forme'?'Thử bộ phối':'Tùy chỉnh món';
  jump.onclick=()=>{const mapped=i;select(mapped);el.scrollIntoView({behavior:typeof allowMotion==='function'&&allowMotion()?'smooth':'instant',block:'start'});$d('[data-choice="'+mapped+'"]').focus({preventScroll:true});};
  item.querySelector('.story-offer-copy').append(jump);return jump;
 });
 refresh(false);
 return ()=>{el.removeEventListener('click',action);el.removeEventListener('change',change);links.forEach(b=>{b.onclick=null});panelLink.onclick=null;};
}
