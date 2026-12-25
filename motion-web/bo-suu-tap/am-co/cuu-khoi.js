/* Con cừu có khối của màn đầu. Hình dựng bằng công thức lúc mở trang: một lớp da liền gắn vào 25 khúc xương, quần và lông mặc bên ngoài.
   Trục x: đầu ở phía âm. y đi lên. z về phía người xem. Một đơn vị bằng 100 điểm của con cừu cũ. */
import { MAU } from './tiem.js';
const { min, max, abs, sqrt, exp, sin, cos, atan2, floor, hypot, PI } = Math, kep = (x, a = 0, b = 1) => min(b, max(a, x)), em = x => { x = kep(x); return x * x * (3 - 2 * x); };
export const DAT = -1.55, HANG = 34, X = { hong: 0, nguc: 1, co1: 2, co2: 3, dau: 4, ham: 5, taiT: 6, taiP: 7, duoi: 8, chan: 9 };
/* khớp lúc đứng yên: bốn chân theo thứ tự trước gần, trước xa, sau gần, sau xa */
export const KHOP = { hong: [.85, .05, 0], nguc: [-.5, .05, 0], co1: [-.92, .24, 0], co2: [-1.18, .56, 0], dau: [-1.42, .86, 0], ham: [-1.5, .76, 0], taiT: [-1.42, 1.0, .19], taiP: [-1.42, 1.0, -.19], duoi: [1.33, .2, 0] };
export const CHAN = [1, -1, 1, -1].map((z, i) => i < 2 ? [[-.74, -.2, z * .27], [-.56, -.62, z * .27], [-.7, -1.03, z * .255], [-.72, -1.4, z * .25]] : [[.8, -.1, z * .26], [.6, -.56, z * .29], [.97, -.98, z * .265], [.9, -1.4, z * .26]]);
const chuan = a => { const l = hypot(...a) || 1; return a.map(v => v / l); };
/* khối: { x: xương (-1 là thân, chia cho ngực và hông), k: độ hòa, den: lông ngắn sẫm, len: có mọc len } */
const non = (x, k, den, len, a, b, ra, rb) => ({ x, k, den, len, a, ba: b.map((v, i) => v - a[i]), l2: b.reduce((s, v, i) => s + (v - a[i]) ** 2, 0), ra, rb }), trung = (x, k, den, len, c, r, u = [1, 0, 0], v = [0, 1, 0], w = [0, 0, 1]) => ({ x, k, den, len, c, r, u, v, w });
const KHOI = [
  trung(-1, .1, 0, 1, [-.36, .02, 0], [.82, .63, .52]), trung(-1, .3, 0, 1, [.36, -.03, 0], [.74, .59, .53]), trung(-1, .25, 0, 1, [.84, .04, 0], [.53, .55, .46]), non(-1, .18, 0, 1, [-.6, .42, 0], [.9, .4, 0], .16, .15),
  non(X.co1, .28, 0, 1, [-.86, .16, 0], [-1.16, .55, 0], .4, .3), non(X.co2, .16, 0, 1, [-1.16, .55, 0], [-1.4, .84, 0], .285, .215),
  ...CHAN.flatMap((c, i) => i < 2
    ? [non(X.chan + i * 4, .16, 0, 1, c[0], c[1], .27, .15), non(X.chan + i * 4 + 1, .08, .75, .15, c[1], c[2], .135, .083), non(X.chan + i * 4 + 2, .05, 1, 0, c[2], c[3], .087, .066)]
    : [non(X.chan + i * 4, .18, 0, 1, c[0], c[1], .36, .22), non(X.chan + i * 4 + 1, .1, .6, .25, c[1], c[2], .19, .085), non(X.chan + i * 4 + 2, .05, 1, 0, c[2], c[3], .09, .068)]),
  ...CHAN.map((c, i) => non(X.chan + i * 4 + 3, .04, 1, 0, c[3], [c[3][0] - .045, -1.5, c[3][2]], .078, .102)),
  trung(X.dau, .1, 1, 0, [-1.56, .92, 0], [.27, .245, .215]), non(X.dau, .1, 1, 0, [-1.66, .85, 0], [-1.98, .62, 0], .19, .128), trung(X.dau, .07, 1, 0, [-2.045, .6, 0], [.085, .088, .112]), non(X.ham, .06, 1, 0, [-1.56, .74, 0], [-1.93, .5, 0], .14, .082),
  trung(X.dau, .08, 1, 0, [-1.66, 1.02, .12], [.12, .09, .1]), trung(X.dau, .08, 1, 0, [-1.66, 1.02, -.12], [.12, .09, .1]),
  ...[1, -1].map(z => { const u = chuan([.12, -.2, z]), w = chuan([-1, .25, z * .17]); const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]]; return trung(z > 0 ? X.taiT : X.taiP, .05, 1, 0, [-1.385, .945, z * .43], [.29, .122, .046], u, v, w); }),
  non(X.duoi, .08, 0, 0, [1.3, .22, 0], [1.52, -.04, 0], .1, .075),
];
const cach = (p, x, y, z) => {
  if (p.ba) { const { a, ba } = p, X = x - a[0], Y = y - a[1], Z = z - a[2], t = kep((X * ba[0] + Y * ba[1] + Z * ba[2]) / p.l2); return hypot(X - ba[0] * t, Y - ba[1] * t, Z - ba[2] * t) - p.ra - (p.rb - p.ra) * t; }
  const { c, r, u, v, w } = p, X = x - c[0], Y = y - c[1], Z = z - c[2], a = (X * u[0] + Y * u[1] + Z * u[2]) / r[0], b = (X * v[0] + Y * v[1] + Z * v[2]) / r[1], d = (X * w[0] + Y * w[1] + Z * w[2]) / r[2], k0 = sqrt(a * a + b * b + d * d), k1 = sqrt((a / r[0]) ** 2 + (b / r[1]) ** 2 + (d / r[2]) ** 2); return k1 < 1e-6 ? -min(...r) : k0 * (k0 - 1) / k1;
};
const THANCO = KHOI.filter(p => p.len == 1), sdf = (x, y, z, ds = KHOI) => { let d = 9; for (const p of ds) { const q = cach(p, x, y, z), h = max(p.k - abs(d - q), 0); d = min(d, q) - h * h / (4 * p.k); } return max(d, DAT - y); };
const doc = (x, y, z, ds) => { const e = .006; return chuan([sdf(x + e, y, z, ds) - sdf(x - e, y, z, ds), sdf(x, y + e, z, ds) - sdf(x, y - e, z, ds), sdf(x, y, z + e, ds) - sdf(x, y, z - e, ds)]); };
/* mỗi điểm da nghe theo tối đa bốn khúc xương */
function buoc(x, y, z) {
  const W = new Float32Array(25); let den = 0, len = 0, s = 0; const t = em((x + .5) / 1.3);
  for (const p of KHOI) { const w = exp(-cach(p, x, y, z) * 17); if (p.x < 0) { W[0] += w * t; W[1] += w * (1 - t); } else W[p.x] += w; den += w * p.den; len += w * p.len; s += w; }
  const i = []; for (let q = 0; q < 4; q++) { let m = -1; for (let k = 0; k < 25; k++) if (!i.includes(k) && (m < 0 || W[k] > W[m])) m = k; i.push(m); } const g = i.reduce((a, k) => a + W[k], 0); return { i, w: i.map(k => W[k] / g), den: den / s, len: len / s };
}

