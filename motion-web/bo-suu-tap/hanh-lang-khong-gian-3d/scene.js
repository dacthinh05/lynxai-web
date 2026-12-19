import * as THREE from '../_shared-3d/three.module.min.js';
import {
  clamp,
  lerp,
  createStudioEnvironment,
  createScrollController
} from '../_shared-3d/scroll-controller.js';

const canvas = document.getElementById('webgl-canvas');
const trackEl = document.getElementById('scroll-track');
const progressFillEl = document.getElementById('progress-fill');
const autoBtnEl = document.getElementById('auto-btn');
const depthMeterEl = document.getElementById('depth-meter');
const stationKickerEl = document.getElementById('station-kicker');
const stationTitleEl = document.getElementById('station-title');
const stationCopyEl = document.getElementById('station-copy');
const stationPillsEl = document.getElementById('station-pills');
const jumpButtons = [...document.querySelectorAll('[data-jump]')];

const stations = [
  {
    code: '01',
    kicker: 'TRẠM 01 / 05 · NGƯỠNG ÁNH SÁNG',
    title: 'Khối Hình Học Khúc Xạ.',
    copy: 'Khung đầu tiên đặt lệch trái mở ra nhịp thị giác của hành lang. Ánh sáng hổ phách viền quanh khối kim loại tối giản và điêu khắc đa diện.',
    pills: ['Vị trí Z: 4.0 m', 'Ánh sáng hổ phách', 'Khối đa diện xoay'],
    z: -4,
    x: -1.35,
    accentHex: '#ffcf7d',
    accentNum: 0xffcf7d,
    bgA: '#1c1814',
    bgB: '#0c1020',
    motif: 'rings'
  },
  {
    code: '02',
    kicker: 'TRẠM 02 / 05 · SÓNG ĐỊA HÌNH',
    title: 'Đường Đồng Mức Quang Học.',
    copy: 'Tiến sâu vào hành lang, ánh sáng chuyển sang sắc ngọc lam. Các lớp đường cong không gian nổi khối kết hợp vòng xoắn 3D tạo hiệu ứng parallax rõ nét.',
    pills: ['Vị trí Z: 15.0 m', 'Ánh sáng ngọc lam', 'Torus Knot 3D'],
    z: -15,
    x: 1.45,
    accentHex: '#63e6dc',
    accentNum: 0x63e6dc,
    bgA: '#0b2229',
    bgB: '#09111f',
    motif: 'waves'
  },
  {
    code: '03',
    kicker: 'TRẠM 03 / 05 · LĂNG KÍNH KHÔNG GIAN',
    title: 'Mặt Cắt Ánh Sáng San Hô.',
    copy: 'Ở giữa hành lang, hai vệt sáng giao nhau định hình trục đối xứng. Khung tác phẩm tự xoay nhẹ hướng về ống kính khi người xem tiến gần.',
    pills: ['Vị trí Z: 26.0 m', 'Sắc san hô ấm', 'Lăng kính bát diện'],
    z: -26,
    x: -1.4,
    accentHex: '#ff8e7a',
    accentNum: 0xff8e7a,
    bgA: '#26131a',
    bgB: '#0e1020',
    motif: 'prism'
  },
  {
    code: '04',
    kicker: 'TRẠM 04 / 05 · LƯỚI ĐỘNG LỰC',
    title: 'Tọa Độ Phối Cảnh Lục Bảo.',
    copy: 'Mạng lưới đường thẳng đồng quy dẫn ánh nhìn về chiều sâu vô cực, kết hợp ba vòng quỹ đạo kim loại quay lệch pha phía trước mặt khung.',
    pills: ['Vị trí Z: 37.0 m', 'Ánh sáng lục bảo', 'Vòng quỹ đạo kép'],
    z: -37,
    x: 1.4,
    accentHex: '#7ef2a9',
    accentNum: 0x7ef2a9,
    bgA: '#0d221c',
    bgB: '#09121e',
    motif: 'grid'
  },
  {
    code: '05',
    kicker: 'TRẠM 05 / 05 · ĐIỂM TỤ CUỐI HÀNH LANG',
    title: 'Chân Trời Sáng Trung Tâm.',
    copy: 'Khung cuối cùng đặt ngay chính trục hành lang làm điểm kết cho chuyến du hành 3D — ánh sáng vàng nhạt và xanh tím hòa vào lõi cầu phát sáng.',
    pills: ['Vị trí Z: 48.0 m', 'Chính trục trung tâm', 'Cầu tinh thể 3D'],
    z: -48,
    x: 0.0,
    accentHex: '#b4a5ff',
    accentNum: 0xb4a5ff,
    bgA: '#191430',
    bgB: '#0a0e1d',
    motif: 'horizon'
  }
];

