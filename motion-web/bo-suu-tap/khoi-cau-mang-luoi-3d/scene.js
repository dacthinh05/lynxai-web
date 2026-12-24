import * as THREE from '../_shared-3d/three.module.min.js';
import {
  smoothstep,
  lerp,
  createStudioEnvironment,
  createScrollController
} from '../_shared-3d/scroll-controller.js';

const canvas = document.getElementById('webgl-canvas');
const trackEl = document.getElementById('scroll-track');
const progressFillEl = document.getElementById('progress-fill');
const autoBtnEl = document.getElementById('auto-btn');
const phaseLabelEl = document.getElementById('phase-label');
const morphKickerEl = document.getElementById('morph-kicker');
const morphTitleEl = document.getElementById('morph-title');
const morphCopyEl = document.getElementById('morph-copy');
const morphPillsEl = document.getElementById('morph-pills');
const jumpButtons = [...document.querySelectorAll('[data-jump]')];

const phases = [
  {
    short: 'Thu thập',
    kicker: 'GIAI ĐOẠN 01 / THU THẬP TÍN HIỆU',
    title: 'Phân tán & thu thập luồng dữ liệu.',
    copy: 'Hơn hai trăm nút tín hiệu xoay tự do theo quỹ đạo xoắn rộng. Cuộn trang hoặc bật tự động trình chiếu để theo dõi mạng lưới tự hội tụ.',
    pills: ['220 nút 3D thực', 'Phản hồi di chuột', 'Tự động trình chiếu']
  },
  {
    short: 'Kết nối',
    kicker: 'GIAI ĐOẠN 02 / KẾT NỐI MẠNG LƯỚI',
    title: 'Hội tụ mặt cầu & kích hoạt liên kết.',
    copy: 'Các nút khóa vào lưới cầu đối xứng Fibonacci, hàng trăm đường dẫn tín hiệu bật sáng cùng hai vòng quỹ đạo xoay đồng trục.',
    pills: ['Mạng cầu Fibonacci', 'Liên kết thời gian thực', 'Vòng quỹ đạo kép']
  },
  {
    short: 'Lõi hoàn chỉnh',
    kicker: 'GIAI ĐOẠN 03 / LÕI HOÀN CHỈNH',
    title: 'Tinh thể đa diện AI đồng bộ hóa.',
    copy: 'Toàn bộ mạng lưới nén chặt thành khối đa diện phát sáng vàng hổ phách với độ ổn định cao, sẵn sàng phản hồi tức thời theo cử chỉ.',
    pills: ['Lõi đa diện PBR', 'Ánh sáng vàng hổ phách', '60fps WebGL']
  }
];

