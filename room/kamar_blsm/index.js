import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/environments/RoomEnvironment.js';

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
camera.position.set(25, 20, 25);

// kontrol kamera 
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableRotate = true;
controls.enablePan = true;
controls.enableZoom = true;
controls.screenSpacePanning = true;
controls.rotateSpeed = 0.8;
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(4, 1.8, 3.8); 
controls.update();

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

scene.add(new THREE.AmbientLight(0xfff8f0, 0.55));

const sun = new THREE.DirectionalLight(0xfffaee, 2.4);
sun.position.set(14, 9, 4);
// matikan bayangan cahaya matahari sementara
// sun.castShadow = true;
// sun.shadow.mapSize.set(2048, 2048);
// sun.shadow.camera.near = 1;
// sun.shadow.camera.far = 60;
// sun.shadow.camera.left = -15;
// sun.shadow.camera.right = 15;
// sun.shadow.camera.top = 15;
// sun.shadow.camera.bottom = -15;
// sun.shadow.bias = -0.0005;
// sun.shadow.normalBias = 0.02;
scene.add(sun);

const fill = new THREE.DirectionalLight(0xddeeff, 0.5);
fill.position.set(-6, 4, -6);
scene.add(fill);

// ukuran dasar ruangan dan lantai 2
const lebar = 8;
const kedalaman = 8;
const tinggi = 4.0;
const tinggiLantai2 = 1.7;
const tebalDinding = 0.18;
const tebalLantai = 0.15;
const tebalLantai2 = tinggiLantai2;

// tekstur lantai kayu
const floorTex = new THREE.TextureLoader().load('../template/CozyInteriors_Models/Patterns/CI_Pattern_17.jpg');
floorTex.wrapS = THREE.RepeatWrapping;
floorTex.wrapT = THREE.RepeatWrapping;
floorTex.repeat.set(lebar / 2);

// material dasar
const floorMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  map: floorTex,
  roughness: 0.5,
});
const wallMat = new THREE.MeshLambertMaterial({ color: 0xFFD1DC });
const baseMat = new THREE.MeshLambertMaterial({ color: 0xd8c3aa });
const whiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

// sisi lantai dan dinding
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

// lantai utama
const lantaiGeo = new THREE.BoxGeometry(lebar, tebalLantai, kedalaman);
const lantai = new THREE.Mesh(lantaiGeo, floorMaterials);
lantai.position.set(lebar / 2, -tebalLantai / 2 + 0.015, kedalaman / 2);
lantai.castShadow = true;
lantai.receiveShadow = true;
scene.add(lantai);

// dinding belakang
const dindingBelakangGeo = new THREE.BoxGeometry(lebar + tebalDinding, tinggi, tebalDinding);
const dindingBelakang = new THREE.Mesh(dindingBelakangGeo, backWallMaterials);
dindingBelakang.position.set(lebar / 2, tinggi / 2, -tebalDinding / 2);
dindingBelakang.castShadow = true;
dindingBelakang.receiveShadow = true;
scene.add(dindingBelakang);

// dinding kiri
const dindingKiriGeo = new THREE.BoxGeometry(tebalDinding, tinggi, kedalaman);
const dindingKiri = new THREE.Mesh(dindingKiriGeo, leftWallMaterials);
dindingKiri.position.set(-tebalDinding / 2, tinggi / 2, kedalaman / 2);
dindingKiri.castShadow = true;
dindingKiri.receiveShadow = true;
scene.add(dindingKiri);

// alas bawah ruangan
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

// lantai 2
const kedalamanKiriL2 = 3.0;
const pusatLengkungX = 4.6;
const radiusLengkungX = 1.9;
const radiusLengkungZ = 1.6;
const lebarTangga = 1.1;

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

// tekstur dan bentuk lantai 2
const lantai2 = new THREE.Mesh(lantai2Geo, [floorMat, wallMat]);
lantai2.position.y = tinggiLantai2;
lantai2.castShadow = true;
lantai2.receiveShadow = true;
scene.add(lantai2);

// tangga
const jumlahTangga = 8;
const panjangTangga = 2.4;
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

// pagar putih 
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

  // pager 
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

// pagar lantai 2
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

// pagar tangga
const jalurPagarTangga = new THREE.LineCurve3(
  new THREE.Vector3(lebarTangga - 0.06, tinggiAnak, kedalamanKiriL2 + panjangTangga - 0.1),
  new THREE.Vector3(lebarTangga - 0.06, tinggiLantai2, kedalamanKiriL2 - 0.06)
);
buatPagarKurva(jalurPagarTangga, 9, true, false);

