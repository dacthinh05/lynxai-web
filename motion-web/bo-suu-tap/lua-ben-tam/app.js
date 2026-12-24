import { TIEM, LUA, MAY, GIA_SOC, CHAT, NGUON } from './tiem.js';
import { nep, nhieu, banDo, phaDau, phaTreo, GAT, DAU, TREO } from './vai.js';

const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const it = matchMedia('(prefers-reduced-motion:reduce)'), hep = matchMedia('(max-width:760px)');
const kep = (x, a, b) => x < a ? a : x > b ? b : x, TAU = Math.PI * 2, tien = n => n.toLocaleString('vi-VN') + '\u00a0đ';
const cho = () => new Promise(r => setTimeout(r));

/* ---- mức chi tiết: 2 là đủ, 1 là vừa, 0 là nhẹ. Đoán theo máy lúc mở, chạy thấy giật thì hạ tiếp. ---- */
/* Chậm hơn 40 hình một giây suốt hai đợt đo thì hạ một mức: lớp vải vẽ nhỏ lại rồi phóng lên (biến --g trong style.css). */
let muc = (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4 && hep.matches ? 0 : hep.matches || navigator.connection?.saveData ? 1 : 2;
const net = () => Math.min(devicePixelRatio || 1, [1, 1.5, 2][muc]);
document.documentElement.dataset.muc = muc;

/* ---- một vòng khung hình cho cả trang, phần nào khuất thì nghỉ ---- */
const phan = []; let dung = false, vong = 0, truoc = 0, dem = 0, tongDt = 0, cham = 0;
const soi = new IntersectionObserver(ds => { for (const m of ds) { const p = phan.find(x => x.el === m.target); p.thay = m.isIntersecting; if (p.thay) veTruoc(p); } goi(); }, { rootMargin: '240px 0px' });
/* Hai ô sọc vẽ trước khi tới gần, để khách cuộn tới là đã có sọc. */
const soiSom = new IntersectionObserver(ds => { for (const m of ds) if (m.isIntersecting) { soiSom.unobserve(m.target); veTruoc(phan.find(x => x.el === m.target)); } }, { rootMargin: '1800px 0px' });
const veTruoc = p => { if (p.san) return; p.san = 1; Promise.resolve(p.dung?.()).then(() => { p.san = 2; p.ve(p.t, 0); goi(); }); };
function them(el, p) { Object.assign(p, { el, t: 0, thay: false, san: 0 }); phan.push(p); soi.observe(el); return p; }
const chay = () => !dung && !it.matches && !document.hidden;
function goi() { if (!vong && phan.some(p => p.thay && p.san === 2 && chay())) { truoc = performance.now(); vong = requestAnimationFrame(nhip); } }
function nhip(luc) {
  vong = 0; const dt = Math.min(.1, (luc - truoc) / 1000); truoc = luc; if (!chay()) return;
  if (dt > 0) { tongDt += dt; if (++dem === 30) { cham = tongDt / dem > .025 ? cham + 1 : 0; if (cham === 2 && muc) { muc--; cham = 0; document.documentElement.dataset.muc = muc; } dem = tongDt = 0; } }
  let con = false;
  for (const p of phan) if (p.thay && p.san === 2) {
    con = true; p.t += dt; p.ve(p.t, dt);
  }
  if (con) vong = requestAnimationFrame(nhip);
}
/* Có người bấm, kéo thì vẽ lại một lần, kể cả khi trang đang dừng. */
const veLai = p => { if (p.san === 2) p.ve(p.t, 0); };
document.addEventListener('visibilitychange', goi); it.addEventListener('change', () => { phan.forEach(veLai); goi(); });
$('#dung').onclick = e => { dung = !dung; e.target.textContent = dung ? 'Chạy' : 'Dừng'; goi(); };

const NS = 'http://www.w3.org/2000/svg';
async function ra(d) { const c = document.createElement('canvas'); c.width = d.width; c.height = d.height; c.getContext('2d').putImageData(d, 0, 0); return URL.createObjectURL(await new Promise(r => c.toBlob(r, 'image/png'))); }
async function tai(u) { const i = new Image(); i.src = u; await i.decode(); return u; }
/* Một tấm vải hai màu: ảnh màu tối nằm dưới, ảnh màu sáng nằm trên, chỗ nào hiện màu sáng là do bản đồ sọc quyết định. */
function tamSoc(hop, id, W, H, toi, sang, ban) {
  const k = `width="${W}" height="${H}"`, s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.setAttribute('preserveAspectRatio', 'xMaxYMid slice'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<defs><filter id="f-${id}" filterUnits="userSpaceOnUse" x="0" y="0" ${k} color-interpolation-filters="sRGB"><feColorMatrix/></filter><mask id="m-${id}" maskUnits="userSpaceOnUse" x="0" y="0" ${k} style="mask-type:alpha"><image href="${ban}" ${k} preserveAspectRatio="none" filter="url(#f-${id})"/></mask></defs><image href="${toi}" ${k}/><image href="${sang}" ${k} mask="url(#m-${id})"/>`;
  const f = $('feColorMatrix', s);
  return { s, hien: () => hop.append(s), tron(a, b) { f.setAttribute('values', `0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${(GAT * a).toFixed(4)} ${(GAT * b).toFixed(4)} 0 0 ${(.5 - GAT * (a + b) / 2).toFixed(4)}`); } };
}

/* ---- đầu trang: nếp đứng yên, sọc trôi ---- */
{
  const el = $('#dau'), nho = hep.matches || muc < 1 ? '-nho' : ''; let tam, pha = 0, toc = .42, dich = .42;
  const p = them(el, {
    async dung() {
      const [w, h] = muc ? [960, 600] : [576, 360];
      const [t, s] = await Promise.all([tai(`anh/dau-toi${nho}.webp`), tai(`anh/dau-sang${nho}.webp`)]); await cho();
      tam = tamSoc($('#canh-dau'), 'dau', DAU.W, DAU.H, t, s, await tai(await ra(banDo(DAU, w, h, phaDau)))); tam.tron(1, 0); tam.hien();
    },
    ve(t, dt) { toc += (dich - toc) * (1 - Math.exp(-dt * 4)); pha = (pha + dt * toc + 1) % 1; tam.tron(Math.cos(pha * TAU), Math.sin(pha * TAU)); }
  });
  /* Con trỏ xuống thấp thì vải trôi nhanh, lên cao thì trôi ngược. */
  el.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') dich = kep(((e.clientY - el.getBoundingClientRect().top) / el.clientHeight - .36) * 1.5, -.6, .95); });
  el.addEventListener('pointerleave', () => { dich = .42; });
}

/* ---- lụa hai màu: mỗi điểm giữ góc nghiêng của mặt vải, đổi chỗ đứng là đổi tỉ lệ sợi dọc và sợi ngang ---- */
const mauSo = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const hat = (() => { const n = 256, d = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = nhieu(x / 256 * 9, y / 256 * 170, 5) * .11 + (Math.random() - .5) * .07; return (x, y) => d[(y & 255) * n + (x & 255)]; })();
const defs = document.createElementNS(NS, 'svg'); defs.setAttribute('width', 0); defs.setAttribute('height', 0); defs.setAttribute('aria-hidden', 'true'); defs.style.position = 'absolute'; document.body.append(defs);
function haiMau(hop, l, id, tl = .9, bien) {
  const r = hop.getBoundingClientRect(), W = Math.max(60, Math.round(hop.clientWidth * net())), H = Math.max(60, Math.round(hop.clientHeight * net())), S = W * 1.5 * tl;
  const n = nep({ W, H, S, huong: -1.35, hat: l.hat, day: 2.3, bien: bien || [.17, .075, .02, .10], da: S / 75, db: S / 150 }), a = new ImageData(W, H), b = new ImageData(W, H), e = Math.max(1.5, S / 300);
  for (let y = 0, t = 0; y < H; y++) for (let x = 0; x < W; x++, t += 4) {
    const c = n.tai(x, y), gx = (n.tai(x + e, y) - n.tai(x - e, y)) * S / (2 * e), gy = (n.tai(x, y + e) - n.tai(x, y - e)) * S / (2 * e), d = 1 / Math.hypot(gx, gy, 1), nx = -gx * d, ny = -gy * d, h = hat(x, y);
    const q = (nx * .86 + ny * .5) * 3.1 + h * .9; a.data[t] = 127.5 + 127 * Math.cos(q); a.data[t + 1] = 127.5 + 127 * Math.sin(q); a.data[t + 2] = 127.5 + 127 * kep(h * 4, -1, 1); a.data[t + 3] = 255;
    const sang = kep(nx * -.62 + ny * -.40 + d * .70, 0, 1), khe = kep(.62 + c * 2.6, .25, 1); b.data[t + 3] = 255 * kep(1 - (.16 + .95 * sang ** 1.25) * khe - h * .25, 0, .93);
  }
  const f = document.createElementNS(NS, 'filter'); f.id = 'h-' + id; f.setAttribute('color-interpolation-filters', 'sRGB'); f.setAttribute('x', 0); f.setAttribute('y', 0); f.setAttribute('width', 1); f.setAttribute('height', 1); f.innerHTML = '<feColorMatrix/>'; defs.append(f);
  hop.replaceChildren(...[a, b].map(d => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(d, 0, 0); c.setAttribute('aria-hidden', 'true'); return c; })); hop.firstChild.style.filter = `url(#h-${id})`;
  const m = f.firstChild, D = mauSo(l.doc), G = mauSo(l.ngang);
  return g => { const c = Math.cos(g), s = Math.sin(g), c2 = Math.cos(g + .9), s2 = Math.sin(g + .9), o = [];
    for (let i = 0; i < 3; i++) { const k = (G[i] - D[i]) * 1.06, bg = .26; o.push((k * c + bg * c2).toFixed(4), (k * s + bg * s2).toFixed(4), .07, 0, (D[i] + k * .5 + bg * .5 - (k * (c + s) + bg * (c2 + s2)) / 2 - .10).toFixed(4)); }
    m.setAttribute('values', o.join(' ') + ' 0 0 0 1 0'); };
}
const lay = new Set(); let doiMau = () => {}, tinhMet = () => {}, ghiTin = () => {}, may = null;   // may: món khách tự bấm chọn, chưa bấm thì để trống
{
  const gia = $('#gia');
  for (const l of LUA) {
    const a = document.createElement('article'); a.innerHTML = `<div class="tam"><div style="--cao:${(5.1 * l.dai).toFixed(2)}" role="img" aria-label="Tấm lụa ${l.ten.toLowerCase()} treo trên thanh đồng"></div></div><h3>${l.ten}</h3><p>${l.ta} ${l.nang} momme, khổ 1,15\u00a0m.</p><p class="tien">${tien(l.gia)} một mét</p><button type="button" class="nut vien">Để mẫu cho tôi</button>`;
    a.querySelector('button').onclick = () => { lay.has(l.id) ? lay.delete(l.id) : lay.add(l.id); doiMau(); }; a.dataset.id = l.id; gia.append(a);
  }
  let ds = [], g = .4, dich = null;
  const p = them(gia, {
    async dung() { for (const [i, l] of LUA.entries()) { ds.push(haiMau($$('.tam>div', gia)[i], l, l.id)); ds[i](.4 + i * .5); await cho(); } },
    ve(t, dt) {
      const r = gia.getBoundingClientRect(), nen = 1.1 * Math.sin(t * .42) + (r.top / innerHeight) * 2.6, k = 1 - Math.exp(-dt * 4);
      g += ((dich ?? nen) - g) * (dt ? k : 1); ds.forEach((f, i) => f(g + i * .55));
    }
  });
  gia.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = gia.getBoundingClientRect(); dich = ((e.clientX - r.left) / r.width - .5) * 5.4; if (!chay()) { g = dich; veLai(p); } });
  gia.addEventListener('pointerleave', () => { dich = null; });
}

/* ---- hai vạt bằng nhau: sọc ngang chuyển sang sọc dọc, đi ngang qua ca rô ---- */
{
  const hop = $('#hai-vat'), kh = $$('.khung', hop), ten = $$('.vat p', hop); let tam = [], k = 0, dich = 0, daDoi = false;
  const ghi = () => ten.forEach((p, i) => { p.textContent = (i ^ (k > .5)) ? 'Sọc dọc' : 'Sọc ngang'; });
  const tron = () => { const e = k * k * (3 - 2 * k); tam.forEach((t, i) => { const v = i ? 1 - e : e; t.tron(1 - v, v); }); };
  const p = them(hop, {
    async dung() {
      const [t, s] = await Promise.all([tai('anh/treo-toi.webp'), tai('anh/treo-sang.webp')]), b = await tai(await ra(banDo(TREO, 600, 600, phaTreo)));
      tam = kh.map((h, i) => tamSoc(h, 'treo' + i, TREO.W, TREO.H, t, s, b)); tron(); tam.forEach(t => t.hien());
    },
    ve(t, dt) { if (!daDoi && t > 2.4) { daDoi = true; dich = 1; } if (k !== dich) { k = dt ? kep(k + Math.sign(dich - k) * dt / 1.5, 0, 1) : dich; tron(); ghi(); } }
  });
  soiSom.observe(hop); ghi(); $('#doi').onclick = () => { daDoi = true; dich ^= 1; if (!chay()) veLai(p); };
  $('#chong').onclick = e => { const c = hop.classList.toggle('chong'); e.target.classList.toggle('bat', c); e.target.textContent = c ? 'Tách ra' : 'Chồng lên thử'; };
  $('#may').innerHTML = MAY.map((m, i) => `<label class="lua-chon"><input type="radio" name="may" value="${m.id}"${i ? '' : ' checked'}><span>${m.ten}</span></label>`).join('');
  /* Đã để mẫu nào thì tính theo giá mẫu đó, chưa để mẫu nào thì tính theo vải kẻ sọc. */
  tinhMet = () => {
    const m = MAY.find(x => x.id === $('[name=may]:checked').value), so = m.met.toLocaleString('vi-VN'), c = LUA.filter(l => lay.has(l.id)), v = c.length ? c : [{ ten: 'Vải kẻ sọc', gia: GIA_SOC }];
    $('#met').innerHTML = v.map(l => `<span>${c.length ? 'Lụa ' + l.ten.toLowerCase() : l.ten} ${tien(l.gia)} một mét</span><b>${so} m × ${tien(l.gia)} = ${tien(m.met * l.gia)}</b>`).join('') + 'Vải khổ 1,15\u00a0m. Thợ đo người rồi mới chốt số mét.';
  };
  $('#may').addEventListener('click', e => { if (e.target.name === 'may') { may = MAY.find(x => x.id === e.target.value); tinhMet(); ghiTin(); } }); tinhMet();
}

/* ---- hai lớp tơ sống: sợi lệch nhau thì ra vân nước ---- */
{
  const hop = $('#to'), cv = $$('canvas', hop); let x = 0, y = 0, dx = 0, dy = 0, keo = null;
  const to = (c, hat, doi) => {
    const q = net() > 1 ? Math.min(net(), 1.5) : 1, W = c.width = Math.round(c.clientWidth * q), H = c.height = Math.round(c.clientHeight * q), d = new ImageData(W, H), P = 4 * q, S = (hep.matches ? 430 : 640) * q;
    const n = nep({ W, H, S, huong: doi ? -1.2 : -1.75, hat, day: 1.7, bien: [.05, .03, .008, .10], da: 12 * q, db: 6 * q }), nx = Math.ceil(W / 8) + 2, ny = Math.ceil(H / 8) + 2, u = new Float32Array(nx * ny), v = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = i * 8 / S, b = j * 8 / S; /* lớp trên lệch dần so với lớp dưới: lệch tròn một sợi là hết một vân */ u[j * nx + i] = ((doi ? nhieu(a * 1.5 + 3, b * .8, hat) * 9 + nhieu(a * 3.6, b * 1.7, hat + 2) * 1.6 + b * 2.4 : 0) + n.tai(i * 8, j * 8) * 1.5) * TAU; v[j * nx + i] = nhieu(a * 1.2, b * 1.9 + 7, hat + 1) * TAU; }
    const e = 3 * q;
    for (let j = 0, t = 0; j < H; j++) for (let i = 0; i < W; i++, t += 4) {
      const a = i / 8, b = j / 8, m = a | 0, o = b | 0, f = a - m, g = b - o, k = o * nx + m, tr = A => (A[k] * (1 - f) + A[k + 1] * f) * (1 - g) + (A[k + nx] * (1 - f) + A[k + nx + 1] * f) * g;
      const doc = .5 + .5 * Math.cos(i / P * TAU + tr(u)), ngang = .5 + .5 * Math.cos(j / P * TAU + tr(v)), gx = (n.tai(i + e, j) - n.tai(i - e, j)) * S / (2 * e), sang = kep(.5 - gx * .9, 0, 1), day = .07 + .80 * kep((doc - .28) * 2.3, 0, 1) + .05 * ngang;
      const w = sang * sang * .5; d.data[t] = 74 + 150 * w; d.data[t + 1] = 26 + 150 * w; d.data[t + 2] = 128 + 110 * w; d.data[t + 3] = 255 * kep(day * (1.1 - .3 * sang), 0, 1);
    }
    c.getContext('2d').putImageData(d, 0, 0);
  };
  const p = them(hop, {
    async dung() { to(cv[0], 31, 0); await cho(); to(cv[1], 57, 1); },
    ve(t, dt) { const k = 1 - Math.exp(-dt * 5); x += (dx - x) * (dt ? k : 1); y += (dy - y) * (dt ? k : 1); cv[1].style.transform = `translate3d(${(x + 9 * Math.sin(t * .23)).toFixed(2)}px,${(y + 4 * Math.sin(t * .31)).toFixed(2)}px,0) rotate(${(.35 * Math.sin(t * .17)).toFixed(3)}deg)`; }
  });
  hop.addEventListener('pointermove', e => { const r = hop.getBoundingClientRect(); if (e.pointerType === 'mouse') { dx = ((e.clientX - r.left) / r.width - .5) * 46; dy = ((e.clientY - r.top) / r.height - .5) * 22; } else if (keo !== null) dx = kep((e.clientX - keo) * .22, -30, 30); if (!chay()) veLai(p); });
  hop.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') keo = e.clientX - dx / .22; }); for (const s of ['pointerup', 'pointercancel', 'pointerleave']) hop.addEventListener(s, () => { keo = null; });
  $('#loai').innerHTML = CHAT.map(c => `<div><dt><span>${c.ten}</span><span>${c.nang} momme</span></dt><dd>${c.y}</dd></div>`).join('');
}

