import { batTieng } from '../../assets/am-mau.js';
import { TIEM, GOI, CHO, ANH, NGUON, MO, DONG, gioTrong, tien, gio } from './tiem.js?v=2';

const nho = matchMedia('(max-width:760px)'), $ = s => document.querySelector(s), o = { cho: null, goi: null, phut: 0, gio: null, ngay: null };
const goi = ma => GOI.find(g => g.ma === ma), moc = g => Object.keys(g.gia).map(Number), cham = (b, k) => !!k && (b[1] || '').split(' ').includes(k);
/* Gói gợi ý cho một chỗ mỏi. Tiệm xóa gói mà quên sửa CHO thì lấy gói khác có làm tới chỗ đó, trang không hỏng. */
const goiY = k => {
  const co = CHO[k].goi.filter(m => { const [ma, p] = m.split('/'); return goi(ma)?.gia[p]; }); if (co.length) return co;
  const khac = GOI.filter(g => g.buoc.some(b => cham(b, k))); return (khac.length ? khac : GOI).slice(0, 2).map(g => g.ma + '/' + moc(g)[0]);
};
/* Mỗi con chữ một thẻ để siết lệch nhau; trình đọc màn hình đọc nguyên từ. */
const chu = t => { let n = 0; return `<span class="an">${t}</span><span class="chu" aria-hidden="true">${t.split(' ').map(w => `<span class="tu">${[...w].map(c => `<i style="--l:${[-1, 1, -.5, .8, -.9, .6, -.7, 1][n++ % 8]}">${c}</i>`).join('')}</span>`).join(' ')}</span>`; };
const thu = d => 'Chủ nhật,thứ Hai,thứ Ba,thứ Tư,thứ Năm,thứ Sáu,thứ Bảy'.split(',')[d.getDay()].replace('Chủ', 'chủ') + ' ' + d.getDate() + '/' + (d.getMonth() + 1);
const buoi = r => (['tối nay, ', 'tối mai, '][r.cach] || 'tối ') + thu(r.ngay);

$('#cho').innerHTML = Object.entries(CHO).map(([k, c]) => `<button type="button" data-cho="${k}" aria-pressed="false"><span class="huyet" aria-hidden="true"></span>${chu(c.ten)}<small>thợ làm kỹ</small></button>`).join('');
document.querySelectorAll('[data-tiem]').forEach(x => { x.textContent = TIEM[x.dataset.tiem]; });
const anh = (k, co, them = '') => `<img src="anh/${k}-lon.webp" srcset="anh/${k}-nho.webp 900w, anh/${k}-vua.webp 1600w, anh/${k}-lon.webp 2400w" sizes="${co}" width="2400" height="1600" style="object-position:${ANH[k].tam}" alt="${ANH[k].ta}" decoding="async"${them}>`;
const buoc = (g, k) => `<ol class="buoc">${g.buoc.map((b, i) => `<li style="--i:${i}"${cham(b, k) ? ' class="ky"' : ''}>${b[0]}</li>`).join('')}</ol>`;
$('#ds').innerHTML = GOI.map(g => `<article id="goi-${g.ma}"${g.kin ? ' class="kin"' : ''}><figure class="hinh">${anh(g.anh, g.kin ? '(max-width:760px) 130vw, max(100vw,150svh)' : '(max-width:760px) 130vw, max(58vw,150svh)', ' loading="lazy"')}</figure>
  <div class="ke"><h3>${chu(g.ten)}</h3><div class="loi-bai">${buoc(g)}<p>${g.hop}</p></div><ul>${moc(g).map(p => `<li><span>${p} phút</span><b>${tien(g.gia[p])}</b></li>`).join('')}</ul><button type="button" class="nut" data-lay="${g.ma}">Chọn gói ${g.ten.toLowerCase()}</button></div></article>`).join('');
