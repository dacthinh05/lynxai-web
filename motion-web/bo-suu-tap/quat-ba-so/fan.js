/* Dựng quạt bàn bằng mã: lồng dây thép, cánh nhựa trong, dải lụa mô phỏng theo từng đoạn. Đơn vị: bán kính lồng = 1. */
import * as THREE from '../_shared-3d/three.module.min.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t, smooth = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
export const COLORS = { kem: ['#f6ead2', '#1577c9', '#d8c9ab'], dua: ['#3f8f5c', '#ffd23f', '#2d6e45'], gach: ['#e2583a', '#fff0d6', '#a93a22'], than: ['#2b2a2c', '#ff6a3a', '#161517'] };

/* ---------- Sân khấu: đèn hộp mềm tự dựng để kim loại có gì mà phản chiếu ---------- */
export function makeStage(rd) {
  rd.toneMapping = THREE.NeutralToneMapping; rd.toneMappingExposure = 1.02; rd.shadowMap.enabled = true; rd.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), env = new THREE.Scene(); env.background = new THREE.Color('#8f8a84');
  const slab = (w, h, x, y, z, k, col = '#ffffff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  slab(9, 5, -2, 8, 3, 4.6); slab(3, 9, -8, 2, 4, 3.2); slab(2, 8, 8, 1, 3, 2.6, '#fff1de'); slab(14, 14, 0, -7, 0, .55, '#ffcfa8'); slab(5, 1.2, 1, 3, 9, 2.8);
  const pm = new THREE.PMREMGenerator(rd); scene.environment = pm.fromScene(env, .03).texture; scene.environmentIntensity = .82; pm.dispose();
  const key = new THREE.DirectionalLight('#fff6e8', 2.5); key.position.set(-3.4, 6.2, 5.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 1, far: 18 }); key.shadow.radius = 5; key.shadow.bias = -.0006; key.shadow.normalBias = .012; key.target.position.set(.2, -.6, 0); scene.add(key, key.target);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .3, color: '#2a0d02' })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.985; floor.receiveShadow = true; scene.add(floor);
  return { scene, key, floor, flat(on) { floor.position.y = on ? 0 : -1.985; key.position.set(...(on ? [-4.5, 8, -3.4] : [-3.4, 6.2, 5.2])); key.target.position.set(0, on ? 0 : -.6, 0); const k = on ? 5.2 : 3.4; Object.assign(key.shadow.camera, { left: -k, right: k, top: k, bottom: -k }); key.shadow.camera.updateProjectionMatrix(); }, reset() { this.flat(false); } };
}