/* ---- đặt hẹn: miếng vải nằm yên, chỉ cái bóng đi xa rồi về gần ---- */
{
  const bay = $('#bay'), ds = () => { const c = LUA.filter(l => lay.has(l.id)); return c.length ? c : LUA.slice(0, 2); }; let bong = [];
  const xep = () => {
    defs.querySelectorAll('[id^="h-m-"]').forEach(f => f.remove());
    bay.replaceChildren(...ds().map(l => { const m = document.createElement('div'); m.className = 'mieng'; m.innerHTML = `<i class="xa"></i><i class="gan"></i><div class="vai" role="img" aria-label="Mẫu lụa ${l.ten.toLowerCase()}"></div>`; return m; }));
    ds().forEach((l, i) => haiMau($('.vai', bay.children[i]), l, 'm-' + l.id, 1.5, [.05, .03, .01, .05])(.9)); bong = [...bay.children].map(m => [$('.xa', m), $('.gan', m)]);
  };
  const p = them(bay, {
    dung: xep,
    ve(t) { bong.forEach(([x, g], i) => { const c = it.matches ? .55 : .5 - .5 * Math.cos(t * 1.15 - i * 1.3), a = `translate(${(2 + 34 * c).toFixed(1)}px,${(3 + 48 * c).toFixed(1)}px)`; x.style.transform = a; g.style.transform = a; x.style.opacity = (.10 + .32 * c).toFixed(3); g.style.opacity = (.62 * (1 - c) ** 1.6).toFixed(3); }); }
  });
  const ngay = [], d = new Date(); while (ngay.length < 6) { d.setDate(d.getDate() + 1); if (d.getDay() !== TIEM.nghi) ngay.push([d.getDay() ? 'Thứ ' + ['', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy'][d.getDay()] : 'Chủ nhật', `${d.getDate()}/${d.getMonth() + 1}`].join(', ')); }
  const o = (hop, ten, v) => { $(hop).innerHTML = v.map((x, i) => `<label class="lua-chon"><input type="radio" name="${ten}" value="${x}"${i ? '' : ' checked'}><span>${x}</span></label>`).join(''); };
  o('#ngay', 'ngay', ngay); o('#gio', 'gio', TIEM.gio);
  const thu = () => { const f = new FormData($('#don')), t = f.get('ten').trim(); return `Chào ${TIEM.ten}, ${t ? 'tôi là ' + t + ', ' : ''}tôi muốn ghé xem lụa lúc ${f.get('gio')} ${f.get('ngay').toLowerCase()}.${may ? ` Tôi định may ${may.ten.toLowerCase()}, chừng ${may.met.toLocaleString('vi-VN')} m.` : ''}${lay.size ? ` Nhờ tiệm để sẵn mẫu ${ds().map(l => l.ten.toLowerCase()).join(', ')}.` : ''}`; };
  const ghi = ghiTin = () => { $('#tin').textContent = thu(); $('#chu-bay').textContent = (lay.size ? '' : 'Bạn chưa chọn mẫu nào nên tiệm bày tạm hai miếng. ') + 'Miếng vải nằm yên, chỉ có cái bóng chạy thôi.'; };
  doiMau = () => { $$('#gia article').forEach(a => { const c = lay.has(a.dataset.id), b = $('button', a); b.classList.toggle('bat', c); b.textContent = c ? 'Đã để mẫu' : 'Để mẫu cho tôi'; }); if (p.san === 2) { xep(); veLai(p); } ghi(); tinhMet(); };
  $('#don').oninput = ghi; ghi();
  $('#don').onsubmit = async e => { e.preventDefault(); const t = thu(); $('#thu').value = t; let duoc = true; try { await navigator.clipboard.writeText(t); } catch { duoc = false; } $('#hop-loi').textContent = duoc ? 'Đã chép lời nhắn. Bạn dán vào Zalo của tiệm rồi gửi.' : 'Máy không cho chép tự động. Bạn giữ vào ô dưới để chép.'; $('#mo-zalo').hidden = !TIEM.zalo; $('#mo-zalo').href = TIEM.zalo || '#'; $('#hop').showModal(); };
  $('#dong').onclick = () => $('#hop').close();
}

$$('[data-tiem]').forEach(e => { e.textContent = TIEM[e.dataset.tiem]; }); $$('[data-goi]').forEach(e => { e.href = 'tel:' + TIEM.dienThoai.replace(/\D/g, ''); });
$('#nguon').innerHTML = 'Ảnh từ Pixabay, đã cắt: ' + NGUON.map(([m, t]) => `<a href="https://pixabay.com/photos/${m}/">${t}, ảnh ${m.match(/\d+$/)}</a>`).join(', ') + '. Ảnh không theo giấy phép của mã nguồn, đừng tách ra dùng riêng. Các tấm lụa vẽ bằng SVG.';
