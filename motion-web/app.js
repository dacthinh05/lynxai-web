'use strict';
const $=(selector,parent=document)=>parent.querySelector(selector);
const $$=(selector,parent=document)=>[...parent.querySelectorAll(selector)];
const ui={library:$('#library'),view:$('#view'),cards:$('#cards'),filters:$('#filters'),search:$('#search'),favorites:$('#favorites'),count:$('#count')};
const glyphs={
 open:'<path d="M7 17 17 7M9 7h8v8"/>',
 play:'<path d="M7 5v14l11-7Z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="2.6"/>',
 heart:'<path d="M12 21 4 13C-2 7 6-1 12 6 18-1 26 7 20 13Z"/>',
 close:'<path d="M5 5 19 19M19 5 5 19"/>'
};
const signatures={forme:['Thử bộ phối','.outfit-lab'],bep:['Chọn món','.deep-bep'],gian:['So ba công trình','.deep-gian'],vay:['Xem lịch trình','.story-offers'],'lua-bac':['Xem khay nhẫn','#khay']};
const icon=k=>'<svg '+(k==='heart'?'class="fav-icon" ':'')+'aria-hidden="true" viewBox="0 0 24 24">'+glyphs[k]+'</svg>';
let picks=new Set();
try{ picks=new Set(JSON.parse(localStorage.getItem('lynx-motion-picks-v1')||'[]').filter(k=>models.some(d=>d.id===k))); }catch{}
const media=matchMedia('(prefers-reduced-motion: reduce)');
/* The shelf, best first. Light and dark, loud and quiet covers alternate, so no two alike sit side by side.
   Each row: sample, the kind shown under its card, the industry filter it belongs to. */
