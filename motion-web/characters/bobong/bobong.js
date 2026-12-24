(()=>{
 'use strict';
 const $=s=>document.querySelector(s),chon=[...document.querySelectorAll('[data-banh]')],o=$('#o'),ra=$('#ra'),lai=$('#lai');
 const banh=[['Cốc quy bơ',18,'quy-bo.webp'],['Vòng khoai môn',26,'vong-tim.webp?v=2'],['Vòng dâu',26,'vong-hong.webp?v=2']];
 const don=$('#don'),nap=$('#nap'),bao=$('#bao'),tien=()=>(hop.reduce((s,i)=>s+banh[i][1],0)*1000).toLocaleString('vi-VN');
 const mai=(()=>{const d=new Date();d.setDate(d.getDate()+1);return ['Chủ nhật','thứ Hai','thứ Ba','thứ Tư','thứ Năm','thứ Sáu','thứ Bảy'][d.getDay()]+' '+d.getDate()+'/'+(d.getMonth()+1);})();
 $('#hoi-me').textContent='Ghé lấy mẻ nào sáng mai, '+mai+'?';
 let hop=[];
 const mo=()=>{nap.hidden=true;o.inert=false;bao.textContent='';};
 function ve(moi){
  mo();lai.textContent='Xếp lại từ đầu';
  o.replaceChildren(...[0,1,2].map(i=>{
   if(hop[i]===undefined)return document.createElement('i');
   const b=document.createElement('button'),a=new Image(),[ten,,tep]=banh[hop[i]];
   b.type='button';b.setAttribute('aria-label','Lấy '+ten+' ra khỏi hộp');a.src='media/'+tep;a.alt='';b.append(a);
   b.onclick=()=>{hop.splice(i,1);ve();(o.querySelector('button')||chon[0]).focus();};
   if(i===moi&&!matchMedia('(prefers-reduced-motion: reduce)').matches)b.animate([{transform:'translateY(-40px) scale(.8)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.9,.2,1)'});
   return b;
  }));
  const du=hop.length===3;
  ra.textContent=!hop.length?'Hộp đang trống, còn ba chỗ.':hop.map(i=>banh[i][0]).join(', ')+'. '+tien()+'\u00a0đ'+(du?'. Hộp đã đầy.':'. Còn '+(3-hop.length)+' chỗ.');
  chon.forEach(b=>b.disabled=du);lai.disabled=!hop.length;
 }
 chon.forEach(b=>b.onclick=()=>{hop.push(+b.dataset.banh);ve(hop.length-1);if(hop.length===3)(don.querySelector('[name=me]:checked')||don.querySelector('[name=me]')).focus({preventScroll:true});});
 lai.onclick=()=>{hop=[];ve();chon[0].focus({preventScroll:true});};
 don.addEventListener('change',mo);
 don.addEventListener('submit',async e=>{
  e.preventDefault();const me=new FormData(don).get('me');
  if(hop.length<3){bao.textContent='Hộp còn '+(3-hop.length)+' chỗ, bạn xếp thêm bánh nhé.';return;}
  if(!me){bao.textContent='Bạn chọn mẻ để ghé lấy nhé.';don.querySelector('[name=me]').focus({preventScroll:true});return;}
  const mon=banh.map((b,i)=>[hop.filter(x=>x===i).length,b[0].toLowerCase()]).filter(x=>x[0]).map(x=>x.join(' ')).join(', ');
  $('#nhan').innerHTML='<b>Bơ Bông</b>'+mon+'<br>mẻ '+me+', '+mai;nap.hidden=false;o.inert=true;lai.textContent='Mở nắp, xếp lại từ đầu';
  const tin='Chào Bơ Bông, cho mình một hộp ba chiếc: '+mon+'. Mình ghé lấy mẻ '+me+' sáng mai, '+mai+'. Hết '+tien()+' đ.';
  try{await navigator.clipboard.writeText(tin);bao.textContent='Đã đậy nắp và chép đơn. Đây là tiệm mẫu nên chưa có ai nhận.';}catch{bao.textContent=tin;}
 });
 ve();
})();
