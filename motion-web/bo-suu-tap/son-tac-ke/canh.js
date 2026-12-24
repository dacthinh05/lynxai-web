/* Trò riêng của từng cảnh. Tọa độ trong mỗi cảnh theo khung ảnh rộng 900.
   Giảm chuyển động (tinh): mọi thứ nhảy thẳng tới tư thế cuối, màu và lời vẫn đổi. */
import { LoXo, kep, em, tai } from './con-roi.js';
import { MAU, so, theoDoi, doiSo, met, keLon, tinh as tinhTien } from './tiem.js';
import { CHUNG, TUONG, Canh, tinhLang as tinh } from './son.js';
const $ = s => document.querySelector(s);
const noi = (p, chu) => { const s = document.createElement('span'); s.textContent = chu; p.replaceChildren(s); };
const gan = (g, r, o) => { for (const [k, v] of Object.entries(o)) Array.isArray(v) ? g[`uniform${v.length}f`](r.u(k), ...v) : g.uniform1f(r.u(k), v); };
/* Tiến một số về đích theo nhịp khung hình. */
const toi = (x, dich, dt, nhanh) => tinh ? dich : x + (dich - x) * (1 - Math.exp(-dt * nhanh));

/* 1. Dò màu. Con mắt xoay tới món khách đưa, vảy quanh mắt đổi theo món đó. */
{
  const el = $('#mat'), loi = $('#noiMat'), nut = [...document.querySelectorAll('#vat button')], lay = $('#layMat');
  const CAU = ['Vàng phố cổ. Bớt chua chút xíu.', 'Đỏ ngói. Chín quá rồi đó.', 'Hồng gạch bông. Bông thì để lại.', 'Xanh mạ. Cho tôi xin một lá.'], M = [0, 3, 2, 5], DONG = [430, 256];
  let gx = 0, gy = 0, dx = 0, dy = 0, dong = 1, lan = 0, mCu = null, mMoi = null, chon = -1, tro = null, het = 0;
  const c = new Canh(el, {
    rong: 900, cao: 600, cot: 2, hang: 2, da: 'da-mat.png', mau: CHUNG + `
uniform sampler2D a, b; uniform vec2 nhin; uniform float dong, lan, coCu, coMoi; uniform vec3 cu, moi;
void main(){ vec2 p = u * vec2(900., 600.), d = (p - vec2(411., 292.)) / vec2(156., 212.); float r = length(d), w = 1. - smoothstep(.2, .97, r); vec2 s = p - nhin * w, e = s - vec2(${DONG}); float el = length(e);
  if (el < 62.) s = vec2(${DONG}) + e * mix(1. / dong, 1., smoothstep(20., 60., el));
  vec2 v = s / vec2(900., 600.); vec3 t = texture(a, v, -.6).rgb; float mx = max(t.r, max(t.g, t.b)), mn = min(t.r, min(t.g, t.b)), da = smoothstep(.02, .12, mx - mn) * smoothstep(41., 47., el) * texture(b, v).r, vay = vayCua(a, v, t), hinh = clamp(dot(textureLod(a, v, 5.).rgb, S) * 1.35, .25, 1.);
  float k = smoothstep(0., 60., lan - length(p - vec2(${DONG})) + (n(p * .05) - .5) * 90. + (n(p * .25) - .5) * 24.); vec3 m = mix(t, son(cu, vay, hinh, 0.), da * coCu); m = mix(m, son(moi, vay, hinh, 0.), da * k * coMoi);
  c = vec4(m * (1. - .16 * w * dot(d, nhin / 60.)), 1); }`,
    khung(c, dt) {
      lan = tinh ? 1500 : lan + dt * 620; if (tinh) { gx = dx; gy = dy; dong = 1; }
      else { const luc = Math.floor(c.t * .8), k = 1 - Math.exp(-dt * 16), [x, y] = c.t < het ? [dx, dy] : tro || [Math.sin(luc * 2.4) * 34, Math.cos(luc * 3.7) * 26]; gx += (x - gx) * k; gy += (y - gy) * k; dong += ((c.t < het ? 1.3 : 1) - dong) * (1 - Math.exp(-dt * 7)); }
      c.ve((g, r) => gan(g, r, { nhin: [gx, gy], dong, lan, cu: mCu || [0, 0, 0], moi: mMoi || [0, 0, 0], coCu: mCu ? 1 : 0, coMoi: mMoi ? 1 : 0 }));
    },
  });
  const huong = (x, y) => { const r = el.getBoundingClientRect(), a = x - r.left - r.width * DONG[0] / 900, b = y - r.top - r.height * DONG[1] / 600, d = Math.hypot(a, b) || 1, k = Math.min(1, d / (r.width * .3)); return [a / d * 60 * k, b / d * 52 * k]; };
  const coi = i => { const r = nut[i].querySelector('img').getBoundingClientRect(); [dx, dy] = huong(r.left + r.width / 2, r.top + r.height / 2); if (chon != i) { mCu = mMoi; mMoi = MAU[M[i]].rgb; lan = 0; } chon = i; het = c.t + 2.4; nut.forEach((n, j) => n.setAttribute('aria-pressed', j == i)); noi(loi, CAU[i]); lay.hidden = false; lay.dataset.i = M[i]; lay.textContent = `Lấy ${MAU[M[i]].ten.toLowerCase()}`; if (!tinh) nut[i].querySelector('img').animate([{}, { transform: 'translateY(-16%) rotate(-9deg) scale(1.08)' }, { transform: 'translateY(-10%) rotate(11deg) scale(1.08)' }, {}], { duration: 900, easing: 'ease-in-out' }); c.veLai(); };
  nut.forEach((n, i) => n.addEventListener('click', () => coi(i))); el.querySelector('.cham').addEventListener('click', () => coi((chon + 1) % 4));
  addEventListener('pointermove', e => { tro = c.thay && e.pointerType == 'mouse' ? huong(e.clientX, e.clientY) : null; }, { passive: true });
  lay.addEventListener('click', () => { doiSo({ mau: +lay.dataset.i }); lay.textContent = 'Lấy rồi, ghi vô phiếu'; });
}

