import * as THREE from 'three';
import { createBubbles } from '../../characters/bubbles.js';
import { createBlossom } from '../../characters/blossom.js';
import { createButtercup } from '../../characters/buttercup.js';

// ===== 1. HEART SHAPE (Powerpuff Girls Concentric Hearts) =====
function createHeartShape(scale = 1) {
  const s = new THREE.Shape();
  const k = scale;
  s.moveTo(0, -1.18 * k);
  s.bezierCurveTo(0.88 * k, -0.62 * k, 1.52 * k, 0.12 * k, 1.32 * k, 0.78 * k);
  s.bezierCurveTo(1.14 * k, 1.32 * k, 0.42 * k, 1.38 * k, 0, 0.84 * k);
  s.bezierCurveTo(-0.42 * k, 1.38 * k, -1.14 * k, 1.32 * k, -1.32 * k, 0.78 * k);
  s.bezierCurveTo(-1.52 * k, 0.12 * k, -0.88 * k, -0.62 * k, 0, -1.18 * k);
  return s;
}

function buildHeartBackground() {
  const group = new THREE.Group();
  // 4 lapisan hati lebar (rasio horizontal melebar) agar lekukan atas love terlihat jelas & memenuhi layar 16:9
  const layers = [
    { scale: 6.75, stretchX: 1.48, color: 0xe84c82, z: -4.60, phase: 0.0 },
    { scale: 5.55, stretchX: 1.45, color: 0xf67ba4, z: -4.45, phase: 0.6 },
    { scale: 4.42, stretchX: 1.42, color: 0xfba6c4, z: -4.30, phase: 1.2 },
    { scale: 3.38, stretchX: 1.38, color: 0xffd5e5, z: -4.15, phase: 1.8 },
  ];

  const hearts = [];
  for (const cfg of layers) {
    const geo = new THREE.ShapeGeometry(createHeartShape(cfg.scale), 72);
    const mat = new THREE.MeshBasicMaterial({ color: cfg.color, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(0, 0.22, cfg.z);
    mesh.scale.set(cfg.stretchX, 1, 1);
    group.add(mesh);
    hearts.push({ mesh, baseY: 0.22, stretchX: cfg.stretchX, phase: cfg.phase });
  }

  return { group, hearts };
}

// ===== 2. FOUR-POINT SPARKLE STARS =====
function createFourPointStarMesh(outerR, innerR, color = 0xffffff) {
  const s = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  const geo = new THREE.ShapeGeometry(s);
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.95,
    side: THREE.DoubleSide,
  });
  return new THREE.Mesh(geo, mat);
}

function buildSparkles() {
  const group = new THREE.Group();
  const stars = [];
  const specs = [
    { x: -1.95, y: 2.55, r: 0.68, ir: 0.10, phase: 0.0, speed: 4.5 },
    { x: 2.25, y: 2.15, r: 0.64, ir: 0.10, phase: 1.2, speed: 4.2 },
    { x: 1.65, y: 2.85, r: 0.45, ir: 0.08, phase: 2.1, speed: 5.0 },
    { x: -4.25, y: 1.95, r: 0.52, ir: 0.08, phase: 0.7, speed: 4.8 },
    { x: 4.20, y: 1.65, r: 0.50, ir: 0.08, phase: 2.8, speed: 4.6 },
    { x: -2.85, y: -1.95, r: 0.50, ir: 0.08, phase: 1.7, speed: 5.2 },
    { x: 3.10, y: -1.65, r: 0.48, ir: 0.08, phase: 3.3, speed: 4.4 },
    { x: -3.15, y: 2.38, r: 0.32, ir: 0.05, phase: 0.4, speed: 5.6 },
    { x: -0.95, y: 3.05, r: 0.26, ir: 0.04, phase: 1.9, speed: 6.0 },
    { x: 3.30, y: 2.50, r: 0.28, ir: 0.05, phase: 2.5, speed: 5.4 },
    { x: -4.75, y: 0.45, r: 0.34, ir: 0.06, phase: 3.8, speed: 5.1 },
    { x: 4.75, y: 0.30, r: 0.36, ir: 0.06, phase: 0.9, speed: 5.3 },
    { x: -3.85, y: -1.05, r: 0.30, ir: 0.05, phase: 2.2, speed: 5.8 },
    { x: 4.05, y: -0.95, r: 0.32, ir: 0.05, phase: 4.1, speed: 5.5 },
    { x: -1.85, y: -2.75, r: 0.24, ir: 0.04, phase: 1.4, speed: 6.2 },
    { x: 1.95, y: -2.55, r: 0.26, ir: 0.04, phase: 3.0, speed: 5.9 },
  ];

  for (const sp of specs) {
    const star = createFourPointStarMesh(sp.r, sp.ir, 0xffffff);
    star.position.set(sp.x, sp.y, -3.55);
    group.add(star);
    stars.push({ mesh: star, sp });
  }

  return { group, stars };
}

