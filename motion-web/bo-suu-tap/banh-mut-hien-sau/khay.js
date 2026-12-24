/* Khay mứt nhìn từ trên xuống. Số ngăn, chỗ đặt và đường cắt đều tính từ danh sách món, không ghi cứng. */
const TAU = Math.PI * 2, NHO = 4, LON = 8, giuNguyen = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const trongKhay = ds => ds.filter(m => m.cho === 'khay' && m.con).slice(0, LON);
export const canhKhay = ds => ds.filter(m => m.cho === 'ben' && m.con).slice(0, 2);

/* Đường cắt một ngăn, tính bằng phần trăm của mặt khay. Chừa đúng bề dày của vách. */
function duongCat(i, n) {
  const g = i * TAU / n - Math.PI / 2, nua = Math.PI / n, d = [];
  const cung = (r, tu, den) => { for (let k = 0; k <= 14; k++) { const a = tu + (den - tu) * k / 14; d.push([50 + Math.cos(a) * r * 49.25, 50 + Math.sin(a) * r * 49.25]); } };
  const ho = r => nua - Math.asin(.0165 / r);
  cung(.9, g - ho(.9), g + ho(.9)); cung(.309, g + ho(.309), g - ho(.309));
  const x = d.map(p => p[0]), y = d.map(p => p[1]);
  return { cat: `polygon(${d.map(p => p.map(v => v.toFixed(2) + '%').join(' ')).join(',')})`, giua: [(Math.min(...x) + Math.max(...x)) / 2, (Math.min(...y) + Math.max(...y)) / 2], goc: g };
}

/* hop: khung chứa. ds: món trong khay. chu: có ghi tên ngăn, số lượng và ô tổng tiền ở giữa hay không. */
export function dungKhay(hop, ds, chu) {
  const n = Math.max(NHO, ds.length), co = Math.min(1.12, Math.sin(Math.PI / n) / .5), phu = Math.min(1.02, Math.max(.8, co));
  const o = ds.map((m, i) => {
    const { cat, giua: [gx, gy], goc } = duongCat(i, n), tam = r => `left:${(50 + Math.cos(goc) * r).toFixed(2)}%;top:${(50 + Math.sin(goc) * r).toFixed(2)}%`;
    const lop = (j, vt, rong) => `<img class="lop" data-j="${j}" src="anh/${m.anh || m.id}-${j}.webp" alt="" style="${vt};width:${rong.toFixed(1)}%">`;
    return `<div class="ngan" data-id="${m.id}"><div class="cat" style="clip-path:${cat}">${lop(1, tam(30), 47.1 * co)}${lop(2, tam(30), 47.1 * Math.min(1, co))}${lop(3, `left:${gx.toFixed(2)}%;top:${gy.toFixed(2)}%`, 64.3 * phu)}<img class="bong" src="anh/bong-${n}.webp" alt=""></div>${chu ? `<span class="chu" style="${tam(30.5)}">${m.nhan || m.ten}</span><b class="so" style="${tam(39)}"></b>` : ''}</div>`;
  }).join('');
  hop.style.setProperty('--ngan', n);
  hop.innerHTML = `<img class="go" src="anh/khay-${n}.webp" width="1558" height="1558" alt=""><div class="long">${o}${chu ? '<p class="giua"><b></b><span></span></p>' : ''}</div>`;
  hop.goc = p => { const r = hop.getBoundingClientRect(), x = (p.clientX - r.left) / r.width * 2 - 1, y = (p.clientY - r.top) / r.height * 2 - 1, d = Math.hypot(x, y); return d < .27 || d > .86 ? null : ds[Math.round((Math.atan2(y, x) + Math.PI / 2 + TAU) / (TAU / n)) % n]; };
}

/* Cái đĩa cùng bộ với khay, để một cái bánh. */
export function dungDia(e, m, chu) {
  e.dataset.id = m.id;
  e.innerHTML = `<img class="go" src="anh/dia.webp" width="701" height="701" alt="">${chu ? `<span class="chu">${m.nhan || m.ten}</span>` : ''}<img class="banh" src="anh/${m.anh || m.id}.webp" alt="" style="width:${m.rong || 70}%">${chu ? '<b class="so"></b>' : ''}`;
}

/* Một nhịp nảy nhẹ: báo là đã nhận thêm một phần, lúc ngăn vốn đã đầy sẵn. */
const nay = (e, to) => { if (e && !giuNguyen) e.animate([{ scale: 1 }, { scale: to, offset: .3 }, { scale: 1 }], { duration: 360, easing: 'cubic-bezier(.3,.7,.3,1)' }); };
const datMuc = (o, muc) => { o.dataset.muc = muc; o.querySelectorAll('.lop').forEach(e => e.classList.toggle('hien', +e.dataset.j <= muc)); };

/* Lấy một phần là đầy ngăn: rơi một nhúm, một đống, rồi phủ kín, tất cả chưa tới nửa giây.
   Từ phần thứ hai ngăn vẫn đầy vậy, chỉ đổi số và nảy một nhịp. Lần gọi đầu tiên thì đặt sẵn, không diễn. */
export function do_(hop, id, n) {
  const o = hop.querySelector(`.ngan[data-id="${id}"]`); if (!o || o.sl === n) return;
  const cu = o.sl; o.sl = n;
  const so = o.querySelector('.so'); if (so) so.textContent = n > 1 ? `× ${n}` : '';
  if (cu && n) { nay(o.querySelector('.lop[data-j="3"]'), n > cu ? 1.08 : 1.03); nay(so, 1.3); return; }
  (o.hen || []).forEach(clearTimeout); o.hen = [];
  if (!n || cu === undefined || giuNguyen) return datMuc(o, n ? 3 : 0);
  datMuc(o, 1); o.hen = [2, 3].map((j, i) => setTimeout(() => datMuc(o, j), 90 + i * 100));
}
export function doDia(e, n) {
  if (e.sl === n) return;
  const cu = e.sl, so = e.querySelector('.so'); e.sl = n;
  e.classList.toggle('co', n > 0); so.textContent = n > 1 ? `× ${n}` : '';
  if (cu && n) { nay(e.querySelector('.banh'), n > cu ? 1.06 : 1.03); nay(so, 1.3); }
}

/* Vào tầm nhìn thì các ngăn tự đầy lần lượt, một lần rồi thôi. */
export function tuDay(hop, ds) {
  ds.forEach(x => do_(hop, x.id, 0));
  new IntersectionObserver(([m], o) => {
    if (!m.isIntersecting) return; o.disconnect();
    ds.forEach((x, i) => giuNguyen ? do_(hop, x.id, 1) : setTimeout(() => do_(hop, x.id, 1), 200 + i * 190));
  }, { threshold: .15 }).observe(hop);
}
