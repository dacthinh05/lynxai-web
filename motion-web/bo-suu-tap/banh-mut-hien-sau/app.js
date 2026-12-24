import { TIEM, MON, NGAY_CHAP, TET, GIAO, NGUON } from './tiem.js?v=5';
import { trongKhay, canhKhay, dungKhay, dungDia, do_, doDia, tuDay } from './khay.js?v=5';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const tien = n => n.toLocaleString('vi-VN') + '\u00a0đ', TOI_DA = 50, KHO = 'don-tet-hien-sau';

/* ---- ngày giờ: luôn tính theo giờ Việt Nam ---- */
const GIO7 = 7 * 36e5, vn = d => new Date(+d + GIO7);
/* Tiệm thật thì bán cho cái Tết đầu bảng rồi khóa. Trang mẫu thì qua khóa sổ là sang Tết kế tiếp. */
const ngayChap = ([tet, dai], n) => new Date(+new Date(tet + 'T00:00:00+07:00') - (dai + 1 - n) * 864e5), gioDong = t => new Date(+ngayChap(t, TIEM.khoaSo.chap) + TIEM.khoaSo.gio * 36e5);
const TET_NAY = TIEM.luonMo && TET.find(t => +gioDong(t) > Date.now()) || TET[TIEM.luonMo ? TET.length - 1 : 0], KHOA = gioDong(TET_NAY);
const NGAY = NGAY_CHAP.map(n => ({ ngay: new Date(+ngayChap(TET_NAY, n) + GIO7).toISOString().slice(0, 10), am: n + ' tháng Chạp' }));
const thu = d => ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'][vn(d).getUTCDay()], ngan = d => `${vn(d).getUTCDate()}/${vn(d).getUTCMonth() + 1}`;
const hoa = s => s[0].toUpperCase() + s.slice(1), soNgay = d => Math.floor(vn(d) / 864e5), ngayVN = s => new Date(s + 'T00:00:00+07:00');
const phut = vn(KHOA).getUTCMinutes(), gioKhoa = `${vn(KHOA).getUTCHours()} giờ${phut ? ' ' + phut : ''}`, daKhoa = () => xemKhoa || !TIEM.luonMo && Date.now() >= +KHOA;
let xemKhoa = false;   // khách bấm nút xem thử cảnh khóa sổ

/* ---- đơn đang chọn: chỉ có món, ngày, cách nhận. Giữ trong máy khách để qua Zalo rồi quay lại vẫn còn. ---- */
const don = { sl: {}, ngay: -1, giao: -1 };   // -1 là chưa chọn: ngày với cách nhận phải do khách tự bấm, khỏi đặt nhầm
try {
  const c = JSON.parse(localStorage.getItem(KHO)) || {};
  for (const m of MON) { const n = c.sl?.[m.id]; if (m.con && Number.isInteger(n) && n > 0) don.sl[m.id] = Math.min(n, TOI_DA); }
  const i = NGAY.findIndex(x => x.ngay === c.ngay), j = GIAO.findIndex(x => x.id === c.giao); if (i >= 0) don.ngay = i; if (j >= 0) don.giao = j;
} catch { /* máy chặn bộ nhớ thì thôi, đơn vẫn chọn được */ }
const luu = () => { try { localStorage.setItem(KHO, JSON.stringify({ sl: don.sl, ngay: NGAY[don.ngay]?.ngay, giao: GIAO[don.giao]?.id })); } catch { } };

const chon = () => MON.filter(m => don.sl[m.id]);
function tinh() {
  const tienMon = chon().reduce((t, m) => t + m.gia * don.sl[m.id], 0), phi = tienMon ? GIAO[don.giao]?.phi || 0 : 0;
  return { tienMon, phi, tong: tienMon + phi, coc: Math.round(tienMon * TIEM.coc / 100 / 1000) * 1000, so: chon().reduce((t, m) => t + don.sl[m.id], 0) };
}
const ngayNhan = () => { const n = NGAY[don.ngay]; if (!n) return 'chưa chọn'; const d = ngayVN(n.ngay); return `${thu(d)} ${ngan(d)} (${n.am})`; };
function soanTin() {
  const t = tinh(), g = GIAO[don.giao];
  return [
    `Chào ${TIEM.ten}, mình đặt hàng Tết:`,
    ...chon().map(m => `- ${m.ten} (${m.goi}) x ${don.sl[m.id]}: ${tien(m.gia * don.sl[m.id])}`),
    !g ? 'Cách nhận: chưa chọn' : g.tanNha ? `${g.ten}: ${tien(g.phi)}` : 'Mình ghé tiệm lấy',
    `Tổng cộng: ${tien(t.tong)}`,
    `Ngày nhận: ${ngayNhan()}`,
    'Tên người nhận: ',
    'Số điện thoại: ',
    ...(g?.tanNha ? ['Địa chỉ giao: '] : []),
    'Tiệm coi còn đủ hàng không rồi nhắn mình nhé.'
  ].join('\n');
}