const nutTiem = [TIEM.zalo && ['https://zalo.me/' + TIEM.zalo, 'Nhắn Zalo'], TIEM.dienThoai && ['tel:' + TIEM.dienThoai, 'Gọi ' + TIEM.dienThoai], TIEM.banDo && [TIEM.banDo, 'Chỉ đường']].filter(Boolean).map(([u, t]) => `<a class="nut phu" href="${u}">${t}</a>`).join('');
$('#o-dau').innerHTML = `<h3>${TIEM.diaChi}</h3><div><p>${TIEM.duongDi} Mở cửa ${gio(MO)} tới ${gio(DONG)}.</p>${nutTiem ? `<div class="vien">${nutTiem}</div>` : ''}</div>`;
$('#ds-nguon').innerHTML = NGUON.map(([cho, ai, u, phep, up]) => `<li>${cho}: <a href="${u}">${ai}</a>, ${up ? `<a href="${up}">${phep}</a>` : phep}</li>`).join('');

const o1 = (ten, gt, chon, chu1, chu2 = '') => `<label><input type="radio" name="${ten}" value="${gt}"${chon ? ' checked' : ''}><span>${chu1}${chu2 && `<b>${chu2}</b>`}</span></label>`;
/* Màn đầu: vài gói hợp với chỗ mỏi. Gói khách đổi ở phiếu bên dưới mà chưa có ở đây thì xếp thêm vào. */
const goiYHtml = () => {
  const dang = o.goi + '/' + o.phut, ds = goiY(o.cho), het = ds.includes(dang) ? ds : [dang, ...ds.slice(1)];
  return `<fieldset class="vien goi-y"><legend>Gói hợp với ${CHO[o.cho].ten.toLowerCase()}</legend>${het.map(m => { const [ma, p] = m.split('/'), g = goi(ma); return o1('goi-dau', m, m === dang, `<em>${g.ten}</em>`, `${p} phút, ${tien(g.gia[p])}`); }).join('')}</fieldset>`;
};
const phieuHtml = g => `<fieldset class="vien chon-goi"><legend>Gói</legend>${GOI.map(x => o1('goi-to', x.ma, x === g, x.ten)).join('')}</fieldset>
    <fieldset class="vien phut"><legend>Bao lâu</legend>${moc(g).map(p => o1('phut-to', p, p === o.phut, p + ' phút', tien(g.gia[p]))).join('')}</fieldset>
    <fieldset class="vien ky-o"><legend>Chỗ nào cần làm kỹ</legend>${o1('ky-to', '', !o.cho, 'Đều cả gói')}${Object.entries(CHO).filter(([k]) => g.buoc.some(b => cham(b, k))).map(([k, c]) => o1('ky-to', k, k === o.cho, c.ten)).join('')}</fieldset>`;
const gioHtml = (n, r, max) => {
  if (!r.gio.length) return '<p class="nen">Gói này kín giường cả tuần tới. Bạn chọn gói ngắn hơn nhé.</p>';
  /* Bản ngắn ở màn đầu vẫn phải có giờ khách đã chọn. */
  let ds = r.gio.slice(0, max); if (o.gio && !ds.includes(o.gio)) ds = [...ds.slice(0, -1), o.gio];
  return `<fieldset class="vien gio"><legend>Còn trống ${buoi(r)}</legend>${ds.map(t => `<label><input type="radio" name="gio-${n}" value="${t}"${t === o.gio ? ' checked' : ''}><span>${gio(t)}</span></label>`).join('')}</fieldset>`;
};

function thay(goc, html) {           // vẽ lại mà không làm mất chỗ đang đứng của bàn phím
  const a = goc.contains(document.activeElement) ? document.activeElement : null, tim = a && (a.name ? `[name="${a.name}"]${a.type === 'radio' ? ':checked' : ''}` : a.id && '#' + a.id);
  const chep = goc.querySelector('#ten')?.value; goc.innerHTML = html;
  if (chep) goc.querySelector('#ten').value = chep;
  if (tim) goc.querySelector(tim)?.focus({ preventScroll: true });
}