/* Hàng lông: đếm từ mông tới cổ. Chỗ cổ gập lên thì các hàng xòe quanh một điểm trên vai. */
const O = [-.72, .86], GOC = .87, TA = .81, D1 = 1.57, D2 = .65, D3 = .42, CAP = 6, TONG = D1 + D2 + D3;
const hangCua = (x, y, z) => {
  let S, up; if (x > .85) { S = CAP * atan2(hypot(y - .05, z), x - .85) / (PI / 2); up = y - .05; } else {
    const a = atan2(-(x - O[0]), -(y - O[1])); let L; if (x >= O[0]) { L = .85 - x; up = y - .05; } else if (a < GOC && y < O[1]) { L = D1 + D2 * a / GOC; up = TA - hypot(x - O[0], y - O[1]); } else { const dx = x - O[0], dy = y - O[1]; L = D1 + D2 + max(0, -dx * cos(GOC) + dy * sin(GOC)); up = TA + dx * sin(GOC) + dy * cos(GOC); }
    S = CAP + (HANG - CAP) * L / TONG;
  } return [S, atan2(abs(z), -up) / PI];
};
const tamHang = S => { if (S < CAP) return null; const L = (S - CAP) / (HANG - CAP) * TONG; if (L < D1) return [[.85 - L, .05], [0, 1]]; const a = min(1, (L - D1) / D2) * GOC, up = [sin(a), cos(a)], d = max(0, L - D1 - D2); return [[O[0] - up[0] * TA - cos(GOC) * d, O[1] - up[1] * TA + sin(GOC) * d], up]; };
export const thuTu = (S, m) => { const h = floor(S); return (h + (h % 2 ? 1 - m : m)) / HANG; };

/* nhường máy giữa chừng để trang không đứng hình lúc mở */
let moc = 0; const kenh = new MessageChannel(), cho = []; kenh.port1.onmessage = () => cho.shift()?.(); const nghi = () => new Promise(x => { cho.push(x); kenh.port2.postMessage(0); }), nhuong = async () => { if (performance.now() - moc > 9) { await nghi(); moc = performance.now(); } };
async function dungHinh() {
  const c = .036, x0 = -2.26, y0 = -1.63, z0 = -.83, nx = 112, ny = 83, nz = 47, F = new Float32Array(nx * ny * nz).fill(9), at = (i, j, k) => i + nx * (j + ny * k);
  for (let K = 0; K < nz; K += 4) for (let J = 0; J < ny; J += 4) { await nhuong(); for (let I = 0; I < nx; I += 4) { const d = sdf(x0 + (I + 1.5) * c, y0 + (J + 1.5) * c, z0 + (K + 1.5) * c), xa = abs(d) > .27; for (let k = K; k < min(nz, K + 4); k++) for (let j = J; j < min(ny, J + 4); j++) for (let i = I; i < min(nx, I + 4); i++) F[at(i, j, k)] = xa ? d : sdf(x0 + i * c, y0 + j * c, z0 + k * c); } }
  const id = new Int32Array(nx * ny * nz).fill(-1), dinh = [], mat = [], G = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], f = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) { await nhuong(); for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let q = 0; q < 8; q++) { f[q] = F[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (f[q] < 0) m |= 1 << q; } if (!m || m == 255) continue; let X = 0, Y = 0, Z = 0, n = 0;
    for (const [a, b] of G) if (f[a] < 0 != f[b] < 0) { const t = f[a] / (f[a] - f[b]); X += (a & 1) + ((b & 1) - (a & 1)) * t; Y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; Z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    let p = [x0 + (i + X / n) * c, y0 + (j + Y / n) * c, z0 + (k + Z / n) * c]; const N = doc(...p), d = kep(sdf(...p), -c, c); p = p.map((v, q) => v - N[q] * d); const b = buoc(...p), s = hangCua(...p), ao = kep(sdf(p[0] + N[0] * .12, p[1] + N[1] * .12, p[2] + N[2] * .12) / .12) * .45 + kep(sdf(p[0] + N[0] * .3, p[1] + N[1] * .3, p[2] + N[2] * .3) / .3) * .55;
    id[at(i, j, k)] = dinh.length / 19; dinh.push(...p, ...N, ao, b.den, b.len, ...s, ...b.i, ...b.w);
  } }
  const mt = (a, b, c, d, nguoc) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; nguoc ? mat.push(a, c, b, b, c, d) : mat.push(a, b, c, b, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = F[at(i, j, k)] < 0; if (o != F[at(i + 1, j, k)] < 0) mt(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j - 1, k)], id[at(i, j, k)], !o); if (o != F[at(i, j + 1, k)] < 0) mt(id[at(i - 1, j, k - 1)], id[at(i, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], o); if (o != F[at(i, j, k + 1)] < 0) mt(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i - 1, j, k)], id[at(i, j, k)], !o); }
  /* lọn lông: mọc trên từng hàng, tuột lần lượt dọc theo hàng */
  let r = 7; const ng = () => (r = r * 16807 % 2147483647) / 2147483647, lon = [], them = (p, N, n, to, xoay) => { const b = buoc(...p); lon.push({ p, N, n, to, xoay, ng: ng(), kieu: lon.length % 4, i: b.i, w: b.w }); };
  for (let h = 0; h < HANG; h++) for (const lop of [0, 1]) {
    await nhuong();
    const S0 = h + .5, tam = tamHang(S0), bk = tam ? (S0 < 24 ? .62 : .36) : .62 * sin(S0 / CAP * PI / 2) + .04, n = max(4, Math.round(2 * PI * bk / .118));
    for (let q = 0; q < n; q++) {
      const S = S0 + (ng() - .5) * .42, g = (q + lop * .5 + (ng() - .5) * .6) / n * 2 * PI, T = tamHang(S) || (S >= CAP ? tam : null); let c0, d; if (T) { c0 = [...T[0], 0]; d = [-cos(g) * T[1][0], -cos(g) * T[1][1], sin(g)]; } else { const f = S / CAP * PI / 2; c0 = [.85, .05, 0]; d = [cos(f), -cos(g) * sin(f), sin(g) * sin(f)]; }
      let t = 1.35; for (let v = 0; v < 40; v++) { const e = sdf(c0[0] + d[0] * t, c0[1] + d[1] * t, c0[2] + d[2] * t, THANCO); t -= e * .8; if (abs(e) < .003 || t < .05) break; }
      const p = c0.map((v, i) => v + d[i] * t); if (p[1] < -.74 || p[0] < -1.5) continue; const N = doc(...p, THANCO);
      them(p, N, thuTu(h + .5, abs(g > PI ? 2 * PI - g : g) / PI), .14 + ng() * .085 + lop * .012, (ng() - .5) * 1.5);
    }
  }
  /* chỏm tóc và cục len ở chót đuôi thì chừa lại */
  for (let i = 0; i < 52; i++) { const a = ng() * 2 * PI, b = sqrt(ng()) * 1.12, N = chuan([-.25 + sin(b) * cos(a) * .95, cos(b), sin(b) * sin(a)]); them([-1.5 + N[0] * .22, 1.0 + N[1] * .2, N[2] * .2], N, 9, .13 + ng() * .05, (ng() - .5) * 2); }
  for (let i = 0; i < 34; i++) { const a = ng() * 2 * PI, y = ng() * 2 - 1, q = sqrt(1 - y * y), N = [q * cos(a), y, q * sin(a)]; them([1.47 + N[0] * .11, .02 + N[1] * .15, N[2] * .11], N, 9, .1 + ng() * .04, (ng() - .5) * 2); }
  return { dinh: new Float32Array(dinh), mat: new Uint16Array(mat), lon, rut: lon.filter(q => q.n < 2 && q.N[2] > .02 - q.N[0] * .1).sort((a, b) => a.n - b.n) };
}

