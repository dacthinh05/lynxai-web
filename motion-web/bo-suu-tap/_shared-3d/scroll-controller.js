import * as THREE from './three.module.min.js';

export function clamp(v, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Creates a procedural studio softbox environment texture using PMREMGenerator.
 * Zero external HDRI files required; gives crisp specular reflections on metal & glass.
 */
export function createStudioEnvironment(renderer, palette = {}) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(palette.bg || 0x090e1c);

  const panels = [
    { pos: [0, 8, 2], rot: [Math.PI / 2, 0, 0], size: [14, 6], color: palette.top || 0xfff3dc, intensity: 2.4 },
    { pos: [-9, 3, 4], rot: [0, Math.PI / 2.2, 0], size: [8, 5], color: palette.left || 0x6ce8e0, intensity: 1.9 },
    { pos: [9, 2.5, -2], rot: [0, -Math.PI / 2.1, 0], size: [8, 5], color: palette.right || 0xffcf7d, intensity: 2.1 },
    { pos: [0, -5, 6], rot: [-Math.PI / 2.6, 0, 0], size: [12, 4], color: palette.bottom || 0x26375e, intensity: 1.1 }
  ];

  for (const p of panels) {
    const geo = new THREE.PlaneGeometry(p.size[0], p.size[1]);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(p.color).multiplyScalar(p.intensity),
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...p.pos);
    mesh.rotation.set(...p.rot);
    envScene.add(mesh);
  }

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

/**
 * Shared scroll + auto-play + pointer controller for 3D scroll demos.
 */
export function createScrollController({ trackEl, progressFillEl, autoBtnEl, durationSec = 14 }) {
  const state = {
    raw: 0,
    smooth: 0,
    auto: false,
    pointerX: 0,
    pointerY: 0,
    smoothPtrX: 0,
    smoothPtrY: 0
  };

  function getMaxScroll() {
    if (!trackEl) return 1;
    const rect = trackEl.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    const span = Math.max(1, trackEl.offsetHeight - window.innerHeight);
    return { top, span };
  }

  function readScroll() {
    const { top, span } = getMaxScroll();
    state.raw = clamp((window.scrollY - top) / span, 0, 1);
    return state.raw;
  }

  function scrollToProgress(p, behavior = 'smooth') {
    const { top, span } = getMaxScroll();
    const targetY = top + clamp(p, 0, 1) * span;
    window.scrollTo({ top: targetY, behavior });
  }

  function setAuto(on) {
    state.auto = Boolean(on);
    if (autoBtnEl) {
      autoBtnEl.setAttribute('aria-pressed', String(state.auto));
      autoBtnEl.textContent = state.auto ? 'Dừng tự cuộn' : 'Tự động trình chiếu';
    }
    if (state.auto && state.raw > 0.96) {
      scrollToProgress(0, 'instant');
      state.raw = 0;
      state.smooth = 0;
    }
  }

  if (autoBtnEl) {
    autoBtnEl.addEventListener('click', () => setAuto(!state.auto));
  }

  // Stop auto-scroll if user interacts manually
  const cancelAuto = () => { if (state.auto) setAuto(false); };
  window.addEventListener('wheel', cancelAuto, { passive: true });
  window.addEventListener('touchstart', cancelAuto, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key)) {
      cancelAuto();
    }
  });

  window.addEventListener('pointermove', (e) => {
    state.pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    state.pointerY = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
  }, { passive: true });

  window.addEventListener('scroll', readScroll, { passive: true });
  readScroll();
  state.smooth = state.raw;

  function update(dt) {
    if (state.auto) {
      const { top, span } = getMaxScroll();
      const next = state.raw + dt / durationSec;
      const wrapped = next > 1 ? 0 : next;
      window.scrollTo(0, top + wrapped * span);
      state.raw = wrapped;
    } else {
      readScroll();
    }
    const factor = 1 - Math.exp(-Math.min(dt, 0.05) * 9.5);
    state.smooth = lerp(state.smooth, state.raw, factor);
    state.smoothPtrX = lerp(state.smoothPtrX, state.pointerX, 1 - Math.exp(-Math.min(dt, 0.05) * 6));
    state.smoothPtrY = lerp(state.smoothPtrY, state.pointerY, 1 - Math.exp(-Math.min(dt, 0.05) * 6));

    if (progressFillEl) {
      progressFillEl.style.width = (state.smooth * 100).toFixed(2) + '%';
    }
    return state;
  }

  // Expose deterministic QA hook for testing exact scroll progress cleanly
  window.__setScrollProgress = (p) => {
    setAuto(false);
    const { top, span } = getMaxScroll();
    const clamped = clamp(p, 0, 1);
    window.scrollTo(0, top + clamped * span);
    state.raw = clamped;
    state.smooth = clamped;
    if (progressFillEl) {
      progressFillEl.style.width = (clamped * 100).toFixed(2) + '%';
    }
  };

  return { state, update, scrollToProgress, setAuto };
}
