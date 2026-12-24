(()=>{
 'use strict';
 const $=s=>document.querySelector(s),f=$('#so'),tien=$('#tien'),cot=$('#cot'),bo=new Set();
 const DICH=[
  {de:'đi biển',ten:'Chuyến đi gồm những gì',anh:'chuyen-di',alt:'Hai người ngồi lái thuyền ra biển, nhìn từ phía sau',khoan:[['Vé khứ hồi hai người',8],['Phòng ba đêm',6],['Ăn uống và thuê thuyền',4]]},
  {de:'mua máy ảnh',ten:'Bộ máy ảnh gồm những gì',anh:'may-anh',alt:'Hai bàn tay đặt máy ảnh lên mặt bàn tròn',khoan:[['Thân máy',14],['Ống kính',5],['Thẻ nhớ và túi',2]]},
  {de:'đóng bàn gỗ',ten:'Chiếc bàn gồm những gì',anh:'ban-go',alt:'Thợ mộc giữ một tấm gỗ trên bàn cưa',khoan:[['Gỗ thông',5],['Công đóng',3],['Giao và lắp',1]]}
 ];
 const so=n=>String(n).replace('.',',')+' triệu',nay=new Date();
 const thang=i=>{const d=new Date(nay.getFullYear(),nay.getMonth()+1+i,1);return{ngan:'T'+(d.getMonth()+1),dai:'tháng '+(d.getMonth()+1)+'/'+d.getFullYear()};};
 let anhNay=-1;
 function ve(){
  const g=+tien.value,n=+f.han.value,k=+f.dich.value,d=DICH[k],can=d.khoan.reduce((s,x)=>s+x[1],0);
  let c=0,dat=-1;const du=Array.from({length:n},(_,i)=>{if(!bo.has(i))c+=g;if(dat<0&&c>=can)dat=i;return c;}),tran=Math.max(c,can)*1.06,buoc=n>12?3:1;
  while(cot.children.length>n)cot.lastChild.remove();
  while(cot.children.length<n){const b=document.createElement('button');b.type='button';b.innerHTML='<i><b></b></i><small></small>';b.dataset.i=cot.children.length;cot.append(b);}
  [...cot.children].forEach((b,i)=>{
   const t=thang(i),q=bo.has(i),rong=innerWidth>760,hien=i===dat||(i===n-1&&(rong||i-dat!==1))||(n<=12&&rong);
   b.style.setProperty('--h',du[i]/tran);b.classList.toggle('du',du[i]>=can);b.classList.toggle('bo',q);b.setAttribute('aria-pressed',q);
   b.setAttribute('aria-label',t.dai+', số dư '+so(du[i])+(q?', đã bỏ qua':''));b.querySelector('b').textContent=hien?String(du[i]).replace('.',','):'';
   b.querySelector('small').textContent=i%buoc&&innerWidth>760?'':t.ngan;
  });
  cot.parentElement.classList.toggle('nhieu',n>12);
  $('#moc').style.setProperty('--m',can/tran);$('#ghi').textContent='Cần '+so(can);
  $('#cau').innerHTML='Để riêng '+so(g)+' mỗi tháng, '+(dat<0?'hết '+n+' tháng <b class="thieu">còn thiếu '+so(can-c)+'</b> để '+d.de:'<b>'+thang(dat).dai+'</b> đủ tiền '+d.de);
  $('#muc').textContent=so(g);tien.setAttribute('aria-valuetext',so(g));
  f.querySelectorAll('[data-buoc]').forEach(b=>{b.disabled=b.dataset.buoc<0?g<=.5:g>=10;});
  const p=Math.min(100,Math.round(c/can*100));$('#anh').style.setProperty('--p',p+'%');$('#phan').textContent=p+'%';
  $('#du').textContent=c>can?'Đủ, còn dư '+so(c-can):c===can?'Vừa đủ':'Có '+so(c)+' trong '+so(can);
  if(anhNay!==k){anhNay=k;$('#anh').querySelectorAll('img').forEach((m,i)=>{m.src='media/'+d.anh+'.webp';if(i)m.alt=d.alt;});$('#ten-dich').textContent=d.ten;$('#khoan').innerHTML=d.khoan.map(x=>'<tr><th scope="row">'+x[0]+'</th><td>'+so(x[1])+'</td></tr>').join('');$('#cong').textContent=so(can);}
  const q=[...bo].filter(i=>i<n).length;$('#meo').textContent=q?'Đang bỏ qua '+q+' tháng. Chạm lại vào cột gạch chéo để góp tháng đó.':'Tháng nào kẹt tiền thì chạm vào cột của tháng đó để bỏ qua.';
 }
 f.addEventListener('input',ve);f.addEventListener('submit',e=>e.preventDefault());
 f.addEventListener('click',e=>{
  const b=e.target.closest('[data-buoc]'),c=e.target.closest('#cot button');
  if(b){tien.value=+tien.value+ +b.dataset.buoc;ve();}
  if(c){const i=+c.dataset.i;bo.has(i)?bo.delete(i):bo.add(i);ve();}
 });
 addEventListener('resize',ve,{passive:true});ve();
})();
