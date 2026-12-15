import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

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
scene.add(new THREE.AmbientLight(0xfff8f0, 0.5));

const sun = new THREE.DirectionalLight(0xfffaee, 1.9);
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
const floorTex = new THREE.TextureLoader().load('../template/CozyInteriors_Models/Patterns/CI_Pattern_16.jpg');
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
// papan kayu cokelat (disamakan dengan warna papan kayu lantai 2)
const plankMat = new THREE.MeshStandardMaterial({
  color: 0xd2b086,
  roughness: 0.6,
  metalness: 0.04,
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

// Dinding kiri agak dekok buat jendela 
const winZ = 2.05;
const winW = 1.70;
const yBottom = 1.85;
const yTop = 3.35;
const zStart = winZ - winW / 2;
const zEnd = winZ + winW / 2;

function tambahBagianDindingKiri(wZ, hY, posY, posZ) {
  const geo = new THREE.BoxGeometry(tebalDinding, hY, wZ);
  const mesh = new THREE.Mesh(geo, leftWallMaterials);
  mesh.position.set(-tebalDinding / 2, posY, posZ);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
}

tambahBagianDindingKiri(zStart, tinggi, tinggi / 2, zStart / 2);
tambahBagianDindingKiri(kedalaman - zEnd, tinggi, tinggi / 2, zEnd + (kedalaman - zEnd) / 2);
tambahBagianDindingKiri(winW, yBottom, yBottom / 2, winZ);
tambahBagianDindingKiri(winW, tinggi - yTop, yTop + (tinggi - yTop) / 2, winZ);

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
  gltfLoader.load('../template/furniture_pack/models/gltf_format/' + file, (gltf) => {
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
const dasarLantai1 = 0.015;
const tinggiNaikLantai2 = 0.78; // jumlah anak tangga
const batasDepanLantai2 = 4.05;
const permukaanLantai2 = dasarLantai1 + tinggiNaikLantai2;

function buatLantai2() {
  const grupLantai2 = new THREE.Group();

  const warnaBadanLantai2 = new THREE.MeshStandardMaterial({
    color: 0xf2ede4, // krem
    roughness: 0.75,
  });
  const warnaPapanLantai2 = new THREE.MeshStandardMaterial({
    color: 0xd2b086, // papan kayu warm
    roughness: 0.6,
    metalness: 0.04,
  });
  const warnaPagar = new THREE.MeshStandardMaterial({
    color: 0x6ab089, // hijau
    roughness: 0.55,
  });

  function tambahKotak(lebarX, tinggiY, panjangZ, x, y, z, material, radius = 0) {
    const geo = radius > 0
      ? new RoundedBoxGeometry(lebarX, tinggiY, panjangZ, 2, radius)
      : new THREE.BoxGeometry(lebarX, tinggiY, panjangZ);

    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    grupLantai2.add(mesh);
    return mesh;
  }

  const tinggiPapanL2 = 0.08;
  const tinggiBadan = tinggiNaikLantai2 - tinggiPapanL2;

  // 1. Badan bawah panggung lantai 2 
  tambahKotak(
    lebar,
    tinggiBadan,
    batasDepanLantai2,
    lebar / 2,
    dasarLantai1 + tinggiBadan / 2,
    batasDepanLantai2 / 2,
    warnaBadanLantai2
  );

  // Lisbawah tipis di sepanjang sisi depan panggung 
  const xTanggaMulai = 5.95;
  const xTanggaSelesai = 7.92;
  tambahKotak(
    xTanggaMulai,
    0.07,
    0.04,
    xTanggaMulai / 2,
    dasarLantai1 + 0.035,
    batasDepanLantai2 + 0.01,
    warnaBadanLantai2
  );

  // 2. Papan kayu lantai 2 (memanjang kiri-kanan seperti lantai 1)
  const jumlahPapanL2 = 5;
  const celahL2 = 0.01;
  const lebarPapanL2 = (batasDepanLantai2 - celahL2 * (jumlahPapanL2 - 1)) / jumlahPapanL2;
  for (let i = 0; i < jumlahPapanL2; i++) {
    const posZ = lebarPapanL2 / 2 + i * (lebarPapanL2 + celahL2);
    tambahKotak(
      lebar,
      tinggiPapanL2,
      lebarPapanL2,
      lebar / 2,
      permukaanLantai2 - tinggiPapanL2 / 2,
      posZ,
      warnaPapanLantai2,
      0.02
    );
  }

  // 3. Tangga menyatu di sudut depan kanan panggung (2 anak tangga + panggung sebagai langkah ke-3)
  const lebarTanggaX = xTanggaSelesai - xTanggaMulai;
  const tengahTanggaX = (xTanggaMulai + xTanggaSelesai) / 2;
  const panjangStep = 0.56;
  const tinggiStep = tinggiNaikLantai2 / 3; // 0.26 per langkah
  const tebalTread = 0.07;

  // Anak tangga atas (step 2) dan anak tangga bawah (step 1) turun ke depan (+Z)
  [2, 1].forEach((level, idx) => {
    const zCenter = batasDepanLantai2 + panjangStep * (idx + 0.5);
    const totalH = tinggiStep * level;
    const bodyH = totalH - tebalTread;

    // Badan putih anak tangga
    tambahKotak(
      lebarTanggaX,
      bodyH,
      panjangStep,
      tengahTanggaX,
      dasarLantai1 + bodyH / 2,
      zCenter,
      warnaBadanLantai2
    );
    // Papan kayu pijakan anak tangga
    tambahKotak(
      lebarTanggaX,
      tebalTread,
      panjangStep + 0.03,
      tengahTanggaX,
      dasarLantai1 + bodyH + tebalTread / 2,
      zCenter + 0.015,
      warnaPapanLantai2,
      0.015
    );
    // Dinding penutup samping kanan agar potongan tangga di tepi x=8 terlihat menyatu rapi
    tambahKotak(
      lebar - xTanggaSelesai,
      totalH,
      panjangStep,
      xTanggaSelesai + (lebar - xTanggaSelesai) / 2,
      dasarLantai1 + totalH / 2,
      zCenter,
      warnaBadanLantai2
    );
  });

  // 4. Pagar hijau lurus sepanjang tepi depan panggung + pagar miring mengikuti tangga
  const zPagar = batasDepanLantai2 - 0.08;
  const xMulaiPagar = 0.09;
  const xSelesaiPagar = xTanggaMulai - 0.03;
  const panjangPagar = xSelesaiPagar - xMulaiPagar;
  const tengahPagarX = (xMulaiPagar + xSelesaiPagar) / 2;

  // Tiang utama (newel post) di dinding kiri & puncak tangga
  [xMulaiPagar, xSelesaiPagar].forEach((xPost) => {
    tambahKotak(0.10, 0.56, 0.10, xPost, permukaanLantai2 + 0.28, zPagar, warnaPagar, 0.015);
    tambahKotak(0.13, 0.04, 0.13, xPost, permukaanLantai2 + 0.57, zPagar, warnaPagar, 0.01);
  });

  // Rel atas & rel bawah pagar lurus
  tambahKotak(panjangPagar, 0.08, 0.08, tengahPagarX, permukaanLantai2 + 0.49, zPagar, warnaPagar, 0.02);
  tambahKotak(panjangPagar, 0.05, 0.06, tengahPagarX, permukaanLantai2 + 0.07, zPagar, warnaPagar, 0.01);

  // Tiang-tiang vertikal pagar lurus
  const jumlahTiang = Math.round(panjangPagar / 0.24);
  for (let i = 1; i < jumlahTiang; i++) {
    const x = xMulaiPagar + (panjangPagar * i) / jumlahTiang;
    tambahKotak(0.042, 0.42, 0.042, x, permukaanLantai2 + 0.28, zPagar, warnaPagar);
  }

  // Tiang utama bawah tangga + pegangan miring (sloped handrail) di sisi dalam tangga
  const zPostBawah = batasDepanLantai2 + panjangStep * 2 + 0.04;
  tambahKotak(0.10, 0.56, 0.10, xSelesaiPagar, dasarLantai1 + 0.28, zPostBawah, warnaPagar, 0.015);
  tambahKotak(0.13, 0.04, 0.13, xSelesaiPagar, dasarLantai1 + 0.57, zPostBawah, warnaPagar, 0.01);

  const dz = zPostBawah - zPagar;
  const dy = (dasarLantai1 + 0.49) - (permukaanLantai2 + 0.49);
  const panjangMiring = Math.hypot(dz, dy);
  const sudutMiringX = Math.atan2(-dy, dz);

  const relMiringAtas = tambahKotak(
    0.08,
    0.08,
    panjangMiring,
    xSelesaiPagar,
    (permukaanLantai2 + 0.49 + dasarLantai1 + 0.49) / 2,
    (zPagar + zPostBawah) / 2,
    warnaPagar,
    0.02
  );
  relMiringAtas.rotation.x = sudutMiringX;

  const relMiringBawah = tambahKotak(
    0.06,
    0.05,
    panjangMiring,
    xSelesaiPagar,
    (permukaanLantai2 + 0.11 + dasarLantai1 + 0.11) / 2,
    (zPagar + zPostBawah) / 2,
    warnaPagar,
    0.01
  );
  relMiringBawah.rotation.x = sudutMiringX;

  for (let i = 1; i <= 4; i++) {
    const t = i / 5;
    const zT = zPagar + dz * t;
    const yAtas = permukaanLantai2 + 0.49 + dy * t;
    const yBawah = permukaanLantai2 + 0.11 + dy * t;
    const hT = yAtas - yBawah;
    tambahKotak(0.042, hT, 0.042, xSelesaiPagar, (yAtas + yBawah) / 2, zT, warnaPagar);
  }

  return grupLantai2;
}
const lantai2 = buatLantai2();
scene.add(lantai2);

// Kasur 
loadModel('single_bed.glb', 1.37, permukaanLantai2, 1.80, -Math.PI / 2, 0, {
  'Material.019': 0x6ab089,
  'Material.007': 0xb8e6b8,
}, 2.0);

// Meja
loadModel('bedside_table.glb', 3.35, permukaanLantai2, 0.62, -Math.PI / 2, 0, {}, 1.6);
loadModel('lamp.glb', 3.35, permukaanLantai2 + 0.88, 0.62, 0, 0, {
  'Material.034': 0x6ab089,
}, 1.6);

// Rak dinding 
gltfLoader.load('../template/Wall Shelf.glb', (gltf) => {
  const warnaRak = {
    Top: 0xd2b086,
  };

  const rak = gltf.scene;
  rak.scale.set(0.42, 0.55, 0.72);
  rak.rotation.y = -Math.PI / 2;

  rak.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      if (warnaRak[child.material.name]) {
        child.material.color.setHex(warnaRak[child.material.name]);
        child.material.roughness = 0.6;
      }
    }
  });

  const box = new THREE.Box3().setFromObject(rak);
  const center = box.getCenter(new THREE.Vector3());
  rak.position.set(6.20 - center.x, 2.45 - box.max.y, 0 - box.min.z);
  scene.add(rak);
});

// Hirono
function loadHirono(file, x, y, z, rotY = 0, targetTinggi = 0.45) {
  gltfLoader.load('../template/' + file, (gltf) => {
    const figure = gltf.scene;
    figure.rotation.y = rotY;

    figure.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const rawBox = new THREE.Box3().setFromObject(figure);
    const skala = targetTinggi / rawBox.getSize(new THREE.Vector3()).y;
    figure.scale.setScalar(skala);

    const box = new THREE.Box3().setFromObject(figure);
    const center = box.getCenter(new THREE.Vector3());
    figure.position.set(x - center.x, y - box.min.y, z - center.z);
    scene.add(figure);
  });
}

loadHirono('hirono_cute.glb', 5.82, 2.45, 0.19, 0.12, 0.45);
loadHirono('hirono_reshape_figure.glb', 6.58, 2.45, 0.19, -0.12, 0.45);

// Helper untuk model CozyInteriors dengan palet CI_Theme_Sage
const cozyPaletteTex = new THREE.TextureLoader().load('../template/CozyInteriors_Models/Palettes/CI_Theme_Sage.png');
cozyPaletteTex.flipY = false;
cozyPaletteTex.colorSpace = THREE.SRGBColorSpace;

function loadCozyModel(subPath, x, y, z, rotY = 0, skala = 1, tintOrTex = 0xffffff) {
  gltfLoader.load('../template/CozyInteriors_Models/GLB/' + subPath, (gltf) => {
    const model = gltf.scene;
    model.scale.setScalar(skala);
    model.rotation.y = rotY;

    model.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;
      child.material = child.material.clone();
      child.material.vertexColors = false;
      if (child.material.name === 'CI_M_Emissive') {
        child.material.color.setHex(0xfff2cc);
        child.material.emissive.setHex(0xffd98a);
        child.material.emissiveIntensity = 0.85;
      } else if (tintOrTex instanceof THREE.Texture) {
        child.material.map = tintOrTex;
        child.material.color.setHex(0xffffff);
      } else if (tintOrTex !== 0xffffff) {
        // Lepas map palet agar warna solid custom tidak tercampur coklat palet
        child.material.map = null;
        child.material.color.setHex(tintOrTex);
      } else {
        child.material.map = cozyPaletteTex;
        child.material.color.setHex(0xffffff);
      }
      child.material.needsUpdate = true;
    });

    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.set(x - center.x, y - box.min.y, z - center.z);
    scene.add(model);
  });
}

