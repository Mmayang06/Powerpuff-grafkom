import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xACC4F1);

const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.08;

const camera = new THREE.PerspectiveCamera(28, window.innerWidth / window.innerHeight, 0.1, 400);
camera.position.set(42, 28, 42);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(9.5, 4.0, 9.5);
controls.update();

scene.add(new THREE.AmbientLight(0xffffff, 0.78));

const sun = new THREE.DirectionalLight(0xfffaf0, 1.8);
sun.position.set(32, 28, 14);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 120;
sun.shadow.camera.left = -26;
sun.shadow.camera.right = 26;
sun.shadow.camera.top = 26;
sun.shadow.camera.bottom = -26;
scene.add(sun);

const fill = new THREE.DirectionalLight(0xdbe7ff, 0.70);
fill.position.set(-18, 14, -14);
scene.add(fill);

const lebar = 20;
const kedalaman = 20;
const tinggi = 11.5;
const tebalDinding = 0.35;
const tebalLantai = 0.25;
const tinggiAlas = 2.0;
const celah = 0.03;

const wallInnerMat = new THREE.MeshStandardMaterial({
  color: 0xE3ECFF,
  roughness: 0.85,
});
const wallOuterMat = new THREE.MeshStandardMaterial({
  color: 0x9BB4E3,
  roughness: 0.85,
});
const wallTrimMat = new THREE.MeshStandardMaterial({
  color: 0xE4BEAE,
  roughness: 0.72,
});
const plankMat = new THREE.MeshStandardMaterial({
  color: 0xF3D7CC,
  roughness: 0.72,
});
const railMat = new THREE.MeshStandardMaterial({
  color: 0xE4BEAE,
  roughness: 0.72,
});
const baseMat = new THREE.MeshStandardMaterial({
  color: 0xE4BEAE,
  roughness: 0.85,
});

const backWallMaterials = [
  wallOuterMat,
  wallOuterMat,
  wallOuterMat,
  wallOuterMat,
  wallInnerMat,
  wallOuterMat,
];

const leftWallMaterials = [
  wallInnerMat,
  wallOuterMat,
  wallOuterMat,
  wallOuterMat,
  wallOuterMat,
  wallOuterMat,
];

// Dinding belakang
const dindingBelakangGeo = new THREE.BoxGeometry(lebar + tebalDinding, tinggi + tinggiAlas, tebalDinding);
const dindingBelakang = new THREE.Mesh(dindingBelakangGeo, backWallMaterials);
dindingBelakang.position.set(lebar / 2 - tebalDinding / 2, (tinggi - tinggiAlas) / 2, -tebalDinding / 2);
dindingBelakang.castShadow = true;
dindingBelakang.receiveShadow = true;
scene.add(dindingBelakang);

// Dinding kiri
const dindingKiriGeo = new THREE.BoxGeometry(tebalDinding, tinggi + tinggiAlas, kedalaman);
const dindingKiri = new THREE.Mesh(dindingKiriGeo, leftWallMaterials);
dindingKiri.position.set(-tebalDinding / 2, (tinggi - tinggiAlas) / 2, kedalaman / 2);
dindingKiri.castShadow = true;
dindingKiri.receiveShadow = true;
scene.add(dindingKiri);

const tinggiList = 0.32;
const lebarList = tebalDinding + 0.16;

const listBelakangGeo = new RoundedBoxGeometry(lebar + lebarList + 0.08, tinggiList, lebarList, 3, 0.08);
const listBelakang = new THREE.Mesh(listBelakangGeo, wallTrimMat);
listBelakang.position.set(lebar / 2 - tebalDinding / 2, tinggi + tinggiList / 2 - 0.03, -tebalDinding / 2);
listBelakang.castShadow = true;
listBelakang.receiveShadow = true;
scene.add(listBelakang);

const listKiriGeo = new RoundedBoxGeometry(lebarList, tinggiList, kedalaman + lebarList / 2, 3, 0.08);
const listKiri = new THREE.Mesh(listKiriGeo, wallTrimMat);
listKiri.position.set(-tebalDinding / 2, tinggi + tinggiList / 2 - 0.03, kedalaman / 2 - lebarList / 4 + 0.08);
listKiri.castShadow = true;
listKiri.receiveShadow = true;
scene.add(listKiri);

