/* Con cừu có khối dùng chung cho cả tám cảnh. Cả trang chỉ mở một khung WebGL, cảnh nào đang nhìn thấy thì vẽ nhờ vào đó rồi lấy hình ra. */
import { CuuKhoi, KHUNG, DAT, X, chieu, qua, gocNhin } from './cuu-khoi.js';
import { DangCuu } from './dang-cuu.js';
import { kep, em, PI } from './len.js';
let khoi = null; try { khoi = await CuuKhoi.tao(); } catch (e) { console.info('Ấm Cổ: dùng cừu vẽ phẳng.', e.message); }
/* máy có WebGL2 và khung chưa bị mất. Lúc không có thì các cảnh vẽ con cừu phẳng. */
export const coKhoi = () => !!khoi?.song;
export const khiDoiKhung = f => khoi?.khiSong.push(f);

export class ConCuu {
  constructor(o) { this.d = new DangCuu(o); this.lat = false; this.khung = o?.khung || KHUNG; this.giu = {}; this.moCu = [0, 0]; this.im = 9; this.B = [0, 0]; this.u = 1; }
  nhin(vt) { this.d.vt = vt; this.d.V = gocNhin(vt); }
  /* gốc con cừu nằm ở x, y; u là một phần trăm đơn vị, giống con cừu phẳng */
  dat(x, y, u, lat = false) { this.B = [x, y]; this.u = u; this.lat = lat; }
  ra(p) { const q = chieu(p, this.d.V), k = 100 * this.u; return [this.B[0] + q[0] * k * (this.lat ? -1 : 1), this.B[1] + q[1] * k, q[2]]; }
  vao([x, y]) { const k = 100 * this.u; return [(x - this.B[0]) / k * (this.lat ? -1 : 1), (y - this.B[1]) / k]; }
  /* chỗ trên màn hình của mặt đất dưới chân, để đặt cỏ, sàn, bóng */
  get dat_() { return this.ra([0, DAT, 0])[1]; }
  buoc(s, dt, o = {}) { this.im += dt; if (Math.hypot(s.mo[0] - this.moCu[0], s.mo[1] - this.moCu[1]) > 3) { if (this.moCu[0]) this.im = 0; this.moCu = [...s.mo]; } this.d.buoc(dt, { tro: this.vao(s.mo).map(v => kep(v, -4, 6)), moi: this.im < 1.6 && !s.nho, ...o }); }
  san(tinh) { if (!this.d.B.length) this.d.buoc(.001, { tinh }); }
  /* o như CuuKhoi.ve. Khung hình đi theo con cừu, nó đứng xa gốc cũng không bị xén */
  ve(s, o) {
    const { c } = s, [w, h, kx0, ky] = o.khung || this.khung, kx = kx0 + chieu([this.d.goc || 0, 0, 0], this.d.V)[0], k = 100 * this.u, t = Math.min(k * s.D, 2600 / w), [pw, ph] = khoi.ve(t, this.d, { lat: this.lat, ...o, khung: [w, h, kx, ky] }), x = this.B[0] + (kx - w / 2) * k, y = this.B[1] + (-ky - h / 2) * k;
    c.save(); if (this.lat) { c.translate(this.B[0] * 2, 0); c.scale(-1, 1); } c.drawImage(khoi.cv, 0, 0, pw, ph, x, y, pw / t * k, ph / t * k); c.restore();
  }
  /* chỗ đang rút len, tính trên màn hình */
  rut(tru, dt, ra = .13) { return this.ra(khoi.daRa(khoi.choRut(this.giu, tru, dt), this.d.B, ra)); }
  /* một chỗ trên thân: hàng S, góc m */
  da(S, m, ra = .06) { const q = khoi.choHang(S, m); return this.ra(khoi.daRa(q, this.d.B, ra)); }
  /* chỗ da gần con trỏ nhất, tính lúc đứng yên */
  tim([x, y]) { let g = null, d = 1e9; for (const q of khoi.H.rut) { const p = this.ra(khoi.daRa(q, this.d.B, 0)), e = (p[0] - x) ** 2 + (p[1] - y) ** 2 - p[2] * 40; if (e < d) { d = e; g = q; } } return g.p; }
  xuong(ten, p) { return this.ra(qua(this.d.B[X[ten]], p)); }
  mom() { return this.xuong('dau', [-2.16, .5, 0]); }
  dinhDau() { return this.xuong('dau', [-1.5, 1.35, 0]); }
  /* bóng dưới thân và dưới từng móng, nắng từ trên bên trái */
  bong(c, { mau = '20,14,54', a = .6, rx = 200, ry = 40, x = 30, chan = true } = {}) {
    const u = this.u, y = this.dat_; const dom = (X, Y, rx, ry, a) => { a = Math.max(0, a); c.save(); c.translate(X, Y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, rx * .1, 0, 0, rx); g.addColorStop(0, `rgba(${mau},${a})`); g.addColorStop(.35, `rgba(${mau},${a * .72})`); g.addColorStop(.7, `rgba(${mau},${a * .2})`); g.addColorStop(1, `rgba(${mau},0)`); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); };
    const t = this.ra([(this.d.B[0] ? (qua(this.d.B[0], [.85, .05, 0])[0] + qua(this.d.B[1], [-.5, .05, 0])[0]) / 2 : 0), DAT, 0]); dom(t[0] + x * u, y + 6 * u, rx * u, ry * u, a); if (chan) for (const m of this.d.moc) { const p = this.ra([m.x - .03, DAT, m.z]); dom(p[0] + 6 * u, p[1] + 1, 25 * u, 8 * u, a * 1.2 * (1 - kep(m.y * 5))); }
  }
}

