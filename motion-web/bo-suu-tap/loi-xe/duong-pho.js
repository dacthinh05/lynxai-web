(()=>{
 const khung=document.querySelector('#pho'),nut=document.querySelector('#pho-nut');
 nut.hidden=false;
 nut.addEventListener('click',()=>{const sang=khung.classList.toggle('sang');nut.textContent=sang?'Tắt đèn sau':'Bật đèn sau';});
})();