function createArtworkTexture(st) {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 800;
  const ctx = c.getContext('2d');

  // Rich vertical gradient background
  const g = ctx.createLinearGradient(0, 0, 640, 800);
  g.addColorStop(0, st.bgA);
  g.addColorStop(1, st.bgB);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 640, 800);

  // Subtle architectural border lines
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, 584, 744);

  // Generative geometric art per station
  ctx.save();
  ctx.strokeStyle = st.accentHex;
  if (st.motif === 'rings') {
    for (let i = 1; i <= 9; i++) {
      ctx.globalAlpha = 0.12 + i * 0.06;
      ctx.lineWidth = i % 3 === 0 ? 3 : 1.4;
      ctx.beginPath();
      ctx.arc(320, 390, 32 + i * 26, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (st.motif === 'waves') {
    for (let row = 0; row < 16; row++) {
      ctx.globalAlpha = 0.16 + (row / 16) * 0.55;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const baseY = 170 + row * 30;
      for (let x = 56; x <= 584; x += 12) {
        const y = baseY + Math.sin(x * 0.018 + row * 0.45) * 26;
        if (x === 56) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (st.motif === 'prism') {
    for (let i = 0; i < 8; i++) {
      ctx.globalAlpha = 0.18 + i * 0.07;
      ctx.lineWidth = 2.2;
      const r = 70 + i * 28;
      ctx.beginPath();
      ctx.moveTo(320, 390 - r);
      ctx.lineTo(320 + r * 0.86, 390 + r * 0.5);
      ctx.lineTo(320 - r * 0.86, 390 + r * 0.5);
      ctx.closePath();
      ctx.stroke();
    }
  } else if (st.motif === 'grid') {
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.5;
    for (let i = -6; i <= 6; i++) {
      ctx.beginPath();
      ctx.moveTo(320, 380);
      ctx.lineTo(320 + i * 75, 110);
      ctx.moveTo(320, 380);
      ctx.lineTo(320 + i * 75, 670);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.65;
    ctx.strokeRect(140, 200, 360, 360);
    ctx.strokeRect(200, 260, 240, 240);
  } else {
    const rad = ctx.createRadialGradient(320, 370, 24, 320, 370, 250);
    rad.addColorStop(0, st.accentHex);
    rad.addColorStop(0.35, 'rgba(180,165,255,0.28)');
    rad.addColorStop(1, 'rgba(10,14,29,0)');
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = rad;
    ctx.fillRect(40, 90, 560, 560);
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, 440); ctx.lineTo(580, 440);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp gallery index label inside artwork
  ctx.fillStyle = st.accentHex;
  ctx.font = '700 24px sans-serif';
  ctx.fillText(`TRẠM ${st.code}`, 54, 78);

  ctx.fillStyle = 'rgba(243,246,255,0.88)';
  ctx.font = '700 28px sans-serif';
  ctx.fillText(st.title.replace(/\.$/, ''), 54, 728);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSculpture(motif, colorNum) {
  const mat = new THREE.MeshStandardMaterial({
    color: colorNum,
    emissive: colorNum,
    emissiveIntensity: 0.42,
    metalness: 0.85,
    roughness: 0.18
  });
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    wireframe: true,
    transparent: true,
    opacity: 0.22
  });

  const g = new THREE.Group();
  let core;
  if (motif === 'rings') {
    core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 0), mat);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.03, 12, 48), mat);
    g.add(core, ring);
  } else if (motif === 'waves') {
    core = new THREE.Mesh(new THREE.TorusKnotGeometry(0.38, 0.11, 72, 14), mat);
    g.add(core);
  } else if (motif === 'prism') {
    core = new THREE.Mesh(new THREE.OctahedronGeometry(0.52, 0), mat);
    const shell = new THREE.Mesh(new THREE.OctahedronGeometry(0.66, 0), wireMat);
    g.add(core, shell);
  } else if (motif === 'grid') {
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.032, 12, 48), mat);
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.028, 12, 48), mat);
    r2.rotation.x = Math.PI / 2;
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.18, 24, 24), mat);
    g.add(r1, r2, dot);
  } else {
    core = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 0), mat);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.028, 14, 64), mat);
    halo.rotation.x = Math.PI / 2.6;
    g.add(core, halo);
  }
  return g;
}

