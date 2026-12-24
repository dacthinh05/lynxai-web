/* Ánh sáng trên lụa sa tanh. Lấy mặt vải từ vai.js, tô bóng từng điểm rồi vẽ thành lưới chuyển màu SVG có hạt sợi. */
import { K } from './do-nghe.js';
import { nep } from '../bo-suu-tap/lua-ben-tam/vai.js';
/* khung: tham số nep. den: hướng đèn. mau: các màu sợi, mỗi màu ra một chuỗi SVG. bong: độ bóng. */
export function lua(khung, { den = [-.62, -.66, .50], mau, bong: doBong = 1, sang: phoi = 1.12, toi = 8 }) {
    const { W, H } = khung, { h, na, nb, a0, b0, da, db, C, N, S, lay } = nep(khung);
    const mo = (g, r) => {
      const chay = (v, n, m, buoc, nhay, w) => {
        for (let l = 0; l < 3; l++) for (let i = 0; i < n; i++) {
          const d = new Float32Array(m), o = i * nhay; let t = 0;
          for (let k = -w; k <= w; k++) t += v[o + K.kep(k, 0, m - 1) * buoc];
          for (let k = 0; k < m; k++) { d[k] = t / (2 * w + 1); t += v[o + Math.min(m - 1, k + w + 1) * buoc] - v[o + Math.max(0, k - w) * buoc]; }
          for (let k = 0; k < m; k++) v[o + k * buoc] = d[k];
        }
      };
      const v = g.slice(); chay(v, na, nb, 1, nb, Math.max(1, Math.round(r / db))); chay(v, nb, na, nb, 1, Math.max(1, Math.round(r / da))); return v;
    };
    const h40 = mo(h, 44), h10 = mo(h, 11);

    /* Tô bóng một điểm: tán xạ, hai độ bóng của sa tanh, ánh hắt, khe tối, bóng đổ của nếp cao lên nếp thấp. */
    const vai = () => {
      const d = Math.hypot(...den), L = den.map(x => x / d), La = L[0] * C + L[1] * N, Lb = -L[0] * N + L[1] * C, Lz = L[2];
      const nua = Math.hypot(La, Lb, Lz + 1), Ha = La / nua, Hb = Lb / nua, Hz = (Lz + 1) / nua, ngang = Math.hypot(La, Lb), doc = Lz / ngang;
      const ra = mau.map(() => new Uint8ClampedArray(na * nb * 3));
      for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) {
        const k = i * nb + j, x = -(lay(i + 1, j) - lay(i - 1, j)) * S / (2 * da), y = -(lay(i, j + 1) - lay(i, j - 1)) * S / (2 * db), l = 1 / Math.hypot(x, y, 1);
        const nl = Math.max(0, (x * La + y * Lb + Lz) * l), nh1 = Math.max(0, (x * Ha + y * Hb + Hz) * l), hat = Math.max(0, (-x * La * .8 - y * Lb * .8 + .5) * l / 1.05);
        let che = 0;
        for (let m = 1; m <= 14; m++) { const s = m * m * 1.5 + 4, c = (lay(i + La / ngang * s / da, j + Lb / ngang * s / db) - h[k]) * S - s * doc; che = Math.max(che, c / (6 + s * .32)); }
        const sang = 1 - K.em(0, 1, che), ke = K.kep(1 + (h[k] - h40[k]) * toi, .05, 1.12) * K.kep(1 + (h[k] - h10[k]) * 11, .4, 1.1);
        const tan = (.018 + .60 * nl ** 1.6 * (.12 + .88 * sang) + .07 * hat ** 2) * ke;
        const b1 = nh1 ** 7 * .20 * (.1 + .9 * sang), b2 = nh1 ** 38 * .62 * sang, b3 = hat ** 18 * .07, kk = Math.min(1, ke), bong = (b1 + b2 + b3) * kk * doBong;
        mau.forEach((m, t) => {
          for (let q = 0; q < 3; q++) {
            const v = phoi * (m[q] * 1.75 * tan ** (.95 + .1 * q) + bong * Math.sqrt(m[q]) * [1, .97, .9][q]);
            ra[t][k * 3 + q] = K.phim(v);
          }
        });
      }
      return ra;
    };
    const buc = rgb => {
      const [dn, o] = K.luoi({ x0: a0, y0: b0, dx: da, dy: db, nx: na, ny: nb, rgb });
      return K.svg(`<defs>${dn}
<filter id="muot" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation="5 .6"/></filter>
<filter id="soi" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".035 .62" numOctaves="2" seed="4" result="a"/><feColorMatrix in="a" values="1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 1" result="n"/>
<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="9" result="c"/><feColorMatrix in="c" values="1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 1" result="m"/>
<feComposite in="SourceGraphic" in2="n" operator="arithmetic" k1=".42" k2=".79" result="p"/><feComposite in="p" in2="m" operator="arithmetic" k1=".5" k2=".75" k3=".035" k4="-.0175"/></filter></defs>
<g filter="url(#soi)"><g transform="matrix(${C} ${N} ${-N} ${C} 0 0)"><g filter="url(#muot)">${o}</g></g></g>`, W, H);
    };

    return vai().map(buc);
}
