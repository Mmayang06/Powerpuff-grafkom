import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/geometries/RoundedBoxGeometry.js';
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
camera.position.set(29.5, 23.5, 29.5);

// posisikan ruangan di dalam area atas-kanan (bebas dari guide kiri atas & card furnitur bawah)
function updateCameraViewOffset() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.setViewOffset(w, h, -w * 0.12, h * 0.16, w, h);
}
updateCameraViewOffset();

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
const tinggiAlas = 0.65;

// papan lantai kayu polos tanpa tekstur (disamakan gaya room bbl dengan warna #FBF4EB)
const jumlahPapan = 8;
const celah = 0.03;
const lebarPapan = (kedalaman - celah * (jumlahPapan - 1)) / jumlahPapan;
const tinggiPapan = 0.16;

// material dasar (lantai 1, lantai 2, & tangga memakai warna #FBF4EB)
const plankMat = new THREE.MeshStandardMaterial({
  color: 0xFBF4EB,
  roughness: 0.72,
});
const wallTexLoader = new THREE.TextureLoader();
const wallTex = wallTexLoader.load('./backroundDinding_blsm.png', (loaded) => {
  // potong tepi ke-5 agar pola garis vertikal menyambung mulus saat diulang
  const img = loaded.image;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.width * 0.8));
  c.height = img.height;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, c.width, c.height, 0, 0, c.width, c.height);
  wallTex.image = c;
  wallTex.wrapS = THREE.RepeatWrapping;
  wallTex.wrapT = THREE.RepeatWrapping;
  wallTex.repeat.set(5, 1);
  wallTex.colorSpace = THREE.SRGBColorSpace;
  wallTex.needsUpdate = true;
});
wallTex.colorSpace = THREE.SRGBColorSpace;

const wallMat = new THREE.MeshLambertMaterial({ color: 0xFFD1DC });
const wallInnerMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  map: wallTex,
  roughness: 0.88,
});
const baseMat = new THREE.MeshStandardMaterial({ color: 0xE4BEAE, roughness: 0.85 });
const wallTrimMat = new THREE.MeshStandardMaterial({ color: 0xE4BEAE, roughness: 0.72 });
const whiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

const backWallMaterials = [
  wallMat,
  wallMat,
  wallMat,
  wallMat,
  wallInnerMat, // sisi dalam dinding belakang
  wallMat,
];

// lantai utama (papan kayu berjajar warna polos)
const plankGeo = new RoundedBoxGeometry(lebar, tinggiPapan, lebarPapan, 3, 0.06);
for (let i = 0; i < jumlahPapan; i++) {
  const papan = new THREE.Mesh(plankGeo, plankMat);
  const posZ = lebarPapan / 2 + i * (lebarPapan + celah);
  papan.position.set(lebar / 2, -tinggiPapan / 2 + 0.015, posZ);
  papan.castShadow = true;
  papan.receiveShadow = true;
  scene.add(papan);
}

// dinding belakang
const totalTinggiDinding = tinggi + tinggiAlas;
const dindingBelakangGeo = new THREE.BoxGeometry(lebar + tebalDinding, totalTinggiDinding, tebalDinding);
const dindingBelakang = new THREE.Mesh(dindingBelakangGeo, backWallMaterials);
dindingBelakang.position.set(lebar / 2 - tebalDinding / 2, (tinggi - tinggiAlas) / 2, -tebalDinding / 2);
dindingBelakang.castShadow = true;
dindingBelakang.receiveShadow = true;
scene.add(dindingBelakang);

// dinding kiri (berlubang di z = 6 untuk jendela di bawah AC)
const shapeDindingKiri = new THREE.Shape();
shapeDindingKiri.moveTo(0, 0);
shapeDindingKiri.lineTo(kedalaman, 0);
shapeDindingKiri.lineTo(kedalaman, totalTinggiDinding);
shapeDindingKiri.lineTo(0, totalTinggiDinding);
shapeDindingKiri.closePath();

const lubangJendela = new THREE.Path();
lubangJendela.moveTo(kedalaman - 6.55, 1.64 + tinggiAlas);
lubangJendela.lineTo(kedalaman - 5.45, 1.64 + tinggiAlas);
lubangJendela.lineTo(kedalaman - 5.45, 3.03 + tinggiAlas);
lubangJendela.lineTo(kedalaman - 6.55, 3.03 + tinggiAlas);
lubangJendela.closePath();
shapeDindingKiri.holes.push(lubangJendela);

const dindingKiriGeo = new THREE.ExtrudeGeometry(shapeDindingKiri, { depth: tebalDinding, bevelEnabled: false });
{
  const pos = dindingKiriGeo.attributes.position;
  const norm = dindingKiriGeo.attributes.normal;
  const uv = dindingKiriGeo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) / kedalaman, (pos.getY(i) - tinggiAlas) / tinggi);
  }
  uv.needsUpdate = true;

  dindingKiriGeo.clearGroups();
  const triCount = pos.count / 3;
  for (let t = 0; t < triCount; t++) {
    const nz = norm.getZ(t * 3);
    dindingKiriGeo.addGroup(t * 3, 3, nz > 0.9 ? 0 : 1);
  }
}
const dindingKiri = new THREE.Mesh(dindingKiriGeo, [wallInnerMat, wallMat]);
dindingKiri.rotation.y = Math.PI / 2;
dindingKiri.position.set(-tebalDinding, -tinggiAlas, kedalaman);
dindingKiri.castShadow = true;
dindingKiri.receiveShadow = true;
scene.add(dindingKiri);

// list atas dinding (samakan dengan room_bbl & room_btc)
const tinggiList = 0.14;
const lebarList = tebalDinding + 0.07;

const listBelakang = new THREE.Mesh(
  new RoundedBoxGeometry(lebar + lebarList, tinggiList, lebarList, 3, 0.035),
  wallTrimMat
);
listBelakang.position.set(lebar / 2 - tebalDinding / 2, tinggi + tinggiList / 2 - 0.01, -tebalDinding / 2);
listBelakang.castShadow = true;
listBelakang.receiveShadow = true;
scene.add(listBelakang);