// ===== 3. DYNAMIC SPEED STREAK (Berpangkal di Ujung Bawah Hati -> Masuk Halus ke Belakang Badan) =====
function createUnitStreak(widthTop, mainColor, lightColor, zPos) {
  const group = new THREE.Group();
  const hw = widthTop / 2;

  // x = 0 ujung bawah hati (lancip bergerigi), x = 1 ujung membulat masuk rapi di belakang baju/kaki
  const s = new THREE.Shape();
  s.moveTo(0.92, hw);
  s.quadraticCurveTo(1.06, hw * 0.55, 1.06, 0.0);
  s.quadraticCurveTo(1.06, -hw * 0.55, 0.92, -hw);
  s.lineTo(0.26, -hw * 0.44);
  s.lineTo(0.04, -hw * 0.28);
  s.lineTo(0.22, -hw * 0.13);
  s.lineTo(0.0, 0.0);
  s.lineTo(0.22, hw * 0.13);
  s.lineTo(0.03, hw * 0.28);
  s.lineTo(0.26, hw * 0.44);
  s.closePath();

  const mainMesh = new THREE.Mesh(
    new THREE.ShapeGeometry(s, 20),
    new THREE.MeshBasicMaterial({ color: mainColor, side: THREE.DoubleSide })
  );
  group.add(mainMesh);

  // Garis kilau lembut di tengah pita
  const innerS = new THREE.Shape();
  const ihw = hw * 0.30;
  innerS.moveTo(0.92, ihw);
  innerS.quadraticCurveTo(1.00, 0.0, 0.92, -ihw);
  innerS.lineTo(0.16, -ihw * 0.16);
  innerS.lineTo(0.16, ihw * 0.16);
  innerS.closePath();

  const innerMesh = new THREE.Mesh(
    new THREE.ShapeGeometry(innerS, 12),
    new THREE.MeshBasicMaterial({
      color: lightColor,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    })
  );
  innerMesh.position.z = 0.02;
  group.add(innerMesh);

  group.position.z = zPos;
  return { group, mainMesh, innerMesh };
}

function updateStreakFromTip(streak, tipX, tipY, endX, endY, thicknessScale = 1) {
  const dx = endX - tipX;
  const dy = endY - tipY;
  const dist = Math.max(0.05, Math.hypot(dx, dy));
  const angle = Math.atan2(dy, dx);

  streak.group.position.x = tipX;
  streak.group.position.y = tipY;
  streak.group.rotation.z = angle;
  streak.group.scale.set(dist, thicknessScale, 1);
}

// ===== 4. HELPER MATA BESAR KHAS POWERPUFF GIRLS (TERKUNCI RAPI DI DALAM BORDER MATA) =====
function clampOffset2D(x, y, maxR) {
  const r = Math.hypot(x, y);
  if (r <= maxR || r === 0) return [x, y];
  const s = maxR / r;
  return [x * s, y * s];
}

