// Đi trong tiệm Thôn Mai: một không gian 3D liền, máy đi ngang tầm mắt, bấm món thì món được lấy xuống.
import * as THREE from 'three';
import { maKieu, taiBang } from '../bang-hang.js';
import { taoKho } from './khoi.js';
const $ = (s) => document.querySelector(s), tao = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };
const doc = (u, k) => fetch(u, k).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
const [F, K, dl, kho] = await Promise.all([doc('tiem-3d/phong.json'), doc('tiem-3d/khoi.json'), doc('mon.json'), doc('ton-kho.json', { cache: 'no-store' })]);
const giam = matchMedia('(prefers-reduced-motion: reduce)'), tien = (n) => n.toLocaleString('vi-VN') + 'đ';

/* ---------- Giá và còn hàng, cùng luật với trang đang chạy ---------- */
let bang = null, hongBang = false; const coBang = !!kho.bang;
const tinhTrang = (s, k) => { const c = bang?.get(s), d = k ? bang?.get(maKieu(s, k)) : null; return c?.tt === 'het' || d?.tt === 'het' ? 'het' : c?.tt === 'con' && (!d || d.tt === 'con') ? 'con' : 'hoi'; };
const ttKieu = (s, k) => tinhTrang(s, k?.ten), giaKieu = (s, k) => (coBang ? (k?.ten ? bang?.get(maKieu(s, k.ten))?.gia : null) ?? bang?.get(s)?.gia : k?.gia ?? dl.mon[s].gia);
const CHU_TT = { con: 'Còn hàng', het: 'Hết hàng', hoi: 'Hỏi tiệm còn hàng không' };
if (coBang) taiBang(kho.bang, new Set(Object.entries(dl.mon).flatMap(([s, m]) => [s, ...m.kieu.filter((k) => k.ten).map((k) => maKieu(s, k.ten))]))).then((r) => { bang = r.mon; }, (e) => { hongBang = true; console.warn('Không dùng được bảng hàng:', e.message); }).then(() => veHang());

/* ---------- Máy vẽ ---------- */
const canvas = $('#canh'); let R;
R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); // lỗi thì index.html chuyển sang bản ảnh
R.outputColorSpace = THREE.LinearSRGBColorSpace; R.setClearColor(new THREE.Color().setRGB(0.93, 0.95, 0.94, THREE.LinearSRGBColorSpace), 1); R.info.autoReset = false;
const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, 0.04, 60), kv = taoKho(R, K);
const toi = { value: 1 }, sang = kv.layHinh('sang'); sang.generateMipmaps = false; sang.minFilter = THREE.LinearFilter;

/* ---------- Phòng ---------- */
const VS = 'attribute vec2 uv1; varying vec2 vU,vL; varying vec3 vW; void main(){ vU = uv; vL = uv1; vW = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vW,1.); }';
const FS = `varying vec2 vU,vL; varying vec3 vW; uniform sampler2D map,uS; uniform float uToi,uL; uniform vec3 uMau;
#ifdef SAN
uniform sampler2D uG; uniform vec2 uC;
#endif
void main(){ vec3 c = texture2D(map,vU).rgb;
 #ifdef VUA
 c = mix(c, c*texture2D(map,vU*.23+.37).rgb/.72, .7);
 #endif
 #ifdef DAM
 c = clamp((c-.63)*1.5+.63,0.,1.);
 #endif
 vec3 l = uL>0. ? texture2D(uS,vL).rgb*uL : vec3(1.); c *= uMau*l;
 #ifdef SAN
 vec3 v = normalize(cameraPosition-vW); float f = .1+.62*pow(1.-max(v.y,0.),3.2); vec2 q = gl_FragCoord.xy/uC; vec3 g = vec3(0.); float x = fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)*6.28;
 for(int i=0;i<7;i++){ float a = float(i)*2.4+x, r = sqrt(float(i)+.5)*.0065; g += textureLod(uG,q+vec2(cos(a)*.7,sin(a)*1.6)*r,2.2).rgb; } c = mix(c, g/7., f*(.75+.5*(texture2D(map,vU*1.7).r-.6)));
 #endif
 c = mix(c, 1.-exp(-(c-.72)/.28)*.28, step(.72,c)); gl_FragColor = vec4(c*uToi,1.); }`;
const tatToi = [];
function vl(hinh, mau = 1, l = 2.45, dn = {}) { const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide, defines: dn, uniforms: { map: { value: kv.layHinh(hinh) }, uS: { value: sang }, uToi: toi, uL: { value: l }, uMau: { value: new THREE.Color(...(Array.isArray(mau) ? mau : [mau, mau, mau])) } } }); return m; }
function o(A, U, V, m, co = 1, ten, s = [0, 0, 1, 1]) { // một mặt phẳng; ten: mảnh ánh sáng; s: phần của mảnh đó
  const g = new THREE.BufferGeometry(), a = new THREE.Vector3(...A), u = new THREE.Vector3(...U), v = new THREE.Vector3(...V), P = [a, a.clone().add(u), a.clone().add(u).add(v), a.clone().add(v)], cu = Array.isArray(co) ? co : [u.length() / co, v.length() / co], [ox, oy, ow, oh] = ten ? F.o[ten] : [0, 0, 0, 0];
  g.setAttribute('position', new THREE.Float32BufferAttribute(P.flatMap((p) => p.toArray()), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, cu[0], 0, cu[0], cu[1], 0, cu[1]], 2));
  g.setAttribute('uv1', new THREE.Float32BufferAttribute([[s[0], s[1]], [s[2], s[1]], [s[2], s[3]], [s[0], s[3]]].flatMap(([x, y]) => [ox + x * ow, 1 - (oy + y * oh)]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); const e = new THREE.Mesh(g, m); S.add(e); return e;
}
const { rx: RX, rz: RZ, h: H, tk: TK } = F, DAY = 0.2;
const mTuong = vl('tuong', [0.9, 0.925, 0.955], 2.45, { VUA: 1, DAM: 1 }), mBT = vl('be-tong', [0.86, 0.875, 0.89], 2.5, { DAM: 1 }), mSau = vl('tuong-sau', [0.93, 0.945, 0.96], 2.75), mBien = vl('tuong', [1.06, 1.08, 1.1], 2.55, { VUA: 1 }), mNgoai = vl('tuong-ngoai', [0.83, 0.785, 0.77], 0), mGach = vl('gach', [0.78, 0.785, 0.79]), mGo = vl('go', [0.62, 0.5, 0.42], 3.1), mGoTrong = vl('go', [0.3, 0.235, 0.19], 0);
const rtG = new THREE.WebGLRenderTarget(4, 4, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, samples: 0 });
const mSan = vl('san', [0.86, 0.865, 0.875], 2.2, { SAN: 1 }); mSan.uniforms.uG = { value: rtG.texture }; mSan.uniforms.uC = { value: new THREE.Vector2() };
// lúc xem món: căn phòng phía sau nhòe đi và chỉ tối nhẹ. Tối quá thì món nào cũng trông như phát sáng, bình đen hóa tím nhạt
const NEN_TOI = 0.58, rtN = new THREE.WebGLRenderTarget(4, 4, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), mNhoe = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { map: { value: rtN.texture }, uK: { value: 0 }, uTi: { value: 1 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy,0.,1.); }',
  fragmentShader: 'varying vec2 vU; uniform sampler2D map; uniform float uK,uTi; void main(){ vec3 c = texture2D(map,vU,1.5).rgb; for(int i=0;i<8;i++){ float a = float(i)*.785; c += texture2D(map, vU+vec2(cos(a)/uTi,sin(a))*.0065*uK, 1.5).rgb; } gl_FragColor = vec4(c/9.,uK); }' }), quadN = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mNhoe); quadN.frustumCulled = false; let nenXong = false;