/* 2. Đo tường bằng lưỡi. Lưỡi là lưỡi thật trong ảnh, chót lưỡi dính vào đầu thước dây. */
{
  const el = $('#luoi'), loi = $('#noiLuoi'), dai = $('#dai'), ve = document.createElement('canvas'), x = ve.getContext('2d'), MIENG = 482, DAI = 410; ve.className = 've'; ve.setAttribute('aria-hidden', 'true');
  const CAU = [d => `${met(d)}. Tường nhà chị hơi mặn.`, d => `Đo lại, ${met(d).toLowerCase()}. Hồi nãy dính bụi.`, d => `${met(d)}. Mỏi lưỡi rồi nha.`, d => `${met(d)}. Ai mới sơn mà không nói?`], MAU_DO = [9, 4.5, 11.5, 7]; let luot = 0, anh = null, phong = 0, dayDau = 0; const L = new LoXo(0, 520, 26);
  const c = new Canh(el, {
    rong: 900, cao: 600, cot: 60, hang: 40,
    uon(a, b, r) { const k = em(120, 20, Math.hypot(a - 520, b - 252)); r[0] = a - dayDau * k; r[1] = b - dayDau * .25 * k; },
    chuan(c) { c.cv.after(ve); if (!anh) tai(el.dataset.luoi).then(i => { anh = i; c.veLai(); }); },
    nha() { ve.remove(); ve.width = ve.height = 0; },
    khung(c, dt) {
      const dich = DAI * so.dai / 12; if (phong > 0) { phong -= dt; L.dich = phong > 0 ? 0 : dich; if (phong <= 0) { L.v += 900; dayDau = 14; } } else L.dich = dich;
      if (tinh) L.dat(dich); else { L.di(dt); dayDau *= Math.exp(-dt * 6); } c.ve(); veLuoi(c, Math.max(0, L.x));
    },
  });
  /* Lưỡi là thước dây: gốc ló ra từ miệng, đầu móc kẹp chót lưỡi thật cắt trong ảnh. Số đếm từ đầu móc, nên số nằm ở miệng là số đo. */
  function veLuoi(c, T) {
    const s = c.dat[2] * c.q, W = c.cv.width, H = c.cv.height; if (ve.width != W || ve.height != H) { ve.width = W; ve.height = H; } ve.style.cssText = c.cv.style.cssText; x.setTransform(s, 0, 0, s, 0, 0); x.clearRect(0, 0, 900, 600); if (!anh || T < 16) return;
    const D = T * .82, hep = c.W <= 760, ban = hep ? 28 : 18, nho = kep(D / 80), gx = MIENG - dayDau, gy = 242 - dayDau * .25, dx = MIENG - D, dy = 242 - 34 * em(0, 220, D), n = Math.max(12, Math.ceil(D / 4)), P = [];
    const B = [[gx, gy], [gx - D * .24, gy - Math.min(D * .15, 44)], [dx + D * .34, dy - 6 + D * .035], [dx, dy]]; let dai_ = 0;
    for (let i = 0; i <= n; i++) { const k = i / n, o = 1 - k, w = [o * o * o, 3 * o * o * k, 3 * o * k * k, k * k * k], v = [3 * o * o, 6 * o * k, 3 * k * k], X = B.reduce((t, b, i) => t + b[0] * w[i], 0), Y = B.reduce((t, b, i) => t + b[1] * w[i], 0), tx = v.reduce((t, a, i) => t + a * (B[i + 1][0] - B[i][0]), 0), ty = v.reduce((t, a, i) => t + a * (B[i + 1][1] - B[i][1]), 0), d = Math.hypot(tx, ty) || 1; if (i) dai_ += Math.hypot(X - P[i - 1].X, Y - P[i - 1].Y); P.push({ X, Y, nx: ty / d, ny: -tx / d, l: dai_ }); }
    for (const p of P) p.b = (6 + (ban - 6) * em(0, 46, p.l)) * nho;
    /* dải thước, a và b tính từ mép trên (0) tới mép dưới (1) */
    const mep = (p, k) => [p.X - p.nx * p.b * (.5 - k), p.Y - p.ny * p.b * (.5 - k)], dai2 = (a, b, mau) => { x.fillStyle = mau; x.beginPath(); P.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...mep(p, a))); for (let i = P.length; i--;) x.lineTo(...mep(P[i], b)); x.fill(); };
    dai2(0, 1, '#b98a00'); dai2(.03, .95, '#f6c514'); dai2(.03, .42, '#ffd72e'); dai2(.1, .24, '#ffe978'); dai2(.76, .95, '#dba905');
    const tai_ = l => { const q = dai_ - l; let i = 1; while (i < n && P[i].l < q) i++; const a = P[i - 1], b = P[i], k = kep((q - a.l) / (b.l - a.l || 1)), r = {}; for (const z in a) r[z] = a[z] + (b[z] - a[z]) * k; return r; }, m = dai_ / (T / DAI * 12), nac = hep ? 2 : 4;
    x.strokeStyle = x.fillStyle = '#1b1713'; x.textAlign = 'right'; x.font = `700 ${hep ? 20 : 11.5}px Hep, sans-serif`;
    for (let i = 1; i * m / nac < dai_ - 5; i++) { const p = tai_(i * m / nac), chan = i % nac == 0; x.lineWidth = chan ? 1.2 : .7; x.beginPath(); x.moveTo(...mep(p, .03)); x.lineTo(...mep(p, chan ? .95 : .3)); x.stroke();
      if (chan && p.b > ban * .9 && (!hep || i / nac % 2 == 0)) { const q = tai_(i * m / nac - (hep ? 11 : 6)); x.save(); x.translate(...mep(q, .86)); x.rotate(Math.atan2(-q.nx, q.ny)); x.fillText(i / nac, hep ? 8 : 3.5, 0); x.restore(); } }
    /* chót lưỡi trong ảnh, rồi móc thép kẹp lên cuống của nó */
    const e = P[n], goc = Math.atan2(-e.nx, e.ny), f = anh.width / 418, r = 74 * nho, co = r / 122; x.save(); x.translate(e.X, e.Y); x.rotate(goc * .5); x.drawImage(anh, 0, 0, 122 * f, anh.height, -r + 5 * nho, -65.5 * co, r, 100 * co); x.restore();
    x.save(); x.translate(e.X, e.Y); x.rotate(goc); const h = ban * nho / 2 + 2, k = x.createLinearGradient(-5, 0, 5, 0); k.addColorStop(0, '#737c81'); k.addColorStop(.4, '#f3f6f7'); k.addColorStop(1, '#8b959a'); x.fillStyle = k; x.beginPath(); x.roundRect(-4, -h, 8, h * 2, 1.5); x.fill(); x.fillStyle = '#4b5256'; for (const y of [-.45, .45]) { x.beginPath(); x.arc(.5, y * h, 1.1, 0, 7); x.fill(); } x.restore();
  }
  const ghi = () => { const k = tinhTien(); dai.value = so.dai; dai.setAttribute('aria-valuetext', met(so.dai)); $('#soDo').textContent = met(so.dai); $('#soLon').textContent = `${keLon(k.son.n)}, ${k.son.g.toLocaleString('vi-VN')}\u00a0đ`; };
  theoDoi(() => { ghi(); c.veLai(); }); dai.addEventListener('input', () => { phong = 0; doiSo({ dai: +dai.value }); if (so.dai >= 11.5) noi(loi, 'Tường nhà ai mà dài dữ.'); });
  el.querySelector('.cham').addEventListener('click', () => { const i = luot++ % 4; phong = tinh ? 0 : .22; doiSo({ dai: MAU_DO[i] }); noi(loi, CAU[i](MAU_DO[i])); });
}

