import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xd88c74);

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

scene.add(new THREE.AmbientLight(0xfff5eb, 0.65));

const sun = new THREE.DirectionalLight(0xfff4e0, 2.2);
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

const fill = new THREE.DirectionalLight(0xe6e8ff, 0.55);
fill.position.set(-18, 14, -14);
scene.add(fill);

const lebar = 20;
const kedalaman = 20;
const tinggi = 11.5;
const tebalDinding = 0.35;
const tebalLantai = 0.25;
const tinggiAlas = 2.0;
const celah = 0.03;
const batasTanggaX = 11.0;
const jumlahPapanKiri = 7;
const lebarPapan = (batasTanggaX - celah * (jumlahPapanKiri - 1)) / jumlahPapanKiri;
const jumlahPapanKanan = 10;
const batasTanggaZ = jumlahPapanKanan * lebarPapan + (jumlahPapanKanan - 1) * celah;

const wallInnerMat = new THREE.MeshStandardMaterial({
  color: 0xc5c9e0,
  roughness: 0.85,
});
const wallOuterMat = new THREE.MeshStandardMaterial({
  color: 0xb5b1bc,
  roughness: 0.85,
});
const wallTrimMat = new THREE.MeshStandardMaterial({
  color: 0xe2b27e,
  roughness: 0.72,
});
const plankMat = new THREE.MeshStandardMaterial({
  color: 0xf2b588,
  roughness: 0.72,
});
const railMat = new THREE.MeshStandardMaterial({
  color: 0xe6b57e,
  roughness: 0.72,
});
const baseMat = new THREE.MeshStandardMaterial({
  color: 0x9e9599,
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

const plankKiriGeo = new RoundedBoxGeometry(lebarPapan, tebalLantai, kedalaman + 0.14, 3, 0.06);

for (let i = 0; i < jumlahPapanKiri; i++) {
  const papan = new THREE.Mesh(plankKiriGeo, plankMat);
  const posX = lebarPapan / 2 + i * (lebarPapan + celah);
  papan.position.set(posX, -tebalLantai / 2, kedalaman / 2 + 0.07);
  papan.castShadow = true;
  papan.receiveShadow = true;
  scene.add(papan);
}

const lebarKanan = lebar - batasTanggaX;
const plankKananGeo = new RoundedBoxGeometry(lebarKanan, tebalLantai, lebarPapan, 3, 0.06);

for (let i = 0; i < jumlahPapanKanan; i++) {
  const papan = new THREE.Mesh(plankKananGeo, plankMat);
  const posZ = lebarPapan / 2 + i * (lebarPapan + celah);
  papan.position.set(batasTanggaX + lebarKanan / 2, -tebalLantai / 2, posZ);
  papan.castShadow = true;
  papan.receiveShadow = true;
  scene.add(papan);
}

const tinggiPlinth = tinggiAlas - tebalLantai;
const plinthY = -tebalLantai - tinggiPlinth / 2;

const plinthKiriGeo = new THREE.BoxGeometry(batasTanggaX, tinggiPlinth, kedalaman - 0.10);
const plinthKiri = new THREE.Mesh(plinthKiriGeo, baseMat);
plinthKiri.position.set(batasTanggaX / 2, plinthY, (kedalaman - 0.10) / 2);
plinthKiri.castShadow = true;
plinthKiri.receiveShadow = true;
scene.add(plinthKiri);

const plinthKananGeo = new THREE.BoxGeometry(lebarKanan - 0.10, tinggiPlinth, batasTanggaZ - 0.10);
const plinthKanan = new THREE.Mesh(plinthKananGeo, baseMat);
plinthKanan.position.set(batasTanggaX + (lebarKanan - 0.10) / 2, plinthY, (batasTanggaZ - 0.10) / 2);
plinthKanan.castShadow = true;
plinthKanan.receiveShadow = true;
scene.add(plinthKanan);

const lebarTangga = lebarKanan - 0.45;
const posisiTanggaX = batasTanggaX + lebarTangga / 2;
const dalamAnakTangga = 1.35;
const tinggiAnakTangga = tinggiAlas / 3;

for (let step = 1; step <= 2; step++) {
  const topY = -step * tinggiAnakTangga;
  const zEnd = batasTanggaZ + step * dalamAnakTangga;
  const riserHeight = tinggiAlas + topY - tebalLantai;

  const riserGeo = new THREE.BoxGeometry(lebarTangga - 0.10, riserHeight, dalamAnakTangga);
  const riser = new THREE.Mesh(riserGeo, baseMat);
  riser.position.set(posisiTanggaX, -tinggiAlas + riserHeight / 2, zEnd - dalamAnakTangga / 2 - 0.06);
  riser.castShadow = true;
  riser.receiveShadow = true;
  scene.add(riser);

  const treadGeo = new RoundedBoxGeometry(lebarTangga, tebalLantai, dalamAnakTangga + 0.12, 3, 0.06);
  const tread = new THREE.Mesh(treadGeo, plankMat);
  tread.position.set(posisiTanggaX, topY - tebalLantai / 2, zEnd - dalamAnakTangga / 2);
  tread.castShadow = true;
  tread.receiveShadow = true;
  scene.add(tread);
}

const landingGeo = new RoundedBoxGeometry(lebarTangga, 0.14, 1.80, 2, 0.04);
const landing = new THREE.Mesh(landingGeo, railMat);
landing.position.set(posisiTanggaX, -tinggiAlas + 0.07, batasTanggaZ + 2 * dalamAnakTangga + 0.85);
landing.receiveShadow = true;
scene.add(landing);

const pagarGroup = new THREE.Group();
const pagarZ = kedalaman - 0.22;

const tinggiTiangSudut = tinggiAlas + 1.85;
const tiangSudutGeo = new RoundedBoxGeometry(0.38, tinggiTiangSudut, 0.38, 3, 0.07);
const tiangSudut = new THREE.Mesh(tiangSudutGeo, railMat);
tiangSudut.position.set(batasTanggaX - 0.18, -tinggiAlas + tinggiTiangSudut / 2, pagarZ);
tiangSudut.castShadow = true;
tiangSudut.receiveShadow = true;
pagarGroup.add(tiangSudut);

const panjangPalang = batasTanggaX - 0.18;
const palangAtasGeo = new RoundedBoxGeometry(panjangPalang, 0.22, 0.22, 3, 0.05);
const palangAtas = new THREE.Mesh(palangAtasGeo, railMat);
palangAtas.position.set(panjangPalang / 2, 1.35, pagarZ);
palangAtas.castShadow = true;
palangAtas.receiveShadow = true;
pagarGroup.add(palangAtas);

const palangBawah = new THREE.Mesh(palangAtasGeo, railMat);
palangBawah.position.set(panjangPalang / 2, 0.30, pagarZ);
palangBawah.castShadow = true;
palangBawah.receiveShadow = true;
pagarGroup.add(palangBawah);

const jumlahTiang = 6;
const tiangKecilGeo = new RoundedBoxGeometry(0.22, 1.35, 0.22, 3, 0.05);
const jarakTiang = (panjangPalang - 1.4) / (jumlahTiang - 1);
for (let i = 0; i < jumlahTiang; i++) {
  const tiang = new THREE.Mesh(tiangKecilGeo, railMat);
  const posX = 0.70 + i * jarakTiang;
  tiang.position.set(posX, 0.675, pagarZ);
  tiang.castShadow = true;
  tiang.receiveShadow = true;
  pagarGroup.add(tiang);
}

scene.add(pagarGroup);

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