const san = o([0, 0, 0], [RX, 0, 0], [0, 0, RZ], mSan, 3.1, 'san');
o([0, H, 0], [RX, 0, 0], [0, 0, RZ], mBT, 3, 'tran'); o([0, 0, 0], [RX, 0, 0], [0, H, 0], mSau, [1, 1], 'tuong-sau');
const matHop = (n, m, co) => { for (const k of Object.keys(F.mat)) if (k.startsWith(n + '/')) { const [O, U, V] = F.mat[k]; o(O, U, V, m, co, k); } };
matHop('vach-manh', mTuong, 2.2); matHop('vach-bien', mBien, 2.2); for (const n of ['cot-1', 'cot-2', 'cot-3', 'da']) matHop(n, mBT, 2.6);
function tuongLo(z, len, ten, m, ngoai) { // tường có cửa kính; z: true là tường trước, false là tường trái hoặc phải
  const lo = F.mo.filter((k) => (z ? k[0] === 'z' : k[0] === 'x' && k[1] === ngoai)).sort((a, b) => a[2] - b[2]), vt = z ? RZ : ngoai, ra = z ? 1 : ngoai ? 1 : -1, P = (t, y, d = 0) => (z ? [t, y, vt + d * ra] : [vt + d * ra, y, t]), T = (d) => (z ? [d, 0, 0] : [0, 0, d]);
  const manh = (a, b, y0, y1) => { if (b - a < 0.005) return; o(P(a, y0), T(b - a), [0, y1 - y0, 0], m, 2.2, ten, [a / len, y0 / H, b / len, y1 / H]); o(P(a, y0, DAY), T(b - a), [0, y1 - y0, 0], mNgoai, 1.6); };
  let x = 0; for (const [, , a, b] of lo) { manh(x, a, 0, H); manh(a, b, TK, H); for (const t of [a, b]) o(P(t, 0), z ? [0, 0, DAY * ra] : [DAY * ra, 0, 0], [0, TK, 0], mNgoai, 1.6); o(P(a, TK), T(b - a), z ? [0, 0, DAY * ra] : [DAY * ra, 0, 0], mNgoai, 1.6); x = b; } manh(x, len, 0, H);
}
tuongLo(true, RX, 'tuong-truoc', mTuong); tuongLo(false, RZ, 'tuong-trai', mBT, 0); tuongLo(false, RZ, 'tuong-phai', mTuong, RX);
o([RX - 0.001, 0, RZ + DAY], [9.2, 0, 0], [0, 5.2, 0], mNgoai, 1.6); o([-DAY, H, RZ + DAY], [RX + DAY * 2, 0, 0], [0, 1.6, 0], mNgoai, 1.6);
// bậc hoa
const b1 = F.khoi['bac-1'], b2 = F.khoi['bac-2']; for (const n of ['bac-1-mat', 'bac-2-mat', 'bac-1-truoc', 'bac-2-truoc', 'bac-ben']) { const [O, U, V] = F.mat[n]; if (n !== 'bac-ben') { const dai = n.endsWith('mat') ? [V, U] : [U, V], m = o(O, U, V, mGach, n.endsWith('mat') ? [Math.hypot(...U) / 0.3, Math.hypot(...V) / 1.6] : 1, n); if (n.endsWith('mat')) { const uv = m.geometry.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getY(i), uv.getX(i)); } else { const uv = m.geometry.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) / 1.6, uv.getY(i) / 0.3); } } }
o([b1[0], 0, b1[2]], [b1[3] - b1[0], 0, 0], [0, 0.274, 0], mGach, [0.45, 0.9], 'bac-ben', [0, 0, 1, 0.48]); o([b2[0], 0.274, b2[2]], [b2[3] - b2[0], 0, 0], [0, 0.297, 0], mGach, [0.2, 0.9], 'bac-ben', [0.6, 0.48, 1, 1]);
o([b1[0], 0, b1[5]], [b1[3] - b1[0], 0, 0], [0, 0.274, 0], mGach, [0.45, 0.9], 'bac-ben', [0, 0, 1, 0.48]); o([b2[0], 0.274, b2[5]], [b2[3] - b2[0], 0, 0], [0, 0.297, 0], mGach, [0.2, 0.9], 'bac-ben', [0.6, 0.48, 1, 1]);
/* thanh kim loại, gộp một lưới */
const thanh = { p: [], c: [], i: [] };
function hop(x0, y0, z0, x1, y1, z1, k = 1, mau = [0.115, 0.12, 0.135]) {
  const X = [x0, x1], Y = [y0, y1], Z = [z0, z1]; for (const [f, s] of [[[[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], 1], [[[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 1.15], [[[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], 1.35], [[[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]], 0.85], [[[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], 2], [[[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 0.5]]) { const n = thanh.p.length / 3; for (const [a, b, c] of f) { thanh.p.push(X[a], Y[b], Z[c]); thanh.c.push(...mau.map((m) => m * s * k)); } thanh.i.push(n, n + 1, n + 2, n, n + 2, n + 3); }
}
function ke(k, huong, anh, ten = 'ke') { // kệ khung sắt mặt gỗ
  const t = 0.032, x0 = k.x - k.w, x1 = k.x, za = Math.min(k.z, k.z + huong * k.d), zb = Math.max(k.z, k.z + huong * k.d), cao = k.tang[k.tang.length - 1];
  for (const x of [x0 - t, x1]) for (const z of [za - 0.002, zb - t + 0.002]) hop(x, 0, z, x + t, cao + 0.006, z + t);
  k.tang.forEach((y, i) => { hop(x0, y - 0.034, za, x1, y + 0.004, za + 0.018); hop(x0, y - 0.034, zb - 0.018, x1, y + 0.004, zb); for (const x of [x0 - t, x1]) hop(x, y - 0.034, za, x + t, y + 0.003, zb);
    const m = o([x0, y, za + 0.018], [k.w, 0, 0], [0, 0, zb - za - 0.036], anh ? mGo : mGoTrong, [1.35, 1], anh ? `${ten}-${i}` : undefined); if (!anh) m.material = vlGoXa; o([x0, y - 0.024, za], [k.w, 0, 0], [0, 0, zb - za], mGoTrong, [1.35, 1]); });
}
const vlGoXa = vl('go', [0.55, 0.44, 0.36], 0); ke(F.ke, 1, true); ke(F.cham, -1, true, 'ch');
// khung nhôm và kính
const kinh = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uToi: toi }, vertexShader: 'varying vec3 vW; void main(){ vW = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vW,1.); }', fragmentShader: 'varying vec3 vW; uniform float uToi; void main(){ float s = smoothstep(.35,.5,fract((vW.x+vW.z)*.42+vW.y*.3))*smoothstep(.8,.6,fract((vW.x+vW.z)*.42+vW.y*.3)); gl_FragColor = vec4(vec3(.93,.96,.96)*uToi, .035+.055*s); }' });
const NHOM = [0.17, 0.175, 0.185], CUA = [7.55, 8.8];
function kinhO(z, vt, a, b, cua) {
  const d = 0.05, y1 = TK, bar = (t0, y0, t1, y2) => (z ? hop(t0, y0, vt + 0.06, t1, y2, vt + 0.06 + d, 1, NHOM) : hop(vt - 0.09, y0, t0, vt - 0.04, y2, t1, 1, NHOM)); const n = Math.max(1, Math.round((b - a) / 1.3)), ch = cua ? [a, ...CUA, b] : Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
  ch.forEach((t) => bar(Math.max(a, Math.min(b - 0.05, t - 0.025)), 0, Math.max(a + 0.05, Math.min(b, t + 0.025)), y1)); bar(a, y1 - 0.06, b, y1); bar(a, 2.3, b, 2.35); for (let i = 0; i + 1 < ch.length; i++) { if (cua && i === 1) { continue; } bar(ch[i], 0, ch[i + 1], 0.09); }
  for (let i = 0; i + 1 < ch.length; i++) { const w = ch[i + 1] - ch[i], y0 = cua && i === 1 ? 2.35 : 0.09, g = o(z ? [ch[i], y0, vt + 0.085] : [vt - 0.065, y0, ch[i]], z ? [w, 0, 0] : [0, 0, w], [0, y1 - y0, 0], kinh); g.renderOrder = 5; }
}
for (const [t, v, a, b] of F.mo) kinhO(t === 'z', t === 'z' ? RZ : v ? v + DAY : v, a, b, t === 'z' && a > 7);
{ const x = CUA[0] - 0.02, z0 = RZ + 0.14, z1 = z0 + CUA[1] - CUA[0]; for (const [a, b, y0, y1] of [[z0, z0 + 0.06, 0.02, 2.3], [z1 - 0.06, z1, 0.02, 2.3], [z0, z1, 0.02, 0.12], [z0, z1, 2.22, 2.3]]) hop(x - 0.02, y0, a, x + 0.02, y1, b, 1, NHOM); hop(x + 0.02, 0.85, z1 - 0.1, x + 0.05, 1.35, z1 - 0.075, 3, NHOM); o([x, 0.12, z0], [0, 0, z1 - z0], [0, 2.1, 0], kinh).renderOrder = 5; }
// tủ mát, quầy, bảng, mành tre, biển tiệm
const phang = (h, m = 1) => vl(h, m, 0), tm = F.khoi['tu-mat']; hop(tm[0] + 0.012, tm[1], tm[2], tm[3], tm[4], tm[5], 0.75, [0.05, 0.05, 0.055]); hop(tm[0] + 0.01, tm[4], tm[2] - 0.005, tm[3], tm[4] + 0.02, tm[5] + 0.005, 1, [0.4, 0.4, 0.4]); for (const z of [tm[2] + 0.1, tm[5] - 0.14]) hop(tm[0] + 0.05, 0, z, tm[0] + 0.1, 0.08, z + 0.05);
o([tm[0] + 0.008, tm[1], tm[2]], [0, 0, tm[5] - tm[2]], [0, tm[4] - tm[1], 0], phang('tu', 0.86), [1, 1]);
for (const z of [tm[2] + 0.69, tm[2] + 1.37]) hop(tm[0] - 0.012, tm[1], z - 0.03, tm[0] + 0.012, tm[4], z + 0.03, 0.55, [0.06, 0.06, 0.066]); hop(tm[0] - 0.012, tm[1], tm[2], tm[0] + 0.012, tm[1] + 0.1, tm[5], 0.6, [0.06, 0.06, 0.066]); hop(tm[0] - 0.012, tm[4] - 0.07, tm[2], tm[0] + 0.012, tm[4], tm[5], 0.6, [0.06, 0.06, 0.066]); for (const z of [tm[2] + 0.6, tm[2] + 0.77, tm[5] - 0.09]) hop(tm[0] - 0.05, 0.85, z - 0.012, tm[0] - 0.03, 1.5, z + 0.012, 1.6, [0.09, 0.09, 0.1]);
// quầy tinh dầu: mặt gỗ sẫm, kệ gỗ nhỏ bậc thang và khay tre
const mQuay = vl('go', [0.46, 0.33, 0.27], 2.9), q = F.khoi.quay; matHop('quay', mQuay, [1.5, 1]); hop(q[0] - 0.03, q[4] - 0.035, q[2] - 0.02, q[3] + 0.03, q[4] - 0.001, q[5] + 0.03, 1, [0.15, 0.1, 0.08]);
const GO = [0.8, 0.65, 0.46], GOD = [0.3, 0.14, 0.105];
function lang(x0, x1, day, mau) { // tấm gỗ đứng có cạnh xiên: day là đường viền [y, z]
  for (const [x, k] of [[x0, 0.82], [x1, 0.92]]) { const n = thanh.p.length / 3; day.forEach(([y, z]) => { thanh.p.push(x, y, z); thanh.c.push(...mau.map((m) => m * k)); }); for (let i = 1; i + 1 < day.length; i++) thanh.i.push(n, n + i, n + i + 1); }
  day.forEach(([y, z], i) => { const [y2, z2] = day[(i + 1) % day.length], n = thanh.p.length / 3; for (const [x, a, b] of [[x0, y, z], [x1, y, z], [x1, y2, z2], [x0, y2, z2]]) { thanh.p.push(x, a, b); thanh.c.push(...mau); } thanh.i.push(n, n + 1, n + 2, n, n + 2, n + 3); });
}
for (const [k, tren] of [[F.ktd, 0.1], [F.klan, 0.1]]) { const Y = q[4], y1 = k.y[k.y.length - 1] + tren, z0 = k.z[0] + 0.06, z1 = k.z[k.z.length - 1] + 0.035, zs = k.z[k.z.length - 1] - 0.045; for (const x of [k.x0 - 0.018, k.x1]) lang(x, x + 0.018, [[Y, zs], [Y, z0], [y1, z1], [y1, zs]], GO); k.y.forEach((y, i) => hop(k.x0, y - 0.018, k.z[i] - 0.042, k.x1, y, k.z[i] + 0.042, 1, GOD)); }
{ const e = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.035, 36, 1, true).translate(F.xq - 0.345, q[4] + 0.0185, 1.61), vl('gio-truoc', 1.05, 0)); e.geometry.attributes.uv.array.forEach((v, i, a) => (a[i] = i % 2 ? v * 0.16 : v * 3)); e.geometry.setAttribute('uv1', e.geometry.attributes.uv); S.add(e); const d = new THREE.Mesh(new THREE.CircleGeometry(0.19, 36).rotateX(-Math.PI / 2).translate(F.xq - 0.345, q[4] + 0.012, 1.61), vl('gio-tren', 0.8, 0)); d.geometry.setAttribute('uv1', d.geometry.attributes.uv); S.add(d); }
// vách biển tiệm: đường ron giữa các tấm, như ảnh 0338
{ const v = F.khoi['vach-bien'], z = v[5]; for (const x of [5.98, 6.91, 7.84]) hop(x, 0, z, x + 0.007, v[4], z + 0.0015, 1, [0.47, 0.475, 0.48]); for (const y of [0.98, 1.98]) hop(v[0], y, z, v[3], y + 0.007, z + 0.0015, 1, [0.5, 0.505, 0.51]); o([6.53, 1.5, z + 0.05], [1.05, 0, 0], [0, 1.05, 0], phang('logo', 0.9), [1, 1]); hop(6.53, 1.5, z, 7.58, 2.55, z + 0.045, 1, [0.33, 0.42, 0.13]); }
o([RX - 0.035, 1.8, 5.95], [0, 0, 0.29], [0, 0.29, 0], phang('logo', 0.8), [1, 1]); hop(RX - 0.03, 1.8, 5.95, RX, 2.09, 6.24, 1, [0.33, 0.42, 0.13]);
// mành tre trên vách, phía dưới hở tối
{ const z = F.khoi['vach-manh'][5]; hop(1.12, 0, z, 2.88, 0.75, z + 0.004, 0.5, [0.1, 0.1, 0.11]); const m = o([1.02, 0.3, z + 0.05], [1.96, 0, 0], [0, 2.1, 0], phang('man-tre', 0.92), [1.7, 1]); m.renderOrder = 1; hop(0.98, 2.4, z, 3.02, 2.44, z + 0.07, 1, [0.35, 0.16, 0.1]); hop(3.0, 0.3, z + 0.03, 3.004, 2.4, z + 0.05, 1, [0.3, 0.2, 0.1]); }
// đèn ray trên trần, như ảnh 0306
for (const [z, xs] of [[2.5, [1.4, 2.7, 4.2, 5.6, 7.0]], [5.2, [1.6, 3.0, 4.6, 6.2, 7.8]]]) { hop(0.7, 3.42, z - 0.018, 8.6, 3.45, z + 0.018, 0.5); for (const x of [0.9, 3.3, 5.8, 8.4]) hop(x, 3.45, z - 0.006, x + 0.012, H, z + 0.006, 0.6); for (const x of xs) { hop(x - 0.03, 3.36, z - 0.03, x + 0.03, 3.42, z + 0.03, 0.5); hop(x - 0.036, 3.17, z - 0.036, x + 0.036, 3.37, z + 0.036, 0.55); } }
o([6.4, 1.78, RZ + DAY + 0.012], [0.27, 0, 0], [0, 0.16, 0], phang('so-103', 0.95), [1, 1]);
{ const g = new THREE.Group(), n = S.children.length; hop(0, 0, 0, 0, 0, 0); const b = o([-0.36, 0.06, 0], [0.72, 0, 0], [0, 1.0, 0], phang('bang', 0.95), [1, 1]); b.material.side = THREE.FrontSide; g.add(b); const sau = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1).rotateY(Math.PI).translate(0, 0.56, -0.004), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.13, 0.125, 0.12, THREE.LinearSRGBColorSpace) })); g.add(sau); for (const [x0, y0, x1, y1] of [[-0.41, 0, -0.35, 1.12], [0.35, 0, 0.41, 1.12], [-0.41, 1.06, 0.41, 1.12], [-0.41, 0.03, 0.41, 0.09]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.03), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.24, 0.16, 0.115, THREE.LinearSRGBColorSpace) })); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); g.add(m); } g.position.set(5.65, 0.02, 8.3); g.rotation.set(-0.16, 0.22, 0, 'YXZ'); S.add(g); }
// ngoài trời: nền gạch và vườn
o([-18, -0.03, -12], [46, 0, 0], [0, 0, 36], vl('gach', [1.0, 1.0, 0.99], 0), 1.6); { const g = new THREE.CylinderGeometry(14, 14, 8.4, 72, 1, true), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 3 + 0.12); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: kv.layHinh('vuon') }, uToi: toi }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vU; uniform sampler2D map; uniform float uToi; void main(){ vec3 c = texture2D(map,vU).rgb; c = mix(vec3(dot(c,vec3(.3,.59,.11))),c,mix(.5,.7,smoothstep(.1,.3,vU.y))); c *= mix(.8,1.,smoothstep(.02,.26,vU.y)); c = mix(c,vec3(.95,.97,.95),.12+.6*smoothstep(.62,1.,vU.y)); gl_FragColor = vec4(c*uToi,1.); }' })); m.position.set(4.6, 4.05, 5.2); m.renderOrder = -1; S.add(m); }
{ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(thanh.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(thanh.c, 3)); g.setIndex(thanh.i); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); S.add(m); tatToi.push(m.material.color, 1); }

