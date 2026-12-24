(()=>{
 'use strict';
 const $=s=>document.querySelector(s),f=$('#don'),GIA={ao:['Áo khoác',1890000],quan:['Quần',890000],giay:['Giày',1650000]};
 const chon=()=>{const d=new FormData(f);return d.getAll('mon').map(k=>({ten:GIA[k][0]+' cỡ '+d.get(k),gia:GIA[k][1]}));};
 function tinh(){
  const c=chon();
  $('#ke').textContent=c.length?c.map(x=>x.ten).join(', '):'Chưa chọn món nào.';
  $('#tien').textContent=c.reduce((s,x)=>s+x.gia,0).toLocaleString('vi-VN')+' đ';
  f.querySelector('button').disabled=!c.length;$('#giu-ra').textContent='';
 }
 f.addEventListener('change',tinh);
 f.addEventListener('submit',e=>{e.preventDefault();$('#giu-ra').textContent='Đã giữ thử: '+chon().map(x=>x.ten).join(', ')+'. Đây là trang mẫu nên không có đơn thật.';});
 tinh();
})();
