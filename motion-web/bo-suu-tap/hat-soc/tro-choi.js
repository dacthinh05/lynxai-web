/* Trò riêng của bốn cảnh. Mỗi hàm nhận khung ảnh, dựng đồ chơi, trả về hàm bấm(k) với k là câu thứ mấy.
   Tọa độ theo khung ảnh 1280x853. Bấm trả về số mili giây con sóc còn khuất mặt, lời đợi nó ló ra mới hiện.
   tinh: khách bật giảm chuyển động, đồ vật hiện thẳng ở chỗ cuối, không bay, không lóe đèn. */
import { LoXo, kep } from './con-roi.js?v=dich-ngam-1';
const R = 1280, C = 853, the = (lop, cha, ten = 'div') => { const x = document.createElement(ten); x.className = lop; x.setAttribute('aria-hidden', 'true'); cha.append(x); return x; }, o = (x, r, y, c) => { x.style.left = r / R * 100 + '%'; x.style.top = y / C * 100 + '%'; if (c) x.style.width = c / R * 100 + '%'; };

/* Gắn camera: đèn lóe, máy nhả ra một tấm hình làm bằng chứng. Lần thứ tư thì hết giấy, mấy tấm cũ tuột xuống. */
export function mayAnh(e, tinh) {
  const CHO = [[905, 590, -8], [1003, 520, 6], [935, 622, -3]], lop = the('chop', e), hinh = CHO.map((_, i) => { const x = the('hinh-in', e); x.style.setProperty('--o', i * 50 + '%'); x.hidden = true; return x; }); let loe = -1e4; new Image().src = 'hinh-in.webp';
  return k => {
    if (k > 2) { hinh.forEach((x, i) => { if (tinh) { x.hidden = true; return; } if (!x.hidden) x.animate([{}, { transform: `translate(-50%, ${120 + i * 20}%) rotate(${i % 2 ? 24 : -22}deg)`, opacity: 1 }], { duration: 420, delay: i * 50, easing: 'cubic-bezier(.5, 0, .9, .5)', fill: 'forwards' }).onfinish = a => { x.hidden = true; a.target.cancel(); }; }); return; }
    const x = hinh[k], [r, y, g] = CHO[k]; x.getAnimations().forEach(a => a.cancel()); x.hidden = false; e.append(x); o(x, r, y); x.style.setProperty('--g', g + 'deg'); if (tinh) return;
    const luc = performance.now(); if (luc - loe > 420) { loe = luc; lop.animate([{ opacity: .85 }, { opacity: .5, offset: .3 }, { opacity: 0 }], { duration: 230, easing: 'ease-out' }); }
    const s = e.clientWidth / R, dx = (560 - r) * s, dy = (470 - y) * s, n = 14; x.animate(Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return { transform: `translate(-50%, -50%) translate(${dx * (1 - u)}px, ${dy * (1 - u) - 250 * s * 4 * u * (1 - u)}px) rotate(${g + (1 - u) * -150}deg) scale(${.16 + .84 * Math.min(1, u * 1.35)})` }; }), { duration: 460, easing: 'cubic-bezier(.3, .5, .7, 1)' }).onfinish = () => x.animate([0, 7, -4, 2, 0].map(a => ({ transform: `translate(-50%, -50%) rotate(${g + a}deg)` })), { duration: 420, easing: 'ease-out' });
  };
}

/* Hỏi thẳng: tấm phim chụp răng sập xuống trước mặt, trong má toàn hạt. Bấm nữa thì thấy thêm hạt, lần thứ tư phim kéo lên. */
export function soiRang(e, tinh) {
  const X = 574, Y = 268, W = 420, H = 344, HAT = [['hanhnhan', 696, 474, 104, 24], ['ocho', 876, 460, 104, -10], ['dieu', 716, 432, 78, -30], ['hanhnhan', 850, 520, 92, 74], ['dauphong', 738, 522, 96, 12], ['decuoi', 890, 412, 74, 40], ['huongduong', 668, 510, 78, 62], ['dieu', 822, 470, 74, 120], ['decuoi', 744, 474, 70, -16], ['huongduong', 822, 546, 74, -20], ['hanhnhan', 912, 508, 82, 100]];
  const p = the('phim', e); o(p, X, Y, W); p.style.aspectRatio = `${W} / ${H}`; p.innerHTML = `<div><img src="hoi-thang.webp" alt="" loading="lazy" style="width:${R / W * 100}%;left:${-X / W * 100}%;top:${-Y / H * 100}%">${HAT.map(([t, x, y, c, g]) => `<img class="h" src="${t}-le.webp" alt="" loading="lazy" style="left:${(x - X) / W * 100}%;top:${(y - Y) / H * 100}%;width:${c / W * 100}%;--g:${g}deg">`).join('')}<b>P</b></div>`; p.hidden = true;
  const hat = [...p.querySelectorAll('.h')], len = () => -(Y + H + 30) * e.clientWidth / R;
  return k => {
    const moi = p.hidden, n = [4, 7, 11][k]; p.getAnimations().forEach(a => a.cancel());
    if (k > 2) { if (tinh) p.hidden = true; else p.animate([{ transform: 'none' }, { transform: 'translateY(3%)', offset: .25 }, { transform: `translateY(${len()}px)` }], { duration: 380, easing: 'ease-in', fill: 'forwards' }).onfinish = a => { p.hidden = true; a.target.cancel(); }; return; }
    p.hidden = false; hat.forEach((x, i) => { const cu = x.classList.contains('co-hat') && !moi; x.classList.toggle('co-hat', i < n); if (!tinh && !cu && i < n) x.animate([{ opacity: 0, transform: 'translate(-50%, -50%) rotate(var(--g)) scale(.3)' }, { opacity: 1, transform: 'translate(-50%, -50%) rotate(var(--g)) scale(1.2)', offset: .6 }, {}], { duration: 260, delay: (moi ? 210 : 0) + i % 4 * 45, fill: 'backwards', easing: 'ease-out' }); }); if (tinh) return;
    if (moi) p.animate([{ transform: `translateY(${len()}px)` }, { transform: 'translateY(4%) rotate(-1.6deg)', offset: .55 }, { transform: 'translateY(-1.6%) rotate(1deg)', offset: .78 }, { transform: 'none' }], { duration: 400, easing: 'ease-out' }); else p.animate([0, -2.4, 1.6, -.8, 0].map(a => ({ transform: `rotate(${a}deg)` })), { duration: 320, easing: 'ease-out' });
  };
}

