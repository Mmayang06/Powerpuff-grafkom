import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ROOM, buatRuangan } from './ruangan.js';
import { setupDrag } from './drag.js';
import { setupKatalog } from './katalog.js';
import { loadSemuaFurnitur } from './furnitur.js';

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

loadSemuaFurnitur({ gltfLoader, room: ROOM, katalog });

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  dragApi.updateActionBarPosition();
  renderer.render(scene, camera);
}
animate();