// Dekorasi dinding 
loadCozyModel('Decor/CI_Decor_Frame_Cluster.glb', 1.37, 2.35, 0.02, 0, 1.25);
loadCozyModel('Decor/CI_Decor_Clock_Round.glb', 7.42, 2.85, 0.02, 0, 1.1);
loadCozyModel('Office/CI_Office_CorkBoard.glb', 0.02, 1.85, 6.35, Math.PI / 2, 1.15);

// sudut vinyl 
loadCozyModel('Living/CI_Living_RecordCabinet.glb', 6.20, permukaanLantai2, 0.28, 0, 1.0);
loadCozyModel('Living/CI_Living_RecordCrate.glb', 5.30, permukaanLantai2, 0.36, 0.22, 1.1);

// rak sepatu + karpet bulet
loadCozyModel('Decor/CI_Decor_ShoeRack.glb', 0.22, dasarLantai1, 6.20, Math.PI / 2, 1.25);

function buatTeksturKarpet(warnaUtama, warnaList) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = warnaUtama;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = warnaList;
  ctx.fillRect(112, 0, 16, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  return tex;
}

const karpetTex = buatTeksturKarpet('#8cc99e', '#3d6e50');
loadCozyModel('Decor/CI_Decor_Rug_Round.glb', 3.45, dasarLantai1, 6.15, 0, 1.65, karpetTex);
loadCozyModel('Living/CI_Living_BoardGame_Stack.glb', 3.55, dasarLantai1 + 0.015, 6.05, 0.45, 1.35);
loadCozyModel('Office/CI_Office_Laptop_Closed.glb', 3.00, dasarLantai1 + 0.015, 6.45, -0.35, 1.35);
loadCozyModel('Decor/CI_Decor_Book_Stack.glb', 4.10, dasarLantai1 + 0.015, 5.55, 0.85, 1.45);