/* Mua về cất sao: nó hụp xuống chôn hạt, trồi lên chỗ khác, có khi quay mặt bên kia. */
export function chonHat(e, tinh) {
  const nut = e.querySelector('.cham'), T0 = parseFloat(nut.style.left), R0 = parseFloat(nut.style.width), CHO = [[.85, 0, 1], [.1, 0, -1], [.9, .3, -1], [0, 0, 1]]; let x = 0, y = new LoXo(0, 420, 25), hen = null, cu = 0, chay = false;
  const dat = () => { e.style.setProperty('--dx', x + 'px'); e.style.setProperty('--dy', Math.max(-.045, y.x) * e.clientHeight + 'px'); };
  const doi = ([a, , lat]) => { const s = e.clientWidth / R, b = e.querySelector('.bong'), r = e.getBoundingClientRect(), het = (lat > 0 ? 985 : 1050) * s, trong = Math.max(0, document.documentElement.clientWidth - r.left - het); x = Math.min(130 * s, trong * .5) * a; e.style.setProperty('--lat', lat); nut.style.left = (lat > 0 ? T0 : 100 - T0 - R0) + '%'; b.classList.toggle('t', lat < 0); b.style.setProperty('--x', (lat > 0 ? 690 : R - 690) / 12.8 + '%'); };
  const khung = g => { const dt = Math.min(.034, (g - cu) / 1000 || .016); cu = g; if (hen) { y.x += dt * (3 + y.x * 9); if (y.x >= 1.06) { doi(hen); y.dat(1.06); y.dich = hen[1]; hen = null; } } else y.di(dt); dat(); if (hen || Math.abs(y.v) > .004 || Math.abs(y.x - y.dich) > .001) requestAnimationFrame(khung); else { y.dat(y.dich); dat(); chay = false; } };
  return k => { if (tinh) { doi(CHO[k]); y.dat(CHO[k][1]); dat(); return 0; } hen = CHO[k]; if (!chay) { chay = true; cu = performance.now(); requestAnimationFrame(khung); } return 420; };
}

/* Tám giờ: đèn tắt cái phụt, đèn pin của chủ tiệm rọi trúng nó, rọi xuống má, tắt pin thì còn đúng con mắt. */
export function denPin(e, tinh) {
  const muc = e.closest('.muc'), d = the('toi', muc), am = the('vet', muc), mat = the('mat', e), CHO = [[1035, 400, 300], [1150, 345, 150]], bx = new LoXo(0, 90, 13), by = new LoXo(0, 90, 13); let q = 200, quanh = 200, bat = false, cu = 0, t = 0, chay = false; o(mat, 1116, 289, 15);
  const ghi = () => { const a = e.getBoundingClientRect(), m = muc.getBoundingClientRect(), s = a.width / R, rung = tinh ? 0 : 1, x = a.left - m.left + (bx.x + rung * (Math.sin(t * 1.7) * 9 + Math.sin(t * 4.3) * 3)) * s, y = a.top - m.top + (by.x + rung * (Math.cos(t * 2.1) * 7 + Math.sin(t * 5.1) * 2)) * s; for (const v of [d, am]) { v.style.setProperty('--bx', x + 'px'); v.style.setProperty('--by', y + 'px'); v.style.setProperty('--br', q * s + 'px'); } };
  const khung = g => { if (!bat) { chay = false; return; } requestAnimationFrame(khung); const dt = Math.min(.034, (g - cu) / 1000 || .016); cu = g; t += dt; bx.di(dt); by.di(dt); q += (quanh - q) * (1 - Math.exp(-dt * 11)); ghi(); };
  const sang = () => { bat = false; muc.classList.remove('toi-om', 'co-pin'); mat.hidden = true; }; mat.hidden = true; new IntersectionObserver(ds => { if (!ds[0].isIntersecting) sang(); }).observe(e); addEventListener('resize', () => bat && ghi());
  return k => {
    if (k > 2) { sang(); return; } const moi = !bat; muc.classList.add('toi-om'); muc.classList.toggle('co-pin', k < 2); mat.hidden = k < 2; bat = k < 2; if (k > 1) return;
    const [x, y, r] = CHO[k]; if (tinh) { bx.dat(x); by.dat(y); q = r; ghi(); return; } if (moi) { bx.dat(420); by.dat(640); q = 210; } bx.dich = x; by.dich = y; quanh = r; if (!chay) { chay = true; cu = performance.now(); requestAnimationFrame(khung); } ghi();
  };
}
