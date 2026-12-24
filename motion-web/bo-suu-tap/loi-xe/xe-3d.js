/* Cảnh R1: Three.js, ánh sáng dựng bằng code, nền trong suốt để lộ ảnh đường phố phía sau. */
import * as T from '../_shared-3d/three.module.min.js';
const COLORS = {ngoc: 0x2c8573, dado: 0xa9412a, den: 0x2a3036};
let mats;
function materials() {
  const p = (color, roughness, metalness, more) => new T.MeshPhysicalMaterial({color, roughness, metalness, side: T.DoubleSide, ...more});
  return mats || (mats = {
    rubber: p(0x17191b, .82, 0), metal: p(0xb9c0c1, .3, 1), chrome: p(0xe2e6e6, .14, 1), edge: p(0x1a1d1f, .42, .35),
    wire: p(0xaab2b4, .28, 1), gold: p(0xa98d57, .32, 1), decal: p(0xe6efe8, .5, 0), pack: p(0x23292b, .38, .25, {clearcoat: .6, clearcoatRoughness: .25}),
    packEnd: p(0x121516, .5, .2), darkRotor: p(0x2b3032, .36, .8),
    led: p(0xfff6df, .3, 0, {emissive: 0xffe9bd, emissiveIntensity: 1.1}), red: p(0xd9281a, .3, 0, {emissive: 0xd9200f, emissiveIntensity: .7})
  });
}
function room(renderer) {
  const s = new T.Scene(), g = new T.PMREMGenerator(renderer);
  s.background = new T.Color(0x2b3b45);
  const panel = (x, y, z, w, h, k, c = 0xffffff) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide}));
    m.position.set(x, y, z); m.lookAt(0, .5, 0); s.add(m);
  };
  // Trời xanh lạnh phía trên, nắng thấp ấm phía sau bên phải, mặt đường ướt phản lên từ dưới: cùng ánh sáng với ảnh màn đầu.
  panel(0, 6, 1, 9, 4, 4.2, 0xbfd6e8); panel(-6, 2.6, 3, 2.4, 5, 4.6, 0xa9c6dc); panel(5.6, 2.6, -4, 2.6, 4, 17, 0xffd3a0);
  panel(-1, 2.2, -7, 7, 1.6, 2.6, 0xffe3c0); panel(0, -3, 0, 14, 14, .3, 0x5f7f92); panel(1, 1.6, 8, 5, .8, 3.4, 0xcfe0ec); panel(-3, 3, 7, .7, 5, .02); panel(3.4, 3, 7, .7, 5, .02);
  const t = g.fromScene(s, .025).texture; g.dispose(); return t;
}
function blob() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(5,12,17,.62)'); g.addColorStop(.35, 'rgba(5,12,17,.3)'); g.addColorStop(1, 'rgba(5,12,17,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c);
}
export function stage(canvas) {
  const renderer = new T.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1.22;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(24, 1.6, .1, 30), bike = new T.Group();
  scene.environment = room(renderer); scene.environmentIntensity = .95; scene.add(bike);
  const key = new T.DirectionalLight(0xffd9ae, 3.4);
  key.position.set(2.7, 3.1, -2.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 7; key.shadow.bias = -.0004; key.shadow.normalBias = .006;
  Object.assign(key.shadow.camera, {left: -2.2, right: 2.2, top: 2.2, bottom: -2.2, near: .5, far: 10}); scene.add(key);
  const floor = new T.Mesh(new T.PlaneGeometry(9, 9), new T.ShadowMaterial({opacity: .42, color: 0x081218}));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const tex = blob(), soft = (w, d) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({map: tex, transparent: true, depthWrite: false})); m.rotation.x = -Math.PI / 2; m.position.y = .002; scene.add(m); return m; };
  const under = soft(2.2, .7), feet = [soft(.42, .17), soft(.42, .17)]; under.material.opacity = .5;
  const paint = new T.MeshPhysicalMaterial({color: COLORS.ngoc, roughness: .34, metalness: .38, clearcoat: 1, clearcoatRoughness: .06, side: T.DoubleSide});
  const parts = {}, v = new T.Vector3(), den = key.position.clone(), doc = new T.Vector3(0, 1, 0);
  let lost = false;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; canvas.classList.remove('camera-ready'); });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; });
  return {
    set(mesh, color, base) {
      const m = materials(); paint.color.set(COLORS[color]); scene.environmentIntensity = color === 'den' ? 1.3 : .95;
      for (const k in parts) { parts[k].traverse(o => o.geometry?.dispose()); bike.remove(parts[k]); delete parts[k]; }
      for (const g of Object.values(mesh.groups)) {
        if (!g.data.length) continue;
        const b = new T.InterleavedBuffer(new Float32Array(g.data), 6), geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.InterleavedBufferAttribute(b, 3, 0)); geo.setAttribute('normal', new T.InterleavedBufferAttribute(b, 3, 3));
        const o = new T.Mesh(geo, g.name === 'paint' ? paint : m[g.name]); o.castShadow = o.receiveShadow = true;
        (parts[g.part] || (parts[g.part] = new T.Group(), bike.add(parts[g.part]), parts[g.part])).add(o);
      }
      feet[0].position.x = -base / 2; feet[1].position.x = base / 2;
    },
    /* Biên dịch chất liệu ở luồng phụ của trình duyệt trước lần vẽ đầu, để trang không đứng khi đang cuộn. */
    ready: () => renderer.compileAsync(scene, camera).catch(() => {}),
    /* shot: {at, az, el, span}; span là bề ngang (m) phải lọt khung. Trả về hàm chiếu điểm 3D ra tỉ lệ khung. */
    render(shot, shift = {}, view = {}) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (lost || !w || !h) return null;
      const d = Math.min(devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { renderer.setPixelRatio(d); renderer.setSize(w, h, false); }
      camera.aspect = w / h;
      const half = Math.tan(camera.fov * Math.PI / 360), dist = Math.max(shot.span / 2 / (half * camera.aspect), (shot.tall || shot.span * .62) / 2 / half) * (view.k || 1);
      const c = Math.cos(shot.el); camera.position.set(shot.at[0] + dist * Math.sin(shot.az) * c, shot.at[1] + dist * Math.sin(shot.el), shot.at[2] + dist * Math.cos(shot.az) * c);
      camera.setViewOffset(w, h, (view.dx || 0) * w, (view.dy || 0) * h, w, h);
      camera.lookAt(...shot.at); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      /* ban: góc đứng gốc. Khách xoay xe thì chỉ xe quay, nắng và trời vẫn đứng yên theo ảnh phố phía sau. */
      const lech = view.ban == null ? 0 : shot.az - view.ban; key.position.copy(den).applyAxisAngle(doc, lech); scene.environmentRotation.set(0, lech, 0);
      for (const k in parts) parts[k].position.set(...(shift[k] || [0, 0, 0]));
      renderer.render(scene, camera); canvas.classList.add('camera-ready');
      const at = p => { v.set(...p).project(camera); return [(v.x + 1) / 2, (1 - v.y) / 2]; };
      at.horizon = .5 - Math.tan(shot.el) / (2 * half) - (view.dy || 0);
      return at;
    }
  };
}