// Sudut workout
loadCozyModel('Decor/CI_Decor_Rug_SmallRect.glb', 1.55, dasarLantai1, 5.0, 0, 1.15, 0x3d6e50);

const dumbbellMetalMat = new THREE.MeshStandardMaterial({ color: 0x252a28, metalness: 0.68, roughness: 0.32 });
const dumbbellGripMat = new THREE.MeshStandardMaterial({ color: 0x8cc99e, metalness: 0.25, roughness: 0.5 });
const dumbbellHeadGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.09, 16);
const dumbbellGripGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.28, 12);

function buatDumbbell(x, z) {
  const dumbbell = new THREE.Group();
  const grip = new THREE.Mesh(dumbbellGripGeo, dumbbellGripMat);
  grip.rotation.z = Math.PI / 2;
  grip.position.y = dasarLantai1 + 0.1;
  dumbbell.add(grip);

  [-0.19, 0.19].forEach((xOffset) => {
    const head = new THREE.Mesh(dumbbellHeadGeo, dumbbellMetalMat);
    head.rotation.z = Math.PI / 2;
    head.position.set(xOffset, dasarLantai1 + 0.1, 0);
    head.castShadow = true;
    dumbbell.add(head);
  });

  dumbbell.position.set(x, 0, z);
  dumbbell.traverse((part) => {
    if (part.isMesh) part.castShadow = true;
  });
  scene.add(dumbbell);
}

