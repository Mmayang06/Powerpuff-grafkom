import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// atur renderer dan aktifkan bayangan
const canvas = document.getElementById('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;

// buat scene dan background
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9e9b97);

// tambah pantulan cahaya lingkungan
const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.05;

// atur kamera dan kontrol putar mouse
const camera = new THREE.PerspectiveCamera(22, window.innerWidth / window.innerHeight, 0.1, 300);
camera.position.set(25, 20, 25);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(5, 2.2, 4.5);
controls.update();

// atur lampu ruangan
scene.add(new THREE.AmbientLight(0xfff8f0, 0.55));

const sun = new THREE.DirectionalLight(0xfffaee, 2.4);
sun.position.set(14, 9, 4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 60;
sun.shadow.camera.left = -15;
sun.shadow.camera.right = 15;
sun.shadow.camera.top = 15;
sun.shadow.camera.bottom = -15;
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.02;
scene.add(sun);

const fill = new THREE.DirectionalLight(0xddeeff, 0.5);
fill.position.set(-6, 4, -6);
scene.add(fill);

// ukuran dasar ruangan dan lantai 2 (diperluas)
const lebar = 12;
const kedalaman = 10;
const tinggi = 6.0;
const tinggiLantai2 = 2.2;
const tebalDinding = 0.18;
const tebalLantai = 0.15;
const tebalLantai2 = tinggiLantai2;

// muat tekstur lantai kayu
const floorTex = new THREE.TextureLoader().load('./template/CozyInteriors_Models/Patterns/CI_Pattern_17.jpg');
floorTex.wrapS = THREE.RepeatWrapping;
floorTex.wrapT = THREE.RepeatWrapping;
floorTex.repeat.set(lebar / 2);

// daftar material dasar
const floorMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  map: floorTex,
  roughness: 0.5,
});
const wallMat = new THREE.MeshLambertMaterial({ color: 0xFFD1DC });
const baseMat = new THREE.MeshLambertMaterial({ color: 0xd8c3aa });
const whiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
const pijakanMat = new THREE.MeshLambertMaterial({ color: 0xe6d4be });

// material 6 sisi lantai dan dinding
const floorMaterials = [
  baseMat,
  baseMat,
  floorMat,
  baseMat,
  baseMat,
  baseMat,
];

const backWallMaterials = [
  wallMat,
  wallMat,
  wallMat,
  wallMat,
  wallMat,
  wallMat,
];

const leftWallMaterials = [
  wallMat,
  wallMat,
  wallMat,
  wallMat,
  wallMat,
  wallMat,
];

// buat lantai utama
const lantaiGeo = new THREE.BoxGeometry(lebar, tebalLantai, kedalaman);
const lantai = new THREE.Mesh(lantaiGeo, floorMaterials);
lantai.position.set(lebar / 2, -tebalLantai / 2 + 0.015, kedalaman / 2);
lantai.castShadow = true;
lantai.receiveShadow = true;
scene.add(lantai);

// buat dinding belakang
const dindingBelakangGeo = new THREE.BoxGeometry(lebar + tebalDinding, tinggi, tebalDinding);
const dindingBelakang = new THREE.Mesh(dindingBelakangGeo, backWallMaterials);
dindingBelakang.position.set(lebar / 2, tinggi / 2, -tebalDinding / 2);
dindingBelakang.castShadow = true;
dindingBelakang.receiveShadow = true;
scene.add(dindingBelakang);

// buat dinding kiri
const dindingKiriGeo = new THREE.BoxGeometry(tebalDinding, tinggi, kedalaman);
const dindingKiri = new THREE.Mesh(dindingKiriGeo, leftWallMaterials);
dindingKiri.position.set(-tebalDinding / 2, tinggi / 2, kedalaman / 2);
dindingKiri.castShadow = true;
dindingKiri.receiveShadow = true;
scene.add(dindingKiri);

// buat alas bawah ruangan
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

// buat lantai 2: kiri dan kanan lurus, bagian tengah melengkung lebar namun tidak terlalu maju
const kedalamanKiriL2 = 3.6;
const pusatLengkungX = 6.0;
const radiusLengkungX = 2.3;
const radiusLengkungZ = 2;
const lebarTangga = 1.25;