function createBigPPGEyes({ irisColor, skinColor, fierce = false, gazeX = 0, gazeY = -0.02 }) {
  const grupMata = new THREE.Group();
  const matHitam = new THREE.MeshLambertMaterial({ color: 0x1a1a1a });
  const matPutih = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const matIris = new THREE.MeshLambertMaterial({ color: irisColor });
  const matKulit = new THREE.MeshLambertMaterial({ color: skinColor });

  // Mata besar khas PPG: iris & pupil merapat ke sisi dalam (bukan di tengah), tapi tetap 100% di dalam border luar
  const geoOutline = new THREE.SphereGeometry(0.996, 48, 24, 0, Math.PI * 2, 0, 0.482);
  geoOutline.rotateX(Math.PI / 2);

  const geoSclera = new THREE.SphereGeometry(1.000, 48, 24, 0, Math.PI * 2, 0, 0.470);
  geoSclera.rotateX(Math.PI / 2);

  const geoIris = new THREE.SphereGeometry(1.005, 48, 24, 0, Math.PI * 2, 0, 0.365);
  geoIris.rotateX(Math.PI / 2);

  const geoPupil = new THREE.SphereGeometry(1.010, 48, 24, 0, Math.PI * 2, 0, 0.272);
  geoPupil.rotateX(Math.PI / 2);

  const geoKilau = new THREE.SphereGeometry(1.015, 48, 24, 0, Math.PI * 2, 0, 0.112);
  geoKilau.rotateX(Math.PI / 2);

  // Kelopak tegas miring untuk Buttercup
  const geoKelopak = new THREE.SphereGeometry(1.022, 48, 24, Math.PI, Math.PI, 0, 0.51);
  geoKelopak.rotateX(Math.PI / 2);
  geoKelopak.rotateX(-0.15);

  const geoGarisKelopak = new THREE.TorusGeometry(1.024, 0.014, 10, 32, 0.84);
  geoGarisKelopak.rotateZ(Math.PI / 2 - 0.42);
  geoGarisKelopak.rotateX(Math.PI / 2);
  geoGarisKelopak.rotateX(-0.15);

  function buatSatuMata(sisi) {
    const mata = new THREE.Group();
    mata.rotation.set(0.05, sisi * 0.50, 0, 'YXZ');

    const outline = new THREE.Mesh(geoOutline, matHitam);
    const sclera = new THREE.Mesh(geoSclera, matPutih);

    // Iris merapat ke sisi dalam (0.365 + 0.095 = 0.460 < sclera 0.470 -> tidak keluar border!)
    const [ix, iy] = clampOffset2D(-sisi * 0.094 + gazeX * 0.20, gazeY * 0.45, 0.096);
    const iris = new THREE.Mesh(geoIris, matIris);
    iris.rotation.set(iy, ix, 0);

    // Pupil merapat ke sisi dalam iris (0.272 + 0.172 = 0.444 < sclera 0.470 & tetap di dalam iris!)
    const [px, py] = clampOffset2D(-sisi * 0.172 + gazeX * 0.25, gazeY * 0.65, 0.175);
    const pupil = new THREE.Mesh(geoPupil, matHitam);
    pupil.rotation.set(py, px, 0);

    // Kilau putih di dalam pupil (sedikit ke dalam-atas)
    const [kx, ky] = clampOffset2D(px - sisi * 0.022, py - 0.030, 0.205);
    const kilau = new THREE.Mesh(geoKilau, matPutih);
    kilau.rotation.set(ky, kx, 0);

    mata.add(outline, sclera, iris, pupil, kilau);

    if (fierce) {
      const kelopak = new THREE.Mesh(geoKelopak, matKulit);
      kelopak.rotation.z = sisi * 0.35;
      const garis = new THREE.Mesh(geoGarisKelopak, matHitam);
      garis.rotation.z = sisi * 0.35;
      mata.add(kelopak, garis);
    }

    return mata;
  }

  grupMata.add(buatSatuMata(-1), buatSatuMata(1));
  return grupMata;
}

// ===== 5. PERSIAPAN 3 KARAKTER (POSE, EKSPRESI, TANGAN & KAKI SESUAI REFERENSI) =====
function makeHeroicFlyer(rawModel, {
  headChildren,
  yOffset = 0,
  bodyTiltZ = 0,
  bodyTiltX = 0.22,
  headTiltZ = 0,
  headTurnY = 0,
}) {
  const root = new THREE.Group();
  const headHolder = new THREE.Group();
  const bodyHolder = new THREE.Group();

  const headSet = new Set(headChildren);
  const children = [...rawModel.children];

  for (const child of children) {
    if (headSet.has(child)) {
      headHolder.add(child);
    } else {
      bodyHolder.add(child);
    }
  }

  // Samakan titik pusat kepala di sekitar y = 0 agar rotasi kepala & badan rapi
  headHolder.position.set(0, yOffset, 0.14);
  headHolder.rotation.set(0.03, headTurnY, headTiltZ);

  bodyHolder.position.set(0, yOffset - 0.05, -0.06);
  bodyHolder.rotation.set(bodyTiltX, headTurnY * 0.35, bodyTiltZ);

  root.add(bodyHolder);
  root.add(headHolder);

  return { root, headHolder, bodyHolder };
}

