'use strict';
const showCues={
 vay:['pan','VISTA'],mono:['signal','SIGNAL'],forme:['flip','ATELIER'], 'ca-phe':['rings','BREW'],gian:['trace','STUDIO'],apex:['rush','GT'],tulip:['bloom','BLOOM'],pace:['signal','INTERVAL'],lua:['aperture','RITUAL'],bep:['rings','BISTRO'],gom:['bars','GOM.'],cau:['flip','CLUB']
};
const chapterAssets={vay:['travel0','travel0','travel0'], 'ca-phe':['coffee0','coffee3','coffee1'],gian:['nhavuon0','nhavuon1','nhavuon2'],bep:['food4','food2','food3'],cau:['learn2','learn3','learn2']};
const accents={
 vay:['#e6efe8','#213c32','#225b49'],mono:['#ffdea6','#22180c','#934900'],forme:['#fae8dd','#48262e','#952e37'],'ca-phe':['#f9e5ce','#45261a','#964717'],
 gian:['#e9ede2','#20382b','#406039'],apex:['#eeede8','#1a202c','#a72610'],tulip:['#fce9ee','#701d3c','#9e234d'],pace:['#ecf2d7','#222e17','#466b16'],
 lua:['#f2e9da','#433428','#775039'],bep:['#f9ebd4','#561c11','#ac341e'],gom:['#e2f5ed','#123c31','#177353'],cau:['#f4ecff','#3a2b69','#6046c7']
};
function escapeHTML(value){ return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) }
function imageRef(k){return typeof k==='string'&&/^[a-z]+\d+$/.test(k)?'assets/'+k+'-sm.webp':''}
function setupStory(d,view){
 if(typeof stories==='undefined'||!stories[d.id])return ()=>{};
 const st=stories[d.id], [style,badge]=showCues[d.id];
 const [paper,ink,accent]=accents[d.id];
 const tail=view.querySelector('.demo-tail');
 const node=document.createElement('section');
 node.className='story '+style+' story-'+d.id;
 node.style.setProperty('--paper',paper);node.style.setProperty('--story-ink',ink);node.style.setProperty('--story-accent',accent);
 const heading=st.heading||d.name;
 node.innerHTML=`<header class="story-intro"><p class="story-label">${escapeHTML(st.kicker||d.name)}</p><h2>${escapeHTML(heading)}</h2><p>${escapeHTML(st.intro)}</p><small class="story-notice">Bản minh họa · Thương hiệu, giá và thông số đều là giả định. Không nhận đặt hàng.</small></header>
 <div class="story-offers"><h3>${escapeHTML(st.offersTitle||'Khám phá thêm')}</h3><ul>${st.offers.map((o,i)=>'<li>'+(imageRef(o.image)?'<img src="'+imageRef(o.image)+'" loading="lazy" decoding="async" alt="">':'<div class="story-offer-symbol" aria-hidden="true"><span>'+escapeHTML(o.label||d.name)+'</span></div>')+'<div class="story-offer-copy"><p class="story-label">'+escapeHTML(o.label)+'</p><h4>'+escapeHTML(o.title)+'</h4><p>'+escapeHTML(o.copy)+'</p>'+(o.meta?'<small>'+escapeHTML(o.meta)+'</small>':'')+'</div></li>').join('')}</ul></div>
 <section class="story-chapter" aria-label="${escapeHTML(st.stepsTitle||'Trải nghiệm theo từng bước')}">
 <div class="story-still" aria-hidden="true"><div class="story-art">${st.steps.map((s,i)=>{
   const url=imageRef(s.image||chapterAssets[d.id]?.[i]||d.art[i%d.art.length]);
   return '<div class="story-frame'+(i?'':' active')+'"'+(url?' style="--photo:url('+url+')"':'')+'></div>'
 }).join('')}<div class="story-ornament"><b></b><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="story-caption"><small>${badge}</small><strong>${escapeHTML(st.steps[0].cue||st.steps[0].title)}</strong></div><div class="story-meter"><span></span></div></div></div>
 <div class="story-steps"><h3>${escapeHTML(st.stepsTitle||'Trải nghiệm theo từng bước')}</h3><ol>${st.steps.map((s,i)=>'<li><p class="story-label">'+escapeHTML(s.cue||'Bước '+(i+1))+'</p><h4>'+escapeHTML(s.title)+'</h4><p>'+escapeHTML(s.copy)+'</p></li>').join('')}</ol></div>
 </section>
 <section class="story-faq"><h3>${escapeHTML(st.faqsTitle||'Câu hỏi thường gặp')}</h3><div>${st.faqs.map(f=>'<details><summary>'+escapeHTML(f.q)+'</summary><p>'+escapeHTML(f.a)+'</p></details>').join('')}</div></section>`;
 const caption=node.querySelector('.story-caption strong'), chapter=node.querySelector('.story-chapter'), steps=[...node.querySelectorAll('.story-steps li')],frames=[...node.querySelectorAll('.story-frame')],meter=node.querySelector('.story-meter span');
 tail.before(node);
 const teaser=document.createElement('div');teaser.className='story-teaser';
 teaser.innerHTML='<p>'+escapeHTML(d.hint)+'</p><button type="button">Cuộn để khám phá <span aria-hidden="true">↓</span></button>';
 node.before(teaser);
 const jump=()=>node.scrollIntoView({block:'start',behavior:allowMotion()?'smooth':'instant'});
 teaser.querySelector('button').addEventListener('click',jump);
 let req=0,curr=-1;
 function pulse(){
  req=0;
  const rect=chapter.getBoundingClientRect(), h=window.innerHeight;
  const progress=Math.max(0,Math.min(1,(h*.67-rect.top)/(rect.height+h*.15)));
  let found=0;
  for(let i=0;i<steps.length;i++)
    if(steps[i].getBoundingClientRect().top<h*.66)found=i;
  if(curr!==found){
   frames.forEach((x,i)=>x.classList.toggle('active',i===found));
   steps.forEach((x,i)=>x.classList.toggle('active',i===found));
   caption.textContent=st.steps[found].cue||st.steps[found].title;curr=found;
  }
  chapter.style.setProperty('--scroll',progress.toFixed(3));
  chapter.style.setProperty('--shift',((progress-.5)*80).toFixed(1)+'px');
  chapter.style.setProperty('--sweep',Math.round(38+progress*250)+'deg');
  chapter.style.setProperty('--card',((progress-.5)*14).toFixed(1)+'deg');
  chapter.style.setProperty('--scale',(1.026+progress*.12).toFixed(3));
  meter.style.transform='scaleX('+progress+')';
 }
 function listen(){if(!req)req=requestAnimationFrame(pulse)}
 addEventListener('scroll',listen,{passive:true});addEventListener('resize',listen);listen();
 return ()=>{removeEventListener('scroll',listen);removeEventListener('resize',listen);if(req)cancelAnimationFrame(req)};
}
