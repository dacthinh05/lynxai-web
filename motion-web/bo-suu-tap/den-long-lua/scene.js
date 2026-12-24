import * as THREE from '../_shared-3d/three.module.min.js';
import { clamp, lerp } from '../_shared-3d/scroll-controller.js';

const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const span = (a, b, x) => smooth((x - a) / (b - a));

/* ================= Dữ liệu ================= */
const SILKS = [
  { id: 'nghe', name: 'Nghệ', c: '#e8971f' }, { id: 'son', name: 'Son', c: '#c22a20' }, { id: 'sen', name: 'Sen', c: '#e0708c' },
  { id: 'lam', name: 'Lam', c: '#2f6fae' }, { id: 'luc', name: 'Lá non', c: '#6d9a3b' }, { id: 'nga', name: 'Ngà', c: '#efe0c0' }
];
/* r: bán kính theo v (0 đỉnh, 1 đáy), h: chiều cao khi mở */
const SHAPES = {
  tron: { name: 'Tròn', cm: [38, 32], price: 190, h: 2.1, r: v => .28 + 1.0 * Math.pow(Math.sin(Math.PI * v), .56) },
  bi: { name: 'Quả bí', cm: [42, 34], price: 230, h: 2.0, r: v => .26 + 1.02 * Math.pow(Math.sin(Math.PI * v), .92) },
  toi: { name: 'Củ tỏi', cm: [36, 45], price: 240, h: 2.75, r: v => .22 + .96 * Math.pow(Math.sin(Math.PI * Math.pow(v, .6)), .78) },
  ong: { name: 'Ống dài', cm: [24, 48], price: 210, h: 2.9, r: v => .3 + .46 * Math.pow(Math.sin(Math.PI * v), .3) }
};
const M = 44; // số đoạn dọc nan
/* Nan có độ dài cố định: lưu góc nghiêng từng đoạn, gập đèn là duỗi các góc về 0 */
for (const s of Object.values(SHAPES)) {
  const pts = []; for (let i = 0; i <= 600; i++) { const v = i / 600; pts.push([s.r(v), s.h * (.5 - v)]); }
  const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  s.L = len.at(-1); s.a = []; s.r0 = pts[0][0]; let j = 0; const at = d => { while (j < 599 && len[j + 1] < d) j++; const f = (d - len[j]) / (len[j + 1] - len[j] || 1); return [lerp(pts[j][0], pts[j + 1][0], f), lerp(pts[j][1], pts[j + 1][1], f)]; };
  let p = at(0); for (let i = 1; i <= M; i++) { const q = at(s.L * i / M); s.a.push(Math.atan2(q[0] - p[0], p[1] - q[1])); p = q; }
}
function profile(from, to, k, fold, r = [], y = []) {
  const L = lerp(from.L, to.L, k), ds = L / M; r[0] = lerp(from.r0, to.r0, k); y[0] = 0;
  for (let i = 0; i < M; i++) { const a = lerp(from.a[i], to.a[i], k) * (1 - fold); r[i + 1] = r[i] + Math.sin(a) * ds; y[i + 1] = y[i] - Math.cos(a) * ds; }
  const mid = y[M] / 2; for (let i = 0; i <= M; i++) y[i] -= mid; return { r, y };
}

/* ================= Khung nhìn ================= */
const canvas = $('#gl'); let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { document.body.classList.add('no-gl'); }
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, .1, 200);
let vw = 1, vh = 1, tall = false;

/* ================= Lụa ================= */
/* mui-lua.webp: bốn múi lụa trải phẳng từ đèn thật. mau-lua.png: sáu hàng màu, mỗi hàng đo từ một chiếc đèn thật, tối nhất bên trái */
const nap = new THREE.TextureLoader(), mauLua = nap.load('mau-lua.png?v=5', () => wake()), muiLua = nap.load('mui-lua.webp?v=1', () => wake());
mauLua.flipY = false; mauLua.colorSpace = THREE.SRGBColorSpace; mauLua.generateMipmaps = false; mauLua.minFilter = THREE.LinearFilter; muiLua.anisotropy = 8;

/* ================= Đèn chính ================= */
const N = 16, G = 7; // 16 múi, 7 cột đỉnh mỗi múi
const shared = { uLit: { value: 0 }, uDay: { value: 1 }, uReveal: { value: 1 }, uBulb: { value: new THREE.Vector3() }, uTex: { value: muiLua }, uMau: { value: mauLua }, uHang: { value: new THREE.Vector3(1, 1, 1) }, uFlick: { value: 1 }, uSize: { value: 1 } };
const lantern = new THREE.Group(), body = new THREE.Group(), tail = new THREE.Group();
let silkGeo, silkMat, ribGeo, ribMat, capTop, capBot, cord, glow, bulb, inner, silkMesh;
const GLSL_GLOW = `
  uniform sampler2D uMau; uniform vec3 uHang;
  vec3 lua(float d){ float x=(clamp(d,0.,1.)*31.+.5)/32.; return mix(texture2D(uMau,vec2(x,(uHang.x+.5)/6.)).rgb,texture2D(uMau,vec2(x,(uHang.y+.5)/6.)).rgb,uHang.z); }
  // Độ sáng của lụa khi bóng bật: lõi ở chỗ nhìn thẳng tới bóng, loang dần ra, mép đèn sẫm lại. Cùng thang với đèn chụp thật ở bến
  float doSang(vec3 P, vec3 Nn, vec3 bulb, float R){
    vec3 V = normalize(P); float t = dot(bulb, V); vec3 c = bulb - V * t; float d = length(c) / R; vec3 L = bulb - P; float gan = 1. / (.7 + dot(L, L) / (R * R));
    float mep = 1. - abs(dot(normalize(Nn), V)); vec2 b = (P.xy - bulb.xy * (P.z / bulb.z)) / R;
    return .4 + .13 * gan + .2 * exp(-d * d * 1.5) + .24 * exp(-d * d * 7.) + .1 * exp(-b.x * b.x * 30.) * exp(-b.y * b.y * 1.6) + .07 * exp(-b.y * b.y * 60.) - .2 * mep * mep;
  }`;
