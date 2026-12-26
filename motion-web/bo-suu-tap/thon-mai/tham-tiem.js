// Thăm tiệm Thôn Mai: đi liền từ cửa vào qua từng góc. Tệp này lo đường đi, chỗ bấm, thẻ món, tồn kho và sơ đồ.
// Cảnh của mỗi góc do canh-lop.js (ảnh tách lớp) vẽ.
import * as THREE from 'three';
import { maKieu, taiBang } from './bang-hang.js';

const $ = (s) => document.querySelector(s), tao = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };
const doc = (u, k) => fetch(u, k).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
const [dsGoc, dl, kho] = await Promise.all([doc('goc.json'), doc('mon.json'), doc('ton-kho.json', { cache: 'no-store' })]);
const giamDong = matchMedia('(prefers-reduced-motion: reduce)');
const tien = (n) => n.toLocaleString('vi-VN') + 'đ';

/* ---------- Giá và còn hàng ---------- */
// ton-kho.json khai địa chỉ bảng hàng ở mục "bang". Có bảng thì giá và còn hết chỉ lấy từ bảng.
// Chưa có bảng, chưa đọc được bảng hay dòng không rõ thì là 'hoi': không báo còn hay hết. Chưa có bảng thì giá là giá đã ghi trong mon.json.
let bang = null, hongBang = false; const coBang = !!kho.bang;
const tinhTrang = (slug, kieu) => {
  const c = bang?.get(slug), k = kieu ? bang?.get(maKieu(slug, kieu)) : null;
  return c?.tt === 'het' || k?.tt === 'het' ? 'het' : c?.tt === 'con' && (!k || k.tt === 'con') ? 'con' : 'hoi';
};
const ttKieu = (slug, k) => (k?.slug ? tinhTrang(k.slug) : tinhTrang(slug, k?.ten));
// chỗ bấm chỉ vào một kiểu cụ thể thì xét kiểu đó; nhóm nhiều mùi (coi: 'nhom') thì còn một mùi là còn, hết sạch mới là hết
const ttDiem = (d) => {
  const sp = dl.mon[d.slug]; if (sp.coi !== 'nhom') return ttKieu(d.slug, sp.kieu[d.kieu]);
  const ds = sp.kieu.map((k) => ttKieu(d.slug, k)); return ds.includes('con') ? 'con' : ds.every((x) => x === 'het') ? 'het' : 'hoi';
};
const conDiem = (d) => ttDiem(d) === 'con';
const dongCua = (slug, k) => (k?.slug ? [bang?.get(k.slug)] : [k?.ten ? bang?.get(maKieu(slug, k.ten)) : null, bang?.get(slug)]); // dòng riêng của kiểu đứng trước dòng món
const giaKieu = (slug, k) => { if (!coBang) return k?.gia ?? dl.mon[slug].gia; const [a, b] = dongCua(slug, k); return a?.gia ?? b?.gia; };
const tenMon = (slug) => bang?.get(slug)?.ten || dl.mon[slug].ten;
const CHU_TT = { con: 'Còn hàng', het: 'Hết hàng', hoi: 'Hỏi tiệm còn hàng không' };
// công tắc lọc món hết chỉ có khi đã nối bảng hàng
function veLoc() { $('.loc').hidden = !coBang; $('#bao-bang').hidden = !hongBang; $('#chi-con').disabled = !bang; }
veLoc();
const maTrang = new Set(Object.entries(dl.mon).flatMap(([s, sp]) => [...(sp.coi === 'nhom' ? [] : [s]), ...sp.kieu.map((k) => k.slug || (k.ten && maKieu(s, k.ten)))]).filter(Boolean));
const docXong = coBang ? taiBang(kho.bang, maTrang).then((r) => { bang = r.mon; if (r.loi.length) console.warn('Bảng hàng có dòng cần sửa:', r.loi.join('; ')); }, (e) => { hongBang = true; console.warn('Không dùng được bảng hàng:', e.message); }) : null;

/* ---------- Máy vẽ ---------- */
const canvas = $('#canh'); let renderer = null;
try {
  if (!document.createElement('canvas').getContext('webgl2')) throw 0; // hỏi trước để máy không có đồ họa 3D khỏi báo lỗi
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // màu ảnh đi thẳng ra màn hình, không đổi
  renderer.setClearColor(new THREE.Color().setRGB(28 / 255, 23 / 255, 19 / 255, THREE.LinearSRGBColorSpace), 1);
} catch { document.body.classList.add('khong-3d'); }
const cam = new THREE.PerspectiveCamera(44, 1, 0.01, 200);
let W = 1, H = 1, hep = false;