buatDumbbell(1.55, 4.7);
buatDumbbell(1.55, 5.3);

const workoutAnimations = [];
gltfLoader.load('../template/punching_bag.glb', (gltf) => {
  const punchingBag = gltf.scene;
  const initialBox = new THREE.Box3().setFromObject(punchingBag);
  const initialSize = initialBox.getSize(new THREE.Vector3());
  punchingBag.rotation.order = 'YXZ';
  if (initialSize.z > initialSize.y) punchingBag.rotation.x = Math.PI / 2;
  punchingBag.rotation.y = Math.PI / 2 + Math.PI / 6;

  const orientedBox = new THREE.Box3().setFromObject(punchingBag);
  const height = orientedBox.getSize(new THREE.Vector3()).y;
  punchingBag.scale.setScalar(2.1 / height);

  punchingBag.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  const box = new THREE.Box3().setFromObject(punchingBag);
  const center = box.getCenter(new THREE.Vector3());
  punchingBag.position.set(0.05 - box.min.x, dasarLantai1 - box.min.y, 5.15 - center.z);
  scene.add(punchingBag);

  const movement = gltf.animations.find((clip) => clip.name === 'ChainAction.001') || gltf.animations[0];
  if (movement) {
    const mixer = new THREE.AnimationMixer(punchingBag);
    mixer.clipAction(movement).play();
    workoutAnimations.push(mixer);
  } else {
    console.error('Punching bag GLB tidak memiliki animasi.');
  }
}, undefined, (error) => {
  console.error('Gagal memuat punching bag:', error);
});

