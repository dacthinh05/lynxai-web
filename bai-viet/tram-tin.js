(() => {
  'use strict';
  const form=document.querySelector('.tn-search');
  const list=document.querySelector('#tn-list');
  const amount=document.querySelector('.tn-amount');
  const empty=document.querySelector('.tn-empty');
  if (!form || !list || !amount || !empty) return;
  const field=form.querySelector('input');
  const clear=form.querySelector('button');
  if (!field || !clear) return;
  const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/đ/g,'d').replace(/(?<=\d)[.,](?=\d{3}(?:[.,]|\b))/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const entries=Array.from(list.children,item=>[item,normalize(item.textContent)]);
  const genres=document.querySelector('.tn-story-filters');
  let genre=new URLSearchParams(location.search).get('chon')==='chuyen-nghe'?'chuyen-nghe':'all';
  function apply() {
    const normalized=normalize(field.value);
    const tokens=normalized ? normalized.split(' ') : [];
    const hasQuery=Boolean(field.value.trim());
    let count=0;
    for (const [item,text] of entries) {
      const match=(genre==='all'||item.dataset.genre===genre) && (!hasQuery || tokens.length>0) && tokens.every(token=>text.includes(token));
      item.hidden=!match;
      if (match) count++;
    }
    list.classList.toggle('tn-found',hasQuery||genre!=='all');
    genres?.querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.genreFilter===genre)));
    amount.textContent=hasQuery || genre!=='all' ? count+' / '+entries.length+' bài viết' : entries.length+' bài viết';
    empty.hidden=count>0;
    clear.hidden=!field.value;
  }
  form.addEventListener('submit',event=>{event.preventDefault();apply();});
  form.addEventListener('reset',event=>{
    event.preventDefault();field.value='';field.focus();apply();
  });
  field.addEventListener('input',apply);
  field.addEventListener('keydown',event=>{
    if (event.key==='Escape' && field.value) {event.preventDefault();form.reset();}
  });
  genres?.addEventListener('click',event=>{
    const btn=event.target.closest('[data-genre-filter]');
    if(!btn) return;
    genre=btn.dataset.genreFilter;
    apply();
  });
  if (genres) genres.hidden=false;
  window.addEventListener('pageshow',apply);
  form.hidden=false;amount.hidden=false;apply();
})();