function buildBlossomHero() {
  const blossom = createBlossom();

  // Warna pink cerah senada referensi
  const pinkMatColor = new THREE.Color(0xff5fa2);
  blossom.traverse((obj) => {
    if (obj.isMesh && obj.material && obj.material.color) {
      const hex = obj.material.color.getHex();
      if (hex === 0xf44557 || hex === 0xfa75aa) {
        obj.material = obj.material.clone();
        obj.material.color.copy(pinkMatColor);
      }
    }
  });

  // Tangan terentang ceria ke samping kiri & kanan (gunakan userData.arms yang benar!)
  const [armL, armR] = blossom.userData.arms || [];
  if (armL) {
    armL.position.set(-0.36, -0.34, 0.08);
    armL.rotation.set(0.15, 0, -1.18);
  }
  if (armR) {
    armR.position.set(0.36, -0.34, 0.08);
    armR.rotation.set(0.15, 0, 1.18);
  }

  // Kaki staggered rapi ke bawah (satu sedikit menekuk naik seperti referensi)
  const [legL, legR] = blossom.userData.legs || [];
  if (legL) {
    legL.position.set(-0.18, -1.08, 0.04);
    legL.rotation.set(0.16, 0, 0.04);
  }
  if (legR) {
    legR.position.set(0.18, -0.96, -0.06);
    legR.rotation.set(-0.22, 0, -0.04);
  }

  const head = blossom.userData.head || blossom.children[0];
  if (head) {
    // Ganti mata Blossom dengan mata ekstra besar + arah pandangan ceria seperti contoh
    const oldEyes = head.children[1];
    if (oldEyes) {
      const bigEyes = createBigPPGEyes({
        irisColor: 0xff5fa2,
        skinColor: 0xfad6c2,
        fierce: false,
        gazeX: -0.02,
        gazeY: -0.04,
      });
      bigEyes.position.copy(oldEyes.position);
      bigEyes.scale.copy(oldEyes.scale);
      oldEyes.visible = false;
      head.add(bigEyes);
    }
    // Bibir senyum terbuka ceria sedikit miring seperti di gambar contoh
    const mulut = head.children[2];
    if (mulut) {
      mulut.scale.set(1.16, 1.24, 1.0);
      mulut.position.y = 0.28;
      mulut.rotation.z = 0.22;
    }
  }

  return {
    ...makeHeroicFlyer(blossom, {
      headChildren: [head],
      yOffset: -0.55,
      bodyTiltZ: 0.0,
      bodyTiltX: 0.14,
      headTiltZ: 0.0,
      headTurnY: 0.0,
    }),
    arms: [armL, armR],
  };
}

function buildBubblesHero() {
  const bubbles = createBubbles();

  // Ganti grup_mata (index 7) dengan mata besar + arah pandangan ke atas-kanan sesuai contoh
  const oldEyes = bubbles.children[7];
  const bigEyes = createBigPPGEyes({
    irisColor: 0x5ba6e8,
    skinColor: 0xffd9c2,
    fierce: false,
    gazeX: 0.06,
    gazeY: -0.05,
  });
  bigEyes.position.copy(oldEyes.position);
  bigEyes.scale.copy(oldEyes.scale);
  oldEyes.visible = false;
  bubbles.add(bigEyes);

  // Perjelas bibir senyum U imut Bubbles seperti di gambar contoh
  const mulutBbl = bubbles.children[8];
  if (mulutBbl) {
    mulutBbl.scale.set(1.25, 1.32, 1.1);
    mulutBbl.position.set(0, 0.34, 1.045);
  }

  // Semua komponen kepala Bubbles (0..8 + bigEyes) harus masuk headHolder agar tidak pisah!
  const headChildren = [
    bubbles.children[0], // kepala
    bubbles.children[1], // rambut_atas
    bubbles.children[2], // rambut_belakang
    bubbles.children[3], // poni_kiri
    bubbles.children[4], // poni_kanan
    bubbles.children[5], // kuncir kiri
    bubbles.children[6], // kuncir kanan
    bubbles.children[7], // oldEyes (hidden)
    bubbles.children[8], // mulut
    bigEyes,
  ];

  // Tangan kiri ke depan bawah, tangan kanan terentang ke arah Blossom seperti referensi
  const armL = bubbles.children[12];
  const armR = bubbles.children[13];
  if (armL) {
    armL.position.set(-0.46, -0.52, 0.16);
    armL.rotation.set(0.28, 0, -0.82);
  }
  if (armR) {
    armR.position.set(0.46, -0.44, 0.04);
    armR.rotation.set(0.12, 0, 1.24);
  }

  // Kaki staggered ringan
  const legL = bubbles.children[14];
  const legR = bubbles.children[15];
  if (legL) {
    legL.position.set(-0.20, 0.04, 0.06);
    legL.rotation.x = 0.14;
  }
  if (legR) {
    legR.position.set(0.20, -0.04, -0.04);
    legR.rotation.x = -0.14;
  }

  return {
    ...makeHeroicFlyer(bubbles, {
      headChildren,
      yOffset: -0.55,
      bodyTiltZ: 0.62,
      bodyTiltX: 0.24,
      headTiltZ: 0.14,
      headTurnY: 0.14,
    }),
    arms: [armL, armR],
  };
}