function buildLantern() {
  const cols = N * G, verts = cols * (M + 1), pos = new Float32Array(verts * 3), uv = new Float32Array(verts * 2), gore = new Float32Array(verts), idx = [];
  for (let n = 0; n < N; n++) for (let g = 0; g < G; g++) for (let i = 0; i <= M; i++) {
    const k = (n * G + g) * (M + 1) + i; uv[k * 2] = g / (G - 1); uv[k * 2 + 1] = 1 - i / M; gore[k] = n;
    if (g < G - 1 && i < M) { const a = k, b = k + M + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  silkGeo = new THREE.BufferGeometry(); silkGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); silkGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(verts * 3), 3));
  silkGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); silkGeo.setAttribute('aGore', new THREE.BufferAttribute(gore, 1)); silkGeo.setIndex(idx);
  silkMat = new THREE.MeshPhysicalMaterial({ color: SILKS[1].c, roughness: .62, sheen: .55, sheenRoughness: .45, sheenColor: new THREE.Color('#ffd9b8'), side: THREE.DoubleSide, envMapIntensity: .6 });
  silkMat.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGore; varying float vGore; varying vec2 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGore=aGore; vS=uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGore; varying vec2 vS; uniform float uLit,uReveal,uFlick,uDay,uSize; uniform vec3 uBulb; uniform sampler2D uTex;' + GLSL_GLOW)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float cut = uReveal * 17.5 - vGore; float edge = cut - (1. - vS.y); if (edge < 0.) discard;
        float dam = texture2D(uTex, vec2((mod(vGore * 3., 4.) + .02 + vS.x * .96) / 4., .02 + vS.y * .96)).r - .5;
        vec2 th = vec2(vS.x * 150., vS.y * 1150.); vec2 fw = fwidth(th); float weave = (sin(th.x*6.283)*(1.-smoothstep(.25,.6,fw.x)) + sin(th.y*6.283)*(1.-smoothstep(.25,.6,fw.y))) * .5;
        /* nan nằm sau lụa: vệt sẫm mềm dọc hai mép múi, đậm lên khi đèn sáng */
        float mepMui = min(vS.x, 1. - vS.x), nan = 1. - smoothstep(.012, .065, mepMui), bongNan = 1. - smoothstep(0., .3, mepMui);
        diffuseColor.rgb = mix(diffuseColor.rgb, lua(.34), .7) * (1. + dam * .75 + weave * .08) * (1. - .55 * nan - .12 * bongNan) * (1. - .8 * uLit);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.5 + .12, smoothstep(.07, 0., edge));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor - dam * .35, .3, 1.);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float ds = doSang(-vViewPosition, normal, uBulb, uSize) * (1. + dam * .7 + weave * .06) + .1 * step(4.5, mix(uHang.x, uHang.y, uHang.z)); /* lụa ngà mỏng, sáng hơn các màu nhuộm */
        totalEmissiveRadiance += lua(mix(ds * (1. - .14 * bongNan), mix(.03, .17, smoothstep(1.6, 3.2, uSize)), nan * .94)) * uLit * uFlick;
        /* nắng xiên xuyên qua hai lớp lụa */
        totalEmissiveRadiance += diffuse * diffuse * uDay * (.2 + dam * .2);`);
  };
  silkMesh = new THREE.Mesh(silkGeo, silkMat); silkMesh.frustumCulled = false; body.add(silkMesh);

  const S = 6, rv = N * (M + 1) * S, ridx = []; ribGeo = new THREE.BufferGeometry();
  for (let n = 0; n < N; n++) for (let i = 0; i < M; i++) for (let s = 0; s < S; s++) { const a = (n * (M + 1) + i) * S + s, b = (n * (M + 1) + i) * S + (s + 1) % S; ridx.push(a, a + S, b, b, a + S, b + S); }
  ribGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rv * 3), 3)); ribGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(rv * 3), 3)); ribGeo.setIndex(ridx);
  const ribs = new THREE.Mesh(ribGeo, new THREE.MeshStandardMaterial({ color: '#c99a56', roughness: .62, envMapIntensity: .8 })); ribMat = ribs.material; ribs.frustumCulled = false; body.add(ribs);

  const wood = new THREE.MeshStandardMaterial({ color: '#22100a', roughness: .55, metalness: 0, envMapIntensity: .6 }), gold = new THREE.MeshStandardMaterial({ color: '#6b4520', roughness: .55, metalness: .5 });
  const lathe = (p, m) => new THREE.Mesh(new THREE.LatheGeometry(p.map(a => new THREE.Vector2(...a)), 48), m);
  const cap = () => { const g = new THREE.Group(); g.add(lathe([[0, .2], [.09, .2], [.12, .165], [.1, .13], [.2, .1], [.27, .055], [.285, .01], [.285, -.05], [.2, -.07], [0, -.07]], wood)); const r = new THREE.Mesh(new THREE.TorusGeometry(.283, .016, 10, 56), gold); r.rotation.x = Math.PI / 2; r.position.y = -.02; g.add(r); const r2 = r.clone(); r2.scale.setScalar(.42); r2.position.y = .165; g.add(r2); return g; };
  capTop = cap(); capBot = cap(); capBot.rotation.x = Math.PI; body.add(capTop, capBot);
  inner = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, 1, 8), wood); body.add(inner);
  bulb = new THREE.Mesh(new THREE.SphereGeometry(.13, 24, 18), new THREE.MeshStandardMaterial({ color: '#f5efe2', roughness: .25, emissive: '#ffd08a', emissiveIntensity: 0 })); body.add(bulb);
  cord = new THREE.Mesh(new THREE.CylinderGeometry(.013, .013, 14, 6).translate(0, 7, 0), new THREE.MeshStandardMaterial({ color: '#33231a', roughness: .8 })); lantern.add(cord);

  /* Tua: nút thắt và 110 sợi tơ */
  const silk = new THREE.MeshStandardMaterial({ color: '#c23a22', roughness: .6 }); tail.userData.mat = silk;
  const knot = lathe([[0, 0], [.03, -.02], [.03, -.2], [.085, -.25], [.105, -.32], [.07, -.38], [.085, -.42], [.095, -.47], [.07, -.5], [0, -.5]], silk); tail.add(knot);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.082, .014, 8, 32), gold); ring.rotation.x = Math.PI / 2; ring.position.y = -.4; tail.add(ring);
  const strand = new THREE.InstancedMesh(new THREE.CylinderGeometry(.0055, .0045, 1, 4, 5).translate(0, -.5, 0), silk, 130), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < 130; i++) { const a = i * 2.39996, r = Math.sqrt(i / 130) * .075; e.set(Math.sin(a) * r * .85, 0, -Math.cos(a) * r * .85); q.setFromEuler(e); m4.compose(new THREE.Vector3(Math.cos(a) * r, -.47, Math.sin(a) * r), q, new THREE.Vector3(1, .98 + .1 * Math.sin(i * 12.9), 1)); strand.setMatrixAt(i, m4); }
  tail.add(strand); body.add(tail);

  const gc = document.createElement('canvas'); gc.width = gc.height = 256; const gx = gc.getContext('2d'), gr = gx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(.3, 'rgba(255,255,255,.3)'); gr.addColorStop(.62, 'rgba(255,255,255,.075)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 256, 256);
  glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, depthWrite: false, opacity: 0, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })); glow.scale.setScalar(8.5); glow.renderOrder = -1; lantern.add(glow);
  lantern.add(body); scene.add(lantern);
}
let shapeKey = '';
function shapeLantern(from, to, k, fold) {
  const key = [from.h, to.h, k.toFixed(4), fold.toFixed(4)].join(); if (key === shapeKey) return; shapeKey = key;
  const { r, y } = profile(from, to, k, fold), P = silkGeo.attributes.position.array, Q = ribGeo.attributes.position.array, R = ribGeo.attributes.normal.array, W = Math.PI / N;
  for (let n = 0; n < N; n++) {
    const a0 = n / N * Math.PI * 2;
    for (let g = 0; g < G; g++) {
      const t = g / (G - 1), f = (t - .5) * 2, ang = a0 + t * W * 2, chord = Math.cos(W) / Math.cos(f * W), sag = (1 - f * f);
      const c = Math.cos(ang), s = Math.sin(ang);
      for (let i = 0; i <= M; i++) {
        const v = i / M, k3 = ((n * G + g) * (M + 1) + i) * 3, rr = r[i] * chord * (1 - sag * (.028 * Math.sin(Math.PI * v) + fold * .52)) ;
        P[k3] = c * rr; P[k3 + 1] = y[i]; P[k3 + 2] = s * rr;
      }
    }
    const c = Math.cos(a0), s = Math.sin(a0);
    for (let i = 0; i <= M; i++) {
      const i0 = Math.max(0, i - 1), i1 = Math.min(M, i + 1), dr = r[i1] - r[i0], dy = y[i1] - y[i0], l = Math.hypot(dr, dy) || 1, nr = -dy / l, ny = dr / l, th = .017;
      for (let j = 0; j < 6; j++) { const u = j / 6 * Math.PI * 2, cu = Math.cos(u), su = Math.sin(u), k3 = ((n * (M + 1) + i) * 6 + j) * 3, or = nr * cu, oy = ny * cu, rr = r[i] - nr * .026 + or * th * .8; /* nan nằm trong, lụa phủ ngoài */
        Q[k3] = c * rr - s * su * th; Q[k3 + 1] = y[i] - ny * .026 + oy * th; Q[k3 + 2] = s * rr + c * su * th; R[k3] = c * or - s * su; R[k3 + 1] = oy; R[k3 + 2] = s * or + c * su; }
    }
  }
  silkGeo.attributes.position.needsUpdate = ribGeo.attributes.position.needsUpdate = ribGeo.attributes.normal.needsUpdate = true; silkGeo.computeVertexNormals();
  capTop.position.y = y[0] + .02; capBot.position.y = y[M] - .02; tail.position.y = y[M] - .16; cord.position.y = y[0] + .2; inner.scale.y = y[0] - y[M]; body.userData.top = y[0] + .2;
  bulb.position.y = -.05;
}

/* ================= Bến sông ================= */
/* Đèn ở bến là đèn lụa Hội An chụp thật, tách nền. den-tam.webp: sáu cột, hai hàng trên lúc sáng, hai hàng dưới lúc tắt.
   Tấm chỉ giữ độ sáng tối của lụa và nan; màu lấy từ mau-lua.png, mỗi hàng đo từ một chiếc đèn thật cùng màu. */
const DEN = ['tron', 'tron', 'tron', 'bi', 'bi', 'bi', 'toi', 'toi', 'toi', 'toi', 'ong', 'ong'], O_RONG = 256, O_CAO = 400, O_DINH = 14, PX = .0053;
const VE_TRANH = 8; // chiếc có vẽ tranh, không lật ngược
const river = new THREE.Group(), WATER = -.42, MAX = 60; let crowd, halo, strings, cable, water, waterMat, rt, mirror, denXong = false;
const gio = { value: 0 }, suong = { value: new THREE.Color() }, ngang = i => (Math.sin(i * 127.1 + 3.7) * 43758.5453 % 1 + 1) % 1;
const spots = [], rows = [], aP = new Float32Array(MAX * 3), aD = new Float32Array(MAX * 4), aC = new Float32Array(MAX * 3), aOn = new Float32Array(MAX * 2);
/* Cả dây treo, đèn và quầng cùng quay quanh điểm buộc trên dây võng */
const TREO = `attribute vec3 aP,aC; attribute vec4 aD; attribute vec2 aOn; uniform float uTime;
  vec2 lac(vec2 p){ float s=sin(uTime*(.62+aD.y*.5)+aD.y*41.)*.034+sin(uTime*.27+aP.x*.5)*.022+(aD.y-.5)*.05; return mat2(cos(s),sin(s),-sin(s),cos(s))*p; }`;
function buildRiver() {
  /* Năm dây đèn, dây xa dần. Màn dọc hẹp: dây ngắn lại theo tầm nhìn, thêm một dây xa, nhờ vậy đủ 60 chiếc đều nằm trong khung */
  const dung = innerWidth / innerHeight < .85;
  rows.push(...(dung ? [[-4, 3, 1.07, .74], [-10, 5, .74, .7], [-17, 8, .49, .58], [-25, 12, .32, .5], [-34, 15, .19, .48], [-45, 17, .075, .5]].map(([z, n, s, k]) => [z, n, (12 - z) * .249 * innerWidth / innerHeight * .98, (s - .18) * .249 * (12 - z), k]) : [[-1.5, 6, 7.2, 4.3], [-7, 8, 10.5, 4.55], [-13, 11, 15.5, 4.7], [-21, 16, 23, 4.95], [-30, 19, 32, 5]]));
  const cap = [], capA = [], capI = [];
  rows.forEach(([z, n, half, top, co = 1], ri) => {
    /* Dây võng theo trọng lượng: chùng nhiều ở giữa, mỗi dây lệch một phía */
    const lech = (ngang(ri + 9) - .5) * .3, sagY = x => { const u = x / half; return top - (dung ? .4 : .85) * (1 - u * u) * (1 + ri * .18) * (1 + lech * u) ; };
    rows[ri].y = sagY; const dau = cap.length / 3; for (let i = 0; i <= 90; i++) { const x = lerp(-half * 1.12, half * 1.12, i / 90); for (const e of [-1, 1]) { cap.push(x, sagY(x), z); capA.push(e, 0); } if (i < 90) { const k = dau + i * 2; capI.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
    for (let i = 0; i < n; i++) { const h = ngang(i * 3 + ri * 31), x = lerp(-half, half, (i + .5) / n) + (h - .5) * half / n * (dung ? .3 : .7); spots.push({ x, y: sagY(x), z, ri, h, drop: (.1 + .5 * ngang(i * 5 + ri * 17)) * (dung ? co * .7 : 1), to: (.86 + (dung ? .16 : .3) * ngang(i * 7 + ri * 11)) * co, d: Math.abs(x) / half + ri * .85 + Math.abs(Math.sin(i * 5.7 + ri * 2)) * .5 }); }
  });
  spots.sort((a, b) => (a.ri > 1) - (b.ri > 1) || a.d - b.d); /* treo kín hai dây trước rồi mới ra dây sau */ spots.forEach((p, i) => { p.i = i; }); spots.xa = [...spots].sort((a, b) => a.z - b.z || a.i - b.i); // vẽ từ xa lại gần
  const tam = nap.load('den-tam.webp?v=2', () => { denXong = true; wake(); }), mau = mauLua;
  tam.anisotropy = 4; tam.generateMipmaps = true; tam.minFilter = THREE.LinearMipmapLinearFilter; tam.flipY = false;
  const at = { aP: new THREE.InstancedBufferAttribute(aP, 3), aD: new THREE.InstancedBufferAttribute(aD, 4), aC: new THREE.InstancedBufferAttribute(aC, 3), aOn: new THREE.InstancedBufferAttribute(aOn, 2) }, o = new THREE.PlaneGeometry(1, 1);
  const lop = (vertexShader, fragmentShader, them) => { const g = new THREE.InstancedBufferGeometry(); g.index = o.index; g.setAttribute('position', o.attributes.position); g.setAttribute('uv', o.attributes.uv); for (const k in at) g.setAttribute(k, at[k]); g.instanceCount = MAX;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { tTam: { value: tam }, tMau: { value: mau }, uTime: gio, uDay: shared.uDay, uFog: suong, uMo: { value: 1 } }, vertexShader, fragmentShader, ...them })); m.frustumCulled = false; river.add(m); return m; };
  const CONG = { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  crowd = lop(`${TREO} varying vec2 vU,vO; varying vec3 vT; varying float vXa;
    void main(){ vec2 k=vec2(${O_RONG}.,${O_CAO}.)*${PX}*aD.z*aOn.x; vec2 p=vec2(position.x*aC.z*k.x, -aD.x*aOn.x+(position.y-.5)*k.y+${O_DINH}.*${PX}*aD.z*aOn.x); vec4 mv=modelViewMatrix*vec4(aP+vec3(lac(p),0.),1.);
      vU=vec2(uv.x,1.-uv.y); vO=aC.xy; vT=vec3(aOn.y,aD.w,aD.y); vXa=-mv.z; gl_Position=projectionMatrix*mv; }`,
    `uniform sampler2D tTam,tMau; uniform vec3 uFog; uniform float uDay,uTime; varying vec2 vU,vO; varying vec3 vT; varying float vXa;
    vec3 lua(float d){ return texture2D(tMau,vec2((d*31.+.5)/32.,(vT.y+.5)/6.)).rgb; }
    void main(){ float xa=smoothstep(17.,46.,vXa), nhoe=.25+1.15*xa; vec2 q=(vO+vU)/vec2(6.,4.);
      vec4 s=texture2D(tTam,q,nhoe), t=texture2D(tTam,q+vec2(0.,.5),nhoe);
      /* mỗi bóng một công suất: chiếc yếu ngả đỏ hơn, chiếc khỏe sáng tới lõi */
      float cs=.84+.24*fract(vT.z*7.13), chap=1.+.02*sin(uTime*(4.+vT.z*3.)+vT.z*50.);
      vec3 sang=lua(clamp(s.r*cs*chap+.02,0.,1.))*mix(.8,1.12,fract(vT.z*3.7));
      vec3 tat=(lua(.5)*.8+.05)*t.r*mix(vec3(.13,.18,.27),vec3(1.02,.98,.92),uDay);
      vec3 c=tat*(1.-.6*vT.x)+sang*vT.x*mix(1.06,.5,xa);
      c=mix(c,uFog*.7,.2*xa+.03); float hat=fract(sin(dot(floor(gl_FragCoord.xy/1.5),vec2(12.9898,78.233)))*43758.5453)-.5; c*=1.+hat*.09;
      gl_FragColor=vec4(c,s.a*smoothstep(0.,.05,s.a));
      #include <colorspace_fragment>
    }`);
  crowd.renderOrder = 3;
  /* Quầng dịu: hơi ẩm quanh đèn bắt sáng, chiếc xa quầng loang hơn */
  halo = lop(`${TREO} varying vec2 vU; varying vec3 vT; void main(){ float k=2.5*aD.z*aOn.x; vec4 mv=modelViewMatrix*vec4(aP+vec3(lac(vec2(position.x*k,position.y*k-(aD.x+.5*aD.z)*aOn.x)),-.05),1.); vU=position.xy*2.; vT=vec3(aOn.y,aD.w,aD.y); gl_Position=projectionMatrix*mv; }`,
    `uniform sampler2D tMau; uniform float uMo; varying vec2 vU; varying vec3 vT; void main(){ float r=dot(vU,vU), a=exp(-r*4.2)*(1.-smoothstep(.55,1.,r)); vec3 c=mix(texture2D(tMau,vec2(.45,(vT.y+.5)/6.)).rgb,vec3(1.,.42,.12),.35);
      gl_FragColor=vec4(c,a*vT.x*uMo*(.7+.5*fract(vT.z*3.7)));
      #include <colorspace_fragment>
    }`, CONG); halo.renderOrder = 1;
  /* Dây treo từng chiếc: tối ở trên, ấm dần khi xuống gần chóp đèn */
  strings = lop(`${TREO} varying vec2 vU; varying vec3 vT; void main(){ float r=.006+max(0.,-aP.z)*.00055; vec4 mv=modelViewMatrix*vec4(aP+vec3(lac(vec2(position.x*2.*r,(position.y-.5)*(aD.x+.02)*aOn.x)),0.),1.); vU=uv; vT=vec3(aOn.y,aD.w,aOn.x); gl_Position=projectionMatrix*mv; }`,
    `uniform sampler2D tMau; uniform vec3 uFog; varying vec2 vU; varying vec3 vT; void main(){ vec3 c=mix(vec3(.012,.015,.02),uFog,.12)+texture2D(tMau,vec2(.4,(vT.y+.5)/6.)).rgb*.42*vT.x*pow(1.-vU.y,2.2); gl_FragColor=vec4(c,.8*step(.01,vT.z));
      #include <colorspace_fragment>
    }`); strings.renderOrder = 2;
  /* Dây võng: mảnh dần theo khoảng cách, chỗ gần đèn đang sáng thì bắt màu ấm */
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cap), 3)); cg.setAttribute('aM', new THREE.BufferAttribute(new Float32Array(capA), 2)); cg.setIndex(capI);
  cable = new THREE.Mesh(cg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uFog: suong }, vertexShader: 'attribute vec2 aM; varying vec2 vM; varying float vXa; void main(){ vec3 p=position; p.y+=aM.x*(.008+max(0.,-p.z)*.0006); vec4 mv=modelViewMatrix*vec4(p,1.); vM=aM; vXa=-mv.z; gl_Position=projectionMatrix*mv; }',
    fragmentShader: `uniform vec3 uFog; varying vec2 vM; varying float vXa; void main(){ float xa=smoothstep(14.,46.,vXa); vec3 c=mix(vec3(.01,.013,.018),uFog,.1+.4*xa)+vec3(.62,.26,.08)*vM.y*.55; gl_FragColor=vec4(c,(1.-abs(vM.x)*.5)*mix(.86,.5,xa));
      #include <colorspace_fragment>
    }` })); cable.frustumCulled = false; river.add(cable);

  rt = new THREE.WebGLRenderTarget(640, 400, { type: THREE.HalfFloatType }); mirror = new THREE.PerspectiveCamera();
  /* Mặt nước là ảnh thật nằm dưới canvas. Lớp này chỉ cộng thêm ánh đèn soi xuống nước, kéo dài và vỡ theo sóng */
  waterMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { tR: { value: rt.texture }, uM: { value: new THREE.Matrix4() }, uTime: gio, uFade: { value: 1 }, uBo: { value: 0 }, uCao: { value: 1 } },
    vertexShader: 'uniform mat4 uM; varying vec4 vR; varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vR=uM*w; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform sampler2D tR; uniform float uTime,uFade,uBo,uCao; varying vec4 vR; varying vec3 vW;
      float wv(vec2 p){ return sin(p.x*1.1+p.y*2.3+uTime*.9)+.7*sin(p.x*-2.2+p.y*4.7-uTime*1.25)+.45*sin(p.x*5.1+p.y*8.3+uTime*1.8)+.3*sin(p.x*-9.+p.y*15.-uTime*2.2); }
      void main(){ vec2 uv=vR.xy/vR.w; float dist=length(vW-cameraPosition); vec2 p=vW.xz; float a=wv(p),b=wv(p+vec2(0.,.35)); float k=1./(1.+dist*.05); vec2 off=vec2(a*.0085,(b-a)*.034)*k;
        vec3 c=vec3(0.); float w=0.; for(int i=0;i<9;i++){ float q=float(i)-4., g=exp(-q*q*.09); c+=g*texture2D(tR,uv+off+vec2(a*.0016*q,q*(.017*k+.004))).rgb; w+=g; } c/=w;
        /* sóng nhỏ cắt vệt sáng thành từng ánh, càng gần bờ càng dày; không soi lên phần bờ và nhà trong ảnh */
        float n=wv(vec2(p.x*3.4+a*.4,p.y*4.6/(1.+dist*.03))), vo=smoothstep(.1,1.7,n+.5*b); c*=.22+1.9*vo*vo; c*=smoothstep(uBo,uBo-.07,gl_FragCoord.y/uCao);
        gl_FragColor=vec4(c*(.55+2.1*smoothstep(3.5,15.,dist))*uFade,1.);
        #include <colorspace_fragment>
      }` });
  water = new THREE.Mesh(new THREE.PlaneGeometry(150, 74).rotateX(-Math.PI / 2), waterMat); water.position.set(0, WATER, -8); water.renderOrder = 0; river.add(water); river.visible = false; scene.add(river);
}
/* Dáng và màu gắn theo số thứ tự chiếc đèn, không theo bề ngang màn, nên cùng một lựa chọn ra cùng một giá ở mọi cỡ.
   TRUOC chiếc đầu lấp kín hai dây trước trên màn rộng (trên điện thoại là hai dây và gần hết dây thứ ba): đúng dáng, màu khách chọn. Từ đó ra sau phối thêm */
