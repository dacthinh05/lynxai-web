'use strict';
const outfitLooks=[
 {name:'Đỏ son',tag:'Đỏ gạch · Than chì',theme:'#573534',photo:'outfit0',parts:[
  ['V01','Áo khoác đỏ gạch','Linen pha, vai xuôi',520000,35,31,[41,25,77,54]],
  ['V02','Áo gân màu kem','Merino dệt gân',190000,51,26,[36,29,64,52]],
  ['V03','Quần tây than chì','Twill mềm, ống thẳng',340000,53,64,[29,50,70,85]],
  ['V04','Loafer đen','Da mờ, đế thấp',130000,51,88,[26,80,75,98],'shoes']
 ]},
 {name:'Nắng',tag:'Vàng bơ · Caramel',theme:'#845d35',photo:'outfit1',parts:[
  ['N01','Áo khoác vàng bơ','Linen, dáng lửng',460000,34,31,[24,25,74,54]],
  ['N02','Áo trong màu ngà','Cotton, không tay',250000,52,29,[34,30,67,54]],
  ['N03','Quần caramel','Cotton pha, chân rộng',530000,52,64,[25,47,76,86]],
  ['N04','Sandal kem','Da trơn, quai mảnh',250000,51,90,[25,82,76,98],'shoes']
 ]},
 {name:'Sương',tag:'Xanh khói · Bạc',theme:'#546375',photo:'outfit2',parts:[
  ['S01','Đầm sơ mi xanh khói','Cotton poplin, đai rời',620000,43,54,[21,23,81,72]],
  ['S02','Túi đeo chéo ánh bạc','Da phủ ánh nhẹ, quai mảnh',210000,71,45,[49,43,90,76],'one'],
  ['S03','Boot thấp cổ xám đá','Da mờ, đế thấp',150000,51,88,[25,78,75,99],'shoes']
 ]}
];
const outfitPrice=n=>new Intl.NumberFormat('vi-VN').format(n)+' đ';
function openOutfitLab(d,view){
 if(d.id!=='forme')return null;
 const story=view.querySelector('.story'), teaser=view.querySelector('.story-teaser');
 if(!story)return null;
 const state=new URLSearchParams(location.hash.split('?')[1]||'');
 const bounded=(v,len)=>Math.min(len-1,Math.max(0,Math.floor(Number(v)||0)));
 let look=bounded(state.get('chitiet'),outfitLooks.length), piece=bounded(state.get('mon'),outfitLooks[look].parts.length), bag=[];
 const picked=new Map();
 const widths=outfitLooks.flatMap(o=>o.parts);
 const range=(k,i)=>k==='one'?['Một cỡ']:k==='shoes'?['36','37','38','39','40']:i===1?['XS','S','M','L','XL']:['S','M','L'];
 const sizeOf=(p,i)=>picked.get(p[0])||range(p[7],i)[p[7]==='shoes'?2:p[7]==='one'?0:i===1?2:1];
 const setSize=(p,i,s)=>{if(range(p[7],i).includes(s))picked.set(p[0],s)};
 setSize(outfitLooks[look].parts[piece],look,state.get('co'));
 try{
  const local=JSON.parse(localStorage.getItem('lynx-forme-styling-v1')||'[]');
  if(Array.isArray(local))for(const b of local){const k=outfitLooks.findIndex(o=>o.parts.some(p=>p[0]===b?.id)),p=widths.find(o=>o[0]===b?.id);
   if(p&&range(p[7],k).includes(b.size)&&!bag.some(x=>x.id===b.id))bag.push({id:b.id,size:b.size});
  }
 }catch{}
 const panel=document.createElement('section');panel.className='outfit-lab';panel.setAttribute('aria-label','Phòng phối đồ Forme');
 panel.innerHTML='<header class="outfit-head"><p>FORME STUDIO / PHÒNG PHỐI ĐỒ</p><h3>Chọn một bộ.<br>Thử từng món.</h3><p>So ba bộ trên cùng một người mẫu. Chạm vào các điểm trên ảnh để xem chất liệu, chọn cỡ và tính tổng đồ đã lưu.</p></header><div class="outfit-layout"><section class="outfit-camera" aria-label="Ảnh bộ phối" tabindex="0"><img class="outfit-model" alt="" width="530" height="840" draggable="false" decoding="async"><div class="outfit-pins"></div><div class="outfit-arrows"><button type="button" data-move="-1" aria-label="Bộ trước">‹</button><button type="button" data-move="1" aria-label="Bộ sau">›</button></div><div class="outfit-look-label"><small>LOOKBOOK</small><strong></strong></div></section><div class="outfit-desk"><div class="outfit-thumbs" role="group" aria-label="Các bộ phối"></div><div class="outfit-selects" role="group" aria-label="Món trong bộ phối"></div><section class="outfit-item" aria-label="Chi tiết món"><img alt="" class="outfit-close" width="180" height="180" decoding="async"><div><h4></h4><p class="outfit-fabric"></p><strong class="outfit-price"></strong><label>Cỡ <select aria-label="Cỡ của món"></select></label></div></section><div class="outfit-buttons"><button class="outfit-main" type="button" data-pick>Thêm món</button><button type="button" data-set>Thêm cả bộ</button></div><section class="outfit-bag"><div><strong>Túi phối thử</strong><small>Không đặt hàng hay thanh toán</small></div><ul></ul><p><strong>Tổng</strong><b></b></p></section><p class="outfit-status" role="status"></p></div></div>';
 story.before(panel);
 const q=s=>panel.querySelector(s), many=s=>[...panel.querySelectorAll(s)], cam=q('.outfit-camera'),status=q('.outfit-status');
 const lookButtons=q('.outfit-thumbs'),model=q('.outfit-model');
 const text=(s,v)=>q(s).textContent=v;
 function say(s){status.textContent=s}
 function save(){
  try{localStorage.setItem('lynx-forme-styling-v1',JSON.stringify(bag));}catch{}
 }
 function drawBag(){
  q('.outfit-bag ul').innerHTML=bag.map((b,i)=>{
   const p=widths.find(x=>x[0]===b.id);
   return '<li><span>'+p[1]+' · '+b.size+'</span><b>'+outfitPrice(p[3])+'</b><button type="button" data-remove="'+i+'" aria-label="Bỏ '+p[1]+'">Bỏ</button></li>';
  }).join('')||'<li>Chưa thêm món.</li>';
  text('.outfit-bag p b',outfitPrice(bag.reduce((sum,b)=>sum+(widths.find(x=>x[0]===b.id)?.[3]||0),0)));
 }
 function writeState(){
  const t=new URLSearchParams(location.hash.split('?')[1]||'');t.set('chitiet',look);t.set('mon',piece);t.set('co',sizeOf(outfitLooks[look].parts[piece],look));history.replaceState(null,'','#mau/forme?'+t.toString());
 }
 function draw(rebuild=false,commit=false){
  const info=outfitLooks[look], part=info.parts[piece];
  if(rebuild){
   model.src='assets/'+info.photo+'.webp';model.alt='Bộ phối '+info.name+' trên cùng một người mẫu.';
   cam.style.setProperty('--outfit-tone',info.theme);
   text('.outfit-look-label strong',info.name);
   q('.outfit-pins').innerHTML=info.parts.map((p,i)=>'<button type="button" data-part="'+i+'" style="--pin-x:'+p[4]+'%;--pin-y:'+p[5]+'%" aria-label="Xem '+p[1]+'"></button>').join('');
   q('.outfit-selects').innerHTML=info.parts.map((p,i)=>'<button type="button" data-part="'+i+'">'+p[1]+'</button>').join('');
   many('[data-look]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.look)===look)));
  }
  many('[data-part]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.part)===piece)));
  q('.outfit-close').src='assets/'+part[0].toLowerCase()+'-forme.webp';q('.outfit-close').alt='Cận ảnh '+part[1];
  text('.outfit-item h4',part[1]);text('.outfit-fabric',part[2]);text('.outfit-price',outfitPrice(part[3]));
  q('.outfit-item select').innerHTML=range(part[7],look).map(s=>'<option'+(sizeOf(part,look)===s?' selected':'')+'>'+s+'</option>').join('');
  q('[data-set]').textContent='Thêm cả bộ · '+outfitPrice(info.parts.reduce((s,p)=>s+p[3],0));
  if(commit)writeState();
 }
 function animateModel(){
  if(!allowMotion()||!model.animate)return;
  model.animate([{opacity:.35,transform:'translateX(2%)'},{opacity:1,transform:'none'}],{duration:460,easing:'cubic-bezier(.2,.7,.2,1)'});
 }
 function jump(i){look=(i+outfitLooks.length)%outfitLooks.length;piece=0;draw(true,true);animateModel();say('Đang xem bộ '+outfitLooks[look].name+'.');}
 function put(p){const next={id:p[0],size:sizeOf(p,look)},idx=bag.findIndex(b=>b.id===p[0]);if(idx>=0)bag[idx]=next;else bag.push(next)}
 function onClick(e){
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.look!==undefined){jump(Number(b.dataset.look));return}
  if(b.dataset.move!==undefined){jump(look+Number(b.dataset.move));return}
  if(b.dataset.part!==undefined){piece=Number(b.dataset.part);draw(false,true);say('Đang xem '+outfitLooks[look].parts[piece][1]+'.');return;}
  if(b.hasAttribute('data-pick')){put(outfitLooks[look].parts[piece]);save();drawBag();say('Đã lưu món và cỡ vào túi phối thử.');return}
  if(b.hasAttribute('data-set')){outfitLooks[look].parts.forEach(put);save();drawBag();say('Đã lưu cả bộ vào túi phối thử.');return}
  if(b.dataset.remove!==undefined){bag.splice(Number(b.dataset.remove),1);save();drawBag();q('[data-pick]').focus({preventScroll:true});say('Đã bỏ một món khỏi túi phối.')}
 }
 function onChange(e){if(e.target.matches('select')){setSize(outfitLooks[look].parts[piece],look,e.target.value);writeState();say('Đã chọn cỡ '+e.target.value+'.')}}
 const keydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();jump(look+(e.key==='ArrowRight'?1:-1));}};
 let from=null;
 const down=e=>{if(e.target.closest('button'))return;from=[e.clientX,e.clientY,e.pointerId]};
 const up=e=>{if(!from||from[2]!==e.pointerId)return;const dx=e.clientX-from[0],dy=e.clientY-from[1];from=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)jump(look+(dx<0?1:-1));};
 const cancel=()=>{from=null;};
 panel.addEventListener('click',onClick);panel.addEventListener('change',onChange);cam.addEventListener('keydown',keydown);
 cam.addEventListener('pointerdown',down);cam.addEventListener('pointerup',up);cam.addEventListener('pointercancel',cancel);
 function focusLab(){panel.scrollIntoView({behavior:allowMotion()?'smooth':'instant',block:'start'});cam.focus({preventScroll:true});}
 const nav=document.createElement('button');nav.type='button';nav.textContent='Mở phòng phối đồ';nav.onclick=focusLab;teaser?.append(nav);
 story.querySelectorAll('.story-offer-copy').forEach((node,i)=>{const b=document.createElement('button');b.className='deep-jump';b.type='button';b.textContent='Thử bộ phối';b.onclick=()=>{jump(i);focusLab()};node.append(b)});
 lookButtons.innerHTML=outfitLooks.map((it,i)=>'<button type="button" data-look="'+i+'"><img src="assets/'+it.photo+'-sm.webp" alt="" decoding="async" loading="lazy"><span>'+it.name+'</span></button>').join('');
 draw(true,false);drawBag();
 return ()=>{panel.removeEventListener('click',onClick);panel.removeEventListener('change',onChange);cam.removeEventListener('keydown',keydown);cam.removeEventListener('pointerdown',down);cam.removeEventListener('pointerup',up);cam.removeEventListener('pointercancel',cancel);nav.onclick=null;};
}