/* ---------- Từng món ---------- */
const chrome = () => new THREE.MeshStandardMaterial({ color: '#dfe1e2', metalness: 1, roughness: .2 });
const enamel = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .34, clearcoat: 1, clearcoatRoughness: .08 });
const tube = (pts, r, seg = 28) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 6);
function cage(front, body, sh = true) {
  const g = new THREE.Group(), s = front ? 1 : -1, prof = r => s * (front ? .06 + .27 * Math.sqrt(Math.max(0, 1 - ((r - .2) / .8) ** 2.6)) : .03 + .3 * Math.sqrt(Math.max(0, 1 - ((r - .3) / .7) ** 2.4)));
  const r0 = front ? .2 : .3, pts = []; for (let i = 0; i <= 12; i++) { const r = lerp(r0, 1, (i / 12) ** .8); pts.push(V(r, 0, prof(r))); }
  const N = front ? 88 : 56, wire = new THREE.InstancedMesh(tube(pts, .0068), chrome(), N), m = new THREE.Matrix4(); for (let i = 0; i < N; i++) wire.setMatrixAt(i, m.makeRotationZ(i / N * Math.PI * 2)); wire.castShadow = sh; wire.frustumCulled = false; g.add(wire);
  for (const r of front ? [.46, .74] : [.55, .8]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, .0085, 6, 120), chrome()); t.position.z = prof(r) - s * .012; t.castShadow = true; g.add(t); }
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, front ? .03 : .02, 14, 160), front ? body : chrome()); rim.position.z = s * .035; rim.castShadow = rim.receiveShadow = true; g.add(rim);
  if (front) {
    const pl = new THREE.Mesh(new THREE.LatheGeometry([[0, .075], [.12, .073], [.175, .06], [.205, .03], [.212, 0], [.2, -.02]].map(p => new THREE.Vector2(...p)), 64), body); pl.rotation.x = Math.PI / 2; pl.position.z = prof(.2) - .005; pl.castShadow = pl.receiveShadow = true; g.add(pl);
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#e4311b'; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill(); x.fillStyle = '#fff6e4'; x.font = '900 150px Unb,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('3', 124, 136); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const d = new THREE.Mesh(new THREE.CircleGeometry(.118, 48), new THREE.MeshPhysicalMaterial({ map: tx, transparent: true, roughness: .3, clearcoat: 1 })); d.position.z = prof(.2) + .0745; g.add(d);
  } else { const pl = new THREE.Mesh(new THREE.CylinderGeometry(.31, .31, .03, 64), chrome()); pl.rotation.x = Math.PI / 2; pl.position.z = prof(.3); g.add(pl); }
  return g;
}
function bladeGeo() {
  const A = 30, B = 18, pos = [], uv = [], idx = []; for (let i = 0; i <= A; i++) { const u = i / A, r = lerp(.13, .9, u), tip = Math.sqrt(Math.max(0, 1 - ((u - .5) / .5 > 0 ? ((u - .5) / .5) ** 5 : 0))), wd = lerp(.62, 1.5, smooth(u * 1.25)) * lerp(.35, 1, tip), mid = -.28 * u; for (let j = 0; j <= B; j++) { const v = j / B, a = mid + (v - .5) * wd, z = (v - .5) * wd * r * lerp(.62, .34, u) + .05 * Math.sin(v * Math.PI) * u; pos.push(Math.cos(a) * r, Math.sin(a) * r, z); uv.push(u, v); } }
  for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = i * (B + 1) + j, b = a + B + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const BG = bladeGeo();
function blades(col, ghosts = 1) {
  const g = new THREE.Group(), mat = new THREE.MeshPhysicalMaterial({ color: col, transparent: true, opacity: .8, roughness: .12, clearcoat: 1, side: THREE.DoubleSide, depthWrite: ghosts === 1, envMapIntensity: 1.1 }), im = new THREE.InstancedMesh(BG, mat, 3 * ghosts); im.frustumCulled = false; g.add(im); const M = new THREE.Matrix4();
  g.pose = (a, blur) => { for (let k = 0; k < ghosts; k++) for (let i = 0; i < 3; i++) im.setMatrixAt(k * 3 + i, M.makeRotationZ(a + i * 2.0944 - (ghosts > 1 ? k / (ghosts - 1) * blur : 0))); im.instanceMatrix.needsUpdate = true; mat.opacity = ghosts > 1 ? 1 - Math.pow(1 - .8, 1 / lerp(1, ghosts * .5, Math.min(1, blur / 1.1))) : .8; im.count = blur < .015 && ghosts > 1 ? 3 : 3 * ghosts; if (im.count === 3) mat.opacity = .8; };
  g.pose(.3, 0); im.castShadow = ghosts === 1; const hub = new THREE.Mesh(new THREE.LatheGeometry([[0, .1], [.09, .095], [.135, .06], [.15, 0], [.15, -.1], [0, -.1]].map(p => new THREE.Vector2(...p)), 48), new THREE.MeshPhysicalMaterial({ color: col, roughness: .2, clearcoat: 1 })); hub.rotation.x = Math.PI / 2; g.add(hub); g.mats = [mat, hub.material]; return g;
}
function motor(body, dark) { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.LatheGeometry([[0, -.98], [.12, -.97], [.23, -.9], [.29, -.76], [.31, -.6], [.315, -.42], [.3, -.36], [0, -.36]].map(p => new THREE.Vector2(...p)), 72), body); m.rotation.x = Math.PI / 2; m.castShadow = m.receiveShadow = true; g.add(m); const b = new THREE.Mesh(new THREE.TorusGeometry(.313, .012, 8, 80), chrome()); b.position.z = -.5; g.add(b); const kn = new THREE.Mesh(new THREE.CylinderGeometry(.035, .042, .13, 24), dark); kn.position.set(0, .35, -.66); kn.castShadow = true; g.add(kn); return g; }
function stand(body, dark, keyMat) {
  const g = new THREE.Group(), add = (geo, m, x, y, z, rx = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  add(new THREE.LatheGeometry([[.085, 0], [.09, .5], [.1, .9], [.125, 1.12], [.17, 1.3], [0, 1.3]].reverse().map(([r, y]) => new THREE.Vector2(r, -y)), 48), body, 0, -.36, -.62); const neck = add(new THREE.SphereGeometry(.125, 40, 24), dark, 0, -.33, -.62); neck.scale.set(1, 1.05, 1);
  const s = new THREE.Shape(), a = .72, b = .56, r = .3; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
  const bg = new THREE.ExtrudeGeometry(s, { depth: .12, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 8, curveSegments: 24 }); bg.rotateX(-Math.PI / 2); add(bg, body, 0, -1.92, -.34); const foot = new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: false, curveSegments: 16 }); foot.rotateX(-Math.PI / 2); add(foot, dark, 0, -1.985, -.34);
  const tray = add(new THREE.BoxGeometry(.86, .02, .24), dark, 0, -1.745, -.02); tray.receiveShadow = true; g.keys = [0, 1, 2, 3].map(i => { const k = new THREE.BoxGeometry(.185, .09, .2); return add(k, i ? keyMat[1] : keyMat[0], -.315 + i * .21, -1.7, -.02, .1); }); return g;
}