const TRUOC = 14;
function phoi(i, id, mau) {
  const chon = i < TRUOC || i % 3 === 0; if (i === (id === 'toi' ? 4 : 17)) return { o: VE_TRANH, mau: chon ? mau : (mau + 1 + Math.floor(ngang(i * 13) * 5)) % 6 }; // chiếc vẽ tranh chỉ treo một lần
  const ds = DEN.map((d, k) => k !== VE_TRANH && (d === id) === chon ? k : -1).filter(k => k >= 0); return { o: ds[(!chon ? i * 5 + 1 : i < TRUOC ? i : i / 3) % ds.length], mau: chon ? mau : (mau + 1 + Math.floor(ngang(i * 13) * 5)) % 6 };
}
let crowdKey = '';
function shapeCrowd(s, silk) {
  const key = s.name + silk.id; if (crowdKey === key) return; crowdKey = key; const id = Object.keys(SHAPES).find(k => SHAPES[k] === s), mau = SILKS.indexOf(silk);
  spots.forEach((p, i) => Object.assign(p, phoi(i, id, mau)));
  spots.xa.forEach((p, k) => { aP.set([p.x, p.y, p.z], k * 3); aD.set([p.drop, p.h, p.to, p.mau], k * 4); aC.set([p.o % 6, Math.floor(p.o / 6), p.o !== VE_TRANH && p.h > .5 ? -1 : 1], k * 3); });
  for (const k of ['aP', 'aD', 'aC']) crowd.geometry.attributes[k].needsUpdate = true;
}
/* Độ ấm dọc dây võng: cộng ánh từ những chiếc đang sáng trên cùng dây */
function amDay() {
  const P = cable.geometry.attributes.position.array, A = cable.geometry.attributes.aM, n = P.length / 3; A.array.fill(0); for (let i = 0; i < n; i++) A.array[i * 2] = i % 2 ? 1 : -1;
  spots.forEach(p => { if (p.sang < .02) return; const dau = p.ri * 182; for (let i = 0; i < 182; i++) { const j = dau + i, e = (P[j * 3] - p.x) / .55; if (e * e < 6) A.array[j * 2 + 1] += p.sang * Math.exp(-e * e) * (.75 - p.drop * .7); } }); A.needsUpdate = true;
}