/* ---------- Các góc ---------- */
const khuMon = $('#cho-mon'), LOAI = { lop: './canh-lop.js' };
const goc = await Promise.all(dsGoc.goc.map(async (g, i) => ({ ...g, i, ...(await doc(g.mon)), canhVe: null, dang: null })));
for (const g of goc) {
  g.khung = tao('div', 'goc-mon'); g.khung.hidden = true; khuMon.append(g.khung);
  g.diem = g.diem.map((d) => ({ ...d, o: d.hop, an: 1, anDich: 1, sang: 0, sangDich: 0, nhacDich: 0 }));
  for (const d of g.diem) {
    d.goc = g; d.nut = tao('button', 'mon'); d.nut.type = 'button';
    g.khung.append(d.nut);
  }
  g.tem = Object.entries(g.nhom).map(([id, n]) => {
    const t = { ...n, id, diem: g.diem.filter((d) => d.nhom === id), e: tao('span', 'tem') };
    t.khu = t.diem[0].khu; g.khung.append(t.e); t.diem.forEach((k) => (k.tem = t)); return t;
  });
  for (const d of g.diem) {
    const re = (b) => { d.sangDich = b ? 1 : 0; d.tem.e.classList.toggle('sang', b); };
    d.nut.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') re(true); });
    d.nut.addEventListener('pointerleave', () => re(false)); d.nut.addEventListener('blur', () => re(false));
    d.nut.addEventListener('focus', () => { if (!d.nut.matches(':focus-visible')) return; re(true); ngungTuDi(); const c = hienTai(); if (!c.khu.includes(d.khu)) { const i = CHO.findIndex((k) => k.g === g && k.khu.includes(d.khu)); if (i >= 0) den(i); } });
    d.nut.addEventListener('click', () => { if (!vuaKeo) moThe(d); });
  }
}
function veHang(g) { // tem trên kệ và lời đọc cho máy đọc màn hình
  for (const d of g.diem) d.nut.setAttribute('aria-label', `${g.nhom[d.nhom].ten}. ${CHU_TT[ttDiem(d)]}. Xem ${tenMon(d.slug)}`);
  for (const t of g.tem) {
    const d = t.diem[0], sp = dl.mon[d.slug], het = ttDiem(d) === 'het', gia = sp.coi === 'nhom' ? null : giaKieu(d.slug, sp.kieu[d.kieu]), s = tao('small', het ? '' : 'gia');
    s.textContent = het ? ' (hết)' : gia ? tien(gia) : ''; t.e.classList.toggle('het', het); t.e.replaceChildren(t.ten, ...(s.textContent ? [s] : [])); t.rong = 0;
  }
}
goc.forEach(veHang);
const mon = goc.flatMap((g) => g.diem);
function taiGoc(g) {
  if (!renderer) return Promise.resolve();
  return (g.dang ??= import(LOAI[g.canh.kieu]).then((m) => m.moCanh(renderer, g.canh.duong, g.canh.khop)).then((c) => { c.datVien(!hep); g.canhVe = c; for (const d of g.diem) c.datMon(d.lop, d.an, 0); }).catch((e) => { g.dang = null; throw e; }));
}
function donGoc(giu) { // điện thoại ít bộ nhớ: chỉ giữ góc đang đứng và hai góc bên cạnh
  if (!hep) return; const n = goc.length;
  for (const g of goc) { const xa = Math.min((g.i - giu + n) % n, (giu - g.i + n) % n); if (xa > 1 && g.canhVe && g !== chuyen?.tu) { g.canhVe.huy(); g.canhVe = null; g.dang = null; } }
}
async function taiKe(i) { for (const k of hep ? [1, -1] : [1, -1, 2, -2]) { const g = goc[(i + k + goc.length) % goc.length]; if (gocNay().i !== i) return; await taiGoc(g).catch(() => {}); } }

