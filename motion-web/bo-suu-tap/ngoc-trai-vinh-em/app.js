import { TIEM, CO, DAI, KHOA, MAU, DA, NGUON } from './tiem.js';
import { DAU, NHO, VONG, O, COT, HANG, goc, xep, noiPhong, ve as veTham } from './tham.js';

const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const it = matchMedia('(prefers-reduced-motion:reduce)'), hep = matchMedia('(max-width:760px)');
const kep = (x, a, b) => x < a ? a : x > b ? b : x, TAU = Math.PI * 2, tien = n => n.toLocaleString('vi-VN') + '\u00a0đ';

/* ---- mức chi tiết: 2 là đủ, 1 là vừa, 0 là nhẹ. Chậm hơn 40 hình một giây suốt hai đợt đo thì hạ một mức và vẽ lại nhỏ hơn. ---- */
let muc = (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4 && hep.matches ? 0 : hep.matches || navigator.connection?.saveData ? 1 : 2;
const net = () => Math.min((devicePixelRatio || 1) * [.6, .8, 1][muc], [.7, 1.5, 2][muc]);
document.documentElement.dataset.muc = muc;

/* ---- một vòng khung hình cho cả trang, phần nào khuất thì nghỉ ---- */
const phan = []; let dung = false, vong = 0, truoc = 0, dem = 0, tongDt = 0, cham = 0;
const soi = new IntersectionObserver(ds => { for (const m of ds) { const p = phan.find(x => x.el === m.target); p.thay = m.isIntersecting; if (p.thay && !p.san) { p.san = 1; Promise.resolve(p.dung?.()).then(() => { p.san = 2; p.ve(p.t, 0); goi(); }); } } goi(); }, { rootMargin: '240px 0px' });
function them(el, p) { Object.assign(p, { el, t: 0, thay: false, san: 0 }); phan.push(p); soi.observe(el); return p; }
const chay = () => !dung && !it.matches && !document.hidden;
function goi() { if (!vong && phan.some(p => p.thay && p.san === 2 && chay())) { truoc = performance.now(); vong = requestAnimationFrame(nhip); } }
function nhip(luc) {
  vong = 0; const dt = Math.min(.1, (luc - truoc) / 1000); truoc = luc; if (!chay()) return;
  if (dt > 0) { tongDt += dt; if (++dem === 30) { cham = tongDt / dem > .025 ? cham + 1 : 0; if (cham === 2 && muc) { muc--; cham = 0; document.documentElement.dataset.muc = muc; phan.forEach(p => { if (p.san === 2) p.co?.(); }); } dem = tongDt = 0; } }
  let con = false;
  for (const p of phan) if (p.thay && p.san === 2) {
    con = true; p.t += dt; p.ve(p.t, dt);
  }
  if (con) vong = requestAnimationFrame(nhip);
}
const veLai = p => { if (p.san === 2) p.ve(p.t, 0); };
document.addEventListener('visibilitychange', goi); it.addEventListener('change', () => { phan.forEach(veLai); goi(); });
let hen = 0; addEventListener('resize', () => { clearTimeout(hen); hen = setTimeout(() => phan.forEach(p => { if (p.san === 2) { p.co?.(); veLai(p); } }), 120); });
$('#dung').onclick = e => { dung = !dung; e.target.setAttribute('aria-pressed', dung); e.target.textContent = dung ? 'Chạy' : 'Dừng'; goi(); };

async function tai(u) { const i = new Image(); i.src = u; await i.decode(); return i; }
/* Thu bảng hạt về đúng cỡ sẽ vẽ, để mỗi khung hình khỏi phải thu nhỏ lại từ ảnh lớn. */
function thu(anh, o, cot, hang) { const c = document.createElement('canvas'); c.width = o * cot; c.height = o * hang; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(anh, 0, 0, c.width, c.height); c.o = o; return c; }
const hat = (m, x, y, d, them = '') => `<image href="anh/hat-${m}.webp" x="${(x - d * .7).toFixed(1)}" y="${(y - d * .7).toFixed(1)}" width="${(d * 1.4).toFixed(1)}" height="${(d * 1.4).toFixed(1)}" ${them}/>`;

/* ---- đầu trang: ảnh chờ có sẵn, tải xong bảng hạt thì phần động nối vào đúng khung đó ---- */
{
  const el = $('#dau'), cv = document.createElement('canvas'), g = cv.getContext('2d'), nen = document.createElement('img'), toi = document.createElement('i'); cv.setAttribute('aria-hidden', 'true'); nen.alt = '';
  let k, ds, goi0, bang, bx, by, tro = null, tl = 1, lx = 0, ly = 0;
  const p = them(el, {
    co() { const q = net() * (muc ? 1 : .85), w = el.clientWidth, h = el.clientHeight, moi = hep.matches ? NHO : DAU; if (moi !== k) { k = moi; ds = xep(k); [bx, by] = noiPhong(k, p.t); } cv.width = Math.round(w * q); cv.height = Math.round(h * q); tl = Math.max(cv.width / k.W, cv.height / k.H); lx = (cv.width - k.W * tl) / 2; ly = k === NHO ? 0 : (cv.height - k.H * tl) / 2; bang = thu(goi0, Math.min(O, Math.ceil(k.P / 100 * 1.94 * 140 * tl)), COT, HANG);
      /* mặt nhung và lớp tối ở góc đứng yên, nằm riêng ngoài khung vẽ */
      const n = `anh/nhung${k === NHO ? '-nho' : ''}.webp`, s = tl / q, [x, y, r, mau] = goc(k); if (nen.getAttribute('src') !== n) nen.src = n;
      for (const e of [nen, toi]) e.style.cssText = `position:absolute;inset:auto;left:${lx / q}px;top:${ly / q}px;width:${k.W * s}px;height:${k.H * s}px;max-width:none;object-fit:fill`; toi.style.background = `radial-gradient(circle ${r * s}px at ${x * s}px ${y * s}px,${mau.map(([a, c]) => `${c} ${a * 100}%`).join(',')})`; },
    async dung() { [goi0] = await Promise.all([tai('anh/bang.webp'), tai(`anh/nhung${hep.matches ? '-nho' : ''}.webp`)]); p.co(); await nen.decode(); p.ve(0, 0); $('#canh-dau').append(nen, cv, toi); },
    ve(t, dt) {
      const [x, y] = tro || noiPhong(k, t), e = dt ? 1 - Math.exp(-dt * 3) : 0; bx += (x - bx) * e; by += (y - by) * e;
      g.setTransform(tl, 0, 0, tl, lx, ly); veTham(g, k, ds, bang, null, t, bx, by);
    }
  });
  /* Con trỏ tới đâu, đống ngọc phồng lên ở đó. */
  el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !k) return; const r = el.getBoundingClientRect(), q = cv.width / r.width, x = ((e.clientX - r.left) * q - lx) / tl; tro = x > k.W * .42 ? [x, ((e.clientY - r.top) * q - ly) / tl] : null; });
  el.addEventListener('pointerleave', () => { tro = null; });
}

