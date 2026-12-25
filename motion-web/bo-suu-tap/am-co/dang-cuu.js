/* Dáng của con cừu có khối: xương, chân bám đất, và tính nết. Mỗi khúc có lò xo riêng nên mắt đi trước, đầu theo sau, cổ rồi tới vai, tai và lông tới trễ nhất. */
import { KHOP, CHAN, X, nhan, qua, xoay, dat, huongNhin } from './cuu-khoi.js';
const { sin, cos, min, max, abs, hypot, PI, exp, sqrt, atan2, random } = Math, kep = (x, a = 0, b = 1) => min(b, max(a, x)), em = x => { x = kep(x); return x * x * (3 - 2 * x); }, tron = (a, b, f) => a + (b - a) * f, ngau = (a, b) => a + random() * (b - a);
const chuan = a => { const l = hypot(...a) || 1; return a.map(v => v / l); }, cheo = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], tru3 = (a, b) => a.map((v, i) => v - b[i]), cham = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], dai = a => hypot(...a);
class Lo { constructor(x = 0) { this.x = x; this.v = 0; } di(m, w, z, dt) { this.v += ((m - this.x) * w * w - 2 * z * w * this.v) * dt; this.x += this.v * dt; return this.x; } }
/* phép xoay ngắn nhất đưa hướng a về hướng b */
const nga = (a, b) => { const x = cheo(a, b), c = cham(a, b), k = 1 / (1 + c), [p, q, r] = x; return new Float32Array([c + p * p * k, p * q * k + r, p * r * k - q, 0, p * q * k - r, c + q * q * k, q * r * k + p, 0, p * r * k + q, q * r * k - p, c + r * r * k, 0, 0, 0, 0, 1]); };
const nguoc = (m, d) => [m[0] * d[0] + m[1] * d[1] + m[2] * d[2], m[4] * d[0] + m[5] * d[1] + m[6] * d[2], m[8] * d[0] + m[9] * d[1] + m[10] * d[2]];
const MAT = [1, -1].map(z => { const f = chuan([-1, -.1, z * .3]), s = chuan(cheo(f, [0, 1, 0])), u = cheo(s, f); return { g: [-1.715, .955, z * .132], f, s, u, z }; });
const moc = CHAN.map(c => [c[3][0], c[3][2]]);

export class DangCuu {
  constructor() {
    this.t = 0; this.l = {}; this.B = []; this.lac = [0, 0, 0]; this.keo = [0, 0, 0]; this.mat = MAT.map(() => ({})); this.F = this.Fn = this.Fc = 0; this.met = 0; this.cong = 0; this.tha = 9; this.rung = 9; this.pha = 0; this.gX = 0; this.tho = 0; this.con = .27; this.mieng = [0, 0, 0, 0];
    this.moc = moc.map(([x, z]) => ({ x, z, y: 0, nghieng: 0, b: 9, tx: x, tz: z, nghi: 0 })); this.the = { x: 0, z: 0, nghi: -1 }; this.hTai = [1.1, 2.3]; this.vay = [9, 9]; this.hDuoi = 1.9; this.duoiB = 9; this.hThe = 1; this.chop = 1.4; this.nhin = [0, 0]; this.rr = 0; this.hLanh = .5; this.lanhB = 9;
    this.bai = [['khach', .9], ['len', 1.4], ['xa', 1.1], ['nhai', 2.1], ['len', 1.2]]; this.viec = 'khach'; this.con_ = 1.1; this.truoc = '';
  }
  lo(k, m, w, z, dt) { return (this.l[k] ??= new Lo(this.tinh ? m : 0)).di(m, w, z, dt); }