/* ---- dựng danh sách món và các ô chọn ---- */
$('#ds').innerHTML = MON.map(m => `<li class="${m.con ? '' : 'het'}" data-id="${m.id}"><img src="anh/nho-${m.anh || m.id}.webp" alt="" width="176" height="176"><button type="button" class="ten" aria-expanded="false"><h3>${m.ten}</h3><span class="gia"><b>${tien(m.gia)}</b> ${m.goi}</span></button><p class="ta">${m.ta}</p>${m.con
  ? `<div class="dem khi-mo"><button type="button" data-b="-1" aria-label="Bớt ${m.ten}">−</button><output aria-label="Số lượng ${m.ten}">0</output><button type="button" data-b="1" aria-label="Thêm ${m.ten}">+</button></div>` : '<p class="bao-het">Hết rồi</p>'}</li>`).join('');
const o = (hop, ten, ds, san) => { $(hop).innerHTML = ds.map((x, i) => `<label class="lua-chon"><input type="radio" name="${ten}" value="${i}"${i === san ? ' checked' : ''}><span>${x}</span></label>`).join(''); };
o('#o-ngay', 'ngay', NGAY.map(n => { const d = ngayVN(n.ngay); return `<b>${hoa(thu(d))} ${ngan(d)}</b>${n.am}`; }), don.ngay);
o('#o-giao', 'giao', GIAO.map(g => `<b>${g.ten}</b>${g.phi ? tien(g.phi) : 'Không tốn phí'}`), don.giao);

function ghi() {
  const t = tinh(), co = t.so > 0;
  for (const li of $$('#ds li:not(.het)')) { const n = don.sl[li.dataset.id] || 0; li.querySelector('output').textContent = n; li.classList.toggle('co', n > 0); li.querySelector('[data-b="-1"]').ariaDisabled = !n; li.querySelector('[data-b="1"]').ariaDisabled = n >= TOI_DA; }
  $('#dong').innerHTML = co ? chon().map(m => `<li><span>${m.ten} <i>× ${don.sl[m.id]}</i></span><b>${tien(m.gia * don.sl[m.id])}</b></li>`).join('') + (t.phi ? `<li><span>${GIAO[don.giao].ten}</span><b>${tien(t.phi)}</b></li>` : '') : '<li class="trong">Chưa có món nào. Bạn bấm dấu cộng ở món muốn mua nhé.</li>';
  $('#tong').textContent = tien(t.tong); $('#tong-la').textContent = GIAO[don.giao] ? 'Tổng cộng' : 'Tiền món'; $('#day-so').textContent = `${t.so} phần`; $('#day-tien').textContent = tien(t.tienMon);
  $('#tien-coc').textContent = co ? `Tiệm báo còn hàng rồi bạn mới cọc ${TIEM.coc}%, là ${tien(t.coc)}.` : ''; $('#nhac').textContent = ''; hienDay(); veKhay(t);
  const con = 100 - TIEM.coc; $('#o-coc b').textContent = co ? tien(t.coc) : `${TIEM.coc}%`; $('#o-sau b').textContent = co ? tien(t.tong - t.coc) : `${con}%`;
  $('#vi-du-coc').textContent = co ? 'Tính theo đơn bạn đang chọn.' : 'Bạn chọn món xong thì ở đây hiện đúng số tiền của bạn.';
}
function them(id, b) {
  if (daKhoa()) return kiemGio();
  if (!MON.find(m => m.id === id)?.con) return;
  const n = Math.max(0, Math.min(TOI_DA, (don.sl[id] || 0) + b)); if (n) don.sl[id] = n; else delete don.sl[id]; luu(); ghi();
}
$('#ds').onclick = e => {
  const b = e.target.closest('[data-b]'), li = e.target.closest('li'); if (!li) return;
  if (b) return them(li.dataset.id, +b.dataset.b);
  if (e.target.closest('.ten')) li.querySelector('.ten').setAttribute('aria-expanded', li.classList.toggle('ro'));   // điện thoại: bấm tên món để xem mô tả
};
$('#nhan').onchange = e => { don[e.target.name] = +e.target.value; luu(); ghi(); };