/* ---- xâu vòng: hạt nằm yên, hướng ánh đèn trên từng hạt đổi lệch nhau nên cả vòng như đang lăn ---- */
const chon = { co: CO[1], dai: DAI[1], mau: MAU[0] }, soHat = (d, c) => Math.floor((d.phan * 10 - KHOA) / c.ly), tinh = (d, c) => [soHat(d, c), soHat(d, c) * c.gia];
let doiVong = () => {};
$('#vi-du').textContent = `Vòng dài ${DAI[1].phan} phân, hạt ${CO[1].ly} ly là ${tinh(DAI[1], CO[1])[0]} hạt, ${tien(tinh(DAI[1], CO[1])[1])}. Ghé tiệm đeo thử, chưa ưng thì thôi.`;
const o = (hop, ten, ds, chonSan = 0) => { $(hop).innerHTML = ds.map((x, i) => `<label class="lua-chon"><input type="radio" name="${ten}" value="${i}"${i === chonSan ? ' checked' : ''}><span>${x}</span></label>`).join(''); };
{
  const el = $('#vong'), cv = $('canvas', el), g = cv.getContext('2d'), bong = document.createElement('canvas'); bong.setAttribute('aria-hidden', 'true'); cv.before(bong); let goi0, bang, q = 1, ds = [], d = 10;
  /* Vòng nằm trên bàn không tròn vo: bán kính nhấp nhô chút ít. Đi đều theo chiều dài cung để hạt cách đều nhau. */
  const xepVong = () => {
    const c = chon.co, n = soHat(chon.dai, c), chuVi = chon.dai.phan * 10, W = cv.width, H = cv.height, mm = Math.min(W / 1.1, H) / (620 / Math.PI * 1.13), r = a => 1 + .035 * Math.sin(2 * a + .6) + .018 * Math.sin(3 * a + 2), N = 720, P = [];
    let L = 0; const s = [0]; for (let i = 0; i <= N; i++) { const a = i / N * TAU - Math.PI / 2; P.push([r(a) * 1.06 * Math.cos(a), r(a) * .95 * Math.sin(a)]); if (i) s.push(L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); }
    const R = chuVi / L * mm; d = c.ly * mm; ds = []; const dau = (chuVi - n * c.ly) / 2 / chuVi;
    for (let i = 0, j = 0; i < n; i++) { const m = (dau + (i + .5) * c.ly / chuVi) * L; while (s[j + 1] < m) j++; const f = (m - s[j]) / (s[j + 1] - s[j]); ds.push([W / 2 + R * (P[j][0] + (P[j + 1][0] - P[j][0]) * f), H / 2 + R * (P[j][1] + (P[j + 1][1] - P[j][1]) * f)]); }
    bang = thu(goi0, Math.max(8, Math.round(d * 1.4)), VONG.cot, VONG.mau.length); bong.width = W; bong.height = H; const b = bong.getContext('2d');
    for (const [k, a] of [[1.0, .10], [.8, .13], [.6, .16]]) { b.fillStyle = `rgba(11,35,30,${a})`; for (const [x, y] of ds) { b.beginPath(); b.arc(x + d * .24, y + d * .32, d * .62 * k, 0, TAU); b.fill(); } }
    /* khóa bạc */
    const yk = H / 2 - R * r(-Math.PI / 2) * .95, xk = W / 2, l = KHOA * mm * .96, m = b.createLinearGradient(0, yk - d * .3, 0, yk + d * .3); [[0, '#fff'], [.3, '#c9cfcc'], [.55, '#7d8884'], [.8, '#dfe5e2'], [1, '#66716d']].forEach(([a, c]) => m.addColorStop(a, c)); b.fillStyle = m; b.beginPath(); b.roundRect(xk - l / 2, yk - d * .26, l, d * .52, d * .26); b.fill();
  };
  const p = them(el, {
    co() { q = net(); cv.width = Math.round(el.clientWidth * q); cv.height = Math.round(el.clientHeight * q); xepVong(); },
    async dung() { goi0 = await tai('anh/vong.webp'); p.co(); },
    ve(t) {
      g.clearRect(0, 0, cv.width, cv.height); const h = VONG.mau.indexOf(chon.mau.id), n = ds.length, S = bang.o, song = 7;
      ds.forEach(([x, y], i) => { const c = Math.round((.5 + .5 * Math.sin(i / n * TAU * song - t * 2.4)) * (VONG.cot - 1)); g.drawImage(bang, c * S, h * S, S, S, x - S / 2, y - S / 2, S, S); });
    }
  });
  o('#o-co', 'co', CO.map(c => `${c.ly} ly`), 1); o('#o-dai', 'dai', DAI.map(c => `${c.phan} phân`), 1); o('#o-mau', 'mau', MAU.map(m => `<img src="anh/hat-${m.id}.webp" alt="" width="26" height="26">${m.ten}`));
  const ghi = () => { const [n, t] = tinh(chon.dai, chon.co); $('#gia').innerHTML = `<span>${n} hạt × ${tien(chon.co.gia)}</span><b>${tien(t)}</b><span>Vòng ${chon.dai.phan} phân, hạt ${chon.co.ly} ly</span>`; $('#y-co').textContent = `${tien(chon.co.gia)} một hạt. ${chon.co.y}`; $('#y-dai').textContent = chon.dai.y; };
  $('#chon').onchange = () => { const v = n => +$(`[name=${n}]:checked`).value; chon.co = CO[v('co')]; chon.dai = DAI[v('dai')]; chon.mau = MAU[v('mau')]; ghi(); if (p.san === 2) { xepVong(); veLai(p); } doiVong(); };
  ghi();
}