const listKiri = new THREE.Mesh(
  new RoundedBoxGeometry(lebarList, tinggiList, kedalaman + lebarList / 2, 3, 0.035),
  wallTrimMat
);
listKiri.position.set(-tebalDinding / 2, tinggi + tinggiList / 2 - 0.01, kedalaman / 2 - lebarList / 4 + 0.03);
listKiri.castShadow = true;
listKiri.receiveShadow = true;
scene.add(listKiri);

// alas bawah ruangan (rata di bawah papan lantai seperti room_bbl & room_btc)
const tinggiPlinth = tinggiAlas - (tinggiPapan - 0.015);
const alasGeo = new THREE.BoxGeometry(lebar - 0.04, tinggiPlinth, kedalaman - 0.04);
const alas = new THREE.Mesh(alasGeo, baseMat);
alas.position.set(
  (lebar - 0.04) / 2,
  -(tinggiPapan - 0.015) - tinggiPlinth / 2,
  (kedalaman - 0.04) / 2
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

const tebalPapanL2 = 0.08;
const lantai2Geo = new THREE.ExtrudeGeometry(bentukLantai2, {
  depth: tebalLantai2 - tebalPapanL2,
  bevelEnabled: false,
  curveSegments: 32,
});
lantai2Geo.rotateX(Math.PI / 2);

// badan dinding pink lantai 2
const lantai2 = new THREE.Mesh(lantai2Geo, wallMat);
lantai2.position.y = tinggiLantai2 - tebalPapanL2;
lantai2.castShadow = true;
lantai2.receiveShadow = true;
scene.add(lantai2);

// papan kayu lantai 2 disamakan ukuran, celah, & teksturnya dengan lantai 1
function batasXLantai2(z) {
  if (z <= kedalamanKiriL2) return [0, lebar];
  const t = Math.min(1, (z - kedalamanKiriL2) / radiusLengkungZ);
  const dx = radiusLengkungX * Math.sqrt(Math.max(0, 1 - t * t));
  return [pusatLengkungX - dx, pusatLengkungX + dx];
}

const zMaksL2 = kedalamanKiriL2 + radiusLengkungZ;
for (let i = 0; i < jumlahPapan; i++) {
  const zA = i * (lebarPapan + celah);
  const zB = zA + lebarPapan;
  if (zA >= zMaksL2) break;

  if (zB <= kedalamanKiriL2) {
    const pGeo = new RoundedBoxGeometry(lebar, tebalPapanL2, lebarPapan, 3, 0.04);
    const papanL2 = new THREE.Mesh(pGeo, plankMat);
    papanL2.position.set(lebar / 2, tinggiLantai2 - tebalPapanL2 / 2, (zA + zB) / 2);
    papanL2.castShadow = true;
    papanL2.receiveShadow = true;
    scene.add(papanL2);
  } else {
    const zEnd = Math.min(zB, zMaksL2);
    const zSamples = [zA];
    if (zA < kedalamanKiriL2 && zEnd > kedalamanKiriL2) {
      zSamples.push(kedalamanKiriL2, kedalamanKiriL2 + 0.0001);
    }
    const stepStart = Math.max(zA, kedalamanKiriL2);
    for (let s = 1; s <= 24; s++) {
      zSamples.push(stepStart + ((zEnd - stepStart) * s) / 24);
    }

    const pShape = new THREE.Shape();
    const [xL0] = batasXLantai2(zSamples[0]);
    pShape.moveTo(xL0, -zSamples[0]);
    for (let s = 1; s < zSamples.length; s++) {
      pShape.lineTo(batasXLantai2(zSamples[s])[0], -zSamples[s]);
    }
    for (let s = zSamples.length - 1; s >= 0; s--) {
      pShape.lineTo(batasXLantai2(zSamples[s])[1], -zSamples[s]);
    }
    pShape.closePath();

    const pGeo = new THREE.ExtrudeGeometry(pShape, { depth: tebalPapanL2, bevelEnabled: false });
    pGeo.rotateX(-Math.PI / 2);

    const papanL2 = new THREE.Mesh(pGeo, plankMat);
    papanL2.position.y = tinggiLantai2 - tebalPapanL2;
    papanL2.castShadow = true;
    papanL2.receiveShadow = true;
    scene.add(papanL2);
  }
}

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
  const pijakan = new THREE.Mesh(new THREE.BoxGeometry(lebarTangga + 0.02, tebalPijakan, dalamAnak + 0.03), plankMat);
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

// animasi ringan (pengganti anime.js) untuk efek keluar dari kotak & angkat/lepas furniture
const activeTweens = [];
function animateObjProp(obj, prop, toVec, durationMs = 220, elastic = false) {
  for (let i = activeTweens.length - 1; i >= 0; i--) {
    if (activeTweens[i].obj === obj && activeTweens[i].prop === prop) {
      activeTweens.splice(i, 1);
    }
  }
  activeTweens.push({
    obj,
    prop,
    from: obj[prop].clone(),
    to: toVec.clone(),
    start: performance.now(),
    duration: durationMs,
    elastic,
  });
}

// Furniture drag-and-drop (logika diambil dari kamar_bbl)
const draggableRaycaster = new THREE.Raycaster();
const dragPointer = new THREE.Vector2();
const dragPlane = new THREE.Plane();
const dragIntersection = new THREE.Vector3();
let activeDrag = null;
let hoveredModel = null;
const draggableRoots = new WeakMap();

function registerDraggableModel(model, level = 'floor') {
  model.userData.draggable = true;
  model.userData.dragLevel = level;
  draggableRoots.set(model, model);
  model.traverse((child) => {
    if (child.isMesh) draggableRoots.set(child, model);
  });
  return model;
}

function findDraggableRoot(object) {
  let current = object;
  while (current) {
    if (draggableRoots.has(current)) return draggableRoots.get(current);
    current = current.parent;
  }
  return null;
}

function updateDragPointer(event) {
  const rect = canvas.getBoundingClientRect();
  dragPointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  dragPointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  draggableRaycaster.setFromCamera(dragPointer, camera);
}

canvas.addEventListener('pointerdown', (event) => {
  if (pendingPlacement) {
    if (event.button === 0) {
      event.preventDefault();
      event.stopImmediatePropagation();
      placePendingAtPointer(event);
    } else if (event.button === 2) {
      event.preventDefault();
      event.stopImmediatePropagation();
      cancelPendingPlacement();
    }
    return;
  }
}, true);

canvas.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || pendingPlacement) return;
  updateDragPointer(event);
  const hits = draggableRaycaster.intersectObjects(scene.children, true);
  const hit = hits.find((item) => findDraggableRoot(item.object));
  if (!hit) return;

  const model = findDraggableRoot(hit.object);
  const level = model.userData.dragLevel || 'floor';
  const modelWorldPosition = new THREE.Vector3();
  model.getWorldPosition(modelWorldPosition);
  const floorY = modelWorldPosition.y;
  dragPlane.set(new THREE.Vector3(0, 1, 0), -floorY);

  if (!draggableRaycaster.ray.intersectPlane(dragPlane, dragIntersection)) return;

  activeDrag = {
    model,
    level,
    offset: modelWorldPosition.clone().sub(dragIntersection),
    verticalStartY: event.clientY,
    modelStartY: model.position.y,
  };
  if (!model.userData.originalScale) {
    model.userData.originalScale = model.scale.clone();
  }
  const orig = model.userData.originalScale;
  animateObjProp(model, 'scale', new THREE.Vector3(orig.x * 1.05, orig.y * 1.05, orig.z * 1.05), 160, false);
  controls.enabled = false;
  canvas.setPointerCapture(event.pointerId);
  event.preventDefault();
});