  /* o: { toc: tốc độ kéo (phân một giây), giu: đang cầm khăn, lanh: 0 tới 1, tro: chỗ con trỏ, vong: chỗ cái vòng sắt, moi: trỏ vừa nhúc nhích, tinh } */
  buoc(dt, o) {
    const rg = o.hep ? .35 : 1, T = this.tinh = o.tinh, s = T ? 0 : 1; this.t += dt; const t = this.t, lanh = em(o.lanh);
    /* lực kéo: giật thì nhanh, gồng thì chậm hơn */
    const luc = T ? 0 : kep(o.toc / 58) * .92 + (o.giu && this.cong > 3 ? .34 + .16 * sin(t * 2.3 + sin(t * 1.1) * 1.6) + (sin(t * 1.7) > .93 ? .3 : 0) : 0), F0 = this.F; this.Fn += (luc - this.Fn) * (1 - exp(-20 * dt)); this.Fc += (luc - this.Fc) * (1 - exp(-3.6 * dt)); this.F = this.lo('F', luc, 9, .9, dt); const F = kep(this.F, 0, 1.1), giat = kep(this.Fn - this.Fc, -1, 1);
    if (o.toc > 6) { this.cong += o.toc * dt; this.met = min(1, this.met + dt * .5); } else this.met *= exp(-dt * .35);
    if (this.cong > 6 && !o.giu && o.toc < 12 && s) { this.tha = 0; this.bai = [['khach', 1.3], ['nhai', 1.5], ['len', 1.4]]; this.con_ = 0; this.hThe = .5; this.rung = this.cong > 14 ? -.62 : 9; this.cong = 0; } if (!o.giu && o.toc < 1) this.cong = 0; this.tha += dt; if (this.rung < 5) this.rung += dt;
    const ban = F > .12 || this.tha < 2.6, rf = this.rung / 1.05, re = rf > 0 && rf < 1 ? min(1, rf * 5) * (1 - rf) ** 1.15 : 0, rp = this.rung * 2 * PI * 6.1;

    /* tính nết: nhìn khách, ngó sợi len, ngó xa, nhai. Không việc nào lặp liền nhau */
    if (s && !ban) { this.con_ -= dt; if (this.con_ < 0) { const b = this.bai.shift() || (() => { let v; do v = ['khach', 'len', 'xa', 'nhai', 'tro', 'len'][random() * 6 | 0]; while (v == this.viec); return [v, ngau(1.3, 3.1)]; })(); [this.viec, this.con_] = b; if (this.viec == 'xa') this.vay[0] = 0; if (abs(random()) < .6) this.chop = min(this.chop, .05); } }
    let viec = T ? 'khach' : this.viec; if (s && o.moi && !ban) viec = 'tro'; if (F > .12) viec = 'gong'; else if (this.tha < 2.6 && s) viec = this.tha < .55 ? 'hut' : this.rung < 1.05 ? 'rung' : 'len';
    const YV = PI / 2 - .5, V = { khach: [YV - .10, -.02, .05], len: [YV + .74 - .5 * em((o.trui - .55) / .3), .30, -.12], xa: [.38, -.10, 0], nhai: [YV - .34, .03, .02], tro: [YV - .2 + (o.tro[0] + 1.4) * .16, .06 + (o.tro[1] + .8) * .12, 0], gong: [(o.hep ? 1.2 : .80) + giat * .5, .20 + .10 * F, .14], hut: [.5, -.16, 0], rung: [.75, .28, 0] }[viec];

    /* dồn trọng tâm: thỉnh thoảng đổi chân trụ, chân sau kia co hờ lên mũi móng */
    if (s && !ban) { this.hThe -= dt; if (this.hThe < 0) { this.hThe = ngau(2.4, 4.6); const n = this.the.nghi < 0 ? (random() < .6 ? 2 : 3) : random() < .55 ? -1 : 5 - this.the.nghi; this.the = { x: (this.the.x > 0 ? -1 : 1) * ngau(.045, .08), z: n < 0 ? ngau(-.03, .03) : n == 2 ? -.11 : .11, nghi: n }; } } else if (ban) this.the = { x: 0, z: 0, nghi: -1 }; if (T) this.the = { x: 0, z: -.05, nghi: 2 };
    this.pha += dt * 2 * PI * (.27 + .06 * sin(t * .37) + this.met * .75 + (F > .2 ? .25 : 0)); const tho = s * sin(this.pha + .45 * sin(this.pha)) * (1 + this.met * .7) * (F > .5 ? .45 : 1); this.tho = tho;
    /* lạnh thì run từng cơn */
    this.hLanh -= dt; if (this.hLanh < 0) { this.lanhB = 0; this.hLanh = ngau(1.5, 2.9) - lanh * .5; } this.lanhB += dt; const ru = s * lanh * em(this.lanhB / .1) * em((.95 - this.lanhB) / .4) * (ban ? .35 : 1), rn = sin(t * 71) * ru * 1.6, gn = s * F * (sin(t * 53) * .6 + sin(t * 37) * .4);

    /* chân: giữ chỗ dưới đất, trượt khi bị lôi, lệch quá thì bước */
    this.gX += ((F > .25 ? -.13 * F * rg : 0) - this.gX) * (1 - exp(-(F > .25 ? 1.6 : 5) * dt)); const dang = this.moc.some(m => m.b < 1);
    this.moc.forEach((m, i) => {
      const c = moc[i], dx = c[0] + this.gX * (i < 2 ? 1.25 : .7) + (F > .3 ? (i < 2 ? -.05 : .06) : 0) + (i % 2 ? .012 : -.012), dz = c[1]; if (T) { m.x = c[0] + (i % 2 ? .05 : 0); m.z = c[1]; m.y = 0; m.nghi = i == 2 ? 1 : 0; return; }
      if (m.b < 1) { m.b += dt / m.lau; const f = kep(m.b), e = em(f); m.x = tron(m.x0, m.tx, e); m.z = tron(m.z0, m.tz, e); m.y = sin(PI * f ** .8) * m.cao; m.nghieng = sin(PI * f) * .75; if (m.b >= 1) { m.y = m.nghieng = 0; this.dam = .02; } } else {
        if (F > .15 && o.toc > 10) m.x += kep(o.toc / 90) * .30 * dt * (.35 + .65 * max(0, sin(t * 9 + i * 1.7)));
        const lech = hypot(m.x - dx, m.z - dz), ngu = F > .15 ? .085 : .045; if (lech > ngu && !this.moc.some((q, j) => q.b < .62 && j != i) && (!dang || F > .3 || this.tha < 1)) Object.assign(m, { b: 0, x0: m.x, z0: m.z, tx: dx + ngau(-.018, .018), tz: dz, lau: F > .15 ? .2 : .27, cao: F > .15 ? .09 : .13 });
        m.nghi += ((this.the.nghi == i ? 1 : 0) - m.nghi) * (1 - exp(-6 * dt));
      }
    });
    this.dam = (this.dam || 0) * exp(-9 * dt); const nhac = [0, 0]; this.moc.forEach((m, i) => { if (m.b < 1) nhac[i < 2 ? 0 : 1] += (i % 2 ? 1 : -1) * sin(PI * kep(m.b)); });

    /* thân: hông và ngực đuổi theo đích với độ nặng khác nhau */
    const px = this.the.x - .17 * F * rg + this.gX * .55, hut = this.tha < .5 && s ? -.13 * sin(PI * this.tha / .5) : 0, pz = this.the.z;
    const hx = this.lo('hx', px + hut, 7, .62, dt) + .13 * max(0, giat) + gn * .004, nx = this.lo('nx', px * 1.18 + hut * 1.25, 5.8, .58, dt) + .085 * max(0, giat) + gn * .005 + rn * .005, hy = this.lo('hy', -.075 * F - abs(pz) * .16 - this.dam, 9, .6, dt), ny = this.lo('ny', -.155 * F - this.dam * .8 + (this.tha < .4 && s ? .03 : 0), 8, .55, dt) + tho * .007, hz = this.lo('hz', pz + nhac[1] * -.045, 5, .8, dt), nz = this.lo('nz', pz * .5 + nhac[0] * -.045, 5.5, .8, dt), hr = this.lo('hr', pz * 1.25, 5, .75, dt) + re * .17 * sin(rp - .9) + rn * .006, nr = this.lo('nr', pz * .35, 5, .75, dt) + re * .20 * sin(rp) + rn * .012;
    const dy = (ny - hy) / 1.35, cy = this.lo('cy', (V[0] - .9) * .10, 3.4, .85, dt), hyw = this.lo('hyw', -(V[0] - .9) * .03, 3, .9, dt);
    const Rh = xoay(hyw, dy * .8 + .03 * F, hr), Rn = xoay(cy, dy + .04 * F - tho * .006, nr), ph = [KHOP.hong[0] + hx, KHOP.hong[1] + hy, hz], pn = [KHOP.nguc[0] + nx, KHOP.nguc[1] + ny, nz], B = this.B; B[0] = dat(ph, Rh, KHOP.hong); B[1] = dat(pn, Rn, KHOP.nguc);

    /* cổ và đầu */
    const nhai = viec == 'nhai' && s ? em(this.con_ / .3) : 0, np = t * 2 * PI * 1.35, Y = V[0] - cy, ngang = [.24, .28, .48];
    const y1 = this.lo('y1', Y * ngang[0], 5.2, .78, dt), y2 = this.lo('y2', Y * ngang[1], 6.4, .74, dt), y3 = this.lo('y3', Y * ngang[2], 8.4, .7, dt), z1 = this.lo('z1', V[1] * .5 + .20 * F, 5.4, .7, dt), z2 = this.lo('z2', V[1] * .25 - .06 * F, 6.5, .66, dt), z3 = this.lo('z3', V[1] * .5 - .16, 8.6, .62, dt), x3 = this.lo('x3', V[2] * 1.4 + (viec == 'tro' ? .08 : 0), 6.5, .7, dt);
    const lamTho = -tho * .012, dai1 = -.05 * F * rg, R1 = nhan(Rn, xoay(y1, z1 + lamTho, re * .12 * sin(rp + .4))), g1 = qua(B[1], KHOP.co1); B[2] = dat([g1[0] + dai1, g1[1], g1[2]], R1, KHOP.co1); const R2 = nhan(R1, xoay(y2, z2, re * .16 * sin(rp + .8))); B[3] = dat(qua(B[2], KHOP.co2), R2, KHOP.co2);
    const R3 = nhan(R2, xoay(y3 + rn * .012, z3 + rn * .010 + nhai * sin(np + .5) * .012, x3 + re * .34 * sin(rp + 1.3))); B[4] = dat(qua(B[3], KHOP.dau), R3, KHOP.dau); const ha = this.lo('ha', (F > .3 ? .16 + .08 * giat : viec == 'hut' ? .12 : 0), 16, .8, dt) + nhai * (.055 + .055 * cos(np)) + ru * .02 * sin(t * 80);
    B[5] = nhan(B[4], dat([KHOP.ham[0], KHOP.ham[1], KHOP.ham[2] + nhai * .022 * sin(np)], xoay(0, ha), KHOP.ham));
    /* tai: kéo lê theo đà quay của đầu, thỉnh thoảng phẩy một bên */
    const vy = this.l.y3.v + this.l.y2.v, vz = this.l.z3.v + this.l.z2.v;
    for (const i of [0, 1]) { const b = i ? -1 : 1; if (s) { this.hTai[i] -= dt; if (this.hTai[i] < 0) { this.vay[i] = 0; this.hTai[i] = ngau(1.3, 4.4); } } this.vay[i] += dt; const v = this.vay[i], ph_ = v < .42 ? sin(v / .21 * 2 * PI) * (1 - v / .42) * 1.0 : 0, cup = this.lo('tx' + i, -b * (.10 + .30 * F + .16 * lanh) - vz * .035 * b + re * .75 * sin(rp + 2 + i), 15, .34, dt), sau = this.lo('ty' + i, b * (.12 + .60 * F - (viec == 'len' ? .1 : 0)) - vy * .05, 13, .36, dt); B[X.taiT + i] = nhan(B[4], dat(i ? KHOP.taiP : KHOP.taiT, xoay(sau + b * ph_ * .38, 0, -cup + -b * ph_ * .42), i ? KHOP.taiP : KHOP.taiT)); }
    /* đuôi: phẩy từng chặp rồi thôi */
    if (s) { this.hDuoi -= dt; if (this.hDuoi < 0) { this.duoiB = 0; this.hDuoi = ngau(2.6, 6.5); } } this.duoiB += dt; const dq = this.duoiB < .8 ? sin(this.duoiB * 2 * PI * 4.6) * (1 - this.duoiB / .8) : 0; B[8] = nhan(B[0], dat(KHOP.duoi, xoay(this.lo('dy', dq * .75 + re * .8 * sin(rp - 1.8), 24, .5, dt), this.lo('dz', -.35 * F + (viec == 'hut' ? .5 : 0), 9, .5, dt)), KHOP.duoi));

    /* chân: hai khúc trên tính ngược từ chỗ móng */
    this.moc.forEach((m, i) => {
      const [S, E, C, H] = CHAN[i], cha = B[i < 2 ? 1 : 0], sau = i > 1, k = X.chan + i * 4, S1 = qua(cha, S), ng = m.nghieng * (sau ? .55 : -.95) + m.nghi * .44, H1 = [m.x - m.nghi * .035, H[1] + m.y + m.nghi * .045, m.z], v = tru3(C, H), nv = (S1[0] - H1[0] - (S[0] - H[0])) * (sau ? -.28 : -.5), a = nv - ng, c = cos(a), d = sin(a); let C1 = [H1[0] + v[0] * c - v[1] * d, H1[1] + v[0] * d + v[1] * c, H1[2] + v[2] + (S1[2] - S[2] - (H1[2] - H[2])) * .4]; const L1 = dai(tru3(E, S)), L2 = dai(tru3(C, E)); let w = tru3(C1, S1), D = dai(w); const M = (L1 + L2) * .997; if (D > M) { C1 = S1.map((q, j) => q + w[j] * M / D); w = tru3(C1, S1); D = M; }
      const q = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = sqrt(max(0, L1 * L1 - q * q)), n = w.map(e => e / D), vu = chuan([-n[1] * (sau ? -1 : 1) , n[0] * (sau ? -1 : 1), 0]), E1 = S1.map((e, j) => e + n[j] * q + vu[j] * h);
      B[k] = dat(S1, nga(chuan(tru3(E, S)), chuan(tru3(E1, S1))), S); B[k + 1] = dat(E1, nga(chuan(tru3(C, E)), chuan(tru3(C1, E1))), E); B[k + 2] = dat(C1, nga(chuan(tru3(H, C)), chuan(tru3(H1, C1))), C); B[k + 3] = dat(H1, xoay(0, m.nghieng * -.9 * (sau ? 1 : 1) - m.nghi * -.58), H); m.H1 = H1;
    });

    /* mắt: liếc trước khi quay đầu */
    this.chop -= dt; if (this.chop < -.13) this.chop = random() < .18 ? .12 : ngau(1.6, 4.6); const nh = this.chop < 0 && s ? sin(PI * -this.chop / .13) : 0; const ngo = { khach: [-.2, .2, 9], nhai: [-1.2, -.6, 9], tro: [o.tro[0], -o.tro[1], 3.2], len: [o.vong[0], -o.vong[1], .9], gong: [o.vong[0], -o.vong[1], 1.2], hut: [-6, 0, 2], rung: [-3, -2, 5], xa: [-9, 1.2, .5] }[viec], g = nguoc(huongNhin, ngo);
    const moTo = this.lo('mt', viec == 'rung' ? -.35 : viec == 'gong' ? .34 + max(0, giat) * .9 - F * .10 : viec == 'hut' ? 1.0 : viec == 'len' && this.tha < 3.5 ? .85 : tron(.36, .82, em(lanh * 1.3)), 15, .75, dt), duoi = this.lo('md', viec == 'rung' ? -.12 : -.78 + .42 * F, 12, .8, dt), chau = this.lo('ch', F > .15 ? .22 : lanh > .4 ? -.24 : .13, 8, .8, dt); this.con = this.lo('con', .27 + (viec == 'hut' ? -.06 : 0) + lanh * .02, 8, .8, dt);
    MAT.forEach((m, i) => { const M = nhan(B[4], new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ...m.g, 1])), goc = [M[12], M[13], M[14]]; let d = chuan(nguoc(M, tru3(g, goc))), a = kep(atan2(cham(d, m.s), max(.15, cham(d, m.f))), -.52, .52), b = kep(atan2(cham(d, m.u), max(.25, cham(d, m.f))), -.42, .42); if (!i) { const r = T ? 1 : 1 - exp(-22 * dt); this.nhin[0] += (a - this.nhin[0]) * r; this.nhin[1] += (b - this.nhin[1]) * r; } a = this.nhin[0]; b = this.nhin[1]; const q = this.mat[i], tr = moTo + b * .5 - nh * (moTo + b * .5 + .62), e = m.z * chau, up = m.u.map((v, j) => v * cos(e) + m.s[j] * sin(e)); q.M = M; q.nhin = chuan(m.f.map((v, j) => v + m.s[j] * Math.tan(a) + m.u[j] * Math.tan(b))); q.tren = up.map((v, j) => v * cos(tr) - m.f[j] * sin(tr)); q.duoi = m.u.map((v, j) => -v * cos(duoi) + m.f[j] * sin(duoi)); });
    this.mieng = [this.lo('mc', viec == 'gong' ? -.30 : lanh > .4 ? -.12 : viec == 'khach' || viec == 'tro' ? .16 : .02, 8, .8, dt), this.lo('mo', viec == 'gong' ? .035 + .02 * giat : viec == 'hut' ? .055 : 0, 14, .7, dt), ru, 0];
    /* lông và mỡ tới trễ một nhịp */
    const vl = [-(this.l.nx.v + this.l.hx.v) * .035 - giat * .02, -(this.l.ny.v + this.l.hy.v) * .05, 0]; this.lac = [this.lo('l0', vl[0] + re * .05 * sin(rp - 1.5), 21, .22, dt), this.lo('l1', vl[1] + re * .035 * sin(rp * 2 - 1), 23, .22, dt), 0]; this.nguon = { F, giat, viec };
  }
}