function buildButtercupHero() {
  const buttercup = createButtercup();
  if (buttercup.userData && typeof buttercup.userData.setPose === 'function') {
    buttercup.userData.setPose(1);
  }

  const kepala = buttercup.userData.head || buttercup.children[0];
  if (kepala) {
    // Ganti grup_mata (index 3 di kepalaGroup) dengan mata ekstra besar + kelopak tajam & lirikan ke kiri-tengah
    const oldEyes = kepala.children[3];
    if (oldEyes) {
      const bigEyes = createBigPPGEyes({
        irisColor: 0x76c76a,
        skinColor: 0xfddac5,
        fierce: true,
        gazeX: -0.06,
        gazeY: -0.04,
      });
      bigEyes.position.copy(oldEyes.position);
      bigEyes.scale.copy(oldEyes.scale);
      oldEyes.visible = false;
      kepala.add(bigEyes);
    }

    // Perjelas senyum percaya diri Buttercup
    const mulutBtc = kepala.children[2];
    if (mulutBtc) {
      mulutBtc.scale.set(1.22, 1.25, 1.1);
      mulutBtc.position.set(0, -0.52, 1.075);
    }

    // Ujung rambut samping runcing khas Buttercup
    const spikeMat = new THREE.MeshLambertMaterial({ color: 0x111111 });
    const spikeGeo = new THREE.ConeGeometry(0.24, 0.50, 12);

    const spikeKiri = new THREE.Mesh(spikeGeo, spikeMat);
    spikeKiri.position.set(-1.12, 0.20, 0.04);
    spikeKiri.rotation.z = Math.PI * 0.58;
    kepala.add(spikeKiri);

    const spikeKanan = new THREE.Mesh(spikeGeo, spikeMat);
    spikeKanan.position.set(1.12, 0.20, 0.04);
    spikeKanan.rotation.z = -Math.PI * 0.58;
    kepala.add(spikeKanan);
  }

  // Pose tangan kanan ke depan bawah, tangan kiri terentang ke arah Blossom
  const armL = buttercup.children[2];
  const armR = buttercup.children[3];
  if (armL) {
    armL.position.set(-0.38, -1.16, 0.04);
    armL.rotation.set(0.12, 0, -1.24);
  }
  if (armR) {
    armR.position.set(0.38, -1.20, 0.16);
    armR.rotation.set(0.28, 0, 0.82);
  }

  // Kaki staggered ringan
  const legL = buttercup.children[4];
  const legR = buttercup.children[5];
  if (legL) {
    legL.position.y += 0.04;
    legL.rotation.x = -0.14;
  }
  if (legR) {
    legR.position.y -= 0.04;
    legR.rotation.x = 0.14;
  }

  // Buttercup kepalanya berpusat di y = 0 (bukan 0.85 seperti Blossom & Bubbles), jadi naikkan +0.30
  return {
    ...makeHeroicFlyer(buttercup, {
      headChildren: [kepala],
      yOffset: 0.30,
      bodyTiltZ: -0.62,
      bodyTiltX: 0.24,
      headTiltZ: -0.14,
      headTurnY: -0.14,
    }),
    arms: [armL, armR],
  };
}

