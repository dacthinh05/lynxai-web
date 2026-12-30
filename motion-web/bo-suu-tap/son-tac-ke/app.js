/* Màn đầu: tường được lăn lại theo thẻ màu, tắc kè đổi màu từng khúc, đuôi giữ sáu màu gần nhất. */
import { ConRoi, kep, em } from './con-roi.js?v=dich-ngam-1';
import { MAU, so, theoDoi, doiSo } from './tiem.js';
import { CHUNG, TUONG, Canh, tinhLang as tinh } from './son.js?v=dich-ngam-1';
import './canh.js?v=dich-ngam-1';
import './phieu.js';
const $ = s => document.querySelector(s), dau = $('#dau'), khungCon = $('#con'), quat = $('#quat'), theo = $('#theo'), noi = $('#noi'), lan = $('#lan'), giu = $('#giu');
const VOI = ['Khoan. Mới tới cái lưng.', 'Từ từ, đuôi tôi còn màu cũ.', 'Chốt giùm một màu đi.', 'Da tôi chớ đâu phải công tắc.'], LAI = ['Biết ngay là quay lại màu này.', 'Màu này hồi nãy chê mà.'], TRON = ['Đừng kiếm. Tôi không có ở đây.', 'Chốt rồi hả? Tôi nghỉ đây.', 'Thấy gì đâu mà nhìn.'];
/* Ảnh tắc kè theo khung 900 x 676: đuôi chiếm từ mốc DUOI tới hết thân. */
const R = 900, C = 676, DUOI = .465, MAT = [233, 104], XOAN = [593, 497];

const LAN = TUONG + `
uniform vec3 moi, truoc; uniform float quet, gio, q; uniform vec2 toan;
float o(float x, float a, float b, float s){ return smoothstep(a - s, a + s, x) * (1. - smoothstep(b - s, b + s, x)); }
vec3 tuong(vec2 v){
  float w = max(76., toan.x / 12.), j = floor(v.x / w), xuong = mod(j, 2.) < .5 ? v.y : toan.y - v.y, f = quet * 1.95 - j * w / toan.x * .85;
  float ria = (n(vec2(v.x * .11, j * 7.)) - .5) * .05 + (n(v * vec2(.55, .025)) - .5) * .035, d = f - xuong / toan.y + ria, k = smoothstep(0., .01, d), uot = k * (1. - smoothstep(0., .5, d)) * step(quet, .999);
  vec3 m = mix(truoc, moi, k) * (1. - uot * .07 + uot * .06 * n(v * vec2(.35, .012)));
  vec2 p = vec2(v.x - v.y * .42, v.y + v.x * .1) / toan.y; float x0 = toan.x / toan.y * .47, cua = 0., mo = .012 + .012 * p.y;
  for (int a = 0; a < 2; a++) for (int b = 0; b < 3; b++) cua += o(p.x, x0 + float(a) * .33, x0 + float(a) * .33 + .29, mo) * o(p.y, .1 + float(b) * .3, .1 + float(b) * .3 + .265, mo);
  float la = smoothstep(.46, .62, n(p * 5.5 + vec2(sin(gio * .35) * .14, sin(gio * .21) * .1)) * .62 + n(p * 13. + vec2(sin(gio * .5) * .22, gio * .03)) * .38);
  return matTuong(m * (.87 + .19 * cua * (1. - .6 * la)), v);
}`;
const M_TUONG = CHUNG + LAN + `
uniform sampler2D a; uniform vec3 con;
void main(){ vec2 v = vec2(gl_FragCoord.x / q, toan.y - gl_FragCoord.y / q); vec3 m = tuong(v); vec2 p = (v - con.xy - vec2(20., 27.) * con.z) / con.z / vec2(${R}., ${C}.); float b = 0., k = log2(float(textureSize(a, 0).x) / 1280.);
  if (p.x > -.1 && p.x < 1.1 && p.y > -.1 && p.y < 1.1) b = (textureLod(a, clamp(p, 0., 1.), k + 4.6).a * .55 + textureLod(a, clamp(p, 0., 1.), k + 3.2).a * .45) * smoothstep(-.035, .03, p.x) * (1. - smoothstep(.985, 1.03, p.y)); c = vec4(m * (1. - .42 * b), 1); }`;
