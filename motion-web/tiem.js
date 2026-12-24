'use strict';
/* The shop front around the shelf. The numbers come from the shelf itself, and the shop's styles
   step aside while one of the #mau/ views is open, because those views bring their own look. */
(()=>{
 $$('[data-so-mau]').forEach(e=>{e.textContent=shelf.length;});
 const sheets=$$('link[data-tiem]'),dress=()=>sheets.forEach(l=>{l.disabled=ui.library.hidden;});
 new MutationObserver(dress).observe(ui.library,{attributes:true,attributeFilter:['hidden']});
 dress();
 $('.tim').addEventListener('submit',e=>{
  e.preventDefault();ui.search.blur();
  ui.cards.scrollIntoView({block:'start',behavior:allowMotion()?'smooth':'instant'});
 });
})();
