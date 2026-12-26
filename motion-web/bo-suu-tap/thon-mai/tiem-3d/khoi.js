// Dựng khối từ ảnh cắt nền: vật tròn xoay (bình, giỏ, hũ), tấm nổi (hoa, lá, tượng) và hộp.
import * as THREE from 'three';
const VS = `varying vec2 vU; varying float vN; varying vec3 vW,vC; void main(){ vU = uv; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz;
 vec3 n = normalize(mat3(modelMatrix)*normal); vN = abs(dot(n, normalize(cameraPosition-w.xyz))); vC = mat3(viewMatrix)*n; gl_Position = projectionMatrix*viewMatrix*w; }`;
// uTay: đang cầm trên tay (0 tới 1), uKhoi: món đó ăn sáng tối theo khối nhiều hay ít
const FS = `varying vec2 vU; varying float vN; varying vec3 vW,vC; uniform sampler2D map; uniform float uToi,uSang,uCat,uMep,uDay,uTay,uKhoi; uniform vec3 uMau;
void main(){ if(vU.y<uDay) discard; vec4 c = texture2D(map, vU); if(uCat>0.){ c.a = (c.a-.5)/max(fwidth(c.a),.0001)+.5; if(c.a<.02) discard; } else c.a = 1.;
 c.rgb *= uMau*uSang*mix(1., mix(.62,1.,smoothstep(0.,.75,vN)), uMep)*uToi;
 if(uTay>0.){ vec3 n = normalize(vC); if(n.z<0.) n = -n; float s = dot(n, vec3(-.47,.45,.76)); c.rgb *= mix(1., mix(.6,1.06,smoothstep(-.15,.8,s)), uKhoi*uTay); c.rgb -= max(c.rgb-.78,0.)*.5*uTay; }
 gl_FragColor = vec4(c.rgb, clamp(c.a,0.,1.)); }`;