/* Tấm hình lọn lông: mỗi lọn là một chùm sợi xoăn nhỏ, có chỗ tối ở gốc và sáng ở ngọn */
function hinhLon() {
  const a = Object.assign(document.createElement('canvas'), { width: 1024, height: 256 }), g = a.getContext('2d'); let r = 11; const ng = () => (r = r * 16807 % 2147483647) / 2147483647; g.lineCap = 'round';
  for (let o = 0; o < 4; o++) {
    g.save(); g.beginPath(); g.rect(o * 256, 0, 256, 256); g.clip(); g.translate(o * 256 + 128, 128); const n = g.createRadialGradient(0, 0, 10, 0, 0, 74); n.addColorStop(0, 'rgba(132,132,132,.96)'); n.addColorStop(.62, 'rgba(112,112,112,.8)'); n.addColorStop(1, 'rgba(96,96,96,0)'); g.fillStyle = n; g.fillRect(-128, -128, 256, 256);
    for (let i = 0; i < 104; i++) {
      const s = i / 104, h = ng() * 2 * PI, xa = (1 - s * .6) * 66 * sqrt(ng()), X = cos(h) * xa, Y = sin(h) * xa - 4, huong = atan2(Y + 26, X * 1.15) + (ng() - .5) * 1.3, dai = 30 + ng() * 30, gon = 3 + ng() * 4.5, nh = 2 + ng() * 2.6, cong = (ng() - .5) * 2.4, p0 = ng() * 7;
      for (const [mau, w, d] of [[58 + s * 78, 6.4, 2], [146 + s * 74, 3.9, 0], [204 + s * 51, 1.3, -1]]) { g.strokeStyle = `rgba(${mau},${mau},${mau},${w > 6 ? .42 : .85})`; g.lineWidth = w; g.beginPath(); let x = X, y = Y; for (let t = 0; t <= 1; t += .05) { const q = huong + cong * t; x += cos(q) * dai * .05; y += sin(q) * dai * .05; const k = sin(p0 + t * nh * 2 * PI) * gon; g.lineTo(x - sin(q) * k + d, y + cos(q) * k + d); } g.stroke(); }
    }
    g.restore();
  } return a;
}
/* Vải quần: hoa trắng, hoa vàng trên nền đỏ, lặp không thấy mép */
function hinhVai() {
  const a = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), g = a.getContext('2d'); g.fillStyle = '#d8302c'; g.fillRect(0, 0, 512, 512);
  [[70, 80, 40, 0], [230, 40, 27, 1], [390, 110, 42, 2], [150, 220, 31, 1], [300, 250, 41, 3], [470, 270, 26, 1], [60, 360, 42, 4], [210, 400, 28, 1], [370, 420, 39, 5], [490, 470, 24, 1]].forEach(([x, y, r, q]) => { for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { g.save(); g.translate(x + dx, y + dy); g.rotate(q * 1.3 + x); g.fillStyle = q == 1 ? '#ffc93c' : '#fff3df'; for (let j = 0; j < 5; j++) { g.rotate(PI * .4); g.beginPath(); g.ellipse(0, -r * .62, r * .4, r * .56, 0, 0, 7); g.fill(); } g.fillStyle = q == 1 ? '#b3202a' : '#f2a51e'; g.beginPath(); g.arc(0, 0, r * .3, 0, 7); g.fill(); g.restore(); } });
  return a;
}