/* ================= Trời: màu theo giờ ================= */
const SKY = [
  [16.5, '#86a8bc', '#f6cda3', '#12202e', 1], [17.25, '#7393b3', '#f5ae78', '#12202e', .92], [17.75, '#3d5882', '#cf6d50', '#fff1de', .66], [18.05, '#2b456f', '#c9604b', '#fff1de', .42],
  [18.4, '#152c4c', '#7d3f49', '#fff1de', .16], [18.8, '#14294a', '#41506b', '#fff1de', .05], [19.6, '#1a3a5c', '#3f5f80', '#fff1de', .04], [21.2, '#061322', '#10283b', '#fff1de', 0], [28.2, '#07182a', '#173247', '#fff1de', 0], [29.0, '#5b86a0', '#eebd93', '#fff1de', .55], [29.6, '#9fc3cf', '#f8dfbb', '#fff1de', .95]
].map(([t, a, b, f, d]) => ({ t, a: new THREE.Color(a), b: new THREE.Color(b), f: new THREE.Color(f), d }));
const tmp0 = new THREE.Color(), cA = new THREE.Color(), cB = new THREE.Color(), cF = new THREE.Color(), skyEl = $('#sky'), root = document.documentElement;
let sun, hemi, lampL, skyT = -1;
function setSky(t) {
  if (Math.abs(t - skyT) < .002) return; skyT = t; let i = 0; while (i < SKY.length - 2 && t > SKY[i + 1].t) i++;
  const p = SKY[i], q = SKY[i + 1], k = clamp((t - p.t) / (q.t - p.t)); cA.lerpColors(p.a, q.a, k); cB.lerpColors(p.b, q.b, k); cF.lerpColors(p.f, q.f, smooth((k - .47) / .06)); const d = lerp(p.d, q.d, k);
  skyEl.style.setProperty('--sky1', '#' + cA.getHexString()); skyEl.style.setProperty('--sky2', '#' + cB.getHexString()); root.style.setProperty('--fg', '#' + cF.getHexString());
  shared.uDay.value = d; const hh = Math.floor(t) % 24, mm = Math.floor((t % 1) * 60 / 5) * 5; $('#clock-t').textContent = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
  if (!sun) return; sun.intensity = 3.1 * d + .05; sun.color.set('#ffd2a0').lerp(cB, .35); hemi.intensity = .35 + 1.0 * d; hemi.color.copy(cA); hemi.groundColor.copy(cB).multiplyScalar(.7); scene.environmentIntensity = .16 + .62 * d;
  suong.value.copy(cB).lerp(cA, .5);
}

