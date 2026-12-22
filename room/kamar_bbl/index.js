import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import anime from 'https://cdn.jsdelivr.net/npm/animejs@3.2.2/lib/anime.es.js';
import { ROOM, buatRuangan } from './ruangan.js';
import { setupDrag } from './drag.js';
import { setupKatalog } from './katalog.js';
import { loadSemuaFurnitur } from './furnitur.js';
import { createBubbles } from '../../characters/bubbles.js';
import { setupProfessorGuide } from '../../characters/professorGuide.js';

const canvas = document.getElementById('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = null;

const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.08;

const camera = new THREE.PerspectiveCamera(28, window.innerWidth / window.innerHeight, 0.1, 400);
camera.position.set(44, 30, 44);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(7.8, 4.5, 9.5);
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
        text: `Kamar Bubbles mulai terlihat nyaman! Tinggal ${total - placed} furnitur lagi.`,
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

loadSemuaFurnitur({ gltfLoader, room: ROOM, katalog });

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animasi perayaan fullscreen: Bubbles muncul dari bawah sambil berputar + bintang berkilau
const finishModal = document.getElementById('finish-modal');
const finishUi = document.getElementById('finish-ui');
const finishDesc = document.getElementById('finish-desc');
const finishBtn = document.getElementById('finish-room-btn');
const finishContinueBtn = document.getElementById('finish-continue-btn');
const finishCanvas = document.getElementById('bubbles-finish-canvas');

let finishRenderer = null;
let finishScene = null;
let finishCamera = null;
let finishBubbles = null;
let finishBubblesRaw = null;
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
  const fFill = new THREE.DirectionalLight(0xd9eeff, 0.7);
  fFill.position.set(-3, 2, -2);
  finishScene.add(fFill);

  finishBubblesRaw = createBubbles();
  finishBubblesRaw.userData.setHappy?.(true);
  const fRawBox = new THREE.Box3().setFromObject(finishBubblesRaw);
  const fRawSize = fRawBox.getSize(new THREE.Vector3());
  finishBubblesRaw.scale.setScalar(2.65 / (fRawSize.y || 1));
  finishBubblesRaw.updateMatrixWorld(true);
  const fBox = new THREE.Box3().setFromObject(finishBubblesRaw);
  const fCenter = fBox.getCenter(new THREE.Vector3());
  finishBubblesRaw.position.sub(fCenter);
  finishBubblesRaw.rotation.z = 0.05;

  finishBubbles = new THREE.Group();
  finishBubbles.add(finishBubblesRaw);
  finishScene.add(finishBubbles);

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
      finishDesc.textContent = `Semua ${total} furnitur berhasil ditata rapi! Bubbles suka banget sama hasil dekorasimu!`;
    } else if (placed > 0) {
      finishDesc.textContent = `Kamu sudah menata ${placed} dari ${total} furnitur di kamar Bubbles. Bubbles suka banget sama hasil dekorasimu!`;
    } else {
      finishDesc.textContent = 'Bubbles sudah tidak sabar melihat kamarnya didekorasi olehmu!';
    }
  }

  finishUi?.classList.remove('muncul');
  finishModal.classList.remove('hidden');
  controls.enabled = false;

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

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();
  controls.update();
  dragApi.updateActionBarPosition();
  renderer.render(scene, camera);
  professorGuide?.update(elapsed);

  if (finishRenderer && finishBubbles && finishModal && !finishModal.classList.contains('hidden')) {
    if (finishAnim.revealed) {
      const stomp = elapsed * 18;
      const bounce = Math.abs(Math.sin(stomp));
      finishBubbles.position.y = finishAnim.y + bounce * 0.12 - 0.05;
      finishBubbles.rotation.y = finishAnim.rotY + Math.sin(elapsed * 3.0) * 0.12;
      finishBubbles.rotation.z = Math.sin(stomp) * 0.075;
      finishBubbles.scale.set(
        finishAnim.scale * (1.03 - bounce * 0.05),
        finishAnim.scale * (0.96 + bounce * 0.08),
        finishAnim.scale * (1.03 - bounce * 0.05)
      );
      finishBubblesRaw?.userData.updateHappy?.(elapsed, true);
    } else {
      finishBubbles.position.y = finishAnim.y;
      finishBubbles.rotation.y = finishAnim.rotY;
      finishBubbles.rotation.z = 0;
      finishBubbles.scale.setScalar(finishAnim.scale);
      finishBubblesRaw?.userData.updateHappy?.(elapsed, false);
    }

    finishSparkles.forEach(({ mesh, mat, phase }) => {
      const tw = 0.5 + 0.5 * Math.sin(elapsed * 4.5 + phase);
      mesh.scale.setScalar(finishAnim.revealed ? 0.45 + tw * 0.85 : 0.001);
      mat.opacity = finishAnim.revealed ? 0.35 + tw * 0.65 : 0;
    });
    finishRenderer.render(finishScene, finishCamera);
  }
}
animate();