const CHUNG = `#version 300 es
precision highp float; precision highp int;
uniform mat4 uB[25]; uniform mat4 uV, uP, uS; uniform float uTho, uTru, uPhong; uniform vec3 uLac; uniform vec4 uAo[5], uGiat; uniform int uPhan;
int manhAo(float S){ return S<10.6||S>33.2?-1:clamp(int((33.2-S)/4.53),0,4); }
`, XUONG = `mat4 xuong(vec4 i, vec4 w){ return uB[int(i.x)]*w.x+uB[int(i.y)]*w.y+uB[int(i.z)]*w.z+uB[int(i.w)]*w.w; }
vec3 tho(vec3 p, vec3 n){ return p + n*uGiat.w*exp(-dot(p-uGiat.xyz,p-uGiat.xyz)*42.) + n*uTho*(.034*exp(-pow((p.x+.25)/.55,2.))+.016*exp(-pow((p.x-.55)/.4,2.)))*smoothstep(-1.5,-.9,p.x)*smoothstep(-.95,-.5,p.y); }
`, SANG = `
uniform highp sampler2DShadow uBong; uniform vec3 uMau, uMauCu; uniform float uNhuom, uRun, uT;
uniform float uLat;
#define L normalize(vec3(-.5*uLat,.78,.56))
const vec3 CHINH=vec3(1.24,1.10,.90), TROI=vec3(.50,.45,.80), DATS=vec3(.24,.23,.37);
float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float nh(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float bong(vec4 s, float nl){ vec3 q=s.xyz/s.w*.5+.5; float b=0.; for(int i=0;i<4;i++) b+=texture(uBong, vec3(q.xy+vec2(float(i&1)-.5,float(i>>1)-.5)*.0032, q.z-.006-.012*(1.-nl))); return b*.25; }
vec3 nen(vec3 n, float ao){ return mix(DATS,TROI,smoothstep(-.9,.9,n.y))*ao; }
vec3 xong(vec3 c){ c=c*1.02; c=c/(1.+max(vec3(0.),c-.72)*.62); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
vec3 t2(vec3 c){ return c*c*(c*.305306+.682171)+c*.012523; }
`;
const DA_V = CHUNG + XUONG + `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 ad; layout(location=3) in vec2 sm; layout(location=4) in vec4 bi; layout(location=5) in vec4 bw;
uniform int uLop; out vec3 vP, vN, vR, vA; out vec2 vS; out vec4 vB;
void main(){ float con=smoothstep(0.,1.6,sm.x-uTru*34.), o=0.; float le=smoothstep(.45,.95,ad.z)*(1.-smoothstep(.15,.6,ad.y));
 if(uLop==1) o=.034+.05*smoothstep(-.62,-.9,p.y); if(uLop==2) o=mix(-.02,.085,con*le); if(uLop==3) o=.07*con*le; if(uLop==4) o=(.045+.135*uPhong+.012*sin(sm.x*2.1+sm.y*9.)*uPhong)*smoothstep(.3,.8,ad.z)*(1.-smoothstep(.2,.7,ad.y));
 vec3 q=tho(p,n)+n*o; mat4 M=xuong(bi,bw); vec4 w=M*vec4(q,1.); vN=normalize(mat3(uV)*mat3(M)*n); vec4 v=uV*w; vP=v.xyz; vR=p; vA=vec3(ad.x,ad.y,le); vS=sm; vB=uS*v; gl_Position=uLop==3?vB:uP*v; }`;
