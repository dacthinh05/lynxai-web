/* Áo của con cừu: năm miếng khăn khách chê, đắp lên mình nó thành cái áo. Đủ năm miếng rồi thì đợi một năm. */
import { MAU, so, theoDoi } from './tiem.js';
import { em, kep, PI } from './len.js';
import { Canh, $, tinh, dan } from './canh.js';
import { Cuu } from './cuu.js';
import { ConCuu, KhoiTho, coKhoi } from './dan-cuu.js';
import { tamGo, dan_, bongSan } from './do-vat.js';
const cuu = new Cuu(), CHE = { do: 'Đỏ quá, chị sợ bò rượt.', nghe: 'Vàng này chị mặc vô đen thêm.', reu: 'Xanh này giống màu bảo vệ.', hong: 'Ông xã không chịu quàng.', kem: 'Trắng quá, sợ dơ.' }, DUOC = ['Ấm được khúc cổ.', 'Thêm miếng nữa đi.', 'Kín bụng rồi.', 'Còn hở sau lưng nè.', 'Vừa in. Khỏi thối lại.'];
const con = new ConCuu({ vt: .55, hay: ['khach', 'len', 'nhai', 'tro', 'len'], khung: [5, 4.5, -.18, 0] }), hoi = new KhoiTho(), KE = .34;
let ban = null, hop = null, san = 0, ngam = 0, X, Y, v, manh = [null, null, null, null, null], nam = 0, namDich = 0, lanh = 1, bay = [];
const so5 = () => manh.filter(Boolean).length;
function ghi() { const n = so5(); $('#demManh').textContent = n < 5 ? `Áo mới được ${n} trên 5 miếng` : namDich ? 'Lông mọc đủ một lứa mới' : 'Đủ áo rồi'; $('#vun').hidden = n > 4; $('#motNam').hidden = n < 5; $('#motNam').classList.toggle('nhe', !!namDich); $('#motNam').textContent = namDich ? 'Coi lại từ đầu' : 'Một năm sau'; $('#diDat').hidden = !namDich; $('#vun').querySelectorAll('button').forEach(b => { b.disabled = manh.includes(b.value); }); if (tinh) canh?.veLai(); }
function dap(m, tu) { const i = manh.indexOf(null); if (i < 0 || manh.includes(m)) return; manh[i] = m; $('#aiNoi').textContent = 'Khách chê'; $('#cheGi').textContent = CHE[m]; canh.noi(DUOC[so5() - 1]); if (!tinh) bay.push({ m, i, f: 0, tu }); ngam = 2.6; ghi(); }
const canh = new Canh('#ao', {
  dat(s) { const { W, H, nho } = s; if (nho) { v = Math.min(W / 420, (s.duoi - s.tren - 66) / 322); X = W * .5 + 35 * v; Y = s.duoi - 166 * v; } else { v = Math.min(W / 1440, H / 860) * 1.55; X = W * .65; Y = H * .5; }
    if (!coKhoi()) return; const u = nho ? Math.min(W / 400, (s.duoi - s.tren - 70) / 300) : Math.min(W / 1440, H / 860) * 1.66; v = u; san = nho ? s.duoi - 30 * u : H * .885; X = nho ? W * .5 : W * .655; con.dat(X, san - 152 * u, u); con.san(tinh); Y = con.ra([0, 0, 0])[1]; const y0 = san - 58 * u;
    ban = []; for (let y1 = y0, i = 0; y1 < H; i++) { const h = (15 + i * 7) * u; ban.push([y1, tamGo(s.D, W, h, { mau: 'sam', giong: 40 + i * 3 }), h]); y1 += h; }
    /* cái bục cho hai chân trước, mặt trên thấy được một chút */
    const a = con.ra([-1.16, -1.55 + KE, .42]), b = con.ra([-.34, -1.55 + KE, .42]), e = con.ra([-.34, -1.55 + KE, -.42]), g = con.ra([-1.16, -1.55 + KE, -.42]), d = con.ra([-1.16, -1.55, .42]), f = con.ra([-.34, -1.55, .42]), q = con.ra([-1.16, -1.55, -.42]), w = Math.hypot(b[0] - a[0], b[1] - a[1]); hop = { a, b, e, g, d, f, q, go: tamGo(s.D, Math.max(w, 60 * u) * 1.2, 60 * u, { giong: 77 }) };
  },
  nha() { ban?.forEach(q => { q[1].width = 0; }); if (hop) hop.go.width = 0; ban = hop = null; },
  buoc(s, dt) { nam = tinh ? namDich : dan(nam, namDich, namDich ? 1.1 : 6, dt); lanh = dan(lanh, 1 - so5() / 5, 3, dt); for (const b of bay) b.f = Math.min(1, b.f + dt * 2.4); bay = bay.filter(b => b.f < 1);
    if (!coKhoi()) return; ngam = Math.max(0, ngam - dt); const n = so5(), w = s.t, YV = PI / 2 - con.d.vt;
    /* đắp xong miếng nào thì ngoái lại ngắm miếng đó; một năm sau thì nóng, thở dốc */
    con.buoc(s, dt, { trui: nam > .1 ? 0 : 1, lanh: lanh * (1 - nam), tinh, san: KE, bo: { ny: .05 },
      rieng: nam > .5 ? { huong: [YV - .2 + Math.sin(w * .6) * .25, .10, .08], mi: .22, hip: .5, mieng: [-.05, .07 + .03 * Math.sin(w * 11)], tai: .25 } : ngam > .3 ? { huong: [YV + 1.02, kep(.20 - Math.sin(w * 2) * .06), -.16], ngo: [.4, -.2, 1.2], mi: .62, mieng: [.2 + .06 * n, 0], tai: -.05 } : null }); if (!tinh) hoi.buoc(dt, con, lanh * (1 - nam) * 1.4);
  },
  ve(s) { if (coKhoi()) this.veKhoi(s); else this.vePhang(s); },
  veKhoi(s) {
    const { c, but, W, H, nho, D } = s, u = con.u, cho = [28, 24.5, 20.5, 16.5, 12.5]; for (const [y, a, h] of ban) { dan_(c, a, D, 0, y); c.fillStyle = 'rgba(255,226,186,.30)'; c.fillRect(0, y, W, 1.6 * u); c.fillStyle = 'rgba(34,14,20,.62)'; c.fillRect(0, y + h - 2.2 * u, W, 2.6 * u); } let g = c.createLinearGradient(0, ban[0][0], 0, H); g.addColorStop(0, 'rgba(206,210,240,.40)'); g.addColorStop(.4, 'rgba(206,210,240,.06)'); g.addColorStop(1, 'rgba(40,18,40,.30)'); c.fillStyle = g; c.fillRect(0, ban[0][0], W, H);
    con.bong(c, { mau: '32,12,28', a: .66, rx: 175, ry: 30, x: 34 }); const { a, b, e, f, d, q } = hop; bongSan(c, (d[0] + f[0]) / 2 + 26 * u, (d[1] + f[1]) / 2, 82 * u, 15 * u, .7, '32,12,28');
    const mat = (p, sang) => { c.save(); c.beginPath(); for (const z of p) c.lineTo(z[0], z[1]); c.closePath(); c.clip(); const [o, x, , y] = p, w = hop.go.width / D, h = hop.go.height / D; c.transform((x[0] - o[0]) / w, (x[1] - o[1]) / w, (y[0] - o[0]) / h, (y[1] - o[1]) / h, o[0], o[1]); c.drawImage(hop.go, 0, 0, w, h); c.fillStyle = sang > 0 ? `rgba(255,240,214,${sang})` : `rgba(40,14,24,${-sang})`; c.fillRect(0, 0, w, h); c.restore(); };
    mat([hop.g, a, d, q], -.12); mat([a, b, f, d], .02); mat([hop.g, e, b, a], .26); c.strokeStyle = 'rgba(255,240,214,.6)'; c.lineWidth = 1.5 * u; c.lineJoin = 'round'; c.beginPath(); for (const z of [hop.g, a, b]) c.lineTo(z[0], z[1]); c.stroke();
    for (const m of con.d.moc.slice(0, 2)) { const p = con.ra([m.x - .03, -1.55 + KE, m.z]); bongSan(c, p[0] + 5 * u, p[1] + 1, 22 * u, 7 * u, .6, '32,12,28'); }
    const co = manh.map((m, i) => bay.some(b => b.i == i) ? null : m), n = co.filter(Boolean).length; con.ve(s, { mau: so.mau, tru: nam > .02 ? 0 : 1.03, phong: nam, ao: n ? co : null }); hoi.ve(c, con, .5);
    for (const b of bay) { const f = em(b.f), r = s.cv.getBoundingClientRect(), a = [b.tu[0] - r.left, b.tu[1] - r.top], d = con.da(cho[b.i], .5, .1), z = .5 + .5 * f; c.save(); c.translate(a[0] + (d[0] - a[0]) * f, a[1] + (d[1] - a[1]) * f - Math.sin(f * PI) * 120 * u); c.rotate((1 - f) * .5); c.scale(1 - f * .25, 1); but.khan({ P: p => [Math.sin(p * PI) * -8 * u * f, (p - .5) * 116 * u * z], L: 116 * u * z, R: Math.round(18 * u), mau: b.m, soi: 'vua', u: u * .7, tua: [0, 0], bong: [4, 6] }); c.restore(); }
    const p = con.dinhDau(); s.datNoi(p[0] - (nho ? 30 : 60) * u, p[1] - 12 * u);
  },
  vePhang(s) {
    const { c, but, t, W, H, nho } = s, chan = Y + 150 * v;
    /* sàn gỗ săn mây */
    const y0 = chan - 26 * v; let g = c.createLinearGradient(0, y0, 0, H); g.addColorStop(0, '#b98558'); g.addColorStop(.35, '#94613a'); g.addColorStop(1, '#5d3820'); c.fillStyle = g; c.fillRect(0, y0, W, H - y0); for (let i = 0, Y1 = y0; Y1 < H; i++) { const b = (13 + i * 5.4) * v; c.fillStyle = `rgba(255,226,186,${.2 - (i % 3) * .05})`; c.fillRect(0, Y1, W, 2 * v); c.fillStyle = 'rgba(40,18,8,.55)'; c.fillRect(0, Y1 + b - 2.4 * v, W, 2.4 * v); for (let j = 0; j < 5; j++) { c.strokeStyle = 'rgba(52,24,8,.16)'; c.lineWidth = 1; c.beginPath(); const q = Y1 + b * (j + .7) / 5.6; c.moveTo(0, q); for (let x = 0; x <= W + 70; x += 70) c.lineTo(x, q + Math.sin(x * .004 + i * 2 + j) * b * .05); c.stroke(); } Y1 += b; }
    const co = manh.map((m, i) => bay.some(b => b.i == i) ? null : m), n = co.filter(Boolean).length;
    cuu.ve(but, { x: X, y: Y, u: v, t, dt: s.dt || 0, tinh, tru: nam > .02 ? 0 : 1.03, phong: nam, lanh, mau: so.mau, mo: s.mo, ao: n ? co : null, mieng: nam > .6 ? 'o' : n > 3 ? 'cuoi' : null, mi: nam > .6 ? .3 : n > 3 ? .5 : undefined, nong: em((nam - .5) * 2), bong: .75 });
    for (const b of bay) { const f = em(b.f), r = s.cv.getBoundingClientRect(), a = [b.tu[0] - r.left, b.tu[1] - r.top], d = [X + (-119 + b.i * 34.4) * v, Y], q = (1 - f) * .5; c.save(); c.translate(a[0] + (d[0] - a[0]) * f, a[1] + (d[1] - a[1]) * f - Math.sin(f * 3.14) * 120 * v); c.rotate(q); but.khan({ P: p => [0, (p - .5) * 120 * v * (.5 + .5 * f)], L: 120 * v * (.5 + .5 * f), R: Math.round(18 * v), mau: b.m, soi: 'vua', u: v * .7, tua: [0, 0], bong: null }); c.restore(); }
    s.datNoi(X - 100 * v, Y - 158 * v);
  },
});
$('#vun').innerHTML = Object.keys(CHE).map(m => `<button type="button" value="${m}" style="--m:rgb(${MAU[m][1]})"><canvas width="168" height="112"></canvas><b>${MAU[m][0]}</b></button>`).join('');
export const veVun = But => $('#vun').querySelectorAll('button').forEach(b => { const g = b.querySelector('canvas').getContext('2d'), k = new But(g, 1); k.khan({ P: f => [8 + 152 * f, 56 + Math.sin(f * 5) * 4], L: 152, R: 42, mau: b.value, soi: 'vua', u: 1.25, tua: [0, 0], bong: null }); k.vut(); });
/* bấm là đắp, mà kéo lên mình nó cũng được */
let nam2 = null; $('#vun').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b && !b.disabled && e.pointerType != 'touch') nam2 = { b, x: e.clientX, y: e.clientY }; });
addEventListener('pointermove', e => { if (nam2) nam2.b.style.transform = `translate(${e.clientX - nam2.x}px,${e.clientY - nam2.y}px)`; }); addEventListener('pointerup', e => { if (!nam2) return; const { b, x, y } = nam2; nam2 = null; b.style.transform = ''; if (Math.hypot(e.clientX - x, e.clientY - y) > 12) dap(b.value, [e.clientX, e.clientY]); });
$('#vun').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const r = b.getBoundingClientRect(); dap(b.value, [r.left + r.width / 2, r.top + r.height / 2]); if (!e.detail) ($('#vun button:not(:disabled)') || $('#motNam')).focus(); });
$('#motNam').onclick = () => { $('#aiNoi').textContent = 'Chủ tiệm'; if (namDich) { namDich = nam = 0; manh = [null, null, null, null, null]; $('#cheGi').textContent = 'Mấy cái này khách chê, bỏ thì uổng.'; canh.noi('Lạnh. Cho xin miếng.'); } else { namDich = 1; $('#cheGi').textContent = 'Năm nào nó cũng mọc lại một lứa. Tới mùa là phải hớt.'; canh.noi('Nóng quá. Ai mua khăn không?'); } ghi(); };
canh.noi('Lạnh. Cho xin miếng.'); ghi(); theoDoi(() => { if (tinh) canh.veLai(); });
