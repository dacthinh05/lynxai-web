'use strict';
function openGymTour(d,view){
 if(d.id!=='pace'||typeof GymTour==='undefined')return ()=>{};
 const story=view.querySelector('.story'), teaser=view.querySelector('.story-teaser');if(!story)return ()=>{};
 const zones=[
  ['Cardio','Khu khởi động','Qua lối giữa, chọn máy chạy hoặc dành vài phút để làm nóng trước khi nâng tạ.',.19],
  ['Sức mạnh','Giàn tạ và ghế tập','Ra khỏi làn chính để vào khoang giàn tạ. Ghế, thanh đòn và khu để đĩa nằm trong cùng một ô.',.46],
  ['Phục hồi','Thảm và giãn cơ','Đi tiếp đến cuối sàn. Các ô thảm tách khỏi lối đi và có khoảng trống hai bên.',.67],
  ['Toàn cảnh','Nhìn từ trên cao','Xem ba khu nối nhau dọc lối giữa. Quay lại góc tập bất cứ lúc nào bằng các nút.',1]
 ];
 const panel=document.createElement('section');panel.className='gym-tour';panel.setAttribute('aria-label','Tham quan Pace Club');
 panel.innerHTML='<header class="gym-head"><p>PACE CLUB / THAM QUAN</p><h3>Một đường chạy.<br>Ba khu tập.</h3><p>Cuộn để đi qua sàn tập, rồi nhìn toàn bộ không gian từ trên cao.</p></header><div class="gym-track"><figure class="gym-camera"><div class="gym-screen"><img src="assets/pace-tour.webp" alt="" width="896" height="504" decoding="async" loading="lazy"><canvas aria-label="Mô phỏng không gian phòng tập: cardio, giàn tạ, thảm và góc nhìn từ trên cao" role="img"></canvas><div class="gym-hud"><strong>PACE CLUB</strong><span class="gym-loc">Cardio</span></div><div class="gym-progress" aria-hidden="true"><span></span></div></div><figcaption><div role="group" aria-label="Chọn khu tập">'+zones.map(([n],i)=>'<button type="button" data-zone="'+i+'" aria-pressed="'+(i===0)+'">'+n+'</button>').join('')+'</div><small>Thiết kế minh họa • Không điều khiển cuộn</small></figcaption></figure><ol class="gym-zones">'+zones.map(([name,title,body])=>'<li><p>'+name+'</p><h4>'+title+'</h4><p>'+body+'</p></li>').join('')+'</ol></div>';
 story.before(panel);
 const button=document.createElement('button');button.textContent='Tham quan phòng tập';button.type='button';
 button.onclick=()=>panel.scrollIntoView({block:'start',behavior:allowMotion()?'smooth':'instant'});teaser?.append(button);
 const screen=panel.querySelector('.gym-screen'), track=panel.querySelector('.gym-track'),camera=panel.querySelector('.gym-camera');
 const canvas=screen.querySelector('canvas'),bar=screen.querySelector('.gym-progress span'),cue=screen.querySelector('.gym-loc');
 const buttons=[...panel.querySelectorAll('[data-zone]')],items=[...panel.querySelectorAll('li')];
 const enabled=!!canvas.getContext?.('2d');if(!enabled)canvas.hidden=true;
 let raf=0,last=-1,position=-1;
 const ct=()=>{const box=screen.getBoundingClientRect(),dpr=Math.min(1.6,devicePixelRatio||1);if(box.width<5)return;
   const w=Math.min(1200,Math.round(box.width*dpr)),h=Math.round(w*9/16);
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;last=-1}
 };
 function render(){
  raf=0;
  const bounds=track.getBoundingClientRect(),height=camera.getBoundingClientRect().height,top=matchMedia('(max-width:760px)').matches?69:93;
  if(bounds.bottom<top-80||bounds.top>innerHeight+70)return;
  ct();
  const raw=Math.max(0,Math.min(1,(top-bounds.top)/(Math.max(1,bounds.height-height))));
  const idx=raw<.28?0:raw<.52?1:raw<.78?2:3;
  if(idx!==position){cue.textContent=zones[idx][0];buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===idx)));items.forEach((o,i)=>o.classList.toggle('active',i===idx));position=idx}
  const t=allowMotion()?Math.min(1,.03+raw*.97):zones[idx][3];
  if(enabled&&canvas.width>4&&Math.abs(t-last)>.0008){GymTour.draw(canvas,t);last=t;canvas.classList.add('is-drawn');}
  bar.style.transform='scaleX('+raw+')';
 }
 function listen(){if(!raf)raf=requestAnimationFrame(render)}
 function click(e){
  const b=e.target.closest('[data-zone]');if(!b)return;
  const idx=Number(b.dataset.zone), target=[0,.395,.65,1][idx];
  const top=matchMedia('(max-width:760px)').matches?69:93;
  const r=track.getBoundingClientRect(),span=Math.max(1,r.height-camera.getBoundingClientRect().height);
  scrollTo({top:scrollY+r.top-top+span*target,behavior:allowMotion()?'smooth':'instant'});
 }
 panel.addEventListener('click',click);addEventListener('scroll',listen,{passive:true});addEventListener('resize',listen);
 const mo=new MutationObserver(listen);mo.observe(document.documentElement,{attributeFilter:['class']});listen();
 return ()=>{button.onclick=null;panel.removeEventListener('click',click);removeEventListener('scroll',listen);removeEventListener('resize',listen);mo.disconnect();if(raf)cancelAnimationFrame(raf);};
}