/* ---------- Bày món ---------- */
const vat = [], xoay = []; const nhom = new Map();
for (const [i, m] of F.mon.entries()) {
  const g = kv.dung(m.t, m.co3, m.hinh), k = K[m.t]; g.position.set(m.x, m.y + 0.001, m.z); const quayMat = k?.kieu === 'noi' && !m.co, kc_ = F.cham, o_cham = m.z < 4.2 && m.z > 3.6 && m.x < 3.7;
  const L = o_cham ? (m.t.startsWith('cham') ? 1.0 : 0.92) : m.z < 2 ? 0.92 : m.y > 1.9 ? 0.92 : m.x < 3.5 && m.z > 6 ? 0.9 : m.z > 7.6 ? 1.02 : 0.94; g.traverse((e) => { if (e.material) for (const v of [e.material].flat()) v.uniforms.uSang.value = L; });
  if (m.nam) { const e = g.children[0]; e.geometry.computeBoundingBox(); const tui = m.t === 'tui'; e.position.y = -k.h * k.ml / 2; const t = new THREE.Group(); t.add(e); t.rotation.set(tui ? -1.35 : -0.95, 0, m.quay * Math.PI / 180); t.position.y = tui ? 0.012 : 0.045; g.clear(); g.add(t); g.scale.setScalar(0.92 + (i % 3) * 0.05); }
  g.rotation.y = (m.quay + 180) * Math.PI / 180; if (quayMat) xoay.push(g); if (m.nam) g.traverse((e) => { if (e.material) e.material.uniforms.uSang.value = 0.8; }); if (['bang-ten', 'bang-cham', 'bang-lt', 'tem-109'].includes(m.t)) g.rotation.x = 0.1;
  g.userData = { m, L, gocY: g.rotation.y, quayMat, nam: m.nam }; S.add(g); vat.push(g); if (m.cua) { const b = vat.findLast((v) => v.userData.m.t === m.cua); b.userData.kem = g; g.userData.goc = b; const kc = K[b.userData.m.t]; if (kc?.r && quayMat && m.t !== 'sen-hoa') { for (const e of g.children) e.position.z += kc.r[0] * kc.mx * (e.userData.lop ? 0.3 : 0.72); g.position.y -= 0.012; } }
}
const chuVat = new Map(), bamDuoc = vat.filter((v) => v.userData.m.slug || v.userData.goc?.userData.m.slug); for (const v of bamDuoc) v.traverse((e) => chuVat.set(e, v));
// mỗi nhóm món có một chấm, cũng là nút bấm được bằng bàn phím
for (const v of bamDuoc) { const m = v.userData.m; if (m.cua) continue; const tq = m.z < 2, kh = m.slug === 'tinh_dau_hue_10ml' ? 'td' + m.y : m.slug.startsWith('nuoc') || m.slug.startsWith('xa_bong') && tq ? m.slug + (m.x > F.xq + 0.15) : m.ten + m.y.toFixed(1) + Math.round(m.x / 0.24) + Math.round(m.z / 0.3) * (m.x > 9 ? 1 : 0) + (m.z > 5); if (!nhom.has(kh)) nhom.set(kh, []); nhom.get(kh).push(v); }
const chamMon = [...nhom.values()].map((ds) => { const v = ds[ds.length >> 1], m = v.userData.m, e = tao('button', 'cham-mon'), k = K[m.t]; e.type = 'button'; e.tabIndex = -1; $('#cho-mon').append(e); e.onclick = () => { ngungTuDi(); moThe(ds.find((x) => x.visible) ?? v); }; e.onfocus = () => hienTem(v); e.onblur = () => hienTem(null);
  const canh = (F_) => Math.max(...F_.tang.filter((y) => y <= m.y + 0.01)) - 0.016; let p, huong; if (m.x > 9) { p = [m.x - k.r[0] * k.mx - 0.02, m.y + 0.05, m.z]; huong = [-1, 0]; } else if (m.z > 6) { p = [m.x, canh(F.ke), F.ke.z - 0.004]; huong = [0, -1]; } else if (m.z > 3) { p = [m.x, canh(F.cham), F.cham.z - F.cham.d - 0.004]; huong = [0, -1]; } else { p = [m.x, m.y - 0.009, m.z + (m.y > 0.91 ? 0.045 : 0.06)]; huong = [0, 1]; } if (m.t === 'binh-sen') p = [m.x, m.y + 0.03, m.z + 0.12];
  return { e, v, ds, huong, p: new THREE.Vector3(...p) }; });
