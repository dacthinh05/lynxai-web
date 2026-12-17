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
    .replace(/đ/g,'d').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const entries=Array.from(list.children,item=>[item,normalize(item.textContent)]);
  function apply() {
    const normalized=normalize(field.value);
    const tokens=normalized ? normalized.split(' ') : [];
    const hasQuery=Boolean(field.value.trim());
    let count=0;
    for (const [item,text] of entries) {
      const match=(!hasQuery || tokens.length>0) && tokens.every(token=>text.includes(token));
      item.hidden=!match;
      if (match) count++;
    }
    list.classList.toggle('tn-found',hasQuery);
    amount.textContent=hasQuery ? count+' / '+entries.length+' bài viết' : entries.length+' bài viết';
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
  window.addEventListener('pageshow',apply);
  form.hidden=false;amount.hidden=false;apply();
})();