const dalamPanggung = 7.5;
const tinggiPanggung = 2.2;

// Lantai papan kayu bagian bawah (hanya di depan panggung agar tidak bertumpuk di sisi samping)
const jumlahPapanLantai = 12;
const lebarPapan = (lebar - celah * (jumlahPapanLantai - 1)) / jumlahPapanLantai;
const dalamLantaiBawah = kedalaman - dalamPanggung + 0.10;
const plankGeo = new RoundedBoxGeometry(lebarPapan, tebalLantai, dalamLantaiBawah, 3, 0.06);

for (let i = 0; i < jumlahPapanLantai; i++) {
  const papan = new THREE.Mesh(plankGeo, plankMat);
  const posX = lebarPapan / 2 + i * (lebarPapan + celah);
  papan.position.set(posX, -tebalLantai / 2, dalamPanggung + dalamLantaiBawah / 2);
  papan.castShadow = true;
  papan.receiveShadow = true;
  scene.add(papan);
}

const tinggiPlinth = tinggiAlas - tebalLantai;
const plinthY = -tebalLantai - tinggiPlinth / 2;
const plinthStartZ = dalamPanggung - 0.08;
const plinthDepth = (kedalaman - 0.10) - plinthStartZ;

const plinthGeo = new THREE.BoxGeometry(lebar - 0.10, tinggiPlinth, plinthDepth);
const plinth = new THREE.Mesh(plinthGeo, baseMat);
plinth.position.set((lebar - 0.10) / 2, plinthY, plinthStartZ + plinthDepth / 2);
plinth.castShadow = true;
plinth.receiveShadow = true;
scene.add(plinth);

// Panggung memanjang di pojok / dinding belakang + tangga naik
const panggungGroup = new THREE.Group();

// Badan panggung menyatu dari dasar plinth (-tinggiAlas) sampai bawah papan panggung
const tinggiBadanPanggung = tinggiAlas + tinggiPanggung - tebalLantai;
const badanPanggungGeo = new THREE.BoxGeometry(lebar - 0.10, tinggiBadanPanggung, dalamPanggung - 0.08);
const badanPanggung = new THREE.Mesh(badanPanggungGeo, baseMat);
badanPanggung.position.set((lebar - 0.10) / 2, -tinggiAlas + tinggiBadanPanggung / 2, (dalamPanggung - 0.08) / 2);
badanPanggung.castShadow = true;
badanPanggung.receiveShadow = true;
panggungGroup.add(badanPanggung);

// Papan lantai kayu di atas panggung
const jumlahPapanPanggung = 5;
const dalamPapanPanggung = (dalamPanggung - celah * (jumlahPapanPanggung - 1)) / jumlahPapanPanggung;
const papanPanggungGeo = new RoundedBoxGeometry(lebar, tebalLantai, dalamPapanPanggung, 3, 0.06);

for (let i = 0; i < jumlahPapanPanggung; i++) {
  const papan = new THREE.Mesh(papanPanggungGeo, plankMat);
  const posZ = dalamPapanPanggung / 2 + i * (dalamPapanPanggung + celah);
  papan.position.set(lebar / 2, tinggiPanggung - tebalLantai / 2, posZ);
  papan.castShadow = true;
  papan.receiveShadow = true;
  panggungGroup.add(papan);
}

// Tangga naik ke panggung (3 anak tangga di pojok kanan depan panggung)
const lebarTanggaPanggung = 4.6;
const batasPagarPanggung = lebar - lebarTanggaPanggung;
const tanggaPanggungX = batasPagarPanggung + lebarTanggaPanggung / 2;
const dalamStepPanggung = 1.2;
const jumlahStepPanggung = 3;
const tinggiStepPanggung = tinggiPanggung / (jumlahStepPanggung + 1);

