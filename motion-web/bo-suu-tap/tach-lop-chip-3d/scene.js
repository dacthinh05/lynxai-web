import * as THREE from '../_shared-3d/three.module.min.js';
import {
  clamp,
  smoothstep,
  lerp,
  createStudioEnvironment,
  createScrollController
} from '../_shared-3d/scroll-controller.js';

const canvas = document.getElementById('webgl-canvas');
const trackEl = document.getElementById('scroll-track');
const progressFillEl = document.getElementById('progress-fill');
const autoBtnEl = document.getElementById('auto-btn');
const explodePctEl = document.getElementById('explode-pct');
const stepKickerEl = document.getElementById('step-kicker');
const stepTitleEl = document.getElementById('step-title');
const stepCopyEl = document.getElementById('step-copy');
const specPillsEl = document.getElementById('spec-pills');
const jumpButtons = [...document.querySelectorAll('[data-jump]')];
const calloutPins = [...document.querySelectorAll('.callout-pin')];

const chapters = [
  {
    kicker: '01 / NGUYÊN KHỐI',
    title: 'Khối xử lý AI nguyên khối.',
    copy: 'Cuộn xuống để xoay góc máy và tách dần 5 tầng cấu trúc phần cứng: từ lớp kính mờ quang học đến lõi xử lý phát sáng ở trung tâm.',
    pills: ['5 tầng độc lập', 'Ánh sáng studio PBR', '60fps WebGL']
  },
  {
    kicker: '02 / TÁCH LỚP CẤU TRÚC',
    title: 'Năm tầng phần cứng mở rõ trên trục đứng.',
    copy: 'Từng cụm linh kiện — kính bảo vệ, khung tản nhiệt hợp kim, lõi Neural Core, bảng mạch PCB và đế Titan — tách khỏi nhau theo đúng nhịp cuộn.',
    pills: ['Kính AR bán trong', 'Ống đồng tản nhiệt', 'Mạch 12 lớp']
  },
  {
    kicker: '03 / CẬN CẢNH LÕI XỬ LÝ',
    title: 'Lõi Neural Core và mạng đường truyền phát sáng.',
    copy: 'Camera tiến sát mặt cắt trung tâm để quan sát vi mạch vàng, nhân xử lý phát sáng và các trụ dẫn đồng ở góc nhìn thấp giàu chiều sâu.',
    pills: ['Kiến trúc 3nm', 'Tản nhiệt chủ động', 'Phản hồi theo chuột']
  }
];