/* ---- khay ---- */
const MUT = trongKhay(MON), BEN = canhKhay(MON), khayDau = $('#khay-dau'), khayChon = $('#khay-chon'), khayMoi = $('#khay-moi');
dungKhay(khayDau, MUT, false); dungKhay(khayChon, MUT, true); dungKhay(khayMoi, MUT, false); tuDay(khayDau, MUT); tuDay(khayMoi, MUT);
khayDau.setAttribute('aria-label', `Khay sơn mài chia ngăn, có ${MUT.map(m => m.ten.toLowerCase()).join(', ')}.${BEN.length ? ` Bên cạnh là đĩa ${BEN.map(m => m.ten.toLowerCase()).join(' và đĩa ')}.` : ''}`);
$$('.canh .ben').forEach((e, i) => { const m = BEN[i % 2]; if (!m) return e.remove(); const chon = !!e.closest('.ban'); dungDia(e, m, chon); if (chon) e.onclick = () => them(m.id, 1); else e.classList.add('co'); });
$('#hinh-hoi').src = BEN.length ? `anh/${BEN[0].anh || BEN[0].id}.webp` : ''; $('#hinh-hoi').hidden = !BEN.length;
function veKhay(t) {
  for (const m of MUT) do_(khayChon, m.id, don.sl[m.id] || 0);
  $$('.ban .ben').forEach(e => doDia(e, don.sl[e.dataset.id] || 0));
  const g = khayChon.querySelector('.giua b'); g.textContent = t.so ? tien(t.tienMon).replace(/\D+$/, '') : ''; g.classList.toggle('vua', t.tienMon >= 1e6); g.classList.toggle('dai', t.tienMon >= 1e7);   // giữa khay là tiền món, phí giao chỉ cộng trong phiếu
  khayChon.querySelector('.giua span').textContent = t.so ? 'đồng' : 'Bấm để thêm';
}
khayChon.onclick = e => { const m = khayChon.goc(e); if (m) them(m.id, 1); };   // bàn phím thì dùng nút cộng trừ trong danh sách
/* Điện thoại: cuộn xuống danh sách thì khay thu nhỏ, kéo về đầu phần này thì khay lớn lại. */
const ban = $('.ban'), hep = matchMedia('(max-width:900px)');
function thuKhay() { const y = ban.parentElement.getBoundingClientRect().top - parseFloat(getComputedStyle(ban).top); ban.classList.toggle('nho', hep.matches && y < (ban.classList.contains('nho') ? -12 : -56)); }
addEventListener('scroll', thuKhay, { passive: true }); addEventListener('resize', thuKhay);

/* ---- thanh tổng tiền dưới đáy điện thoại, tới chỗ chọn ngày thì tự ẩn ---- */
let toiNgay = false; const hienDay = () => { $('#day').hidden = daKhoa() || toiNgay || !tinh().so; };
new IntersectionObserver(([m]) => { toiNgay = m.isIntersecting || m.boundingClientRect.top < 0; hienDay(); }, { rootMargin: '0px 0px -90px 0px' }).observe($('#nhan'));