for (let s = 1; s <= jumlahStepPanggung; s++) {
  const stepTopY = tinggiPanggung - s * tinggiStepPanggung;
  const stepZ = dalamPanggung + s * dalamStepPanggung - dalamStepPanggung / 2;
  const riserH = stepTopY - tebalLantai;

  const riserGeo = new THREE.BoxGeometry(lebarTanggaPanggung - 0.08, riserH, dalamStepPanggung);
  const riser = new THREE.Mesh(riserGeo, baseMat);
  riser.position.set(tanggaPanggungX, riserH / 2, stepZ - 0.04);
  riser.castShadow = true;
  riser.receiveShadow = true;
  panggungGroup.add(riser);

  const treadGeo = new RoundedBoxGeometry(lebarTanggaPanggung, tebalLantai, dalamStepPanggung + 0.10, 3, 0.05);
  const tread = new THREE.Mesh(treadGeo, plankMat);
  tread.position.set(tanggaPanggungX, stepTopY - tebalLantai / 2, stepZ);
  tread.castShadow = true;
  tread.receiveShadow = true;
  panggungGroup.add(tread);
}

// Pagar kayu di tepi depan panggung (sebelah kiri tangga)
const pagarPanggungGroup = new THREE.Group();
const pagarPanggungZ = dalamPanggung - 0.22;

const tinggiTiangSudut = 1.75;
const tiangSudutGeo = new RoundedBoxGeometry(0.36, tinggiTiangSudut, 0.36, 3, 0.07);
const tiangSudut = new THREE.Mesh(tiangSudutGeo, railMat);
tiangSudut.position.set(batasPagarPanggung - 0.18, tinggiPanggung + tinggiTiangSudut / 2, pagarPanggungZ);
tiangSudut.castShadow = true;
tiangSudut.receiveShadow = true;
pagarPanggungGroup.add(tiangSudut);

const panjangPalang = batasPagarPanggung - 0.18;
const palangGeo = new RoundedBoxGeometry(panjangPalang, 0.22, 0.22, 3, 0.05);
const palangAtas = new THREE.Mesh(palangGeo, railMat);
palangAtas.position.set(panjangPalang / 2, tinggiPanggung + 1.35, pagarPanggungZ);
palangAtas.castShadow = true;
palangAtas.receiveShadow = true;
pagarPanggungGroup.add(palangAtas);

const palangBawah = new THREE.Mesh(palangGeo, railMat);
palangBawah.position.set(panjangPalang / 2, tinggiPanggung + 0.30, pagarPanggungZ);
palangBawah.castShadow = true;
palangBawah.receiveShadow = true;
pagarPanggungGroup.add(palangBawah);

const jumlahTiang = 8;
const tiangKecilGeo = new RoundedBoxGeometry(0.22, 1.35, 0.22, 3, 0.05);
const jarakTiang = (panjangPalang - 1.6) / (jumlahTiang - 1);
for (let i = 0; i < jumlahTiang; i++) {
  const tiang = new THREE.Mesh(tiangKecilGeo, railMat);
  const posX = 0.80 + i * jarakTiang;
  tiang.position.set(posX, tinggiPanggung + 0.675, pagarPanggungZ);
  tiang.castShadow = true;
  tiang.receiveShadow = true;
  pagarPanggungGroup.add(tiang);
}

panggungGroup.add(pagarPanggungGroup);

scene.add(panggungGroup);

// Muat model kasur (bed.glb) di atas panggung
const gltfLoader = new GLTFLoader();
const warnaKasur = {
  mat19: 0xE4BEAE, // rangka kayu kasur -> krem kayu lembut selaras ruangan
  mat21: 0xF7FAFF, // sprei -> putih salju lembut
  mat15: 0xF6DF9E, // bantal -> kuning pastel lembut (aksen rambut Bubbles)
  mat5:  0x9DC2EE, // selimut -> biru pastel khas Bubbles
  mat20: 0xB8A69E, // kaki/aksen gelap -> taupe lembut
  mat18: 0xEED1C9, // nakas/laci samping -> krem-blush lembut
  mat22: 0xC5D4EB, // pegangan laci -> biru-abu pastel
};

gltfLoader.load('./bed.glb', (gltf) => {
  const bed = gltf.scene;
  const skalaBed = 12.0;
  bed.scale.set(skalaBed, skalaBed, skalaBed);
  bed.rotation.y = Math.PI;

  bed.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      if (warnaKasur[child.material.name]) {
        child.material.color.setHex(warnaKasur[child.material.name]);
        child.material.roughness = 0.8;
      }
    }
  });

  const box = new THREE.Box3().setFromObject(bed);
  bed.position.set(0.35 - box.min.x, tinggiPanggung - box.min.y, 0.85 - box.min.z);
  panggungGroup.add(bed);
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