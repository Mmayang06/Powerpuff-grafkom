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

function createTeardropGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, 0.34);
  s.bezierCurveTo(0.18, 0.08, 0.24, -0.14, 0.16, -0.26);
  s.bezierCurveTo(0.08, -0.36, -0.08, -0.36, -0.16, -0.26);
  s.bezierCurveTo(-0.24, -0.14, -0.18, 0.08, 0, 0.34);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 3,
    curveSegments: 16,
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
    return { start() { }, stop() { }, update() { }, resize() { }, isActive: () => false };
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

  // ===== Elemen Ekspresi Sedih (kelopak mata turun, bibir cemberut, pita terkulai) =====
  const head = blossom.userData.head;
  const grupMata = head?.children?.[1];
  const happyMouth = head?.children?.[2];
  const daunPitaKiri = head?.children?.[6];
  const daunPitaKanan = head?.children?.[7];
  const origBowLPos = daunPitaKiri ? daunPitaKiri.position.clone() : null;
  const origBowLRotZ = daunPitaKiri ? daunPitaKiri.rotation.z : 0;
  const origBowRPos = daunPitaKanan ? daunPitaKanan.position.clone() : null;
  const origBowRRotZ = daunPitaKanan ? daunPitaKanan.rotation.z : 0;
  const [origArmL, origArmR] = blossom.userData.arms || [];
  const origArmLPos = origArmL ? origArmL.position.clone() : null;
  const origArmRPos = origArmR ? origArmR.position.clone() : null;

  const sadLids = [];
  const origMataScale = grupMata ? grupMata.scale.clone() : null;
  const cheekTears = [];

  if (grupMata && grupMata.children.length >= 2) {
    const matKulitSedih = new THREE.MeshLambertMaterial({ color: 0xfad6c2 });
    const matHitamSedih = new THREE.MeshLambertMaterial({ color: 0x1a1a1a });
    const matKilauExtra = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const matAirMata = new THREE.MeshStandardMaterial({
      color: 0x9be2ff,
      emissive: 0x5ab8f0,
      emissiveIntensity: 0.22,
      roughness: 0.12,
      metalness: 0.05,
      transparent: true,
      opacity: 0.78,
    });
    const matAirKilau = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.90,
    });

    // Kelopak atas sedih tetap di belakang poni oranye (radius 1.016 < lapisan rambut) agar poni tidak pernah terpotong
    const geoKelopakSedih = new THREE.SphereGeometry(1.016, 48, 24, Math.PI, Math.PI, 0, 0.445);
    geoKelopakSedih.rotateX(Math.PI / 2);
    geoKelopakSedih.rotateX(-0.16);

    const geoGarisSedih = new THREE.TorusGeometry(1.018, 0.014, 10, 32, 0.80);
    geoGarisSedih.rotateZ(Math.PI / 2 - 0.40);
    geoGarisSedih.rotateX(Math.PI / 2);
    geoGarisSedih.rotateX(-0.16);

    // 2 titik kilau putih kecil tambahan (persis seperti mata berkaca-kaca di gambar 2)
    const geoKilauKecil1 = new THREE.SphereGeometry(1.017, 20, 14, 0, Math.PI * 2, 0, 0.048);
    geoKilauKecil1.rotateX(Math.PI / 2);
    const geoKilauKecil2 = new THREE.SphereGeometry(1.017, 20, 14, 0, Math.PI * 2, 0, 0.032);
    geoKilauKecil2.rotateX(Math.PI / 2);

    // Genangan air mata melengkung lembut organik mengikuti lengkung bawah mata (bukan garis lurus kaku)
    const tearPoolShape = new THREE.Shape();
    tearPoolShape.moveTo(-0.34, 0.02);
    tearPoolShape.bezierCurveTo(-0.22, 0.09, -0.06, 0.03, 0.0, 0.01);
    tearPoolShape.bezierCurveTo(0.06, 0.03, 0.22, 0.09, 0.34, 0.02);
    tearPoolShape.bezierCurveTo(0.32, -0.10, 0.14, -0.15, 0.0, -0.14);
    tearPoolShape.bezierCurveTo(-0.14, -0.15, -0.32, -0.10, -0.34, 0.02);
    const geoTearPool = new THREE.ExtrudeGeometry(tearPoolShape, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.024,
      bevelSegments: 4,
      curveSegments: 24,
    });
    geoTearPool.center();

    // Tetesan air mata organik yang menetes perlahan di pipi dari bawah mata
    const dripGeo = createTeardropGeometry();

    [-1, 1].forEach((sisi, idx) => {
      const mata = grupMata.children[idx];
      if (!mata) return;
      const lidGrp = new THREE.Group();

      const kelopak = new THREE.Mesh(geoKelopakSedih, matKulitSedih);
      kelopak.rotation.z = -sisi * 0.34;
      const garis = new THREE.Mesh(geoGarisSedih, matHitamSedih);
      garis.rotation.z = -sisi * 0.34;

      const kilau2 = new THREE.Mesh(geoKilauKecil1, matKilauExtra);
      kilau2.rotation.set(0.055, -sisi * 0.05, 0);
      const kilau3 = new THREE.Mesh(geoKilauKecil2, matKilauExtra);
      kilau3.rotation.set(-0.02, -sisi * 0.01, 0);

      // Posisikan genangan air mata lembut menempel di lengkung bawah depan mata
      const poolHolder = new THREE.Group();
      const poolMesh = new THREE.Mesh(geoTearPool, matAirMata);
      poolMesh.position.set(0, -0.33, 0.96);
      poolMesh.rotation.set(0.28, 0, sisi * 0.10);

      // Kilau putih kecil di atas genangan air mata agar terlihat basah/bening
      const poolShine = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), matAirKilau);
      poolShine.scale.set(1.6, 0.75, 0.6);
      poolShine.position.set(-sisi * 0.14, -0.30, 1.005);

      poolHolder.add(poolMesh, poolShine);
      lidGrp.add(kelopak, garis, kilau2, kilau3, poolHolder);
      lidGrp.visible = false;
      mata.add(lidGrp);
      sadLids.push(lidGrp);
    });
  }

  let sadMouth = null;
  if (head) {
    const geoFrown = new THREE.TorusGeometry(0.155, 0.013, 12, 28, Math.PI);
    sadMouth = new THREE.Mesh(geoFrown, new THREE.MeshLambertMaterial({ color: 0x1a1a1a }));
    sadMouth.position.set(0, 0.25, 1.03);
    sadMouth.rotation.set(0.24, 0, 0);
    sadMouth.visible = false;
    head.add(sadMouth);
  }

  // Pita merah melengkung terkulai sedih (halus tanpa lipatan & pakai material asli ikatPita)
  const sadBowGroup = new THREE.Group();
  sadBowGroup.visible = false;
  if (head) {
    const matPitaSedih = head.children[5]?.material || new THREE.MeshLambertMaterial({ color: 0xff1100 });
    function buatDaunPitaLayu(sisi) {
      const kurva = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sisi * 0.12, 2.04, -0.10),
        new THREE.Vector3(sisi * 0.56, 2.40, -0.10),
        new THREE.Vector3(sisi * 1.02, 2.30, -0.08),
        new THREE.Vector3(sisi * 1.32, 1.88, -0.06),
      ]);
      const geo = new THREE.SphereGeometry(1, 36, 32);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i);
        const t = THREE.MathUtils.clamp((vy + 1) / 2, 0, 1);
        const pt = kurva.getPoint(t);
        const tan = kurva.getTangent(t);
        const nx = -tan.y * sisi;
        const ny = tan.x * sisi;
        // Lebar proporsional (< radius lengkung) agar sisi dalam mulus tanpa lipatan/bayangan patah
        const lebar = 0.28 * (0.78 + 0.34 * Math.sin(t * Math.PI)) * (1 - 0.28 * t);
        const tebal = lebar * 0.68;
        pos.setXYZ(
          i,
          pt.x + nx * (vx * lebar),
          pt.y + ny * (vx * lebar),
          pt.z + vz * tebal
        );
      }
      geo.computeVertexNormals();
      return new THREE.Mesh(geo, matPitaSedih);
    }
    sadBowGroup.add(buatDaunPitaLayu(-1), buatDaunPitaLayu(1));
    head.add(sadBowGroup);
  }

  // Tetesan air mata biru lembut saat mode sedih
  const tearGeo = createTeardropGeometry();
  const tearMat = new THREE.MeshStandardMaterial({
    color: 0x9ed8ff,
    emissive: 0x6cb8f0,
    emissiveIntensity: 0.25,
    roughness: 0.25,
    metalness: 0.05,
  });
  const teardrops = [];
  const tearConfigs = [
    { x: -1.45, y: 0.75, z: 0.20, size: 0.46, speed: 0.42, phase: 0.0 },
    { x: -1.78, y: 0.10, z: -0.05, size: 0.36, speed: 0.48, phase: 1.2 },
    { x: -1.12, y: 1.15, z: 0.25, size: 0.32, speed: 0.52, phase: 2.4 },
    { x: 1.48, y: 0.80, z: 0.20, size: 0.48, speed: 0.45, phase: 0.7 },
    { x: 1.82, y: 0.15, z: -0.05, size: 0.38, speed: 0.50, phase: 1.9 },
    { x: 1.15, y: 1.20, z: 0.15, size: 0.34, speed: 0.46, phase: 3.1 },
  ];
  tearConfigs.forEach((cfg) => {
    const mesh = new THREE.Mesh(tearGeo, tearMat);
    mesh.scale.setScalar(cfg.size);
    mesh.visible = false;
    root.add(mesh);
    teardrops.push({ mesh, cfg });
  });

  let isSadMode = false;

  function applyMoodVisuals(sad) {
    isSadMode = !!sad;
    overlayEl.classList.toggle('is-sad', isSadMode);

    sadLids.forEach((l) => { l.visible = isSadMode; });
    if (grupMata && origMataScale) {
      grupMata.scale.copy(origMataScale);
    }
    if (happyMouth) happyMouth.visible = !isSadMode;
    if (sadMouth) sadMouth.visible = isSadMode;

    // Saat sedih pakai pita merah melengkung terkulai; saat senang pakai pita tegak asli
    if (daunPitaKiri) {
      daunPitaKiri.visible = !isSadMode;
      if (origBowLPos) {
        daunPitaKiri.position.copy(origBowLPos);
        daunPitaKiri.rotation.z = origBowLRotZ;
      }
    }
    if (daunPitaKanan) {
      daunPitaKanan.visible = !isSadMode;
      if (origBowRPos) {
        daunPitaKanan.position.copy(origBowRPos);
        daunPitaKanan.rotation.z = origBowRRotZ;
      }
    }
    sadBowGroup.visible = isSadMode;

    hearts.forEach(({ mesh }) => { mesh.visible = !isSadMode; });
    sparkles.forEach(({ mesh }) => { mesh.visible = !isSadMode; });
    teardrops.forEach(({ mesh }) => { mesh.visible = isSadMode; });
  }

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
    const headRef = blossom.userData.head;

    if (isSadMode) {
      // Pose sedih: tangan terlihat jelas terkulai lemas di samping depan badan, kepala sedikit miring sedih
      const sigh = Math.sin(elapsed * 1.6);
      if (armL && origArmLPos) {
        armL.position.set(-0.42, -0.35, 0.24);
        armL.rotation.set(-0.14, 0, -0.22 + sigh * 0.04);
      }
      if (armR && origArmRPos) {
        armR.position.set(0.42, -0.35, 0.24);
        armR.rotation.set(-0.14, 0, 0.22 - sigh * 0.04);
      }
      if (legL && legR) {
        legL.rotation.set(0.06, 0, 0.02);
        legR.rotation.set(0.06, 0, -0.02);
      }
      if (headRef) {
        headRef.rotation.z = 0.14 + Math.sin(elapsed * 1.3) * 0.03;
        headRef.rotation.x = 0.08 + sigh * 0.025;
        headRef.rotation.y = Math.sin(elapsed * 0.9) * 0.04;
      }
      blossom.rotation.z = 0.03 + Math.sin(elapsed * 1.2) * 0.02;
      blossom.userData.setBlink?.(false);
      return;
    }

    // Kembalikan posisi bahu asli untuk pose ceria
    if (armL && origArmLPos) armL.position.copy(origArmLPos);
    if (armR && origArmRPos) armR.position.copy(origArmRPos);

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

    if (headRef) {
      headRef.rotation.z = 0.12 + Math.sin(elapsed * 2.4) * 0.05;
      headRef.rotation.x = -0.14 + Math.sin(elapsed * 2.8) * 0.04;
      headRef.rotation.y = Math.sin(elapsed * 1.6) * 0.08;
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

  function start({ sad = false } = {}) {
    applyMoodVisuals(sad);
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

    // ===== Fase 3: Overlay blur + Blossom (ceria atau sedih) =====
    const elapsed = (nowMs - blossomStart) / 1000;

    if (isSadMode) {
      const riseT = Math.min(1, elapsed / 1.35);
      const easeOut = 1 - Math.pow(1 - riseT, 3);
      const slowSighBob = Math.sin(elapsed * 1.5) * 0.09 * riseT;
      root.position.y = THREE.MathUtils.lerp(startY, hoverY - 0.14, easeOut) + slowSighBob;
      const popScale = THREE.MathUtils.lerp(0.65, 1.0, Math.min(1, elapsed / 0.7));
      blossom.scale.setScalar(baseScale * popScale);
      setPose(elapsed);

      for (const { mesh, cfg } of teardrops) {
        const cycle = ((elapsed * cfg.speed + cfg.phase) % 2.2) / 2.2;
        const yOffset = (0.5 - cycle) * 1.9;
        const fadeScale = Math.sin(cycle * Math.PI);
        mesh.position.set(cfg.x, cfg.y + yOffset, cfg.z);
        mesh.scale.setScalar(cfg.size * fadeScale);
      }
      renderer.render(scene, camera);
      return;
    }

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