/* Mỗi lần đổi là một làn màu chạy dọc thân. Trên đuôi, sáu màu gần nhất xếp thành sáu khúc. Lúc trốn thì thân mượn đúng màu bức tường sau lưng. */
const M_CON = CHUNG + LAN + `
uniform sampler2D a, b; uniform vec4 song[8], vong[6]; uniform vec2 nguon[8]; uniform float truot, an; uniform vec2 goc;
void main(){ vec4 g = texture(a, u, -.6); if (g.a < .004) { c = vec4(0); return; } vec3 t = g.rgb / g.a, m = t; vec4 d = texture(b, u); float s = d.r, da = d.g, hinh = d.b, vay = vayCua(a, u, t), dom = smoothstep(.02, .22, t.r - t.g);
  float gan = (n(u * vec2(190., 143.)) - .5) * .04 + (n(u * vec2(46., 35.)) - .5) * .045;
  for (int i = 0; i < 8; i++) if (nguon[i].y > 0.) m = mix(m, son(song[i].rgb, vay, hinh, dom), da * smoothstep(0., .02, nguon[i].y - abs(s - nguon[i].x) + gan));
  if (s > ${DUOI}) { float p = (s - ${DUOI}) / ${(1 - DUOI).toFixed(3)} * 6. + 1. - truot; int k = int(min(p, 5.9)); vec4 v = vong[k]; m = mix(t, son(v.rgb, vay, hinh, dom), da * v.a); m *= 1. - .3 * da * (1. - smoothstep(0., .07, fract(p))); }
  else { vec2 v = vec2(goc.x + gl_FragCoord.x / q, goc.y - gl_FragCoord.y / q); float mat = smoothstep(.45, .95, d.a); m = mix(m, tuong(v) * (1. + (vay - 1.) * .09 + (hinh - .62) * .13), an * da * mat * .96); }
  c = vec4(min(m * (1. + l), 1.) * g.a, g.a); }`;

/* Màu */
let dang = 0, song = [], lich = [], mMoi = MAU[0].rgb, mCu = MAU[0].rgb, quet = 1, truot = 1, an = 0, yen = 0, dem = 0, giat = 0, xoan = 0, vXoan = 0, lucDoi = -9, luotVoi = 0, luotLai = 0, daTron = false, canh = null, tg = null;
const noiRa = t => { if (noi.textContent == t) return; const s = document.createElement('span'); s.textContent = t; noi.replaceChildren(s); };
const oMau = i => quat.querySelectorAll('input')[i];
function mucChu(m) { const L = m.rgb[0] * .299 + m.rgb[1] * .587 + m.rgb[2] * .114, r = document.documentElement.style; r.setProperty('--son', m.hex); r.setProperty('--chu', L > .47 ? '#1b1713' : '#fffefa'); $('meta[name=theme-color]').content = m.hex; }
function catVong(i) { lich.unshift(i); lich.length = Math.min(lich.length, 6); truot = 0; }
function doi(i, s0 = 0, tuDuoi = false) {
  if (i == dang && song.length) { noiRa('Thì đang màu này nè.'); giat = 1; vXoan += 6; canh?.veLai(); return; }
  const m = MAU[i], cu = lich.includes(i) || song.some(s => s.i == i), luc = performance.now() / 1000, voi = luc - lucDoi < 2.6; mCu = mMoi; mMoi = m.rgb; quet = 0; dang = i; song.push({ rgb: m.rgb, s: s0, f: .001, i }); if (song.length > 8) song.shift(); dem++; lucDoi = luc; yen = 0; giat = 1; vXoan += 9; daTron = false; mucChu(m);
  noiRa(tuDuoi || cu && dem > 3 ? LAI[luotLai++ % 2] : voi && dem > 1 && !tinh ? VOI[luotVoi++ % VOI.length] : m.cau); lan.textContent = dem < 2 ? 'Đổi ý lần đầu' : `Đổi ý lần thứ ${dem}. Bấm khúc đuôi để lấy lại màu cũ`; oMau(i).checked = true;
  if (tinh) { song = [{ rgb: m.rgb, s: 0, f: 2, i, toi: true }]; catVong(i); quet = truot = 1; an = 0; canh?.veLai(); }
}
MAU.forEach((m, i) => { const l = document.createElement('label'); l.style.setProperty('--i', i); l.style.setProperty('--m', m.hex); l.innerHTML = `<input type="radio" name="mau" value="${i}"${i ? '' : ' checked'}><span><i></i><b>${m.ten}</b><small>${m.ma}</small></span>`; quat.append(l); l.firstChild.addEventListener('change', () => { if (!keo?.xa) doiSo({ mau: i }); }); });
theoDoi(s => { if (s.mau != dang) doi(s.mau, s.tuCho || 0, s.tuDuoi); s.tuCho = s.tuDuoi = 0; const m = MAU[dang]; giu.textContent = `Lấy ${m.ten.toLowerCase()}`; });