function init() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch (err) {
    canvas.replaceWith(Object.assign(document.createElement('div'), {
      className: 'webgl-fallback',
      textContent: 'Trình duyệt hiện chưa bật WebGL để hiển thị khối cầu mạng lưới 3D.'
    }));
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070b16);
  scene.fog = new THREE.FogExp2(0x070b16, 0.048);

  scene.environment = createStudioEnvironment(renderer, {
    bg: 0x0a1020,
    top: 0xfff0d4,
    left: 0x5eead4,
    right: 0xffc86b,
    bottom: 0x1d2b4e
  });

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.4, 8.2);

  scene.add(new THREE.HemisphereLight(0xd9e8ff, 0x0e1424, 0.75));
  const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
  keyLight.position.set(5, 7, 6);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x5eead4, 2.0);
  rimLight.position.set(-6, -3, -5);
  scene.add(rimLight);

  const coreLight = new THREE.PointLight(0x63e6dc, 3.0, 14, 1.4);
  scene.add(coreLight);

  const root = new THREE.Group();
  scene.add(root);

  // Generate 3 deterministic target states for 220 nodes
  const NODE_COUNT = 220;
  const posGather = [];
  const posConnect = [];
  const posCore = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < NODE_COUNT; i++) {
    const t = i / (NODE_COUNT - 1);
    // 1) Gather: wide 3D orbital spiral galaxy cloud
    const angle = i * 0.42;
    const rad = 2.1 + (i % 19) * 0.165;
    const ySpread = (Math.sin(i * 1.73) * 1.95) + (t - 0.5) * 1.4;
    posGather.push(new THREE.Vector3(Math.cos(angle) * rad, ySpread, Math.sin(angle) * rad));

    // 2) Connect: Fibonacci sphere lattice
    const y = 1 - t * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const sphereR = 2.22;
    posConnect.push(new THREE.Vector3(Math.cos(theta) * r * sphereR, y * sphereR, Math.sin(theta) * r * sphereR));

    // 3) Core: compact harmonic icosahedral shell + inner layer
    const coreR = i % 3 === 0 ? 1.15 : 1.62;
    const facetScale = 1 + 0.12 * Math.sin(theta * 5) * Math.cos(y * 4);
    posCore.push(new THREE.Vector3(
      Math.cos(theta) * r * coreR * facetScale,
      y * coreR * facetScale,
      Math.sin(theta) * r * coreR * facetScale
    ));
  }

  // Build nearest-neighbor synaptic edge pairs based on the Fibonacci sphere state
  const edgePairs = [];
  for (let i = 0; i < NODE_COUNT; i++) {
    for (let j = i + 1; j < NODE_COUNT; j++) {
      if (posConnect[i].distanceTo(posConnect[j]) < 0.72) {
        edgePairs.push([i, j]);
      }
    }
  }

  // Instanced 3D spheres for crisp glowing nodes
  const nodeGeo = new THREE.SphereGeometry(0.052, 12, 12);
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0x7ceee5,
    emissive: 0x3ecfc6,
    emissiveIntensity: 1.35,
    metalness: 0.35,
    roughness: 0.2
  });
  const instancedNodes = new THREE.InstancedMesh(nodeGeo, nodeMat, NODE_COUNT);
  root.add(instancedNodes);

  // Dynamic synaptic LineSegments
  const linePositions = new Float32Array(edgePairs.length * 2 * 3);
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x63e6dc,
    transparent: true,
    opacity: 0.32
  });
  const neuralLines = new THREE.LineSegments(lineGeo, lineMat);
  root.add(neuralLines);

  // Inner faceted polyhedron core (scales & brightens into Phase 3)
  const coreSolidMat = new THREE.MeshPhysicalMaterial({
    color: 0x162944,
    emissive: 0x2a7d84,
    emissiveIntensity: 0.55,
    metalness: 0.72,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
    flatShading: true
  });
  const coreSolid = new THREE.Mesh(new THREE.IcosahedronGeometry(1.08, 1), coreSolidMat);
  root.add(coreSolid);

  const coreWireMat = new THREE.MeshBasicMaterial({
    color: 0xffda91,
    wireframe: true,
    transparent: true,
    opacity: 0.24
  });
  const coreWire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.22, 1), coreWireMat);
  root.add(coreWire);

  // Glowing inner heart crystal
  const heartMat = new THREE.MeshStandardMaterial({
    color: 0xffda91,
    emissive: 0xffbe55,
    emissiveIntensity: 2.2,
    metalness: 0.3,
    roughness: 0.15
  });
  const heartCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), heartMat);
  root.add(heartCrystal);

  // Dual gyroscopic orbital rings
  const ringMat1 = new THREE.MeshStandardMaterial({
    color: 0x63e6dc,
    emissive: 0x45d1c6,
    emissiveIntensity: 1.2,
    metalness: 0.85,
    roughness: 0.2
  });
  const ringMat2 = new THREE.MeshStandardMaterial({
    color: 0xffda91,
    emissive: 0xf4b656,
    emissiveIntensity: 1.1,
    metalness: 0.88,
    roughness: 0.2
  });
  const orbitRing1 = new THREE.Mesh(new THREE.TorusGeometry(2.58, 0.022, 14, 96), ringMat1);
  const orbitRing2 = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.02, 14, 96), ringMat2);
  orbitRing1.rotation.x = Math.PI / 2.6;
  orbitRing2.rotation.y = Math.PI / 3;
  root.add(orbitRing1, orbitRing2);

  // Background deep starfield
  const starCount = 300;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 8 + Math.random() * 14;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    starPos[i * 3 + 1] = r * Math.cos(ph);
    starPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starField = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0x8eb8ff, size: 0.055, transparent: true, opacity: 0.5 })
  );
  scene.add(starField);

  const controller = createScrollController({
    trackEl,
    progressFillEl,
    autoBtnEl,
    durationSec: 16
  });

  jumpButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      controller.setAuto(false);
      controller.scrollToProgress(parseFloat(btn.dataset.jump || '0'), 'smooth');
    });
  });

  let activePhase = -1;
  function updatePhaseUI(p) {
    const idx = p < 0.34 ? 0 : p < 0.72 ? 1 : 2;
    const pct = Math.round(p * 100);
    phaseLabelEl.textContent = `${phases[idx].short} · ${pct}%`;
    if (idx !== activePhase) {
      activePhase = idx;
      const ph = phases[idx];
      morphKickerEl.textContent = ph.kicker;
      morphTitleEl.textContent = ph.title;
      morphCopyEl.textContent = ph.copy;
      morphPillsEl.innerHTML = ph.pills.map((t) => `<span class="spec-pill">${t}</span>`).join('');
      jumpButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === idx)));
    }
  }

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.fov = w < 640 ? 52 : 42;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', resize);
  resize();

  const currentPositions = Array.from({ length: NODE_COUNT }, () => new THREE.Vector3());
  const dummy = new THREE.Object3D();
  const cCyan = new THREE.Color(0x63e6dc);
  const cTeal = new THREE.Color(0x4fd1c5);
  const cGold = new THREE.Color(0xffda91);
  const tmpColor = new THREE.Color();

  let lastTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const t = now * 0.001;

    const st = controller.update(dt);
    const p = st.smooth;
    updatePhaseUI(p);

    const wConnect = smoothstep(0.06, 0.48, p);
    const wCore = smoothstep(0.54, 0.94, p);

    // Update 220 instanced nodes smoothly across the 3 morph states
    for (let i = 0; i < NODE_COUNT; i++) {
      const p0 = posGather[i];
      const p1 = posConnect[i];
      const p2 = posCore[i];

      const x01 = lerp(p0.x, p1.x, wConnect);
      const y01 = lerp(p0.y, p1.y, wConnect);
      const z01 = lerp(p0.z, p1.z, wConnect);

      const x = lerp(x01, p2.x, wCore);
      const y = lerp(y01, p2.y, wCore);
      const z = lerp(z01, p2.z, wCore);

      // Gentle breathing harmonic
      const pulse = 1 + Math.sin(t * 2.1 + i * 0.17) * (0.045 - wCore * 0.02);
      currentPositions[i].set(x * pulse, y * pulse, z * pulse);

      dummy.position.copy(currentPositions[i]);
      const sc = lerp(0.85, 1.15, wConnect) * lerp(1.0, 0.88, wCore);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      instancedNodes.setMatrixAt(i, dummy.matrix);
    }
    instancedNodes.instanceMatrix.needsUpdate = true;

    // Update dynamic synaptic lines
    const arr = lineGeo.attributes.position.array;
    for (let e = 0; e < edgePairs.length; e++) {
      const a = currentPositions[edgePairs[e][0]];
      const b = currentPositions[edgePairs[e][1]];
      const off = e * 6;
      arr[off] = a.x; arr[off + 1] = a.y; arr[off + 2] = a.z;
      arr[off + 3] = b.x; arr[off + 4] = b.y; arr[off + 5] = b.z;
    }
    lineGeo.attributes.position.needsUpdate = true;

    // Color & material morph: Cyan -> Teal -> Warm Gold
    tmpColor.copy(cCyan).lerp(cTeal, wConnect).lerp(cGold, wCore);
    nodeMat.color.copy(tmpColor);
    nodeMat.emissive.copy(tmpColor);
    lineMat.color.copy(tmpColor);
    lineMat.opacity = lerp(0.11, 0.44, wConnect) * lerp(1.0, 0.82, wCore);
    coreLight.color.copy(tmpColor);
    coreLight.intensity = 2.4 + wCore * 2.2 + Math.sin(t * 2.6) * 0.35;

    // Inner polyhedron core grows & solidifies as it reaches Stage 3
    const coreScale = lerp(0.28, 0.76, wConnect) + wCore * 0.46;
    coreSolid.scale.setScalar(coreScale);
    coreSolid.rotation.y = t * 0.38;
    coreSolid.rotation.x = t * 0.22;
    coreSolidMat.emissive.copy(tmpColor);
    coreSolidMat.emissiveIntensity = lerp(0.25, 0.95, wCore);

    coreWire.scale.setScalar(coreScale * 1.14);
    coreWire.rotation.y = -t * 0.28;
    coreWire.rotation.z = t * 0.16;
    coreWireMat.opacity = lerp(0.14, 0.56, wCore);

    heartCrystal.rotation.y = t * 1.2;
    heartCrystal.rotation.x = t * 0.7;
    heartCrystal.scale.setScalar(lerp(0.6, 1.18, wCore) + Math.sin(t * 3.1) * 0.06);

    // Gyroscopic orbital rings
    orbitRing1.scale.setScalar(lerp(1.22, 0.86, wCore));
    orbitRing1.rotation.z = t * 0.35;
    orbitRing1.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.5) * 0.25;

    orbitRing2.scale.setScalar(lerp(1.18, 0.78, wCore));
    orbitRing2.rotation.x = -t * 0.42;
    orbitRing2.rotation.y = Math.PI / 3 + t * 0.24;

    // Root rotation + pointer parallax
    root.rotation.y = t * 0.18 + p * 1.8 + st.smoothPtrX * 0.42;
    root.rotation.x = Math.sin(t * 0.3) * 0.08 - st.smoothPtrY * 0.28;

    // Camera smoothly pulls closer as the neural core condenses
    const isMobile = window.innerWidth < 640;
    const camZ = lerp(isMobile ? 9.6 : 7.9, isMobile ? 6.8 : 5.3, wCore);
    camera.position.set(
      st.smoothPtrX * 0.35,
      lerp(0.35, 0.15, wCore) + st.smoothPtrY * 0.22,
      camZ
    );
    camera.lookAt(0, isMobile ? -0.35 : -0.05, 0);

    starField.rotation.y = t * 0.025;

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
}

init();