function veHang() { // giá, còn hết và công tắc lọc, cùng luật với bản ảnh
  $('.loc').hidden = !coBang; $('#bao-bang').hidden = !hongBang; $('#chi-con').disabled = !bang; const loc = $('#chi-con').checked && !!bang;
  for (const v of vat) { const m = (v.userData.goc ?? v).userData.m; if (m.slug) v.visible = !loc || ttKieu(m.slug, dl.mon[m.slug].kieu[m.kieu]) === 'con'; }
  for (const c of chamMon) { const m = c.v.userData.m; c.con = c.ds.some((x) => x.visible); c.e.setAttribute('aria-label', `${m.ten}. ${CHU_TT[ttKieu(m.slug, dl.mon[m.slug].kieu[m.kieu])]}. Xem ${bang?.get(m.slug)?.ten || dl.mon[m.slug].ten}`); }
}
$('#chi-con').onchange = veHang; veHang();

/* ---------- Đường đi: vị trí và hướng nhìn nội suy trơn theo thời gian bước ---------- */
const huong = (p, n) => { const d = [n[0] - p[0], n[1] - p[1], n[2] - p[2]]; return [Math.atan2(d[0], d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2]))]; };
// đường đi khép kín: hết vòng thì ra khỏi cửa và quay về chỗ đầu. tt chạy tự do, lấy phần dư theo HET.
let moc = [], CHO = [], HET = 1, veTu = 0;
const quaCho = (c, h) => (h && c.quad) || c.qua || []; // điểm đi ngang trước khi tới chỗ; màn dọc có thể đi đường riêng
function dungDuong(h) {
  moc = []; F.cho.forEach((c, i) => { for (const [p, n] of quaCho(c, h)) moc.push({ p, n }); moc.push({ ...c, p: (h && c.pd) || c.p, n: (h && c.nd) || c.n, cho: i }); }); for (const [p, n] of F.ve) moc.push({ p, n }); moc.push({ ...moc[0], cho: undefined, cuoi: 1 });
  let t = 0; moc.forEach((m, i) => { const [y, x] = huong(m.p, m.n); m.v = [...m.p, y, x]; if (i) { const a = moc[i - 1]; m.v[3] = a.v[3] + Math.atan2(Math.sin(y - a.v[3]), Math.cos(y - a.v[3])); t += Math.max(Math.hypot(m.p[0] - a.p[0], m.p[2] - a.p[2]) / 1.1, Math.abs(m.v[3] - a.v[3]) / 1.15, 0.9); } m.t = t; });
  moc.forEach((m, i) => { const a = moc[Math.max(0, i - 1)], b = moc[Math.min(moc.length - 1, i + 1)]; m.d = m.v.map((_, k) => (i && i < moc.length - 1 ? (b.v[k] - a.v[k]) / (b.t - a.t) : 0)); });
  CHO = moc.filter((m) => m.cho !== undefined); HET = t;
  // chữ đổi khi mắt đã nhìn sang chỗ mới: ở điểm đi ngang đầu tiên của chỗ đó, không có thì ở giữa hai chỗ
  CHO.forEach((c, i) => { const j = moc.indexOf(c), q = quaCho(F.cho[i], h).length; c.tu = i ? (q ? moc[j - q].t - 0.2 : (moc[j - 1].t + c.t) / 2) : 0; }); veTu = moc[moc.length - 2].t;
}
dungDuong(false);
const du = (t) => ((t % HET) + HET) % HET, lech = (a, b) => { const d = du(a - b); return d > HET / 2 ? d - HET : d; }; // lech: từ b tới a gần nhất theo vòng
function taiT(t) { t = du(t); let i = 0; while (i < moc.length - 2 && t > moc[i + 1].t) i++; const a = moc[i], b = moc[i + 1], h = b.t - a.t, s = Math.min(1, Math.max(0, (t - a.t) / h)), s2 = s * s, s3 = s2 * s; return a.v.map((_, k) => (2 * s3 - 3 * s2 + 1) * a.v[k] + (s3 - 2 * s2 + s) * h * a.d[k] + (3 * s2 - 2 * s3) * b.v[k] + (s3 - s2) * h * b.d[k]); }
let tt = 0, dich = 0, van = 0, idx = -1, W = 1, HH = 1, hep = false; const nhin = { y: 0, x: 0, dy: 0, dx: 0 }, chuot = { x: 0, y: 0, mx: 0, my: 0 };
const KHU = [...new Set(F.cho.map((c) => c.khu))], NHAN = { 'Quầy tinh dầu': 'Tinh dầu' };
const datDich = (t, i) => { dich = t; nhin.dy = nhin.dx = 0; const k = i === undefined ? -1 : KHU.indexOf(F.cho[i].khu); nutKhu.forEach((b, j) => b.classList.toggle('dich', j === k && Math.abs(dich - tt) > 0.3)); if (giam.matches) { tt = dich; van = 0; } };
const denCho = (i) => { i = (i + CHO.length) % CHO.length; datDich(tt + lech(CHO[i].t, tt), i); };
function veCho(i) { // chữ ở góc theo chỗ đang đứng, không theo chỗ sắp tới
  if (i === idx) return; idx = i; const c = CHO[i], k = KHU.indexOf(c.khu); $('#ten-cho').textContent = c.ten; $('#loi-cho').textContent = c.loi; nutKhu.forEach((b, j) => (j === k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  const cung = CHO.filter((x) => x.khu === c.khu); $('#ds-cho').style.setProperty('--qua', (cung.indexOf(c) + 1) / cung.length); document.querySelectorAll('.ban-do [data-khu]').forEach((e) => e.classList.toggle('day', e.dataset.khu === c.khu)); }
const veKhu = (k) => { ngungTuDi(); denCho(F.cho.findIndex((c) => c.khu === k)); };
const nutKhu = KHU.map((t) => { const b = tao('button'); b.textContent = NHAN[t] ?? t; b.setAttribute('aria-label', t); b.onclick = () => veKhu(t); return b; }); $('#ds-cho').replaceChildren(...nutKhu.map((b) => { const l = tao('li'); l.append(b); return l; }));
const buocCho = (d) => { const g = CHO.map((c, i) => [d > 0 ? du(c.t - dich - 0.02) + 0.02 : -(du(dich - c.t - 0.02) + 0.02), i]).sort((a, b) => Math.abs(a[0]) - Math.abs(b[0]))[0]; datDich(dich + g[0], g[1]); };
$('#lui').onclick = () => { ngungTuDi(); buocCho(-1); }; $('#toi').onclick = () => { ngungTuDi(); buocCho(1); };
/* tự đi một vòng, dừng ở mỗi chỗ một lát; khách chạm vào là nhường */
let tuDi = false, nghi = 0; const NGHI = 2.6;
function datTuDi(b) { tuDi = b; nghi = 0; $('#tu-di').textContent = b ? 'Dừng lại' : 'Tự đi'; $('#tu-di').setAttribute('aria-pressed', b); }
const ngungTuDi = () => { if (tuDi) datTuDi(false); };
$('#tu-di').onclick = () => { datTuDi(!tuDi); if (tuDi) buocCho(1); };
document.querySelectorAll('.so-do').forEach((d) => d.prepend($('#mau-so-do-3d').content.cloneNode(true)));
document.querySelectorAll('.ban-do [data-khu]').forEach((e) => { e.setAttribute('role', 'button'); e.setAttribute('tabindex', 0); e.setAttribute('aria-label', 'Tới ' + e.dataset.khu.toLowerCase()); const f = () => { if ($('#bang-do').open) $('#bang-do').close(); veKhu(e.dataset.khu); }; e.onclick = f; e.onkeydown = (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); f(); } }; });
$('#mo-do').onclick = () => $('#bang-do').showModal(); $('#bang-do').addEventListener('click', (e) => { if (e.target === e.currentTarget || e.target.closest('.dong')) e.currentTarget.close(); });
// chấm dưới sàn
const vongSan = F.cho.map((c, i) => { const g = new THREE.Group(), v = (r0, r1, a) => new THREE.Mesh(new THREE.RingGeometry(r0, r1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: a, depthWrite: false })); g.add(v(0.12, 0.145, 0.9), v(0, 0.05, 0.95)); g.position.set(c.p[0], i ? 0.012 : 0, c.p[2]); g.userData.chinh = !i || F.cho[i - 1].khu !== c.khu; g.traverse((e) => (e.renderOrder = 3)); const bat = new THREE.Mesh(new THREE.CircleGeometry(0.34, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ visible: false })); bat.userData.cho = i; g.add(bat); S.add(g); return g; });

