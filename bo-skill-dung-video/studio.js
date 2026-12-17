
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* filters + sort */
  var cards = $$('#grid .card');
  var state = { cat: 'all', sort: 'featured' };
  function apply() {
    cards.forEach(function (c) {
      var show = state.cat === 'all' || c.dataset.cat.split(' ').indexOf(state.cat) > -1;
      c.hidden = !show;
      var o = c.dataset.order;
      if (state.sort === 'motion') o = c.dataset.motion;
      if (state.sort === 'real') o = c.dataset.real === '9' ? Number(c.dataset.order) + 20 : c.dataset.real;
      c.style.order = o;
    });
  }
  $$('[data-filter]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.cat = b.dataset.filter;
      $$('[data-filter]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      apply();
    });
  });
  $$('[data-sort]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.sort = b.dataset.sort;
      $$('[data-sort]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      apply();
    });
  });

  /* slides toggle */
  $$('[data-slides-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var c = b.closest('.card');
      var on = c.classList.toggle('show-slides');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.textContent = on ? 'Xem video' : 'Xem 5 slide';
    });
  });

  /* cinema lightbox */
  var dlg = $('#cinema'), cv = $('#cin-video');
  function openRaw(srcU, title, meta) {
    $('#cin-title').textContent = title;
    $('#cin-meta').textContent = meta;
    $('#cin-direct').href = srcU;
    cv.src = srcU; cv.muted = false;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    var p = cv.play(); if (p && p.catch) p.catch(function () {});
  }
  function openCinema(m) { openRaw(m.dataset.src, m.dataset.title, m.dataset.meta); }
  window.__openCinema = openRaw;
  function closeCinema() { cv.pause(); cv.removeAttribute('src'); cv.load(); if (dlg.open) dlg.close(); }
  $$('[data-open]').forEach(function (m) { m.addEventListener('click', function () { openCinema(m); }); });
  $$('[data-open-proxy]').forEach(function (t) { t.addEventListener('click', function () { openCinema($('[data-open]', t.closest('.card'))); }); });
  $('#cin-x').addEventListener('click', closeCinema);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeCinema(); });
  dlg.addEventListener('cancel', function () { cv.pause(); });
  dlg.addEventListener('close', function () { cv.pause(); });
  $('#cin-cta').addEventListener('click', closeCinema);


  /* tabs */
  var caps = {
    editor: 'Giao diện thật 1440×900. Cột trái có sẵn <strong>Talking-Head</strong>, <strong>Video 9:16</strong> và <strong>Carousel 4:5</strong>. Dựng xong là thả thẳng xuống timeline để chỉnh.',
    projects: 'Màn hình quản lý dự án chạy trên máy bạn, có sẵn giao diện <strong>Tiếng Việt</strong> và <strong>Tiếng Anh</strong>.'
  };
  $$('[data-tab]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.tab;
      $$('[data-tab]').forEach(function (x) { var on = x === b; x.setAttribute('aria-pressed', on); x.setAttribute('aria-selected', on); });
      $('#tab-editor').hidden = k !== 'editor'; $('#tab-projects').hidden = k !== 'projects';
      $('#nle-cap').innerHTML = caps[k];
    });
  });


  // Storyboard + hero, reuse exactly the same native video dialog as the library.
  $$('[data-film]').forEach(function(el){
    el.addEventListener('click', function(){
      var m = cards.map(function(c){return $('[data-open]',c)}).find(function(m){return m.dataset.src.endsWith('-'+el.dataset.film+'.mp4')});
      if(m) openCinema(m);
    });
  });
  function step(n,focus){
    var r=$('#r'+n);
    $$('[data-step]').forEach(function(b){b.setAttribute('aria-selected',b===r?'true':'false');b.tabIndex=b===r?0:-1});
    $$('.scene').forEach(function(s){s.hidden=s.id!=='s'+n;s.classList.toggle('active',!s.hidden)});
    $('.lab').style.setProperty('--step', n);
    if(focus)r.focus({preventScroll:true});
  }
  step(1,false);
  function keys(list,activate) {
    list.forEach(function(b,i){
      b.addEventListener('keydown',function(e){
        var j = {ArrowLeft:(i+list.length-1)%list.length,ArrowRight:(i+1)%list.length,Home:0,End:list.length-1}[e.key];
        if(j===undefined)return;
        e.preventDefault();list[j].focus();activate(list[j])
      });
    });
  }
  $$('[data-step],[data-go]').forEach(function(b){b.addEventListener('click',function(){
    step(Number(b.dataset.step||b.dataset.go),!!b.dataset.go);
    if(b.dataset.go&&$('.rail').getBoundingClientRect().top<0)$('.rail').scrollIntoView({block:'start'});
  })});
  keys($$('[data-step]'),function(b){step(Number(b.dataset.step),true)});
  keys($$('[data-tab]'),function(b){b.click()});
  var menu=$('.menu');
  function nav(open){$('.thanh').classList.toggle('show',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Đóng trình đơn':'Mở trình đơn');menu.textContent=open?'×':'☰'}
  menu.addEventListener('click',function(){nav(!$('.thanh').classList.contains('show'))});
  document.addEventListener('click',function(e){if(!e.target.closest('.thanh')||e.target.closest('a'))nav(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&$('.thanh').classList.contains('show')){nav(false);menu.focus()}});
  $$('[data-copy],[data-copy-from]').forEach(function(b){
    b.addEventListener('click',async function(){
      var t=b.dataset.copy||(document.getElementById(b.dataset.copyFrom)||{}).textContent||'', old=b.textContent;
      try{await navigator.clipboard.writeText(t);b.textContent='Đã chép'}
      catch(e){var n = document.getElementById(b.dataset.copyFrom)||b.closest('.cmd').querySelector('code'), r=document.createRange();r.selectNodeContents(n);window.getSelection().removeAllRanges();window.getSelection().addRange(r);b.textContent='Nhấn Ctrl/Cmd + C'}
      setTimeout(function(){b.textContent=old},1800)
    });
  });
  if(location.hash==='#truoc-sau'||location.hash==='#noi-dau')$('.extra').open=true;


apply();})();
(function(){
var KEY='lynxai_wl_hide_until',NGAY7=7*24*60*60*1000,re=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function luuAn(){try{localStorage.setItem(KEY,String(Date.now()+NGAY7))}catch(_){}}
function conAn(){try{return Number(localStorage.getItem(KEY)||0)>Date.now()}catch(_){return false}}

var ds=document.querySelectorAll('.wl-form');
ds.forEach(function(f){
  f.addEventListener('submit',function(ev){
    ev.preventDefault();
    var em=f.querySelector('input[name="email"]'),hp=f.querySelector('input[name="website"]'),
        ch=f.querySelector('input[name="interest"]:checked'),nut=f.querySelector('.wl-gui'),tb=f.querySelector('.wl-tb');
    var bao=function(loai,chu){tb.textContent=chu;tb.className='wl-tb '+loai;tb.hidden=false};
    var mail=(em&&em.value||'').trim();
    if(!re.test(mail)){bao('wl-loi','Bạn nhập đúng địa chỉ email nhé.');if(em)em.focus();return}
    if(hp&&hp.value){bao('wl-ok','Đã ghi nhận đăng ký của bạn. Cảm ơn bạn đã quan tâm!');f.reset();luuAn();return}
    var url=(f.getAttribute('data-endpoint')||'').trim();
    if(!url){bao('wl-ok','Cổng nhận Wishlist đang hoàn thiện và sẽ mở sớm. Cảm ơn bạn đã quan tâm, hẹn bạn quay lại sau ít ngày nhé!');return}
    var goc=nut.textContent;nut.disabled=true;nut.textContent='Đang gửi...';tb.hidden=true;
    var p=new URLSearchParams();
    p.set('email',mail);
    p.set('interest',ch?ch.value:'');
    p.set('source_page',(location&&location.pathname)||f.getAttribute('data-nguon')||'/');
    p.set('timestamp',new Date().toISOString());
    fetch(url,{method:'POST',mode:'no-cors',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:p.toString()})
      .then(function(){luuAn();bao('wl-ok','Đã ghi nhận! Lynx AI sẽ gửi Ebook và thông báo bản Pro sớm nhất qua email của bạn.');if(em)em.value=''})
      .catch(function(){bao('wl-loi','Chưa gửi được lúc này, bạn kiểm tra mạng rồi thử lại nhé.')})
      .finally(function(){nut.disabled=false;nut.textContent=goc});
  });
});

var pop=document.getElementById('wl-popup'),fab=document.getElementById('wl-fab');
if(!pop)return;
var dongNut=pop.querySelector('.wl-pop-dong'),hen=0,daTuMo=false;
function huyTuMo(){if(hen){clearTimeout(hen);hen=0}window.removeEventListener('scroll',khiCuon)}
function mo(chuDong){
  huyTuMo();
  if(!chuDong&&(daTuMo||conAn()||!pop.hidden||document.querySelector("dialog[open]")||document.activeElement.closest("form")))return;
  if(!chuDong)daTuMo=true;
  pop.hidden=false;
  document.documentElement.classList.add('wl-khoa');
  var o=pop.querySelector('input[name="email"]');
  if(o)setTimeout(function(){o.focus()},40);
}
function dong(traFocus){
  if(pop.hidden)return;
  pop.hidden=true;
  document.documentElement.classList.remove('wl-khoa');
  luuAn();
  if(traFocus&&fab)fab.focus();
}
function khiCuon(){
  var cao=document.documentElement.scrollHeight-window.innerHeight;
  if(cao>0&&(window.scrollY/cao)>=0.45)mo(false);
}
if(fab)fab.addEventListener('click',function(){mo(true)});
if(dongNut)dongNut.addEventListener('click',function(){dong(true)});
pop.addEventListener('click',function(ev){if(ev.target===pop)dong(false)});
document.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&!pop.hidden)dong(true)});
if(!conAn()){
  hen=setTimeout(function(){mo(false)},15000);
  window.addEventListener('scroll',khiCuon,{passive:true});
}
})();