(()=>{
 'use strict';
 const $=s=>document.querySelector(s),can=$('#can'),ra=$('#den-ra'),ve=PhimCuon.keo($('#den-phim'),'media/','can',undefined,'den');
 /* Trong phim (43 khung), nắp bắt đầu nhô quanh khung 13, đèn sáng từ khung 16, nắp đứng hẳn quanh khung 28. */
 const doi=()=>{const v=+can.value/100;ve(v);ra.textContent=v<.3?'Đèn đang gập trong nắp máy.':v<.38?'Nắp đèn đang nhô lên.':v<.65?'Đèn đã sáng, nắp còn nhô nốt.':'Đèn đã mở, chiếu qua màn mưa.';};
 can.addEventListener('input',doi);doi();
 $('#hen').addEventListener('submit',e=>{e.preventDefault();$('#hen-ra').textContent='Đã giữ thử buổi '+new FormData(e.target).get('gio')+'. Đây là trang mẫu nên không có lịch thật.';});
 $('#hen').addEventListener('change',()=>{$('#hen-ra').textContent='';});
 /* Menu trong suốt khi phim đang chạy. Phim trôi lên thì menu có nền đặc để chữ bên dưới không lẫn vào. */
 const khung=$('[data-khung]'),menu=$('header'),nen=()=>menu.classList.toggle('dac',khung.getBoundingClientRect().top<-1);
 addEventListener('scroll',nen,{passive:true});nen();
})();
