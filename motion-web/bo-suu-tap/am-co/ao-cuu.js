/* Áo của con cừu: năm miếng khăn khách chê, đắp lên mình nó thành cái áo. Đủ năm miếng rồi thì đợi một năm. */
import { MAU, so, theoDoi } from './tiem.js';
import { em } from './len.js';
import { Canh, $, tinh, dan } from './canh.js';
import { Cuu } from './cuu.js';
const cuu = new Cuu(), CHE = { do: 'Đỏ quá, chị sợ bò rượt.', nghe: 'Vàng này chị mặc vô đen thêm.', reu: 'Xanh này giống màu bảo vệ.', hong: 'Ông xã không chịu quàng.', kem: 'Trắng quá, sợ dơ.' }, DUOC = ['Ấm được khúc cổ.', 'Thêm miếng nữa đi.', 'Kín bụng rồi.', 'Còn hở sau lưng nè.', 'Vừa in. Khỏi thối lại.'];
let X, Y, v, manh = [null, null, null, null, null], nam = 0, namDich = 0, lanh = 1, bay = [];
const so5 = () => manh.filter(Boolean).length;
function ghi() { const n = so5(); $('#demManh').textContent = n < 5 ? `Áo mới được ${n} trên 5 miếng` : namDich ? 'Lông mọc đủ một lứa mới' : 'Đủ áo rồi'; $('#vun').hidden = n > 4; $('#motNam').hidden = n < 5; $('#motNam').classList.toggle('nhe', !!namDich); $('#motNam').textContent = namDich ? 'Coi lại từ đầu' : 'Một năm sau'; $('#diDat').hidden = !namDich; $('#vun').querySelectorAll('button').forEach(b => { b.disabled = manh.includes(b.value); }); if (tinh) canh?.veLai(); }
function dap(m, tu) { const i = manh.indexOf(null); if (i < 0 || manh.includes(m)) return; manh[i] = m; $('#aiNoi').textContent = 'Khách chê'; $('#cheGi').textContent = CHE[m]; canh.noi(DUOC[so5() - 1]); if (!tinh) bay.push({ m, i, f: 0, tu }); ghi(); }
const canh = new Canh('#ao', {
  dat(s) { const { W, H, nho } = s; if (nho) { v = Math.min(W / 420, (s.duoi - s.tren - 66) / 322); X = W * .5 + 35 * v; Y = s.duoi - 166 * v; } else { v = Math.min(W / 1440, H / 860) * 1.55; X = W * .65; Y = H * .5; } },
  buoc(s, dt) { nam = tinh ? namDich : dan(nam, namDich, namDich ? 1.1 : 6, dt); lanh = dan(lanh, 1 - so5() / 5, 3, dt); for (const b of bay) b.f = Math.min(1, b.f + dt * 2.4); bay = bay.filter(b => b.f < 1); },
  ve(s) {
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