// profil lantai 2 di bidang XZ: lurus -> elips lebar di tengah -> lurus
const bentukLantai2 = new THREE.Shape();
bentukLantai2.moveTo(0, 0);
bentukLantai2.lineTo(lebar, 0);
bentukLantai2.lineTo(lebar, kedalamanKiriL2);
bentukLantai2.lineTo(pusatLengkungX + radiusLengkungX, kedalamanKiriL2);
bentukLantai2.absellipse(pusatLengkungX, kedalamanKiriL2, radiusLengkungX, radiusLengkungZ, 0, Math.PI, false, 0);
bentukLantai2.lineTo(0, kedalamanKiriL2);
bentukLantai2.closePath();

const lantai2Geo = new THREE.ExtrudeGeometry(bentukLantai2, {
  depth: tebalLantai2,
  bevelEnabled: false,
  curveSegments: 32,
});
lantai2Geo.rotateX(Math.PI / 2);

// permukaan atas pakai tekstur lantai, sisi pinggir melengkungnya penuh sampai lantai 1 warna pink
const lantai2 = new THREE.Mesh(lantai2Geo, [floorMat, wallMat]);
lantai2.position.y = tinggiLantai2;
lantai2.castShadow = true;
lantai2.receiveShadow = true;
scene.add(lantai2);

// tangga di sisi kiri naik lurus dari depan (Z = 6.4) ke tepi lantai 2 (Z = 3.6)
const jumlahTangga = 8;
const panjangTangga = 2.8;
const tinggiAnak = tinggiLantai2 / jumlahTangga;
const dalamAnak = panjangTangga / jumlahTangga;
const tebalPijakan = 0.04;
const xTangga = lebarTangga / 2;

const badanTanggaShape = new THREE.Shape();
badanTanggaShape.moveTo(0, 0);
badanTanggaShape.lineTo(panjangTangga, 0);
for (let i = 0; i < jumlahTangga; i++) {
  const h = (i + 1) * tinggiAnak - tebalPijakan;
  const xDepan = panjangTangga - i * dalamAnak;
  const xBelakang = panjangTangga - (i + 1) * dalamAnak;
  badanTanggaShape.lineTo(xDepan, h);
  badanTanggaShape.lineTo(xBelakang, h);
}
badanTanggaShape.closePath();

const badanTanggaGeo = new THREE.ExtrudeGeometry(badanTanggaShape, { depth: lebarTangga, bevelEnabled: false });
const badanTangga = new THREE.Mesh(badanTanggaGeo, wallMat);
badanTangga.rotation.y = -Math.PI / 2;
badanTangga.position.set(lebarTangga, 0, kedalamanKiriL2);
badanTangga.castShadow = true;
badanTangga.receiveShadow = true;
scene.add(badanTangga);

for (let i = 0; i < jumlahTangga; i++) {
  const h = (i + 1) * tinggiAnak;
  const pz = kedalamanKiriL2 + panjangTangga - (i + 0.5) * dalamAnak;
  const pijakan = new THREE.Mesh(new THREE.BoxGeometry(lebarTangga + 0.02, tebalPijakan, dalamAnak + 0.03), floorMat);
  pijakan.position.set(xTangga, h - tebalPijakan / 2, pz + 0.015);
  pijakan.castShadow = true;
  pijakan.receiveShadow = true;
  scene.add(pijakan);
}

// helper pagar putih (mendukung garis lurus maupun kurva melengkung)
const tinggiPagar = 0.68;

function buatTiangUjung(px, py, pz) {
  const tiangUjung = new THREE.Mesh(new THREE.BoxGeometry(0.14, tinggiPagar + 0.04, 0.14), whiteMat);
  tiangUjung.position.set(px, py + (tinggiPagar + 0.04) / 2, pz);
  tiangUjung.castShadow = true;
  scene.add(tiangUjung);

  const alasTiang = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.18), whiteMat);
  alasTiang.position.set(px, py + 0.03, pz);
  alasTiang.castShadow = true;
  scene.add(alasTiang);

  const topi = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.07, 4), whiteMat);
  topi.rotation.y = Math.PI / 4;
  topi.position.set(px, py + tinggiPagar + 0.075, pz);
  topi.castShadow = true;
  scene.add(topi);
}