const DA_F = CHUNG + SANG + `in vec3 vP, vN, vR, vA; in vec2 vS; in vec4 vB; uniform int uLop; uniform sampler2D uVai; uniform vec4 uMieng; uniform vec4 uVet[8]; out vec4 ra;
void main(){ if(uLop==3){ ra=vec4(1); return; }
 if(uPhan==1&&dot(vR.xy-vec2(-1.17,.55),vec2(-.62,.78))<0.) discard; if(uPhan==2&&(vR.y>-.72||vR.x>-.3)) discard;
 vec3 n=normalize(vN), mat=normalize(vec3(0.,0.,9.)-vP), c; float ao=mix(.35,1.,vA.x), nl=dot(n,L), nv=max(dot(n,mat),0.);
 if(uLop==2){ float h=floor(vS.x), od=(h+(mod(h,2.)>.5?1.-vS.y:vS.y))/34.; if(vA.z<.25||od<uTru||vS.x<uTru*34.-1.) discard; int q=manhAo(vS.x); if(q>=0&&uAo[q].a>.01&&vR.y>-.68&&vA.z>.34) discard;
  vec3 m=t2(vR.x*-.3+.5<uNhuom*1.4?uMau:uMauCu); float g=nh(vR*19.)*.6+nh(vR*43.)*.4; float d=clamp(nl*.6+.35,0.,1.)*mix(.35,1.,bong(vB,max(nl,0.))); c=m*(d*CHINH+nen(n,ao))*(.42+.40*g); ra=vec4(xong(c),1.); return; }
 if(uLop==4){ int k=manhAo(vS.x); if(k<0||uAo[k].a<.01||vA.z<.3||vR.y<-.70) discard; float cot=vS.y*27., a=fract(cot)-.5, x=abs(a), hv=vS.x*1.62, t=fract(hv-x*1.15), cao=pow(sin(3.14159*t),.7)*smoothstep(.5,.40,x)*smoothstep(.0,.07,x); float w=clamp(1.6-fwidth(hv)*1.5-fwidth(cot)*1.5,0.,1.);
  vec3 m=t2(uAo[k].rgb)*mix(.86,.42+.78*cao,w); float bien=(33.2-vS.x)/4.53; float chi=abs(bien-floor(bien+.5)); if(bien>.5&&bien<4.5&&chi<.045&&fract(vS.y*20.)<.6) m=t2(vec3(1.,.95,.86)); if(vS.x>32.||vS.x<11.6) m*=.78+.22*step(.5,fract(vS.y*40.)); vec3 nn=normalize(n+vec3(sign(a)*(cao-.5)*.35,(t-.5)*.4,0.)*w); nl=dot(nn,L); float s=bong(vB,max(nl,0.)); c=m*(clamp(nl*.8+.2,0.,1.)*mix(.14,1.,s)*CHINH+nen(nn,ao)); c+=m*pow(1.-nv,2.5)*.35; ra=vec4(xong(c),1.); return; }
 if(uLop==1){ float eo=.40+.05*vR.y+.05*vR.y*vR.y; bool than=vR.y>-.62; if(vR.x<eo||vR.y<-.90||vR.x>1.30&&vR.x-vR.y*.6>1.24&&abs(vR.y-.1)<.27&&abs(vR.z)<.13) discard; if(!than&&vA.y>.93) discard;
  float nhan=nh(vec3(vR.x*4.,vR.y*13.,vR.z*5.)+3.); vec3 nn=normalize(n+vec3(0.,(nhan-.5)*.55,0.)); nl=dot(nn,L); vec2 uv=vec2(vR.x*1.02+vR.z*.25,vR.y*-1.02)+.13; c=t2(texture(uVai,uv).rgb); float vien=min(vR.x-eo,.0+vR.y+.90); if(vR.x-eo<.085||vR.y<-.83){ c=t2(vec3(1.,.94,.84))*(.86+.14*step(.5,fract((vR.y+vR.z*.6)*26.))); } if(abs(vR.x-eo-.088)<.008) c*=.45;
  c*=.94+.06*sin(vR.x*420.)*sin(vR.y*420.); float s=bong(vB,max(nl,0.)); float d=clamp(nl*.85+.15,0.,1.)*mix(.12,1.,s); c=c*(d*CHINH+nen(nn,ao))+vec3(.5,.38,.55)*pow(1.-nv,3.)*.22; ra=vec4(xong(c),1.); return; }
 /* da và lông ngắn */
 float to=nh(vR*5.), min_=nh(vR*46.), min2=nh(vR*90.); float den=smoothstep(.30,.62,vA.y+(nh(vR*24.)-.5)*.42);
 vec3 nn=normalize(n+(vec3(nh(vR*30.+7.),nh(vR*30.+19.),nh(vR*30.+31.))-.5)*mix(.16,.34,den)); nl=dot(nn,L); float s=bong(vB,max(nl,0.));
 vec3 da=mix(t2(vec3(.965,.735,.655)),t2(vec3(.90,.56,.53)),smoothstep(.35,.85,to)*.55);
 for(int i=0;i<8;i++) da=mix(da,t2(vec3(.88,.26,.27)),uVet[i].w*.75*smoothstep(.17,.02,distance(vR,uVet[i].xyz)+(min_-.5)*.05));
  da=mix(da,t2(vec3(.80,.43,.44)),(1.-vA.x)*.6); float gan=smoothstep(.62,.98,min2)*.35+smoothstep(.55,.9,min_)*.14; da=mix(da,t2(vec3(.97,.90,.80)),gan*(1.-den));
 vec3 to_=mix(t2(vec3(.25,.18,.29)),t2(vec3(.47,.35,.50)),min_*.55+min2*.3); vec3 al=mix(da,to_,den);
 /* tai trong, lỗ mũi, miệng: vẽ theo chỗ trên mặt lúc đứng yên */
 float taiZ=abs(vR.z); vec2 te=vec2((taiZ-.44)/.2,(vR.y-(.985-.2*(taiZ-.2)))/.075); float trong=vR.x>-1.45&&taiZ>.24?smoothstep(1.15,.6,length(te))*smoothstep(-1.375,-1.40,vR.x):0.; al=mix(al,t2(vec3(.80,.52,.56)),trong*.9);
 if(vR.x<-1.5&&vR.y>.3){ vec2 d2=vR.xy-vec2(-2.06,.60); float a=dot(d2,vec2(.817,.577)), h=dot(d2,vec2(-.577,.817)), z=abs(vR.z); al=mix(al,t2(vec3(.56,.42,.53)),smoothstep(.17,.02,a)*smoothstep(-.12,.02,h)*.55);
  float mui=length(vec2((z-.052-h*.25)/.026,(h-.018)/.017)); if(a<.09) al*=mix(.10,1.,smoothstep(.75,1.25,mui));
  float hm=-.076-uMieng.x*a*.9+uMieng.z*sin(z*130.+a*110.+uT*44.)*.010+(z<.09?uMieng.x*(z*.35-.02):0.), mo=uMieng.y*smoothstep(.16,.0,a)*smoothstep(.12,.03,z); float duong=abs(h-hm+mo*.5)-mo*.5; float net=smoothstep(.013,.003,duong)*smoothstep(.36,.26,a); al=mix(al,mix(t2(vec3(.10,.05,.12)),t2(vec3(.62,.25,.32)),smoothstep(.0,-.03,duong)*.6),net); if(a<.03) al*=mix(.45,1.,smoothstep(.002,.008,z+step(.0,h-.01)+step(h,-.08))); }
 bool mong=vR.y<-1.425&&vA.y>.8; if(mong) al=t2(vec3(.17,.12,.17))*(.8+.4*nh(vec3(vR.x*8.,vR.y*60.,vR.z*8.))); if(mong&&abs(abs(vR.z)-.255)<.010) al*=.3;
 float cham=s*smoothstep(-.35,.95,nl); vec3 sang=mix(vec3(cham)*vec3(1.),vec3(pow(cham,.72),cham,pow(cham,1.16)),1.-den); c=al*(sang*CHINH*1.06+nen(nn,ao));
 vec3 hv=normalize(L+mat); c+=vec3(1.,.93,.9)*pow(max(dot(nn,hv),0.),mix(14.,20.,den))*mix(.035,.085,den)*s; if(vR.x<-1.98) c+=vec3(.9,.85,1.)*pow(max(dot(n,hv),0.),42.)*.22*s;
 c+=mix(vec3(.62,.42,.46),vec3(.40,.34,.62),den)*pow(1.-nv,2.6)*mix(.30,.34,den)*ao*(.35+.65*smoothstep(-.5,.6,n.y)); ra=vec4(xong(c),1.); }`;
