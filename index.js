import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createBlossomIsland } from './home/home_blsm/index.js';
import { createBubblesIsland } from './home/home_bbl/index.js';
import { createButtercupIsland } from './home/buttercup/index.js';
import { buatSuasanaLangit } from './suasana.js';
import { buatPulauTengah } from './tamanTengah.js';
import { buatSemuaJembatan } from './jembatan.js';
import { initStoryModal } from './story.js';
import { setupProfessorGuide } from './characters/professorGuide.js';

// setup renderer transparan biar background CSS kelihatan
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor(0x000000, 0);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = null;
scene.fog = new THREE.Fog(0xdaf3ff, 36, 92);

// kamera 3/4 biar semua pulau kelihatan
const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 260);
const baseCamPos = new THREE.Vector3(1.0, 16.6, 30.6);
function sesuaikanJarakKamera() {
  const aspect = window.innerWidth / window.innerHeight;
  const zoomOut = aspect < 1.5 ? Math.min(1.45, 1.5 / Math.max(aspect, 0.7)) : 1;
  camera.position.copy(baseCamPos).multiplyScalar(zoomOut);
}
sesuaikanJarakKamera();

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.enableZoom = false;
controls.enablePan = false;
controls.autoRotate = false;
controls.autoRotateSpeed = 0.75;
controls.maxPolarAngle = Math.PI * 0.48;
controls.target.set(0, -0.35, 0.2);
controls.update();

// lampu scene
scene.add(new THREE.AmbientLight(0xffffff, 0.62));
scene.add(new THREE.HemisphereLight(0xf6fbff, 0x86be7c, 0.45));

const sun = new THREE.DirectionalLight(0xfff5e4, 1.48);
sun.position.set(16, 28, 18);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -28;
sun.shadow.camera.right = 28;
sun.shadow.camera.top = 28;
sun.shadow.camera.bottom = -28;
sun.shadow.bias = -0.0003;
sun.shadow.normalBias = 0.03;
sun.shadow.radius = 3;
scene.add(sun);

const fillLight = new THREE.DirectionalLight(0xd9f0ff, 0.24);
fillLight.position.set(-15, 11, -14);
scene.add(fillLight);

const gltfLoader = new GLTFLoader();

// grup semua pulau & jembatan biar geraknya bareng
const mapWorld = new THREE.Group();
scene.add(mapWorld);

// burung, awan, kupu-kupu
const suasana = buatSuasanaLangit(scene, mapWorld);

// pulau tengah (taman air mancur)
const centerPos = new THREE.Vector3(0, 0, 0);
buatPulauTengah(gltfLoader, centerPos, mapWorld);

// samain ukuran semua pulau ke diameter 8.8
function bungkusPulau(islandGroup, skala = 1) {
  const outer = new THREE.Group();
  islandGroup.scale.setScalar(skala);
  outer.add(islandGroup);
  outer.userData.update = (elapsed) => islandGroup.userData.update?.(elapsed);
  return outer;
}

// 3 pulau rumah karakter
const ISLAND_CONFIG = [
  {
    key: 'blossom',
    accent: 0xff8eb6,
    obj: bungkusPulau(createBlossomIsland(gltfLoader), 8.8 / 14.5),
    pos: new THREE.Vector3(0, 0.55, -14.2),
    rotY: 0,
    pinOffsetY: 4.55,
  },
  {
    key: 'buttercup',
    accent: 0x76d694,
    obj: bungkusPulau(createButtercupIsland(gltfLoader), 1),
    pos: new THREE.Vector3(-11.2, 0.04, 7.4),
    rotY: 0.34,
    pinOffsetY: 4.55,
  },
  {
    key: 'bubbles',
    accent: 0x76c7f7,
    obj: bungkusPulau(createBubblesIsland(gltfLoader), 8.8 / 13.0),
    pos: new THREE.Vector3(11.2, 0.04, 7.4),
    rotY: -0.34,
    pinOffsetY: 4.55,
  },
];

ISLAND_CONFIG.forEach((cfg) => {
  cfg.obj.position.copy(cfg.pos);
  cfg.obj.rotation.y = cfg.rotY;
  cfg.hoverAmount = 0;
  mapWorld.add(cfg.obj);
});

// 3 jembatan dari tengah ke tiap pulau
export const { mapPathCurve } = buatSemuaJembatan(mapWorld, centerPos, ISLAND_CONFIG);

// popup profil & story
const storyModal = initStoryModal(controls);

// Guide Professor Utonium di peta pulau
const startScreenEl = document.getElementById('start-screen');
const startPlayBtn = document.getElementById('start-play-btn');
const fromRoom = typeof document.referrer === 'string' && document.referrer.includes('/room/');

if (fromRoom && startScreenEl) {
  startScreenEl.classList.add('hidden');
}

const professorGuide = setupProfessorGuide({
  position: 'bottom-left',
  startOpen: fromRoom,
  steps: [
    {
      badge: 'Professor Utonium',
      text: 'Selamat datang di Pulau Powerpuff Girls! Aku Professor Utonium, pemandumu hari ini.',
      pose: 'wave',
    },
    {
      badge: 'Tips Peta',
      text: 'Putar peta dengan drag, lalu klik salah satu pulau untuk mengenal karakter dan mendekorasi kamarnya!',
      pose: 'point',
    },
  ],
});

startPlayBtn?.addEventListener('click', () => {
  if (!startScreenEl) return;
  startScreenEl.classList.add('is-leaving');
  setTimeout(() => {
    startScreenEl.classList.add('hidden');
    professorGuide.open();
  }, 350);
});

// klik & hover pulau
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = null;

function cariPulauYangDiklik(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  let terdekat = null;
  let minJarak = Infinity;
  for (const cfg of ISLAND_CONFIG) {
    const hits = raycaster.intersectObject(cfg.obj, true);
    if (hits.length > 0 && hits[0].distance < minJarak) {
      minJarak = hits[0].distance;
      terdekat = cfg.key;
    }
  }
  return terdekat;
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (e.button === 0) downPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (storyModal.isOpen()) return;
  renderer.domElement.style.cursor = cariPulauYangDiklik(e.clientX, e.clientY) ? 'pointer' : 'grab';
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (e.button !== 0 || !downPos) return;
  const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  downPos = null;
  if (dist < 6) {
    const key = cariPulauYangDiklik(e.clientX, e.clientY);
    if (key) storyModal.open(key);
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  sesuaikanJarakKamera();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// animasi utama
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();

  // animasi pulau naik turun pelan
  mapWorld.position.y = Math.sin(elapsed * 1.1) * 0.12;
  ISLAND_CONFIG.forEach((cfg) => {
    cfg.obj.userData.update?.(elapsed);
  });

  suasana.update(elapsed);
  controls.update();
  renderer.render(scene, camera);
  storyModal.update(elapsed);
  professorGuide.update(elapsed);
}
animate();