const gltfLoader = new GLTFLoader();

// princess bed
gltfLoader.load('../template/princess_bed.glb', (gltf) => {
  const bed = gltf.scene;
  let matratzeMesh = null;
  bed.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = true;
    child.receiveShadow = true;
    if (child.material.name === 'Matratze') {
      matratzeMesh = child;
    }
  });

  const rawBox = new THREE.Box3().setFromObject(bed);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  const skala = 2.15 / Math.max(rawSize.x, rawSize.z);
  bed.scale.setScalar(skala);

  const box = new THREE.Box3().setFromObject(bed);
  const center = box.getCenter(new THREE.Vector3());
  bed.position.set(pusatLengkungX - center.x, tinggiLantai2 - box.min.y, 1.15 - center.z);
  scene.add(bed);
  bed.updateMatrixWorld(true);

  const mattressBox = new THREE.Box3().setFromObject(matratzeMesh || bed);
  const mattressSize = mattressBox.getSize(new THREE.Vector3());
  const mattressCenter = mattressBox.getCenter(new THREE.Vector3());
  const mattressTopY = mattressBox.max.y;

  // pillow
  gltfLoader.load('../template/pillows.glb', (gPillow) => {
    const pillow = gPillow.scene;
    pillow.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const pRawBox = new THREE.Box3().setFromObject(pillow);
    const pRawSize = pRawBox.getSize(new THREE.Vector3());
    pillow.scale.setScalar((mattressSize.x * 0.65) / pRawSize.x);

    const pBox = new THREE.Box3().setFromObject(pillow);
    const pCenter = pBox.getCenter(new THREE.Vector3());
    const pDepth = pBox.max.z - pBox.min.z;
    const targetZ = mattressBox.min.z + pDepth * 0.55;
    pillow.position.set(mattressCenter.x - pCenter.x, mattressTopY - pBox.min.y, targetZ - pCenter.z);
    scene.add(pillow);
  });
});

// Drafting table
gltfLoader.load('../template/Drafting_Tables.glb', (gltf) => {
  const dt = gltf.scene;
  const warnaDT = {
    mat18: 0xffffff, 
    mat19: 0xffb6c1, 
    mat20: 0xe6d4be, 
    mat5:  0xff8da1, 
    mat3:  0xffb6c1, 
  };

  dt.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = true;
    child.receiveShadow = true;
    if (warnaDT[child.material.name] !== undefined) {
      child.material.color.setHex(warnaDT[child.material.name]);
    }
  });

  const rawBox = new THREE.Box3().setFromObject(dt);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  const skala = 1.55 / Math.max(rawSize.x, rawSize.z);
  dt.scale.setScalar(skala);
  dt.rotation.y = Math.PI;

  const box = new THREE.Box3().setFromObject(dt);
  const center = box.getCenter(new THREE.Vector3());
  dt.position.set(6.55 - center.x, tinggiLantai2 - box.min.y, 0.8 - center.z);
  scene.add(dt);
});

// fungsi untuk muat file .glb langsung dari folder template/
function loadTemplateGLB(file, x, y, z, rotY = 0, ukuran = 1.5, warnaBaru = {}, textureBaru = {}, matte = false) {
  gltfLoader.load('../template/' + file, (gltf) => {
    const obj = gltf.scene;
    obj.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (textureBaru[child.material.name] !== undefined) {
          child.material.map = textureBaru[child.material.name];
          child.material.color.setHex(0xffffff);
          child.material.needsUpdate = true;
        }
        if (warnaBaru[child.material.name] !== undefined) {
          child.material.color.setHex(warnaBaru[child.material.name]);
        }
        if (matte) {
          child.material.metalness = 0;
          child.material.roughness = 1;
          child.material.envMapIntensity = 0;
        }
      }
    });

    const rawBox = new THREE.Box3().setFromObject(obj);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const skala = ukuran / Math.max(rawSize.x, rawSize.y, rawSize.z);
    obj.scale.setScalar(skala);
    obj.rotation.y = rotY;

    const box = new THREE.Box3().setFromObject(obj);
    const center = box.getCenter(new THREE.Vector3());
    obj.position.set(x - center.x, y - box.min.y, z - center.z);
    scene.add(obj);
  });
}