/* ---- hai hạt giữa bằng nhau: hạt vây quanh to nhỏ thay nhau, hạt giữa nhìn như phình ra co lại ---- */
{
  const el = $('#cum'), D = 118, vay = [{ x: 235 }, { x: 715 }];
  el.innerHTML = `<svg viewBox="0 0 960 480" role="img" aria-label="Hai hạt ngọc bằng nhau, một hạt nằm giữa sáu hạt nhỏ, một hạt nằm giữa sáu hạt lớn"><defs><radialGradient id="bg"><stop offset=".45" stop-color="#0b231e" stop-opacity=".42"/><stop offset="1" stop-color="#0b231e" stop-opacity="0"/></radialGradient></defs>${vay.map(v => `<g class="quanh">${`<g><circle r="70" cx="13" cy="17" fill="url(#bg)"/>${hat('den', 0, 0, 100)}</g>`.repeat(6)}</g><circle r="${D * .7}" cx="${v.x + 15}" cy="${240 + 20}" fill="url(#bg)"/>${hat('trang', v.x, 240, D)}`).join('')}</svg>`;
  const nhom = $$('.quanh', el).map(g => [...g.children]);
  const p = them(el, { ve(t) {
    const s = it.matches ? 0 : .5 - .5 * Math.cos(kep((t % 9 - 3) / 1.5, 0, 1) * Math.PI) - (.5 - .5 * Math.cos(kep((t % 9 - 7.5) / 1.5, 0, 1) * Math.PI));
    nhom.forEach((hs, i) => { const e = i ? 1 - s : s, d = 42 + 88 * e, r = D / 2 + d / 2 + 12 + 14 * e; hs.forEach((h, j) => { const a = j / hs.length * TAU + .26; h.setAttribute('transform', `translate(${(vay[i].x + r * Math.cos(a)).toFixed(2)} ${(240 + r * Math.sin(a)).toFixed(2)})scale(${(d / 100).toFixed(4)})`); }); });
  } });
  $('#cat').onclick = e => { const c = el.classList.toggle('cat'); e.target.setAttribute('aria-pressed', c); e.target.textContent = c ? 'Bày hạt ra lại' : 'Cất hạt xung quanh'; };
  p.ve(0);
}