const shelfRows=[
 ['banh-mut-hien-sau','Tiệm bánh mứt','an-uong'],['son-tac-ke','Tiệm sơn','nha-cua'],['tap-chi-moc','Tạp chí','sang-tao'],['am-co','Tiệm khăn len','thoi-trang'],['second-gear','Tour xe máy','du-lich'],['hat-soc','Tiệm hạt rang','an-uong'],['tam-meo','Tắm mèo','thu-cung'],['lua-ben-tam','Tiệm lụa','thoi-trang'],['bao-tang-anh-sang','Bảo tàng','du-lich'],
 ['phong-anh-phien','Nhiếp ảnh','sang-tao'],['late-shift','Tiệm móng','lam-dep'],['noonish','Lịch họp','dich-vu'],['den-long-lua','Đèn lồng','nha-cua'],
 ['xep-ca-kip','Xếp ca','dich-vu'],['apex','Showroom xe','xe-may'],['nha-thu-cung','Gửi chó mèo','thu-cung'],['ngoc-trai-vinh-em','Ngọc trai','thoi-trang'],
 ['quat-ba-so','Quạt điện','nha-cua'],['afterhours','Đêm nhạc','du-lich'],['van-phong-luat','Luật','dich-vu'],['chao','Quán ăn','an-uong'],
 ['khach-san','Khách sạn','du-lich'],['moi-dau','Spa','lam-dep'],['bobong','Tiệm bánh','an-uong'],['loi-xe','Xe đạp điện','xe-may'],
 ['muoi-ngon','Tiệm móng','lam-dep'],['tuyen-hang','Vận tải','dich-vu'],['ngang-vai','Tiệm tóc','lam-dep'],['hat-dam','Sô-cô-la','an-uong'],
 ['lua-bac','Trang sức','thoi-trang'],['ram','Thời trang','thoi-trang'],['studio-kien-truc','Kiến trúc','nha-cua'],['mono','Tai nghe','xe-may'],
 ['pace','Phòng gym','lam-dep'],['gom-moc','Gốm','nha-cua']
];
/* Newest first; samples not listed here keep their shelf order after these. */
const newest=['am-co','son-tac-ke','hat-soc','banh-mut-hien-sau','second-gear','late-shift','noonish','ngoc-trai-vinh-em','lua-ben-tam','tam-meo','ngang-vai','muoi-ngon','moi-dau','khach-san','quat-ba-so','xep-ca-kip','van-phong-luat','tap-chi-moc','studio-kien-truc','den-long-lua'];
const shelfOrder=shelfRows.map(r=>r[0]);
const shelf=shelfOrder.map(id=>models.find(d=>d.id===id)).filter(Boolean);
const kindOf=Object.fromEntries(shelfRows.map(r=>[r[0],r[1]])),fieldOf=Object.fromEntries(shelfRows.map(r=>[r[0],r[2]]));
/* Samples written in English carry a small tag; they stay in their own industry and also answer to one extra filter. */
const english=new Set(['second-gear','late-shift','noonish']);
const inField=(id,f)=>f==='tieng-anh'?english.has(id):fieldOf[id]===f;
const studioFilters=[
 {id:'all',label:'Tất cả'},{id:'an-uong',label:'Ăn uống'},{id:'lam-dep',label:'Làm đẹp, sức khỏe'},{id:'thoi-trang',label:'Thời trang'},
 {id:'du-lich',label:'Du lịch, sự kiện'},{id:'nha-cua',label:'Nhà cửa'},{id:'thu-cung',label:'Thú cưng'},{id:'xe-may',label:'Xe và thiết bị'},
 {id:'dich-vu',label:'Dịch vụ'},{id:'sang-tao',label:'Sáng tạo'},{id:'tieng-anh',label:'Tiếng Anh'}
].filter(f=>f.id==='all'||shelf.some(d=>inField(d.id,f.id)));
const cardNodes=new Map();
/* A page made for one real shop sits in the grid but is not a sample: it stays out of the shelf, its counts and saving. */
const own=$('.tile.rieng',ui.cards);
/* Raise this whenever a film in ke/ is recorded again. */
const filmVersion=7;
/* Films wait for a tap when the visitor saves data or the line is slow. */
const thrifty=navigator.connection?.saveData===true||/2g/.test(navigator.connection?.effectiveType||'');
let paused=thrifty,cat='all',sort='best',onlyPicks=false,removeHandlers=()=>{},active=null,oldY=0,focusId='',openedFromLibrary=false;
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').trim();
const star=d=>'<button type="button" class="star" data-save="'+d.id+'" aria-label="Lưu '+d.name+'" aria-pressed="'+picks.has(d.id)+'">'+icon('heart')+'</button>';
const group=(d,i)=>d.options.map((v,n)=>'<button data-select="'+n+'" aria-pressed="'+(n===i)+'">'+v+'</button>').join('');
function stage(d,mini){
 const frame=document.createElement('div');
 frame.className='scene '+d.id;
 frame.dataset.choice=d.initial||0;
 frame.innerHTML=d.art.map((img,i)=>'<div class="pane pane'+i+(i===(d.initial&&d.art.length>1?d.initial:0)?' on':'')+'"><img '+(mini?'loading="lazy" ':'')+'alt="" decoding="async" src="assets/'+img+(mini?'-sm':'')+'.webp"></div>').join('')+d.scene;
 if(d.options)$('[data-options]',frame).innerHTML=group(d,d.initial||0);
 if(d.notes&&$('[data-key="note"]',frame))$('[data-key="note"]',frame).textContent=d.notes[0];
 if(mini){
  frame.inert=true;frame.setAttribute('aria-hidden','true');
  $$('[id]',frame).forEach(x=>x.removeAttribute('id'));
  $$('[for]',frame).forEach(x=>x.removeAttribute('for'));
 }
 return frame;
}
const allowMotion=()=>!paused&&!media.matches;