/* ---------- Tay: kéo nhìn quanh, cuộn đi tới, bấm món ---------- */
const tia = new THREE.Raycaster(), vt2 = new THREE.Vector2(), phSan = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v3 = new THREE.Vector3(); let bat = null, keoXa = 0, theMo = null, chi = null;
const banMo = () => theMo || $('#bang-do').open;
function tim(x, y) { vt2.set(x / W * 2 - 1, 1 - y / HH * 2); tia.setFromCamera(vt2, cam); const a = tia.intersectObjects(bamDuoc, true).filter((h) => h.distance < 4.2 && chuVat.get(h.object).visible && (!h.object.material.uniforms?.uCat?.value || true))[0]; return a && chuVat.get(a.object); }
canvas.addEventListener('pointerdown', (e) => { if (banMo()) return; ngungTuDi(); bat = { x: e.clientX, y: e.clientY, ny: nhin.dy, nx: nhin.dx }; keoXa = 0; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { chuot.mx = e.clientX / W * 2 - 1; chuot.my = e.clientY / HH * 2 - 1; } if (!bat) { if (e.pointerType === 'mouse' && !banMo()) reChuot(e); return; } const dx = e.clientX - bat.x, dy = e.clientY - bat.y; keoXa = Math.max(keoXa, Math.hypot(dx, dy)); if (keoXa > 6) { const k = cam.fov * Math.PI / 180 / HH * 1.15; nhin.dy = bat.ny + dx * k; nhin.dx = Math.max(-0.75, Math.min(0.6, bat.nx + dy * k)); hienTem(null); } });
canvas.addEventListener('pointerup', (e) => { const b = bat; bat = null; if (!b || keoXa > 6) return; const v = tim(e.clientX, e.clientY); if (v?.visible) { moThe(v.userData.goc ?? v); return; }
  const c = tia.intersectObjects(vongSan, true).find((h) => 'cho' in h.object.userData); if (c) { denCho(c.object.userData.cho); return; } const p = tia.ray.intersectPlane(phSan, v3); if (p && p.distanceTo(cam.position) < 7) { let g = null, xa = 1.6; for (let t = 0; t < HET; t += 0.1) { const q = taiT(t), d = Math.hypot(q[0] - p.x, q[2] - p.z); if (d < xa) { xa = d; g = t; } } if (g !== null) datDich(tt + lech(g, tt)); } });