/* ================= Mốc theo cuộn ================= */
/* x,y tính theo nửa màn hình; z phóng to; rx/rz nghiêng; v lụa phủ; f gập; l sáng; w bến sông */
const K = {
  hero:   { x: .45, y: .05, s: 1, rz: 0, v: 1, f: 0, l: 0, w: 0, t: 16.5, m: [.12, .16, .74] },
  frame:  { x: .42, y: .04, s: 1.06, rz: 0, v: 0, f: 0, l: 0, w: 0, t: 17.2, m: [0, .36, .72] },
  fold:   { x: .4, y: .02, s: 1.02, rz: .5, v: 0, f: .97, l: 0, w: 0, t: 17.6, m: [0, .36, .6] },
  wrap:   { x: .42, y: .04, s: 1.1, rz: 0, v: 1, f: 0, l: 0, w: 0, t: 18.0, m: [0, .36, .72] },
  lit:    { x: .42, y: .04, s: 1.1, rz: 0, v: 1, f: 0, l: 1, w: 0, t: 18.42, m: [0, .36, .72] },
  macro:  { x: 0, y: .0, s: 4.3, rz: 0, v: 1, f: 0, l: .92, w: 0, t: 18.8, m: [0, 0, 3.1] },
  choose: { x: .44, y: .05, s: 1.12, rz: 0, v: 1, f: 0, l: 1, w: 0, t: 19.3, m: [0, .42, .66] },
  river:  { x: .1, y: 2.9, s: .8, rz: 0, v: 1, f: 0, l: 1, w: 1, t: 19.75, m: [.1, 2.9, .5] },
  night:  { x: .1, y: 3.2, s: .8, rz: 0, v: 1, f: 0, l: 1, w: 1, t: 27.5, m: [.1, 3.2, .5] },
  dawn:   { x: .1, y: 3.2, s: .8, rz: 0, v: 1, f: 0, l: 0, w: 1, t: 29.6, m: [.1, 3.2, .5] }
};
const F = ['x', 'y', 's', 'rz', 'v', 'f', 'l', 'w', 't'], keys = $$('[data-key]').map(el => ({ el, k: el.dataset.key }));
const goal = {}, now = {}; let started = false;
function measure() {
  vw = root.clientWidth; vh = innerHeight; tall = vw / vh < .85; camera.aspect = vw / vh;
  const max = root.scrollHeight - vh; keys.forEach(o => { const b = o.el.getBoundingClientRect(), top = b.top + scrollY; o.a = o.k === 'hero' ? 0 : o.k === 'river' ? top + vh * .12 : o.k === 'dawn' ? Math.min(top + vh * .4, max) : o.k === 'night' ? top - vh * .1 : top + b.height / 2 - vh / 2; o.b = o.k === 'river' ? top + b.height - vh * 1.02 : o.a; });
  if (renderer) { renderer.setPixelRatio(Math.min(devicePixelRatio || 1, tall ? 1.6 : 1.5)); renderer.setSize(vw, vh, false); rt.setSize(tall ? 540 : 720, tall ? 1000 : 450);
    /* Mép nước trong ảnh nền nằm ở 61% (ảnh dọc) và 60% (ảnh ngang) chiều cao ảnh; ảnh phủ kín màn nên phải quy về màn */
    const cao = Math.max(vh, vw * (tall ? 1.923 : .75)); waterMat.uniforms.uBo.value = 1 - ((tall ? .61 : .6) * cao - (cao - vh) * .68) / vh; waterMat.uniforms.uCao.value = canvas.height; }
}
const val = (k, f) => tall && 'xys'.includes(f) && f.length === 1 ? K[k].m['xys'.indexOf(f)] : K[k][f];
function readScroll() {
  const y = scrollY; let i = 0; while (i < keys.length - 2 && y >= keys[i + 1].a) i++;
  const p = keys[i], q = keys[i + 1], u = clamp((y - p.b) / Math.max(1, q.a - p.b));
  for (const f of F) {
    let e = f === 't' ? u : span(.14, .86, u);
    if (p.k === 'fold' && f === 'v') e = span(.6, 1.02, u); if (q.k === 'fold' && f !== 't') e = span(.08, .7, u); if (p.k === 'fold' && (f === 'f' || f === 'rz')) e = span(.22, .64, u);
    if (p.k === 'hero' && f === 'v') e = span(.3, 1, u); if (f === 'w') e = (tall ? span(.4, .92, u) : span(.12, .72, u));
    if (q.k === 'dawn') { if (f === 'l') e = span(.72, .9, u); }
    goal[f] = lerp(val(p.k, f), val(q.k, f), e);
  }
  goal.seg = i + u; goal.first = i < 2 || (p.k === 'fold' && u < .58);
}

