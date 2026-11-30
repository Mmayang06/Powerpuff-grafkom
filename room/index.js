import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9e9b97);

const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.05;

const camera = new THREE.PerspectiveCamera(22, window.innerWidth / window.innerHeight, 0.1, 300);
camera.position.set(18, 15, 18);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(3, 1.5, 3);
controls.update();

// Pencahayaan ruangan (ambient, matahari, dan cahaya)
scene.add(new THREE.AmbientLight(0xfff8f0, 0.55));

const sun = new THREE.DirectionalLight(0xfffaee, 2.4);
sun.position.set(14, 9, 4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 60;
sun.shadow.camera.left = -12;
sun.shadow.camera.right = 12;
sun.shadow.camera.top = 12;
sun.shadow.camera.bottom = -12;
scene.add(sun);

const fill = new THREE.DirectionalLight(0xddeeff, 0.5);
fill.position.set(-6, 4, -6);
scene.add(fill);

// Ukuran ruangan
const lebar = 8;
const kedalaman = 8;
const tinggi = 4;
const tebalDinding = 0.18;
const tebalLantai = 0.15;

// tekstur lantai 
const floorTex = new THREE.TextureLoader().load('./CozyInteriors_Models/Patterns/CI_Pattern_16.jpg');
floorTex.wrapS = THREE.RepeatWrapping;
floorTex.wrapT = THREE.RepeatWrapping;
floorTex.repeat.set(lebar / 2, kedalaman / 2);

// Material lantai, dinding, dan alas dasar
const floorMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  map: floorTex,
  bumpMap: floorTex,
  bumpScale: 0.03,
  displacementMap: floorTex,
  displacementScale: 0.025,
  displacementBias: -0.02,
  roughness: 0.5,
});
const wallMat = new THREE.MeshLambertMaterial({ color: 0xFFBBC9 });
const baseMat = new THREE.MeshLambertMaterial({ color: 0xc2b8a8 });

// Material 6 sisi lantai
const floorMaterials = [
  baseMat,
  baseMat,
  floorMat,
  baseMat,
  baseMat,
  baseMat,
];

// Material 6 sisi dinding belakang
const backWallMaterials = [
  wallMat,
  wallMat,
  wallMat,
  wallMat,
  wallMat, // sisi dinding belakang
  wallMat,
];

// Material 6 sisi dinding kiri
const leftWallMaterials = [
  wallMat, // sisi dinding kiri
  wallMat,
  wallMat,
  wallMat,
  wallMat,
  wallMat,
];

// Lantai
const lantaiGeo = new THREE.BoxGeometry(lebar, tebalLantai, kedalaman, 200, 1, 200);
const lantai = new THREE.Mesh(lantaiGeo, floorMaterials);
lantai.position.set(lebar / 2, -tebalLantai / 2 + 0.015, kedalaman / 2);
lantai.castShadow = true;
lantai.receiveShadow = true;
scene.add(lantai);

// Dinding belakang
const dindingBelakangGeo = new THREE.BoxGeometry(lebar + tebalDinding, tinggi, tebalDinding);
const dindingBelakang = new THREE.Mesh(dindingBelakangGeo, backWallMaterials);
dindingBelakang.position.set(lebar / 2, tinggi / 2, -tebalDinding / 2);
dindingBelakang.castShadow = true;
dindingBelakang.receiveShadow = true;
scene.add(dindingBelakang);

// Dinding kiri
const dindingKiriGeo = new THREE.BoxGeometry(tebalDinding, tinggi, kedalaman);
const dindingKiri = new THREE.Mesh(dindingKiriGeo, leftWallMaterials);
dindingKiri.position.set(-tebalDinding / 2, tinggi / 2, kedalaman / 2);
dindingKiri.castShadow = true;
dindingKiri.receiveShadow = true;
scene.add(dindingKiri);

// Alas bawah
const alasGeo = new THREE.BoxGeometry(lebar + tebalDinding + 0.3, 0.12, kedalaman + tebalDinding + 0.3);
const alas = new THREE.Mesh(alasGeo, baseMat);
alas.position.set(
  (lebar + tebalDinding + 0.3) / 2 - tebalDinding - 0.15,
  -tebalLantai - 0.06,
  (kedalaman + tebalDinding + 0.3) / 2 - tebalDinding - 0.15
);
alas.castShadow = true;
alas.receiveShadow = true;
scene.add(alas);

// Helper untuk memuat model GLB dari furniture pack
const gltfLoader = new GLTFLoader();
function loadModel(file, x, y, z, rotY = 0, rotX = 0, warnaBaru = {}) {
  gltfLoader.load('./furniture_pack/models/gltf_format/' + file, (gltf) => {
    const model = gltf.scene;
    model.rotation.set(rotX, rotY, 0);

    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (warnaBaru[child.material.name]) {
          child.material.color.setHex(warnaBaru[child.material.name]);
        }
      }
    });

    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.set(x - center.x, y - box.min.y, z - center.z);
    scene.add(model);
  });
}

// kasur, meja, lampu, sofa, dan frame di kamar
loadModel('single_bed.glb', 1.15, 0.015, 4.0, 0, 0, {
  'Material.019': 0xff8da1,
  'Material.007': 0xffb6c1,
});
loadModel('bedside_table.glb', 0.35, 0.015, 5.2);
loadModel('lamp.glb', 0.35, 0.56, 5.2, 0, 0, {
  'Material.034': 0xff8da1,
});
loadModel('couch.glb', 5.0, 0.015, 0.9, 0, Math.PI / 2, {
  'Material.006': 0xff8da1,
  'Material.009': 0xffb6c1,
});
loadModel('frames.glb', 5.0, 1.6, 0.06, 0, 0, {
  'Material.012': 0x89cff0,
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