// Load powerpuff to canvas
const ppgCanvasTex = new THREE.TextureLoader().load('ppg_canvas.jpg');
ppgCanvasTex.colorSpace = THREE.SRGBColorSpace;
ppgCanvasTex.flipY = true;
gltfLoader.load('../template/Canvas.glb', (gltf) => {
  const obj = gltf.scene;
  obj.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = true;
    child.receiveShadow = true;
    if (child.material.name === 'Material.003') {
      child.material.color.setHex(0xe6d4be);
    }
    if (child.material.name === 'Material.034') {
      // powerpuff canvas
      const pos = child.geometry.attributes.position;
      const box = new THREE.Box3().setFromBufferAttribute(pos);
      const uvs = new Float32Array(pos.count * 2);
      const spanY = box.max.y - box.min.y || 1;
      const spanZ = box.max.z - box.min.z || 1;
      for (let i = 0; i < pos.count; i++) {
        uvs[i * 2] = 1 - (pos.getY(i) - box.min.y) / spanY;
        uvs[i * 2 + 1] = (pos.getZ(i) - box.min.z) / spanZ;
      }
      child.geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      child.material.map = ppgCanvasTex;
      child.material.color.setHex(0xffffff);
      child.material.needsUpdate = true;
    }
  });

  const rawBox = new THREE.Box3().setFromObject(obj);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  const skala = 1.1 / Math.max(rawSize.x, rawSize.y, rawSize.z);
  obj.scale.setScalar(skala);
  obj.rotation.y = 0;

  const box = new THREE.Box3().setFromObject(obj);
  const center = box.getCenter(new THREE.Vector3());
  obj.position.set(7.65 - center.x, tinggiLantai2 - box.min.y, 1.75 - center.z);
  scene.add(obj);
});

// meja rias
loadTemplateGLB('luxury_makeup__table_design.glb', 3.05, tinggiLantai2, 0.45, 0, 1.4);

// standing mirror
loadTemplateGLB('standing_mirror.glb', 2.25, tinggiLantai2, 0.35, 0, 1.35);

// polaroid
loadTemplateGLB('Polaroids by Jarlan Perez - 6BgcoF0LL6y.glb', 6.55, tinggiLantai2 + 1.0, 0.06, -Math.PI / 2, 0.9);

// Kursi meja rias
loadTemplateGLB('Chair by Quaternius - kLViSk9EhX.glb', 3.05, tinggiLantai2, 1.15, Math.PI, 0.75, {
  Wood: 0xff8da1,
  Cushing: 0xffffff,
});

// kursi depan kasur
loadTemplateGLB('kursi kamar.glb', pusatLengkungX, tinggiLantai2, 2.55, 0, 1.35, {
  root_0: 0xffffff,
  root_1: 0xffffff,
  root_2: 0xffffff,
  root_3: 0xffffff,
  root_4: 0xffffff,
});

// TV
const tvX = pusatLengkungX;
const tvY = 0.80;
const tvZ = 4.66;
loadTemplateGLB('Screen TV.glb', tvX, tvY, tvZ, 0, 1.45);

// bean bag
loadTemplateGLB('Kursi_ruang tengah .glb', 3.60, 0, 6.95, Math.PI - 0.55, 1.1, {
  Bean_Bag: 0x76c76a,
});
loadTemplateGLB('Kursi_ruang tengah .glb', pusatLengkungX, 0, 7.50, Math.PI, 1.1, {
  Bean_Bag: 0xff8da1,
});
loadTemplateGLB('Kursi_ruang tengah .glb', 5.60, 0, 6.95, Math.PI + 0.55, 1.1, {
  Bean_Bag: 0x62AEEB,
});

// kulkas
loadTemplateGLB('fridge.glb', 7.25, 0, 3.45, 0, 1.55);

// karpet lantai 1
gltfLoader.load('../template/rugs_pack.glb', (gltf) => {
  const rugs = gltf.scene;
  const yangDihapus = [];
  rugs.traverse((child) => {
    if (child.name.startsWith('Round')) {
      yangDihapus.push(child);
    } else if (child.isMesh) {
      child.receiveShadow = true;
    }
  });
  yangDihapus.forEach((node) => node.parent?.remove(node));

  const rawBox = new THREE.Box3().setFromObject(rugs);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  const skala = 3.2 / Math.max(rawSize.x, rawSize.y, rawSize.z);
  rugs.scale.setScalar(skala);

  const box = new THREE.Box3().setFromObject(rugs);
  const center = box.getCenter(new THREE.Vector3());
  rugs.position.set(pusatLengkungX - center.x, 0.01 - box.min.y, 6.3 - center.z);
  scene.add(rugs);
});