/* ================= Tương tác ================= */
const pick = { from: SHAPES.tron, to: SHAPES.tron, k: 1, silk: SILKS[0], n: 24 }, sway = { a: 0, v: 0, b: 0, w: 0, az: 0, vz: 0 }, TRE = new THREE.Color('#c99a56'), TRE_TOI = new THREE.Color('#2a150b'), hangMau = shared.uHang.value, col = new THREE.Color(SILKS[1].c), tmp = new THREE.Color();
$('#silks').insertAdjacentHTML('beforeend', SILKS.map((s, i) => `<label style="--c:${s.c}"><input type="radio" name="silk" value="${s.id}" ${i ? '' : 'checked'}><i></i><span>${s.name}</span></label>`).join(''));
const shapeId = () => $('input[name=shape]:checked').value;
function describe() {
  const s = SHAPES[shapeId()], n = pick.n; /* tiền cộng theo đúng dáng từng chiếc đang treo */ let tien = 0; for (let i = 0; i < n; i++) tien += SHAPES[DEN[phoi(i, shapeId(), 0).o]].price; const vnd = (tien * 1000).toLocaleString('vi-VN'), m = (Math.max(0, n - 1) * .6).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
  $('#spec').textContent = `Ngang ${s.cm[0]} cm, cao ${s.cm[1]} cm, lụa màu ${pick.silk.name.toLowerCase()}. ${s.price}.000\u00a0đ một chiếc, giá minh họa.`;
  $('#n-out').textContent = n; $('#n').setAttribute('aria-valuetext', n + ' chiếc');
  $('#n-note').textContent = n === 1 ? 'Một chiếc treo ngay trước cửa.' : `Treo cách nhau 60 cm thì cần ${m} m dây. ${n <= 8 ? 'Vừa một hiên nhà.' : n <= 24 ? 'Vừa một khoảng sân.' : 'Đủ cho cả một con ngõ.'}`;
  $('#copy-note').textContent = '';
  $('#slip-text').textContent = n <= TRUOC ? `${n} chiếc dáng ${s.name.toLowerCase()}, lụa màu ${pick.silk.name.toLowerCase()}, ${s.cm[0]}\u00a0×\u00a0${s.cm[1]}\u00a0cm. Tạm tính ${vnd}\u00a0đ.` : `${n} chiếc: hàng trước dáng ${s.name.toLowerCase()}, lụa màu ${pick.silk.name.toLowerCase()}, hàng sau phối thêm dáng và màu khác. Tạm tính ${vnd}\u00a0đ.`;
}
$('#shapes').addEventListener('change', () => { const s = SHAPES[shapeId()]; if (pick.k < 1) pick.from = pick.k > .5 ? pick.to : pick.from; else pick.from = pick.to; pick.to = s; pick.k = still ? 1 : 0; sway.v += .5; describe(); wake(); });
$('#silks').addEventListener('change', () => { pick.silk = SILKS.find(s => s.id === $('input[name=silk]:checked').value); sway.v -= .35; describe(); wake(); });
$('#n').addEventListener('input', e => { pick.n = +e.target.value; describe(); wake(); });
$('#copy').addEventListener('click', async () => { const t = 'Chào xưởng Tắt Nắng, mình muốn đặt ' + $('#slip-text').textContent, n = $('#copy-note'); try { await navigator.clipboard.writeText(t); n.textContent = 'Đã chép. Đây là trang mẫu nên chưa có xưởng nào nhận tin.'; } catch { n.textContent = t; } });
/* vuốt dọc bắt đầu trên thanh trượt là cuộn trang: trả lại số cũ */
let nCu = 24; $('#n').addEventListener('pointerdown', () => { nCu = pick.n; }); $('#n').addEventListener('pointercancel', e => { e.target.value = nCu; pick.n = nCu; describe(); wake(); });
let px = null;
addEventListener('pointermove', e => {
  if (px && renderer) { const dx = clamp((e.clientX - px.x) / Math.max(4, e.timeStamp - px.t), -3, 3), dy = clamp((e.clientY - px.y) / Math.max(4, e.timeStamp - px.t), -3, 3), lx = vw / 2 * (1 + now.x), ly = vh / 2 * (1 - now.y), R = vh * .3 * Math.min(now.s, 1.4), near = Math.exp(-(((e.clientX - lx) ** 2 + (e.clientY - ly) ** 2) / (R * R))); sway.v += dx * near * .17; sway.vz += dy * near * .1; }
  px = { x: e.clientX, y: e.clientY, t: e.timeStamp };
}, { passive: true });