const LON_V = CHUNG + XUONG + `layout(location=0) in vec4 p; layout(location=1) in vec4 n; layout(location=2) in vec3 k; layout(location=3) in vec4 bi; layout(location=4) in vec4 bw; uniform vec3 uKeo; uniform float uT; out vec2 vU, vO; out vec3 vN, vP; out vec4 vB; out float vX, vK, vG, vH;
void main(){ vec2 g=vec2(float(gl_VertexID&1),float(gl_VertexID>>1)); float con=n.w>2.?1.:clamp((n.w-uTru)*46.,0.,1.); vK=con; vX=p.x; vG=k.y; vH=n.w>2.?1.:mix(.90,1.05,mod(floor(n.w*34.),2.)); int ma=n.w>2.?-1:manhAo(n.w*34.); if(ma>=0&&uAo[ma].a>.01) con=0.; if(uPhan==1&&(n.w>2.?p.x>0.:dot(p.xy-vec2(-1.17,.55),vec2(-.62,.78))<0.)||uPhan==2) con=0.; if(con<=0.){ gl_Position=vec4(2.); return; }
 mat4 M=xuong(bi,bw); vec3 q=tho(p.xyz,n.xyz)+n.xyz*(n.w>2.?.05:.085)*(.4+.6*con); vec3 N=normalize(mat3(uV)*mat3(M)*n.xyz); vec4 v=uV*(M*vec4(q,1.));
 float cho=con<1.&&n.w<2.?1.-con:0.; v.xyz+=uLac*(.35+k.y*.9)*(.6+.4*sin(p.x*7.+p.y*5.)); v.xyz+=uKeo*cho*cho*.22;
 vec2 xuoi=normalize(vec2(N.x*.55+.18,-1.+N.y*.55)); float a=k.x*.8+uLac.x*2.5*(k.y-.3); xuoi=mat2(cos(a),sin(a),-sin(a),cos(a))*xuoi; if(cho>0.) xuoi=normalize(mix(xuoi,uKeo.xy,cho)); vec2 ng=vec2(-xuoi.y,xuoi.x), o=(g-.5)*2.; float to=p.w*(.55+.45*con); vec2 d=ng*o.x*to*(1.-.65*cho)+xuoi*o.y*to*(1.+1.1*cho);
 v.xy+=d; v.z+=.02+.05*k.y; vO=d/to; vN=N; vP=v.xyz; vU=vec2((g.x*.96+.02+k.z)*.25,g.y); vB=uS*v; gl_Position=uP*v; }`;
const LON_F = CHUNG + SANG + `in vec2 vU, vO; in vec3 vN, vP; in vec4 vB; in float vX, vK, vG, vH; uniform sampler2D uLen; out vec4 ra;
void main(){ vec4 t=texture(uLen,vU); if(t.a<.04) discard; float g=t.r/max(t.a,.01); vec3 n=normalize(vN+vec3(vO*.85,.2)); float nl=dot(n,L), s=bong(vB,max(dot(vN,L),0.));
 vec3 m=t2(vX*-.3+.5<uNhuom*1.4?uMau:uMauCu); m*=(.86+.2*vG)*vH; float d=clamp(nl*.72+.30,0.,1.)*mix(.30,1.,s); float hoc=mix(.40,1.22,smoothstep(.2,.92,g)); vec3 c=m*(d*CHINH*.98+nen(n,1.)*.92)*hoc; c+=m*vec3(.8,.62,.75)*pow(1.-max(vN.z,0.),3.)*.20*g; ra=vec4(xong(c),1.)*t.a*smoothstep(0.,.25,vK); }`;
const MAT_V = CHUNG + `layout(location=0) in vec3 p; uniform mat4 uM; uniform float uTo; out vec3 vD, vN, vP; out vec4 vB; void main(){ vD=p; vec4 v=uV*(uM*vec4(p*uTo,1.)); vN=normalize(mat3(uV)*mat3(uM)*p); vP=v.xyz; vB=uS*v; gl_Position=uP*v; }`;
const MAT_F = CHUNG + SANG + `in vec3 vD, vN, vP; in vec4 vB; uniform int uMi; uniform vec3 uNhin, uMiT, uMiD; uniform float uCon; out vec4 ra;
void main(){ vec3 n=normalize(vN), d=normalize(vD), mat=normalize(vec3(0.,0.,9.)-vP); float nl=dot(n,L), s=mix(.4,1.,bong(vB,1.)), h=max(dot(n,normalize(L+mat)),0.);
 if(uMi==1){ float a=dot(d,uMiT), b=dot(d,uMiD); if(a<0.&&b<0.) discard; float r=min(a>0.?a:9.,b>0.?b:9.); vec3 c=mix(t2(vec3(.36,.26,.40)),t2(vec3(.50,.37,.52)),nh(d*14.)); c*=mix(.35,1.,smoothstep(.0,.10,r)); c=c*(max(nl*.8+.2,0.)*s*CHINH+nen(n,.9)); c+=vec3(.9)*pow(h,18.)*.06; ra=vec4(xong(c),1.); return; }
 float g=acos(clamp(dot(d,uNhin),-1.,1.)); vec3 c=t2(vec3(.97,.94,.90)); c=mix(c,t2(vec3(.86,.68,.70)),smoothstep(.8,1.5,g)*.6); float mong=.50; vec3 iris=mix(t2(vec3(.78,.52,.20)),t2(vec3(.36,.20,.10)),smoothstep(.25,mong,g)); c=mix(c,iris,smoothstep(mong+.03,mong-.02,g)); c=mix(c,vec3(.006,.004,.01),smoothstep(uCon+.03,uCon-.02,g));
 float che=smoothstep(-.02,-.34,dot(d,uMiT)); c*=mix(.42,1.,che); c=c*(max(nl*.55+.45,0.)*s*CHINH+nen(n,.9)); c+=vec3(1.)*smoothstep(.965,.985,dot(n,normalize(vec3(-.42*uLat,.52,.8))))*.95*che+vec3(1.)*smoothstep(.985,.995,dot(n,normalize(vec3(.35*uLat,-.25,.9))))*.18; ra=vec4(xong(c),1.); }`;