function applyMotion(){
 const allow=allowMotion();
 document.documentElement.classList.toggle('paused',!allow);
 $$('[data-motion]').forEach(b=>{
  const label=media.matches?'Đang giảm chuyển động':allow?'Dừng chuyển động':'Bật chuyển động';
  b.innerHTML=icon(allow?'pause':'play')+'<span>'+label+'</span>';b.setAttribute('aria-label',label);b.disabled=media.matches;b.title=media.matches?'Máy bạn đang bật giảm chuyển động':label;
 });
 window.LynxShowroom?.sync();
}
const hrefOf=d=>d.path||(d.character?'characters/'+d.id+'/index.html':d.archive?'./'+d.id+'/index.html':'#mau/'+d.id);

function gallery(){
 ui.filters.innerHTML=studioFilters.map(f=>'<button type="button" data-cat="'+f.id+'" aria-pressed="'+(f.id==='all')+'">'+f.label+'</button>').join('');
 shelf.forEach((d,i)=>{
  const card=document.createElement('article');
  card.className='tile';card.dataset.id=d.id;
  const attrs='href="'+hrefOf(d)+'"'+(d.character||d.path?'':d.archive?' target="_blank" rel="noopener"':' data-demo="'+d.id+'"');
  card.innerHTML='<a class="tile-link" '+attrs+'><span class="film"><img alt="" width="704" height="396" decoding="async" '+(i<4?'fetchpriority="high"':'loading="lazy"')+' src="ke/'+d.id+'.webp?v='+filmVersion+'">'+
   '<video muted loop playsinline disablepictureinpicture preload="none" tabindex="-1" aria-hidden="true" data-src="ke/'+d.id+'.mp4?v='+filmVersion+'"></video>'+'</span>'+
   '<span class="tile-line"><h3>'+d.name.split(' · ')[0]+'</h3><span class="kind">'+kindOf[d.id]+(english.has(d.id)?' <span class="tieng">Tiếng Anh</span>':'')+'</span></span></a>'+star(d);
  cardNodes.set(d.id,card);ui.cards.insertBefore(card,own);
 });
 filter();
}

/* Cards glide from the old arrangement to the new one. The shelf keeps its height while it happens and
   the visitor stays at the filter bar, so nothing jumps. */
function regroup(change){
 const live=allowMotion()&&!ui.library.hidden&&document.body.animate,h=innerHeight,before=new Map();
 if(live)cardNodes.forEach((c,id)=>{if(!c.hidden){const b=c.getBoundingClientRect();if(b.bottom>0&&b.top<h)before.set(id,b);}});
 const old=ui.cards.children.length&&[...ui.cards.children].filter(c=>!c.hidden).map(c=>c.dataset.id).join();
 /* Measured first: a shorter shelf can push the bar out of its sticky place. */
 const rest=$('.filter-dock').getBoundingClientRect().bottom+8;
 change();
 if(!old||old===[...ui.cards.children].filter(c=>!c.hidden).map(c=>c.dataset.id).join())return;
 const top=ui.cards.getBoundingClientRect().top;
 if(!ui.library.hidden&&top<rest-2)scrollBy({top:top-rest,behavior:'instant'});
 if(!live)return;
 cardNodes.forEach((c,id)=>{
  if(c.hidden)return;
  const now=c.getBoundingClientRect(),was=before.get(id);
  if(now.top>h||now.bottom<0)return;
  if(!was)c.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:320,delay:90,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});
  else if(Math.abs(was.left-now.left)+Math.abs(was.top-now.top)>1)c.animate([{transform:'translate('+(was.left-now.left)+'px,'+(was.top-now.top)+'px)'},{transform:'none'}],{duration:460,easing:'cubic-bezier(.3,.9,.25,1)'});
 });
}