/* Hơi thở ra khói lúc lạnh, vẽ sẵn một đám mềm */
const mem = Object.assign(document.createElement('canvas'), { width: 96, height: 96 }); { const g = mem.getContext('2d'), h = g.createRadialGradient(48, 48, 0, 48, 48, 48); h.addColorStop(0, 'rgba(255,255,255,.6)'); h.addColorStop(.5, 'rgba(255,255,255,.26)'); h.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = h; g.fillRect(0, 0, 96, 96); }
export const damMem = (c, x, y, r, a) => { c.globalAlpha = kep(a); c.drawImage(mem, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
export class KhoiTho {
  constructor() { this.ds = []; this.cho = 0; }
  buoc(dt, con, lanh) { if (lanh > .1 && con.d.tho < -.2 && (this.cho -= dt) < 0) { this.cho = .13; this.ds.push({ p: qua(con.d.B[4], [-2.2, .46, 0]), h: this.huong(con), b: 0, x: Math.random() }); } this.ds = this.ds.filter(q => (q.b += dt) < 1.5); }
  /* hơi bay theo hướng mõm đang chỉ */
  huong(con) { const m = con.mom(), d = con.xuong('dau', [-1.42, .86, 0]), k = Math.max(20 * con.u, Math.hypot(m[0] - d[0], m[1] - d[1])); return [(m[0] - d[0]) / k, (m[1] - d[1]) / k]; }
  ve(c, con, a = .55) { const u = con.u; for (const m of this.ds) { const p = con.ra(m.p), f = m.b / 1.5, q = (10 + f ** .6 * (44 + m.x * 24)) * u; damMem(c, p[0] + m.h[0] * q, p[1] + m.h[1] * q * .5 - f * f * (30 + m.x * 16) * u, (9 + f * 26) * u, a * Math.sin(f * PI) ** .8); } }
}

/* Phông liền sàn của các cảnh dưới: cùng màu nền, sáng ở trên bên trái, chân tường cong mềm vào sàn */
export function phong(s, mau, y, { sang = .22, toi = .20, x = .3 } = {}) {
  const { c, W, H } = s; let g = c.createRadialGradient(W * x, H * .12, 0, W * x, H * .12, Math.max(W, H) * .95); g.addColorStop(0, `rgba(255,255,255,${sang})`); g.addColorStop(.6, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  g = c.createLinearGradient(0, y - H * .10, 0, H); g.addColorStop(0, `rgba(${mau},0)`); g.addColorStop(.30, `rgba(${mau},${toi})`); g.addColorStop(.55, `rgba(${mau},${toi * .55})`); g.addColorStop(1, `rgba(${mau},${toi * 1.1})`); c.fillStyle = g; c.fillRect(0, y - H * .10, W, H);
}
export { DAT, em };
