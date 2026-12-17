'use strict';
(() => {
const $=s=>document.querySelector(s),a=$('#actor'), seq=$('#seq'),copy=JSON.parse($('#data').textContent),choices=Array.from(document.querySelectorAll('[data-choice]')),products=Array.from(document.querySelectorAll('[data-item]')), chapters=Array.from(document.querySelectorAll('.chapter')),ticks=Array.from(document.querySelectorAll('.ticks i')),id=document.body.className,cat=id==='ram',otter=id==='chao',rabbit=id==='bobong',red=matchMedia('(prefers-reduced-motion: reduce)'),{body,pose,g,e,p,line,rect,label}=Toons;
let selection=0,size=1,box=[],mild=false,paused=red.matches,parts={},stageVisible=true,heroVisible=true,now=0,last=0,raf=0,next=0,activeStep=0;
const colors=[['#f95439','#be2325'],['#409dff','#1d3c94'],['#ae70ff','#522080']], pastry=['#fff3b5','#95543a','#ff8a95'], prices=[18000,22000,20000],notes=['Bơ sữa','Ca cao','Dâu'];
const roll=(from,to)=>Math.min(1,Math.max(0,(from-to)/.65));
function apply(){const trans=pose(id,now*(cat?1:otter?2/3:.5));for(const key in parts){const f=trans[key];if(f)for(const el of parts[key])el.setAttribute('transform',f)}}
function play(t){raf=0;if(paused||document.hidden||!heroVisible)return;if(t-last>=1000/40){now+=Math.min(.06,(t-last)/1000);last=t;apply()}raf=requestAnimationFrame(play)}
function restart(){if(!raf&&!paused&&heroVisible&&!document.hidden){last=performance.now();raf=requestAnimationFrame(play)}}
function refresh(){
let s=body(id);
if(cat){s=s.replace('#f95439',colors[selection][0]).replace('#be2325',colors[selection][1])}
else if(otter){const extras=['<path d="M-16 -3Q-6 -27 16 -2H5V12H-5V-3Z" fill="#ffe5ad" stroke="#402419" stroke-width="3"/>','<path d="M-10 12C-31 -13 14 -24 17 -1C13 9 -2 -5 -4 6L1 15Z" fill="#ff7759" stroke="#402419" stroke-width="3"/>','<path d="M-18 4L-10 -9L13 -7L19 3L4 14Z" fill="#99513a" stroke="#402419" stroke-width="3"/>'];s=s.replaceAll('<rect x="-14" y="-9" width="28" height="18" rx="5" fill="#ffbd56" stroke="#392221" stroke-width="3"/>',extras[selection])}
else{s=s.replace('#fff3b5',pastry[selection]).replace('#fff8d9',pastry[selection])}
a.innerHTML=s;parts={};a.querySelectorAll('[data-part]').forEach(q=>(parts[q.dataset.part]??=[]).push(q));apply();
}
const N=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join(''),D='#181e30',cream='#fff3d6';
const scale=(s,x,y)=>'translate('+x+' '+y+') scale('+s+') translate('+(-x)+' '+(-y)+')';
function story(f){
const pos=Math.max(0,Math.min(f,2)), idx=Math.round(pos);activeStep=idx;
ticks.forEach((v,i)=>v.classList.toggle('on',i===idx));
let draw='';
if(cat){
 const [c,d]=colors[selection],j=p('M208 89L258 69L322 69L390 89L477 137L541 321L452 350L405 245L417 434Q288 467 163 434L175 245L128 350L39 321L103 137Z',c,D,7)+p('M165 310Q288 333 415 310L416 435Q288 455 164 431Z',d)+p('M204 88L256 60L290 92L324 60L389 88L343 137L290 111L239 137Z',cream,D,7)+p('M90 176L176 210L161 242L78 210Z M490 176L405 210L419 242L503 210Z',cream,D,5)+rect(157,412,266,35,9,D)+line('M290 105V431M238 297L195 335M342 297L385 335',D,9)+line('M290 120V440',cream,2)+N(18,i=>line('M'+(164+i*14)+' 417v22','#495068',3))+label(355,220,'R',73,cream)+rect(281,126,19,33,4,cream,D,4);
 let yy=pos<1?108+pos*210:318+(pos-1)*110,xx=pos<1?290+72*pos:362-72*(pos-1),s=1.02+Math.sin(pos*Math.PI/2)*.28;
 draw=g(j,'translate(0 '+((1-pos)*46)+') '+scale(s,290,257))+e(xx,(yy-257)*s+257+(1-pos)*46,41,41,'none',cream,3)+e(xx,(yy-257)*s+257+(1-pos)*46,49,49,'none',D,2);
}else if(otter){
const noodle=N(13,i=>line('M'+(165+i*9)+' '+(265+i*3)+'q32 -17 49 -5t65 -1t56 0t45 -15',i%2?'#ffdc64':'#f5ab41',7));
const vegetables=N(18,i=>{const x=165+((i*119)%260),y=259+(i*13)%43;return g(i%3?e(0,0,12,8,i%2?'#77a942':'#f55030',D,2):rect(-8,-9,19,19,4,['#efce93','#fc8c71','#a86743'][selection],D,2),'translate('+x+' '+(y-Math.sin(Math.PI*Math.min(pos,1))*(49+((i*99)%166)))+') rotate('+(pos*120+i*124)+')')});
draw=e(280,427,193,18,'#bb5d1a')+g(e(290,288,193,53,D,'#5c3020',9)+noodle+vegetables+p('M97 289Q276 355 481 289Q454 428 315 428Q133 433 97 289','#154045',D,7)+line('M111 304L17 251','#5c3020',22)+line('M130 340Q169 407 266 404','#618981',9),'rotate('+(-11*Math.sin(pos*Math.PI))+' 290 289)')+g(line('M0 0L130 -143M15 7L158 -127',D,9),'translate('+(240+pos*44)+' '+(245-Math.sin(pos*Math.PI/2)*104)+')')+(pos>1?g(p('M209 108Q222 167 292 137L314 107Z','#8b3325',D,3)+N(7,i=>e(247+(i*8),128+(pos-1)*(i*15+35),4,6,'#8b3325'))+line('M209 108L93 74',D,10),'rotate('+((pos-1)*38)+' 248 116)'):'');
}else{
const c=pastry[selection],cookie=e(0,0,71,71,c,'#6e3926',6)+e(0,0,57,57,'none','#bd8046',4)+N(8,i=>e(39*Math.cos(i*.785),39*Math.sin(i*.785),7,8,['#daa352','#4e2618','#c23247'][selection]))+e(0,0,19,19,['#ffe891','#4d2928','#de3f52'][selection]);
draw=rect(36,120,508,277,18,pos<1?'#ba6040':'#fff7e6','#5d3244',6)+rect(50,139,480,238,14,'#f1ac63','#5d3244',5)+N(3,i=>g(cookie,'translate('+(126+i*164)+' '+(265-(1-Math.min(pos,1))*45)+') rotate('+(45*pos+i*43)+') scale('+(.84+.14*Math.min(pos,1))+')'))+
(pos<1?g(rect(32,212,520,41,20,'#cb7f4d',D,4)+rect(100,182,380,104,39,'#ffcd82',D,4),'translate(0 '+(-123+303*pos)+') rotate(-5 290 242)'):g(rect(36,111,508,277,18,'#fff7e6','#5d3244',6)+rect(243,111,83,277,0,'#37795c')+rect(36,221,508,61,0,'#37795c')+p('M287 248C99 31 98 313 287 248C468 39 479 320 287 248','#88b683','#224e39',6)+e(287,248,33,31,'#f4d57c','#254731',6),'translate(0 '+((pos-2)*410)+')'));
}
seq.innerHTML=draw;
}
function drawScroll(){next=0;if(!stageVisible)return;
const m=chapters.map(ch=>ch.getBoundingClientRect()),anchor=window.innerHeight*(window.innerWidth<760?.71:.55),u=(anchor-m[0].top-m[0].height/2)/(m[1].top-m[0].top);story(paused?Math.round(u):u)}
function watchScroll(){if(!next)next=requestAnimationFrame(drawScroll)}
function updateResult(){
const out=$('#result');
if(cat){out.textContent='R01 · '+copy.opts[selection]+' · Cỡ '+copy.cards[size][0]+' · 690.000 đ'}
if(otter){out.textContent=copy.cards[selection][0]+' · '+copy.cards[selection][1]+' · '+(mild?'Bớt cay':'Theo vị của bếp');$('.reset').textContent=mild?'Giữ vị gốc':'Bớt cay'}
if(rabbit){out.textContent=box.length?box.map(i=>notes[i]).join(' + ')+' · '+box.reduce((s,i)=>s+prices[i],0).toLocaleString('vi-VN')+' đ'+(box.length===3?' · Đủ hộp':' · Còn '+(3-box.length)+' chỗ'):'Hộp đang trống. Chọn vị đầu tiên nhé.'}
products.forEach((v,i)=>{if(!rabbit){const on=i===(cat?size:selection);v.setAttribute('aria-pressed',on);v.lastElementChild.textContent=on?'Đã chọn':cat?'Chọn cỡ '+copy.cards[i][0]:'Chọn món này'}else{v.disabled=box.length===3;v.lastElementChild.textContent=box.length===3?'Hộp đã đầy':'Thêm một chiếc'}})
}
function choose(i){selection=i;choices.forEach((v,n)=>v.setAttribute('aria-pressed',i===n));$('#note').textContent=copy.desc[i];refresh();updateResult();story(activeStep);watchScroll()}
choices.forEach((b,i)=>b.onclick=()=>choose(i));
products.forEach((b,i)=>b.onclick=()=>{if(cat)size=i;else if(otter)choose(i);else if(box.length<3)box.push(i);updateResult()})
if($('.reset'))$('.reset').onclick=()=>{if(otter)mild=!mild;else box=[];updateResult()};
function mode(value){paused=value;$('#pause').textContent=paused?'Phát tiếp':'Tạm dừng';$('#pause').setAttribute('aria-label',paused?'Phát chuyển động':'Tạm dừng chuyển động');watchScroll();restart()}
$('#pause').onclick=()=>mode(!paused);
red.addEventListener('change',()=>mode(red.matches));
document.addEventListener('visibilitychange',restart);
addEventListener('scroll',watchScroll,{passive:true});addEventListener('resize',watchScroll,{passive:true});
const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.target===a)heroVisible=entry.isIntersecting;else stageVisible=entry.isIntersecting}watchScroll();restart()});
observer.observe(a);observer.observe(seq);
choose(0);mode(paused);
})();