canvas.addEventListener('pointermove', (event) => {
  updateDragPointer(event);
  if (!activeDrag) {
    const hits = draggableRaycaster.intersectObjects(scene.children, true);
    const hit = hits.find((item) => findDraggableRoot(item.object));
    hoveredModel = hit ? findDraggableRoot(hit.object) : null;
    canvas.style.cursor = hoveredModel ? 'grab' : '';
    return;
  }

  if (event.shiftKey) {
    const { model, level, verticalStartY, modelStartY } = activeDrag;
    const minY = level === 'loft' ? tinggiLantai2 : 0;
    model.position.y = THREE.MathUtils.clamp(
      modelStartY - (event.clientY - verticalStartY) * 0.05,
      minY,
      tinggi + 2
    );
    model.updateMatrixWorld(true);
    event.preventDefault();
    return;
  }

  if (!draggableRaycaster.ray.intersectPlane(dragPlane, dragIntersection)) return;

  const { model, offset } = activeDrag;
  const target = dragIntersection.clone().add(offset);
  model.position.x = THREE.MathUtils.clamp(target.x, 0.3, lebar - 0.3);
  model.position.z = THREE.MathUtils.clamp(target.z, 0.3, kedalaman - 0.3);
  model.updateMatrixWorld(true);
  event.preventDefault();
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && pendingPlacement) {
    cancelPendingPlacement();
    event.preventDefault();
    return;
  }
  const model = pendingPlacement ? pendingPlacement.previewObj : (activeDrag ? activeDrag.model : hoveredModel);
  if (!model) return;

  const level = model.userData.dragLevel || 'floor';
  const minY = level === 'loft' ? tinggiLantai2 : 0;
  const rotationStep = THREE.MathUtils.degToRad(15);
  const key = event.key.toLowerCase();

  if (key === 'q') model.rotation.y -= rotationStep;
  else if (key === 'e') model.rotation.y += rotationStep;
  else if (key === 'r') model.position.y = THREE.MathUtils.clamp(model.position.y + 0.25, minY, tinggi + 2);
  else if (key === 'f') model.position.y = THREE.MathUtils.clamp(model.position.y - 0.25, minY, tinggi + 2);
  else return;

  model.updateMatrixWorld(true);
  event.preventDefault();
});

function endFurnitureDrag(event) {
  if (!activeDrag) return;
  const { model } = activeDrag;
  const orig = model.userData.originalScale || new THREE.Vector3(1, 1, 1);
  animateObjProp(model, 'scale', orig, 220, true);
  activeDrag = null;
  controls.enabled = true;
  if (event && canvas.hasPointerCapture(event.pointerId)) {
    canvas.releasePointerCapture(event.pointerId);
  }
}

canvas.addEventListener('pointerup', endFurnitureDrag);
canvas.addEventListener('pointercancel', endFurnitureDrag);

// kotak inventori 2D di pojok kiri bawah (pakai panah < >, tanpa scrollbar, klik item untuk keluar ke kamar)
const overlayBox = document.getElementById('overlay-box');
const inventoryTray = document.getElementById('inventory-tray');
const trayPrevBtn = document.getElementById('tray-prev');
const trayNextBtn = document.getElementById('tray-next');
let trayDidDrag = false;

function updateTrayArrows() {
  if (!inventoryTray || !trayPrevBtn || !trayNextBtn) return;
  const maxScroll = inventoryTray.scrollWidth - inventoryTray.clientWidth;
  trayPrevBtn.classList.toggle('hidden', inventoryTray.scrollLeft <= 2);
  trayNextBtn.classList.toggle('hidden', maxScroll <= 2 || inventoryTray.scrollLeft >= maxScroll - 2);
}

if (inventoryTray) {
  let isDraggingTray = false;
  let startX = 0;
  let startScrollLeft = 0;

  inventoryTray.addEventListener('pointerdown', (e) => {
    isDraggingTray = true;
    trayDidDrag = false;
    startX = e.clientX;
    startScrollLeft = inventoryTray.scrollLeft;
    inventoryTray.style.scrollBehavior = 'auto';
    e.stopPropagation();
  });
  window.addEventListener('pointermove', (e) => {
    if (!isDraggingTray) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 6) trayDidDrag = true;
    if (trayDidDrag) {
      inventoryTray.scrollLeft = startScrollLeft - dx;
      updateTrayArrows();
    }
  });
  const endTrayDrag = () => {
    if (!isDraggingTray) return;
    isDraggingTray = false;
    inventoryTray.style.scrollBehavior = 'smooth';
    updateTrayArrows();
  };
  window.addEventListener('pointerup', endTrayDrag);
  window.addEventListener('pointercancel', endTrayDrag);

  inventoryTray.addEventListener('scroll', updateTrayArrows);
  (overlayBox || inventoryTray).addEventListener('wheel', (e) => {
    e.preventDefault();
    e.stopPropagation();
    inventoryTray.scrollLeft += e.deltaY + e.deltaX;
    updateTrayArrows();
  }, { passive: false });

  trayPrevBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    inventoryTray.scrollBy({ left: -Math.max(220, inventoryTray.clientWidth * 0.7), behavior: 'smooth' });
  });
  trayNextBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    inventoryTray.scrollBy({ left: Math.max(220, inventoryTray.clientWidth * 0.7), behavior: 'smooth' });
  });
}

