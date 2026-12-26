// Bảng hàng của tiệm: đọc tệp CSV (Google Sheet chia sẻ chỉ đọc) thành giá, còn hay hết và ghi chú của từng món.
// Mọi thứ trong bảng là dữ liệu lạ: chỉ nhận đúng khuôn, chỗ nào không chắc thì trả 'hoi' để trang ghi "Hỏi tiệm còn hàng không".
const tron = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/\s+/g, ' ').trim();
const sach = (s, dai) => { const c = s.replace(/[\p{Cc}\p{Cf}]/gu, ' ').replace(/\s+/g, ' ').trim(); return /^#[A-Z0-9/]+[!?]?$/.test(c) ? '' : c.length > dai ? c.slice(0, dai - 1).trimEnd() + '…' : c; };

/** Mã của một kiểu: mã món, gạch chéo, tên kiểu bỏ dấu. Tinh dầu mùi Hoa mưa là tinh_dau_hue_10ml/hoa_mua. */
export const maKieu = (slug, ten) => `${slug}/${tron(ten).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}`;

/** Địa chỉ chia sẻ của Google Sheet thì đổi sang địa chỉ tải CSV; địa chỉ khác giữ nguyên. */
export function diaChiCsv(u) {
  const m = /^https:\/\/docs\.google\.com\/spreadsheets\/d\/(?!e\/)([\w-]{20,})/.exec(u); if (!m) return u;
  return `https://docs.google.com/spreadsheets/d/${m[1]}/export?format=csv&gid=${/[?&#]gid=(\d+)/.exec(u)?.[1] ?? 0}`;
}

export function tachCsv(chu) {
  const s = chu.replace(/^\uFEFF/, ''), dau = s.slice(0, s.search(/[\r\n]|$/)), ngan = [',', ';', '\t'].reduce((a, b) => (dau.split(b).length > dau.split(a).length ? b : a));
  const bang = []; let dong = [], o = '', trong = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (trong) { if (c !== '"') o += c; else if (s[i + 1] === '"') { o += c; i++; } else trong = false; }
    else if (c === '"' && !o) trong = true;
    else if (c === ngan) { dong.push(o); o = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; dong.push(o); bang.push(dong); dong = []; o = ''; }
    else o += c;
  }
  if (trong) throw new Error('bảng hàng thiếu dấu nháy đóng');
  if (o || dong.length) { dong.push(o); bang.push(dong); }
  return bang;
}

/** Trả số tiền; null là ô trống; 0 là có ghi mà không đọc được, trang sẽ bảo hỏi giá. */
export function docGia(o) {
  const s = tron(o).replace(/\s*(vnd|dong|d|₫)$/, ''); if (!s) return null;
  const k = /^(\d{1,5}) ?k$/.exec(s), n = k ? k[1] * 1000 : /^(\d+|\d{1,3}([.,\s]\d{3})+)$/.test(s) ? Number(s.replace(/\D/g, '')) : 0;
  return n >= 1000 && n <= 1e8 ? n : 0;   // 109 có thể là 109.000 bị bảng tính hiểu lầm: không đoán
}
export function docTinhTrang(o) {
  const s = tron(o);
  if (/^(con|con hang|co|true|(con )?[1-9]\d{0,5})$/.test(s)) return 'con';
  return /^(het|het hang|khong|false|0)$/.test(s) ? 'het' : 'hoi';
}

/** maTrang: các mã trang này biết. Dòng mã lạ bỏ qua; hai dòng trùng mã mà nói khác nhau thì coi như không biết. */
export function docBang(chu, maTrang) {
  const [dau, ...dong] = tachCsv(chu), cot = {}, loi = [];
  for (const [ten, mau] of [['ma', /^ma\b/], ['ten', /^ten\b/], ['gia', /^gia\b/], ['tt', /^con\b/], ['ghi', /^ghi chu\b/]]) cot[ten] = (dau ?? []).findIndex((c) => mau.test(tron(c)));
  if (cot.ma < 0 || cot.tt < 0) throw new Error('bảng hàng thiếu cột mã món hoặc cột còn hay hết');
  const mon = new Map();
  dong.slice(0, 1000).forEach((d, i) => {
    const o = (c) => (cot[c] < 0 ? '' : d[cot[c]] ?? ''), ma = o('ma').trim().toLowerCase(), so = `dòng ${i + 2}`;
    if (d.every((x) => !x.trim())) return; if (!maTrang.has(ma)) { loi.push(`${so}: mã lạ`); return; }
    const m = { ten: sach(o('ten'), 80), gia: docGia(o('gia')), tt: docTinhTrang(o('tt')), ghi: sach(o('ghi'), 200) };
    if (d.slice(dau.length).some((x) => x.trim())) { m.tt = 'hoi'; m.gia = 0; loi.push(`${so}: thừa cột`); }
    if (m.tt === 'hoi') loi.push(`${so}: không rõ còn hay hết`); if (m.gia === 0) loi.push(`${so}: không đọc được giá`);
    const cu = mon.get(ma); if (cu) { loi.push(`${so}: trùng mã`); if (cu.tt !== m.tt) m.tt = 'hoi'; if (cu.gia !== m.gia) m.gia = 0; }
    mon.set(ma, m);
  });
  if (!mon.size) throw new Error('bảng hàng không có món nào của trang');
  return { mon, loi };
}

/** Quá hạn, mất mạng, sai loại tệp hay quá to đều báo lỗi để trang chuyển sang "Hỏi tiệm". */
export async function taiBang(u, maTrang, cho = 3000) {
  const cat = new AbortController(); let h; const qua = new Promise((_, r) => { h = setTimeout(() => { cat.abort(); r(new Error('bảng hàng tải quá lâu')); }, cho); });
  const lay = (async () => {
    const r = await fetch(diaChiCsv(u), { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: cat.signal });
    if (!r.ok || /html/i.test(r.headers.get('content-type') ?? '')) throw new Error('không mở được bảng hàng');
    const chu = await r.text(); if (chu.length > 5e5) throw new Error('bảng hàng quá to'); return docBang(chu, maTrang);
  })();
  try { return await Promise.race([lay, qua]); } finally { clearTimeout(h); lay.catch(() => {}); }
}