// meja tv + tv
gltfLoader.load('../template/meja TV.glb', (gltfMeja) => {
  const mejaTV = gltfMeja.scene;
  mejaTV.scale.set(2.1, 1.5, 1.9);
  mejaTV.rotation.y = Math.PI; 

  mejaTV.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      if (child.material.name === 'wood') {
        child.material.color.setHex(0xd2b086);
        child.material.roughness = 0.6;
      }
    }
  });

  const mejaBox = new THREE.Box3().setFromObject(mejaTV);
  const mejaCenter = mejaBox.getCenter(new THREE.Vector3());
  mejaTV.position.set(3.45 - mejaCenter.x, dasarLantai1 - mejaBox.min.y, 4.35 - mejaCenter.z);
  scene.add(mejaTV);

  const mejaTopY = new THREE.Box3().setFromObject(mejaTV).max.y;

  gltfLoader.load('../template/TV.glb', (gltfTV) => {
    const tv = gltfTV.scene;
    tv.scale.setScalar(0.50);
    tv.rotation.y = Math.PI / 2;

    tv.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material.name === 'mat17') {
          child.material.emissive.setHex(0x1f4733);
          child.material.emissiveIntensity = 0.4;
        }
      }
    });

    const tvBox = new THREE.Box3().setFromObject(tv);
    const tvCenter = tvBox.getCenter(new THREE.Vector3());
    tv.position.set(3.45 - tvCenter.x, mejaTopY - tvBox.min.y, 4.34 - tvCenter.z);
    scene.add(tv);
  });
});