const cursorPreview = document.getElementById('cursor-preview');
if (cursorPreview) cursorPreview.style.display = 'none';
let pendingPlacement = null;

const loftPlacementPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -tinggiLantai2);
const floorPlacementPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function getPlacementPoint(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  dragPointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  dragPointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  draggableRaycaster.setFromCamera(dragPointer, camera);

  const hitPoint = new THREE.Vector3();
  if (draggableRaycaster.ray.intersectPlane(loftPlacementPlane, hitPoint)) {
    if (hitPoint.z >= 0.25 && hitPoint.z <= zMaksL2 - 0.1) {
      const [xMin, xMax] = batasXLantai2(hitPoint.z);
      if (hitPoint.x >= xMin + 0.2 && hitPoint.x <= xMax - 0.2) {
        return {
          x: THREE.MathUtils.clamp(hitPoint.x, 0.3, lebar - 0.3),
          y: tinggiLantai2 + 0.01,
          z: THREE.MathUtils.clamp(hitPoint.z, 0.3, zMaksL2 - 0.15),
          level: 'loft',
        };
      }
    }
  }
  if (draggableRaycaster.ray.intersectPlane(floorPlacementPlane, hitPoint)) {
    return {
      x: THREE.MathUtils.clamp(hitPoint.x, 0.3, lebar - 0.3),
      y: 0.01,
      z: THREE.MathUtils.clamp(hitPoint.z, 0.3, kedalaman - 0.3),
      level: 'floor',
    };
  }
  return { x: 4.0, y: 0.01, z: 5.5, level: 'floor' };
}

function cancelPendingPlacement() {
  if (!pendingPlacement) return;
  if (pendingPlacement.previewObj) {
    scene.remove(pendingPlacement.previewObj);
  }
  pendingPlacement.itemEl.style.display = '';
  pendingPlacement = null;
  canvas.style.cursor = '';
  requestAnimationFrame(updateTrayArrows);
}

function pickUpFromInventory(itemEl, _imgEl, keepLocalPos, clientX, clientY) {
  if (pendingPlacement) cancelPendingPlacement();
  const sourceObj = itemEl._spawnSource;
  if (!sourceObj) return;

  itemEl.style.display = 'none';
  requestAnimationFrame(updateTrayArrows);

  // buat clone 3D ukuran asli kamar yang langsung mengikuti kursor
  const clone = sourceObj.clone(true);
  if (!keepLocalPos) clone.position.set(0, 0, 0);
  clone.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(clone);
  const center = box.getCenter(new THREE.Vector3());
  clone.position.x -= center.x;
  clone.position.y -= box.min.y;
  clone.position.z -= center.z;

  const previewObj = new THREE.Group();
  previewObj.add(clone);
  previewObj.userData.originalScale = new THREE.Vector3(1, 1, 1);

  const pos = getPlacementPoint(clientX, clientY);
  previewObj.position.set(pos.x, pos.y + 0.06, pos.z);
  scene.add(previewObj);

  pendingPlacement = { itemEl, keepLocalPos, previewObj, level: pos.level };
  canvas.style.cursor = 'grabbing';
}

window.addEventListener('pointermove', (e) => {
  if (!pendingPlacement?.previewObj) return;
  const pos = getPlacementPoint(e.clientX, e.clientY);
  pendingPlacement.previewObj.position.set(pos.x, pos.y + 0.06, pos.z);
  pendingPlacement.level = pos.level;
  pendingPlacement.previewObj.updateMatrixWorld(true);
});

function placePendingAtPointer(event) {
  if (!pendingPlacement) return;
  const { itemEl, previewObj } = pendingPlacement;
  const pos = getPlacementPoint(event.clientX, event.clientY);

  previewObj.position.set(pos.x, pos.y, pos.z);
  previewObj.updateMatrixWorld(true);
  registerDraggableModel(previewObj, pos.level);
  animateObjProp(previewObj, 'scale', new THREE.Vector3(1, 1, 1), 220, true);

  itemEl.remove();
  pendingPlacement = null;
  canvas.style.cursor = '';
  requestAnimationFrame(updateTrayArrows);
}

// offscreen renderer tunggal untuk merender preview 3D setiap benda ke kotak 2D
const thumbRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
thumbRenderer.setSize(320, 320);
thumbRenderer.outputColorSpace = THREE.SRGBColorSpace;
thumbRenderer.setClearColor(0x000000, 0);

const thumbScene = new THREE.Scene();
thumbScene.add(new THREE.AmbientLight(0xfff8f0, 0.95));
const thumbKey = new THREE.DirectionalLight(0xfffaee, 2.0);
thumbKey.position.set(5, 8, 6);
thumbScene.add(thumbKey);
const thumbFill = new THREE.DirectionalLight(0xddeeff, 0.7);
thumbFill.position.set(-5, 4, -4);
thumbScene.add(thumbFill);

const thumbCamera = new THREE.PerspectiveCamera(32, 1, 0.05, 100);

function renderThumbDataURL(sourceObj, extraRotY = 0, keepLocalPos = false, zoomFactor = 1) {
  const clone = sourceObj.clone(true);
  if (!keepLocalPos) clone.position.set(0, 0, 0);
  if (extraRotY) clone.rotation.y += extraRotY;
  clone.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(clone);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z) || 1;

  const holder = new THREE.Group();
  clone.position.sub(center);
  holder.add(clone);
  thumbScene.add(holder);

  const fovRad = THREE.MathUtils.degToRad(thumbCamera.fov);
  const dist = ((maxDim / 2) / Math.tan(fovRad / 2) * 1.42) / (zoomFactor || 1);
  thumbCamera.position.set(dist * 0.72, dist * 0.52, dist * 0.92);
  thumbCamera.lookAt(0, 0, 0);
  thumbCamera.near = Math.max(0.01, dist * 0.05);
  thumbCamera.far = dist * 10;
  thumbCamera.updateProjectionMatrix();

  thumbRenderer.render(thumbScene, thumbCamera);
  const dataURL = thumbRenderer.domElement.toDataURL('image/png');
  thumbScene.remove(holder);
  return dataURL;
}