function filter(){
 const words=fold(ui.search.value).split(/\s+/);
 const newRank=id=>{const k=newest.indexOf(id);return k<0?99:k;};
 let count=0;
 regroup(()=>{
  const order=sort==='new'?[...shelf].sort((a,b)=>newRank(a.id)-newRank(b.id)):shelf;
  order.forEach((d,i)=>{
   const card=cardNodes.get(d.id),text=fold([d.name,d.industry,kindOf[d.id],d.keywords||'',d.hint,studioFilters.find(f=>f.id===fieldOf[d.id])?.label].join(' '));
   card.hidden=!((!onlyPicks||picks.has(d.id))&&(cat==='all'||inField(d.id,cat))&&words.every(w=>text.includes(w)));
   if(!card.hidden)count++;
   const there=ui.cards.children[i];
   /* moveBefore keeps a playing film running while its card changes place. */
   if(there!==card)ui.cards.moveBefore&&card.isConnected?ui.cards.moveBefore(card,there):ui.cards.insertBefore(card,there);
  });
  const ownText=fold([own.textContent,own.dataset.tim].join(' '));
  own.hidden=!(!onlyPicks&&cat==='all'&&words.every(w=>ownText.includes(w)));
 });
 ui.count.textContent='Hiển thị '+count+' trong '+shelf.length+' mẫu';
 $('#empty').hidden=!!count||!own.hidden;
 $('#emptytext').textContent=onlyPicks?'Bấm trái tim trên thẻ mẫu để lưu lại, mẫu đã lưu sẽ nằm ở đây.':'Thử một từ khác, hoặc xem lại tất cả các ngành.';
 ui.favorites.innerHTML=icon('heart')+'Đã lưu';
 ui.favorites.setAttribute('aria-pressed',String(onlyPicks));
 $$('[data-save]').forEach(b=>{const yes=picks.has(b.dataset.save);b.setAttribute('aria-pressed',String(yes));b.setAttribute('aria-label',(yes?'Bỏ lưu ':'Lưu ')+models.find(d=>d.id===b.dataset.save).name)});
 $$('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',String(!onlyPicks&&cat===b.dataset.cat)));
 $$('[data-sort]').forEach(b=>b.setAttribute('aria-pressed',String(sort===b.dataset.sort)));
 window.LynxShowroom?.look();
}

function setupDemo(frame,d){
 const find=s=>$(s,frame), all=s=>$$(s,frame), key=k=>find('[data-key="'+k+'"]'), put=(k,s)=>key(k).textContent=s;
 const panes=all('.pane'), switchArt=n=>panes.forEach((x,i)=>x.classList.toggle('on',n===i));
 const choices=all('[data-select]'), range=find('input[type="range"]');
 let option=d.initial||0,step=0,timer=0,index=0;
 const words=[['Wander','Đi dạo','We wander through the city.','Chúng mình đi dạo quanh thành phố.'],['Bloom','Nở hoa','The roses bloom in May.','Hoa hồng nở vào tháng Năm.'],['Breeze','Gió nhẹ','A cool breeze fills the room.','Một làn gió mát lùa vào phòng.'],['Glow','Tỏa sáng','The lanterns glow at dusk.','Đèn lồng tỏa sáng lúc chạng vạng.']];
 const flash=(flip)=>{const w=words[index];put('term',w[flip?1:0]);put('sample',w[flip?3:2]);put('index',(index+1)+' / '+words.length);put('flip',flip?'Mặt trước':'Lật thẻ');find('.flash').classList.toggle('flipped',flip)};
 const stop=()=>{clearInterval(timer);timer=0;};
 const stepRitual=()=>{const set=option?['Tẩy trang','Rửa mặt','Dưỡng ẩm']:['Làm sạch','Dưỡng ẩm','Chống nắng'];put('ritual',set[step]);put('step',(step+1)+' / 3');switchArt((step+(option?2:0))%3);frame.dataset.step=step};
 const controls=()=>{
  const val=range?Number(range.value):0;
  if(d.id==='ca-phe'){put('brew',['Nhẹ','Thanh','Vừa','Đậm','Rất đậm'][val-1]);put('recipe',(12+val*2)+' g hạt · 270 ml nước');frame.style.setProperty('--coffee',18+val*14+'%')}
 };
 function select(n){
  option=n;frame.dataset.choice=n;
  choices.forEach((x,i)=>x.setAttribute('aria-pressed',String(i===n)));
  if(panes.length>1)switchArt(n);
  if(d.notes&&key('note'))put('note',d.notes[n]);
  if(d.id==='vay')put('place',d.options[n]);
  if(d.id==='forme')put('edition',d.options[n]);
  if(d.id==='gian'){put('spot',d.notes[n]);key('spot').hidden=true;find('.spot').setAttribute('aria-expanded','false')}
  if(d.id==='lua'){step=0;stepRitual();key('skin').innerHTML=option?'Đêm thật<br>dịu êm.':'Một chút<br>ban mai.'}
  if(d.id==='bep'){put('dish',d.options[n]);put('cost',['185.000 đ','145.000 đ','95.000 đ'][n])}
  if(allowMotion()&&frame.animate){
   const type=find('.voyage h2,.menu-copy h2,.edition,.silk h2,.credit b');
   if(type)type.animate([{opacity:.15,transform:'translateY(.14em)'},{opacity:1,transform:'none'}],{duration:470,easing:'ease-out'});
  }controls();
 }
 frame.addEventListener('click',e=>{
  if(d.id==='forme'&&e.target.closest('.pane')){select(panes.indexOf(e.target.closest('.pane')));return}
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-select'))select(+b.dataset.select);
  switch(b.dataset.act){
   case 'spot':key('spot').hidden=!key('spot').hidden;b.setAttribute('aria-expanded',String(!key('spot').hidden));break;
   case 'card':put('greeting',find('input').value.trim()||'Chúc bạn một ngày đầy nắng!');find('.greeting').hidden=false;find('.greeting').focus();break;
   case 'close-card':find('.greeting').hidden=true;find('[data-act="card"]').focus();break;
   case 'ritual':step=(step+1)%3;stepRitual();break;
   case 'word':index=(index+1)%words.length;flash(false);break;
   case 'flip':flash(!find('.flash').classList.contains('flipped'));break;
  }
 });
 if(range)range.addEventListener('input',controls);
 select(option);
 return ()=>stop();
}