/* ---------- Dải lụa ---------- */
class Ribbon {
  constructor(a, r, len, col, ph) { this.N = 22; this.seg = len / (this.N - 1); this.ph = ph; this.at = V(Math.cos(a) * r, Math.sin(a) * r, .325); this.p = Array.from({ length: this.N }, (_, i) => V(this.at.x, this.at.y - i * this.seg, this.at.z + .02)); this.q = this.p.map(v => v.clone()); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.N * 6), 3)); const idx = []; for (let i = 0; i < this.N - 1; i++) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } g.setIndex(idx); this.mesh = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: col, side: THREE.DoubleSide, roughness: .5, sheen: 1, sheenRoughness: .4 })); this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; }
  /* mô phỏng trong hệ tọa độ của quạt: gió thổi theo +z, trọng lực theo -y */
  step(t, dt, w) { const { p, q, N, seg, ph } = this, d2 = dt * dt, T = V(0, 0, 0); for (let i = 1; i < N; i++) { const u = i / N, v = p[i], o = q[i], keep = .982, x = v.x, y = v.y, z = v.z, fl = Math.sin(t * (7 + w * 13) - i * .55 + ph), f2 = Math.sin(t * (4.1 + w * 6) - i * .31 + ph * 2.3); v.x += (x - o.x) * keep + (fl * w * 13 + this.at.x * w * 5) * d2; v.y += (y - o.y) * keep + (-5.2 + w * (2.6 + this.at.y * 5) + f2 * w * 11) * d2; v.z += (z - o.z) * keep + (w * 30 * (1 - .35 * u) + fl * w * 4) * d2; o.set(x, y, z); if (v.z < .34) v.z = .34; }
    for (let k = 0; k < 14; k++) { p[0].copy(this.at); for (let i = 1; i < N; i++) { T.subVectors(p[i], p[i - 1]); const l = T.length() || 1e-6, c = (l - seg) / l; if (i === 1) p[i].addScaledVector(T, -c); else { p[i].addScaledVector(T, -c * .5); p[i - 1].addScaledVector(T, c * .5); } } } }
  mesh_(t, w) { const P = this.mesh.geometry.attributes.position, T = V(0, 0, 0), S = V(1, 0, 0), B = V(0, 0, 0), flow = smooth(w * 5); for (let i = 0; i < this.N; i++) { const a = this.p[Math.max(0, i - 1)], b = this.p[Math.min(this.N - 1, i + 1)], c = this.p[i]; T.subVectors(b, a).normalize(); B.crossVectors(T, S).normalize(); const tw = (1 - flow) * 1.5 + flow * (.35 * Math.sin(i * .42 - t * 5 + this.ph) + .3), h = .05 * (i > this.N - 2 ? .7 : 1), x = (B.x * Math.cos(tw) + S.x * Math.sin(tw)) * h, y = B.y * Math.cos(tw) * h, z = B.z * Math.cos(tw) * h; P.setXYZ(i * 2, c.x + x, c.y + y, c.z + z); P.setXYZ(i * 2 + 1, c.x - x, c.y - y, c.z - z); } P.needsUpdate = true; this.mesh.geometry.computeVertexNormals(); }
}