// fitcheck
gltfLoader.load('../template/standing miror.glb', (gltf) => {
  const miror = gltf.scene;
  miror.rotation.y = 0;

  miror.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  const rawBox = new THREE.Box3().setFromObject(miror);
  const skala = 1.65 / rawBox.getSize(new THREE.Vector3()).y;
  miror.scale.setScalar(skala);

  const box = new THREE.Box3().setFromObject(miror);
  const center = box.getCenter(new THREE.Vector3());
  miror.position.set(7.2 - center.x, permukaanLantai2 - box.min.y, 0.55 - center.z);
  scene.add(miror);
});

function buatKotakSepatu(x, y, z) {
  const grup = new THREE.Group();
  const kotak = [
    { warna: 0x262928, tutup: 0x1a1c1b, rotY: 0.10, dx: 0, dz: 0, h: 0 },
    { warna: 0x6ab089, tutup: 0x52936f, rotY: -0.14, dx: 0.01, dz: -0.01, h: 0.145 },
    { warna: 0xf2ede4, tutup: 0xe2dbd0, rotY: 0.24, dx: -0.01, dz: 0.01, h: 0.29 },
  ];

  kotak.forEach(({ warna, tutup, rotY, dx, dz, h }) => {
    const boks = new THREE.Group();
    const badan = new THREE.Mesh(
      new RoundedBoxGeometry(0.36, 0.115, 0.24, 2, 0.008),
      new THREE.MeshStandardMaterial({ color: warna, roughness: 0.6 })
    );
    badan.position.y = 0.0575;
    badan.castShadow = true;
    badan.receiveShadow = true;
    boks.add(badan);

    const lid = new THREE.Mesh(
      new RoundedBoxGeometry(0.375, 0.03, 0.255, 2, 0.006),
      new THREE.MeshStandardMaterial({ color: tutup, roughness: 0.55 })
    );
    lid.position.y = 0.13;
    lid.castShadow = true;
    boks.add(lid);

    boks.position.set(dx, h, dz);
    boks.rotation.y = rotY;
    grup.add(boks);
  });

  grup.position.set(x, y, z);
  scene.add(grup);
}
buatKotakSepatu(1.05, dasarLantai1, 4.35);

// Tumpukan bantal
gltfLoader.load('../template/bantal berantakan.glb', (gltf) => {
  const bantal = gltf.scene;
  bantal.rotation.y = 0.35;
  bantal.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.material.color.setHex(0x8cc99e);
    }
  });

  const rawBox = new THREE.Box3().setFromObject(bantal);
  const maxHoriz = Math.max(
    rawBox.getSize(new THREE.Vector3()).x,
    rawBox.getSize(new THREE.Vector3()).z
  );
  bantal.scale.setScalar(1.50 / maxHoriz);

  const box = new THREE.Box3().setFromObject(bantal);
  const center = box.getCenter(new THREE.Vector3());
  bantal.position.set(6.45 - center.x, permukaanLantai2 - box.min.y, 2.15 - center.z);
  scene.add(bantal);
});

// Gitar elektrik
gltfLoader.load('../template/gitar elektrik.glb', (gltf) => {
  const gitar = gltf.scene;
  gitar.scale.set(0.068, 0.068, 0.068);
  gitar.rotation.x = -0.22;

  gitar.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  const box = new THREE.Box3().setFromObject(gitar);
  const center = box.getCenter(new THREE.Vector3());
  gitar.position.set(4.40 - center.x, permukaanLantai2 - box.min.y, 0.03 - box.min.z);
  scene.add(gitar);
});

