(()=>{
 'use strict';
 const $=s=>document.querySelector(s),ve=PhimCuon.keo($('#khay-phim'),'media/','khay-keo',undefined,'khay'),it=matchMedia('(prefers-reduced-motion: reduce)');
 /* Ba khay nằm ở ba quãng của cùng một cảnh lia máy. */
 const DEN=[.04,.5,.9];let o=DEN[0],r=0;
 function toi(d){cancelAnimationFrame(r);const a=o,t0=performance.now(),dai=it.matches?1:900;const b=n=>{const t=Math.min(1,(n-t0)/dai);o=a+(d-a)*(t*t*(3-2*t));ve(o);if(t<1)r=requestAnimationFrame(b);};r=requestAnimationFrame(b);}
 $('#chon').addEventListener('change',e=>toi(DEN[e.target.value]));$('#chon').addEventListener('submit',e=>e.preventDefault());ve(o);
 const v=$('#vong');let so='';
 const doi=()=>{const d=v.value/Math.PI;so=d.toFixed(1).replace('.',',');$('#dai').textContent=v.value+' mm';$('#tron').style.setProperty('--d',d.toFixed(2));$('#ni').textContent=so;v.setAttribute('aria-valuetext',v.value+' mm, lòng nhẫn '+so+' mm');$('#kq').textContent='Lòng nhẫn '+so+' mm. Mỗi tiệm đánh số cỡ một kiểu, nên cứ đưa số đo này cho tiệm.';};
 v.addEventListener('input',()=>{doi();$('#giu-ra').textContent='';});doi();
 $('#giu').addEventListener('click',()=>{$('#giu-ra').textContent='Đã giữ thử số đo '+so+' mm. Đây là trang mẫu nên không có đơn thật.';});
})();