// meja depan tv
gltfLoader.load('../template/Table Large Circular by CreativeTrio - aG6qYcqcI0.glb', (gltf) => {
  const meja = gltf.scene;
  meja.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = true;
    child.receiveShadow = true;
    child.material.map = null;
    child.material.color.setHex(0xffb6c1);
    child.material.metalness = 0;
    child.material.roughness = 1;
    child.material.envMapIntensity = 0;
    child.material.needsUpdate = true;
  });

  const rawBox = new THREE.Box3().setFromObject(meja);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  meja.scale.setScalar(1.5 / Math.max(rawSize.x, rawSize.y, rawSize.z));

  const box = new THREE.Box3().setFromObject(meja);
  const center = box.getCenter(new THREE.Vector3());
  meja.position.set(pusatLengkungX - center.x, 0 - box.min.y, 6.05 - center.z);
  scene.add(meja);

  const tableTopY = new THREE.Box3().setFromObject(meja).max.y;

  // PS3
  loadTemplateGLB('PS3 Slim by mason - 7n7w9AvZSKP.glb', pusatLengkungX - 0.32, tableTopY, 5.85, 0.25, 0.80);

  // Pizza & pizza box
  loadTemplateGLB('Pizza Box by Kenney - PSqXX0pj5o.glb', pusatLengkungX + 0.28, tableTopY, 6.20, -0.35, 0.55);
  loadTemplateGLB('Pizza by Lyle Entwistle - a_MxQCzFhNF.glb', pusatLengkungX + 0.28, tableTopY + 0.02, 6.20, -0.35, 0.42);

  // Sushi
  loadTemplateGLB('SUSHI .glb', pusatLengkungX - 0.22, tableTopY, 6.32, 0.4, 0.75);
});

// karpet lantai 2
loadTemplateGLB('Carpet.glb', pusatLengkungX, tinggiLantai2 + 0.01, 2.8, 0, 2.0, {
  carpet: 0xffb6c1,
  carpetDarker: 0xff8da1,
});

// lemari lantai 2
loadTemplateGLB('wardrobe.glb', 0.85, tinggiLantai2, 0.60, Math.PI / 2, 2.0);

//AC
gltfLoader.load('../template/AC.glb', (gltf) => {
  const ac = gltf.scene;
  ac.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = true;
    child.receiveShadow = true;
    child.material = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.05,
      roughness: 0.4,
    });
  });

  const rawBox = new THREE.Box3().setFromObject(ac);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  ac.scale.setScalar(1.7 / Math.max(rawSize.x, rawSize.y, rawSize.z));
  ac.rotation.y = Math.PI / 2;

  const box = new THREE.Box3().setFromObject(ac);
  const center = box.getCenter(new THREE.Vector3());
  ac.position.set(0.18 - center.x, tinggiLantai2 + 1.3 - box.min.y, 6 - center.z);
  scene.add(ac);
});

// rak buku
loadTemplateGLB('Bookcase with Books.glb', 1.95, 0, 3.15, 0, 1.5, {
  Wood1: 0xffffff,
  Wood2: 0xffffff,
  DarkWood: 0xffffff,
});

// step stool 
loadTemplateGLB('step_stool.glb', 2.05, 0, 3.70, 0.3, 0.45, {
  'Material.003': 0xffb6c1,
}, {
  'Material.003': null,
}, true);

// Alat lukis dari
gltfLoader.load('../template/painting_prop_set.glb', (gltf) => {
  const propSet = gltf.scene;
  const yangDihapus = [];
  propSet.traverse((child) => {
    if (child.name === 'Canvas' || child.name === 'EaselMerged') {
      yangDihapus.push(child);
    } else if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  yangDihapus.forEach((node) => node.parent?.remove(node));

  const rawBox = new THREE.Box3().setFromObject(propSet);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  const skala = 1.0 / Math.max(rawSize.x, rawSize.y, rawSize.z);
  propSet.scale.setScalar(skala);
  propSet.rotation.y = -0.3 - Math.PI / 2;

  const box = new THREE.Box3().setFromObject(propSet);
  const center = box.getCenter(new THREE.Vector3());
  propSet.position.set(7.15 - center.x, tinggiLantai2 - box.min.y, 1.75 - center.z);
  scene.add(propSet);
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
