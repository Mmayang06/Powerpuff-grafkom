import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ROOM, buatRuangan } from './ruangan.js';
import { setupDrag } from './drag.js';
import { setupKatalog } from './katalog.js';
import { loadSemuaFurnitur } from './furnitur.js';
import { createButtercup } from '../../characters/buttercup.js';
import { setupProfessorGuide } from '../../characters/professorGuide.js';
import anime from 'https://cdn.jsdelivr.net/npm/animejs@3.2.2/lib/anime.es.js';

const canvas = document.getElementById('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// scene kosong dengan background transparan biar ikut warna CSS
const scene = new THREE.Scene();
scene.background = null;

// pantulan cahaya
const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.08;
const camera = new THREE.PerspectiveCamera(22, window.innerWidth / window.innerHeight, 0.1, 300);
camera.position.set(25.5, 20.5, 25.5);

// kamar di tengah
function updateCameraViewOffset() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.clearViewOffset();
  camera.updateProjectionMatrix();
}
updateCameraViewOffset();

// kontrol kamera buat putar, geser, sama zoom kamar
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableRotate = true;
controls.enablePan = true;
controls.enableZoom = true;
controls.screenSpacePanning = true;
controls.rotateSpeed = 0.8;
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(4, 1.6, 4);
controls.update();

canvas.addEventListener('contextmenu', (e) => e.preventDefault());
const gltfLoader = new GLTFLoader();
buatRuangan(scene, gltfLoader);

let dragApi;
let openFinishModal = () => {};
let professorGuide = null;
const katalog = setupKatalog({
  scene,
  camera,
  canvas,
  room: ROOM,
  getDragApi: () => dragApi,
  onProgress: ({ placed, total }) => {
    if (!professorGuide || total <= 0) return;
    if (placed === 1) {
      professorGuide.setTip({
        badge: 'Bagus!',
        text: 'Kerja bagus! Klik furnitur kapan saja untuk memutar (Q/E) atau atur tinggi (R/F).',
        pose: 'idle',
      });
    } else if (placed === Math.ceil(total / 2)) {
      professorGuide.setTip({
        badge: 'Setengah Jalan',
        text: `Kamar Buttercup mulai terlihat keren! Tinggal ${total - placed} furnitur lagi.`,
        pose: 'point',
      });
    }
  },
  onAllPlaced: () => openFinishModal(),
});

professorGuide = setupProfessorGuide({
  position: 'bottom-right',
  startOpen: true,
  steps: [
    {
      badge: 'Professor Utonium',
      text: 'Drag furnitur dari katalog kiri ke bayangan panduan di kamar. Item bertanda titik punya 3 variasi kamar!',
      pose: 'point',
    },
    {
      badge: 'Kontrol Furnitur',
      text: 'Klik barang yang sudah ditaruh untuk geser, putar (Q / E), naik-turun (R / F), atau hapus (Del).',
      pose: 'idle',
    },
  ],
});

dragApi = setupDrag({
  canvas,
  camera,
  scene,
  controls,
  room: ROOM,
  getPendingPlacement: katalog.getPendingPlacement,
  onPlacePending: katalog.placePendingAtPointer,
  onCancelPending: katalog.cancelPendingPlacement,
  onDeleteModel: katalog.deletePlacedModel,
});

const furnitur = loadSemuaFurnitur({ gltfLoader, room: ROOM, katalog });