function addToInventoryTray(label, sourceObj, extraRotY = 0, keepLocalPos = false, thumbSourceObj = null, zoomFactor = 1) {
  if (!inventoryTray) return null;
  const item = document.createElement('div');
  item.className = 'inv-item';
  item.title = `${label} (klik untuk ambil & taruh di kamar)`;
  item._spawnSource = sourceObj;

  const img = document.createElement('img');
  img.alt = label;
  img.draggable = false;
  img.src = renderThumbDataURL(thumbSourceObj || sourceObj, extraRotY, keepLocalPos, zoomFactor);

  const text = document.createElement('span');
  text.className = 'inv-label';
  text.textContent = label;

  item.addEventListener('click', (e) => {
    e.stopPropagation();
    if (trayDidDrag) return;
    pickUpFromInventory(item, img, keepLocalPos, e.clientX, e.clientY);
  });

  item.append(img, text);
  inventoryTray.appendChild(item);
  requestAnimationFrame(updateTrayArrows);
  return { item, img };
}

function buildCompactThumbGroup(objs, spread = 1) {
  const group = new THREE.Group();
  const rawCombined = new THREE.Group();
  objs.forEach((o) => rawCombined.add(o.clone(true)));
  rawCombined.updateMatrixWorld(true);
  const c = new THREE.Box3().setFromObject(rawCombined).getCenter(new THREE.Vector3());

  objs.forEach((o) => {
    const cl = o.clone(true);
    if (spread !== 1) {
      cl.position.x = c.x + (cl.position.x - c.x) * spread;
      cl.position.z = c.z + (cl.position.z - c.z) * spread;
    }
    group.add(cl);
  });
  return group;
}

// gabungkan beberapa benda yang saling berkaitan menjadi 1 item preview di kotak 2D
const inventoryGroups = new Map();
function addToInventoryGroup(groupKey, label, expectedCount, obj, thumbZoom = 1, compactSpread = 1) {
  if (!inventoryTray) return;
  if (!inventoryGroups.has(groupKey)) {
    inventoryGroups.set(groupKey, { label, expectedCount, objs: [], entry: null, combined: null, thumbZoom, compactSpread });
  }
  const g = inventoryGroups.get(groupKey);
  g.objs.push(obj);
  if (g.objs.length === g.expectedCount) {
    const combined = new THREE.Group();
    g.objs.forEach((o) => combined.add(o.clone(true)));
    g.combined = combined;
    const thumbObj = g.compactSpread !== 1 ? buildCompactThumbGroup(g.objs, g.compactSpread) : combined;
    g.entry = addToInventoryTray(g.label, combined, 0, true, thumbObj, g.thumbZoom);
  }
}
function refreshInventoryGroup(groupKey) {
  const g = inventoryGroups.get(groupKey);
  if (!g || !g.entry || g.objs.length < g.expectedCount) return;
  const combined = new THREE.Group();
  g.objs.forEach((o) => combined.add(o.clone(true)));
  g.combined = combined;
  g.entry.item._spawnSource = combined;
  const thumbObj = g.compactSpread !== 1 ? buildCompactThumbGroup(g.objs, g.compactSpread) : combined;
  g.entry.img.src = renderThumbDataURL(thumbObj, 0, true, g.thumbZoom);
}

// manggil template kids_bedroom dengan warna disesuaikan tema kamar Blossom (putih & pink pastel), matte
gltfLoader.load('../template/kids_bedroom.glb', (gltf) => {
  const bed = gltf.scene;
  const warnaKidsBed = {
    M_7____c: 0xffffff, // rangka & headboard putih
    M_7_Mat3d66_1155616_29_8705: 0xffffff, // bantal belakang putih
    M_7_Mat3d66_1155616_33_920: 0xffd1dc, // bantal tengah pink muda
    M_7_Mat3d66_1155616_108_8725: 0xff8da1, // bantal kecil depan pink cerah
    M_7_Mat3d66_1155616_28_8405: 0xfffaf3, // sprei kasur krem putih
    M_7_Mat3d66_1155616_31_6027: 0xff82af, // selimut utama pink cerah
    M_7_Mat3d66_1155616_31_6027_1: 0xffb6c1, // lipatan selimut pink pastel
  };

  bed.traverse((child) => {
    if (!child.isMesh || !child.material) return;
    child.castShadow = true;
    child.receiveShadow = true;
    const matName = child.material.name;
    let hexBaru = warnaKidsBed[matName];

    // warna bantal dibuat bervariasi: biru, butter yellow, putih, & pink
    if (child.name.includes('Mesh3')) hexBaru = 0x89c7e7;      // bantal tinggi belakang -> biru
    else if (child.name.includes('Mesh4')) hexBaru = 0xfff2a6; // bantal baris tengah -> butter yellow
    else if (child.name.includes('Mesh5')) hexBaru = 0xffffff; // bantal datar bawah -> putih
    else if (child.name.includes('Mesh8')) hexBaru = 0xffc2d1; // bantal depan -> pink pastel
    else if (child.name.includes('Mesh9')) hexBaru = 0xfff099; // bantal kecil tengah -> butter yellow

    if (hexBaru !== undefined) {
      // telinga headboard (Mesh2 & Mesh7) diberi pink pastel agar senada dengan ruangan
      const isEar = matName === 'M_7____c' && (child.name.includes('Mesh2') || child.name.includes('Mesh7'));
      child.material = new THREE.MeshStandardMaterial({
        color: isEar ? 0xffb6c1 : hexBaru,
        metalness: 0,
        roughness: 0.92,
        envMapIntensity: 0,
        side: THREE.DoubleSide,
      });
    } else {
      child.material = child.material.clone();
      child.material.metalness = 0;
      child.material.roughness = 0.92;
      child.material.envMapIntensity = 0;
      child.material.needsUpdate = true;
    }
  });

  const rawBox = new THREE.Box3().setFromObject(bed);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  const skala = 2.75 / Math.max(rawSize.x, rawSize.y, rawSize.z);
  bed.scale.setScalar(skala);

  const box = new THREE.Box3().setFromObject(bed);
  const center = box.getCenter(new THREE.Vector3());
  bed.position.set(pusatLengkungX - center.x, tinggiLantai2 - box.min.y, 1.35 - center.z);
  scene.add(bed);
  addToInventoryTray('Kasur', bed);
});