/* 3. Hai vợ chồng giành tường. Bấm bên nào thì sơn bên đó lấn qua, lưng tắc kè là đường ranh. */
{
  const el = $('#gianh'), loi = $('#noiGianh'), nut = { chong: $('#pheChong'), vo: $('#pheVo') }, ranh = new LoXo(.5, 90, 11), HONG = MAU[2].rgb, XANH = MAU[1].rgb; let nghieng = 0, rung = 0, luot = 0;
  const chung = TUONG + `uniform vec3 trai, phai; uniform float ranh, q, cao; uniform vec2 kho;
float ben(vec2 v){ float x = v.x / kho.x, y = v.y / kho.y, j = floor(y * 9.); return smoothstep(-.0012, .0012, x - ranh - (h(vec2(j, 3.)) - .5) * .07 * step(.004, ranh) * step(ranh, .996) - (n(v * vec2(.012, .16)) - .5) * .028 - (n(v * vec2(.2, .5)) - .5) * .006); }`;
  const c = new Canh(el, {
    rong: 1160, cao: 408, cot: 140, hang: 50, da: 'da-gianh.png', mau: CHUNG + chung + `
uniform sampler2D a, b; uniform float nen; uniform vec3 con;
void main(){ vec2 v = vec2(gl_FragCoord.x / q, kho.y - gl_FragCoord.y / q); float k = ben(v); vec3 w = mix(trai, phai, k);
  if (nen > .5) { vec2 p = (v - con.xy - vec2(15., 22.) * con.z) / con.z / vec2(1160., 408.); float b1 = textureLod(a, clamp(p, 0., 1.), log2(float(textureSize(a, 0).x) / 1280.) + 4.4).a * smoothstep(-.03, .03, p.y) * smoothstep(1.03, .97, p.y); c = vec4(matTuong(w, v) * (1. - .34 * b1), 1); return; }
  vec4 g = texture(a, u, -.6); if (g.a < .004) { c = vec4(0); return; } vec3 t = g.rgb / g.a; vec4 d = texture(b, u); float dom = smoothstep(.05, .3, t.r - t.g); vec3 m = son(w, vayCua(a, u, t), d.b, dom * .6); c = vec4(mix(t, m, d.g * (1. - .55 * dom)) * g.a, g.a); }`,
    uon(X, y, r) { const x = X - 110, cao = em(238, 60, y) * em(150, 330, x); r[0] = X + cao * nghieng * 22; r[1] = y + cao * (Math.sin(c.t * 1.7) * -1.4 - rung * Math.abs(Math.sin(c.t * 24)) * 5) + em(260, 330, y) * em(190, 90, x) * Math.sin(c.t * 1.2) * 2; if (x < 190 && y > 262) r[0] += em(262, 380, y) * (Math.sin(c.t * 1.1) * 5 + nghieng * -14); },
    khung(c, dt) { if (tinh) ranh.dat(ranh.dich); else { ranh.di(dt); nghieng = toi(nghieng, kep(ranh.v * .9, -1, 1), dt, 9); rung *= Math.exp(-dt * 4); }
      const { roi } = c, chungU = (g, r) => gan(g, r, { trai: HONG, phai: XANH, ranh: ranh.x, q: c.q, kho: [c.W, c.H], con: c.dat });
      /* cùng một chương trình vẽ hai lượt: lượt đầu trải ra cả bức tường, lượt sau là con vật */
      c.ve((g, r) => {
        chungU(g, r); const vuong = new Float32Array(roi.q.length); for (let i = 0, k = 0; k < vuong.length; i += 2, k += 3) { vuong[k] = roi.goc[i] / 1160 * c.W; vuong[k + 1] = roi.goc[i + 1] / 408 * c.H; }
        gan(g, r, { nen: 1, dat: [0, 0, 1] }); g.bufferSubData(g.ARRAY_BUFFER, 0, vuong); g.drawElements(g.TRIANGLES, roi.so, g.UNSIGNED_SHORT, 0); gan(g, r, { nen: 0, dat: c.dat }); g.bufferSubData(g.ARRAY_BUFFER, 0, roi.q);
      });
    },
    dat(w, h) { const hep = w <= 760, s = hep ? w * 1.2 / 900 : w / 1160; return [hep ? -w * .2267 : 0, h - 408 * s - (hep ? 74 : w <= 1180 ? 84 : 0), s]; },
  });
  const LAN = { vo: ['Qua bên này rồi. Nhột.', 'Kéo nữa là tôi rách.'], chong: ['Ủa, hồng lấn qua kìa.', 'Từ từ, còn cái đầu.'] };
  const keo = phe => { const xong = ranh.dich < .02 || ranh.dich > .98; if (xong) { ranh.dich = .5; noi(loi, 'Rồi, cãi lại từ đầu.'); } else { const d = kep(ranh.dich + (phe == 'vo' ? -.2 : .2), 0, 1); ranh.dich = d < .12 ? -.06 : d > .88 ? 1.06 : d; noi(loi, ranh.dich < 0 ? 'Xanh hết. Anh đi lấy cọ đi.' : ranh.dich > 1 ? 'Hồng thiệt hả? Chị để yên vậy luôn?' : LAN[phe][luot++ % 2]); } rung = 1; el.dataset.ben = ranh.dich < 0 ? 'vo' : ranh.dich > 1 ? 'chong' : ''; c.veLai(); };
  nut.vo.addEventListener('click', () => keo('vo')); nut.chong.addEventListener('click', () => keo('chong'));
}