/* ---------- Chỗ đứng xem: nhin là điểm nhìn vào, huong là hướng lùi ra, w h là khoảng nhìn thấy, đều bằng mét ---------- */
let CHO = [], choIdx = 0;
const xepCho = () => goc.flatMap((g) => (hep ? g.choHep : g.cho).map((c, k, a) => ({ ...c, g, k, n: a.length })));
const hienTai = () => CHO[choIdx], gocNay = () => CHO[choIdx].g;
const may = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0.1, m: 0 }; // đang ở đâu, nhìn vào đâu; m: dời tâm hình sang phải bao nhiêu phần màn hình
let di = null, chuyen = null, khiVe = null;                // khiVe: đang vẽ góc cũ thì tính theo chỗ đứng cũ
const PHAI = 0.33;                                             // ảnh dọc trên màn hình ngang: hình nằm bên phải, chữ bên trái
function tinhCho(c) {
  const tv = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2), th = tv * cam.aspect;
  if (c.nhin) {
    const doc_ = !hep && c.g.chuTrai, m = doc_ ? PHAI / 3 : 0, cao = hep ? 0.6 : 0.8;
    let xa = Math.max(c.w / 2 / (th * (doc_ ? 1 - PHAI : 1)), hep ? 0 : c.h / 2 / tv / cao); if (c.rong) xa = Math.min(xa, c.rong / 2 / th); // không lùi quá bề ngang tấm ảnh
    const [x, y, z] = c.nhin, h = c.huong, l = c.lech * Math.min(1, xa);
    const px = h[2], pz = -h[0], pn = Math.hypot(px, pz) || 1; // hướng ngang, để máy đứng lệch một chút cho có chiều sâu
    return { x: x + h[0] * xa + px / pn * l, y: y + h[1] * xa, z: z + h[2] * xa + pz / pn * l, tx: x, ty: y, tz: z, m };
  }
  let xa = Math.max(c.w / 2 / th, c.h / 2 / tv / (hep ? 0.68 : 0.94)); if (c.rong) xa = Math.min(xa, c.rong / 2 / th);
  return { x: c.x + c.lech, y: c.mat, z: 0.1 - xa, tx: c.x, ty: c.y, tz: 0.1, m: 0 };
}
function doCo() {
  W = innerWidth; H = innerHeight; const hepMoi = W < 760 || W / H < 0.8;
  if (hepMoi !== hep || !CHO.length) {
    const cu = CHO[choIdx]; hep = hepMoi; CHO = xepCho(); if (cu) choIdx = Math.max(CHO.findIndex((c) => c.g === cu.g && c.nut === cu.nut), CHO.findIndex((c) => c.g === cu.g));
    goc.forEach((g) => g.canhVe?.datVien(!hep));
  }
  cam.fov = hep ? 56 : 44; cam.aspect = W / H; di = null; chuyen = null; Object.assign(may, tinhCho(hienTai())); datKhungHinh(may.m);
  if (renderer) { renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.setSize(W, H, false); rt.forEach((r) => r.setSize(W * renderer.getPixelRatio(), H * renderer.getPixelRatio())); }
  hienGoc(gocNay()); veCho();
}
function datKhungHinh(m) { cam.setViewOffset(W, H, -W * m, H * (hep ? 0.1 : (khiVe ?? hienTai()).nhin ? 0.075 : 0.03), W, H); }
const em = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
const hienGoc = (g) => goc.forEach((k) => (k.khung.hidden = k !== g));
let luot = 0;
async function den(i, giay = 2.1) {
  const n = CHO.length, cu = hienTai(), toiIdx = (i + n) % n, c = CHO[toiIdx], chieu_ = i > choIdx ? 1 : -1; if (toiIdx === choIdx && !di && !chuyen) { keoDich = 0; return; }
  choIdx = toiIdx; choNgung = 0; keoDich = 0; veCho(); const l = ++luot;
  if (c.g === cu.g && !chuyen) {
    const toi = tinhCho(c); if (giamDong.matches) { Object.assign(may, toi); di = null; return; }
    di = { tu: { ...may }, toi, t: 0, giay }; return;
  }
  if (!c.g.canhVe) { document.body.classList.add('dang-tai'); $('#bao').textContent = `Đang mở ${c.g.ten.toLowerCase()}`; try { await taiGoc(c.g); } catch { if (l !== luot) return; $('#bao').textContent = 'Góc này chưa mở được. Thử lại sau ít giây.'; choIdx = CHO.indexOf(cu); ngungTuDi(); veCho(); setTimeout(() => document.body.classList.remove('dang-tai'), 2600); return; } document.body.classList.remove('dang-tai'); if (l !== luot) return; }
  const toi = tinhCho(c), tu = { ...may };
  // bước vào góc mới: máy đứng lùi ra một chút rồi tiến tới, góc cũ trôi đi theo chiều bước
  const vao = { ...toi }; for (const [a, b] of [['x', 'tx'], ['y', 'ty'], ['z', 'tz']]) vao[a] = toi[b] + (toi[a] - toi[b]) * 1.1;
  if (giamDong.matches || !renderer) { Object.assign(may, toi); di = null; chuyen = null; hienGoc(c.g); donGoc(c.g.i); taiKe(c.g.i); return; }
  const ra = { ...tu }; for (const [a, b] of [['x', 'tx'], ['y', 'ty'], ['z', 'tz']]) ra[a] = tu[b] + (tu[a] - tu[b]) * 0.86;
  // đang sang dở mà đi tiếp: giữ nguyên hình đang thấy làm hình cũ ; chưa kịp vẽ khung nào thì vẫn đi từ chỗ cũ
  const truocDo = chuyen && !chuyen.t ? chuyen : { tu: cu.g, mayTu: tu, mayRa: ra, keo, cho: cu, dung: !!chuyen && giuHinh() };
  chuyen = { ...truocDo, den: c.g, t: 0, giay: 1.15, chieu: chieu_ }; Object.assign(may, vao); di = { tu: vao, toi, t: 0, giay: Math.max(giay, 1.9) };
  hienGoc(c.g); donGoc(c.g.i); taiKe(c.g.i);
}

