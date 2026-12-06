import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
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
const floorTex = new THREE.TextureLoader().load('../CozyInteriors_Models/Patterns/CI_Pattern_16.jpg');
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
const wallMat = new THREE.MeshLambertMaterial({ color: 0xCFE0C3 });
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
// papan kayu cokelat
const plankMat = new THREE.MeshStandardMaterial({
  color: 0x8c6d53,
  roughness: 0.65,
  metalness: 0.05,
});

// 6 papan
const jumlahPapan = 6;
const celah = 0.01;
const lebarPapan = (kedalaman - celah * (jumlahPapan - 1)) / jumlahPapan;
const tinggiPapan = 0.16;

const plankGeo = new RoundedBoxGeometry(
  lebar,        // memanjang kiri-kanan
  tinggiPapan,
  lebarPapan,   // lebar tiap papan
  3,
  0.04
);

for (let i = 0; i < jumlahPapan; i++) {
  const papan = new THREE.Mesh(plankGeo, plankMat);
  const posZ = lebarPapan / 2 + i * (lebarPapan + celah);
  papan.position.set(lebar / 2, -tinggiPapan / 2 + 0.015, posZ);
  papan.castShadow = true;
  papan.receiveShadow = true;
  scene.add(papan);
}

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
function loadModel(file, x, y, z, rotY = 0, rotX = 0, warnaBaru = {}, skala = 1) {
  gltfLoader.load('../furniture_pack/models/gltf_format/' + file, (gltf) => {
    const model = gltf.scene;
    model.scale.set(skala, skala, skala);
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

// lantai 2
function buatLantai2(tinggiLantai2 = 2.25) {
  const grupLantai2 = new THREE.Group();

  const warnaLantai2 = new THREE.MeshStandardMaterial({
    color: 0xa67f5b, 
    roughness: 0.6,
  });
  const warnaPagar = new THREE.MeshStandardMaterial({
    color: 0x6ab089,
    roughness: 0.6,
  });

  // Helper lantai 2
  function tambahBagian(lebarX, tinggiY, panjangZ, x, y, z, material, radius = 0) {
    let geo;
    if(radius > 0) {
      geo = new RoundedBoxGeometry(lebarX, tinggiY, panjangZ, 2, radius);
    }else {
      geo = new THREE.BoxGeometry(lebarX, tinggiY, panjangZ);
    }

    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    grupLantai2.add(mesh);
  }

  const tebalLantai2 = 0.16;
  const posisiY = tinggiLantai2 - tebalLantai2 / 2;

  // 1. Papan lantai 2 (kiri, belang)
  tambahBagian(3.4, tebalLantai2, kedalaman, 1.7, posisiY, kedalaman / 2, warnaLantai2, 0.03);
  tambahBagian(4.64, tebalLantai2, 2.8, 5.68, posisiY, 1.4, warnaLantai2, 0.03);

  // 2. Palang atas pagar 
  tambahBagian(0.08, 0.08, 5.18, 3.32, tinggiLantai2 + 0.45, 5.31, warnaPagar, 0.02);
  tambahBagian(3.28, 0.08, 0.08, 4.96, tinggiLantai2 + 0.45, 2.72, warnaPagar, 0.02);

  // 3. Tiang-tiang kecil pagar
  for (let z = 2.72; z <= 7.85; z += 0.28) {
    tambahBagian(0.05, 0.45, 0.05, 3.32, tinggiLantai2 + 0.225, z, warnaPagar);
  }
  for (let x = 3.60; x <= 6.55; x += 0.28) {
    tambahBagian(0.05, 0.45, 0.05, x, tinggiLantai2 + 0.225, 2.72, warnaPagar);
  }

  return grupLantai2;
}
const lantai2 = buatLantai2(2.25);
scene.add(lantai2);

// Kasur 
loadModel('single_bed.glb', 1.37, 2.25, 1.80, -Math.PI / 2, 0, {
  'Material.019': 0x6ab089, 
  'Material.007': 0xb8e6b8, 
}, 2.0);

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