/* ---- màu da: năm hạt y như nhau, nền bên dưới trôi từ sậm sang nhạt ---- */
{
  const el = $('#dai'), nen = $('#nen-da'), hs = $('#hang-hat'); let k = null, x = 0;
  /* hai vòng sậm sang nhạt rồi về sậm, trôi đúng một vòng thì liền mạch */
  const vongMau = [0, 1, 2, 3, 4, 3, 2, 1]; nen.style.background = `linear-gradient(90deg,${[...vongMau, ...vongMau, 0].map((i, j) => `${DA[i].mau} ${(j / 16 * 100).toFixed(2)}%`).join(',')})`;
  const bay = ds => { hs.innerHTML = ds.map(m => `<img src="anh/hat-${m}.webp" alt="" width="420" height="420">`).join(''); }; bay(Array(5).fill('trang'));
  const p = them(el, { ve(t) { if (k !== null) return; x = it.matches ? .02 : t / 26 % 1; nen.style.transform = `translate3d(${(-x * 50).toFixed(3)}%,0,0)`; } });
  o('#o-da', 'da', ['Xem cả dải', ...DA.map(d => `<i style="background:${d.mau}"></i>${d.ten}`)]);
  const ghi = () => { $('#y-da').textContent = k === null ? 'Năm hạt trắng giống hệt nhau, chưa hạt nào đổi màu cả.' : DA[k].y; };
  $('#o-da').onchange = e => { k = +e.target.value ? +e.target.value - 1 : null; el.style.background = k === null ? '' : DA[k].mau; nen.style.opacity = k === null ? 1 : 0; const d = k !== null && DA[k]; bay(d ? [...d.hop, ...MAU.map(m => m.id).filter(m => !d.hop.includes(m))] : Array(5).fill('trang')); ghi(); veLai(p); };
  ghi();
}