/* ---------- Tự đi một vòng ---------- */
let tuDi = !giamDong.matches, choNgung = 0; const NGHI = 3.6;
function datTuDi(b) { tuDi = b; choNgung = 0; $('#tu-di').textContent = b ? 'Dừng lại' : 'Tự đi'; $('#tu-di').setAttribute('aria-pressed', b); $('#ds-cho').classList.toggle('tu-chay', b); }
const ngungTuDi = () => { if (tuDi) datTuDi(false); };
$('#tu-di').onclick = () => { datTuDi(!tuDi); if (tuDi) den(choIdx + 1); };
$('#lui').onclick = () => { ngungTuDi(); den(choIdx - 1, 1.7); };
$('#toi').onclick = () => { ngungTuDi(); den(choIdx + 1, 1.7); };
const veGoc = (g) => { ngungTuDi(); den(CHO.findIndex((c) => c.g === g), 1.7); };
$('#ds-cho').replaceChildren(...goc.map((g) => { const li = tao('li'), b = tao('button'); b.textContent = g.ten; b.setAttribute('aria-label', g.ten); b.onclick = () => veGoc(g); li.append(b); g.muc = b; return li; }));
let choTruoc = '';
function veCho() {
  const c = hienTai(), h = $('#ten-cho'), doi = choTruoc !== c.ten + c.g.id; choTruoc = c.ten + c.g.id; h.textContent = c.ten; const o = c.g.diem.filter((d) => c.khu.includes(d.khu));
  $('#loi-cho').textContent = $('#chi-con').checked && o.length && o.every((d) => !conDiem(d)) ? (o.every((d) => ttDiem(d) === 'het') ? 'Chỗ này đang hết hàng. Tắt công tắc để xem món đã hết.' : 'Chỗ này chưa có món nào chắc là còn. Tắt công tắc để xem hết.') : c.loi;
  for (const g of goc) { if (g === c.g) g.muc.setAttribute('aria-current', 'true'); else g.muc.removeAttribute('aria-current'); g.nutDo?.forEach((e) => e.classList.toggle('day', g === c.g)); }
  $('#ds-cho').style.setProperty('--qua', ((c.k + 1) / c.n).toFixed(3)); veDung();
  if (doi && !giamDong.matches) [h, $('#loi-cho')].forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 220 + i * 90, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' }));
}

/* ---------- Sơ đồ: vẽ phỏng theo ảnh, chỉ để biết đang đứng đâu ---------- */
const mauDo = $('#mau-so-do').content;
for (const cho of document.querySelectorAll('.so-do')) {
  cho.prepend(mauDo.cloneNode(true)); const s = cho.querySelector('svg');
  for (const g of goc) { const e = s.querySelector(`[data-goc="${g.id}"]`); (g.nutDo ??= []).push(e); e.setAttribute('role', 'button'); e.setAttribute('tabindex', 0); e.setAttribute('aria-label', `Tới ${g.ten.toLowerCase()}`);
    const toi = () => { if ($('#bang-do').open) $('#bang-do').close(); veGoc(g); }; e.addEventListener('click', toi); e.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); toi(); } }); }
}
function veDung() { const [x, y, r] = gocNay().soDo; document.querySelectorAll('.dung').forEach((e) => (e.style.transform = `translate(${x}px,${y}px) rotate(${r}deg)`)); }
$('#mo-do').onclick = () => { ngungTuDi(); $('#bang-do').showModal(); };
$('#bang-do').addEventListener('click', (e) => { if (e.target === e.currentTarget || e.target.closest('.dong')) e.currentTarget.close(); });

/* ---------- Vuốt, kéo, bấm vào chỗ muốn tới, phím ---------- */
let bat = null, vuaKeo = false, theMo = null; const chuot = { x: 0, y: 0, mx: 0, my: 0 }; let keo = 0, keoDich = 0;
const banMo = () => theMo || $('#bang-do').open || !renderer;
addEventListener('pointerdown', (e) => { if (banMo() || !(e.target === canvas || e.target.closest('.mon'))) return; bat = { x: e.clientX, y: e.clientY, k: keo }; vuaKeo = false; });
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') { chuot.mx = e.clientX / W * 2 - 1; chuot.my = e.clientY / H * 2 - 1; }
  if (!bat) return; const dx = e.clientX - bat.x; if (Math.abs(dx) > 9) { vuaKeo = true; ngungTuDi(); }
  if (vuaKeo) { const g = hienTai().nhin ? 0.16 : 0.32; keoDich = Math.max(-g, Math.min(g, bat.k - dx / W * (hep ? 0.7 : 1))); }
});
const tha = (e) => {
  if (!bat) return; const dx = e.clientX - bat.x, b = bat; bat = null;
  if (vuaKeo) { if (Math.abs(dx) > Math.min(110, W * 0.16)) den(choIdx + (dx < 0 ? 1 : -1), 1.5); else keoDich = 0; setTimeout(() => (vuaKeo = false), 0); return; }
  if (e.type !== 'pointerup' || e.target !== canvas || Math.abs(e.clientY - b.y) > 8 || di || chuyen) return;
  // bấm vào vùng trống: tới chỗ đứng của món gần đó nhất, đang đứng sẵn đó thì lùi ra xem cả góc
  let gan = null, xa = Math.max(110, W * 0.12); for (const d of gocNay().diem) { const r = d.nut.getBoundingClientRect(), k = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); if (k < xa) { xa = k; gan = d; } }
  ngungTuDi(); const c = hienTai(), dau = CHO.findIndex((k) => k.g === c.g); let i = gan ? CHO.findIndex((k) => k.g === c.g && k.khu.includes(gan.khu) && k.k > 0) : -1; if (i < 0 || i === choIdx) i = dau;
  if (i !== choIdx) den(i, 1.7);
};
addEventListener('pointerup', tha); addEventListener('pointercancel', tha);
addEventListener('keydown', (e) => { if (banMo()) return; if (e.key === 'ArrowRight') $('#toi').click(); if (e.key === 'ArrowLeft') $('#lui').click(); });
let banhXe = 0;
addEventListener('wheel', (e) => { if (banMo()) return; const n = performance.now(); if (Math.abs(e.deltaY) + Math.abs(e.deltaX) < 12 || n - banhXe < 1300) return; banhXe = n; ngungTuDi(); den(choIdx + (e.deltaY + e.deltaX > 0 ? 1 : -1), 1.7); }, { passive: true });