/* ---- khóa sổ: soi lại mỗi nửa phút, lúc quay lại trang và ngay lúc bấm ---- */
let truoc = null;
function kiemGio() {
  const k = daKhoa(), con = soNgay(KHOA) - soNgay(new Date());
  $('#con').textContent = con > 0 ? `Còn ${con} ngày.` : 'Hôm nay là ngày cuối.';
  if (k === truoc) return k; truoc = k;
  document.documentElement.classList.toggle('khoa', k); $('#chep').disabled = k; $('#chep').textContent = k ? 'Đã ngưng nhận đơn Tết' : 'Chép tin đặt hàng';
  if (k && $('#hop').open) $('#hop').close(); hienDay(); return k;
}
$('#thu-khoa').hidden = !TIEM.luonMo;
$('#thu-khoa').onclick = e => { xemKhoa = !xemKhoa; e.target.textContent = xemKhoa ? 'Mở sổ lại' : 'Xem thử lúc khóa sổ'; kiemGio(); ghi(); thuKhay(); e.target.scrollIntoView({ block: 'nearest' }); };
setInterval(kiemGio, 30000); document.addEventListener('visibilitychange', kiemGio); addEventListener('pageshow', kiemGio);
$('#han').textContent = `Khóa sổ lúc ${gioKhoa} ${thu(KHOA)} ${ngan(KHOA)}, tức ${TIEM.khoaSo.chap} tháng Chạp.`;
$$('[data-khoa=ngan]').forEach(e => { e.textContent = ngan(KHOA); }); $$('[data-khoa=dai]').forEach(e => { e.textContent = `${gioKhoa} ${thu(KHOA)} ${ngan(KHOA)}`; });

/* ---- chép tin rồi mở Zalo. Trên màn hình số tiền dính với chữ đ, còn chép ra thì là dấu cách thường. ---- */
const thuong = s => s.replaceAll('\u00a0', ' ');
addEventListener('copy', e => { const o = document.activeElement, s = o === $('#thu') ? o.value.slice(o.selectionStart, o.selectionEnd) : String(getSelection()); if (s.includes('\u00a0')) { e.clipboardData.setData('text/plain', thuong(s)); e.preventDefault(); } });
/* Khung cao vừa hết tin. Màn hình thấp quá thì cắt đúng giữa hai dòng, không cắt ngang chữ. */
const vuaKhung = () => { const t = $('#thu'), d = parseFloat(getComputedStyle(t).lineHeight); t.style.height = 'auto'; t.style.height = d + 'px'; const can = Math.round(t.scrollHeight / d), con = Math.floor((innerHeight - 32 - ($('#hop').offsetHeight - d)) / d); t.style.height = Math.max(4, Math.min(can, con)) * d + 'px'; t.scrollTop = 0; };
addEventListener('resize', () => { if ($('#hop').open) vuaKhung(); });
$('#chep').onclick = async () => {
  if (kiemGio()) return;
  const thieu = !tinh().so ? 'Bạn chọn ít nhất một món đã.' : don.ngay < 0 ? 'Bạn chưa chọn ngày nhận.' : don.giao < 0 ? 'Bạn chưa chọn cách nhận, ghé lấy hay giao tận nhà.' : '';
  if (thieu) { $('#nhac').textContent = thieu; return; }
  const t = soanTin(); let duoc = true; try { await navigator.clipboard.writeText(thuong(t)); } catch { duoc = false; }
  $('#thu').value = t; $('#hop-nhac').textContent = ''; $('#hop-loi').textContent = duoc ? 'Đã chép tin' : 'Bạn chép tay giúp nhé';
  $('#hop-y').textContent = duoc ? 'Mở Zalo của tiệm, dán vào khung chat, điền tên với số điện thoại rồi gửi.' : 'Máy không cho chép tự động. Bạn nhấn giữ vào khung dưới, chọn hết rồi chép.'; $('#hop').showModal(); vuaKhung();
};
if (TIEM.zalo) { $('#mo-zalo').href = TIEM.zalo; $('#mo-zalo').target = '_blank'; }
else $('#mo-zalo').onclick = e => { e.preventDefault(); $('#hop-nhac').textContent = 'Tiệm ví dụ nên chưa có Zalo. Trang làm cho tiệm thật thì nút này mở thẳng khung chat của tiệm.'; vuaKhung(); };
$('#dong-hop').onclick = () => $('#hop').close();

$$('[data-tiem]').forEach(e => { e.textContent = TIEM[e.dataset.tiem]; }); $$('[data-coc]').forEach(e => { e.textContent = TIEM.coc; });
$('#nguon').innerHTML = NGUON.map(([gi, ai, u, gp]) => `<li>${gi}: <a href="${u}">${ai}</a>, ${gp}</li>`).join('');
document.documentElement.style.setProperty('--coc', TIEM.coc);
kiemGio(); ghi(); thuKhay();