/* ma trận 4x4 xếp theo cột */
export const nhan = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
export const qua = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
/* xoay quanh y (dương: đầu quay về phía người xem), rồi z, rồi x */
export const xoay = (y, z = 0, x = 0) => { const a = cos(y), b = sin(y), c = cos(z), d = sin(z), e = cos(x), f = sin(x); return nhan(nhan(new Float32Array([a, 0, -b, 0, 0, 1, 0, 0, b, 0, a, 0, 0, 0, 0, 1]), new Float32Array([c, d, 0, 0, -d, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])), new Float32Array([1, 0, 0, 0, 0, e, f, 0, 0, -f, e, 0, 0, 0, 0, 1])); };
/* đặt khớp g (lúc yên) vào chỗ p rồi xoay R quanh đó */
export const dat = (p, R, g) => { const m = new Float32Array(R), q = qua(R, g); m[12] = p[0] - q[0]; m[13] = p[1] - q[1]; m[14] = p[2] - q[2]; return m; };
const XA = 10;
/* góc nhìn chếch vt: 0 là nhìn ngang, dương thì đầu quay về phía người xem, âm thì mông quay về phía người xem */
export const gocNhin = (vt, cao = .13) => nhan(xoay(0, 0, cao), xoay(vt));
/* khung hình: rộng, cao, tâm x, tâm y, tính theo đơn vị cừu */
export const KHUNG = [5, 4.1, -.18, -.12];
const trucS = [1, -1].map(lat => { const L = chuan([-.5 * lat, .78, .56]), r = chuan([L[2], 0, -L[0]]), u = [L[1] * r[2] - L[2] * r[1], L[2] * r[0] - L[0] * r[2], L[0] * r[1] - L[1] * r[0]], s = 1 / 2.5; return new Float32Array([r[0] * s, u[0] * s, -L[0] / 4, 0, r[1] * s, u[1] * s, -L[1] / 4, 0, r[2] * s, u[2] * s, -L[2] / 4, 0, 0, 0, 0, 1]); });
/* từ chỗ thật tới điểm ảnh, tính theo đơn vị cừu quanh gốc */
export const chieu = (p, V) => { const v = qua(V, p), k = XA / (XA - v[2]); return [v[0] * k, -v[1] * k, v[2]]; };