// update ukuran tampilan kalau jendela browser digeser/resize
window.addEventListener('resize', () => {
  updateCameraViewOffset();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// animasi perayaan fullscreen + Buttercup muncul dari bawah lalu muter nunjukin muka mata bintang
const finishModal = document.getElementById('finish-modal');
const finishUi = document.getElementById('finish-ui');
const finishDesc = document.getElementById('finish-desc');
const finishBtn = document.getElementById('finish-room-btn');
const finishContinueBtn = document.getElementById('finish-continue-btn');
const finishCanvas = document.getElementById('buttercup-finish-canvas');

let finishRenderer = null;
let finishScene = null;
let finishCamera = null;
let finishButtercup = null;
let finishButtercupRaw = null;
const finishSparkles = [];
const finishAnim = { y: -3.6, rotY: Math.PI, scale: 0.72, revealed: false };

if (finishCanvas) {
  finishRenderer = new THREE.WebGLRenderer({ canvas: finishCanvas, antialias: true, alpha: true });
  finishRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  finishRenderer.setSize(440, 360, false);
  finishRenderer.outputColorSpace = THREE.SRGBColorSpace;

  finishScene = new THREE.Scene();
  finishCamera = new THREE.PerspectiveCamera(34, 440 / 360, 0.1, 50);
  finishCamera.position.set(0, 1.55, 4.55);
  finishCamera.lookAt(0, 0.0, 0);

  finishScene.add(new THREE.AmbientLight(0xffffff, 1.0));
  const fKey = new THREE.DirectionalLight(0xfff7e6, 1.4);
  fKey.position.set(3, 6, 4);
  finishScene.add(fKey);
  const fFill = new THREE.DirectionalLight(0xdff7e6, 0.7);
  fFill.position.set(-3, 2, -2);
  finishScene.add(fFill);

  finishButtercupRaw = createButtercup();
  finishButtercupRaw.userData.setStarry?.(true);
  const fRawBox = new THREE.Box3().setFromObject(finishButtercupRaw);
  const fRawSize = fRawBox.getSize(new THREE.Vector3());
  finishButtercupRaw.scale.setScalar(2.65 / (fRawSize.y || 1));
  finishButtercupRaw.updateMatrixWorld(true);
  const fBox = new THREE.Box3().setFromObject(finishButtercupRaw);
  const fCenter = fBox.getCenter(new THREE.Vector3());
  finishButtercupRaw.position.sub(fCenter);
  finishButtercupRaw.rotation.z = 0.06;

  finishButtercup = new THREE.Group();
  finishButtercup.add(finishButtercupRaw);
  finishScene.add(finishButtercup);

  // bintang kilau kecil melayang di sekitar Buttercup
  const spShape = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? 0.11 : 0.032;
    const a = (i * Math.PI) / 4;
    if (i === 0) spShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else spShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  spShape.closePath();
  const spGeo = new THREE.ShapeGeometry(spShape);
  [
    [-1.45, 0.90, 0.2], [-1.75, 0.15, -0.1], [-1.35, -0.65, 0.3],
    [1.48, 0.88, 0.15], [1.72, 0.05, -0.1], [1.38, -0.68, 0.25],
    [-0.95, 1.12, -0.2], [0.95, 1.10, -0.15], [-0.42, 1.18, 0.1],
    [0.46, 1.16, 0.15],
  ].forEach(([sx, sy, sz], idx) => {
    const spMat = new THREE.MeshBasicMaterial({
      color: idx % 3 === 0 ? 0xffe97d : 0xffffff,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const sp = new THREE.Mesh(spGeo, spMat);
    sp.position.set(sx, sy, sz);
    sp.lookAt(finishCamera.position);
    finishScene.add(sp);
    finishSparkles.push({ mesh: sp, mat: spMat, phase: idx * 0.9 });
  });
}

openFinishModal = () => {
  if (!finishModal) return;
  const { placed, total } = katalog.getProgress();
  if (finishDesc) {
    if (total > 0 && placed === total) {
      finishDesc.textContent = `Semua ${total} furnitur berhasil ditata rapi! Buttercup suka banget sama hasil dekorasimu!`;
    } else if (placed > 0) {
      finishDesc.textContent = `Kamu sudah menata ${placed} dari ${total} furnitur di kamar Buttercup. Buttercup suka banget sama hasil dekorasimu!`;
    } else {
      finishDesc.textContent = 'Buttercup sudah tidak sabar melihat kamarnya didekorasi olehmu!';
    }
  }

  finishUi?.classList.remove('muncul');
  finishModal.classList.remove('hidden');
  controls.enabled = false;

  // reset ke bawah & membelakangi kamera, lalu meluncur naik sambil muter 180 derajat
  anime.remove(finishAnim);
  finishAnim.y = -3.6;
  finishAnim.rotY = Math.PI;
  finishAnim.scale = 0.72;
  finishAnim.revealed = false;

  anime({
    targets: finishAnim,
    y: 0,
    rotY: 0,
    scale: 1,
    duration: 1050,
    easing: 'easeOutBack',
    complete: () => {
      finishAnim.revealed = true;
      finishUi?.classList.add('muncul');
    },
  });
};

function closeFinishModal() {
  if (!finishModal) return;
  anime.remove(finishAnim);
  finishUi?.classList.remove('muncul');
  finishModal.classList.add('hidden');
  controls.enabled = true;
}

finishBtn?.addEventListener('click', openFinishModal);
finishContinueBtn?.addEventListener('click', closeFinishModal);
finishModal?.addEventListener('click', (e) => {
  if (e.target === finishModal) closeFinishModal();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && finishModal && !finishModal.classList.contains('hidden')) {
    closeFinishModal();
  }
});

// jalankan animasi dan render kamar terus menerus
const clock = new THREE.Clock();
function animateLoop() {
  requestAnimationFrame(animateLoop);
  const delta = clock.getDelta();
  const elapsed = clock.elapsedTime;
  furnitur.updateAnimasi(delta);
  controls.update();
  dragApi.updateActionBarPosition();
  renderer.render(scene, camera);
  professorGuide?.update(elapsed);

  // animasi Buttercup naik + muter lalu hentak kaki cepat kegirangan
  if (finishRenderer && finishButtercup && finishModal && !finishModal.classList.contains('hidden')) {
    if (finishAnim.revealed) {
      const stomp = elapsed * 18;
      const bounce = Math.abs(Math.sin(stomp));
      finishButtercup.position.y = finishAnim.y + bounce * 0.12 - 0.05;
      finishButtercup.rotation.y = finishAnim.rotY + Math.sin(elapsed * 3.0) * 0.12;
      finishButtercup.rotation.z = Math.sin(stomp) * 0.075;
      finishButtercup.scale.set(
        finishAnim.scale * (1.03 - bounce * 0.05),
        finishAnim.scale * (0.96 + bounce * 0.08),
        finishAnim.scale * (1.03 - bounce * 0.05)
      );
      finishButtercupRaw?.userData.updateStarry?.(elapsed, true);
    } else {
      finishButtercup.position.y = finishAnim.y;
      finishButtercup.rotation.y = finishAnim.rotY;
      finishButtercup.rotation.z = 0;
      finishButtercup.scale.setScalar(finishAnim.scale);
      finishButtercupRaw?.userData.updateStarry?.(elapsed, false);
    }

    finishSparkles.forEach(({ mesh, mat, phase }) => {
      const tw = 0.5 + 0.5 * Math.sin(elapsed * 4.5 + phase);
      mesh.scale.setScalar(finishAnim.revealed ? 0.45 + tw * 0.85 : 0.001);
      mat.opacity = finishAnim.revealed ? 0.35 + tw * 0.65 : 0;
    });
    finishRenderer.render(finishScene, finishCamera);
  }
}
animateLoop();