/* Chỉ chỗ nào, ảnh lớn đổi sang tay thợ ở chỗ đó. Ảnh chỉ tải khi được chọn; tải xong mới hiện nên không thấy khung trống. */
const hienTay = () => {
  const g = $('#tay-tho');
  if (o.cho && !g.querySelector(`[data-tay=${o.cho}]`)) {
    g.insertAdjacentHTML('beforeend', anh(o.cho, '(max-width:760px) 130vw, max(58vw,110svh)', ` data-tay="${o.cho}"`));
    const i = g.lastElementChild; i.decode().catch(() => {}).then(() => { i.classList.add('san'); hienTay(); });
  }
  const moi = o.cho && g.querySelector(`[data-tay=${o.cho}].san`); if (o.cho && !moi) return;
  g.querySelectorAll('img').forEach(i => { i.classList.toggle('ro', i === moi); i.toggleAttribute('aria-hidden', i !== moi); });
};

function ve() {
  const luc = new Date();
  document.querySelectorAll('[data-cho]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cho === o.cho)));
  $('#dau').classList.toggle('co-chon', !!o.cho); hienTay();
  const som = gioTrong(Math.min(...GOI.flatMap(moc)), luc);
  if (!o.cho) thay($('#dap'), `<p class="som">${!som.gio.length ? 'Tuần tới kín giường.' : `${som.cach ? 'Tối nay hết giờ trống. Sớm nhất ' + (som.cach > 1 ? buoi(som) : 'tối mai') : 'Giường trống sớm nhất tối nay'} <b>${gio(som.gio[0])}</b>`}</p>`);
  if (!o.goi) { thay($('#to'), `<p class="trong">Bạn chưa chọn gói.</p><div class="vien chon">${GOI.map(g => `<button type="button" data-lay="${g.ma}">${g.ten}</button>`).join('')}</div>`); return; }
  const g = goi(o.goi), gia = tien(g.gia[o.phut]), r = gioTrong(o.phut, luc), c = CHO[o.cho], ky = c && c.ten.toLowerCase();
  /* Giờ đã chọn gắn với một ngày. Trang mở lâu mà ngày đó hết giờ thì bỏ, không lặng lẽ dời sang ngày mai. */
  const ngay = r.ngay.toDateString(); let mat = '';
  if (o.gio && (o.ngay && o.ngay !== ngay || !r.gio.includes(o.gio))) { mat = `Giờ ${gio(o.gio)} đã qua hoặc không đủ cho gói ${o.phut} phút. Bạn chọn giờ khác nhé.`; o.gio = null; }
  o.ngay = o.gio ? ngay : null;
  if (c) thay($('#dap'), `<div class="ten-dap"><h2>${g.ten}</h2><p class="gia-dap">${o.phut} phút, <b>${gia}</b></p>${buoc(g, o.cho)}<p class="nen">${TIEM.lamKy.replace('{cho}', ky)}</p></div><div class="chon-dap">${goiYHtml()}${gioHtml('dau', r, 4)}${mat ? `<p class="mat">${mat}</p>` : ''}<a class="nut" href="#phieu">${o.gio ? 'Giữ giờ ' + gio(o.gio) : 'Xem hết giờ trống'}</a></div>`);
  const nhan = o.gio ? `Chào tiệm, mình muốn giữ ${gio(o.gio)} ${buoi(r)}. Gói ${g.ten}, ${o.phut} phút, ${gia}.${c ? ` Nhờ thợ làm kỹ chỗ ${ky}.` : ''}` : '';
  thay($('#to'), `<div class="to"><p class="lon">${chu(g.ten)}</p><p class="ten-bai">${o.phut} phút${c ? `, làm kỹ ${ky}` : ''}</p>${buoc(g, o.cho)}<p class="tong">${gia}</p><p class="khi">${o.gio ? gio(o.gio) + ' ' + buoi(r) : 'Chưa chọn giờ'}</p></div>
    <div class="dien">${phieuHtml(g)}${gioHtml('to', r, 99)}${mat ? `<p class="mat">${mat}</p>` : ''}
    <label class="ten-khach" for="ten">Tên để tiệm gọi<input id="ten" name="ten" autocomplete="name" maxlength="60"></label>
    <button type="button" class="nut" id="chep"${nhan ? '' : ' aria-disabled="true"'} data-nhan="${nhan}">Chép lời nhắn giữ giờ</button>${TIEM.zalo ? `<a class="nut phu" href="https://zalo.me/${TIEM.zalo}">Mở Zalo</a>` : ''}
    <p id="xong" role="status">${nhan || 'Chọn một giờ rồi tiệm soạn sẵn lời nhắn.'}</p>${TIEM.zalo ? '' : '<p class="so">Mẫu này chưa có số Zalo thật, nên trang chỉ chép lời nhắn, chưa gửi đi đâu.</p>'}</div>`);
  return r;
}

function chon(k) {
  const [ma, p] = goiY(k)[0].split('/'); Object.assign(o, { cho: k, goi: ma, phut: +p, gio: null });
  const r = ve(), g = goi(ma); chay(); noi(); if (nho.matches) $('#dap').scrollIntoView({ block: 'nearest' });
  $('#noi').textContent = `${CHO[k].ten}: gói ${g.ten}, ${p} phút, ${tien(g.gia[p])}. ${r.gio.length ? `Sớm nhất ${gio(r.gio[0])} ${buoi(r)}.` : 'Tuần tới kín giường.'}`;
}
/* Đổi gói: giữ chỗ cần làm kỹ nếu gói mới có làm tới chỗ đó. */
function doiGoi(ma, p) {
  const g = goi(ma); o.goi = ma; o.phut = p || (moc(g).includes(o.phut) ? o.phut : moc(g)[0]);
  if (!g.buoc.some(b => cham(b, o.cho))) o.cho = null;
}
document.addEventListener('click', async e => {
  const c = e.target.closest('[data-cho]'), l = e.target.closest('[data-lay]');
  if (c) return chon(c.dataset.cho);
  if (l) { doiGoi(l.dataset.lay); ve(); chay(); $('#phieu').scrollIntoView(); $('#to input:checked')?.focus({ preventScroll: true }); return; }
  if (e.target.id !== 'chep') return;
  lai(); const x = $('#xong');
  if (!o.gio) { x.textContent = 'Bạn chọn một giờ trước nhé.'; $('#to .gio input')?.focus(); return; }
  const ten = $('#ten').value.trim(), nhan = $('#chep').dataset.nhan + (ten ? ` Mình tên ${ten}.` : '');
  try { await navigator.clipboard.writeText(nhan); x.textContent = 'Đã chép: ' + nhan; } catch { x.textContent = 'Máy không cho chép tự động. Bạn bôi đen câu này: ' + nhan; }
});
document.addEventListener('change', e => {
  const [ten] = (e.target.name || '').split('-'), v = e.target.value;
  if (ten === 'gio') o.gio = +v; else if (ten === 'phut') o.phut = +v; else if (ten === 'ky') o.cho = v || null;
  else if (ten === 'goi') { const [ma, p] = v.split('/'); doiGoi(ma, +p); } else return;
  ve();
});
ve();
/* Sang phút mới thì tính lại giờ trống, chỉ khi trang đang mở trước mặt. */
let phutCu = new Date().getMinutes();
const lai = () => { const p = new Date().getMinutes(); if (!document.hidden && p !== phutCu) { phutCu = p; ve(); } };
setInterval(lai, 5000); document.addEventListener('visibilitychange', lai);

/* Hơi nước ở màn đầu và trên chén trà: tự phát khi khách nhìn tới, khuất thì dừng. Ở điện thoại, chọn xong thì phim màn đầu dừng cho nhẹ máy. */
const phim = [...document.querySelectorAll('.hoi-nuoc')], nutDung = document.querySelectorAll('.dung'), tinh = matchMedia('(prefers-reduced-motion: reduce)'), dangThay = new Set();
let thay1 = false, nghi = false, cao = 1, dai = 1;
const chay = () => {
  nutDung.forEach(d => { d.hidden = tinh.matches; d.textContent = nghi ? 'Cho hơi nước bay' : 'Dừng hơi nước'; });
  phim.forEach((v, i) => {
    if (!dangThay.has(v) || nghi || tinh.matches || document.hidden || (!i && nho.matches && o.cho)) { v.pause(); v.classList.toggle('hien', nghi && !tinh.matches && v.readyState > 1); return; }
    if (!v.src) v.src = 'phim/hoi.mp4';
    v.play().catch(() => {});
  });
};
phim.forEach(v => v.addEventListener('playing', () => v.classList.add('hien')));
nutDung.forEach(d => d.addEventListener('click', () => { nghi = !nghi; chay(); }));
tinh.addEventListener('change', chay); document.addEventListener('visibilitychange', chay);
const xemPhim = new IntersectionObserver(ds => { ds.forEach(e => dangThay[e.isIntersecting ? 'add' : 'delete'](e.target)); chay(); }, { rootMargin: '-1px' }); phim.forEach(v => xemPhim.observe(v));
new IntersectionObserver(([e]) => { thay1 = e.isIntersecting; noi(); }).observe($('.kinh'));
/* Ảnh, đèn tắt dần và số thứ tự các bước: mỗi cảnh tự chạy một lần khi đã vào màn. */
const canh = new IntersectionObserver(ds => ds.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vao'); canh.unobserve(e.target); } }), { threshold: .25 });
document.querySelectorAll('.hinh,.ke').forEach(x => canh.observe(x));
new ResizeObserver(([e]) => { cao = e.contentRect.height; }).observe($('#dau'));
new ResizeObserver(([e]) => { dai = Math.max(1, e.contentRect.height - innerHeight); }).observe(document.body);

/* Chữ ở phần các gói giãn ra một lần, lúc khách cuộn tới. */
const ke = document.querySelectorAll('.ke h3');
if (tinh.matches) ke.forEach(x => x.classList.add('gian'));
else { const nhin = new IntersectionObserver(ds => ds.forEach(e => { if (e.isIntersecting) { e.target.classList.add('gian'); nhin.unobserve(e.target); } }), { rootMargin: '0px 0px -28% 0px' }); ke.forEach(x => nhin.observe(x)); }

/* Tiếng nước rót: màn đầu nghe rõ, cuộn xuống thì đục và nhỏ, tới lúc nằm nghỉ gần như im. */
const tieng = batTieng({ nut: [...document.querySelectorAll('.tieng')], to: 1, tep: { nuoc: 'am/nuoc.mp3' }, luc: dau => {
  const vao = Math.min(1, scrollY / cao), sau = Math.min(1, scrollY / dai), l = tieng.lap('nuoc', 14, [['lowpass', 9000]]), t = dau === true ? .02 : .25;
  l.dat(l.loc[0].frequency, 9000 * Math.pow(.07, vao), t); l.den((1 - .5 * vao) * (1 - .7 * sau), 1, t);
} });
/* Nút nổi chỉ có khi đang nghe mà màn đầu đã khuất. Nút cất đi lúc cuộn xuống để không che giá và nút chọn gói, kéo lên thì hiện lại. */
let xuong = false, cuoi = 0;
const noi = () => {
  const nghe = $('.tieng').getAttribute('aria-pressed') === 'true';
  document.body.classList.toggle('co-tieng', nghe); document.body.classList.toggle('co-noi', nghe && !thay1 && !xuong);
};
new MutationObserver(noi).observe($('.tieng'), { attributes: true, attributeFilter: ['aria-pressed'] });
addEventListener('scroll', () => {
  const y = scrollY; if (Math.abs(y - cuoi) < 6) return;
  const x = y > cuoi; cuoi = y; if (x !== xuong) { xuong = x; noi(); }
}, { passive: true });
