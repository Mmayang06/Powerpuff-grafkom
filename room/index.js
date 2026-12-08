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
camera.position.set(21, 17, 21);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(3.5, 2.3, 3.5);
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

// Ukuran ruangan (dipertinggi agar cukup untuk lantai 2)
const lebar = 10;
const kedalaman = 8;
const tinggi = 5.6;
const tinggiLantai2 = 1.5;
const tebalDinding = 0.18;
const tebalLantai = 0.15;
const tebalLantai2 = 2.6;

// tekstur lantai 
const floorTex = new THREE.TextureLoader().load('./CozyInteriors_Models/Patterns/CI_Pattern_17.jpg');
floorTex.wrapS = THREE.RepeatWrapping;
floorTex.wrapT = THREE.RepeatWrapping;
floorTex.repeat.set(lebar / 2);

// Material lantai, dinding, dan alas dasar
const floorMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  map: floorTex,
  roughness: 0.5,
});
const wallMat = new THREE.MeshLambertMaterial({ color: 0xFFD1DC });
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
const lantaiGeo = new THREE.BoxGeometry(lebar, tebalLantai, kedalaman);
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

// Lantai 2 (mezzanine di sisi kiri, sisi pinggir & bawah warna pink seperti dinding)
const lebarLantai2 = 3.6;
const kedalamanLantai2 = 5.5;
const lantai2Materials = [
  wallMat,
  wallMat,
  floorMat,
  wallMat,
  wallMat,
  wallMat,
];
const lantai2Geo = new THREE.BoxGeometry(lebarLantai2, tebalLantai2, kedalamanLantai2);
const lantai2 = new THREE.Mesh(lantai2Geo, lantai2Materials);
lantai2.position.set(lebarLantai2 / 2, tinggiLantai2 - tebalLantai2 / 2, kedalamanLantai2 / 2);
lantai2.castShadow = true;
lantai2.receiveShadow = true;
scene.add(lantai2);

// Tiang penyangga putih lantai 2 & tangga putih naik ke lantai 2
const whiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
const tiangLantai2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, tinggiLantai2, 0.14), whiteMat);
tiangLantai2.position.set(lebarLantai2 - 0.08, tinggiLantai2 / 2, kedalamanLantai2 - 0.08);
tiangLantai2.castShadow = true;
tiangLantai2.receiveShadow = true;
scene.add(tiangLantai2);

const jumlahTangga = 6;
const tinggiTangga = tinggiLantai2;
const tinggiAnak = tinggiTangga / jumlahTangga;
const dalamAnak = 0.22;
const lebarTangga = 1;

const offsetX = -3.6; // + geser ke kanan, - geser ke kiri
const offsetZ = 0.65; // + geser ke depan, - geser ke belakang

const tanggaBawah = 3; // 3 anak tangga menghadap ke kiri (melangkah dari kanan ke kiri)
const tinggiBordes = tanggaBawah * tinggiAnak;

// Posisi bordes di depan lantai 2
const bordesX = lebarLantai2 + lebarTangga / 2 + offsetX;
const bordesZ = kedalamanLantai2 + lebarTangga / 2 + offsetZ;

// 1. Bagian bawah: menghadap ke kiri (-X), anak tangga ke-1 di paling kanan, ke-3 di dekat bordes
for (let i = 0; i < tanggaBawah; i++) {
  const h = (i + 1) * tinggiAnak;
  const anak = new THREE.Mesh(new THREE.BoxGeometry(dalamAnak, h, lebarTangga), whiteMat);
  anak.position.set(
    bordesX + lebarTangga / 2 + (tanggaBawah - i - 0.5) * dalamAnak,
    h / 2,
    bordesZ
  );
  anak.castShadow = true;
  anak.receiveShadow = true;
  scene.add(anak);
}

// 2. Sudut belokan / bordes
const bordes = new THREE.Mesh(new THREE.BoxGeometry(lebarTangga, tinggiBordes, lebarTangga), whiteMat);
bordes.position.set(bordesX, tinggiBordes / 2, bordesZ);
bordes.castShadow = true;
bordes.receiveShadow = true;
scene.add(bordes);

// 3. Bagian atas: dari bordes naik ke belakang (-Z) menuju lantai 2
const tanggaAtas = 3;
const sisaTinggi = tinggiTangga - tinggiBordes;
const naikPerAnak = sisaTinggi / tanggaAtas;

for (let j = 0; j < tanggaAtas; j++) {
  const h = tinggiBordes + (j + 1) * naikPerAnak;
  const anak = new THREE.Mesh(new THREE.BoxGeometry(lebarTangga, h, dalamAnak), whiteMat);
  anak.position.set(
    bordesX,
    h / 2,
    bordesZ - lebarTangga / 2 - (j + 0.5) * dalamAnak
  );
  anak.castShadow = true;
  anak.receiveShadow = true;
  scene.add(anak);
}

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

// kasur, meja, dan lampu dipindah ke lantai 2 (y = tinggiLantai2); sofa & frame tetap di lantai 1
loadModel('single_bed.glb', 1.15, tinggiLantai2, 3.0, 0, 0, {
  'Material.019': 0xff8da1,
  'Material.007': 0xffc2cd,
  'Material.003': 0xe8c9a4,
  'Material.004': 0xe8c9a4,
  'Material.005': 0xd7b086,
});
loadModel('bedside_table.glb', 0.35, tinggiLantai2, 4.2, 0, 0, {
  'Material.006': 0xdcb88e,
  'Material.025': 0xdcb88e,
});
loadModel('lamp.glb', 0.35, tinggiLantai2 + 0.545, 4.2, 0, 0, {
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