// manggil template desktop_design_cute warna pink (hilangkan bagian ungu) mepet tembok belakang
gltfLoader.load('../template/desktop_design_cute.glb', (gltf) => {
  const desk = gltf.scene;
  const warnaPinkDesk = {
    Material_76: 0xffc2cd, // meja
    Material_72: 0xffd1dc, // laci
    Material_65: 0xff8da1, // aksen & rak
    Material_66: 0xff8da1, // kursi
    Material_59: 0xff8da1, // keyboard
    Material_60: 0xffb6c1, // tombol keyboard ungu -> pink
    Material_64: 0xffb6c1,
    Material_80: 0xff8da1,
    Material_58: 0xffd1dc,
    Material_83: 0xffc2cd,
    Material_88: 0xff8da1,
    Material_63: 0xff8da1,
    Str001__0: 0xffb6c1,
  };
  desk.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = true;
    child.receiveShadow = true;
    const matName = child.material.name;
    if (warnaPinkDesk[matName] !== undefined) {
      if (matName === 'Material_76' || matName === 'Material_72') {
        child.material.map = null;
      }
      child.material.color.setHex(warnaPinkDesk[matName]);
      child.material.needsUpdate = true;
    }
  });

  const rawBox = new THREE.Box3().setFromObject(desk);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  const skala = 1.55 / Math.max(rawSize.x, rawSize.y, rawSize.z);
  desk.scale.setScalar(skala);
  desk.rotation.y = 0;

  const box = new THREE.Box3().setFromObject(desk);
  const center = box.getCenter(new THREE.Vector3());
  desk.position.set(6.55 - center.x, tinggiLantai2 - box.min.y, 0.68 - center.z);
  scene.add(desk);
  addToInventoryTray('Meja Komputer', desk);
});

// fungsi untuk muat file .glb langsung dari folder template/
function loadTemplateGLB(file, x, y, z, rotY = 0, ukuran = 1.5, warnaBaru = {}, textureBaru = {}, matte = false, label = '', onLoaded = null) {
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
    if (onLoaded) onLoaded(obj);
    else if (label) addToInventoryTray(label, obj);
  });
}

// Load powerpuff to canvas
const ppgCanvasTex = new THREE.TextureLoader().load('ppg_canvas.jpg', () => {
  refreshInventoryGroup('lukis');
});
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
  addToInventoryGroup('lukis', 'Set Lukis', 2, obj);
});

// standing mirror
loadTemplateGLB('standing_mirror.glb', 1.88, tinggiLantai2, 0.35, 0, 1.35, {}, {}, false, 'Cermin');

// rak buku lantai 2
gltfLoader.load('../template/bookshelf.glb', (gltf) => {
  const shelf = gltf.scene;

  shelf.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = true;
    child.receiveShadow = true;

    if (!child.name.includes('Books')) {
      child.material = new THREE.MeshStandardMaterial({
        color: 0xffb6c1, // rangka rak pink pastel senada room blsm
        metalness: 0,
        roughness: 0.82,
        envMapIntensity: 0,
      });
    }
  });

  const rawBox = new THREE.Box3().setFromObject(shelf);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  shelf.scale.setScalar(1.35 / Math.max(rawSize.x, rawSize.y, rawSize.z));

  const box = new THREE.Box3().setFromObject(shelf);
  const center = box.getCenter(new THREE.Vector3());
  shelf.position.set(2.9 - center.x, tinggiLantai2 - box.min.y, 0.28 - center.z);
  scene.add(shelf);
  addToInventoryTray('Rak Buku Atas', shelf);
});

// wall moldings putih di bagian bawah tembok (hanya 1 model panel bingkai dari stavros_brussels_collection_wall_moldings)
gltfLoader.load('../template/stavros_brussels_collection_wall_moldings.glb', (gltf) => {
  const templateMolding = gltf.scene;
  const panelDipakai = new Set(['Object_12', 'Object_13', 'Object_14', 'Object_15', 'Object_16', 'Object_17']);
  const dihapus = [];
  const moldingWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.05,
    roughness: 0.65,
  });

  templateMolding.traverse((child) => {
    if (!child.isMesh) return;
    if (!panelDipakai.has(child.name)) {
      dihapus.push(child);
    } else {
      child.castShadow = true;
      child.receiveShadow = true;
      child.material = moldingWhiteMat;
    }
  });
  dihapus.forEach((node) => {
    node.parent?.remove(node);
    node.geometry?.dispose();
  });

  const rawBox = new THREE.Box3().setFromObject(templateMolding);
  const rawSize = rawBox.getSize(new THREE.Vector3());

  const pasangDeretPanel = (wall, posStart, posEnd, yBottom, height, jumlahPanel) => {
    const totalSpan = posEnd - posStart;
    const panelW = totalSpan / jumlahPanel;

    // papan dasar putih padat di belakang bingkai molding
    const papanGeo = wall === 'back'
      ? new THREE.BoxGeometry(totalSpan, height, 0.014)
      : new THREE.BoxGeometry(0.014, height, totalSpan);
    const papan = new THREE.Mesh(papanGeo, moldingWhiteMat);
    papan.castShadow = true;
    papan.receiveShadow = true;
    if (wall === 'back') {
      papan.position.set(posStart + totalSpan / 2, yBottom + height / 2, 0.008);
    } else {
      papan.position.set(0.008, yBottom + height / 2, posStart + totalSpan / 2);
    }
    scene.add(papan);

    for (let i = 0; i < jumlahPanel; i++) {
      const seg = templateMolding.clone();
      seg.scale.set((panelW * 0.94) / (rawSize.x || 1), (height * 0.90) / (rawSize.y || 1), 0.018 / (rawSize.z || 1));
      if (wall === 'left') seg.rotation.y = Math.PI / 2;
      seg.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(seg);
      const center = box.getCenter(new THREE.Vector3());
      const posCenter = posStart + (i + 0.5) * panelW;
      const yPos = yBottom + height * 0.05 - box.min.y;
      if (wall === 'back') {
        seg.position.set(posCenter - center.x, yPos, 0.015 - box.min.z);
      } else {
        seg.position.set(0.015 - box.min.x, yPos, posCenter - center.z);
      }
      scene.add(seg);
    }
  };

  // panel tembok lantai 2
  pasangDeretPanel('back', 0, lebar, tinggiLantai2, 1.15, 6);

  // panel tembok lantai 1 
  pasangDeretPanel('left', kedalamanKiriL2, kedalaman, 0, 1.30, 3);
});