/* ================= Vẽ ================= */
const songEl = $('#song'), sangEl = $('#song-sang'), on = new Float32Array(MAX), plane = new THREE.Matrix4(), backs = $$('#title-back span'), topBar = $('.top'), heroCopy = $('.hero-copy'), notesEl = $('.notes'), benEl = $('.river-in'), clockEl = $('#clock'), underClock = $$('.macro h2, #shapes, #silks, .spec, .river h2, .river-ctl, .dawn h2, .slip'), beats = $$('.beat:not(.macro)>div');
let last = 0, time = 0, raf = 0, yLast = 0, lampOn = 0;
let tailDrop = 0; const viewH = () => 2 * 12 * Math.tan(camera.fov * Math.PI / 360), tailBox = new THREE.Box3();
function draw(t) {
  raf = 0; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (!still) time += dt; readScroll();
  const k = still || !started ? 1 : 1 - Math.exp(-dt * 6.5); for (const f of F) now[f] = started ? lerp(now[f], goal[f], k) : goal[f]; started = true;
  setSky(now.t); const h = clamp(scrollY / (vh * .95));
  backs[0].style.transform = `translate3d(${-h * 16}vw,${-h * 30}vh,0)`; backs[1].style.transform = `translate3d(${tall ? 0 : h * 16}vw,${tall ? -scrollY + 'px' : h * 22 + 'vh'},0)`; const moTen = 1 - smooth(tall ? scrollY / (vh * .34) : h * 1.15); backs.forEach(b => { b.style.opacity = moTen; b.style.visibility = moTen < .01 ? 'hidden' : 'visible'; }); heroCopy.style.opacity = 1 - smooth(scrollY / (vh * (tall ? .22 : .5)));
  if (Math.abs(scrollY - yLast) > 6) { topBar.classList.toggle('away', scrollY > yLast && scrollY > vh * .5); yLast = scrollY; } topBar.classList.toggle('float', scrollY > vh * .5); if (tall || vw <= 760) {
    /* Bến sông trên điện thoại: đèn treo kín mép trên nên đồng hồ xuống góc dưới. Lúc cảnh đang trôi vào, trôi ra thì ẩn để không cắt qua chữ */
    const br = benEl.getBoundingClientRect(), ghim = vw <= 760 && br.top <= 2 && br.bottom >= vh - 2, dangTroi = vw <= 760 && !ghim && br.top < vh * .7 && br.bottom > vh * .3, nb = notesEl.getBoundingClientRect(); clockEl.classList.toggle('duoi', ghim);
    clockEl.style.opacity = ghim || !dangTroi && topBar.classList.contains('away') && !(nb.top < vh * .1 && nb.bottom > vh * .1) && !(vw <= 760 && underClock.some(e => { const r = e.getBoundingClientRect(); return r.top < 230 && r.bottom > -60; })) ? 1 : 0; }
  /* Màn dọc: chữ nằm dưới đèn. Đèn thu về phía mép trên vừa đủ để tua không chạm chữ */
  let fit = 1; if (tall) beats.forEach(b => { const r = b.getBoundingClientRect(); const o = smooth((r.top - vh * .46) / (vh * .1)); b.style.opacity = o; if (tailDrop && o > 0 && r.top < vh) { const tip = vh / 2 * (1 - now.y) + tailDrop * now.s * .98 * vh / viewH(); fit = Math.min(fit, lerp(1, clamp((r.top - 18) / tip, .45, 1), clamp(o * 5))); } });
  /* Bến sông là hai ảnh chụp cùng một dãy nhà: nhá nhem rồi sáng. Đêm xuống thì phủ tối dần */
  const bs = smooth(now.w * 1.25 - .1), nuaDem = smooth((now.t - 19.8) / 3) * (1 - smooth((now.t - 27.7) / 1.1)); songEl.style.opacity = bs; songEl.style.visibility = bs > .004 ? 'visible' : 'hidden'; /* hai ảnh khác góc chụp: tối hẳn một nhịp trước rạng đông rồi mới đổi, không chồng hình */ const toiHan = smooth((now.t - 27.3) / .7) * (1 - smooth((now.t - 28.12) / .9)); sangEl.style.opacity = now.t > 28.05 ? 1 : 0; songEl.style.setProperty('--dem', lerp(lerp(.3, .04, smooth((now.t - 28.2) / 1)) + .32 * nuaDem, .985, toiHan).toFixed(3)); songEl.style.setProperty('--troi', (1.06 - .06 * bs).toFixed(3));
  if (!renderer) return;

  if (pick.k < 1) pick.k = Math.min(1, pick.k + dt / .85); shapeLantern(pick.from, pick.to, smooth(pick.k), now.f);
  tmp.set(goal.first ? SILKS[1].c : pick.silk.c); if (now.v < .02 || goal.first !== draw.f) { if (now.v < .06 || !draw.init || goal.seg > 3.3 || goal.seg < .9) { col.copy(tmp); draw.f = goal.first; draw.init = 1; } } else col.lerp(tmp, still ? 1 : 1 - Math.exp(-dt * 5)); silkMat.color.copy(col); ribMat.color.copy(TRE).lerp(TRE_TOI, now.v); tail.userData.mat.color.copy(col).multiplyScalar(.85);
  /* hàng màu trong bảng: chuyển từ màu cũ sang màu mới cùng nhịp với lụa */
  const hg = SILKS.indexOf(goal.first ? SILKS[1] : pick.silk); if (draw.f !== draw.fc) { draw.fc = draw.f; hangMau.set(hg, hg, 1); } else if (hg !== hangMau.y && draw.f === goal.first) hangMau.set(hangMau.z > .5 ? hangMau.y : hangMau.x, hg, 0); hangMau.z = still ? 1 : hangMau.z + (1 - hangMau.z) * (1 - Math.exp(-dt * 5));
  silkMesh.visible = now.v > .004; shared.uReveal.value = now.v;
  /* Bóng bật: nháy một nhịp rồi giữ */
  lampOn = now.l; const fl = still ? 1 : lampOn > .05 && lampOn < .55 ? .55 + .45 * Math.sign(Math.sin(lampOn * 58)) : 1 + .018 * Math.sin(time * 7.3) * Math.sin(time * 3.1);
  shared.uLit.value = Math.pow(lampOn, 1.4); shared.uFlick.value = fl; shared.uSize.value = now.s * fit * .98; bulb.material.emissiveIntensity = 3.2 * lampOn * fl; lampL.intensity = 6 * lampOn * fl; lampL.color.copy(col).lerp(tmp.set('#ffd9a0'), .55);

  /* Đung đưa như con lắc, tua đi sau một nhịp */
  if (!still) { sway.v += (-sway.a * 5.2 - sway.v * .85 + .12 * Math.sin(time * .9) + .05 * Math.sin(time * 2.3)) * dt; sway.a += sway.v * dt; sway.vz += (-sway.az * 5.2 - sway.vz * .9 + .07 * Math.sin(time * .7 + 1)) * dt; sway.az += sway.vz * dt; sway.w += ((sway.a - sway.b) * 26 - sway.w * 3.2) * dt; sway.b += sway.w * dt; }
  const H = 2 * 12 * Math.tan(camera.fov * Math.PI / 360), W = H * camera.aspect, rv = now.w; camera.position.set(0, 0, 12); camera.rotation.set(rv * (tall ? -.045 : .035), 0, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  lantern.visible = now.y < 1.9; lantern.position.set(now.x * W / 2, H / 2 - (H / 2 - now.y * H / 2) * fit, 0); lantern.scale.setScalar(now.s * fit * .98); const hang = 5;
  body.rotation.set(sway.az * .5, time * (.13) + goal.seg * .75, 0); lantern.rotation.z = now.rz + sway.a * .32; lantern.position.x += Math.sin(sway.a * .32) * hang * .25; cord.visible = Math.abs(now.rz) < .35; cord.material.opacity = 1; cord.rotation.z = -now.rz;
  tail.rotation.set(0, 0, 0); tail.rotation.z = (sway.b - sway.a) * .9 * Math.cos(body.rotation.y) - now.rz * .0; tail.rotation.x = (sway.b - sway.a) * .9 * Math.sin(body.rotation.y);
  glow.material.opacity = .5 * Math.pow(lampOn, 1.5) * (1 - span(1.6, 3, now.s)); glow.material.color.copy(col).lerp(tmp.set('#ff8420'), .55); glow.scale.setScalar(7.2 + pick.to.r(.5) * 1.4);
  lantern.updateMatrixWorld(true); if (!tailDrop && now.f < .01 && lantern.visible) tailDrop = (lantern.position.y - tailBox.setFromObject(tail).min.y) / lantern.scale.y; shared.uBulb.value.setFromMatrixPosition(bulb.matrixWorld).applyMatrix4(camera.matrixWorldInverse); lampL.position.setFromMatrixPosition(bulb.matrixWorld);

  river.visible = rv > .01 && denXong;
  if (river.visible) {
    const far = (1 - smooth(rv)); river.position.set(0, -far * 12, 0); water.position.y = WATER; gio.value = time; waterMat.uniforms.uFade.value = smooth(rv * 1.5) * (tall ? .6 : 1) * (1 - .7 * smooth((now.t - 28.1) / .8));
    shapeCrowd(pick.to, pick.silk); let tong = 0;
    /* Mỗi chiếc bật và tắt vào một lúc khác nhau */
    spots.xa.forEach((p, k) => { const i = p.i, want = i < pick.n ? 1 : 0; on[i] = still ? want : lerp(on[i], want, 1 - Math.exp(-dt * (5 - (i % 5) * .5))); const g = on[i] < .004 ? 0 : 1 - Math.pow(1 - on[i], 3), tre = p.h * .5; p.sang = clamp(on[i] * 1.6 - .6) * smooth((lampOn - tre) / .4) * smooth((rv - .3 - tre * .8) / .22); aOn[k * 2] = g; aOn[k * 2 + 1] = p.sang; tong += p.sang; });
    crowd.geometry.attributes.aOn.needsUpdate = true; amDay(); halo.material.uniforms.uMo.value = .3; const am = (tong / MAX).toFixed(3); if (am !== draw.am) songEl.style.setProperty('--am', draw.am = am);
    river.updateMatrixWorld(true);
    /* Ảnh phản chiếu: dựng lại cảnh từ máy quay lật qua mặt nước */
    const wy = WATER + river.position.y; mirror.copy(camera); mirror.matrixAutoUpdate = false; plane.set(1, 0, 0, 0, 0, -1, 0, 2 * wy, 0, 0, 1, 0, 0, 0, 0, 1); mirror.matrixWorld.copy(plane).multiply(camera.matrixWorld); mirror.matrixWorldInverse.copy(mirror.matrixWorld).invert(); mirror.matrixWorldAutoUpdate = false;
    waterMat.uniforms.uM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(camera.projectionMatrix).multiply(mirror.matrixWorldInverse);
    water.visible = false; const lv = lantern.visible, tm = renderer.toneMapping; lantern.visible = false; renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, mirror); renderer.setRenderTarget(null); renderer.toneMapping = tm; water.visible = true; lantern.visible = lv;
  }
  renderer.render(scene, camera);
  if (!still && !document.hidden) wake();
}
const wake = () => { if (!raf) raf = requestAnimationFrame(draw); };

