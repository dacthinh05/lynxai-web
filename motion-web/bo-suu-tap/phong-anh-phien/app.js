(() => {
const Q=(q)=>document.querySelector(q), root=Q('.exposure'), frame=Q('.ex-view'), optical=Q('#optical'), bar=Q('#scrub'), follow=Q('#follow'), rm=matchMedia('(prefers-reduced-motion:reduce)');
const data=[
 {name:'Vệt son',kind:'Chân dung',tech:'Chân dung · 85 mm · f/2',file:'portrait.webp',alt:'Chân dung trong áo đỏ với bóng xiên',note:'Một nguồn cứng đánh chéo qua mặt, bóng rơi về phải. Lấy nét ở mắt gần máy; để phần vải chìm dần vào nền.',ops:'Một nền, một nguồn cứng'},
 {name:'Dấu thủy tinh',kind:'Tĩnh vật thương hiệu',tech:'Tĩnh vật · 50 mm · f/5.6',file:'still.webp',alt:'Tĩnh vật thủy tinh mận đỏ được chiếu xiên',note:'Đặt nguồn hơi lệch sau để thấy viền thủy tinh. Đưa giấy sáng lên trước cho hình có độ sâu mà không làm phẳng khối.',ops:'Ánh viền, phông giấy cùng chất liệu'},
 {name:'Hành lang',kind:'Không gian',tech:'Không gian · 35 mm · f/8',file:'space.webp',alt:'Hành lang tông son có vệt sáng hình học',note:'Giữ hai đường đứng thẳng. Khung rộng giữ đường sáng từ trước tới cuối hành lang mà không kéo méo vật ở sát cạnh.',ops:'Khung rộng và vị trí đứng cố định'}
];
const clamp=(t)=>Math.max(0,Math.min(1,t)), smooth=(t)=>{t=clamp(t);return t*t*(3-2*t)};
let ticking=0,last=-1,override=false,shot=0;
function frameAt(p){
 last=p;const light=smooth(p/.58), expose=smooth((p-.17)/.65),settle=smooth((p-.38)/.61);
 const style=optical.style;
 style.setProperty('--iris',(4+82*expose)+'%');style.setProperty('--beam',(12-25*light)+'deg');style.setProperty('--lamp',(14-28*light)+'deg');style.setProperty('--blur',(9*(1-settle))+'px');style.setProperty('--frame',.82+settle*.19);style.setProperty('--aim',(-9*(1-settle))+'%');style.setProperty('--expose',.62+.38*light);style.setProperty('--move',(31*(1-settle))+'px');style.setProperty('--treat',(27*(1-settle))+'px');
 Q('#status').textContent=p<.24?'01 · Dịch đèn vào set':p<.50?'02 · Mở khẩu, ngắm khung':p<.78?'03 · Dịch điểm nét':'04 · Chốt khung sáng';
 bar.setAttribute('aria-valuetext',Q('#status').textContent);bar.value=Math.round(100*p);
}
function tick() {ticking=0;const p=override?Number(bar.value)/100:rm.matches?1:clamp(-root.getBoundingClientRect().top/Math.max(1,root.offsetHeight-frame.offsetHeight));if(Math.abs(last-p)>.003) frameAt(p)}
const queue=()=>{if(!ticking)ticking=requestAnimationFrame(tick)};
addEventListener('scroll',()=>{if(!override)queue()},{passive:true});addEventListener('resize',queue,{passive:true});
bar.addEventListener('input',()=>{override=true;follow.hidden=rm.matches;queue()});
follow.addEventListener('click',()=>{override=false;follow.hidden=true;bar.focus();queue()});
rm.addEventListener('change',()=>{override=false;follow.hidden=true;queue()});queue();
const compare=Q('#compare'), blade=Q('#blend'), shotButtons=[...document.querySelectorAll('[data-shot]')];
function pick(i){
 shot=i;const d=data[i];for(let n=0;n<shotButtons.length;n++)shotButtons[n].setAttribute('aria-pressed',String(n===i));
 Q('#shot-name').textContent=d.name;Q('#shot-technical').textContent=d.tech;Q('#shot-note').textContent=d.note;
 [...compare.querySelectorAll('img')].forEach(img=>img.src=d.file);compare.querySelector('.raw').alt=d.alt+' — khung rộng';
}
shotButtons.forEach(b=>b.addEventListener('click',()=>pick(Number(b.dataset.shot))));
function bench(){
 const mm=Number(Q('input[name=lens]:checked').value),k=(mm-35)/50;
 compare.style.setProperty('--zoom',1.01+k*.49);compare.style.setProperty('--wash',1-k*.10);compare.style.setProperty('--cut',blade.value+'%');
 Q('#label-mm').textContent=mm+' mm';Q('#lens-note').textContent=mm===35?'35 mm · góc rộng, giữ đường nét quanh chủ thể.':mm===50?'50 mm · cân bằng giữa chủ thể và bối cảnh.':'85 mm · khuôn hình hẹp, bóc chủ thể khỏi bối cảnh.';
 blade.setAttribute('aria-valuetext',blade.value+' phần trăm khung rộng');
}
Q('.bench-copy').addEventListener('change',bench);blade.addEventListener('input',bench);bench();
const mode=Q('#mode'),time=Q('#time');
function session(){
 const i=Number(mode.value),n=Number(time.value), d=data[i];Q('#session-name').textContent=d.kind+' · '+60*n+' phút';
 Q('#session-sets').textContent=String(Math.min(4,n+(i===1?1:0)));Q('#session-delivery').textContent=(n*[4,5,6][i])+' ảnh';
 Q('#session-hint').textContent=d.ops;
}
mode.addEventListener('change',session);time.addEventListener('change',session);Q('#shot-to-session').addEventListener('click',()=>{mode.value=String(shot);session()});session();
})();