canvas.addEventListener('pointercancel', () => (bat = null));
let reT = 0; function reChuot(e) { if (performance.now() - reT < 40) return; reT = performance.now(); const v = tim(e.clientX, e.clientY); hienTem(v?.userData.goc ?? v ?? null); }
function hienTem(v) { if (v === chi) return; chi = v; canvas.classList.toggle('bam', !!v); const t = $('#tem'); t.classList.toggle('hien', !!v); if (v) { const m = v.userData.m, sp = dl.mon[m.slug], gia = giaKieu(m.slug, sp.kieu[m.kieu]), het = ttKieu(m.slug, sp.kieu[m.kieu]) === 'het'; t.classList.toggle('het', het); t.replaceChildren(m.ten); if (het) { const s = tao('small'); s.textContent = ' (hết)'; t.append(s); } else if (gia) { const s = tao('small', 'gia'); s.textContent = tien(gia); t.append(s); } } }
addEventListener('wheel', (e) => { if (banMo()) return; ngungTuDi(); dich = Math.max(tt - 6, Math.min(tt + 6, dich + Math.max(-160, Math.min(160, e.deltaY + e.deltaX)) * 0.009)); nhin.dy *= 0.4; nhin.dx *= 0.4; }, { passive: true });
addEventListener('keydown', (e) => { if (banMo()) return; if (e.key.startsWith('Arrow') || e.key.startsWith('Page')) ngungTuDi(); if (['ArrowRight', 'ArrowUp', 'PageDown'].includes(e.key)) buocCho(1); if (['ArrowLeft', 'ArrowDown', 'PageUp'].includes(e.key)) buocCho(-1); });

/* ---------- Lấy món xuống ---------- */
const XA_RA = { 'nen-xanh': 0.68, chen: 0.85, 'gio-sen-chau': 0.7, 'binh-cao': 1.1 }; // ảnh gốc của món này nhỏ hoặc nhòe nên giữ món xa hơn
const the = $('#the'), tach = $('#the-tach'), anhTo = $('#the-anh'), tay = new THREE.Group(); S.add(tay); let cam_ = null; const xoayTay = { y: 0, x: 0, dy: 0, dx: 0 };
const em = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
function thanMon(v) { const giu = [v, v.userData.kem].filter(Boolean).map((x) => [x, x.userData]); giu.forEach(([x]) => (x.userData = {})); const g0 = taoThan(v, giu[0][1]); giu.forEach(([x, d]) => (x.userData = d)); return can(g0); }
function taoThan(v, ud) { const g = new THREE.Group(), kem = ud.kem; const them = (u, y = 0, x = 0) => { const c = u.clone(true); c.traverse((e) => { if (e.material) { const l = [e.material].flat().map((a) => { const b = a.clone(); b.uniforms.map.value = a.uniforms.map.value; b.uniforms.uToi.value = 1; return b; }); e.material = Array.isArray(e.material) ? l : l[0]; } }); c.position.set(x, y, 0); c.visible = true; c.rotation.set(0, 0, 0); g.add(c); }; them(v); if (kem) them(kem, kem.position.y - v.position.y, Math.hypot(kem.position.x - v.position.x, kem.position.z - v.position.z) * Math.sign(K[kemTen(ud)]?.lech || 0)); return g; }
const kemTen = (ud) => (ud.m.t === 'binh-sen' ? 'sen-hoa' : ud.m.t.replace('-chau', '-hoa'));
function can(g) { const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), n = new THREE.Group(); g.position.sub(c); n.add(g); n.userData.co = s; return n; }
function moThe(v) {
  if (theMo) return; ngungTuDi(); const m = v.userData.m, sp = dl.mon[m.slug]; theMo = v; hienTem(null); dich = tt; $('#the-ten').textContent = bang?.get(m.slug)?.ten || sp.ten; $('#the-ngan').textContent = sp.ngan;
  const kb = $('#the-kieu'); kb.hidden = sp.kieu.length < 2; kb.querySelector('legend').textContent = sp.chuKieu || ''; const cuoi = vat.filter((x) => x.userData.m.slug === m.slug && chiAnh(x.userData.m)).map((x) => x.userData.m.kieu); kb.querySelector('div').replaceChildren(...sp.kieu.map((k, i) => i).sort((a, b) => cuoi.includes(a) - cuoi.includes(b)).map((i) => { const b = tao('button'); b.type = 'button'; b.textContent = sp.kieu[i].ten; b.dataset.i = i; b.onclick = () => veKieu(i, false); return b; }));
  $('#the-dac').replaceChildren(...sp.dacDiem.map((x) => { const l = tao('li'); l.textContent = x; return l; })); $('#the-zalo').href = dl.zalo;
  the.showModal(); the.querySelector('article').scrollTop = 0; document.body.classList.add('dang-xem'); history.pushState({ mon: 1 }, ''); const than = (thanMoi = thanMon(v)); veKieu(m.kieu, true);
  if (!chiAnh(m)) { v.visible = false; if (v.userData.kem) v.userData.kem.visible = false; } tay.clear(); tay.add(than); Object.assign(xoayTay, { y: 0, x: 0, dy: 0, dx: 0 });
  const p0 = v.position.clone(); p0.y += than.userData.co.y / 2; cam_ = { than, ten: m.t, p0, q0: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, v.userData.quayMat ? Math.atan2(cam.position.x - v.position.x, cam.position.z - v.position.z) : v.userData.gocY, 0)), t: 0, ve: 1 }; requestAnimationFrame(() => the.classList.add('vao'));
}
// hình món cho ô nhỏ: chụp luôn khối đang cầm
const rtO = new THREE.WebGLRenderTarget(144, 144, { samples: 4 }), camO = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 20); let thanMoi = null;
function hinhNho(than) {
  const c = than.userData.co, r = Math.max(c.y, Math.hypot(c.x, c.z)) * 0.54, p = than.position.clone(), q = than.quaternion.clone(), cu = than.parent; cu?.remove(than); than.position.set(0, 0, -10); than.rotation.set(0.12, -0.25, 0); than.traverse((e) => { for (const v of [e.material].flat()) if (v?.uniforms?.uTay) v.uniforms.uTay.value = 1; });
  Object.assign(camO, { left: -r, right: r, top: r, bottom: -r }); camO.updateProjectionMatrix(); const a = R.getClearAlpha(), b = new Uint8Array(144 * 144 * 4); R.setClearAlpha(0); R.setRenderTarget(rtO); R.clear(); R.render(than, camO); R.readRenderTargetPixels(rtO, 0, 0, 144, 144, b); R.setRenderTarget(null); R.setClearAlpha(a); than.position.copy(p); than.quaternion.copy(q); cu?.add(than);
  const cv = document.createElement('canvas'), x = cv.getContext('2d'), h = x.createImageData(144, 144); cv.width = cv.height = 144; for (let j = 0; j < 144; j++) for (let i = 0; i < 144; i++) { const s = ((143 - j) * 144 + i) * 4, d = (j * 144 + i) * 4, al = b[s + 3]; for (let k = 0; k < 3; k++) h.data[d + k] = al ? Math.min(255, b[s + k] * 255 / al) : 0; h.data[d + 3] = al; } x.putImageData(h, 0, 0); return cv;
}
// hai món này ảnh gốc quá kém để xem gần (bình dáng cánh chỉ rộng 135 điểm, ngược sáng, chân bị thanh kệ che; hộp nhang mặt trên lóa):
// để trên kệ nhìn xa thì được, mở thẻ thì xem ảnh thật
const chiAnh = (m) => m.t === 'cham-canh' || m.slug === 'nhang_tram_hue_50g'; for (const c of chamMon) if (chiAnh(c.v.userData.m)) $('#cho-mon').append(c.e); // bàn phím tới món này sau cùng
function veKieu(i, dau) {
  const m = theMo.userData.m, sp = dl.mon[m.slug], k = sp.kieu[i], tt_ = ttKieu(m.slug, k), gia = giaKieu(m.slug, k), c = $('#the-con'); the.querySelectorAll('#the-kieu button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.i === i));
  c.className = tt_ === 'con' ? '' : tt_; c.textContent = CHU_TT[tt_]; $('#the-gia').replaceChildren(gia ? tien(gia) : 'Nhắn tiệm hỏi giá'); if (gia) { const s = tao('small'); s.textContent = ` một ${sp.donVi}`; $('#the-gia').append(s); } $('#the-zalo').textContent = { con: 'Nhắn Zalo hỏi mua', het: 'Nhắn Zalo hỏi khi nào có lại', hoi: 'Nhắn Zalo hỏi tiệm' }[tt_];
  $('#the-trang').hidden = sp.trang === false; $('#the-trang').href = `${dl.trang}${m.slug}/`;
  const nho = $('#the-nho'), ds = []; nho.replaceChildren(); const mau = i === m.kieu ? theMo : K[k.tach] ? null : vat.find((x) => x.userData.m.slug === m.slug && x.userData.m.kieu === i && !x.userData.m.cua), khoiK = mau ? !chiAnh(mau.userData.m) : K[k.tach]; const xem = (cach, src) => { tay.visible = cach === 'khoi'; the.classList.toggle('xem-anh', cach === 'anh'); the.classList.add('khoi'); tach.hidden = cach !== 'tach'; anhTo.hidden = cach !== 'anh'; if (cach === 'tach') tach.src = src; if (cach === 'anh') { anhTo.src = src; anhTo.alt = `Ảnh tiệm chụp ${sp.ten}`; } };
  if (khoiK) { ds.push(['khoi', k.tach ? `mon/tach-${k.tach}.webp` : null]); if (!dau) { const g = mau ? thanMon(mau) : can(kv.dung(k.tach)); tay.clear(); tay.add(g); cam_.than = g; cam_.ten = mau ? mau.userData.m.t : k.tach; xoayTay.dy = 0; xoayTay.y = -0.9; } } else if (k.tach) ds.push(['tach', `mon/tach-${k.tach}.webp`]);
  for (const a of k.anh || []) ds.push(['anh', `mon/${a}.webp`]); ds.forEach(([cach, src], j) => { const b = tao('button', cach === 'anh' ? '' : 'tron'); if (src) { const im = new Image(); im.src = src; im.alt = ''; b.append(im); } else b.append(hinhNho(cam_?.than ?? thanMoi)); b.setAttribute('aria-label', cach === 'anh' ? 'Xem ảnh chụp' : 'Xem riêng món'); b.setAttribute('aria-pressed', j === 0); b.onclick = () => { nho.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); xem(cach, src); }; nho.append(b); }); nho.hidden = ds.length < 2; if (ds[0]) xem(...ds[0]);
}
function dongThe() { if (!theMo || cam_.ve < 0) return; the.classList.remove('vao', 'xem-anh'); document.body.classList.remove('dang-xem'); tach.hidden = anhTo.hidden = true; tay.visible = theMo.visible === false; cam_.ve = -1; cam_.t = Math.min(cam_.t, 1); if (giam.matches) cam_.t = 0; }
const xinDong = () => (history.state?.mon ? history.back() : dongThe()); addEventListener('popstate', dongThe); the.addEventListener('cancel', (e) => { e.preventDefault(); xinDong(); }); $('#dong').onclick = xinDong;
{ const sk = the.querySelector('.san-khau'); let b = null, xa = 0; sk.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; b = { x: e.clientX, y: e.clientY, ...xoayTay }; xa = 0; sk.setPointerCapture(e.pointerId); }); sk.addEventListener('pointermove', (e) => { if (!b) return; xa = Math.max(xa, Math.hypot(e.clientX - b.x, e.clientY - b.y)); xoayTay.dy = Math.max(-1.15, Math.min(1.15, b.dy + (e.clientX - b.x) * 0.007)); xoayTay.dx = Math.max(-0.35, Math.min(0.5, b.dx + (e.clientY - b.y) * 0.004)); }); sk.addEventListener('pointerup', () => { if (b && xa < 5) xinDong(); b = null; }); }