/* 4. Sơn mấy lớp. Đuôi nó quét ngang mặt tường, mỗi lần một lớp, lem hay mịn thấy liền. */
{
  const el = $('#lop'), loi = $('#noiLop'), buoc = [...document.querySelectorAll('#buoc li')], CAU = ['Lớp lót. Trắng bóc, khoan chê.', 'Lớp một. Còn lem, thấy chưa?', 'Lớp hai. Giờ mới gọi là sơn.', 'Khách đổi ý. Cạo ra làm lại.']; let lop = 0, quet = 1, mau = MAU[0].rgb, dua = 0;
  const c = new Canh(el, {
    rong: 900, cao: 395.4, cot: 120, hang: 56, nguoc: true, da: 'da-tuong.png', mau: CHUNG + `
uniform sampler2D a, b; uniform float lop, quet; uniform vec3 mau;
/* Sơn quét bằng cọ khô: vệt lông cọ chạy theo chiều quét, chỗ lồi của xi măng ăn sơn trước, chỗ lõm thì sót. */
vec2 an(vec2 p, float vay, float s, float du){ p.y += (n(vec2(p.x * .011, s)) - .5) * 9. + (n(vec2(p.x * .05, s + 4.)) - .5) * 1.6;
  float soi = n(vec2(p.x * .012 + s, p.y * 1.25)) * .4 + n(vec2(p.x * .034, p.y * .55 + s)) * .32 + n(vec2(p.x * .1 + s, p.y * 2.3)) * .28, kho = smoothstep(.34, .74, n(vec2(p.x * .0075 + s, p.y * .055)) * .68 + n(vec2(p.x * .021, p.y * .16 + s)) * .32);
  return vec2(smoothstep(-.045, .045, soi - .5 + (vay - 1.) * .55 + du - kho * .46), 1. + (soi - .5) * .2 + (n(p * vec2(.9, 2.6)) - .5) * .05); }
vec3 phu(float k, vec3 t, float vay, vec3 d, vec2 p){ if (k < .5) return t; float sang = mix(1.02, .8, d.b) * (.9 + .16 * smoothstep(.0, .5, dot(textureLod(a, u, 6.).rgb, S)));
  vec2 e = an(p, vay, 3., .46); vec3 lot = mix(t, vec3(.9, .89, .85) * sang * mix(1., vay, .24) * e.y, e.x); if (k < 1.5) return lot;
  e = an(p, vay, 11., .3); if (k < 2.5) return mix(lot, mau * sang * mix(1., vay, .24) * e.y, e.x); return mau * sang * mix(1., vay, .13) * mix(1., e.y, .35); }
void main(){ vec4 g = texture(a, u, -.6); if (g.a < .004) { c = vec4(0); return; } vec3 t = g.rgb / g.a; vec4 d = texture(b, u); vec2 p = u * vec2(900., 395.); float vay = vayCua(a, u, t), j = floor(p.y / 24.), k = smoothstep(0., .012, quet * 1.5 - u.x - h(vec2(j, lop)) * .28 - (n(p * vec2(.02, .5)) - .5) * .09);
  vec3 cu = phu(lop - 1., t, vay, d.rgb, p), m = mix(lop < .5 ? phu(3., t, vay, d.rgb, p) : cu, phu(lop, t, vay, d.rgb, p), k); float uot = lop > .5 ? k * (1. - smoothstep(.0, .5, quet * 1.5 - u.x)) * step(quet, .99) : 0.; c = vec4(mix(t, m * (1. - .1 * uot), d.g) * g.a, g.a); }`,
    uon(x, y, r) { const dat = em(172, 120, y); let a = x + dat * (Math.sin(c.t * 1.3) * 2.4 + dua * Math.sin(c.t * 9) * 7), b = y; const w = em(390, 60, x) * em(166, 150, y); if (w > 0 && y < 166) { const g = w * w * (Math.sin(c.t * .9) * .03 - dua * .34 * Math.abs(Math.sin(c.t * 4.6))), dx = a - 390, dy = b - 78; a = 390 + dx * Math.cos(g) - dy * Math.sin(g); b = 78 + dx * Math.sin(g) + dy * Math.cos(g); } r[0] = a; r[1] = b; },
    khung(c, dt) { quet = tinh ? 1 : Math.min(1, quet + dt / 1.3); dua = tinh ? 0 : toi(dua, quet < .96 && c.t > .5 ? 1 : 0, dt, 7); c.ve((g, r) => gan(g, r, { lop, quet, mau })); },
  });
  theoDoi(s => { mau = MAU[s.mau].rgb; c.veLai(); });
  const bam = () => { const i = lop; lop = (lop + 1) % 4; quet = 0; noi(loi, CAU[i]); buoc.forEach((b, j) => { b.classList.toggle('xong', j < lop); b.toggleAttribute('aria-current', j == lop - 1); }); c.veLai(); };
  el.querySelector('.cham').addEventListener('click', bam); $('#quetLop').addEventListener('click', bam);
}