/* ---------- Công tắc còn hàng: món hết rời kệ, để lại chỗ trống ---------- */
function locMon() {
  const bat_ = $('#chi-con').checked;
  for (const d of mon) { const mat = bat_ && !conDiem(d); d.anDich = mat && !d.giu ? 0 : 1; d.nut.hidden = mat; }
  for (const g of goc) for (const t of g.tem) t.e.hidden = bat_ && t.diem.every((d) => !conDiem(d));
  veCho();
}
$('#chi-con').addEventListener('change', locMon);

/* ---------- Cầm món lên xem ---------- */
const the = $('#the'), tach = $('#the-tach'), anhTo = $('#the-anh'); let hinhBay = tach, kieuMo = 0;
function veGia(sp, slug, k) {
  const tt = ttKieu(slug, k), gia = giaKieu(slug, k), c = $('#the-con'), o = $('#the-gia'), ghi = dongCua(slug, k).find((d) => d?.ghi)?.ghi;
  c.className = tt === 'con' ? '' : tt; c.textContent = CHU_TT[tt]; $('#the-ghi').hidden = !ghi; $('#the-ghi').textContent = ghi ? `Tiệm nhắn: ${ghi}` : ''; o.replaceChildren(gia ? tien(gia) : 'Nhắn tiệm hỏi giá'); if (gia) { const s = tao('small'); s.textContent = ` một ${sp.donVi}`; o.append(s); }
  $('#the-zalo').textContent = { con: 'Nhắn Zalo hỏi mua', het: 'Nhắn Zalo hỏi khi nào có lại', hoi: 'Nhắn Zalo hỏi tiệm' }[tt];
  const link = sp.trang === false ? null : k?.slug || slug; $('#the-trang').hidden = !link; if (link) $('#the-trang').href = `${dl.trang}${link}/`;
}
function veKieu(sp, slug, i) {
  kieuMo = i; const k = sp.kieu[i], hinhK = k.tach || k.anh ? k : sp.kieu[0], nho = $('#the-nho'); veGia(sp, slug, k);
  the.querySelectorAll('#the-kieu button').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  if (nho.dataset.cua === slug + (hinhK === k ? i : 0)) return false; nho.dataset.cua = slug + (hinhK === k ? i : 0); nho.replaceChildren();
  const rieng = () => { the.classList.remove('xem-anh'); tach.hidden = false; anhTo.hidden = true; }, chup = (a) => { the.classList.add('xem-anh'); tach.hidden = true; anhTo.src = `mon/${a}.webp`; anhTo.alt = `Ảnh tiệm chụp ${sp.ten}`; anhTo.hidden = false; };
  const them = (src, tron, bam) => { const b = tao('button', tron ? 'tron' : ''), im = new Image(); im.src = src; im.alt = ''; b.append(im); b.setAttribute('aria-label', tron ? 'Xem riêng món' : 'Xem ảnh chụp'); b.setAttribute('aria-pressed', nho.childElementCount === 0); b.onclick = () => { nho.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); bam(); }; nho.append(b); };
  if (hinhK.tach) { tach.src = `mon/tach-${hinhK.tach}.webp`; tach.alt = k.ten ? `${sp.ten}, ${k.ten.toLowerCase()}` : sp.ten; them(tach.src, true, rieng); rieng(); hinhBay = tach; } else { chup(hinhK.anh[0]); hinhBay = anhTo; }
  for (const a of hinhK.anh || []) them(`mon/${a}.webp`, false, () => chup(a)); nho.hidden = nho.childElementCount < 2; return true;
}
const oMon = (d) => d.nut.getBoundingClientRect();
async function moThe(d) {
  if (theMo) return; const sp = dl.mon[d.slug]; ngungTuDi(); theMo = d; $('#the-ten').textContent = tenMon(d.slug); $('#the-ngan').textContent = sp.ngan; $('#the-nho').dataset.cua = '';
  const kb = $('#the-kieu'); kb.hidden = sp.kieu.length < 2; kb.classList.toggle('nhieu', sp.kieu.length > 11); kb.querySelector('legend').textContent = sp.chuKieu || '';
  kb.querySelector('div').replaceChildren(...sp.kieu.map((k, i) => { const b = tao('button', ttKieu(d.slug, k) === 'het' ? 'het-kieu' : ''); b.type = 'button'; b.textContent = k.ten; b.onclick = () => { if (veKieu(sp, d.slug, i)) hienNhe(); }; return b; }));
  $('#the-dac').replaceChildren(...sp.dacDiem.map((x) => { const li = tao('li'); li.textContent = x; return li; })); $('#the-zalo').href = dl.zalo;
  veKieu(sp, d.slug, d.kieu); await hinhBay.decode().catch(() => {});
  const r0 = oMon(d); the.showModal(); the.querySelector('article').scrollTop = 0; document.body.classList.add('dang-xem'); history.pushState({ mon: d.slug }, '');
  bay(r0, true); if (!d.giu) d.anDich = 0; d.nhacDich = 1; requestAnimationFrame(() => the.classList.add('vao'));
}
function hienNhe() { if (!giamDong.matches) hinhBay.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.75,.2,1)' }); }
function bay(r0, len) {
  if (giamDong.matches || !renderer) return Promise.resolve(); const e = anhTo.hidden ? tach : anhTo;
  const r1 = e.getBoundingClientRect(), s = Math.min(1, r0.height / r1.height), dx = r0.x + r0.width / 2 - (r1.x + r1.width / 2), dy = r0.y + r0.height / 2 - (r1.y + r1.height / 2);
  const o = { transform: `translate(${dx}px,${dy}px) scale(${s})`, opacity: len ? 0.2 : 0 }, giua = { transform: `translate(${dx * 0.86}px,${dy * 0.86 - 26}px) scale(${s * 1.12})`, opacity: 1, offset: 0.2 };
  return e.animate(len ? [o, giua, { transform: 'none', opacity: 1 }] : [{ transform: 'none', opacity: 1 }, { ...giua, offset: 0.8 }, o], { duration: len ? 860 : 520, easing: 'cubic-bezier(.3,.6,.15,1)', fill: len ? 'none' : 'forwards' }).finished.catch(() => {});
}
async function dongThe() {
  if (!theMo) return; const d = theMo; the.classList.remove('vao'); document.body.classList.remove('dang-xem'); theMo = null;
  const b = bay(oMon(d), false); setTimeout(() => { if (!d.nut.hidden) d.anDich = 1; d.nhacDich = 0; }, giamDong.matches ? 0 : 330);
  await b; the.close(); [tach, anhTo].forEach((e) => e.getAnimations().forEach((a) => a.cancel())); d.nut.focus({ preventScroll: true }); d.nut.blur();
}
docXong?.then(() => { // bảng về sau khi trang đã mở: vẽ lại tem, công tắc và thẻ đang xem
  veLoc(); goc.forEach(veHang); locMon(); veDsPhang?.(); demVung = 0; if (!theMo) return; const s = theMo.slug, sp = dl.mon[s];
  $('#the-ten').textContent = tenMon(s); veGia(sp, s, sp.kieu[kieuMo]); the.querySelectorAll('#the-kieu button').forEach((b, i) => b.classList.toggle('het-kieu', ttKieu(s, sp.kieu[i]) === 'het'));
});
const xinDong = () => (history.state?.mon ? history.back() : dongThe());
addEventListener('popstate', dongThe); the.addEventListener('cancel', (e) => { e.preventDefault(); xinDong(); });
$('#dong').onclick = xinDong; the.querySelector('.san-khau').addEventListener('click', (e) => { if (e.target.classList.contains('san-khau')) xinDong(); });

