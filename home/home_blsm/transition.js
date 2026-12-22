import * as THREE from 'three';
import { createBubbles } from '../../characters/bubbles.js';
import { createBlossom } from '../../characters/blossom.js';
import { createButtercup } from '../../characters/buttercup.js';

// bentuk hati background transisi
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

const TRANSITION_THEMES = {
  blossom: {
    clearColor: 0xf76695,
    hemiGround: 0xffedf4,
    hearts: [0xe84c82, 0xf67ba4, 0xfba6c4, 0xffd5e5],
  },
  bubbles: {
    clearColor: 0x4ca9e8,
    hemiGround: 0xe8f6ff,
    hearts: [0x3393d6, 0x62b7f0, 0x95d2f7, 0xcfebfc],
  },
  buttercup: {
    clearColor: 0x42ad66,
    hemiGround: 0xe9faee,
    hearts: [0x2e9e56, 0x52bd74, 0x87db9c, 0xc9f4d3],
  },
};

function buildHeartBackground(themeColors = TRANSITION_THEMES.blossom.hearts) {
  const group = new THREE.Group();
  // 4 lapis hati bertumpuk buat background
  const layers = [
    { scale: 6.75, stretchX: 1.48, color: themeColors[0], z: -4.60, phase: 0.0 },
    { scale: 5.55, stretchX: 1.45, color: themeColors[1], z: -4.45, phase: 0.6 },
    { scale: 4.42, stretchX: 1.42, color: themeColors[2], z: -4.30, phase: 1.2 },
    { scale: 3.38, stretchX: 1.38, color: themeColors[3], z: -4.15, phase: 1.8 },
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

// bintang kilau 4 sudut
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

// ekor pita warna di belakang karakter
function createUnitStreak(widthTop, mainColor, lightColor, zPos) {
  const group = new THREE.Group();
  const hwTop = widthTop * 0.5;
  const hwBot = widthTop * 0.19;

  // bentuk trapesium, atasnya datar biar ketutup kepala
  const s = new THREE.Shape();
  s.moveTo(0.0, -hwBot);
  s.lineTo(1.0, -hwTop);
  s.lineTo(1.0, hwTop);
  s.lineTo(0.0, hwBot);
  s.closePath();

  const mainMesh = new THREE.Mesh(
    new THREE.ShapeGeometry(s, 20),
    new THREE.MeshBasicMaterial({
      color: mainColor,
      transparent: true,
      opacity: 0.94,
      side: THREE.DoubleSide,
    })
  );
  group.add(mainMesh);

  // garis kilau tengah pita
  const innerS = new THREE.Shape();
  const ihwTop = hwTop * 0.14;
  const ihwBot = hwBot * 0.22;
  innerS.moveTo(0.10, -ihwBot);
  innerS.lineTo(0.76, -ihwTop);
  innerS.lineTo(0.76, ihwTop);
  innerS.lineTo(0.10, ihwBot);
  innerS.closePath();

  const innerMesh = new THREE.Mesh(
    new THREE.ShapeGeometry(innerS, 8),
    new THREE.MeshBasicMaterial({
      color: lightColor,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
    })
  );
  innerMesh.position.z = 0.015;
  group.add(innerMesh);

  // garis kilau kecil sama bintang di dalam ekor
  const streakLine = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, hwTop * 0.08),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  );
  streakLine.position.set(0.45, hwTop * 0.26, 0.02);
  group.add(streakLine);

  const sparklePositions = [
    [0.24, -hwTop * 0.18, 0.09],
    [0.42, hwTop * 0.14, 0.11],
    [0.58, -hwTop * 0.22, 0.08],
    [0.70, hwTop * 0.20, 0.10],
  ];
  const streakStars = sparklePositions.map(([sx, sy, sr], idx) => {
    const st = createFourPointStarMesh(sr, sr * 0.28, 0xffffff);
    st.position.set(sx, sy, 0.025);
    st.material.opacity = 0.85;
    group.add(st);
    return { mesh: st, phase: idx * 1.4 };
  });

  group.position.z = zPos;
  return { group, mainMesh, innerMesh, streakStars };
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
  streak.lastDist = dist;
  streak.lastThick = thicknessScale;
}

