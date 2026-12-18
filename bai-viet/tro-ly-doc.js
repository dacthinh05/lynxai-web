
(() => {
  'use strict';
  const body = document.querySelector('.tn-reader > .chu-bai');
  if (!body || document.querySelector('.tn-reading-tools')) return;
  const title = document.getElementById('tieu-de')?.textContent.trim() || document.title;
  const tidy = value => value.replace(/\s+/g, ' ').trim();
  const key = value => tidy(value).normalize('NFC').toLocaleLowerCase('vi');
  const make = (name, cls, label) => {
    const el = document.createElement(name);
    if (cls) el.className = cls;
    if (label) el.textContent = label;
    return el;
  };
  const button = (label, cls) => Object.assign(make('button', cls, label), {type:'button'});
  const excluded = 'pre,table,figure,blockquote,[hidden],[aria-hidden="true"],.wl-sec';
  const headings = Array.from(body.querySelectorAll('h2,h3')).filter(el => !el.closest(excluded));
  const slug = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/đ/g,'d').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,64);
  headings.forEach(el => {
    if (!el.id) {
      const base = 'phan-' + (slug(el.textContent) || 'muc');
      let id = base, n = 2;
      while (document.getElementById(id)) id = base + '-' + n++;
      el.id = id;
    }
  });

  const content = Array.from(body.querySelectorAll('h2,h3,p,li')).filter(el =>
    !el.closest(excluded) && !(el.matches('li') && el.querySelector('p,li')) && tidy(el.textContent));
  const sent = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('vi',{granularity:'sentence'}) : null;
  const sentences = text => (sent ? Array.from(sent.segment(text), part => part.segment) :
    text.split(/(?<=[.!?])\s+/u)).map(tidy).filter(Boolean);
  const anchors = [];
  let section = null;
  for (const el of content) {
    if (el.matches('h2')) section = el;
    if (el.matches('p,li')) anchors.push({el,section});
  }
  const unitText = el => tidy(el.textContent);
  const bestSentence = (nodes, min=55) => nodes.flatMap(({el,section}) =>
    sentences(unitText(el)).map(text=>({text,section}))).find(({text}) =>
    text.length >= min && text.length <= 260 && !/^[“"«(\d:]+$|[:?]$/u.test(text) && !/^https?:/i.test(text));
  const picks = [];
  const lead = bestSentence(anchors.filter(n=>!n.section).slice(0,3)) || bestSentence(anchors.slice(0,5));
  if (lead) picks.push(lead);
  const sections = headings.filter(el=>el.matches('h2')&&!/^câu hỏi thường gặp|^nguồn|^tham khảo/i.test(tidy(el.textContent)));
  const priority = [
    ...sections.filter(el=>/lưu ý|giới hạn|bảo mật|lỗi|checklist|quyền riêng tư/i.test(el.textContent)).slice(0,1),
    ...sections.filter(el=>/bước|hướng dẫn|cách|nên|quy trình/i.test(el.textContent)).slice(0,2),
    ...sections
  ];
  for (const section of new Set(priority)) {
    if (picks.length >= 3) break;
    const next = bestSentence(anchors.filter(n=>n.section===section).slice(0,8));
    if (next && !picks.some(item=>key(item.text).slice(0,38)===key(next.text).slice(0,38))) picks.push(next);
  }
  picks.sort((a,b) => (a.section?sections.indexOf(a.section):-1) - (b.section?sections.indexOf(b.section):-1));

  const words = value => value.match(/[\p{L}\p{N}]+(?:[/-][\p{L}\p{N}]+)*/gu) || [];
  const stop = new Set('ai cái các có cho không của và hay với khi ở về là tại trong trên theo đến từ để sau trước thành một một số nhiều rồi này đó như cách dùng biết làm nên những mình bằng qua cần được chưa phải nhất tại liệu bài viết phần công điểm bước sau có nên nhanh miễn phí người bạn việt nam nào sao gì thì rất lại chỉ ra áp dụng thể hơn lên ví dụ lưu ý bao gồm tại'.split(/\s+/));
  const terms = new Map();
  function offer(value, score) {
    const name=tidy(value).replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'');
    if (name.length<3 || name.length>46) return;
    const k=key(name), ws=words(k);
    if (!ws.length || ws.length>6 || !ws.some(t=>/\p{L}/u.test(t)&&!stop.has(t))) return;
    const entry=terms.get(k) || {name,score:0};
    entry.score+=score;
    terms.set(k,entry);
  }
  const library = ['Google AI Studio','Google Sheets','Anthropic Academy','Elements of AI','Claude Duet',
    'Stirling-PDF','AnythingLLM','Napkin AI','InvoiceDesk','TaxInsight','Power Query','Ollama','RAG',
    'Whisper','MCP','EBITDA','Phụ lục 05','Nghị định 132','Nghị định 20/2025','USB Token',
    'hóa đơn điện tử','giao dịch liên kết','chi phí lãi vay','tuổi nợ','dòng tiền','tờ khai thuế','PDF','XML','Excel'];
  for (const name of library) offer(name,8);
  const nominated=(body.dataset.readingKeywords||'').split('|').map(tidy).filter(Boolean);
  const chosenKeys=new Set(nominated.map(key));
  nominated.forEach(name=>offer(name,30));
  function addHeading(value, weight) {
    const ws=words(value);
    for (let i=0;i<ws.length;i++) for (let n=1;n<=4 && i+n<=ws.length;n++) {
      const slice=ws.slice(i,i+n);
      if (stop.has(key(slice[0])) || stop.has(key(slice.at(-1)))) continue;
      if (n===1 && !/^[A-Z][\p{L}\p{N}-]{2,}$/u.test(slice[0])) continue;
      offer(slice.join(' '),weight+(n===2||n===3?1:0));
    }
  }
  addHeading(title,5);
  headings.forEach(h=>addHeading(h.textContent,h.matches('h2')?2:1));
  for (const el of body.querySelectorAll('strong,b,dfn,abbr,em,i')) {
    if (!el.closest(excluded+',a,code')) offer(el.textContent,3);
  }
  const escapeRx=text=>text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const plain=anchors.map(({el})=>unitText(el)).join('\n');
  const candidates=[];
  for (const entry of terms.values()) {
    const search = new RegExp('(?<![\\p{L}\\p{N}])'+escapeRx(entry.name)+'(?![\\p{L}\\p{N}])','giu');
    const count=(plain.match(search)||[]).length;
    if (count>=2 || (count && chosenKeys.has(key(entry.name)))) candidates.push({...entry,rank:entry.score+Math.min(5,Math.log2(count)*2)});
  }
  candidates.sort((a,b)=>b.rank-a.rank || b.name.length-a.name.length);
  const selected=[];
  for (const item of candidates) {
    const term=key(item.name);
    if (selected.some(x=>key(x).includes(term)||term.includes(key(x)))) continue;
    selected.push(item.name);
    if (selected.length===8) break;
  }
  const used=new Set();
  if (selected.length) {
    const rx=new RegExp('(?<![\\p{L}\\p{N}])(?:'+selected.sort((a,b)=>b.length-a.length).map(escapeRx).join('|')+')(?![\\p{L}\\p{N}])','giu');
    // Chỉ thay đúng nút chữ trong đoạn gốc: không chạm vào link, mã mẫu, bảng hoặc thuộc tính.
    const walker=document.createTreeWalker(body,NodeFilter.SHOW_TEXT);
    const nodes=[];
    while (walker.nextNode()) {
      const node=walker.currentNode,parent=node.parentElement;
      if (parent.closest('p,li')&&!parent.closest(excluded+',a,code,mark,button')) nodes.push(node);
    }
    for (const node of nodes) {
      if (used.size>=selected.length) break;
      const original=node.data, matches=Array.from(original.matchAll(rx));
      if (!matches.length) continue;
      const frag=document.createDocumentFragment();
      let last=0;
      for (const m of matches) {
        const term=key(m[0]);
        if (used.has(term)) continue;
        frag.append(original.slice(last,m.index),make('mark','tn-keyword',m[0]));
        used.add(term);last=m.index+m[0].length;
      }
      if (last) {frag.append(original.slice(last));node.replaceWith(frag);}
    }
  }

  const panel=make('section','tn-reading-tools');
  panel.setAttribute('aria-label','Công cụ đọc bài');
  const actions=make('div','tn-read-actions');
  const status=make('p','tn-read-status');
  status.setAttribute('role','status');
  const highlight=button('Tô sáng từ khóa','tn-read-button');
  if (used.size) {
    let enabled=true;
    try {enabled=localStorage.getItem('lynx-article-keywords')!=='off';} catch {}
    const draw=()=>{
      body.classList.toggle('tn-keywords-off',!enabled);
      highlight.setAttribute('aria-pressed',String(enabled));
    };
    highlight.addEventListener('click',()=>{
      enabled=!enabled;
      try {localStorage.setItem('lynx-article-keywords',enabled?'on':'off');} catch {}
      draw();
    });
    draw();
  }
  panel.append(actions,status);
  const small=matchMedia('(max-width: 650px)').matches;
  if (picks.length) {
    const details=make('details','tn-reading-summary');details.open=!small;
    const list=make('ul','tn-summary-lines');
    for (const item of picks) {
      const li=make('li','',item.text);
      if (item.section) {
        const ref=make('a','tn-summary-source','Đọc phần này');
        ref.href='#'+encodeURIComponent(item.section.id);
        ref.setAttribute('aria-label','Đọc phần: '+tidy(item.section.textContent));
        li.append(' ',ref);
      }
      list.append(li);
    }
    details.append(make('summary','','Tóm tắt nhanh'), make('p','tn-reading-note','Ý chính trích từ bài viết.'),list);
    panel.append(details);
  }
  if (headings.length) {
    const details=make('details','tn-reading-toc');
    const nav=make('nav');nav.setAttribute('aria-label','Mục lục bài viết');
    const ol=make('ol','tn-toc-list');
    let children=null, last=null;
    for (const el of headings) {
      const a=make('a','',tidy(el.textContent));a.href='#'+encodeURIComponent(el.id);
      const li=make('li');li.append(a);
      if (el.matches('h3')&&last) {
        if (!children) {children=make('ul');last.append(children);}
        children.append(li);
      } else {ol.append(li);last=li;children=null;}
    }
    nav.append(ol);details.append(make('summary','','Mục lục bài viết'),nav);
    panel.append(details);
  }
  body.before(panel);
  setupAudio();

  function setupAudio() {
    const main=button('Đọc bài','tn-read-button tn-read-primary');
    const digest=button('Nghe tóm tắt','tn-read-button');
    const stop=button('Dừng','tn-read-button');
    const synth=window.speechSynthesis;
    actions.append(main);
    if (picks.length) actions.append(digest);
    if (used.size) actions.append(highlight);
    if (!synth || typeof SpeechSynthesisUtterance!=='function') {
      main.disabled=true;digest.disabled=true;
      status.textContent='Trình duyệt này chưa hỗ trợ đọc thành tiếng. Bạn vẫn có thể mở bản tóm tắt và mục lục.';
      return;
    }
    const audioLabel=make('label','tn-read-speed','Tốc độ');
    const rate=make('select');
    for (const [value,label] of [['.85','0,85×'],['1','1×'],['1.2','1,2×']]) {
      const opt=make('option','',label);opt.value=value;rate.append(opt);
    }
    rate.value='1';audioLabel.append(rate);
    actions.append(audioLabel,stop);stop.hidden=true;
    let state='idle', mode='', epoch=0, current=null;
    const set=(next, message)=>{
      state=next;
      main.textContent=state==='reading'?'Tạm dừng':state==='paused'?'Đọc tiếp':'Đọc bài';
      digest.disabled=state!=='idle';rate.disabled=state!=='idle';stop.hidden=state==='idle';
      status.textContent=message;
    };
    const abort=(message='')=>{
      epoch++;current=null;synth.cancel();
      if (synth.paused) synth.resume();
      set('idle',message);
    };
    function chunks(texts) {
      const result=[];
      for (const text of texts) for (const sentence of sentences(text)) {
        const units=sentence.split(/\s+/);
        let line='';
        for (const word of units) {
          if (line.length+word.length>164 && line) {result.push(line);line='';}
          line+=(line?' ':'')+word;
        }
        if (line) result.push(line);
      }
      return result;
    }
    function play(which) {
      const voices=synth.getVoices();
      const viet=voices.filter(v=>/^vi(?:[-_]|$)/i.test(v.lang));
      const voice=viet.find(v=>v.localService)||viet[0];
      if (voices.length&&!voice) {
        set('idle','Thiết bị chưa có giọng tiếng Việt. Hãy bật giọng tiếng Việt trên thiết bị hoặc dùng Tóm tắt nhanh.');
        return;
      }
      abort();
      mode=which;
      const texts=which==='summary'?picks.map(item=>item.text):[title,...content.map(unitText)];
      const lines=chunks(texts), job=epoch;
      if (!lines.length) return;
      if (document.activeElement===digest) main.focus();
      set('reading',mode==='summary'?'Đang đọc tóm tắt…':'Đang đọc nội dung bài…');
      const next=(index)=>{
        if (job!==epoch) return;
        if (index>=lines.length) {abort('Đã đọc xong.');return;}
        const utter=new SpeechSynthesisUtterance(lines[index]);
        current=utter;utter.lang='vi-VN';utter.rate=Number(rate.value);
        if (voice) utter.voice=voice;
        utter.onend=()=>{if (current===utter) next(index+1);};
        utter.onerror=()=>{
          if (job===epoch&&current===utter) abort('Không phát được. Kiểm tra giọng tiếng Việt, rồi thử lại.');
        };
        try {synth.speak(utter);} catch {abort('Không phát được giọng đọc trên thiết bị này.');}
      };
      next(0);
    }
    main.addEventListener('click',()=>{
      if (state==='reading') {synth.pause();set('paused','Đã tạm dừng.');}
      else if (state==='paused') {synth.resume();set('reading',mode==='summary'?'Đang đọc tóm tắt…':'Đang đọc nội dung bài…');}
      else play('article');
    });
    digest.addEventListener('click',()=>play('summary'));
    stop.addEventListener('click',()=>{main.focus();abort('Đã dừng đọc.');});
    window.addEventListener('pagehide',()=>{if (state!=='idle') abort();});
  }
})();