/* Kéo thẻ quệt lên mình nó: chạm khúc nào thì màu lan ra từ khúc đó. Bấm khúc màu trên đuôi thì quay lại màu ấy. */
let nhipTuong = 0, cTuong = $('#tuong'), keo = null, bo = false, banDo = null; const tro = { x: 0, y: 0, co: false };
const doc = (x, y) => { if (!banDo || !canh?.cv) return null; const r = canh.cv.getBoundingClientRect(), a = Math.round((x - r.left - canh.dat[0]) / canh.dat[2]), b = Math.round((y - r.top - canh.dat[1]) / canh.dat[2]); if (a < 0 || b < 0 || a >= R || b >= C) return null; for (let k = 0; k <= 12; k += 4) for (const [u, v] of [[0, 0], [k, 0], [-k, 0], [0, k], [0, -k]]) { const i = (kep(b + v, 0, C - 1) * R + kep(a + u, 0, R - 1)) * 4; if (banDo[i + 1] > 100) return banDo[i] / 255; } return null; };
const mauTai = s => { if (s > DUOI) return lich[Math.min(5, Math.floor((s - DUOI) / (1 - DUOI) * 6))] ?? null; for (let i = song.length; i--;) if (song[i].f > Math.abs(s - song[i].s)) return song[i].i; return null; };
quat.addEventListener('pointerdown', e => { const l = e.target.closest('label'); if (!l || e.button || e.pointerType == 'touch') return; keo = { i: [...quat.querySelectorAll('label')].indexOf(l), x: e.clientX, y: e.clientY, xa: false }; });
addEventListener('pointermove', e => {
  tro.x = e.clientX; tro.y = e.clientY; tro.co = true;
  if (!keo) { if (khungCon.contains(e.target)) khungCon.style.cursor = doc(e.clientX, e.clientY) != null ? 'pointer' : ''; return; }
  if (!keo.xa && Math.hypot(e.clientX - keo.x, e.clientY - keo.y) > 8) { keo.xa = true; theo.style.setProperty('--m', MAU[keo.i].hex); theo.classList.add('co'); document.body.classList.add('dang-keo'); }
  if (keo.xa) { theo.style.transform = `translate(${e.clientX}px,${e.clientY}px) rotate(${kep((e.clientX - keo.x) * .03, -14, 14)}deg)`; const s = doc(e.clientX, e.clientY); if (s != null && !keo.da) { keo.da = true; so.tuCho = Math.min(s, DUOI); doiSo({ mau: keo.i }); } }
}, { passive: true });
const tha = () => { if (!keo) return; if (keo.xa) { theo.classList.remove('co'); document.body.classList.remove('dang-keo'); if (!keo.da) doiSo({ mau: keo.i }); bo = true; setTimeout(() => { bo = false; oMau(dang).checked = true; }, 0); } keo = null; };
addEventListener('pointerup', tha); addEventListener('pointercancel', tha);
quat.addEventListener('click', e => { if (bo) { e.preventDefault(); e.stopPropagation(); } }, true); quat.addEventListener('dragstart', e => e.preventDefault());
khungCon.addEventListener('click', e => { const s = doc(e.clientX, e.clientY); if (s == null) return; const i = mauTai(s), kin = an > .5; giat = 1; vXoan += 7; an = Math.min(an, .3); yen = -1.5; if (i == null || i == dang) { noiRa(kin ? 'Sao biết tôi ở đây?' : 'Đừng chọt.'); canh.veLai(); } else { so.tuCho = Math.min(s, DUOI); so.tuDuoi = true; doiSo({ mau: i }); } });

