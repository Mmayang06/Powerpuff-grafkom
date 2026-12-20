import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ROOM, buatRuangan } from './ruangan.js';
import { setupDrag } from './drag.js';
import { setupKatalog } from './katalog.js';
import { loadSemuaFurnitur } from './furnitur.js';

// Setup scene & kamera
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

const camera = new THREE.PerspectiveCamera(22, window.innerWidth / window.innerHeight, 0.1, 300);
camera.position.set(25.5, 20.5, 25.5);

function updateCameraViewOffset() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.clearViewOffset();
  camera.updateProjectionMatrix();
}
updateCameraViewOffset();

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

// Bangun kamar, drag, katalog, dan isi furnitur
const gltfLoader = new GLTFLoader();
buatRuangan(scene, gltfLoader);

let dragApi;
const katalog = setupKatalog({
  scene,
  camera,
  canvas,
  room: ROOM,
  getDragApi: () => dragApi,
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

// Responsif saat layar berubah ukuran
window.addEventListener('resize', () => {
  updateCameraViewOffset();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Loop render
const clock = new THREE.Clock();
function animateLoop() {
  requestAnimationFrame(animateLoop);
  const delta = clock.getDelta();
  furnitur.updateAnimasi(delta);
  controls.update();
  renderer.render(scene, camera);
}
animateLoop();