function loadBeanBag(x, y, z, rotY, color) {
  gltfLoader.load('../template/Kursi_ruang tengah .glb', (gltf) => {
    const beanBag = gltf.scene;
    beanBag.rotation.y = rotY;
    beanBag.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material.name === 'Bean_Bag') {
          child.material.color.setHex(color);
        }
      }
    });

    const rawBox = new THREE.Box3().setFromObject(beanBag);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    beanBag.scale.setScalar(1.1 / Math.max(rawSize.x, rawSize.y, rawSize.z));

    const box = new THREE.Box3().setFromObject(beanBag);
    const center = box.getCenter(new THREE.Vector3());
    beanBag.position.set(x - center.x, y - box.min.y, z - center.z);
    scene.add(beanBag);
  }, undefined, (error) => {
    console.error('Gagal memuat bean bag:', error);
  });
}

loadBeanBag(2.4, dasarLantai1, 7.2, Math.PI - 0.6, 0x76c76a);
loadBeanBag(3.5, dasarLantai1, 7.2, Math.PI, 0xff8da1);
loadBeanBag(4.6, dasarLantai1, 7.2, Math.PI + 0.6, 0x62AEEB);

// Mainan Lego di area kosong lantai dua
gltfLoader.load('../template/toys.glb', (gltf) => {
  const toys = gltf.scene;
  toys.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = true;
    child.receiveShadow = true;
  });

  const rawBox = new THREE.Box3().setFromObject(toys);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  toys.scale.setScalar(1.4 / Math.max(rawSize.x, rawSize.y, rawSize.z));

  const box = new THREE.Box3().setFromObject(toys);
  const center = box.getCenter(new THREE.Vector3());
  toys.position.set(4.3 - center.x, permukaanLantai2 - box.min.y, 2.65 - center.z);
  scene.add(toys);
}, undefined, (error) => {
  console.error('Gagal memuat toys.glb:', error);
});

// Bola basket di atas kasur (tanpa ring basket)
gltfLoader.load('../template/bola basket net.glb', (gltf) => {
  gltf.scene.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  const bolaMesh = gltf.scene.getObjectByName('Sphere');
  if (bolaMesh) {
    const grupBola = new THREE.Group();
    grupBola.add(bolaMesh);
    grupBola.scale.setScalar(0.42);

    const bolaBox = new THREE.Box3().setFromObject(grupBola);
    const bolaCenter = bolaBox.getCenter(new THREE.Vector3());
    // Taruh di atas kasur (kasur berada di x = 1.37)
    grupBola.position.set(
      1.37 - bolaCenter.x,
      permukaanLantai2 + 0.822 - bolaBox.min.y,
      2.15 - bolaCenter.z
    );
    scene.add(grupBola);
  }
});

// Jendela geret (
gltfLoader.load('../template/jendela geret.glb', (gltf) => {
  const jendela = gltf.scene;
  // Lebarkan searah jendela & tarik supaya kebuka
  jendela.scale.set(1.10, 0.46, 0.85);
  jendela.rotation.y = -Math.PI / 2;

  jendela.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  const box = new THREE.Box3().setFromObject(jendela);
  const center = box.getCenter(new THREE.Vector3());
  jendela.position.set(0.02 - box.max.x, (yTop + 0.02) - box.max.y, winZ - center.z);
  scene.add(jendela);
});

// Ceruk jendela
const sillMat = new THREE.MeshStandardMaterial({ color: 0xf7f1e3, roughness: 0.65 });
const sill = new THREE.Mesh(
  new THREE.BoxGeometry(tebalDinding + 0.08, 0.06, winW + 0.14),
  sillMat
);
sill.position.set(-tebalDinding / 2 + 0.06, yBottom + 0.03, winZ);
sill.castShadow = true;
sill.receiveShadow = true;
scene.add(sill);