// mata besar gaya PPG buat transisi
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

  // ukuran lapisan mata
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

  // kelopak miring buat mode tegas
  const geoKelopak = new THREE.SphereGeometry(1.014, 48, 24, Math.PI, Math.PI, 0, 0.43);
  geoKelopak.rotateX(Math.PI / 2);
  geoKelopak.rotateX(-0.08);

  const geoGarisKelopak = new THREE.TorusGeometry(1.016, 0.014, 10, 32, 0.80);
  geoGarisKelopak.rotateZ(Math.PI / 2 - 0.40);
  geoGarisKelopak.rotateX(Math.PI / 2);
  geoGarisKelopak.rotateX(-0.08);

  function buatSatuMata(sisi) {
    const mata = new THREE.Group();
    mata.rotation.set(0.05, sisi * 0.50, 0, 'YXZ');

    const outline = new THREE.Mesh(geoOutline, matHitam);
    const sclera = new THREE.Mesh(geoSclera, matPutih);

    // posisi iris ke sisi dalam
    const [ix, iy] = clampOffset2D(-sisi * 0.094 + gazeX * 0.20, gazeY * 0.45, 0.096);
    const iris = new THREE.Mesh(geoIris, matIris);
    iris.rotation.set(iy, ix, 0);

    // posisi pupil di dalam iris
    const [px, py] = clampOffset2D(-sisi * 0.172 + gazeX * 0.25, gazeY * 0.65, 0.175);
    const pupil = new THREE.Mesh(geoPupil, matHitam);
    pupil.rotation.set(py, px, 0);

    // titik kilau putih mata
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

// atur pose terbang 3 karakter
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

  // samain pusat kepala biar rotasi rapi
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

  // atur warna pink baju Blossom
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

  // rentangin tangan kiri kanan
  const [armL, armR] = blossom.userData.arms || [];
  if (armL) {
    armL.position.set(-0.36, -0.34, 0.08);
    armL.rotation.set(0.15, 0, -1.18);
  }
  if (armR) {
    armR.position.set(0.36, -0.34, 0.08);
    armR.rotation.set(0.15, 0, 1.18);
  }

  // atur posisi kaki terbang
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
    // ganti mata Blossom biar lebih besar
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
    // atur mulut senyum Blossom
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

  // ganti mata Bubbles biar lebih besar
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

  // atur mulut senyum Bubbles
  const mulutBbl = bubbles.children[8];
  if (mulutBbl) {
    mulutBbl.scale.set(1.25, 1.32, 1.1);
    mulutBbl.position.set(0, 0.34, 1.045);
  }

  // masukin semua bagian kepala Bubbles ke headHolder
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

  // atur pose tangan Bubbles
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

  // atur posisi kaki Bubbles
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
      bodyTiltZ: 0.28,
      bodyTiltX: 0.16,
      headTiltZ: 0.16,
      headTurnY: 0.08,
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

  // atur pose tangan Buttercup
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

  // atur posisi kaki Bubbles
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

  // naikin dikit karena titik pusat kepala Buttercup beda
  return {
    ...makeHeroicFlyer(buttercup, {
      headChildren: [kepala],
      yOffset: 0.30,
      bodyTiltZ: -0.28,
      bodyTiltX: 0.16,
      headTiltZ: -0.16,
      headTurnY: -0.08,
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

// controller animasi transisi terbang
export function createFlyingTransition() {
  const overlay = document.getElementById('ppg-transition');
  const canvas = document.getElementById('ppg-transition-canvas');
  let running = false;

  function play(targetUrl, themeKey = 'blossom') {
    if (running || !overlay || !canvas) {
      if (targetUrl) window.location.href = targetUrl;
      return;
    }
    running = true;
    overlay.classList.add('active');

    const theme = TRANSITION_THEMES[themeKey] || TRANSITION_THEMES.blossom;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(theme.clearColor, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.15, 11.4);
    camera.lookAt(0, 0.05, 0);

    // lampu scene transisi
    scene.add(new THREE.AmbientLight(0xffffff, 1.05));
    const hemi = new THREE.HemisphereLight(0xffffff, theme.hemiGround, 0.78);
    hemi.position.set(0, 8, 6);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xfffdf9, 0.58);
    dir.position.set(2.5, 5.5, 9.5);
    scene.add(dir);

    // background hati sama bintang kilau
    const { group: heartBg, hearts } = buildHeartBackground(theme.hearts);
    scene.add(heartBg);

    const { group: sparkleGroup, stars } = buildSparkles();
    scene.add(sparkleGroup);

    // titik awal ekor di bawah layar
    const heartTipX = 0.0;
    const heartTipY = -5.85;

    // 3 ekor pita warna karakter
    const bubblesStreak = createUnitStreak(1.06, 0x5ccbff, 0xbbeeff, -1.25);
    const blossomStreak = createUnitStreak(1.18, 0xff8ab8, 0xffd6e7, -1.10);
    const buttercupStreak = createUnitStreak(1.06, 0x7be067, 0xc7f7b7, -1.25);
    scene.add(bubblesStreak.group, blossomStreak.group, buttercupStreak.group);

    // 3 karakter terbang di tengah hati
    const bubbles = buildBubblesHero();
    const blossom = buildBlossomHero();
    const buttercup = buildButtercupHero();

    const targets = [
      {
        obj: bubbles,
        start: new THREE.Vector3(heartTipX - 0.55, heartTipY - 0.25, -1.4),
        ctrl: new THREE.Vector3(-1.55, -1.85, -0.55),
        rest: new THREE.Vector3(-2.42, 0.05, -0.15),
        baseScale: 0.87,
        phase: 0.6,
        delay: 0.05,
        streak: bubblesStreak,
        tipOffsetX: -0.78,
        bodyOffsetX: -0.06,
        bodyOffsetY: 0.34,
        bankDir: 1,
      },
      {
        obj: blossom,
        start: new THREE.Vector3(heartTipX, heartTipY - 0.30, -1.1),
        ctrl: new THREE.Vector3(0.0, -1.75, -0.05),
        rest: new THREE.Vector3(0.0, 0.22, 0.45),
        baseScale: 0.96,
        phase: 0.0,
        delay: 0.0,
        streak: blossomStreak,
        tipOffsetX: 0.0,
        bodyOffsetX: 0.0,
        bodyOffsetY: 0.32,
        bankDir: 0,
      },
      {
        obj: buttercup,
        start: new THREE.Vector3(heartTipX + 0.55, heartTipY - 0.25, -1.4),
        ctrl: new THREE.Vector3(1.55, -1.85, -0.55),
        rest: new THREE.Vector3(2.42, 0.05, -0.15),
        baseScale: 0.87,
        phase: 1.3,
        delay: 0.05,
        streak: buttercupStreak,
        tipOffsetX: 0.78,
        bodyOffsetX: 0.06,
        bodyOffsetY: 0.34,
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

      // animasi hati background mekar dari bawah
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

      // kelip bintang background
      for (const st of stars) {
        const tw = 0.65 + 0.38 * Math.sin(elapsed * st.sp.speed + st.sp.phase);
        st.mesh.scale.setScalar(Math.max(0.25, tw));
        st.mesh.material.opacity = 0.55 + 0.45 * Math.sin(elapsed * st.sp.speed + st.sp.phase);
      }

      // animasi 3 karakter terbang naik ke tengah
      for (const item of targets) {
        const { obj, start, ctrl, rest, baseScale, phase, delay, streak, tipOffsetX, bodyOffsetX, bodyOffsetY, bankDir } = item;

        const localT = Math.max(0, elapsed - delay);
        const enterP = Math.min(1, localT / ENTER_DUR);
        // kurva gerak masuk biar mulus
        const u = 0.5 * easeOutQuint(enterP) + 0.5 * Math.sin((enterP * Math.PI) / 2);

        // posisi sepanjang jalur melengkung
        const inv = 1 - u;
        let curX = inv * inv * start.x + 2 * inv * u * ctrl.x + u * u * rest.x;
        let curY = inv * inv * start.y + 2 * inv * u * ctrl.y + u * u * rest.y;
        let curZ = inv * inv * start.z + 2 * inv * u * ctrl.z + u * u * rest.z;
        let curScale = THREE.MathUtils.lerp(0.10, baseScale, easeOutQuart(enterP));

        // goyang melayang pelan pas di tengah
        const hoverBlend = smoothstep(0.55, 1.30, localT) * (1 - smoothstep(EXIT_START, DURATION, elapsed));
        const bobY = Math.sin(elapsed * 3.8 + phase) * 0.085 * hoverBlend;
        const bobX = Math.cos(elapsed * 2.4 + phase) * 0.03 * hoverBlend;
        const flyRoll = (1 - u) * 0.12 * bankDir + Math.sin(elapsed * 2.8 + phase) * 0.03 * hoverBlend;

        curX += bobX;
        curY += bobY;

        // gerak naik keluar pas mau pindah halaman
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

        // update posisi ekor sama kelip bintangnya
        const ratio = curScale / baseScale;
        const thick = ratio * (1 + Math.sin(elapsed * 7.5 + phase) * 0.02);
        updateStreakFromTip(
          streak,
          heartTipX + tipOffsetX,
          heartTipY,
          curX + bodyOffsetX * ratio,
          curY + bodyOffsetY * ratio,
          Math.max(0.10, thick)
        );
        if (streak.streakStars) {
          const invX = 1 / Math.max(0.5, streak.lastDist || 1);
          const invY = 1 / Math.max(0.2, streak.lastThick || 1);
          streak.streakStars.forEach((st) => {
            const tw = 0.55 + 0.45 * Math.sin(elapsed * 7.0 + st.phase + phase);
            st.mesh.scale.set(tw * invX, tw * invY, 1);
          });
        }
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