function buatPagarKurva(kurva, jumlahJeruji = 26, tiangAwal = true, tiangAkhir = true) {
  const titik = kurva.getSpacedPoints(jumlahJeruji);
  titik.forEach((p, idx) => {
    const awal = idx === 0;
    const akhir = idx === titik.length - 1;
    if (awal || akhir) {
      if ((awal && !tiangAwal) || (akhir && !tiangAkhir)) return;
      buatTiangUjung(p.x, p.y, p.z);
    } else {
      const jeruji = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, tinggiPagar, 12), whiteMat);
      jeruji.position.set(p.x, p.y + tinggiPagar / 2, p.z);
      jeruji.castShadow = true;
      jeruji.receiveShadow = true;
      scene.add(jeruji);
    }
  });

  // pegangan atas & lis bawah berbentuk balok datar (seperti pagar sebelumnya) mengikuti kurva
  for (let i = 0; i < titik.length - 1; i++) {
    const p1 = new THREE.Vector3(titik[i].x, titik[i].y + tinggiPagar, titik[i].z);
    const p2 = new THREE.Vector3(titik[i + 1].x, titik[i + 1].y + tinggiPagar, titik[i + 1].z);
    const panjang = p1.distanceTo(p2);

    const pegangan = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.06, panjang + 0.03), whiteMat);
    pegangan.position.copy(p1).add(p2).multiplyScalar(0.5);
    pegangan.lookAt(p2);
    pegangan.castShadow = true;
    pegangan.receiveShadow = true;
    scene.add(pegangan);

    const b1 = new THREE.Vector3(titik[i].x, titik[i].y + 0.03, titik[i].z);
    const b2 = new THREE.Vector3(titik[i + 1].x, titik[i + 1].y + 0.03, titik[i + 1].z);
    const lisBawah = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, panjang + 0.03), whiteMat);
    lisBawah.position.copy(b1).add(b2).multiplyScalar(0.5);
    lisBawah.lookAt(b2);
    lisBawah.castShadow = true;
    lisBawah.receiveShadow = true;
    scene.add(lisBawah);
  }
}

// pagar mengikuti tepi lantai 2: lurus kiri -> lengkung tengah -> lurus kanan
const jalurPagarLantai2 = new THREE.CurvePath();
const yP2 = tinggiLantai2;
const zP2 = kedalamanKiriL2 - 0.06;
const rxP2 = radiusLengkungX - 0.06;
const rzP2 = radiusLengkungZ - 0.06;

const titikLengkung = [];
for (let i = 0; i <= 18; i++) {
  const sudut = Math.PI * (1 - i / 18);
  titikLengkung.push(new THREE.Vector3(
    pusatLengkungX + Math.cos(sudut) * rxP2,
    yP2,
    zP2 + Math.sin(sudut) * rzP2
  ));
}

jalurPagarLantai2.add(new THREE.LineCurve3(new THREE.Vector3(lebarTangga - 0.06, yP2, zP2), titikLengkung[0]));
jalurPagarLantai2.add(new THREE.CatmullRomCurve3(titikLengkung));
jalurPagarLantai2.add(new THREE.LineCurve3(titikLengkung[titikLengkung.length - 1], new THREE.Vector3(lebar - 0.08, yP2, zP2)));
buatPagarKurva(jalurPagarLantai2, 34);

// pagar sisi kanan tangga (menyambung dari bawah ke tiang pagar lantai 2)
const jalurPagarTangga = new THREE.LineCurve3(
  new THREE.Vector3(lebarTangga - 0.06, tinggiAnak, kedalamanKiriL2 + panjangTangga - 0.1),
  new THREE.Vector3(lebarTangga - 0.06, tinggiLantai2, kedalamanKiriL2 - 0.06)
);
buatPagarKurva(jalurPagarTangga, 9, true, false);

