(()=>{
 'use strict';
 const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],cot=$('#cot'),N=21,keo=$$('.keo input'),nut=$$('[data-kieu]');
 cot.innerHTML=Array.from({length:N},(_,i)=>'<i style="--i:'+i+'"></i>').join('');
 const LOI=['Tiếng trống chân và đàn bass đầy hơn, giọng hát giữ nguyên.','Cả ba dải ngang nhau, đúng như bản thu.','Bớt trầm, nâng dải giữa để nghe rõ lời khi xem phỏng vấn.'];
 /* Ba núm trầm, trung, cao trộn mượt sang nhau trên 21 cột. */
 function ve(){
  const v=keo.map(x=>+x.value);
  [...cot.children].forEach((c,i)=>{
   const x=i/(N-1),w=[0,.5,1].map(t=>Math.exp(-(((x-t)/.24)**2))),s=w[0]+w[1]+w[2],db=(w[0]*v[0]+w[1]*v[1]+w[2]*v[2])/s;
   c.style.setProperty('--h',(76+db*4)+'%');
  });
  keo.forEach((x,i)=>{const t=(v[i]>0?'+':'')+String(v[i]).replace('-','−')+' dB';x.previousElementSibling.textContent=t;x.setAttribute('aria-valuetext',t);});
  let k=-1;nut.forEach((b,i)=>{const d=b.dataset.kieu===v.join(',');b.setAttribute('aria-pressed',d);if(d)k=i;});
  $('#loi-am').textContent=k<0?'Đường chỉnh riêng của bạn.':LOI[k];
 }
 keo.forEach(x=>x.addEventListener('input',ve));
 nut.forEach(b=>b.addEventListener('click',()=>{b.dataset.kieu.split(',').forEach((v,i)=>{keo[i].value=v;});ve();}));
 ve();
 $('#don').addEventListener('submit',e=>{e.preventDefault();const c=e.target.querySelector(':checked');$('#giu-ra').textContent='Đã đặt thử M–1 dây '+c.value+', '+(+c.dataset.gia).toLocaleString('vi-VN')+' đ. Đây là trang mẫu nên không có đơn thật.';});
 $('#don').addEventListener('change',()=>{$('#giu-ra').textContent='';});
})();
