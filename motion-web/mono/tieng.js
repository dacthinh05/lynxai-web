/* Tiếng của Mono Lab: tiếng phố ngoài cửa sổ và một đoạn nhạc.
   Đeo tai nghe vào thì phố đục và lùi ra, nhạc lên. Gỡ ra thì nhạc chỉ còn lọt ra mỏng rồi hết.
   Ở phần chỉnh âm, ba thanh trầm, trung, cao chỉnh thẳng vào nhạc. */
import { batTieng, quangCuon } from '../assets/am-mau.js';
const $ = s => document.querySelector(s), phim = $('#dau'), keo = [...document.querySelectorAll('.keo input')];
const kep = v => Math.min(1, Math.max(0, v)), mem = (v, a, b) => { const t = kep((v - a) / (b - a)); return t * t * (3 - 2 * t); }, mu = (a, b, t) => a * (b / a) ** t;
const tinh = matchMedia('(prefers-reduced-motion: reduce)'), quang = quangCuon(phim);
let o = 'dau';
const giua = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) o = e.target.id; }), { rootMargin: '-50% 0px -50% 0px' });
['dau', 'chinh-am', 'mua'].forEach(i => giua.observe($('#' + i)));

/* deo: tai nghe áp vào tai tới đâu, 0 là chưa đeo. nhac: nhạc to tới đâu. */
function canh() {
  if (o === 'chinh-am') return { deo: 1, nhac: 1 };
  if (o === 'mua') return { deo: 1, nhac: .3 };
  if (tinh.matches) return { deo: 1, nhac: .6 };
  const di = quang() * 3;   // ba cảnh chia đều quãng cuộn, mỗi cảnh dài 1
  if (di < 1) return { deo: mem(di, .25, .7), nhac: mem(di, .45, 1) };
  if (di < 2) return { deo: 1, nhac: 1 };
  return { deo: 1 - mem(di, 2.1, 2.45), nhac: 1 - mem(di, 2.1, 2.75), xa: .5 };   // gỡ ra trong phòng đã đóng cửa sổ: phố nhỏ hơn lúc đầu
}
const tieng = batTieng({ nut: [...document.querySelectorAll('.tieng')], tep: { nhac: 'am/nhac.mp3', pho: 'am/pho.mp3' }, luc: dau => {
  const c = canh(), tau = dau ? .01 : .09;
  const nhac = tieng.lap('nhac', 15.8689, [['lowshelf', 220], ['peaking', 1100, .6], ['highshelf', 4200], ['highpass', 20]]), pho = tieng.lap('pho', 10, [['lowpass', 9000]]);
  const db = keo.map(x => +x.value), bu = 10 ** (-Math.max(0, ...db) * .5 / 20);   // nâng dải nào thì hạ chung một nửa, để không vỡ tiếng
  db.forEach((v, i) => nhac.dat(nhac.loc[i].gain, v * 1.5, .04));
  nhac.dat(nhac.loc[3].frequency, mu(1400, 20, c.deo), tau); nhac.den(c.nhac * bu * .9, 1, tau);
  pho.dat(pho.loc[0].frequency, mu(9000, 260, c.deo), tau); pho.den((1 - c.deo * .85) * (c.xa || 1), 1, tau);
} });