function route(){
 removeHandlers();removeHandlers=()=>{};
 const d=sequences.find(d=>location.hash.split('?')[0]==='#mau/'+d.id);
 if(!d){
  if(!active)return;
  ui.view.replaceChildren();ui.view.hidden=true;ui.library.hidden=false;active=null;
  document.title='Motion Web · Lynx AI';applyMotion();scrollTo(0,oldY);
  const target=$('.tile[data-id="'+focusId+'"] .tile-link');
  (target&&!target.closest('.tile').hidden?target:ui.favorites).focus({preventScroll:true});
  openedFromLibrary=false;return;
 }
 if(d.path){location.replace(d.path);return}
 if(!active){oldY=scrollY;focusId=d.id}
 active=d;
 ui.library.hidden=true;ui.view.hidden=false;
 const nextIndex=shelfOrder.indexOf(d.id),next=nextIndex>=0&&shelf.length>1?shelf[(nextIndex+1)%shelf.length]:null;
 const nextHref=next?.path||'';
 document.title=d.name+' · Motion Web · Lynx AI';
 ui.view.innerHTML='<div class="demo-bar"><div class="demo-nav"><button class="back" data-return>'+icon('close')+'Thư viện</button><span class="demo-name"><b>'+d.name+'</b> '+d.industry+'</span></div><div class="demo-actions"><button data-motion class="motion"></button>'+star(d)+(nextHref?'<a class="next shelf-next" href="'+nextHref+'">Mẫu tiếp</a>':'')+'</div></div><main><div class="presentation"></div><div class="demo-tail"><div><h2>'+d.name+' · '+d.industry+'</h2><p>'+d.hint+'</p><small>Trải nghiệm minh họa. Không có giao dịch thật.</small></div>'+(nextHref?'<a class="shelf-next" href="'+nextHref+'">Xem '+next.name+'</a>':'')+'</div></main>';
 const frame=stage(d,false);$('.presentation',ui.view).append(frame);
 const stopDemo=setupDemo(frame,d);
 const mountScene=window.LynxSceneModules?.[d.id];
 let stopScene=()=>{};
 if(typeof mountScene==='function'){
  try{const dispose=mountScene(frame,d,ui.view,allowMotion);if(typeof dispose==='function')stopScene=dispose;}
  catch(error){console.warn('Unable to open optional motion scene: '+d.id,error);}
 }
 const stopStory=typeof setupStory==='function'?setupStory(d,ui.view):()=>{};
 const stopOutfit=typeof openOutfitLab==='function'?openOutfitLab(d,ui.view):null;
 const stopGian=typeof openGianCamera==='function'?openGianCamera(d,ui.view):()=>{};
 const stopDetails=stopOutfit||(typeof setupDetails==='function'?setupDetails(d,ui.view):()=>{});
 removeHandlers=()=>{stopDemo();stopStory();stopDetails();stopGian();try{stopScene()}catch(error){console.warn('Unable to close optional motion scene: '+d.id,error);}};
 const signature=signatures[d.id], target=signature&&$(signature[1],ui.view);
 if(target){
  const jump=()=>{target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:allowMotion()?'smooth':'instant'});};
  const shot=document.createElement('div');shot.className='mobile-signature';
  const button=document.createElement('button');button.type='button';button.textContent=signature[0];button.onclick=jump;
  shot.append(button);$('.demo-bar',ui.view).after(shot);
  if(new URLSearchParams(location.hash.split('?')[1]||'').get('thu')==='1')requestAnimationFrame(()=>requestAnimationFrame(()=>{if(target.isConnected)jump();}));
 }
 applyMotion();scrollTo(0,0);
 if(!new URLSearchParams(location.hash.split('?')[1]||'').has('thu'))$('.back').focus({preventScroll:true});
}