export class CuuKhoi {
  /* Dựng xong hết mới trả về. Máy không có webgl2 thì báo lỗi để dùng con cừu vẽ phẳng. */
  static async tao() { const k = new CuuKhoi(); k.H = await dungHinh(); await k.dung(); k.song = true; return k; }
  constructor() {
    const cv = this.cv = document.createElement('canvas'), g = this.g = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!g) throw Error('không có webgl2');
    this.song = false; this.khiSong = []; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.song = false; for (const f of this.khiSong) f(); });
    cv.addEventListener('webglcontextrestored', async () => { try { await this.dung(); this.song = true; for (const f of this.khiSong) f(); } catch (e) { console.info('Ấm Cổ: chưa dựng lại được cừu.', e.message); } }); }
  async dung() {
    const { g } = this, dich = g.getExtension('KHR_parallel_shader_compile'), ch = (v, f) => { const p = g.createProgram(), qs = []; for (const [k, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const q = g.createShader(k); g.shaderSource(q, s); g.compileShader(q); g.attachShader(p, q); qs.push(q); } g.linkProgram(p); return { p, qs }; }, xong = async ({ p, qs }) => { if (dich) while (!g.getProgramParameter(p, dich.COMPLETION_STATUS_KHR)) await new Promise(x => setTimeout(x, 12)); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p) || qs.map(q => g.getShaderInfoLog(q)).join()); const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = g.getUniformLocation(p, n); } return { p, u }; };
    const da = ch(DA_V, DA_F), len = ch(LON_V, LON_F), mat = ch(MAT_V, MAT_F), H = this.H; this.da = await xong(da); this.len = await xong(len); this.mat = await xong(mat); await nghi();
    const vao = this.vao = (d, o, st, chia) => { const v = g.createVertexArray(); g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW); let q = 0; o.forEach((n, i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, st * 4, q * 4); if (chia) g.vertexAttribDivisor(i, 1); q += n; }); return v; }, chi = d => { g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, d, g.STATIC_DRAW); return d.length; };
    this.vDa = vao(H.dinh, [3, 3, 3, 2, 4, 4], 19); this.nDa = chi(H.mat); this.xep = new Map(); const cau = [], cm = []; for (let j = 0; j <= 18; j++) for (let i = 0; i <= 26; i++) { const a = j / 18 * PI, b = i / 26 * 2 * PI; cau.push(sin(a) * cos(b), cos(a), sin(a) * sin(b)); if (j < 18 && i < 26) { const q = j * 27 + i; cm.push(q, q + 1, q + 27, q + 1, q + 28, q + 27); } } this.vMat = vao(new Float32Array(cau), [3], 3); this.nMat = chi(new Uint16Array(cm)); g.bindVertexArray(null);
    const tam = (n, hinh) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + n); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, hinh); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); }; const lon = hinhLon(); await nghi(); tam(1, lon); tam(2, hinhVai()); await nghi();
    this.co = 768; g.activeTexture(g.TEXTURE0); const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, this.co, this.co); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE], [g.TEXTURE_COMPARE_FUNC, g.LEQUAL]]) g.texParameteri(g.TEXTURE_2D, a, b);
    this.fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, t, 0); g.drawBuffers([g.NONE]); g.bindFramebuffer(g.FRAMEBUFFER, null);
  }
  /* Lọn lông vẽ từ xa tới gần. Hướng nhìn (tính theo thân lúc đứng yên) đổi thì xếp lại, mỗi hướng một bảng. */
  bangLon(h) {
    const k = h.map(v => Math.round(v * 5)).join(); let b = this.xep.get(k); if (b) return b; const ds = this.H.lon.filter(q => q.n > 2 || q.N[0] * h[0] + q.N[1] * h[1] + q.N[2] * h[2] > -.66).map(q => [q.p[0] * h[0] + q.p[1] * h[1] + q.p[2] * h[2], q]).sort((a, b) => a[0] - b[0]), L = new Float32Array(ds.length * 19); ds.forEach(([, q], i) => L.set([...q.p, q.to, ...q.N, q.n, q.xoay, q.ng, q.kieu, ...q.i, ...q.w], i * 19));
    if (this.xep.size > 14) { const [k0, c] = this.xep.entries().next().value; this.g.deleteVertexArray(c.v); this.g.deleteBuffer(c.b); this.xep.delete(k0); } const v = this.vao(L, [4, 4, 3, 4, 4], 19, true), bo = this.g.getParameter(this.g.ARRAY_BUFFER_BINDING); this.g.bindVertexArray(null); this.xep.set(k, b = { v, b: bo, n: ds.length }); return b;
  }
  /* sợi đang rút: chỗ trên da lúc đứng yên, đi mượt theo hàng lông */
  choRut(giu, tru, dt) { const R = this.H.rut; let a = 0, b = R.length - 1; while (a < b) { const m = a + b >> 1; R[m].n < tru ? a = m + 1 : b = m; } const q = R[a]; if (!giu.sm || dt > .5) giu.sm = { p: [...q.p], N: [...q.N] }; const k = 1 - exp(-26 * dt); for (let i = 0; i < 3; i++) { giu.sm.p[i] += (q.p[i] - giu.sm.p[i]) * k; giu.sm.N[i] += (q.N[i] - giu.sm.N[i]) * k; } giu.sm.i = q.i; giu.sm.w = q.w; return giu.sm; }
  daRa(q, B, ra = .1) { const p = q.p.map((v, i) => v + q.N[i] * ra), o = [0, 0, 0]; q.i.forEach((b, j) => { const v = qua(B[b], p); for (let i = 0; i < 3; i++) o[i] += v[i] * q.w[j]; }); return o; }

  /* Chỗ trên da ở hàng S, góc m (0 dưới bụng, 1 sống lưng), phía gần người xem */
  choHang(S, m) { let g = null, d = 9; for (const q of this.H.lon) { if (q.n > 2 || q.N[2] < -.05) continue; const [a, b] = hangCua(...q.p), e = Math.abs(a - S) * .35 + Math.abs(b - m) * 8; if (e < d) { d = e; g = q; } } return g; }

  /* s: điểm ảnh một đơn vị. d: dáng lấy từ DangCuu. o.lat: sẽ vẽ lật ngang, nên nắng phải đổi bên trước. o.phan: 0 cả con, 1 đầu, 2 hai cẳng trước.
     Cả trang dùng chung khung này, nên lấy hình ra ngay sau khi gọi. Trả về [rộng, cao] của phần vừa vẽ, nằm ở góc trên bên trái. */
  ve(s, d, o) {
    const { g, cv } = this, [kw, kh, kx, ky] = o.khung || KHUNG, w = Math.ceil(kw * s), h = Math.ceil(kh * s); if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
    const P = new Float32Array([2 / kw * XA, 0, 0, 0, 0, 2 / kh * XA, 0, 0, 2 * kx / kw, 2 * ky / kh, -4, -1, -2 * kx / kw * XA, -2 * ky / kh * XA, 2.5, XA]), B = new Float32Array(400); d.B.forEach((m, i) => B.set(m, i * 16)); const M = m => MAU[m][1].map(v => v / 255), ao = new Float32Array(20), vet = new Float32Array(32); (o.ao || []).forEach((m, i) => { if (m) ao.set([...M(m), 1], i * 4); }); (o.vet || []).slice(-8).forEach((q, i) => vet.set([...q.p, q.a], i * 4)); const coAo = (o.ao || []).some(Boolean);
    const chung = ({ p, u }) => { g.useProgram(p); g.uniformMatrix4fv(u.uB, false, B); g.uniformMatrix4fv(u.uV, false, d.V); g.uniformMatrix4fv(u.uP, false, P); g.uniformMatrix4fv(u.uS, false, trucS[o.lat ? 1 : 0]); g.uniform1f(u.uLat, o.lat ? -1 : 1); g.uniform1f(u.uTho, d.tho); g.uniform1f(u.uTru, o.tru); g.uniform1f(u.uPhong, o.phong || 0); g.uniform3fv(u.uLac, d.lac); g.uniform1i(u.uBong, 0); g.uniform1i(u.uLen, 1); g.uniform1i(u.uVai, 2); g.uniform3fv(u.uMau, M(o.mau)); g.uniform3fv(u.uMauCu, M(o.mauCu || o.mau)); g.uniform1f(u.uNhuom, o.nhuom ?? 1); g.uniform1f(u.uT, d.t); g.uniform3fv(u.uKeo, d.keo); g.uniform4fv(u.uMieng, d.mieng); g.uniform4fv(u.uAo, ao); g.uniform4fv(u.uVet, vet); g.uniform4fv(u.uGiat, d.giatDa || [0, 0, 0, 0]); g.uniform1i(u.uPhan, o.phan || 0); return u; };
    g.enable(g.DEPTH_TEST); g.disable(g.BLEND); g.depthMask(true); g.enable(g.CULL_FACE); let u = chung(this.da); g.bindVertexArray(this.vDa); const lop = n => { g.uniform1i(u.uLop, n); g.drawElements(g.TRIANGLES, this.nDa, g.UNSIGNED_SHORT, 0); };
    if (!o.phan) { g.activeTexture(g.TEXTURE0); g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.viewport(0, 0, this.co, this.co); g.clear(g.DEPTH_BUFFER_BIT); g.uniform1i(u.uBong, 3); lop(3); g.bindFramebuffer(g.FRAMEBUFFER, null); g.uniform1i(u.uBong, 0); }
    g.viewport(0, cv.height - h, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); lop(0); if (!o.phan) lop(1); if (o.phan != 2) lop(2); if (coAo && !o.phan) lop(4);
    g.disable(g.CULL_FACE); if (o.phan != 2) { u = chung(this.mat); g.bindVertexArray(this.vMat); for (const m of d.mat) { g.uniformMatrix4fv(u.uM, false, m.M); g.uniform3fv(u.uNhin, m.nhin); g.uniform3fv(u.uMiT, m.tren); g.uniform3fv(u.uMiD, m.duoi); g.uniform1f(u.uCon, d.con); for (const [i, to] of [[0, .112], [1, .124]]) { g.uniform1i(u.uMi, i); g.uniform1f(u.uTo, to); g.drawElements(g.TRIANGLES, this.nMat, g.UNSIGNED_SHORT, 0); } }
      /* hướng nhìn đổi về hệ của thân lúc đứng yên */
      const VB = nhan(d.V, d.B[1]), b = this.bangLon([VB[2], VB[6], VB[10]]); chung(this.len); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false); g.bindVertexArray(b.v); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, b.n); g.depthMask(true); } g.bindVertexArray(null);
    return [w, h];
  }
}