export function taoKho(renderer, K) {
  const hinh = {}, nap = new THREE.ImageLoader(), geo = {}; const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy()), cho = [];
  const layHinh = (n) => (hinh[n] ??= (() => { const t = new THREE.Texture();
    // mạng chập chờn thì tải lại vài lần; vẫn hỏng thì báo lỗi để trang chuyển sang bản ảnh, không để món đen thui
    cho.push(new Promise((xong, hong) => { const thu = (lan) => nap.load(`tiem-3d/hinh/${n}.webp`, (im) => { t.image = im; t.needsUpdate = true; xong(); }, undefined, () => (lan < 4 ? setTimeout(thu, 400 * lan, lan + 1) : hong(new Error('thiếu hình ' + n)))); thu(1); }));
    t.colorSpace = THREE.NoColorSpace; t.anisotropy = aniso; t.wrapS = t.wrapT = K[n] || n.startsWith('hop') || ['tu', 'tuong-sau', 'so-103'].includes(n) ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; return t; })());
  const vatLieu = (n, cat, mep = 1) => { const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide, uniforms: { map: { value: layHinh(n) }, uToi: { value: 1 }, uSang: { value: 1 }, uDay: { value: 0 }, uTay: { value: 0 }, uKhoi: { value: cat ? (/hoa$|^cay|^bui/.test(n) ? 0.35 : 1) : mep ? 0.8 : 0 }, uCat: { value: cat ? 1 : 0 }, uMep: { value: mep }, uMau: { value: new THREE.Color(1, 1, 1) } } }); m.alphaToCoverage = !!cat; return m; };
  function hinhTron(k) {
    const N = k.r.length - 1, S = N < 20 ? 18 : 40, p = [], u = [], ix = [], H = (k.yb - k.yt) * k.ml, X = (x) => (k.doi === 'phai' ? Math.abs(x) : k.doi === 'trai' ? -Math.abs(x) : x);
    const diem = (r, x, z, y, hang) => { p.push(x * k.mx, y, z * k.mx); u.push((k.truc + X(x) * 0.955) / k.w, 1 - Math.min(k.h - 1.5, Math.max(1.5, hang)) / k.h); };
    for (let j = 0; j <= N; j++) for (let i = 0; i <= S; i++) { const a = i / S * Math.PI * 2, r = k.r[j], c = Math.cos(a), t = j / N; diem(r, Math.sin(a) * r, c * r, H * (1 - t), k.yt + t * (k.yb - k.yt) + (k.et + (k.e - k.et) * Math.min(1, t * 3)) * r * Math.abs(c) * 0.97); }
    for (let j = 0; j < N; j++) for (let i = 0; i < S; i++) { const a = j * (S + 1) + i, b = a + S + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    const r0 = k.r[0], g0 = p.length / 3, chiSo = ix.length; for (let v = 0; v <= 4; v++) for (let i = 0; i <= S; i++) { const a = i / S * Math.PI * 2, r = r0 * v / 4, x = Math.sin(a) * r, z = Math.cos(a) * r; diem(r, x, z, H - (1 - (v / 4) ** 4) * r0 * k.mx * 0.12, k.yt + k.et * z * 0.97); } // miệng
    for (let v = 0; v < 4; v++) for (let i = 0; i < S; i++) { const a = g0 + v * (S + 1) + i, b = a + S + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = luoi(p, u, ix); g.addGroup(0, chiSo, 0); g.addGroup(chiSo, ix.length - chiSo, 1); return g;
  }
  function luoi(p, u, ix) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; }
  function hinhNoi(k, day) {
    const p = [], u = [], ix = [], w = k.w * k.ml, h = k.h * k.ml, d = Math.min(w, h) * day; for (let j = 0; j < k.nh; j++) for (let i = 0; i < k.nw; i++) { const a = i / (k.nw - 1), b = j / (k.nh - 1); p.push((a - 0.5) * w, (1 - b) * h, (k.sau[j * k.nw + i] / 100 - 0.45) * d); u.push(a, 1 - b); }
    for (let j = 0; j < k.nh - 1; j++) for (let i = 0; i < k.nw - 1; i++) { const a = j * k.nw + i, b = a + k.nw; ix.push(a, b, a + 1, a + 1, b, b + 1); } return luoi(p, u, ix);
  }
  const DAY = { 'sen-mit': 0.42, 'bang-ten': 0.05, 'bang-cham': 0.05, tui: 0.12, 'tem-109': 0.02, 'bang-lt': 0.05, 'trai-cay': 0.3, 'sen-hoa': 0.4, 'cay-xanh': 0.5, 'gio-sen-hoa': 0.18, 'nhang-bo': 0.6, 'cay-lon': 0.35, 'bui-cay': 0.35 };
  const LOP = new Set(['cay-lon', 'cay-xanh', 'sen-hoa', 'cay-nho', 'cay-phai']);
  /** Trả về một nhóm, chân ở gốc tọa độ, mặt trước nhìn về +z. */
  function dung(t, co3, hinhHop) {
    const g = new THREE.Group();
    if (t === 'HOP') {
      const [w, h, d] = co3, b = geo[co3] ??= new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), M = { 'nen-vuong': ['ben', 'ben', 'tren', 'tren', 'truoc', 'ben'].map((x) => 'nen-vuong-' + x), gio: ['gio-truoc', 'gio-truoc', 'gio-tren', 'gio-tren', 'gio-truoc', 'gio-truoc'], 'hop-dai': ['hop-tron', 'hop-tron', 'hop-dai-tren', 'hop-dai-tren', 'hop-tron', 'hop-tron'] }[hinhHop] || ['hop-tron', 'hop-tron', 'hop-tron', 'hop-tron', hinhHop, 'hop-tron'];
      const m = M.map((n, i) => { const v = vatLieu(n, false, 0), s = [0.72, 0.8, 1.12, 0.4, 1, 0.8][i]; const kr = n === 'hop-tron' ? 1.12 : 1; v.uniforms.uMau.value.setRGB(s * kr, s * kr, s * kr); return v; }); g.add(new THREE.Mesh(b, m)); return g;
    }
    const k = K[t]; if (k.kieu === 'tron') {
      const than = vatLieu(t, false), mieng = vatLieu(t, false, 0); if (t.endsWith('-chau')) mieng.uniforms.uMau.value.setRGB(0.42, 0.36, 0.28); g.add(new THREE.Mesh(geo[t] ??= hinhTron(k), [than, mieng]));
      if (k.ben) { const x1 = k.truc - Math.max(...k.r) * 0.45, w = x1 * k.mx, h = k.h * k.ml; geo[t + '/quai'] ??= new THREE.PlaneGeometry(w, h); const q = geo[t + '/quai']; if (!q.sua) { q.sua = 1; const uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * x1 / k.w); }
        const v = vatLieu(t, true, 0); for (let i = -4; i <= 4; i++) { const m = new THREE.Mesh(q, v); m.position.set((x1 / 2 - k.truc) * k.mx, (k.yb - k.h / 2) * k.ml, i * 0.0011); g.add(m); } }
    } else { const day = DAY[t] ?? (t.endsWith('hoa') ? 0.55 : 0.45), m = new THREE.Mesh(geo[t] ??= hinhNoi(k, day), vatLieu(t, true, 0)); g.add(m);
      // bó hoa và cây: thêm hai lớp của chính bó đó xoay ra sau, tối hơn, để đi ngang thấy có bề dày
      if (LOP.has(t) || /^chau-.*hoa$/.test(t)) for (const [q, z, c] of [[0.85, -0.16, 0.84], [-0.95, -0.2, 0.74]]) { const v = vatLieu(t, true, 0); v.uniforms.uMau.value.setScalar(c); v.uniforms.uDay.value = 0.3; const e = new THREE.Mesh(geo[t], v); e.rotation.y = q; e.position.z = z * k.w * k.ml; e.scale.setScalar(0.95); e.userData.lop = 1; g.add(e); } }
    return g;
  }
  return { dung, layHinh, xong: () => Promise.all(cho) };
}