if (renderer) {
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05; renderer.setClearColor(0, 0);
  const env = new THREE.Scene(); env.background = new THREE.Color('#6f8191'); for (const [p, s, c, i] of [[[-7, 3, 3], [5, 6], '#ffc68c', 5], [[6, 4, 2], [3, 7], '#bcd6ea', 2.6], [[0, 8, 0], [9, 5], '#dfeaf2', 2], [[0, -6, 2], [12, 6], '#c98b5e', .9]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(...s), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); env.add(m); }
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .035).texture; pm.dispose();
  sun = new THREE.DirectionalLight('#ffd2a0', 3); sun.position.set(-6, 3.2, 5); hemi = new THREE.HemisphereLight('#9ab', '#c96', 1); lampL = new THREE.PointLight('#ffca80', 0, 9, 1.6); scene.add(sun, hemi, lampL);
  buildLantern(); buildRiver(); /* Dịch shader bến sông ngay lúc tải, khỏi khựng khi cuộn tới */ shapeCrowd(SHAPES.tron, SILKS[0]); river.visible = true; water.visible = false; renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null); water.visible = true; renderer.render(scene, camera); river.visible = false; canvas.addEventListener('webglcontextlost', e => e.preventDefault());
}
describe(); measure(); await document.fonts.ready; measure();
new ResizeObserver(() => { measure(); wake(); }).observe(document.body); addEventListener('resize', () => { measure(); wake(); }); addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', () => { last = 0; wake(); });
wake();
