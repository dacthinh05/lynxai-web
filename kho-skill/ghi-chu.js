(() => {
  'use strict';
  if (!window.HTMLDialogElement || typeof HTMLDialogElement.prototype.showModal !== 'function') return;
  const KEY = 'lynxai-skill-ghi-chu-v1', MAX = 500;
  const cards = [...document.querySelectorAll('li.the')];
  const valid = new Set(cards.map(card => card.querySelector('.nl')?.dataset.m).filter(Boolean));
  const filter = document.getElementById('loc-ghi-chu');
  const announce = document.createElement('p');
  announce.className = 'an'; announce.setAttribute('role','status'); document.body.append(announce);
  const build = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  const btn = (cls, label) => {
    const el = build('button', cls, label); el.type = 'button'; return el;
  };
  function read() {
    const records = Object.create(null);
    try {
      const raw = localStorage.getItem(KEY);
      if (raw === null) return records;
      const doc = JSON.parse(raw);
      if (!doc || doc.v !== 1 || !doc.muc || typeof doc.muc !== 'object' || Array.isArray(doc.muc)) return null;
      for (const [id, value] of Object.entries(doc.muc)) {
        if (valid.has(id) && typeof value === 'string' && value.trim()) records[id] = value.slice(0, MAX);
      }
      return records;
    } catch (_) {return null;}
  }
  function persist(id, value) {
    const records = read();
    if (!records || !valid.has(id)) return false;
    if (value) records[id] = value;
    else delete records[id];
    try {
      localStorage.setItem(KEY, JSON.stringify({v:1,muc:records}));
      return true;
    } catch (_) {return false;}
  }
  const dialog = build('dialog','ghi-chu-hop');
  dialog.id = 'hop-ghi-chu';
  dialog.setAttribute('aria-labelledby','tieu-de-ghi-chu');
  const heading = build('h2','','Ghi chú riêng');
  heading.id = 'tieu-de-ghi-chu';
  const caption = build('p','ghi-chu-ten');
  const close = btn('nut-phu ghi-chu-dong','Đóng');
  close.setAttribute('aria-label','Đóng ghi chú');
  const head = build('div','ghi-chu-dau');
  head.append(heading,close);
  const body = build('div','ghi-chu-than');
  const label = build('label','','Ghi chú của bạn'); label.htmlFor = 'noi-dung-ghi-chu';
  const editor = build('textarea','');
  editor.id = 'noi-dung-ghi-chu'; editor.rows = 5; editor.maxLength = MAX;
  editor.placeholder = 'Ví dụ: Dùng để soát công thức khi khóa sổ.';
  editor.setAttribute('aria-describedby','luu-noi-ghi-chu dem-ghi-chu');
  const privacy = build('p','ghi-chu-rieng','Ghi chú chỉ lưu trong trình duyệt này, không đồng bộ và không đi kèm link chia sẻ. Không nhập dữ liệu khách hàng hoặc số liệu mật.');
  privacy.id = 'luu-noi-ghi-chu';
  const count = build('span','ghi-chu-dem'); count.id = 'dem-ghi-chu';
  const status = build('p','ghi-chu-trang-thai');status.setAttribute('role','status');
  const controls = build('div','ghi-chu-nut');
  const remove = btn('nut-phu ghi-chu-xoa','Xóa ghi chú');
  const save = btn('nut-phu ghi-chu-luu','Lưu ghi chú');
  controls.append(remove, save);
  body.append(label, editor, count, privacy, status);
  dialog.append(head,caption,body,controls);document.body.append(dialog);
  let active = null; const cardButtons = new Map();
  function updateCounter() {count.textContent = editor.value.length + '/' + MAX + ' ký tự';}
  function refresh() {
    const records = read();
    for (const [id, [card, el, title]] of cardButtons) {
      const hasNote = !!records?.[id];
      if (hasNote) card.dataset.ghi = '1';
      else delete card.dataset.ghi;
      el.textContent = hasNote ? 'Đã ghi chú' : 'Ghi chú';
      el.setAttribute('aria-label',(hasNote ? 'Sửa ghi chú: ' : 'Ghi chú: ') + title);
    }
    document.dispatchEvent(new Event('lynxai:skill-notes-updated'));
  }
  function open(id, trigger, title) {
    if (dialog.open || document.querySelector('dialog[open]')) return;
    active = {id, trigger};
    const records = read();
    const existing = records?.[id] || '';
    editor.value = existing; caption.textContent = title;
    remove.hidden = !existing;
    status.textContent = records ? '' : 'Trình duyệt không đọc được vùng lưu ghi chú. Bạn vẫn có thể chép nội dung bằng tay.';
    updateCounter();
    dialog.showModal();
    document.documentElement.classList.add('ghi-chu-mo');
    editor.focus({preventScroll:true});
  }
  function write(deleting) {
    if (!active) return;
    const value = deleting ? '' : editor.value.trim().slice(0, MAX);
    if (!deleting && !value) {
      status.textContent = 'Nhập ghi chú trước khi lưu, hoặc dùng Xóa ghi chú để xóa mục đã ghi.';
      editor.focus(); return;
    }
    if (!persist(active.id, value)) {
      status.textContent = 'Không lưu được trên trình duyệt này. Ghi chú vẫn ở ô soạn; hãy sao chép nếu cần.';
      editor.focus(); return;
    }
    refresh(); dialog.close();
    announce.textContent = deleting ? 'Đã xóa ghi chú.' : 'Đã lưu ghi chú trên trình duyệt này.';
  }
  cards.forEach(card => {
    const id = card.querySelector('.nl')?.dataset.m;
    const footer = card.querySelector('.chan'), title = card.querySelector('h3')?.textContent.trim();
    if (!id || !title || !footer) return;
    const el = btn('the-ghi-chu','Ghi chú');
    el.setAttribute('aria-haspopup','dialog');el.setAttribute('aria-controls',dialog.id);
    el.addEventListener('click', () => open(id,el,title));
    const details = footer.querySelector('details');
    if (details) details.before(el);else footer.append(el);
    cardButtons.set(id,[card,el,title]);
  });
  editor.addEventListener('input', () => {updateCounter(); status.textContent = '';});
  close.addEventListener('click', () => dialog.close());
  save.addEventListener('click', () => write(false)); remove.addEventListener('click', () => write(true));
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('ghi-chu-mo');
    const source = active?.trigger;
    active = null; editor.value = ''; status.textContent = '';
    const next = source?.getClientRects().length ? source : filter?.querySelector('input');
    next?.focus({preventScroll:true});
  });
  window.addEventListener('popstate', () => {if (dialog.open) dialog.close();});
  window.addEventListener('storage', e => {if (e.key === KEY || e.key === null) refresh();});
  window.addEventListener('pageshow', e => {if (e.persisted) refresh();});
  if (filter) filter.hidden = false;
  document.documentElement.classList.add('ghi-chu-cap');
  refresh();
})();