/* ---------- Ráp lại ---------- */
export function makeFan(color, o = {}) {
  const [c, b, d] = COLORS[color], body = enamel(c), dark = new THREE.MeshStandardMaterial({ color: d, roughness: .45 }), km = [new THREE.MeshPhysicalMaterial({ color: '#e4311b', roughness: .3, clearcoat: 1 }), new THREE.MeshPhysicalMaterial({ color: '#fff8ea', roughness: .3, clearcoat: 1 })];
  const root = new THREE.Group(), head = new THREE.Group(), bl = blades(b, o.still && !o.quay ? 1 : 14), st = stand(body, dark, km); head.add(cage(false, body, !o.still), motor(body, dark), bl, cage(true, body, !o.still)); root.add(head, st); const ribs = o.ribbons === false ? [] : [[-.5, .74, 1.75, '#e4311b', 0], [.55, .74, 1.6, '#fff6e4', 1.7], [2.3, .74, 1.7, '#ffb21a', 3.1], [3.9, .74, 1.55, '#0f7a5a', 4.4]].map(q => new Ribbon(...q)); ribs.forEach(r => { r.mesh_(0, 0); head.add(r.mesh); });
  if (!o.still) { root.rotation.y = .62; head.rotation.x = -.06; } let ang = .3, om = 0, acc = 0;
  return { root, spin(dt, L) { om = [0, 9, 17, 30][Math.floor(L)] + (L % 1) * ([9, 17, 30, 30][Math.floor(L)] - [0, 9, 17, 30][Math.floor(L)]); ang -= om * dt; bl.pose(ang, Math.min(1.35, om * .034)); }, paint(k) { const [a, e, f] = COLORS[k]; body.color.set(a); dark.color.set(f); bl.mats.forEach(m => m.color.set(e)); }, update(t, dt, L, n, w) { om = [0, 9, 17, 30][Math.floor(L)] + (L % 1) * ([9, 17, 30, 30][Math.floor(L)] - [0, 9, 17, 30][Math.floor(L)]); ang -= om * dt; bl.pose(ang, Math.min(1.35, om * .034) * -1 * -1); acc = Math.min(.05, acc + dt); while (acc >= 1 / 120) { acc -= 1 / 120; ribs.forEach(r => r.step(t, 1 / 120, w)); } ribs.forEach(r => r.mesh_(t, w)); head.rotation.z = Math.sin(t * 41) * .0016 * w; st.keys.forEach((k, i) => { const y = i === n ? -1.728 : -1.692; k.position.y += (y - k.position.y) * Math.min(1, dt * 18 || 1); }); } };
}
/* Bày phẳng để chụp từ trên xuống */
makeFan.parts = (color, tall) => {
  const [c, b, d] = COLORS[color], body = enamel(c), dark = new THREE.MeshStandardMaterial({ color: d, roughness: .45 }), g = new THREE.Group(), lay = (o, x, z, y = .3, rz = 0) => { const q = new THREE.Group(); o.rotation.set(-Math.PI / 2, 0, rz); q.add(o); q.position.set(x, y, z); g.add(q); };
  const P = tall ? [[-.98, -2.35], [1.18, -2.1], [-1.0, .1], [1.2, .25], [.1, 2.55]] : [[-3.55, -.1], [-1.28, .12], [.92, -.12], [2.5, -.62], [3.95, .05]];
  lay(cage(true, body), ...P[0], .05); lay(blades(b), ...P[1], .22, .5); lay(cage(false, body), ...P[2], .35); const m = motor(body, dark); m.rotation.y = Math.PI / 2; const mq = new THREE.Group(); m.position.x = .64; mq.add(m); mq.position.set(P[3][0], .32, P[3][1]); mq.rotation.y = .5; g.add(mq);
  const km = [new THREE.MeshPhysicalMaterial({ color: '#e4311b', roughness: .3, clearcoat: 1 }), new THREE.MeshPhysicalMaterial({ color: '#fff8ea', roughness: .3, clearcoat: 1 })], s = stand(body, dark, km), sq = new THREE.Group(); s.rotation.x = -Math.PI / 2; s.position.set(0, .92, -1.1); sq.add(s); sq.position.set(P[4][0], 0, P[4][1]); if (tall) sq.rotation.y = Math.PI / 2; g.add(sq);
  const nut = new THREE.Mesh(new THREE.CylinderGeometry(.13, .15, .12, 24), dark); nut.position.set(tall ? 1.2 : 2.35, .06, tall ? 1.15 : .72); nut.castShadow = true; g.add(nut); return g;
};