const revealAtas = new THREE.Mesh(
  new THREE.BoxGeometry(tebalDinding - 0.02, 0.02, winW),
  sillMat
);
revealAtas.position.set(-tebalDinding / 2 + 0.01, yTop - 0.01, winZ);
revealAtas.receiveShadow = true;
scene.add(revealAtas);

[-1, 1].forEach((sisi) => {
  const revealSamping = new THREE.Mesh(
    new THREE.BoxGeometry(tebalDinding - 0.02, yTop - yBottom, 0.02),
    sillMat
  );
  revealSamping.position.set(-tebalDinding / 2 + 0.01, (yBottom + yTop) / 2, winZ + sisi * (winW / 2 - 0.01));
  revealSamping.receiveShadow = true;
  scene.add(revealSamping);
});

const backSkyMat = new THREE.MeshBasicMaterial({ color: 0xfff8e2 });
const backPanel = new THREE.Mesh(
  new THREE.BoxGeometry(0.02, yTop - yBottom, winW),
  [backSkyMat, wallMat, wallMat, wallMat, wallMat, wallMat]
);
backPanel.position.set(-tebalDinding + 0.01, (yBottom + yTop) / 2, winZ);
backPanel.castShadow = false;
backPanel.receiveShadow = false;
scene.add(backPanel);

// SpotLight hangat dari ceruk jendela bagian bawah mengarah turun ke kasur
const windowLight = new THREE.SpotLight(0xffdca8, 13, 12, Math.PI / 3.2, 0.75, 1.0);
windowLight.position.set(-0.14, yBottom + 0.35, winZ);
windowLight.target.position.set(1.5, permukaanLantai2, winZ + 0.1);
windowLight.castShadow = true;
windowLight.shadow.mapSize.set(2048, 2048);
windowLight.shadow.camera.near = 0.03;
windowLight.shadow.camera.far = 10;
windowLight.shadow.bias = -0.0005;
windowLight.shadow.radius = 4;
scene.add(windowLight);
scene.add(windowLight.target);

// Berkas sinar lembut dari bukaan bawah jendela
function buatTeksturSinar() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  const gradY = ctx.createLinearGradient(0, 0, 0, 256);
  gradY.addColorStop(0.0, 'rgba(255, 242, 210, 0.45)');
  gradY.addColorStop(0.55, 'rgba(255, 232, 185, 0.14)');
  gradY.addColorStop(1.0, 'rgba(255, 225, 165, 0.0)');
  ctx.fillStyle = gradY;
  ctx.fillRect(0, 0, 256, 256);

  ctx.globalCompositeOperation = 'destination-in';
  const gradX = ctx.createLinearGradient(0, 0, 256, 0);
  gradX.addColorStop(0.0, 'rgba(0,0,0,0)');
  gradX.addColorStop(0.18, 'rgba(0,0,0,1)');
  gradX.addColorStop(0.82, 'rgba(0,0,0,1)');
  gradX.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradX;
  ctx.fillRect(0, 0, 256, 256);

  return new THREE.CanvasTexture(c);
}

const rayMat = new THREE.MeshBasicMaterial({
  map: buatTeksturSinar(),
  transparent: true,
  opacity: 0.10,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  side: THREE.DoubleSide,
});

const rayGroup = new THREE.Group();
rayGroup.position.set(-0.02, yBottom + 0.36, winZ);
rayGroup.rotation.y = Math.PI / 2;

const panjangSinar = 2.5;
for (let i = 0; i < 4; i++) {
  const rayGeo = new THREE.PlaneGeometry(winW - 0.12, panjangSinar);
  rayGeo.translate(0, -panjangSinar / 2, 0);

  const ray = new THREE.Mesh(rayGeo, rayMat);
  ray.position.set(0, -0.08 * i, 0.04 * i);
  ray.rotation.x = -0.98;
  rayGroup.add(ray);
}
scene.add(rayGroup);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  workoutAnimations.forEach((mixer) => mixer.update(delta));
  controls.update();
  renderer.render(scene, camera);
}
const clock = new THREE.Clock();
animate();