// polaroid dikeataskan di dinding belakang
loadTemplateGLB('Polaroids by Jarlan Perez - 6BgcoF0LL6y.glb', 6.55, tinggiLantai2 + 1.35, 0.06, -Math.PI / 2, 0.9, {}, {}, false, 'Polaroid');

// TV
const tvX = pusatLengkungX;
const tvY = 0.80;
const tvZ = 4.66;
loadTemplateGLB('Screen TV.glb', tvX, tvY, tvZ, 0, 1.45, {}, {}, false, 'TV');

// bean bag (disatukan jadi 1 set di inventori, posisi sejajar sama persis dengan di kamar)
loadTemplateGLB('Kursi_ruang tengah .glb', 3.60, 0, 6.95, Math.PI - 0.55, 1.1, {
  Bean_Bag: 0x76c76a,
}, {}, false, '', (obj) => addToInventoryGroup('beanBags', 'Set Bean Bag', 3, obj, 1.35, 1));
loadTemplateGLB('Kursi_ruang tengah .glb', pusatLengkungX, 0, 7.50, Math.PI, 1.1, {
  Bean_Bag: 0xff8da1,
}, {}, false, '', (obj) => addToInventoryGroup('beanBags', 'Set Bean Bag', 3, obj, 1.35, 1));
loadTemplateGLB('Kursi_ruang tengah .glb', 5.60, 0, 6.95, Math.PI + 0.55, 1.1, {
  Bean_Bag: 0x62AEEB,
}, {}, false, '', (obj) => addToInventoryGroup('beanBags', 'Set Bean Bag', 3, obj, 1.35, 1));

// ubah warna kulkas
function makeButterYellowFridgeTexture(tex) {
  const img = tex.image;
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);

  const imgData = ctx.getImageData(0, 0, c.width, c.height);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    if (r > 140 && g > 110 && b < 100 && r - b > 50) {
      const shade = 0.78 + 0.24 * (Math.max(r, g, b) / 255);
      d[i] = Math.min(255, Math.round(255 * shade));
      d[i + 1] = Math.min(255, Math.round(240 * shade));
      d[i + 2] = Math.min(255, Math.round(170 * shade));
    }
  }
  ctx.putImageData(imgData, 0, 0);

  const newTex = new THREE.CanvasTexture(c);
  newTex.flipY = tex.flipY;
  newTex.colorSpace = THREE.SRGBColorSpace;
  return newTex;
}

// kulkas 
gltfLoader.load('../template/little_yellow_fridge.glb', (gltf) => {
  const fridge = gltf.scene;
  fridge.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = true;
    child.receiveShadow = true;
    if (child.material?.map) {
      child.material = child.material.clone();
      child.material.map = makeButterYellowFridgeTexture(child.material.map);
      child.material.color.setHex(0xffffff);
      child.material.needsUpdate = true;
    }
  });

  const rawBox = new THREE.Box3().setFromObject(fridge);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  const skala = 1.55 / Math.max(rawSize.x, rawSize.y, rawSize.z);
  fridge.scale.setScalar(skala);
  fridge.rotation.y = 0;

  const box = new THREE.Box3().setFromObject(fridge);
  const center = box.getCenter(new THREE.Vector3());
  fridge.position.set(7.25 - center.x, 0 - box.min.y, 3.55 - center.z);
  scene.add(fridge);
  addToInventoryTray('Kulkas', fridge);
});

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
  addToInventoryTray('Karpet Bunga', rugs);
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
  addToInventoryGroup('mejaSnack', 'Set Meja & Snack', 5, meja);

  const tableTopY = new THREE.Box3().setFromObject(meja).max.y;

  // PS3
  loadTemplateGLB('PS3 Slim by mason - 7n7w9AvZSKP.glb', pusatLengkungX - 0.32, tableTopY, 5.85, 0.25, 0.80, {}, {}, false, '', (obj) => addToInventoryGroup('mejaSnack', 'Set Meja & Snack', 5, obj));

  // Pizza & pizza box
  loadTemplateGLB('Pizza Box by Kenney - PSqXX0pj5o.glb', pusatLengkungX + 0.28, tableTopY, 6.20, -0.35, 0.55, {}, {}, false, '', (obj) => addToInventoryGroup('mejaSnack', 'Set Meja & Snack', 5, obj));
  loadTemplateGLB('Pizza by Lyle Entwistle - a_MxQCzFhNF.glb', pusatLengkungX + 0.28, tableTopY + 0.02, 6.20, -0.35, 0.42, {}, {}, false, '', (obj) => addToInventoryGroup('mejaSnack', 'Set Meja & Snack', 5, obj));

  // Sushi
  loadTemplateGLB('SUSHI .glb', pusatLengkungX - 0.22, tableTopY, 6.32, 0.4, 0.75, {}, {}, false, '', (obj) => addToInventoryGroup('mejaSnack', 'Set Meja & Snack', 5, obj));
});

// karpet lantai 2 
loadTemplateGLB('Carpet.glb', pusatLengkungX, tinggiLantai2 + 0.01, 2.5, 0, 3, {
  carpet: 0xffb6c1,
  carpetDarker: 0xff5c8a,
}, {}, false, 'Karpet Atas');

loadTemplateGLB('books_books.glb', pusatLengkungX, tinggiLantai2 + 0.039, 3.35, 0.35, 0.58, {}, {}, false, 'Buku Atas');

// tumpukan buku lantai 1 
loadTemplateGLB('pila_de_libros__stack_of_books.glb', 2.05, 0.015, 4.95, -0.35, 0.75, {}, {}, false, 'Tumpukan Buku');