function init() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch (err) {
    canvas.replaceWith(Object.assign(document.createElement('div'), {
      className: 'webgl-fallback',
      textContent: 'Trình duyệt hiện chưa bật WebGL để hiển thị hành lang 3D.'
    }));
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070b15);
  scene.fog = new THREE.FogExp2(0x070b15, 0.038);

  scene.environment = createStudioEnvironment(renderer, {
    bg: 0x090e1c,
    top: 0xe6efff,
    left: 0x63e6dc,
    right: 0xffcf7d,
    bottom: 0x16203a
  });

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 120);
  camera.position.set(0, 0.4, 5.5);

  // Corridor ambient + moving spotlight
  scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x0c1120, 0.65));
  const camLight = new THREE.PointLight(0xfff1d6, 3.2, 24, 1.4);
  scene.add(camLight);

  // Reflective dark floor + glowing center rail
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 90),
    new THREE.MeshStandardMaterial({
      color: 0x0b101f,
      metalness: 0.78,
      roughness: 0.28
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -2.35, -24);
  scene.add(floor);

  const railMat = new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.35 });
  const centerRail = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 84), railMat);
  centerRail.rotation.x = -Math.PI / 2;
  centerRail.position.set(0, -2.33, -24);
  scene.add(centerRail);

  for (const sx of [-3.6, 3.6]) {
    const sideRail = new THREE.Mesh(
      new THREE.PlaneGeometry(0.03, 84),
      new THREE.MeshBasicMaterial({ color: 0x3b4d74, transparent: true, opacity: 0.45 })
    );
    sideRail.rotation.x = -Math.PI / 2;
    sideRail.position.set(sx, -2.33, -24);
    scene.add(sideRail);
  }

  // Architectural portal arches along -Z
  const archMetal = new THREE.MeshStandardMaterial({ color: 0x1a2338, metalness: 0.85, roughness: 0.32 });
  const archStripMat = new THREE.MeshBasicMaterial({ color: 0x99b9ff, transparent: true, opacity: 0.35 });
  for (let z = 4; z >= -58; z -= 6) {
    const arch = new THREE.Group();
    const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 6.2, 0.24), archMetal);
    leftPillar.position.set(-4.4, 0.75, 0);
    const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 6.2, 0.24), archMetal);
    rightPillar.position.set(4.4, 0.75, 0);
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(8.98, 0.18, 0.24), archMetal);
    topBeam.position.set(0, 3.85, 0);
    const lightStrip = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.04, 0.06), archStripMat);
    lightStrip.position.set(0, 3.74, 0.08);
    arch.add(leftPillar, rightPillar, topBeam, lightStrip);
    arch.position.z = z;
    scene.add(arch);
  }

  // Build 5 Floating 3D Exhibition Frames
  const frameMaterial = new THREE.MeshStandardMaterial({
    color: 0x182032,
    metalness: 0.88,
    roughness: 0.24
  });

  const frameObjects = stations.map((st, idx) => {
    const group = new THREE.Group();
    group.position.set(st.x, 0.35, st.z);

    // Outer frame housing
    const housing = new THREE.Mesh(new THREE.BoxGeometry(3.05, 3.8, 0.18), frameMaterial);
    group.add(housing);

    // Glowing rim tube border
    const rimMat = new THREE.MeshStandardMaterial({
      color: st.accentNum,
      emissive: st.accentNum,
      emissiveIntensity: 1.5,
      roughness: 0.2
    });
    const rimTop = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.045, 0.22), rimMat);
    rimTop.position.y = 1.92;
    const rimBot = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.045, 0.22), rimMat);
    rimBot.position.y = -1.92;
    const rimL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 3.88, 0.22), rimMat);
    rimL.position.x = -1.54;
    const rimR = new THREE.Mesh(new THREE.BoxGeometry(0.045, 3.88, 0.22), rimMat);
    rimR.position.x = 1.54;
    group.add(rimTop, rimBot, rimL, rimR);

    // Artwork plane
    const artTex = createArtworkTexture(st);
    const artMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.86, 3.6),
      new THREE.MeshStandardMaterial({
        map: artTex,
        emissiveMap: artTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.32,
        roughness: 0.38,
        metalness: 0.12
      })
    );
    artMesh.position.z = 0.1;
    group.add(artMesh);

    // Floating 3D sculptural relief in front of each frame
    const sculpture = createSculpture(st.motif, st.accentNum);
    sculpture.position.set(0, 0.08, 0.82);
    group.add(sculpture);

    // Local accent point light
    const localLight = new THREE.PointLight(st.accentNum, 2.2, 9, 1.5);
    localLight.position.set(0, 0.3, 1.8);
    group.add(localLight);

    // Subtle floor glow pad underneath frame
    const pad = new THREE.Mesh(
      new THREE.CircleGeometry(1.4, 32),
      new THREE.MeshBasicMaterial({ color: st.accentNum, transparent: true, opacity: 0.14 })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(0, -2.67, 0.3);
    group.add(pad);

    scene.add(group);
    return { group, sculpture, rimMat, localLight, baseRotY: st.x < 0 ? 0.22 : st.x > 0 ? -0.22 : 0, station: st, idx };
  });

  // Floating atmospheric dust particles along the corridor
  const pCount = 260;
  const pArr = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pArr[i * 3] = (Math.random() - 0.5) * 9.5;
    pArr[i * 3 + 1] = (Math.random() - 0.4) * 5.6;
    pArr[i * 3 + 2] = 4 - Math.random() * 60;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
  const dust = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: 0xb9d4ff, size: 0.045, transparent: true, opacity: 0.5 })
  );
  scene.add(dust);

  const controller = createScrollController({
    trackEl,
    progressFillEl,
    autoBtnEl,
    durationSec: 18
  });

  jumpButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      controller.setAuto(false);
      controller.scrollToProgress(parseFloat(btn.dataset.jump || '0'), 'smooth');
    });
  });

  let activeIdx = -1;
  function updateStationUI(p) {
    const idx = clamp(Math.round(p * (stations.length - 1)), 0, stations.length - 1);
    if (idx !== activeIdx) {
      activeIdx = idx;
      const st = stations[idx];
      stationKickerEl.textContent = st.kicker;
      stationTitleEl.textContent = st.title;
      stationCopyEl.textContent = st.copy;
      stationPillsEl.innerHTML = st.pills.map((t) => `<span class="spec-pill">${t}</span>`).join('');
      jumpButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === idx)));
    }
  }

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.fov = w < 640 ? 58 : 48;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', resize);
  resize();

  let lastTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const t = now * 0.001;

    const st = controller.update(dt);
    const p = st.smooth;

    // Camera Z travel from z = 3.2 down to z = -41.4 (stopping nicely in front of Station 5 at z = -48)
    const camZ = lerp(3.2, -41.4, p);
    const meters = Math.max(0, 3.2 - camZ);
    depthMeterEl.textContent = meters.toFixed(1) + ' m';
    updateStationUI(p);

    // Smooth camera X weave toward the nearest upcoming station
    const floatIdx = p * (stations.length - 1);
    const i0 = Math.floor(floatIdx);
    const i1 = Math.min(stations.length - 1, i0 + 1);
    const frac = floatIdx - i0;
    const targetX = lerp(stations[i0].x, stations[i1].x, frac) * 0.42;

    const isMobile = window.innerWidth < 640;
    camera.position.set(
      targetX + st.smoothPtrX * 0.42,
      (isMobile ? 0.25 : 0.45) + st.smoothPtrY * 0.25 + Math.sin(t * 0.8) * 0.04,
      camZ
    );

    const lookAheadX = lerp(stations[i0].x, stations[i1].x, frac) * 0.65;
    camera.lookAt(lookAheadX, isMobile ? -0.1 : 0.25, camZ - 9.5);
    camera.rotation.z = -targetX * 0.035 - st.smoothPtrX * 0.015;

    camLight.position.set(camera.position.x, camera.position.y + 1.2, camera.position.z - 1.5);

    // Animate each frame & its 3D sculptural relief
    frameObjects.forEach((f) => {
      const dist = Math.abs(camZ - f.station.z);
      const proximity = clamp(1 - dist / 16, 0, 1);
      f.rimMat.emissiveIntensity = 0.85 + proximity * 1.45;
      f.localLight.intensity = 1.4 + proximity * 2.4;
      f.group.position.y = 0.35 + Math.sin(t * 1.1 + f.idx * 1.3) * 0.07;
      f.group.rotation.y = f.baseRotY * (1 - proximity * 0.42);
      f.sculpture.rotation.y = t * 0.75 + f.idx;
      f.sculpture.rotation.x = Math.sin(t * 0.6 + f.idx) * 0.35;
      f.sculpture.position.z = 0.76 + proximity * 0.16;
    });

    dust.position.y = Math.sin(t * 0.35) * 0.12;

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
}

init();