/* Cử động: thở, đung đưa như lá, đuôi siết vào rồi bung ra, mắt liếc theo tay khách. */
let mx = 0, my = 0, t = 0;
function uon(x, y, ra) {
  const ex = x - MAT[0], ey = y - MAT[1], er = Math.hypot(ex, ey); if (er < 38) { const k = 1 - em(8, 36, er); x += mx * k; y += my * k; }
  const kx = x - XOAN[0], ky = y - XOAN[1], kr = Math.hypot(kx, ky), kw = 1 - em(20, 104, kr); if (kw > 0 && y > 385) { const g = xoan * kw * kw, co = Math.cos(g), si = Math.sin(g); x = XOAN[0] + kx * co - ky * si; y = XOAN[1] + kx * si + ky * co; }
  const lung = em(250, 60, y) * em(300, 460, x), dauCon = 1 - em(330, 470, x + Math.max(0, y - 160)); x += lung * (Math.sin(t * 1.1) * 3 + giat * Math.sin(t * 34) * 2.4); y += lung * Math.sin(t * 1.9) * -2.2 + dauCon * em(205, 150, y) * (Math.sin(t * .9 + 1) * 1.6 - giat * 6); ra[0] = x; ra[1] = y;
}
const dat4 = new Float32Array(32), dat2 = new Float32Array(16), datV = new Float32Array(24);
const chungU = (g, r, c) => { g.uniform3f(r.u('moi'), ...mMoi); g.uniform3f(r.u('truoc'), ...mCu); g.uniform1f(r.u('quet'), quet); g.uniform1f(r.u('gio'), tinh ? 0 : t); g.uniform1f(r.u('q'), r == tg ? c.qTuong : c.q); g.uniform2f(r.u('toan'), khungCon.clientWidth, khungCon.clientHeight); };
function khung(c, dt) {
  t = c.t; quet = Math.min(1, quet + dt / 1.25); truot = Math.min(1, truot + dt / .7); giat *= Math.exp(-dt * 5); if (!tinh) { vXoan += (-xoan * 60 - vXoan * 5) * dt; xoan += vXoan * dt; } else giat = 0;
  for (const s of song) { s.f += dt * .28; if (!s.toi && s.f > DUOI - s.s) { s.toi = true; catVong(s.i); vXoan += 4; } } const cuoi = song.at(-1), het = cuoi && cuoi.f > Math.max(cuoi.s, DUOI - cuoi.s) + .06; if (het && song.length > 1) song = [cuoi];
  if (!dem && !song.length && t > 1.2) song.push({ rgb: mMoi, s: 0, f: .001, i: 0 });
  yen = het ? yen + dt : Math.min(yen, 0); an += ((het && yen > 1.2 ? 1 : 0) - an) * (1 - Math.exp(-dt * (het ? 1.6 : 9))); if (tinh) an = 0; if (an > .9 && !daTron) { daTron = true; noiRa(TRON[dem % 3]); }
  const o = c.cv.getBoundingClientRect(), dx = tro.x - o.left - c.dat[0] - MAT[0] * c.dat[2], dy = tro.y - o.top - c.dat[1] - MAT[1] * c.dat[2], d = Math.hypot(dx, dy) || 1, k = 1 - Math.exp(-dt * 12); if (!tinh) { mx += ((tro.co ? dx / d * 9 : Math.sin(Math.floor(t * .7) * 2.4) * 8) - mx) * k; my += ((tro.co ? dy / d * 7 : Math.cos(Math.floor(t * .7) * 3.7) * 5) - my) * k; }
  dat4.fill(0); dat2.fill(0); song.forEach((s, i) => { dat4.set(s.rgb, i * 4); dat2[i * 2] = s.s; dat2[i * 2 + 1] = s.f; }); datV.fill(0); lich.forEach((i, k) => datV.set([...MAU[i].rgb, 1], k * 4));
  /* Sơn khô rồi thì tường chỉ còn bóng lá lay nhẹ, bốn khung hình vẽ một lần là đủ. */
  const w = khungCon.clientWidth, h = khungCon.clientHeight, qT = Math.min(devicePixelRatio || 1, 2, Math.sqrt(11e6 / (w * h))), khac = c.qTuong != qT || tg.w != w || tg.h != h;
  if (tinh || khac || !tg.roi || quet < 1 || nhipTuong++ % 4 == 0) { c.qTuong = qT; tg.roi = true; tg.kho(w, h, qT); tg.ve((x, y, r) => { r[0] = x * w; r[1] = y * h; }, [0, 0, 1], (g, r) => { chungU(g, r, c); g.uniform3f(r.u('con'), c.dat[0] + c.vx, c.dat[1] + c.vy, c.dat[2]); }); }
  c.ve((g, r) => { chungU(g, r, c); g.uniform2f(r.u('goc'), c.vx, c.vy + c.H); g.uniform4fv(r.u('song'), dat4); g.uniform2fv(r.u('nguon'), dat2); g.uniform4fv(r.u('vong'), datV); g.uniform1f(r.u('truot'), em(0, 1, truot)); g.uniform1f(r.u('an'), an); });
}
if (matchMedia('(hover: none)').matches) lan.textContent = 'Chạm một màu để nó mặc thử';
mucChu(MAU[0]);
canh = new Canh(khungCon, {
  rong: R, cao: C, cot: 120, hang: 90, mau: M_CON, da: 'da-chinh.png', uon, khung,
  dat: (w, h) => { if (w <= 760) { const s = (w * 1.12) / R; return [w - R * s + 2, 262, s]; } const s = Math.min(w * .62 / R, h * .94 / C); return [w - R * s + 2, Math.max(60, h * .49 - C * s / 2), s]; },
  /* Khung vẽ chỉ ôm vừa con vật, khỏi tốn bộ nhớ cho khoảng trống. */
  vung: (w, h, [x, y, s]) => { const x0 = Math.max(0, Math.floor(x - 14 * s)), y0 = Math.max(0, Math.floor(y - 14 * s)), x1 = Math.min(w, Math.ceil(x + (R + 14) * s)), y1 = Math.min(h, Math.ceil(y + (C + 14) * s)); return [x0, y0, x1 - x0, y1 - y0]; },
  /* Tường và con vật là hai khung vẽ vì chữ nằm kẹp ở giữa. Tường chỉ cần bóng con vật nên nạp bản ảnh bé. */
  chuan: async (c, a) => {
    const luot = c.luot, be = await createImageBitmap(a, { resizeWidth: 320, resizeHeight: 240, resizeQuality: 'high' }); if (luot != c.luot) return be.close(); const moi = cTuong.cloneNode(); cTuong.replaceWith(moi); cTuong = c.phu = moi; moi.addEventListener('webglcontextlost', () => c.matKhung(moi));
    tg = new ConRoi(moi, { rong: 1, cao: 1, cot: 1, hang: 1, mau: M_TUONG }); await tg.san(); if (luot != c.luot) return be.close(); tg.nap('a', be); be.close();
    if (!banDo) { const v = Object.assign(document.createElement('canvas'), { width: R, height: C }), x = v.getContext('2d', { willReadFrequently: true }); x.drawImage(c.banDo, 0, 0, R, C); banDo = x.getImageData(0, 0, R, C).data; } dau.dataset.xong = 1;
  },
  /* Khung đã nhả sẽ hiện màu trắng, nên thay bằng khung trống để lộ màu sơn của nền. */
  nha: c => { const cu = tg; tg = c.phu = null; if (!cu) return; const trong = cTuong.cloneNode(); cTuong.replaceWith(trong); cTuong = trong; cu.huy(); },
});
