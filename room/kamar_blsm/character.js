import * as THREE from 'three';
import { createBlossom } from '../../characters/blossom.js';

function createHeartGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.32);
  s.bezierCurveTo(0.05, -0.26, 0.42, 0.02, 0.42, 0.24);
  s.bezierCurveTo(0.42, 0.44, 0.22, 0.52, 0.08, 0.42);
  s.bezierCurveTo(0.03, 0.38, 0.01, 0.34, 0, 0.30);
  s.bezierCurveTo(-0.01, 0.34, -0.03, 0.38, -0.08, 0.42);
  s.bezierCurveTo(-0.22, 0.52, -0.42, 0.44, -0.42, 0.24);
  s.bezierCurveTo(-0.42, 0.02, -0.05, -0.26, 0, -0.32);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 4,
    curveSegments: 20,
  });
  geo.center();
  return geo;
}

function createSparkleGeometry(outer = 0.22, inner = 0.06) {
  const s = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i * Math.PI) / 4;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false });
  geo.center();
  return geo;
}

function easeInOutSine(t) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

export function setupBlossomCelebration({ roomScene, roomCamera, controls }) {
  const overlayEl = document.getElementById('celebration-overlay');
  const canvasEl = document.getElementById('blossom-canvas');
  if (!overlayEl || !canvasEl) {
    return { start() {}, stop() {}, update() {}, resize() {}, isActive: () => false };
  }

  // ===== 1. Kilau-kilau 3D di dalam ruangan saat animasi showcase =====
  const roomSparkleGroup = new THREE.Group();
  roomSparkleGroup.visible = false;
  roomScene.add(roomSparkleGroup);

  const roomSparkleGeo = createSparkleGeometry(0.18, 0.045);
  const roomSparklePalette = [0xffffff, 0xffd1e6, 0xfff3b0, 0xff9ec7];
  const roomSparkles = [];

  for (let i = 0; i < 28; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color: roomSparklePalette[i % roomSparklePalette.length],
      emissive: roomSparklePalette[i % roomSparklePalette.length],
      emissiveIntensity: 0.85,
      roughness: 0.2,
      metalness: 0.1,
    });
    const mesh = new THREE.Mesh(roomSparkleGeo, mat);
    const baseX = 0.8 + ((i * 1.93) % 6.5);
    const baseZ = 0.8 + ((i * 2.71) % 6.5);
    const baseY = 0.55 + ((i * 1.17) % 3.25);
    const baseSize = 0.65 + (i % 4) * 0.22;
    const phase = i * 0.55;
    mesh.position.set(baseX, baseY, baseZ);
    roomSparkleGroup.add(mesh);
    roomSparkles.push({ mesh, baseX, baseY, baseZ, baseSize, phase });
  }

  // ===== 2. Overlay layar penuh (Blossom + love-love) di depan background blur =====
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight(0xfff5fa, 0.78));

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
  keyLight.position.set(3, 6, 8);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xffd6e8, 0.75);
  fillLight.position.set(-5, 2, 4);
  scene.add(fillLight);

  const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.35, 9.4);
  camera.lookAt(0, 0.35, 0);

  const root = new THREE.Group();
  scene.add(root);

  const blossom = createBlossom();
  // Senadakan warna pink baju & mata Blossom dengan warna tirai jendela kamar (#FF82AF)
  const targetPink = new Set([0xf44557, 0xf7869a, 0xff4d6a, 0xff3d5a]);
  blossom.traverse((child) => {
    if (!child.isMesh || !child.material?.color) return;
    if (targetPink.has(child.material.color.getHex())) {
      child.material = child.material.clone();
      child.material.color.setHex(0xff82af);
      child.material.needsUpdate = true;
    }
  });
  const baseScale = 0.60;
  blossom.scale.setScalar(baseScale);
  root.add(blossom);

  // Love-love 3D & bintang kilau di sisi kiri & kanan Blossom
  const heartGeo = createHeartGeometry();
  const sparkleGeo = createSparkleGeometry(0.22, 0.06);
  const heartPalette = [0xff82af, 0xffa6c9, 0xff5c97, 0xffc2d9];

  const hearts = [];
  const heartConfigs = [
    { x: -1.45, y: 0.45, z: 0.15, size: 0.58, speed: 0.55, phase: 0.0, rotZ: 0.25 },
    { x: -1.85, y: -0.25, z: -0.10, size: 0.46, speed: 0.65, phase: 1.1, rotZ: 0.15 },
    { x: -1.20, y: 1.15, z: 0.25, size: 0.40, speed: 0.72, phase: 2.2, rotZ: -0.20 },
    { x: -1.65, y: -0.82, z: 0.20, size: 0.50, speed: 0.50, phase: 3.1, rotZ: 0.30 },
    { x: 1.50, y: 0.60, z: 0.20, size: 0.64, speed: 0.58, phase: 0.6, rotZ: -0.22 },
    { x: 1.90, y: -0.12, z: -0.05, size: 0.44, speed: 0.68, phase: 1.8, rotZ: -0.18 },
    { x: 1.25, y: 1.25, z: 0.10, size: 0.36, speed: 0.75, phase: 2.7, rotZ: 0.18 },
    { x: 1.60, y: -0.75, z: 0.25, size: 0.48, speed: 0.52, phase: 3.8, rotZ: -0.28 },
    { x: -0.90, y: -1.00, z: 0.35, size: 0.35, speed: 0.80, phase: 4.4, rotZ: 0.12 },
    { x: 0.92, y: -0.98, z: 0.30, size: 0.38, speed: 0.76, phase: 5.1, rotZ: -0.14 },
  ];

  heartConfigs.forEach((cfg, idx) => {
    const mat = new THREE.MeshStandardMaterial({
      color: heartPalette[idx % heartPalette.length],
      emissive: 0xff6fa5,
      emissiveIntensity: 0.24,
      roughness: 0.35,
      metalness: 0.05,
    });
    const mesh = new THREE.Mesh(heartGeo, mat);
    mesh.scale.setScalar(cfg.size);
    mesh.rotation.z = cfg.rotZ;
    root.add(mesh);
    hearts.push({ mesh, cfg });
  });

  const sparkles = [];
  const sparkleMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffc6df,
    emissiveIntensity: 0.6,
    roughness: 0.22,
  });
  const sparkleConfigs = [
    { x: -1.65, y: 1.00, z: 0.30, size: 0.68, phase: 0.3 },
    { x: 1.70, y: 1.12, z: 0.25, size: 0.74, phase: 1.4 },
    { x: -1.38, y: -0.60, z: 0.35, size: 0.58, phase: 2.5 },
    { x: 1.45, y: -0.52, z: 0.35, size: 0.62, phase: 3.6 },
    { x: -0.75, y: 1.55, z: 0.20, size: 0.54, phase: 4.2 },
    { x: 0.82, y: 1.50, z: 0.20, size: 0.56, phase: 5.0 },
  ];
  sparkleConfigs.forEach((cfg) => {
    const mesh = new THREE.Mesh(sparkleGeo, sparkleMat);
    mesh.scale.setScalar(cfg.size);
    root.add(mesh);
    sparkles.push({ mesh, cfg });
  });

  const startY = -3.8;
  const hoverY = 0.65;
  root.position.set(0, startY, 0);

  // Fase: 'idle' -> 'showcase' (muter + zoom) -> 'admire' (jeda lihat kamar + kilau sapuan kiri->kanan lalu semua berkilau) -> 'blossom'
  const SHOWCASE_DURATION = 3.4; // detik muter + ngezoom
  const ADMIRE_DURATION = 2.6;   // detik jeda lihat kamar + animasi kilau kiri->kanan -> semua berkilau
  const ZOOM_START_T = 0.42;     // mulai ngezoom di tengah putaran
  let phase = 'idle';
  let sequenceStart = 0;
  let admireStart = 0;
  let blossomStart = 0;
  let savedCamPos = new THREE.Vector3();
  let savedTarget = new THREE.Vector3();
  let startRadius = 38;
  let startAngle = Math.PI / 4;
  let startCamY = 22;

  function setPose(elapsed) {
    const [armL, armR] = blossom.userData.arms || [];
    const [legL, legR] = blossom.userData.legs || [];
    const head = blossom.userData.head;

    const flutter = Math.sin(elapsed * 6.5);

    if (armL) {
      armL.rotation.set(-0.28, 0, -1.78 - flutter * 0.14);
    }
    if (armR) {
      armR.rotation.set(-0.28, 0, 1.78 + flutter * 0.14);
    }

    if (legL && legR) {
      legL.rotation.set(0.24 + Math.sin(elapsed * 5.2) * 0.10, 0, -0.05);
      legR.rotation.set(0.16 - Math.sin(elapsed * 5.2) * 0.10, 0, 0.05);
    }

    if (head) {
      head.rotation.z = 0.12 + Math.sin(elapsed * 2.4) * 0.05;
      head.rotation.x = -0.14 + Math.sin(elapsed * 2.8) * 0.04;
      head.rotation.y = Math.sin(elapsed * 1.6) * 0.08;
    }

    blossom.rotation.z = 0.08 + Math.sin(elapsed * 2.2) * 0.04;

    const blinkCycle = elapsed % 4.2;
    const isBlink = blinkCycle > 3.80 && blinkCycle < 3.92;
    blossom.userData.setBlink?.(isBlink);
  }

  function resize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  function start() {
    phase = 'showcase';
    sequenceStart = performance.now();
    blossomStart = 0;

    // Simpan posisi kamera sebelum animasi showcase
    savedCamPos.copy(roomCamera.position);
    savedTarget.copy(controls.target);
    const dx = savedCamPos.x - savedTarget.x;
    const dz = savedCamPos.z - savedTarget.z;
    startRadius = Math.hypot(dx, dz);
    startAngle = Math.atan2(dz, dx);
    startCamY = savedCamPos.y;

    controls.enabled = false;
    roomSparkleGroup.visible = false;
    overlayEl.classList.add('hidden');
    renderer.clear();
  }

  function stop() {
    if (phase !== 'idle') {
      roomCamera.position.copy(savedCamPos);
      controls.target.copy(savedTarget);
      controls.update();
    }
    phase = 'idle';
    controls.enabled = true;
    roomSparkleGroup.visible = false;
    overlayEl.classList.add('hidden');
    renderer.clear();
  }

  function update(nowMs) {
    if (phase === 'idle') return;

    // ===== Fase 1: Ruangan muter dulu -> lalu sambil masih muter mulai nge-zoom =====
    if (phase === 'showcase') {
      const elapsed = (nowMs - sequenceStart) / 1000;
      const t = Math.min(1, elapsed / SHOWCASE_DURATION);
      const ease = easeInOutSine(t);

      // Putar mulus 360 derajat mengelilingi ruangan
      const angle = startAngle + ease * Math.PI * 2;
      const targetRadius = Math.max(15.5, startRadius * 0.56);

      // Mulai nge-zoom lebih terasa di pertengahan putaran (ZOOM_START_T -> 1)
      const zoomT = THREE.MathUtils.clamp((t - ZOOM_START_T) / (1 - ZOOM_START_T), 0, 1);
      const zoomBlend = easeInOutSine(zoomT);
      const radius = THREE.MathUtils.lerp(startRadius, targetRadius, zoomBlend);
      const camY = THREE.MathUtils.lerp(startCamY, startCamY * 0.68, zoomBlend);

      const focusTarget = new THREE.Vector3(4, 1.9, 3.8);
      controls.target.lerpVectors(savedTarget, focusTarget, Math.min(1, t * 2));
      roomCamera.position.set(
        controls.target.x + Math.cos(angle) * radius,
        camY,
        controls.target.z + Math.sin(angle) * radius
      );
      roomCamera.lookAt(controls.target);

      if (t >= 1) {
        // Masuk Fase 2: Jeda menikmati kamar + kilau menyapu dari kiri ke kanan lalu semuanya berkilau
        phase = 'admire';
        admireStart = nowMs;
        roomSparkleGroup.visible = true;

        // Urutkan kilau dari kiri ke kanan sesuai sudut pandang kamera saat ini
        const camForward = new THREE.Vector3();
        roomCamera.getWorldDirection(camForward);
        const camRight = new THREE.Vector3().crossVectors(camForward, roomCamera.up).normalize();
        let minProj = Infinity;
        let maxProj = -Infinity;
        for (const sp of roomSparkles) {
          sp.proj = sp.baseX * camRight.x + sp.baseZ * camRight.z;
          if (sp.proj < minProj) minProj = sp.proj;
          if (sp.proj > maxProj) maxProj = sp.proj;
        }
        const span = maxProj - minProj || 1;
        for (const sp of roomSparkles) {
          sp.sweepOrder = (sp.proj - minProj) / span; // 0 = paling kiri, 1 = paling kanan
          sp.mesh.scale.setScalar(0.0001);
        }
      }
      return;
    }

    // ===== Fase 2: Jeda 2.6 detik lihat kamar -> kilau sapuan kiri ke kanan (1.15s) lalu semuanya berkilau (1.45s) =====
    if (phase === 'admire') {
      const elapsed = (nowMs - admireStart) / 1000;
      const sweepDuration = 1.15;

      for (const sp of roomSparkles) {
        const triggerTime = sp.sweepOrder * sweepDuration;
        if (elapsed < triggerTime) {
          sp.mesh.scale.setScalar(0.0001);
          continue;
        }
        const localT = elapsed - triggerTime;
        const pop = Math.min(1, localT / 0.25);
        // Setelah sapuan selesai (> sweepDuration), semua bintang berkilau serempak lebih meriah
        const allSparkleBoost = elapsed >= sweepDuration ? 1.15 : 0.95;
        const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(elapsed * 6.2 + sp.phase));
        const floatY = Math.sin(elapsed * 2.6 + sp.phase) * 0.14 + Math.min(0.25, localT * 0.12);
        sp.mesh.position.set(sp.baseX, sp.baseY + floatY, sp.baseZ);
        sp.mesh.scale.setScalar(sp.baseSize * pop * allSparkleBoost * twinkle);
        sp.mesh.lookAt(roomCamera.position);
      }

      if (elapsed >= ADMIRE_DURATION) {
        // Masuk Fase 3: Overlay blur + Blossom terbang naik + love-love
        phase = 'blossom';
        blossomStart = nowMs;
        roomSparkleGroup.visible = false;
        resize();
        root.position.set(0, startY, 0);
        blossom.scale.setScalar(baseScale * 0.45);
        overlayEl.classList.remove('hidden');
      }
      return;
    }

    // ===== Fase 2: Overlay blur + Blossom terbang naik + love-love =====
    const elapsed = (nowMs - blossomStart) / 1000;

    const riseT = Math.min(1, elapsed / 1.15);
    const easeOutBack = 1 + 1.25 * Math.pow(riseT - 1, 3) + 0.25 * Math.pow(riseT - 1, 2);
    const floatBob = Math.sin(elapsed * 2.8) * 0.24 * riseT;
    root.position.y = THREE.MathUtils.lerp(startY, hoverY, easeOutBack) + floatBob;

    const popScale = THREE.MathUtils.lerp(0.45, 1.0, Math.min(1, elapsed / 0.55));
    blossom.scale.setScalar(baseScale * popScale);

    setPose(elapsed);

    for (const { mesh, cfg } of hearts) {
      const cycle = ((elapsed * cfg.speed + cfg.phase) % 2.4) / 2.4;
      const yOffset = (cycle - 0.5) * 2.4;
      const swayX = Math.sin(elapsed * 2.6 + cfg.phase) * 0.18;
      const fadeScale = Math.sin(cycle * Math.PI);
      const pulse = 0.90 + 0.16 * Math.sin(elapsed * 5.0 + cfg.phase);
      mesh.position.set(cfg.x + swayX, cfg.y + yOffset, cfg.z);
      mesh.scale.setScalar(cfg.size * fadeScale * pulse);
      mesh.rotation.y = Math.sin(elapsed * 2.0 + cfg.phase) * 0.35;
    }

    for (const { mesh, cfg } of sparkles) {
      const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(elapsed * 3.8 + cfg.phase));
      mesh.position.set(cfg.x, cfg.y + Math.sin(elapsed * 2.2 + cfg.phase) * 0.18, cfg.z);
      mesh.scale.setScalar(cfg.size * twinkle);
      mesh.rotation.z = elapsed * 1.6 + cfg.phase;
    }

    renderer.render(scene, camera);
  }

  return {
    start,
    stop,
    update,
    resize,
    isActive: () => phase !== 'idle',
  };
}