/* ---------- Vẽ ---------- */
const v = new THREE.Vector3(); const chieu = (x, y, z) => { v.set(x, -y, -z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const gan = (a, b, dt, n) => a + (b - a) * (1 - Math.exp(-dt * n));
const rt = renderer ? [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { samples: 4, depthBuffer: false })) : [];
const tamChuyen = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  uniforms: { uA: { value: rt[0]?.texture }, uB: { value: rt[1]?.texture }, uK: { value: 0 }, uC: { value: 1 } }, depthTest: false, depthWrite: false,
  vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy,0.,1.); }',
  // góc cũ trôi ra, góc mới trôi vào sau một mép mềm quét theo chiều bước
  fragmentShader: `varying vec2 u; uniform sampler2D uA,uB; uniform float uK,uC;
void main(){ float x = uC>0.?u.x:1.-u.x; float k = smoothstep(0.,.42, x-(1.-uK*1.42)); vec2 d = vec2(uC*.07,0.);
 vec2 a = u+d*uK, b = u-d*(1.-uK); a.x = clamp(a.x,.001,.999); b.x = clamp(b.x,.001,.999); gl_FragColor = vec4(mix(texture2D(uA,a).rgb, texture2D(uB,b).rgb, k),1.); }`,
}));
const canhChuyen = new THREE.Scene(); tamChuyen.frustumCulled = false; canhChuyen.add(tamChuyen); const camChuyen = new THREE.Camera();
const rtGiu = renderer && new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
function giuHinh() { // chép hình đang chuyển dở vào tấm không đang dùng
  const a = tamChuyen.material.uniforms.uA, o = a.value === rt[0].texture ? rtGiu : rt[0]; o.setSize(rt[0].width, rt[0].height);
  renderer.setRenderTarget(o); renderer.render(canhChuyen, camChuyen); renderer.setRenderTarget(null); a.value = o.texture; return true;
}
let truoc = performance.now(), dongHo = 0, toiDan = 0;
function datMay(m, k) {
  const c = khiVe ?? hienTai(), nho = c.nhin ? 0.55 : 1, song = giamDong.matches ? 0 : nho, gx = song * (Math.sin(dongHo * 0.5) * 0.05 + chuot.x * 0.07) + keo * k, gy = song * (Math.sin(dongHo * 0.37) * 0.01 + chuot.y * 0.018);
  const hx = m.tx - m.x, hz = m.tz - m.z, n = Math.hypot(hx, hz) || 1, rx = hz / n, rz = -hx / n; // sang ngang so với hướng nhìn
  cam.position.set(m.x + rx * gx, -(m.y + gy), -(m.z + rz * gx)); cam.lookAt(m.tx + rx * keo * k * 0.7, -m.ty, -(m.tz + rz * keo * k * 0.7)); datKhungHinh(m.m); cam.updateMatrixWorld();
}
const mauNen = new THREE.Color();
function veGocNay(g) { // chỗ ảnh không phủ tới thì là màu tường của góc đó
  const m = g.nen || [28, 23, 19], k = (1 - 0.76 * toiDan) / 255;
  renderer.setClearColor(mauNen.setRGB(m[0] * k, m[1] * k, m[2] * k, THREE.LinearSRGBColorSpace), 1); g.canhVe.truocKhiVe(); renderer.render(g.canhVe.scene, cam);
}
function buoc(bay_gio) {
  const dt = Math.min(0.1, (bay_gio - truoc) / 1000); truoc = bay_gio; dongHo += dt;
  if (di) {
    di.t += dt / di.giay; const k = chuyen || di.tu.vao ? 1 - (1 - Math.min(1, di.t)) ** 3 : em(Math.min(1, di.t)); for (const n in di.toi) may[n] = di.tu[n] + (di.toi[n] - di.tu[n]) * k;
    if (!hienTai().nhin) may.z -= Math.sin(Math.PI * k) * 0.13 * (di.lui ?? 1);                  // lùi nhẹ giữa chặng như người bước sang
    if (di.t >= 1) di = null;
  } else if (tuDi && !banMo() && !document.hidden && !document.body.classList.contains('dang-tai')) { choNgung += dt; if (choNgung > NGHI) den(choIdx + 1, 2.6); }
  if (tuDi) { const c = hienTai(); $('#ds-cho').style.setProperty('--qua', ((c.k + (di ? 0 : Math.min(1, choNgung / NGHI))) / c.n).toFixed(3)); }
  chuot.x = gan(chuot.x, chuot.mx, dt, 3); chuot.y = gan(chuot.y, chuot.my, dt, 3); keo = gan(keo, keoDich, dt, 9); toiDan = gan(toiDan, theMo ? 1 : 0, dt, 5);
  const g = gocNay();
  for (const d of g.diem) { d.an = gan(d.an, d.anDich, dt, d.nhacDich ? 16 : 6); d.sang = gan(d.sang, theMo ? 0 : d.sangDich, dt, 12); g.canhVe?.datMon(d.lop, d.an, d.sang); }
  if (renderer) {
    if (chuyen) {
      chuyen.t += dt / chuyen.giay; const c = chuyen, k = em(Math.min(1, c.t)), m = {}; for (const n in c.mayTu) m[n] = c.mayTu[n] + (c.mayRa[n] - c.mayTu[n]) * k;
      if ((c.dung || c.tu.canhVe) && c.den.canhVe) {
        if (!c.dung) { const k0 = keo; keo = c.keo; khiVe = c.cho; datMay(m, 1); keo = k0; khiVe = null; renderer.setRenderTarget(rt[0]); veGocNay(c.tu); tamChuyen.material.uniforms.uA.value = rt[0].texture; }
        datMay(may, 1); renderer.setRenderTarget(rt[1]); veGocNay(c.den); renderer.setRenderTarget(null);
        tamChuyen.material.uniforms.uK.value = k; tamChuyen.material.uniforms.uC.value = c.chieu; renderer.render(canhChuyen, camChuyen);
      }
      if (c.t >= 1) { chuyen = null; donGoc(gocNay().i); }
    } else { datMay(may, 1); if (g.canhVe) { g.canhVe.datToi(toiDan); veGocNay(g); } }
  } else datMay(may, 1);
  datNut(g);
}
let vungChu = [], demVung = 0; // chỗ đang có chữ và sơ đồ: tem không đè lên
function datNut(g) {
  if (demVung-- <= 0) { demVung = 15; vungChu = ['#ten-cho', '#loi-cho', '#do-ngang', '#mo-do', '.loc', '.hieu'].map((s) => $(s).getBoundingClientRect()).filter((r) => r.width); }
  const cho = hienTai(), an = chuyen && chuyen.t < 0.8;
  for (const d of g.diem) {
    const [x0, y0] = chieu(d.o[0], d.o[1], d.o[2]), [x1, y1] = chieu(d.o[3], d.o[4], d.o[5]), w = Math.max(x1 - x0, 30), h = Math.max(y1 - y0, 40), x = (x0 + x1) / 2 - w / 2, y = y1 - h;
    d.nut.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; d.nut.style.width = w.toFixed(1) + 'px'; d.nut.style.height = h.toFixed(1) + 'px';
  }
  const da = [];
  for (const t of g.tem) {
    if (t.e.hidden) continue; const [x, y] = chieu(...t.o), ganDay = cho.khu.includes(t.khu), sang = t.e.classList.contains('sang');
    if (!t.rong) { t.e.classList.remove('cham'); t.rong = t.e.offsetWidth; } const nua = t.rong / 2, X = ganDay || sang ? Math.max(nua + 8, Math.min(W - nua - 8, x)) : x;
    const de = ganDay && !sang && da.some((k) => Math.abs(k.y - y) < 30 && Math.abs(k.x - X) < k.n + nua + 6); if (ganDay && !de) da.push({ x: X, y, n: nua }); // hai tem chạm nhau thì tem sau thu lại thành chấm
    t.e.classList.toggle('cham', !ganDay || de); const vuong = vungChu.some((r) => X + nua > r.left - 8 && X - nua < r.right + 8 && y + 15 > r.top - 4 && y - 15 < r.bottom + 4);
    t.e.classList.toggle('hien', !an && !vuong && x > 0 && x < W && y > 60 && y < H * (hep ? 0.75 : ganDay ? 0.96 : 0.7) && !(di && di.t < 0.55));
    t.e.style.transform = `translate(${X.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
  }
}
window.tiem = { may, dungYen: () => !di && !chuyen && !document.body.classList.contains('dang-tai'), den, datTuDi, goc, get cho() { return CHO; }, get idx() { return choIdx; } };   // để máy chụp và quay thử gọi

/* ---------- Máy không có WebGL: ảnh từng góc, dưới mỗi ảnh là các món bấm được ---------- */
var veDsPhang;
function moPhang() {
  const khu = $('#phang'); khu.hidden = false; const ds = [];
  for (const g of goc) {
    const s = tao('section'), h = tao('h2'), im = new Image(), ul = tao('div', 'ds'); h.textContent = g.ten; im.src = `phang/${g.id}.jpg`; im.alt = `Ảnh góc ${g.ten.toLowerCase()} của tiệm`; im.width = 780; im.height = 1000; im.loading = g.i ? 'lazy' : 'eager';
    s.append(h, im, ul); khu.append(s); const da = new Set();
    for (const d of g.diem) {
      const khoa = d.slug + '/' + d.kieu; if (da.has(khoa)) continue; da.add(khoa);
      const b = tao('button'); b.type = 'button'; d.nut = b; b.onclick = () => moThe(d); ul.append(b); ds.push(d);
    }
    if (!da.size) ul.remove();
  }
  veDsPhang = () => ds.forEach((d) => { const sp = dl.mon[d.slug], k = sp.kieu[d.kieu], gia = giaKieu(d.slug, k), b = tao('b'), sm = tao('small'); b.textContent = tenMon(d.slug) + (k.ten ? `, ${k.ten.toLowerCase()}` : ''); sm.textContent = ttDiem(d) === 'het' ? 'Hết hàng' : gia ? tien(gia) : 'Nhắn tiệm hỏi giá'; d.nut.replaceChildren(b, sm); });
  veDsPhang(); document.body.classList.add('khong-3d'); $('#mo-cua').classList.add('xong'); window.SAN_SANG = true;
}

/* ---------- Mở cửa ---------- */
if (renderer) {
hep = innerWidth < 760 || innerWidth / innerHeight < 0.8; CHO = xepCho();
const tuLink = goc.findIndex((g) => g.id === location.hash.slice(1)); choIdx = tuLink >= 0 ? CHO.findIndex((c) => c.g.i === tuLink) : 0;
await Promise.all([taiGoc(gocNay()), document.fonts.ready]).catch((e) => { $('#mo-cua p').textContent = 'Chưa mở được tiệm. Bạn tải lại trang giúp nhé.'; throw e; });
doCo(); datTuDi(tuDi); addEventListener('resize', doCo); taiKe(gocNay().i);
if (!giamDong.matches) { const toi = tinhCho(hienTai()), tu = { ...toi }; for (const [a, b] of [['x', 'tx'], ['y', 'ty'], ['z', 'tz']]) tu[a] = toi[b] + (toi[a] - toi[b]) * 1.16; Object.assign(may, tu); di = { tu, toi, t: 0, giay: 3.4 }; }
(function vong(t) { buoc(t ?? performance.now()); requestAnimationFrame(vong); })();
requestAnimationFrame(() => { $('#mo-cua').classList.add('xong'); window.SAN_SANG = true; });
} else moPhang();