/* ---------- Vẽ ---------- */
const camG = new THREE.PerspectiveCamera(); camG.matrixAutoUpdate = camG.matrixWorldAutoUpdate = false; const LAT = new THREE.Matrix4().makeScale(1, -1, 1), gan = (a, b, dt, n) => a + (b - a) * (1 - Math.exp(-dt * n));
let mat_ = Math.min(devicePixelRatio, 2);
function doCo() { W = innerWidth; HH = innerHeight; const cu = hep; hep = W < 760 || W / HH < 0.8; if (hep !== cu) { const i = Math.max(0, idx); dungDuong(hep); tt = dich = CHO[i].t; van = 0; } cam.fov = hep ? 62 : W / HH > 1.7 ? 50 : 54; cam.aspect = W / HH; cam.setViewOffset(W, HH, 0, HH * (hep ? 0.08 : 0.035), W, HH); R.setPixelRatio(mat_); R.setSize(W, HH, false); const s = 0.4 * mat_; rtG.setSize(Math.round(W * s), Math.round(HH * s)); mSan.uniforms.uC.value.set(W * mat_, HH * mat_); rtN.setSize(Math.round(W * mat_ / 2), Math.round(HH * mat_ / 2)); mNhoe.uniforms.uTi.value = W / HH; nenXong = false; }
let truoc = performance.now(), gio = 0, pha = 0, khung = 0; const p4 = new THREE.Vector3(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler();
function buoc(n) {
  const dt = Math.min(0.05, Math.max(0, (n - truoc) / 1000)); truoc = n; gio += dt;
  // đi tới đích: tăng tốc và hãm êm như người bước
  const xa = dich - tt, muon = Math.sign(xa) * Math.min(1.15, Math.sqrt(2 * 1.1 * Math.abs(xa))); van += Math.max(-1.7 * dt, Math.min(1.7 * dt, muon - van)); if (Math.abs(xa) < 0.004 && Math.abs(van) < 0.06) { tt = dich; van = 0; } else tt += van * dt;
  if (Math.abs(van) > 0.25 && !bat) { nhin.dy = gan(nhin.dy, 0, dt, 1.5); nhin.dx = gan(nhin.dx, 0, dt, 1.5); } nhin.y = gan(nhin.y, nhin.dy, dt, 11); nhin.x = gan(nhin.x, nhin.dx, dt, 11); chuot.x = gan(chuot.x, chuot.mx, dt, 2.5); chuot.y = gan(chuot.y, chuot.my, dt, 2.5);
  let g = 0; const tn = du(tt); if (tn < veTu) CHO.forEach((c, i) => { if (c.tu <= tn) g = i; }); veCho(g); if (tt === dich && !van) { nutKhu.forEach((b) => b.classList.remove('dich')); if (tuDi && !theMo && !document.hidden && (nghi += dt) > NGHI) { nghi = 0; buocCho(1); } }
  const s = taiT(tt), v = Math.abs(van); pha += v * dt * 1.75 * Math.PI; const nhun = giam.matches ? 0 : Math.min(1, v), xem = theMo ? 0 : giam.matches ? 0 : 1;
  const yaw = s[3] + nhin.y - chuot.x * 0.05 * xem, pit = s[4] + nhin.x - chuot.y * 0.03 * xem; cam.position.set(s[0] + Math.cos(s[3]) * Math.sin(pha / 2) * 0.012 * nhun, s[1] + Math.abs(Math.sin(pha / 2)) * 0.02 * nhun - 0.01 * nhun + Math.sin(gio * 1.1) * 0.0015 * xem, s[2] - Math.sin(s[3]) * Math.sin(pha / 2) * 0.012 * nhun);
  cam.rotation.set(pit, yaw + Math.PI, 0, 'YXZ'); cam.updateMatrixWorld();
  for (const x of xoay) { if (!x.visible) continue; const goc = x.userData.goc?.position ?? x.position; x.rotation.y = Math.atan2(cam.position.x - goc.x, cam.position.z - goc.z); const l = K[x.userData.m.t].lech; if (l && x.userData.goc) x.position.set(goc.x + Math.cos(x.rotation.y) * l, x.position.y, goc.z - Math.sin(x.rotation.y) * l); }
  toi.value = gan(toi.value, theMo && cam_.ve > 0 ? NEN_TOI : 1, dt, 5); for (let i = 0; i < tatToi.length; i += 2) tatToi[i].setScalar(tatToi[i + 1] * toi.value); for (const u of vat) u.traverse((e) => { if (e.material) for (const m of [e.material].flat()) m.uniforms.uToi.value = toi.value; });
  if (cam_) {
    const c = cam_; c.t = Math.max(0, Math.min(1, c.t + c.ve * dt / (giam.matches ? 0.01 : c.ve > 0 ? 1.05 : 0.8))); const k = em(c.t), co = c.than.userData.co, vh = Math.tan(cam.fov * Math.PI / 360), net = (c.than.userData.net ??= (() => { let n = 0; c.than.traverse((e) => { for (const v of [e.material].flat()) n = Math.max(n, v?.uniforms?.map?.value?.image?.height || 0); }); return n; })()), cao = Math.min(hep ? 0.25 : 0.56, Math.max(hep ? 0.18 : 0.22, net ? net * 1.05 * (XA_RA[c.ten] ?? 1) / HH : 1)), rong = hep ? 0.62 : 0.4, d = Math.max(co.y / cao, Math.max(co.x, co.z) / rong / cam.aspect) / 2 / vh, lx = hep ? 0 : -0.34 * vh * cam.aspect * d, ly = (hep ? 0.42 : 0.04) * vh * d;
    p4.set(lx, ly, -d).applyMatrix4(cam.matrixWorld); c.than.position.lerpVectors(c.p0, p4, k); c.than.position.y += Math.sin(Math.PI * k) * 0.05; const ra = Math.sin(Math.PI * Math.min(1, c.t * 1.6)) * 0.1 * (c.t < 0.625 ? 1 : 0); c.than.position.x -= Math.sin(s[3]) * ra; c.than.position.z -= Math.cos(s[3]) * ra;
    xoayTay.y = gan(xoayTay.y, xoayTay.dy + (giam.matches ? 0 : Math.sin(gio * 0.55) * 0.28), dt, 6); xoayTay.x = gan(xoayTay.x, xoayTay.dx, dt, 8); q4.copy(cam.quaternion).multiply(new THREE.Quaternion().setFromEuler(e4.set(0.1 + xoayTay.x, xoayTay.y, 0))); c.than.quaternion.slerpQuaternions(c.q0, q4, k); c.than.traverse((e) => { for (const v of [e.material].flat()) if (v?.uniforms?.uTay) v.uniforms.uTay.value = k; });
    if (c.ve < 0 && c.t <= 0) { theMo.visible = true; if (theMo.userData.kem) theMo.userData.kem.visible = true; tay.clear(); cam_ = null; theMo = null; the.close(); }
  }
  const mo = Math.max(0, 1 - v * 1.4) * (theMo ? 0 : 1); vongSan.forEach((r, i) => { const d = Math.hypot(r.position.x - cam.position.x, r.position.z - cam.position.z), a = r.userData.chinh && d > 1.1 && d < 5 ? 1 : 0; r.userData.a = gan(r.userData.a ?? 0, a * (theMo ? 0 : 1), dt, 6); r.visible = r.userData.a > 0.01; r.children[0].material.opacity = 0.75 * r.userData.a; r.children[1].material.opacity = 0.85 * r.userData.a; });
  // sàn bóng: vẽ căn phòng soi ngược xuống sàn rồi làm nhòe
  const kN = cam_ ? em(Math.min(1, cam_.t * 1.25)) : 0; if (kN < 1) nenXong = false;
  R.info.reset(); if (!nenXong) { san.visible = false; const anVong = vongSan.map((r) => r.visible); vongSan.forEach((r) => (r.visible = false)); camG.projectionMatrix.copy(cam.projectionMatrix); camG.projectionMatrixInverse.copy(cam.projectionMatrixInverse); camG.matrixWorldInverse.copy(cam.matrixWorldInverse).multiply(LAT); camG.matrixWorld.copy(camG.matrixWorldInverse).invert(); R.setRenderTarget(rtG); R.render(S, camG); R.setRenderTarget(null); san.visible = true; vongSan.forEach((r, i) => (r.visible = anVong[i])); }
  // món đang cầm vẽ sau cùng, đè lên mọi thứ: món to phải giữ xa, không thì chìm vào quầy hay kệ trước mặt
  const coTay = tay.visible; if (kN) tay.visible = false; if (kN < 1) R.render(S, cam);
  if (kN && !nenXong) { mSan.uniforms.uC.value.set(rtN.width, rtN.height); R.setRenderTarget(rtN); R.render(S, cam); R.setRenderTarget(null); mSan.uniforms.uC.value.set(W * mat_, HH * mat_); nenXong = kN === 1 && Math.abs(toi.value - NEN_TOI) < 0.004; } // phòng đứng yên thì khỏi vẽ lại
  if (kN) { mNhoe.uniforms.uK.value = kN; R.autoClear = kN === 1; R.render(quadN, cam); R.autoClear = false; tay.visible = coTay; R.clearDepth(); if (coTay) R.render(tay, cam); R.autoClear = true; }
  const yen_ = v < 0.12 && !theMo; for (const c of chamMon) { const dx = cam.position.x - c.p.x, dz = cam.position.z - c.p.z, xaC = Math.hypot(dx, dz), gan_ = yen_ && c.con && xaC < 3.1 && (dx * c.huong[0] + dz * c.huong[1]) / xaC > 0.35; let h = false; if (gan_) { v3.copy(c.p).project(cam); const x = (v3.x + 1) / 2 * W, y = (1 - v3.y) / 2 * HH; h = v3.z < 1 && x > 12 && x < W - 12 && y > (hep ? 140 : 90) && y < HH * (hep ? 0.7 : 0.77); if (h) c.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } if (h !== c.h) { c.h = h; c.e.classList.toggle('hien', h); c.e.tabIndex = h ? 0 : -1; } }
  if (chi) { const u = chi.userData; v3.copy(chi.position); v3.y -= 0.035; v3.project(cam); const t = $('#tem'); t.style.transform = `translate(${((v3.x + 1) / 2 * W).toFixed(1)}px,${((1 - v3.y) / 2 * HH + 6).toFixed(1)}px) translate(-50%,0)`; }
  document.querySelectorAll('.dung').forEach((e) => (e.style.transform = `translate(${(8 + cam.position.x * 20).toFixed(1)}px,${(8 + Math.min(8.3, cam.position.z) * 20).toFixed(1)}px) rotate(${(Math.atan2(Math.cos(yaw), Math.sin(yaw)) * 180 / Math.PI).toFixed(1)}deg)`)); khung++;
}
window.tiem = { cam, R, S, F, K, dl, get CHO() { return CHO; }, get HET() { return HET; }, chamMon, datTuDi, get idx() { return idx; }, vat, moThe, denCho, get tt() { return tt; }, set tt(x) { tt = dich = x; van = 0; }, get khung() { return khung; }, dungYen: () => tt === dich && !van, nhin, info: () => ({ ...R.info.render, hinh: R.info.memory.textures }) };
doCo(); addEventListener('resize', doCo); await Promise.all([kv.xong(), document.fonts.ready]); tt = dich = 0; chuot.mx = chuot.my = 0; buoc(performance.now());
(function vong(t) { buoc(t ?? performance.now()); requestAnimationFrame(vong); })();
$('#mo-cua').classList.add('xong'); window.SAN_SANG = true; datTuDi(!giam.matches && !new URLSearchParams(location.search).has('dung'));