function makeCircuitTexture(accentHex = '#63e6dc', goldHex = '#f5c774', bgHex = '#0c162b') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle grid
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0); ctx.lineTo(i, 512);
    ctx.moveTo(0, i); ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Orthogonal bus traces radiating from center
  ctx.lineCap = 'round';
  for (let side = 0; side < 4; side++) {
    ctx.save();
    ctx.translate(256, 256);
    ctx.rotate((side * Math.PI) / 2);
    for (let i = -7; i <= 7; i++) {
      const x = i * 16;
      const len = 170 + (Math.abs(i) % 3) * 22;
      ctx.strokeStyle = Math.abs(i) % 3 === 0 ? goldHex : accentHex;
      ctx.globalAlpha = Math.abs(i) % 2 === 0 ? 0.85 : 0.42;
      ctx.lineWidth = Math.abs(i) % 3 === 0 ? 2.6 : 1.5;
      ctx.beginPath();
      ctx.moveTo(x, 62);
      ctx.lineTo(x, 128);
      ctx.lineTo(x + (i >= 0 ? 12 : -12), 144);
      ctx.lineTo(x + (i >= 0 ? 12 : -12), len);
      ctx.stroke();

      ctx.fillStyle = goldHex;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(x + (i >= 0 ? 12 : -12), len, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Center framing square
  ctx.globalAlpha = 1;
  ctx.strokeStyle = goldHex;
  ctx.lineWidth = 3;
  ctx.strokeRect(184, 184, 144, 144);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(198, 198, 116, 116);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeDieTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
  grad.addColorStop(0, '#18374a');
  grad.addColorStop(0.55, '#0b1526');
  grad.addColorStop(1, '#070b15');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Core compute tiles
  const pad = 44;
  const cell = 94;
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 4; col++) {
      const x = pad + col * (cell + 14);
      const y = pad + r * (cell + 14);
      const isCenter = (r === 1 || r === 2) && (col === 1 || col === 2);
      ctx.fillStyle = isCenter ? 'rgba(99,230,220,0.22)' : 'rgba(255,218,145,0.09)';
      ctx.fillRect(x, y, cell, cell);
      ctx.strokeStyle = isCenter ? '#63e6dc' : 'rgba(255,218,145,0.45)';
      ctx.lineWidth = isCenter ? 2.5 : 1.5;
      ctx.strokeRect(x, y, cell, cell);

      // Internal micro bars
      ctx.fillStyle = isCenter ? 'rgba(99,230,220,0.48)' : 'rgba(255,255,255,0.12)';
      for (let k = 0; k < 4; k++) {
        ctx.fillRect(x + 10, y + 14 + k * 18, cell - 20, 6);
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function init() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch (err) {
    canvas.replaceWith(Object.assign(document.createElement('div'), {
      className: 'webgl-fallback',
      textContent: 'Trình duyệt hiện chưa bật WebGL để hiển thị mô hình 3D.'
    }));
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x080c17);
  scene.fog = new THREE.FogExp2(0x080c17, 0.042);

  scene.environment = createStudioEnvironment(renderer, {
    bg: 0x0a1020,
    top: 0xfff2d6,
    left: 0x5de6de,
    right: 0xffc971,
    bottom: 0x1e2d4f
  });

  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(5.4, 3.8, 6.6);

  // Studio 3-point + rim lighting
  const hemi = new THREE.HemisphereLight(0xd9e8ff, 0x12192b, 0.7);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.3);
  keyLight.position.set(6, 9, 6);
  scene.add(keyLight);

  const rimCyan = new THREE.DirectionalLight(0x5eead4, 1.9);
  rimCyan.position.set(-7, 4, -5);
  scene.add(rimCyan);

  const corePoint = new THREE.PointLight(0x63e6dc, 2.4, 9, 1.5);
  corePoint.position.set(0, 0.3, 0);
  scene.add(corePoint);

  const warmAccent = new THREE.PointLight(0xffcf7d, 1.6, 10, 1.6);
  warmAccent.position.set(3.5, -1.2, 3.5);
  scene.add(warmAccent);

  // Subtle architectural floor ring
  const floorGrid = new THREE.GridHelper(24, 24, 0x2a3b61, 0x151f36);
  floorGrid.position.y = -2.85;
  scene.add(floorGrid);

  const pedestalRing = new THREE.Mesh(
    new THREE.RingGeometry(2.55, 2.66, 64),
    new THREE.MeshBasicMaterial({ color: 0x63e6dc, transparent: true, opacity: 0.25, side: THREE.DoubleSide })
  );
  pedestalRing.rotation.x = -Math.PI / 2;
  pedestalRing.position.y = -2.83;
  scene.add(pedestalRing);

  // Root assembly
  const assembly = new THREE.Group();
  scene.add(assembly);

  // Shared materials
  const brushedMetal = new THREE.MeshStandardMaterial({
    color: 0x3b4863,
    metalness: 0.88,
    roughness: 0.24
  });
  const darkTitanium = new THREE.MeshStandardMaterial({
    color: 0x1d2538,
    metalness: 0.82,
    roughness: 0.32
  });
  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xd98a54,
    metalness: 0.92,
    roughness: 0.22
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf4c772,
    metalness: 0.95,
    roughness: 0.18
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xc8ebff,
    metalness: 0.08,
    roughness: 0.09,
    transmission: 0.62,
    transparent: true,
    opacity: 0.52,
    thickness: 0.35,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08
  });

  // LAYER 0: Frosted Optical Glass Shield
  const layerGlass = new THREE.Group();
  const glassPlate = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 3.2), glassMat);
  layerGlass.add(glassPlate);
  // Metallic outer rim rails around glass
  const rimBarGeoX = new THREE.BoxGeometry(3.34, 0.17, 0.1);
  const rimBarGeoZ = new THREE.BoxGeometry(0.1, 0.17, 3.14);
  for (const s of [-1, 1]) {
    const bx = new THREE.Mesh(rimBarGeoX, brushedMetal);
    bx.position.set(0, 0, s * 1.62);
    layerGlass.add(bx);
    const bz = new THREE.Mesh(rimBarGeoZ, brushedMetal);
    bz.position.set(s * 1.62, 0, 0);
    layerGlass.add(bz);
  }
  // 4 corner titanium hex bolts
  const boltGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.22, 6);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bolt = new THREE.Mesh(boltGeo, goldMat);
      bolt.position.set(sx * 1.44, 0.04, sz * 1.44);
      layerGlass.add(bolt);
    }
  }
  assembly.add(layerGlass);

  // LAYER 1: CNC Heatsink Frame + Copper Pipes
  const layerHeatsink = new THREE.Group();
  const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.24, 3.32), darkTitanium);
  layerHeatsink.add(frameOuter);
  // 11 cooling fins on top
  const finGeo = new THREE.BoxGeometry(2.85, 0.16, 0.065);
  for (let i = -5; i <= 5; i++) {
    const fin = new THREE.Mesh(finGeo, brushedMetal);
    fin.position.set(0, 0.16, i * 0.24);
    layerHeatsink.add(fin);
  }
  // 2 copper heat-pipes
  const pipeGeo = new THREE.CylinderGeometry(0.065, 0.065, 3.36, 16);
  pipeGeo.rotateZ(Math.PI / 2);
  for (const zOff of [-0.72, 0.72]) {
    const pipe = new THREE.Mesh(pipeGeo, copperMat);
    pipe.position.set(0, 0.14, zOff);
    layerHeatsink.add(pipe);
  }
  assembly.add(layerHeatsink);

  // LAYER 2: Neural Core Silicon Die (Glowing Centerpiece)
  const layerCore = new THREE.Group();
  const dieTex = makeDieTexture();
  const interposer = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.12, 2.7), darkTitanium);
  layerCore.add(interposer);

  const siliconDie = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, 0.16, 1.72),
    new THREE.MeshStandardMaterial({
      map: dieTex,
      emissive: 0x3ad8cf,
      emissiveMap: dieTex,
      emissiveIntensity: 1.15,
      metalness: 0.45,
      roughness: 0.22
    })
  );
  siliconDie.position.y = 0.11;
  layerCore.add(siliconDie);

  // Glowing inner neural core ring
  const coreHaloMat = new THREE.MeshStandardMaterial({
    color: 0x63e6dc,
    emissive: 0x63e6dc,
    emissiveIntensity: 2.2,
    metalness: 0.2,
    roughness: 0.15
  });
  const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.035, 16, 48), coreHaloMat);
  coreRing.rotation.x = Math.PI / 2;
  coreRing.position.y = 0.22;
  layerCore.add(coreRing);

  const coreCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.MeshStandardMaterial({
      color: 0xffda91,
      emissive: 0xffbe55,
      emissiveIntensity: 1.8,
      metalness: 0.4,
      roughness: 0.12
    })
  );
  coreCrystal.position.y = 0.34;
  layerCore.add(coreCrystal);

  // 16 gold SMD micro-capacitors around the die
  const smdGeo = new THREE.BoxGeometry(0.14, 0.08, 0.08);
  for (let i = -2; i <= 2; i++) {
    if (i === 0) continue;
    for (const s of [-1, 1]) {
      const cap1 = new THREE.Mesh(smdGeo, goldMat);
      cap1.position.set(i * 0.42, 0.09, s * 1.12);
      layerCore.add(cap1);
      const cap2 = new THREE.Mesh(smdGeo, goldMat);
      cap2.rotation.y = Math.PI / 2;
      cap2.position.set(s * 1.12, 0.09, i * 0.42);
      layerCore.add(cap2);
    }
  }
  assembly.add(layerCore);

  // LAYER 3: 12-Layer PCB Substrate
  const layerPcb = new THREE.Group();
  const pcbTex = makeCircuitTexture('#5eead4', '#f4c772', '#0b182e');
  const pcbBoard = new THREE.Mesh(
    new THREE.BoxGeometry(3.48, 0.15, 3.48),
    new THREE.MeshStandardMaterial({
      map: pcbTex,
      emissive: 0x268582,
      emissiveMap: pcbTex,
      emissiveIntensity: 0.48,
      metalness: 0.35,
      roughness: 0.42
    })
  );
  layerPcb.add(pcbBoard);

  // Gold edge pins on front & back
  const pinGeo = new THREE.BoxGeometry(0.08, 0.06, 0.22);
  for (let i = -7; i <= 7; i++) {
    const p1 = new THREE.Mesh(pinGeo, goldMat);
    p1.position.set(i * 0.2, 0.05, 1.72);
    layerPcb.add(p1);
    const p2 = new THREE.Mesh(pinGeo, goldMat);
    p2.position.set(i * 0.2, 0.05, -1.72);
    layerPcb.add(p2);
  }
  assembly.add(layerPcb);

  // LAYER 4: Brushed Titanium Base + Vertical Laser Alignment Guides
  const layerBase = new THREE.Group();
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(3.64, 0.22, 3.64), brushedMetal);
  layerBase.add(basePlate);
  const footGeo = new THREE.CylinderGeometry(0.16, 0.2, 0.16, 20);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const foot = new THREE.Mesh(footGeo, darkTitanium);
      foot.position.set(sx * 1.5, -0.17, sz * 1.5);
      layerBase.add(foot);
    }
  }
  assembly.add(layerBase);

  // 4 glowing vertical alignment rods visible during explode
  const guideMat = new THREE.MeshBasicMaterial({ color: 0x63e6dc, transparent: true, opacity: 0.0 });
  const guideRods = [];
  const rodGeo = new THREE.CylinderGeometry(0.014, 0.014, 4.2, 8);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const rod = new THREE.Mesh(rodGeo, guideMat);
      rod.position.set(sx * 1.44, 0.0, sz * 1.44);
      assembly.add(rod);
      guideRods.push(rod);
    }
  }

  // Ambient floating micro particles
  const particleCount = 140;
  const pPos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const r = 3.2 + Math.random() * 6.5;
    const theta = Math.random() * Math.PI * 2;
    pPos[i * 3] = Math.cos(theta) * r;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
    pPos[i * 3 + 2] = Math.sin(theta) * r;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: 0x9bd7ff, size: 0.045, transparent: true, opacity: 0.45 })
  );
  scene.add(particles);

  const layers = [
    { group: layerGlass, closedY: 0.44, explodedY: 2.08, anchor: new THREE.Vector3(1.65, 0, 0) },
    { group: layerHeatsink, closedY: 0.18, explodedY: 1.04, anchor: new THREE.Vector3(1.68, 0.1, 0) },
    { group: layerCore, closedY: -0.02, explodedY: 0.0, anchor: new THREE.Vector3(1.38, 0.16, 0) },
    { group: layerPcb, closedY: -0.22, explodedY: -1.04, anchor: new THREE.Vector3(1.75, 0, 0) },
    { group: layerBase, closedY: -0.44, explodedY: -2.02, anchor: new THREE.Vector3(1.82, 0, 0) }
  ];

  const controller = createScrollController({
    trackEl,
    progressFillEl,
    autoBtnEl,
    durationSec: 15
  });

  jumpButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      controller.setAuto(false);
      controller.scrollToProgress(parseFloat(btn.dataset.jump || '0'), 'smooth');
    });
  });

  let activeChapter = -1;
  function updateChapterUI(p) {
    const idx = p < 0.28 ? 0 : p < 0.74 ? 1 : 2;
    if (idx !== activeChapter) {
      activeChapter = idx;
      const ch = chapters[idx];
      stepKickerEl.textContent = ch.kicker;
      stepTitleEl.textContent = ch.title;
      stepCopyEl.textContent = ch.copy;
      specPillsEl.innerHTML = ch.pills.map((t) => `<span class="spec-pill">${t}</span>`).join('');
      jumpButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === idx)));
    }
  }

  const tempVec = new THREE.Vector3();

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.fov = w < 640 ? 48 : 38;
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

    // Explode curve: 0 -> 1 smoothly between 0.08 and 0.62, holds high at 0.82 -> 1.0 slightly tightened for close-up
    const explodeUp = smoothstep(0.06, 0.56, p);
    const closeupTighten = smoothstep(0.76, 1.0, p) * 0.22;
    const explodeFactor = clamp(explodeUp - closeupTighten, 0, 1);

    explodePctEl.textContent = Math.round(explodeFactor * 100) + '%';
    updateChapterUI(p);

    // Position 5 layers
    layers.forEach((item, idx) => {
      const targetY = lerp(item.closedY, item.explodedY, explodeFactor);
      const bob = Math.sin(t * 1.4 + idx * 0.9) * 0.028 * explodeFactor;
      item.group.position.y = targetY + bob;
    });

    // Alignment guides fade in when exploded
    guideMat.opacity = explodeFactor * 0.42;

    // Core pulse & rotation
    coreCrystal.rotation.y = t * 1.1;
    coreCrystal.rotation.x = Math.sin(t * 0.8) * 0.25;
    coreRing.scale.setScalar(1 + Math.sin(t * 2.4) * 0.045);
    corePoint.intensity = 2.0 + explodeFactor * 2.2 + Math.sin(t * 3.0) * 0.35;

    // Assembly smooth rotation + pointer parallax
    assembly.rotation.y = lerp(-0.48, 0.92, p) + st.smoothPtrX * 0.22;
    assembly.rotation.x = lerp(0.14, 0.04, explodeFactor) - st.smoothPtrY * 0.12;

    // Camera choreography across 3 acts
    const isMobile = window.innerWidth < 640;
    const distScale = isMobile ? 1.32 : 1.0;

    const camAngle = lerp(0.55, -0.35, p);
    const camRadius = lerp(7.4, 8.6, smoothstep(0.0, 0.5, p)) - smoothstep(0.65, 1.0, p) * 3.0;
    const camY = lerp(3.4, 2.15, smoothstep(0.0, 0.55, p)) - smoothstep(0.68, 1.0, p) * 1.1;

    camera.position.set(
      Math.sin(camAngle) * camRadius * distScale + st.smoothPtrX * 0.35,
      camY + st.smoothPtrY * 0.22,
      Math.cos(camAngle) * camRadius * distScale
    );
    const lookY = lerp(0.0, 0.08, explodeFactor) - (isMobile ? 0.35 : 0.15);
    camera.lookAt(0, lookY, 0);

    particles.rotation.y = t * 0.04;

    renderer.render(scene, camera);

    // Update 3D-projected Vietnamese callout labels on desktop during exploded view
    const showCallouts = explodeFactor > 0.35 && window.innerWidth > 780;
    const w = window.innerWidth;
    const h = window.innerHeight;
    layers.forEach((item, idx) => {
      const pin = calloutPins[idx];
      if (!pin) return;
      if (!showCallouts) {
        pin.classList.remove('visible');
        return;
      }
      tempVec.copy(item.anchor);
      item.group.localToWorld(tempVec);
      tempVec.project(camera);
      const sx = (tempVec.x * 0.5 + 0.5) * w;
      const sy = (-tempVec.y * 0.5 + 0.5) * h;
      const inView = tempVec.z < 1 && sx > 60 && sx < w - 120 && sy > 80 && sy < h - 135;
      pin.classList.toggle('visible', inView);
      if (inView) {
        pin.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(0, -50%)`;
      }
    });
  }

  requestAnimationFrame(animate);
}

init();