// fungsi untuk muat furnitur GLB dan ubah warnanya
const gltfLoader = new GLTFLoader();
function loadModel(file, x, y, z, rotY = 0, rotX = 0, warnaBaru = {}, scale = 1) {
  gltfLoader.load('./template/furniture_pack/models/gltf_format/' + file, (gltf) => {
    const model = gltf.scene;
    model.scale.setScalar(scale);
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

// taruh kasur diperbesar di tengah lantai 2
loadModel('single_bed.glb', 6.2, tinggiLantai2, 1.5, -Math.PI / 2, 0, {
  'Material.019': 0xff8da1,
  'Material.007': 0xffc2cd,
  'Material.003': 0xffffff,
  'Material.004': 0xffffff,
  'Material.005': 0xf0f0f0,
}, 1.35);

// muat Drafting_Tables.glb lengkap di lantai 2 bagian tengah-kanan (menghadap ke dalam ruangan)
gltfLoader.load('./template/Drafting_Tables.glb', (gltf) => {
  const dt = gltf.scene;
  const warnaDT = {
    mat18: 0xffffff, // meja & pinggiran kursi -> putih
    mat19: 0xffb6c1, // bantalan kursi -> pink muda
    mat20: 0xe6d4be, // aksen rangka -> coklat muda
    mat5:  0xff8da1, // lampu meja -> pink
    mat3:  0xffb6c1, // aksen biru muda -> pink muda
  };

  dt.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = true;
    child.receiveShadow = true;
    if (warnaDT[child.material.name] !== undefined) {
      child.material.color.setHex(warnaDT[child.material.name]);
    }
  });

  // sesuaikan ukuran model agar proporsional di lantai 2
  const rawBox = new THREE.Box3().setFromObject(dt);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  const skala = 1.85 / Math.max(rawSize.x, rawSize.z);
  dt.scale.setScalar(skala);
  dt.rotation.y = Math.PI;

  const box = new THREE.Box3().setFromObject(dt);
  const center = box.getCenter(new THREE.Vector3());
  dt.position.set(9.8 - center.x, tinggiLantai2 - box.min.y, 1.4 - center.z);
  scene.add(dt);
});

// taruh frame di dinding belakang atas kasur
loadModel('frames.glb', 6.2, tinggiLantai2 + 1.5, 0.06, 0, 0, {
  'Material.012': 0x89cff0,
});

// muat lemari pakaian (wardrobe) di dinding belakang sebelah kanan sofa
const mtlLoader = new MTLLoader();
mtlLoader.setPath('./template/wardrobe/');
mtlLoader.load('97.mtl', (materials) => {
  materials.preload();
  const objLoader = new OBJLoader();
  objLoader.setMaterials(materials);
  objLoader.setPath('./template/wardrobe/');
  objLoader.load('97.obj', (wardrobe) => {
    wardrobe.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        const mapMat = (m) => {
          if (m.name === 'Chiffonier') return whiteMat;
          if (m.name === 'Chiffonier_1') return pijakanMat;
          if (m.name === 'Chiffonier_2') return new THREE.MeshLambertMaterial({ color: 0x89cff0 });
          return m;
        };
        child.material = Array.isArray(child.material)
          ? child.material.map(mapMat)
          : mapMat(child.material);
      }
    });

    // perkecil ukuran model (aslinya tinggi 68 unit) menjadi tinggi 1.8 meter dan hadapkan ke dalam ruangan
    const rawBox = new THREE.Box3().setFromObject(wardrobe);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const skala = 1.8 / rawSize.y;
    wardrobe.scale.setScalar(skala);

    // taruh lemari baju di lantai 2 sayap kiri menghadap ke depan
    const box = new THREE.Box3().setFromObject(wardrobe);
    const center = box.getCenter(new THREE.Vector3());
    wardrobe.position.set(2.9 - center.x, tinggiLantai2 - box.min.y, 0.45 - center.z);
    scene.add(wardrobe);
  });
});

// sesuaikan ukuran layar saat window di-resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// loop render utama
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
