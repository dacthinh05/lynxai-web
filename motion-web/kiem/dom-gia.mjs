/* DOM giả, vừa đủ để chạy tệp thật của trang trong Node. */
export function moiTruong(gt = {}) {
  const kho = new Map(); let nay = null;
  class El {
    constructor(ten) { this.ten = ten; this.textContent = ''; this._h = ''; this.value = gt[ten]?.value ?? ''; this.disabled = false; this.hidden = false; this.dataset = { ...(gt[ten]?.dataset || {}) }; this.attrs = {}; this.nghe = {}; this.children = []; this.style = { setProperty() {} }; this.lop = new Set(); const l = this.lop; this.classList = { add: x => l.add(x), remove: x => l.delete(x), contains: x => l.has(x), toggle: (x, b) => { b = b ?? !l.has(x); b ? l.add(x) : l.delete(x); return b; } }; this.previousElementSibling = null; this.clientHeight = 100; }
    get innerHTML() { return this._h; } set innerHTML(v) { this._h = v; this.children = Array.from({ length: (v.match(/<i /g) || []).length }, () => new El('i')); }
    setAttribute(k, v) { this.attrs[k] = String(v); } getAttribute(k) { return this.attrs[k] ?? null; } removeAttribute(k) { delete this.attrs[k]; }
    addEventListener(t, f) { (this.nghe[t] ||= []).push(f); }
    ban(t, e = {}) { const ev = { type: t, target: this, preventDefault() {}, ...e }; this['on' + t]?.(ev); return Promise.all((this.nghe[t] || []).map(f => f(ev))); }
    focus() { nay = this; } append(...x) { this.children.push(...x); } prepend(...x) { this.children.unshift(...x); } replaceChildren(...x) { this.children = x; } insertAdjacentHTML(_, h) { this.innerHTML = h; }
    querySelector(s) { return q(this.ten + ' ' + s); } querySelectorAll() { return this.children; } closest() { return null; } contains() { return false; }
    getBoundingClientRect() { return { left: 0, top: 0, width: 0, height: 0 }; } animate() {} showModal() { this.open = true; } close() { this.open = false; } play() { return Promise.resolve(); } pause() {}
    get selectedOptions() { return [{ textContent: 'TP.HCM → Long Thành' }]; }
  }
  const q = s => { if (gt[s] === null) return null; if (!kho.has(s)) kho.set(s, new El(s)); return kho.get(s); };
  const qa = s => gt[s]?.ds ? (kho.has('*' + s) ? kho.get('*' + s) : (kho.set('*' + s, gt[s].ds.map((d, i) => { const e = q(s + '#' + i); Object.assign(e, d); if (d.dataset) e.dataset = { ...d.dataset }; e.previousElementSibling = new El('nhan'); return e; })), kho.get('*' + s))) : [];
  const document = { querySelector: q, querySelectorAll: qa, createElement: t => new El(t), addEventListener() {}, get activeElement() { return nay; }, documentElement: q('html') };
  return { q, qa, El, document, chep: [] };
}
export const chay = (ma, bien, ra = '') => new Function(...Object.keys(bien), ma + (ra ? `\nreturn {${ra}};` : ''))(...Object.values(bien));