function back(){
 if(openedFromLibrary)history.back();
 else{history.replaceState(null,'',location.pathname+location.search);route()}
}

document.addEventListener('click',e=>{
 const t=e.target.closest('a,button');if(!t)return;
 if(t.matches('[data-motion]')&&!media.matches){paused=!paused;applyMotion()}
 if(t.matches('[data-sort]')){sort=t.dataset.sort;filter()}
 if(t.matches('[data-cat]')){onlyPicks=false;cat=t.dataset.cat;filter();const row=ui.filters.parentElement;row.scrollTo({left:t.offsetLeft-row.clientWidth/2+t.offsetWidth/2,behavior:allowMotion()?'smooth':'instant'})}
 if(t===ui.favorites){onlyPicks=!onlyPicks;filter()}
 if(t.matches('[data-save]')){
  const id=t.dataset.save;if(picks.has(id))picks.delete(id);else picks.add(id);
  try{localStorage.setItem('lynx-motion-picks-v1',JSON.stringify([...picks]))}catch{}
  filter();
 }
 if(t.id==='reset'){cat='all';sort='best';ui.search.value='';onlyPicks=false;filter();ui.search.focus()}
 if(t.matches('.burger'))t.setAttribute('aria-expanded',String($('#menu').classList.toggle('open')));
 else{$('#menu').classList.remove('open');$('.burger').setAttribute('aria-expanded','false')}
 if(t.matches('a[data-demo]')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
  e.preventDefault();
  const show=()=>{openedFromLibrary=true;history.pushState(null,'',t.hash);route()};
  if(!window.LynxShowroom?.open(t,show))show();
 }
 if(t.hasAttribute('data-return'))back();
});

ui.search.addEventListener('input',filter);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(active){const note=$('.greeting:not([hidden])');if(note)note.click();else back()}
  else{$('#menu').classList.remove('open');$('.burger').setAttribute('aria-expanded','false')}
 }
});
window.addEventListener('hashchange',route);
window.addEventListener('popstate',()=>{if(!location.hash.startsWith('#mau/')&&active)route()});
media.addEventListener?.('change',applyMotion);
if('scrollRestoration' in history)history.scrollRestoration='manual';

gallery();applyMotion();route();