/* ---- đặt hẹn: tám hạt, hạt nào cũng chạy trên một đường thẳng, cả tám ghép lại thành vòng lăn ---- */
{
  const el = $('#khay'), n = 8, A = 205; const duong = [...Array(n)].map((_, i) => { const a = i / n * Math.PI; return `<path d="M${(-A * Math.cos(a)).toFixed(1)} ${(-A * Math.sin(a)).toFixed(1)}L${(A * Math.cos(a)).toFixed(1)} ${(A * Math.sin(a)).toFixed(1)}"/>`; }).join('');
  el.innerHTML = `<svg viewBox="-280 -280 560 560" role="img" aria-label="Tám hạt ngọc chạy trong khay nhung tròn"><defs><radialGradient id="kh" cx=".35" cy=".28" r=".85"><stop offset="0" stop-color="#1c5a4c"/><stop offset=".55" stop-color="#0c382f"/><stop offset="1" stop-color="#041915"/></radialGradient><radialGradient id="mep" r=".5"><stop offset=".86" stop-color="#021210" stop-opacity="0"/><stop offset="1" stop-color="#021210" stop-opacity=".72"/></radialGradient><radialGradient id="bk"><stop offset=".4" stop-color="#010b09" stop-opacity=".7"/><stop offset="1" stop-color="#010b09" stop-opacity="0"/></radialGradient></defs><circle r="272" fill="#d9c9a8"/><circle r="272" fill="none" stroke="#fff8" stroke-width="2"/><circle r="262" fill="url(#kh)"/><circle r="262" fill="url(#mep)"/><g class="duong" stroke="#f4ede2" stroke-width="1.6" stroke-dasharray="3 6">${duong}</g>${[...Array(n)].map(() => `<g class="h"><circle r="44" cx="9" cy="12" fill="url(#bk)"/></g>`).join('')}</svg>`;
  const hs = $$('.h', el), mauHat = () => hs.forEach(h => { $('image', h)?.remove(); h.insertAdjacentHTML('beforeend', hat(chon.mau.id, 0, 0, 56)); }); mauHat();
  const p = them(el, { ve(t) { hs.forEach((h, i) => { const a = i / n * Math.PI, s = A * Math.cos(t * 1.15 - a); h.setAttribute('transform', `translate(${(s * Math.cos(a)).toFixed(2)} ${(s * Math.sin(a)).toFixed(2)})`); }); } }); p.ve(.4);
  $('#ke').onclick = e => { const c = el.classList.toggle('ke'); e.target.setAttribute('aria-pressed', c); e.target.textContent = c ? 'Xóa đường chạy' : 'Kẻ đường chạy'; };
  const ngay = [], d = new Date(); while (ngay.length < 6) { d.setDate(d.getDate() + 1); if (d.getDay() !== TIEM.nghi) ngay.push([d.getDay() ? 'Thứ ' + ['', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy'][d.getDay()] : 'Chủ nhật', `${d.getDate()}/${d.getMonth() + 1}`].join(', ')); }
  o('#ngay', 'ngay', ngay); o('#gio', 'gio', TIEM.gio);
  const thu = () => { const f = new FormData($('#don')), t = f.get('ten').trim(); return `Chào ${TIEM.ten}, ${t ? 'tôi là ' + t + ', ' : ''}tôi muốn ghé đeo thử lúc ${TIEM.gio[f.get('gio')]} ${ngay[f.get('ngay')].toLowerCase()}. Nhờ tiệm xâu tạm vòng ${chon.dai.phan} phân, hạt ${chon.co.ly} ly, màu ${chon.mau.ten.toLowerCase()}.`; };
  const ghi = () => { $('#tin').textContent = thu(); }; doiVong = () => { mauHat(); ghi(); };
  $('#don').oninput = ghi; ghi();
  $('#don').onsubmit = async e => { e.preventDefault(); const t = thu(); $('#thu').value = t; let duoc = true; try { await navigator.clipboard.writeText(t); } catch { duoc = false; } $('#hop-loi').textContent = duoc ? 'Đã chép lời nhắn. Bạn dán vào Zalo của tiệm rồi gửi.' : 'Máy không cho chép tự động. Bạn giữ vào ô dưới để chép.'; $('#mo-zalo').hidden = !TIEM.zalo; $('#mo-zalo').href = TIEM.zalo || '#'; $('#hop').showModal(); };
  $('#dong').onclick = () => $('#hop').close();
}

$$('[data-tiem]').forEach(e => { e.textContent = TIEM[e.dataset.tiem]; }); $$('[data-goi]').forEach(e => { e.href = 'tel:' + TIEM.dienThoai.replace(/\D/g, ''); });
$('#nguon').innerHTML = 'Ảnh từ Pixabay, đã cắt: ' + NGUON.map(([m, t]) => `<a href="https://pixabay.com/photos/${m}/">${t}, ảnh ${m.match(/\d+$/)}</a>`).join(', ') + '. Ảnh không theo giấy phép của mã nguồn, đừng tách ra dùng riêng. Các hạt ngọc vẽ bằng SVG.';