// lemari lantai 2 
loadTemplateGLB('baby_girl_closet.glb', 0.88, tinggiLantai2, 0.35, -0.1314, 2.05, {}, {}, false, 'Lemari');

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
  ac.scale.setScalar(1.30 / Math.max(rawSize.x, rawSize.y, rawSize.z));
  ac.rotation.y = Math.PI / 2;

  const box = new THREE.Box3().setFromObject(ac);
  const center = box.getCenter(new THREE.Vector3());
  ac.position.set(0.18 - center.x, tinggiLantai2 + 1.62 - box.min.y, 6 - center.z);
  scene.add(ac);
  addToInventoryTray('AC', ac);
});

// jendela bertirai di bawah AC (kusen & batang putih, gorden pink senada selimut kasur)
gltfLoader.load('./window.glb', (gltf) => {
  const win = gltf.scene;
  const warnaWin = {
    lambert2: 0xFFFFFF, // batang gorden -> putih
    lambert3: 0xFF82AF, // gorden -> pink cerah sama kayak selimut kasur
    lambert7: 0xFFFFFF, // kusen dalam -> putih
    blinn1:   0xFFFFFF, // kusen luar -> putih
  };
  win.traverse((child) => {
    if (child.isMesh && child.material) {
      child.castShadow = true;
      child.receiveShadow = true;
      const hex = warnaWin[child.material.name];
      if (hex !== undefined) {
        child.material = new THREE.MeshStandardMaterial({
          color: hex,
          metalness: 0.05,
          roughness: 0.55,
          side: THREE.DoubleSide,
        });
      }
    }
  });

  const rawBox = new THREE.Box3().setFromObject(win);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  win.scale.setScalar(1.65 / (rawSize.y || 1));
  win.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(win);
  const center = box.getCenter(new THREE.Vector3());
  win.position.set(-0.03 - box.min.x, 1.50 - box.min.y, 6 - center.z);
  scene.add(win);
  addToInventoryTray('Jendela', win);
});

// warnai setiap buku terpisah di dalam satu mesh dengan palet warna ruangan
function warnaiBukuPerPulau(geo, palet) {
  const idx = geo.index;
  const pos = geo.attributes.position;
  if (!idx || !pos) return;

  const vertCount = pos.count;
  const parent = Array.from({ length: vertCount }, (_, i) => i);
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  const union = (a, b) => {
    const ra = find(a), rb = find(b);
    if (ra !== rb) parent[ra] = rb;
  };

  // satukan vertex berdasarkan posisi sama dan segitiga yang terhubung
  const posMap = new Map();
  for (let i = 0; i < vertCount; i++) {
    const k = `${Math.round(pos.getX(i) * 100)},${Math.round(pos.getY(i) * 100)},${Math.round(pos.getZ(i) * 100)}`;
    if (posMap.has(k)) union(i, posMap.get(k));
    else posMap.set(k, i);
  }
  for (let i = 0; i < idx.count; i += 3) {
    const a = idx.getX(i), b = idx.getX(i + 1), c = idx.getX(i + 2);
    union(a, b);
    union(b, c);
  }

  const rootColor = new Map();
  const colors = new Float32Array(vertCount * 3);
  const tmpColor = new THREE.Color();
  let nextSlot = 0;
  for (let i = 0; i < vertCount; i++) {
    const r = find(i);
    if (!rootColor.has(r)) {
      rootColor.set(r, palet[nextSlot++ % palet.length]);
    }
    tmpColor.setHex(rootColor.get(r));
    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

// rak buku bookcase_with_books dengan warna disesuaikan tema kamar
gltfLoader.load('../template/bookcase_with_books.glb', (gltf) => {
  const rak = gltf.scene;
  const paletBuku = [0xff82af, 0x89c7e7, 0xfff099, 0xffb6c1, 0xfffaf3];

  rak.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = true;
    child.receiveShadow = true;

    const n = child.name;
    if (n.includes('livros') || n.includes('Livros')) {
      warnaiBukuPerPulau(child.geometry, paletBuku);
      child.material = new THREE.MeshStandardMaterial({
        vertexColors: true,
        metalness: 0,
        roughness: 0.80,
      });
    } else {
      let hex = 0xffffff;
      if (n.includes('polySurface6')) hex = 0xffd1dc; // panel belakang dalam rak -> pink muda
      else if (n.includes('polySurface2')) hex = 0xff5c8a; // lis mahkota atas -> pink tua
      else if (n.includes('pCylinder11')) hex = 0xffffff; // bagian kabinet bawah -> putih
      else if (n.includes('pCylinder1')) hex = 0xffe885; // pegangan kecil -> butter yellow

      child.material = new THREE.MeshStandardMaterial({
        color: hex,
        metalness: 0,
        roughness: 0.72,
      });
    }
  });

  const rawBox = new THREE.Box3().setFromObject(rak);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  rak.scale.setScalar(1.5 / Math.max(rawSize.x, rawSize.y, rawSize.z));
  rak.rotation.y = -Math.PI / 2;

  const box = new THREE.Box3().setFromObject(rak);
  const center = box.getCenter(new THREE.Vector3());
  rak.position.set(1.95 - center.x, 0 - box.min.y, 3.20 - center.z);
  scene.add(rak);
  addToInventoryGroup('rakBawah', 'Set Rak & Bangku', 2, rak);
});

// step stool 
loadTemplateGLB('step_stool.glb', 2.05, 0, 3.70, 0.3, 0.45, {
  'Material.003': 0xffb6c1,
}, {
  'Material.003': null,
}, true, '', (obj) => addToInventoryGroup('rakBawah', 'Set Rak & Bangku', 2, obj));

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
  addToInventoryGroup('lukis', 'Set Lukis', 2, propSet);
});

window.addEventListener('resize', () => {
  updateCameraViewOffset();
  renderer.setSize(window.innerWidth, window.innerHeight);
  updateTrayArrows();
});

function easeOutElastic(t) {
  if (t <= 0 || t >= 1) return t;
  return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
}

function animate() {
  requestAnimationFrame(animate);
  const now = performance.now();
  for (let i = activeTweens.length - 1; i >= 0; i--) {
    const tw = activeTweens[i];
    const t = Math.min(1, (now - tw.start) / tw.duration);
    const k = tw.elastic ? easeOutElastic(t) : 1 - Math.pow(1 - t, 2);
    tw.obj[tw.prop].lerpVectors(tw.from, tw.to, k);
    tw.obj.updateMatrixWorld(true);
    if (t >= 1) activeTweens.splice(i, 1);
  }
  controls.update();
  renderer.render(scene, camera);
}
animate();
