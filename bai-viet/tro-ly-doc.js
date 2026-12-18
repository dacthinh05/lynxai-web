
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

  // Ưu tiên câu đã biên tập. Với bài chưa đánh dấu, chỉ chọn đoạn ngắn
  // có hành động và điều kiện, rủi ro hoặc căn cứ cụ thể.
  const safePoint = el => !el.closest(excluded+',aside,footer,a,code,mark,button') &&
    !el.querySelector('a,code,mark,button,br,img,input,small');
  const editorial = [...body.querySelectorAll('[data-reading-point]')].filter(el => el.closest('p,li') && safePoint(el)).map(el=>({el}));
  const points = editorial.slice(0,5);
  if (!points.length) {
    const all=[];
    const action=/(?:^|\s)(?:đối chiếu|kiểm tra|xác minh|xác định|rà soát|lưu lại|giữ nguyên|so với|ghi lại|tách riêng|không nên|không được|đừng|tránh|cần|chỉ nên|hãy|nên|bắt buộc|yêu cầu|chọn|lưu|kiểm|tải|nhập)(?=\s|[,:.])/iu;
    const condition=/(?:^|\s)(?:nếu|trừ khi|thay vì|trước khi|chỉ khi|chỉ cần|không được|không nên|đừng|tránh|để tránh|riêng tư|bảo mật|chênh lệch|nhầm kỳ|bỏ sót|dữ liệu nhạy cảm|chứng từ gốc|không tải|giới hạn|bắt buộc|thiếu|mất|phải|theo dõi|để không|sai|bị)(?=\s|[,:.;])/iu;
    const fact=/(?:\d[\d.,]*(?:\s*(?:%|ngày|tháng|đồng|giờ|phút|GB))|\b\d{1,2}\/\d{1,2}(?:\/\d{4})?\b)/iu;
    function sentenceRanges(el) {
      if (el.closest('aside,footer')||el.querySelector('br,input,button,img,[hidden],[aria-hidden="true"]')) return [];
      const raw=el.textContent;
      const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT), positions=[];
      let offset=0;
      while(w.nextNode()){
        const node=w.currentNode;
        if (!node.length) continue;
        positions.push({node,start:offset,end:offset+node.length});
        offset+=node.length;
      }
      const items=sent?Array.from(sent.segment(raw)):Array.from(raw.matchAll(/[^.!?]+(?:[.!?]+|$)/gu),m=>({segment:m[0],index:m.index}));
      const guards=[...el.querySelectorAll('a,code,mark,small')];
      const ranges=[];
      for(const {segment,index} of items){
        const start=index+(segment.length-segment.trimStart().length);
        const end=index+segment.trimEnd().length;
        const value=tidy(segment);
        if (value.length<52||value.length>185||!/[.!]$/u.test(value)||
            /^(?:ví dụ|xem thêm|nguồn|ảnh|chú thích)[:\s]/iu.test(value)||!action.test(value)) continue;
        const conditional=condition.test(value), numeric=fact.test(value);
        if (!conditional&&!numeric) continue;
        const first=positions.find(p=>p.start<=start&&start<p.end);
        const last=positions.find(p=>p.start<end&&end<=p.end);
        if (!first||!last) continue;
        const range=document.createRange();
        range.setStart(first.node,start-first.start);range.setEnd(last.node,end-last.start);
        if(guards.some(node=>range.intersectsNode(node))) continue;
        ranges.push({value,range,score:(conditional?4:0)+(numeric?2:0)+(/đối chiếu|kiểm tra|không nên|đừng|tránh/iu.test(value)?1:0)});
      }
      return ranges;
    }
    let part=null;
    for (const el of content) {
      if (el.matches('h2,h3')) {part=el;continue;}
      if (!part || /^(?:câu hỏi thường gặp|nguồn|tham khảo|đọc thêm)/iu.test(tidy(part.textContent))) continue;
      all.push(...sentenceRanges(el).map(value=>({...value,el,part})));
    }
    const sectionsUsed=new Set(), textsUsed=new Set(), elementsUsed=new Set();
    for (const point of all.sort((a,b)=>b.score-a.score)) {
      if (sectionsUsed.has(point.part)||textsUsed.has(key(point.value))||elementsUsed.has(point.el)) continue;
      sectionsUsed.add(point.part);textsUsed.add(key(point.value));elementsUsed.add(point.el);points.push(point);
      if (points.length===4) break;
    }
  }
  for (const {el,range} of points) {
    const mark=make('mark','tn-reading-point');
    if (range) {mark.append(range.extractContents());range.insertNode(mark);}
    else {mark.append(...Array.from(el.childNodes));el.append(mark);}
  }

  const panel=make('section','tn-reading-tools');
  panel.setAttribute('aria-label','Công cụ đọc bài');
  const actions=make('div','tn-read-actions');
  const status=make('p','tn-read-status');
  status.setAttribute('role','status');
  const highlight=button('Tô sáng ý chính','tn-read-button');
  if (points.length) {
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
    if (points.length) actions.append(highlight);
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