function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

function easeOutQuint(t) {
  return 1 - Math.pow(1 - t, 5);
}

function smoothstep(edge0, edge1, x) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

// ===== 6. CONTROLLER TRANSISI HEART-BURST =====
export function createFlyingTransition() {
  const overlay = document.getElementById('ppg-transition');
  const canvas = document.getElementById('ppg-transition-canvas');
  let running = false;

  function play(targetUrl) {
    if (running || !overlay || !canvas) {
      if (targetUrl) window.location.href = targetUrl;
      return;
    }
    running = true;
    overlay.classList.add('active');

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0xf76695, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.15, 11.4);
    camera.lookAt(0, 0.05, 0);

    // Pencahayaan cerah lembut
    scene.add(new THREE.AmbientLight(0xffffff, 1.05));
    const hemi = new THREE.HemisphereLight(0xffffff, 0xffedf4, 0.78);
    hemi.position.set(0, 8, 6);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xfffdf9, 0.58);
    dir.position.set(2.5, 5.5, 9.5);
    scene.add(dir);

    // Background hati konsentris + bintang 4-sudut
    const { group: heartBg, hearts } = buildHeartBackground();
    scene.add(heartBg);

    const { group: sparkleGroup, stars } = buildSparkles();
    scene.add(sparkleGroup);

    // Titik ujung bawah hati tempat 3 karakter & 3 pita warna muncul melesat ke atas
    const heartTipX = 0.0;
    const heartTipY = -4.65;

    // Lebar pita ramping agar masuk rapi tepat di belakang gaun tanpa sudut menyembul
    const bubblesStreak = createUnitStreak(0.56, 0x35acec, 0x8ce0ff, -1.25);
    const blossomStreak = createUnitStreak(0.60, 0xff82b2, 0xffd1e3, -1.10);
    const buttercupStreak = createUnitStreak(0.56, 0x62b944, 0xa2e27d, -1.25);
    scene.add(bubblesStreak.group, blossomStreak.group, buttercupStreak.group);

    // 3 Karakter sedikit lebih besar & tetap utuh rapi di tengah hati
    const bubbles = buildBubblesHero();
    const blossom = buildBlossomHero();
    const buttercup = buildButtercupHero();

    const targets = [
      {
        obj: bubbles,
        start: new THREE.Vector3(heartTipX - 0.14, heartTipY - 0.35, -1.4),
        ctrl: new THREE.Vector3(-1.50, -1.85, -0.55),
        rest: new THREE.Vector3(-2.42, 0.05, -0.15),
        baseScale: 0.87,
        phase: 0.6,
        delay: 0.05,
        streak: bubblesStreak,
        tipOffsetX: -0.14,
        bodyOffsetX: 0.54,
        bodyOffsetY: -1.08,
        bankDir: 1,
      },
      {
        obj: blossom,
        start: new THREE.Vector3(heartTipX, heartTipY - 0.40, -1.1),
        ctrl: new THREE.Vector3(0.0, -1.75, -0.05),
        rest: new THREE.Vector3(0.0, 0.22, 0.45),
        baseScale: 0.96,
        phase: 0.0,
        delay: 0.0,
        streak: blossomStreak,
        tipOffsetX: 0.0,
        bodyOffsetX: 0.0,
        bodyOffsetY: -1.20,
        bankDir: 0,
      },
      {
        obj: buttercup,
        start: new THREE.Vector3(heartTipX + 0.14, heartTipY - 0.35, -1.4),
        ctrl: new THREE.Vector3(1.50, -1.85, -0.55),
        rest: new THREE.Vector3(2.42, 0.05, -0.15),
        baseScale: 0.87,
        phase: 1.3,
        delay: 0.05,
        streak: buttercupStreak,
        tipOffsetX: 0.14,
        bodyOffsetX: -0.54,
        bodyOffsetY: -1.08,
        bankDir: -1,
      },
    ];

    for (const t of targets) {
      t.obj.root.position.copy(t.start);
      t.obj.root.scale.setScalar(0.10);
      scene.add(t.obj.root);
    }

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    const DURATION = 2.85;
    const ENTER_DUR = 1.28;
    const EXIT_START = 2.35;
    const startTime = performance.now();

    function animate(now) {
      const elapsed = (now - startTime) / 1000;

      // 1. Hati konsentris naik & mekar sangat halus dari bawah ke tengah
      const bgPop = Math.min(1, elapsed / 0.85);
      const bgEase = easeOutQuart(bgPop);
      const bgScaleEase = 0.84 + 0.16 * bgEase;
      const bgRiseOffset = (1 - bgEase) * -0.95;
      hearts.forEach((h, idx) => {
        const pulse = 1 + Math.sin(elapsed * 3.4 - idx * 0.55) * 0.022;
        const s = bgScaleEase * pulse;
        h.mesh.scale.set(s * h.stretchX, s, 1);
        h.mesh.position.y = h.baseY + bgRiseOffset;
      });

      // 2. Bintang putih berkelip halus
      for (const st of stars) {
        const tw = 0.65 + 0.38 * Math.sin(elapsed * st.sp.speed + st.sp.phase);
        st.mesh.scale.setScalar(Math.max(0.25, tw));
        st.mesh.material.opacity = 0.55 + 0.45 * Math.sin(elapsed * st.sp.speed + st.sp.phase);
      }

      // 3. Animasi terbang muncul dari bawah ke tengah super smooth & mengalir
      for (const item of targets) {
        const { obj, start, ctrl, rest, baseScale, phase, delay, streak, tipOffsetX, bodyOffsetX, bodyOffsetY, bankDir } = item;

        const localT = Math.max(0, elapsed - delay);
        const enterP = Math.min(1, localT / ENTER_DUR);
        // Perpaduan kurva halus (sinusoidal + quintic) agar meluncur naik tanpa sentakan
        const u = 0.5 * easeOutQuint(enterP) + 0.5 * Math.sin((enterP * Math.PI) / 2);

        // Kurva Bezier kuadratik mulus dari bawah ke posisi tengah
        const inv = 1 - u;
        let curX = inv * inv * start.x + 2 * inv * u * ctrl.x + u * u * rest.x;
        let curY = inv * inv * start.y + 2 * inv * u * ctrl.y + u * u * rest.y;
        let curZ = inv * inv * start.z + 2 * inv * u * ctrl.z + u * u * rest.z;
        let curScale = THREE.MathUtils.lerp(0.10, baseScale, easeOutQuart(enterP));

        // Gerakan melayang lembut masuk secara bertahap (tanpa patahan)
        const hoverBlend = smoothstep(0.55, 1.30, localT) * (1 - smoothstep(EXIT_START, DURATION, elapsed));
        const bobY = Math.sin(elapsed * 3.8 + phase) * 0.085 * hoverBlend;
        const bobX = Math.cos(elapsed * 2.4 + phase) * 0.03 * hoverBlend;
        const flyRoll = (1 - u) * 0.12 * bankDir + Math.sin(elapsed * 2.8 + phase) * 0.03 * hoverBlend;

        curX += bobX;
        curY += bobY;

        // Fase naik lembut keluar di akhir transisi
        const exitBlend = smoothstep(EXIT_START, DURATION, elapsed);
        if (exitBlend > 0) {
          const e = exitBlend * exitBlend;
          curX += rest.x * 0.14 * e;
          curY += 0.95 * e;
          curZ += 0.24 * e;
          curScale *= 1 - 0.05 * e;
        }

        obj.root.position.set(curX, curY, curZ);
        obj.root.scale.setScalar(Math.max(0.05, curScale));
        obj.root.rotation.z = flyRoll;

        // Pita warna menyatu mulus ke belakang sepatu/bawah gaun
        const ratio = curScale / baseScale;
        const thick = ratio * (1 + Math.sin(elapsed * 7.5 + phase) * 0.025);
        updateStreakFromTip(
          streak,
          heartTipX + tipOffsetX,
          heartTipY,
          curX + bodyOffsetX * ratio,
          curY + bodyOffsetY * ratio,
          Math.max(0.10, thick)
        );
      }

      renderer.render(scene, camera);

      if (elapsed < DURATION) {
        requestAnimationFrame(animate);
      } else {
        window.removeEventListener('resize', onResize);
        if (targetUrl) {
          window.location.href = targetUrl;
        } else {
          overlay.classList.remove('active');
          running = false;
        }
      }
    }

    requestAnimationFrame(animate);
  }

  return { play };
}