/* 5. Sàn còn ướt. Đuổi thì nó đi, đi tới đâu in dấu chân tới đó. */
{
  const el = $('#san'), khungCon = $('#sanCon'), loi = $('#noiSan'), dau = document.createElement('canvas'), x = dau.getContext('2d'), CAU = ['Thì tôi đang đi ra nè.', 'Nhìn tôi chi, nhìn đường kìa.', 'Dấu đó của con nào chớ đâu phải tôi.'], CHO = innerWidth <= 760 ? [.1, -.24, -.55, -1.15] : [.42, .16, -.12, -1.15]; dau.className = 'dau-chan'; dau.setAttribute('aria-hidden', 'true'); el.prepend(dau);
  const CHAN = [[86, 287], [222, 405], [454, 410], [606, 318]]; let vt = CHO[0], luot = 0, buocDi = 0, nhanh = 0, vet = [], daIn = [0, 0, 0, 0], vao = false;
  const c = new Canh(khungCon, {
    rong: 900, cao: 469.7, cot: 100, hang: 56, le: .03, nha() { dau.width = dau.height = 0; },
    uon(X, Y, r) { let a = X, b = Y; const di = nhanh, th = buocDi; for (const [cx, x0, x1, y0, pha] of [[86, 60, 158, 226, 0], [222, 158, 300, 214, 3.1], [454, 400, 540, 214, .2], [606, 540, 640, 190, 3.3]]) { const w = em(x0 - 14, x0 + 14, X) * em(x1 + 14, x1 - 14, X) * em(y0, 400, Y); if (w > 0) { a += w * di * Math.sin(th + pha) * 46; b -= w * di * Math.max(0, Math.cos(th + pha)) * 26; } }
      const than = em(300, 150, Y); a += than * (di * Math.sin(th * 2) * 8 + Math.sin(c.t * 1.2) * 1.6); b += than * di * Math.cos(th * 2) * 3; const du = em(560, 880, X) * em(260, 200, Y); b += du * du * (Math.sin(c.t * 1.4) * 7 + di * Math.sin(th) * 16); r[0] = a; r[1] = b; },
    khung(c, dt) {
      const dich = CHO[luot % 4], w = el.clientWidth, conLai = dich - vt; if (tinh) { if (vt != dich) { const cu = vt; vt = dich; if (dich < cu) for (let k = cu; k > dich; k -= .055) in4(k, w); else vet = []; } }
      else { const xa = Math.abs(conLai) > .002, giatCuc = .35 + .65 * Math.max(0, Math.sin(buocDi)); nhanh = toi(nhanh, xa ? 1 : 0, dt, 6); if (xa) { const d = -Math.min(Math.abs(conLai), dt * (vao ? .42 : .2) * giatCuc * (dich < -1 ? 3 : 1)); vt += d; buocDi += dt * (vao ? 11 : 8.5); in4(vt, w); } else vao = false; }
      khungCon.style.transform = `translate3d(${vt * w}px,0,0)`; for (const v of vet) v.t += dt; veDau(w); c.ve();
    },
  });
  const rong = () => khungCon.offsetWidth;
  function in4(k, w) { CHAN.forEach(([cx, cy], i) => { const X = k * w + cx / 900 * rong(); if (vet.length > 260) vet.shift(); const b = rong() * .135; if (!daIn[i] || Math.abs(X - daIn[i]) > b) { daIn[i] = X; vet.push({ x: X / w, y: cy / 470, i, t: 0, g: (Math.random() - .5) * .3 }); } }); }
  function veDau(w) {
    const h = el.clientHeight, q = Math.min(devicePixelRatio || 1, 2), W = Math.round(w * q), H = Math.round(h * q), R = rong(), top = khungCon.offsetTop; if (dau.width != W || dau.height != H) { dau.width = W; dau.height = H; } x.setTransform(q, 0, 0, q, 0, 0); x.clearRect(0, 0, w, h);
    const s = R / 900; for (const v of vet) { const X = v.x * w, Y = top + v.y * R * .522 + 6 * s; x.save(); x.translate(X, Y); x.scale(1, .52); x.rotate(v.g - 1.57); x.scale(1.45, 1.45); const ngon = (g, d) => { x.save(); x.rotate(g); x.beginPath(); x.ellipse(0, -d * .55, 6.5 * s, d * .62, 0, 0, 7); x.fill(); x.restore(); }; x.fillStyle = '#fff3'; x.translate(-2.4 * s, 3 * s); ngon(-.55, 30 * s); ngon(.5, 33 * s); x.translate(2.4 * s, -3 * s); x.fillStyle = '#3c0e07b8'; ngon(-.55, 28 * s); ngon(.5, 31 * s); x.restore(); }
    /* bóng dưới bụng và dưới từng bàn chân */
    const X0 = vt * w; x.save(); for (const [a, b, m, n, d] of [[340, 372, 330, 46, .3], [86, 292, 46, 12, .4], [222, 412, 50, 13, .45], [454, 416, 54, 13, .45], [606, 324, 46, 12, .4]]) { x.save(); x.translate(X0 + a * s, top + b * s); x.scale(1, n / m); const g = x.createRadialGradient(0, 0, 0, 0, 0, m * s); g.addColorStop(0, `rgba(40,8,3,${d})`); g.addColorStop(1, 'rgba(40,8,3,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, m * s, 0, 7); x.fill(); x.restore(); } x.restore();
  }
  khungCon.style.transform = `translate3d(${vt * 100}vw,0,0)`;
  const duoi = () => { if (luot % 4 == 3) { luot++; vet = []; daIn = [0, 0, 0, 0]; if (!tinh) { vt = 1.02; vao = true; } else vt = CHO[0]; noi(loi, 'Quên cái nón. Lấy xong tôi đi liền.'); } else { noi(loi, CAU[luot % 4]); luot++; } c.veLai(); };
  khungCon.querySelector('.cham').addEventListener('click', duoi); $('#duoiSan').addEventListener('click', duoi);
}

/* 6. Trả giá. Khách bớt một lần thì máu nóng dâng lên một khúc, giá thì đứng yên. */
{
  const el = $('#gia'), loi = $('#noiGia'), tag = $('#tag'), tra = $('#khachTra'), CAU = ['Ba trăm rưỡi? Chị nói lại coi.', 'Ba trăm? Nóng à nha.', 'Hai trăm? Thôi, tôi đỏ rồi đó.', 'Rồi, ba trăm chín. Tôi hạ hỏa.'], TRA = ['350.000 đ', '300.000 đ', '200.000 đ', '']; let muc = 0, nong = 0, phinh = 0, rung = 0;
  const c = new Canh(el, {
    rong: 900, cao: 576, cot: 90, hang: 58, da: 'da-gia.png', mau: CHUNG + `
uniform sampler2D a, b; uniform float nong, gio;
void main(){ vec3 t = texture(a, u, -.6).rgb; vec4 d = texture(b, u); vec2 p = u * vec2(900., 576.); float dong = smoothstep(-20., 20., nong * 330. - (430. - p.y) + (n(p * .06) - .5) * 60. + (n(p * .3) - .5) * 16.);
  vec3 xanh = vec3(t.g * .62 + t.r * .16, t.r * .72 + t.g * .3, t.b * .8 + t.r * .24); vec3 nguoi = mix(t, xanh, d.g); vec3 bung = mix(t, vec3(dot(t, S)) * vec3(1.75, .42, .3), (1. - d.g) * .55 * smoothstep(.85, 1.1, nong)); c = vec4(mix(t, mix(nguoi, bung, dong), d.b), 1); }`,
    uon(x, y, r) { const d = Math.hypot(x - 528, (y - 130) * 1.1), k = em(120, 10, d) * em(70, 130, y), cao = em(330, 120, y) * em(330, 250, Math.abs(x - 540)); r[0] = x + (x - 528) * k * phinh * .5 + cao * rung * Math.sin(c.t * 38) * 3; r[1] = y + (y - 110) * k * phinh * .42 + cao * (Math.sin(c.t * 1.6) * 1.5 - rung * 3); const la = em(300, 480, y); r[0] += la * Math.sin(c.t * 1.1 + y * .02) * (1.5 + rung * 9) * em(0, 60, x) * em(900, 840, x); r[1] += la * rung * Math.sin(c.t * 30 + x * .03) * 2 * em(576, 530, y); },
    khung(c, dt) { nong = toi(nong, muc / 3 * 1.2, dt, muc ? 3 : 1.4); if (!tinh) { phinh = toi(phinh, muc ? .12 + muc * .07 + Math.sin(c.t * 7) * .02 * muc : Math.sin(c.t * 1.6) * .012, dt, 8); rung *= Math.exp(-dt * 3.2); } c.ve((g, r) => gan(g, r, { nong, gio: c.t })); },
  });
  const bam = () => { const i = muc; muc = (muc + 1) % 4; rung = tinh ? 0 : .35 + muc * .22; noi(loi, CAU[i]); noi(tra, TRA[i]); tag.classList.toggle('co', !!TRA[i]); if (!tinh) tag.animate([0, 9, -7, 4, -2, 0].map(a => ({ transform: `rotate(${a * (.6 + muc * .3)}deg)` })), { duration: 900, easing: 'ease-out' }); c.veLai(); };
  el.querySelector('.cham').addEventListener('click', bam); tag.addEventListener('click', bam);
}

/* 7. Đóng cửa. Nó mơ thấy khách: cả bảng màu chạy từ chót đuôi ra tới mũi, đuôi siết lại rồi nhả. */
{
  const el = $('#dem'), loi = $('#noiDem'), CAU = ['Vàng. Không, xanh. Không, vàng.', 'Ai kêu đổi nữa đó?', 'Mơ thấy khách. Ghê quá.', 'Để yên cho tôi cuộn.'], XOAN = [615, 432]; let mo = 9, luot = 0, xoan = 0, v = 0, khoa = 0; const bang = new Float32Array(MAU.flatMap(m => m.rgb));
  const c = new Canh(el, {
    rong: 900, cao: 600, cot: 100, hang: 66, da: 'da-dem.png', mau: CHUNG + `
uniform sampler2D a, b; uniform vec3 bang[8]; uniform float mo, khoa;
void main(){ vec3 t = texture(a, u, -.6).rgb; vec4 d = texture(b, u); vec2 p = u * vec2(900., 600.); float xa = length(p - vec2(${XOAN})) + (n(p * .035) - .5) * 46., k = (mo * 430. - xa) / 74.; vec3 m = t * .86;
  if (k > 0. && k < 8.) { int i = int(mod(floor(k) + khoa, 8.)); float f = fract(k), mep = smoothstep(0., .16, f), dau = k < 1. ? smoothstep(0., .3, f) : 1., cuoi = 1. - smoothstep(6.6, 8., k); vec3 x1 = son(bang[i], vayCua(a, u, t), d.b, 0.), x0 = son(bang[(i + 7) % 8], vayCua(a, u, t), d.b, 0.); m = mix(m, mix(x0, x1, k < 1. ? 1. : mep) * .92, d.g * dau * cuoi); }
  c = vec4(m, 1); }`,
    dat(w, h) { const hep = w <= 760, cao = h > w * .8, s = hep ? w * 1.55 / 900 : cao ? w / 900 : Math.max(w / 900, h / 600); return hep ? [-w * .39, h - 600 * s, s] : cao ? [0, h - 600 * s, s] : [w - 900 * s, (h - 600 * s) * .45, s]; },
    uon(x, y, r) { const kx = x - XOAN[0], ky = y - XOAN[1], kr = Math.hypot(kx, ky), w = 1 - em(16, 96, kr); let a = x, b = y; if (w > 0) { const g = xoan * w * w, k = 1 - Math.abs(xoan) * .05 * w; a = XOAN[0] + (kx * Math.cos(g) - ky * Math.sin(g)) * k; b = XOAN[1] + (kx * Math.sin(g) + ky * Math.cos(g)) * k; }
      const bx = x - 590, by = y - 250, than = em(1, .25, Math.hypot(bx / 200, by / 170)), tho = (Math.sin(c.t * 1.3) * .5 + .5) * (tinh ? 0 : .022); r[0] = a + bx * than * tho; r[1] = b + by * than * tho; },
    khung(c, dt) { mo = tinh ? (mo < 9 ? 1.45 : 9) : mo + dt; if (!tinh) { v += (-xoan * 34 - v * 3.4) * dt; xoan += v * dt; } c.ve((g, r) => { g.uniform3fv(r.u('bang'), bang); gan(g, r, { mo, khoa }); }); },
  });
  el.querySelector('.cham').addEventListener('click', () => { mo = tinh ? 1.45 : 0; khoa = luot * 3 % 8; v += 13; noi(loi, CAU[luot++ % 4]); c.veLai(); });
}
