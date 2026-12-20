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
scene.background = new THREE.Color(0xCCC9C3);

const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.08;

const camera = new THREE.PerspectiveCamera(22, window.innerWidth / window.innerHeight, 0.1, 300);
camera.position.set(29.5, 23.5, 29.5);

function updateCameraViewOffset() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.setViewOffset(w, h, -w * 0.12, h * 0.16, w, h);
}
updateCameraViewOffset();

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

// Pencahayaan ruangan
scene.add(new THREE.AmbientLight(0xffffff, 0.72));

const sun = new THREE.DirectionalLight(0xfffaf0, 1.80);
sun.position.set(14, 9, 4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 60;
sun.shadow.camera.left = -12;
sun.shadow.camera.right = 12;
sun.shadow.camera.top = 12;
sun.shadow.camera.bottom = -12;
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.02;
scene.add(sun);

const fill = new THREE.DirectionalLight(0xdbe7ff, 0.68);
fill.position.set(-6, 4, -6);
scene.add(fill);

// Ukuran ruangan
const lebar = 8;
const kedalaman = 8;
const tinggi = 4;
const tebalDinding = 0.18;
const tebalLantai = 0.15;
const tinggiAlas = 0.65;

function buatWallpaperButtercup() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#D9F0DC';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#E8F7EA';
  const stripeW = size / 6;
  for (let i = 0; i < 6; i += 2) {
    ctx.fillRect(i * stripeW, 0, stripeW, size);
  }

  ctx.fillStyle = 'rgba(255, 247, 236, 0.55)';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(i * stripeW, 0, 3, size);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.5, 2.0);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const wallInnerMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  map: buatWallpaperButtercup(),
  roughness: 0.88,
});
const wallOuterMat = new THREE.MeshStandardMaterial({
  color: 0x8BB594,
  roughness: 0.85,
});
const wallTrimMat = new THREE.MeshStandardMaterial({
  color: 0xE4BEAE,
  roughness: 0.72,
});
const baseMat = new THREE.MeshStandardMaterial({
  color: 0xE4BEAE,
  roughness: 0.85,
});

// Material 6 sisi dinding belakang
const backWallMaterials = [
  wallOuterMat,
  wallOuterMat,
  wallOuterMat,
  wallOuterMat,
  wallInnerMat, // sisi dinding belakang
  wallOuterMat,
];

// Material 6 sisi dinding kiri
const leftWallMaterials = [
  wallInnerMat, // sisi dinding kiri
  wallOuterMat,
  wallOuterMat,
  wallOuterMat,
  wallOuterMat,
  wallOuterMat,
];

// Lantai
// papan kayu
const plankMat = new THREE.MeshStandardMaterial({
  color: 0xF3D7CC,
  roughness: 0.72,
});

// 6 papan
const jumlahPapan = 6;
const celah = 0.015;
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
const totalTinggiDinding = tinggi + tinggiAlas;
const dindingBelakangGeo = new THREE.BoxGeometry(lebar + tebalDinding, totalTinggiDinding, tebalDinding);
const dindingBelakang = new THREE.Mesh(dindingBelakangGeo, backWallMaterials);
dindingBelakang.position.set(lebar / 2 - tebalDinding / 2, (tinggi - tinggiAlas) / 2, -tebalDinding / 2);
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
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const worldZ = posZ + pos.getZ(i);
    const worldY = posY + pos.getY(i);
    uv.setXY(i, 1 - worldZ / kedalaman, worldY / tinggi);
  }
  uv.needsUpdate = true;

  const mesh = new THREE.Mesh(geo, leftWallMaterials);
  mesh.position.set(-tebalDinding / 2, posY, posZ);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
}

tambahBagianDindingKiri(zStart, totalTinggiDinding, (tinggi - tinggiAlas) / 2, zStart / 2);
tambahBagianDindingKiri(kedalaman - zEnd, totalTinggiDinding, (tinggi - tinggiAlas) / 2, zEnd + (kedalaman - zEnd) / 2);
tambahBagianDindingKiri(winW, yBottom + tinggiAlas, (yBottom - tinggiAlas) / 2, winZ);
tambahBagianDindingKiri(winW, tinggi - yTop, yTop + (tinggi - yTop) / 2, winZ);

// List atas dinding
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

// Alas bawah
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

// Helper untuk memuat model GLB dari furniture pack
const gltfLoader = new GLTFLoader();
function loadModel(file, x, y, z, rotY = 0, rotX = 0, warnaBaru = {}, skala = 1, label = '', onLoaded = null) {
  gltfLoader.load('../template/furniture_pack/models/gltf_format/' + file, (gltf) => {
    const model = gltf.scene;
    model.scale.set(skala, skala, skala);
    model.rotation.set(rotX, rotY, 0);

    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (warnaBaru[child.material.name]) {
          child.material = child.material.clone();
          child.material.color.setHex(warnaBaru[child.material.name]);
          child.material.roughness = 0.82;
        }
      }
    });

    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.set(x - center.x, y - box.min.y, z - center.z);
    scene.add(model);
    if (onLoaded) onLoaded(model);
    else if (label) addToInventoryTray(label, model);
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
    color: 0xFFFFFF,
    roughness: 0.82,
  });
  const warnaPapanLantai2 = new THREE.MeshStandardMaterial({
    color: 0xF3D7CC,
    roughness: 0.72,
  });
  const warnaPagar = new THREE.MeshStandardMaterial({
    color: 0x7AC793,
    roughness: 0.72,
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

// Animasi ringan untuk efek keluar dari kotak & angkat/lepas furniture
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

// Furniture drag-and-drop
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
    const minY = level === 'loft' ? permukaanLantai2 : dasarLantai1;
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
  const minY = level === 'loft' ? permukaanLantai2 : dasarLantai1;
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

// Kotak inventori 2D di bawah (panah < >, klik item untuk ambil & taruh di kamar)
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

const loftPlacementPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -permukaanLantai2);
const floorPlacementPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -dasarLantai1);

function getPlacementPoint(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  dragPointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  dragPointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  draggableRaycaster.setFromCamera(dragPointer, camera);

  const hitPoint = new THREE.Vector3();
  if (draggableRaycaster.ray.intersectPlane(loftPlacementPlane, hitPoint)) {
    if (hitPoint.x >= 0.2 && hitPoint.x <= lebar - 0.2 && hitPoint.z >= 0.2 && hitPoint.z <= batasDepanLantai2 - 0.15) {
      return {
        x: THREE.MathUtils.clamp(hitPoint.x, 0.3, lebar - 0.3),
        y: permukaanLantai2 + 0.01,
        z: THREE.MathUtils.clamp(hitPoint.z, 0.3, batasDepanLantai2 - 0.15),
        level: 'loft',
      };
    }
  }
  if (draggableRaycaster.ray.intersectPlane(floorPlacementPlane, hitPoint)) {
    return {
      x: THREE.MathUtils.clamp(hitPoint.x, 0.3, lebar - 0.3),
      y: dasarLantai1 + 0.01,
      z: THREE.MathUtils.clamp(hitPoint.z, 0.3, kedalaman - 0.3),
      level: 'floor',
    };
  }
  return { x: 4.0, y: dasarLantai1 + 0.01, z: 5.5, level: 'floor' };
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

// Offscreen renderer tunggal untuk merender preview 3D setiap benda ke kotak 2D
const thumbRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
thumbRenderer.setSize(320, 320);
thumbRenderer.outputColorSpace = THREE.SRGBColorSpace;
thumbRenderer.setClearColor(0x000000, 0);

const thumbScene = new THREE.Scene();
thumbScene.environment = scene.environment;
thumbScene.environmentIntensity = 0.2;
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

// Gabungkan beberapa benda yang saling berkaitan menjadi 1 item preview di kotak 2D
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

const cozyThumbRefreshers = [];

// Kasur
loadModel('single_bed.glb', 1.37, permukaanLantai2, 1.80, -Math.PI / 2, 0, {
  'Material.019': 0x6ab089,
  'Material.007': 0xb8e6b8,
  'Material.003': 0xE4BEAE,
  'Material.004': 0xE4BEAE,
  'Material.005': 0xD4AC96,
}, 2.0, 'Kasur');

// Meja & lampu
loadModel('bedside_table.glb', 3.35, permukaanLantai2, 0.62, -Math.PI / 2, 0, {
  'Material.006': 0xE4BEAE,
  'Material.025': 0xD4AC96,
}, 1.6, '', (obj) => addToInventoryGroup('mejaLampu', 'Set Meja & Lampu', 2, obj));
loadModel('lamp.glb', 3.35, permukaanLantai2 + 0.88, 0.62, 0, 0, {
  'Material.030': 0xE4BEAE,
  'Material.034': 0x6ab089,
}, 1.6, '', (obj) => addToInventoryGroup('mejaLampu', 'Set Meja & Lampu', 2, obj));

// Rak dinding 
gltfLoader.load('../template/Wall Shelf.glb', (gltf) => {
  const warnaRak = {
    Top: 0xD2A98E,
    Supports: 0xE4BEAE,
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
  addToInventoryGroup('rakHirono', 'Set Rak & Hirono', 3, rak, 1.25, 1);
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
    addToInventoryGroup('rakHirono', 'Set Rak & Hirono', 3, figure, 1.25, 1);
  });
}

loadHirono('hirono_cute.glb', 5.82, 2.45, 0.19, 0.12, 0.45);
loadHirono('hirono_reshape_figure.glb', 6.58, 2.45, 0.19, -0.12, 0.45);

// Helper untuk model CozyInteriors
const refreshCozyThumbs = () => {
  cozyThumbRefreshers.forEach((fn) => fn());
};

const cozyPaletteTex = new THREE.TextureLoader().load('../template/CozyInteriors_Models/Palettes/CI_Theme_Sage.png', refreshCozyThumbs);
cozyPaletteTex.flipY = false;
cozyPaletteTex.colorSpace = THREE.SRGBColorSpace;

const cozyWoodLightTex = new THREE.TextureLoader().load('../template/CozyInteriors_Models/Palettes/CI_Theme_Sage.png', (tex) => {
  const img = tex.image;
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, c.width, c.height);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    if (r > b + 12 && r >= g && r < 210 && g < 185) {
      d[i]     = Math.min(255, Math.round(r + (228 - r) * 0.58));
      d[i + 1] = Math.min(255, Math.round(g + (192 - g) * 0.58));
      d[i + 2] = Math.min(255, Math.round(b + (174 - b) * 0.58));
    }
  }
  ctx.putImageData(imgData, 0, 0);
  tex.image = c;
  tex.needsUpdate = true;
  refreshCozyThumbs();
});
cozyWoodLightTex.flipY = false;
cozyWoodLightTex.colorSpace = THREE.SRGBColorSpace;

function loadCozyModel(subPath, x, y, z, rotY = 0, skala = 1, tintOrTex = 0xffffff, label = '') {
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
    if (label) {
      const entry = addToInventoryTray(label, model);
      if (entry) {
        cozyThumbRefreshers.push(() => {
          entry.img.src = renderThumbDataURL(model);
        });
      }
    }
  });
}

// Dekorasi dinding 
loadCozyModel('Decor/CI_Decor_Frame_Cluster.glb', 1.37, 2.35, 0.02, 0, 1.25, 0xffffff, 'Pigura');
loadCozyModel('Decor/CI_Decor_Clock_Round.glb', 7.42, 2.85, 0.02, 0, 1.1, 0xffffff, 'Jam Dinding');
loadCozyModel('Office/CI_Office_CorkBoard.glb', 0.02, 1.85, 6.35, Math.PI / 2, 1.15, 0xffffff, 'Cork Board');

// sudut vinyl
loadCozyModel('Living/CI_Living_RecordCabinet.glb', 6.20, permukaanLantai2, 0.28, 0, 1.0, cozyWoodLightTex, 'Kabinet Vinyl');
loadCozyModel('Living/CI_Living_RecordCrate.glb', 5.30, permukaanLantai2, 0.36, 0.22, 1.1, cozyWoodLightTex, 'Kotak Vinyl');

// rak sepatu + karpet
loadCozyModel('Decor/CI_Decor_ShoeRack.glb', 0.25, dasarLantai1, 6.20, Math.PI / 2, 1.25, cozyWoodLightTex, 'Rak Sepatu');

function buatShapeMembulat(pts, t = 0.2) {
  const n = pts.length;
  const lerpPt = (a, b, f) => new THREE.Vector2(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f);
  const shape = new THREE.Shape();
  const start = lerpPt(pts[0], pts[1], t);
  shape.moveTo(start.x, start.y);
  for (let i = 1; i <= n; i++) {
    const curr = pts[i % n];
    const prev = pts[(i - 1 + n) % n];
    const next = pts[(i + 1) % n];
    const enter = lerpPt(curr, prev, t);
    const exit = lerpPt(curr, next, t);
    shape.lineTo(enter.x, enter.y);
    shape.quadraticCurveTo(curr.x, curr.y, exit.x, exit.y);
  }
  shape.closePath();
  return shape;
}

function buatGeometriStarburst(jumlahUjung, rLuar, rDalam, scaleX, scaleY, depth, bevel = 0.008) {
  const totalTitik = jumlahUjung * 2;
  const pts = [];
  for (let i = 0; i < totalTitik; i++) {
    const r = i % 2 === 0 ? rLuar : rDalam;
    const a = Math.PI / 2 + (i * Math.PI) / jumlahUjung;
    pts.push(new THREE.Vector2(Math.cos(a) * r * scaleX, Math.sin(a) * r * scaleY));
  }
  const shape = buatShapeMembulat(pts, 0.28);
  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 16,
  });
}

function buatKarpetStarburstButtercup() {
  const karpet = new THREE.Group();
  const matLuar  = new THREE.MeshStandardMaterial({ color: 0xFFF7EC, roughness: 0.92 });
  const matDalam = new THREE.MeshStandardMaterial({ color: 0xC6EECA, roughness: 0.92 });
  const matAksen = new THREE.MeshStandardMaterial({ color: 0xFFF39C, roughness: 0.90 });

  const luar = new THREE.Mesh(
    buatGeometriStarburst(10, 1.95, 1.42, 1.12, 0.86, 0.034, 0.010),
    matLuar
  );
  luar.rotation.x = -Math.PI / 2;
  luar.position.y = 0.010;
  karpet.add(luar);

  const dalam = new THREE.Mesh(
    buatGeometriStarburst(10, 1.66, 1.18, 1.12, 0.86, 0.018, 0.008),
    matDalam
  );
  dalam.rotation.x = -Math.PI / 2;
  dalam.position.y = 0.048;
  karpet.add(dalam);

  const aksen = new THREE.Mesh(
    buatGeometriStarburst(10, 0.48, 0.31, 1.12, 0.86, 0.003, 0),
    matAksen
  );
  aksen.rotation.x = -Math.PI / 2;
  aksen.position.y = 0.073;
  karpet.add(aksen);

  karpet.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return karpet;
}

const karpetButtercup = buatKarpetStarburstButtercup();
karpetButtercup.position.set(3.45, dasarLantai1, 6.15);
scene.add(karpetButtercup);
addToInventoryTray('Karpet', karpetButtercup);

loadCozyModel('Living/CI_Living_BoardGame_Stack.glb', 3.55, dasarLantai1 + 0.075, 6.05, 0.45, 1.35, 0xffffff, 'Board Game');
loadCozyModel('Office/CI_Office_Laptop_Closed.glb', 3.00, dasarLantai1 + 0.075, 6.45, -0.35, 1.35, 0xffffff, 'Laptop');
loadCozyModel('Decor/CI_Decor_Book_Stack.glb', 4.10, dasarLantai1 + 0.075, 5.55, 0.85, 1.45, 0xffffff, 'Tumpukan Buku');

// Sudut workout
const dumbbellBebanMat = new THREE.MeshStandardMaterial({ color: 0x5A6368, roughness: 0.58 });
const dumbbellGripMat  = new THREE.MeshStandardMaterial({ color: 0xB8C0C4, metalness: 0.25, roughness: 0.45 });
const dumbbellRingMat  = new THREE.MeshStandardMaterial({ color: 0xFFF7EC, roughness: 0.72 });
const dumbbellHeadGeo  = new RoundedBoxGeometry(0.085, 0.115, 0.115, 3, 0.028);
const dumbbellGripGeo  = new THREE.CylinderGeometry(0.022, 0.022, 0.26, 16);
const dumbbellRingGeo  = new THREE.CylinderGeometry(0.032, 0.032, 0.016, 16);

function buatDumbbell(x, y, z, rotY) {
  const dumbbell = new THREE.Group();
  const centerY = 0.0575;

  const grip = new THREE.Mesh(dumbbellGripGeo, dumbbellGripMat);
  grip.rotation.z = Math.PI / 2;
  grip.position.y = centerY;
  dumbbell.add(grip);

  [-0.145, 0.145].forEach((xOffset) => {
    const head = new THREE.Mesh(dumbbellHeadGeo, dumbbellBebanMat);
    head.position.set(xOffset, centerY, 0);
    dumbbell.add(head);

    const ring = new THREE.Mesh(dumbbellRingGeo, dumbbellRingMat);
    ring.rotation.z = Math.PI / 2;
    ring.position.set(xOffset * 0.64, centerY, 0);
    dumbbell.add(ring);
  });

  dumbbell.position.set(x, y, z);
  dumbbell.rotation.y = rotY;
  dumbbell.traverse((part) => {
    if (part.isMesh) {
      part.castShadow = true;
      part.receiveShadow = true;
    }
  });
  scene.add(dumbbell);
  addToInventoryGroup('dumbbells', 'Set Dumbbell', 2, dumbbell, 1.35, 1);
}

buatDumbbell(1.08, dasarLantai1, 5.28,  0.28);
buatDumbbell(1.28, dasarLantai1, 4.86, -0.22);

const workoutAnimations = [];
gltfLoader.load('../template/punching_bag.glb', (gltf) => {
  const punchingBag = gltf.scene;
  const initialBox = new THREE.Box3().setFromObject(punchingBag);
  const initialSize = initialBox.getSize(new THREE.Vector3());
  punchingBag.rotation.order = 'YXZ';
  if (initialSize.z > initialSize.y) punchingBag.rotation.x = Math.PI / 2;
  punchingBag.rotation.y = Math.PI / 2;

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
  punchingBag.position.set(0.09 - box.min.x, dasarLantai1 - box.min.y, 4.95 - center.z);
  scene.add(punchingBag);
  addToInventoryTray('Punching Bag', punchingBag);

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
        child.material.color.setHex(0xE4BEAE);
        child.material.roughness = 0.72;
      }
    }
  });

  const mejaBox = new THREE.Box3().setFromObject(mejaTV);
  const mejaCenter = mejaBox.getCenter(new THREE.Vector3());
  mejaTV.position.set(3.45 - mejaCenter.x, dasarLantai1 - mejaBox.min.y, 4.35 - mejaCenter.z);
  scene.add(mejaTV);
  addToInventoryGroup('tvSet', 'Set Meja & TV', 2, mejaTV, 1.15, 1);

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
    addToInventoryGroup('tvSet', 'Set Meja & TV', 2, tv, 1.15, 1);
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
  addToInventoryTray('Cermin', miror);
});

function buatKotakSepatu(x, y, z) {
  const grup = new THREE.Group();
  const kotak = [
    { warna: 0x3D4A44, tutup: 0x2F3B36, rotY: 0.10, dx: 0, dz: 0, h: 0 },
    { warna: 0x7AC793, tutup: 0x62B07B, rotY: -0.14, dx: 0.01, dz: -0.01, h: 0.145 },
    { warna: 0xFFF7EC, tutup: 0xEAD5C3, rotY: 0.24, dx: -0.01, dz: 0.01, h: 0.29 },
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
  addToInventoryTray('Kotak Sepatu', grup);
}
buatKotakSepatu(0.42, dasarLantai1, 7.15);

// Tumpukan bantal
gltfLoader.load('../template/bantal berantakan.glb', (gltf) => {
  const bantal = gltf.scene;
  bantal.rotation.y = 0.35;
  bantal.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.material.color.setHex(0xC6EECA);
      child.material.roughness = 0.85;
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
  addToInventoryTray('Bantal Santai', bantal);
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
  gitar.position.set(4.40 - center.x, permukaanLantai2 - box.min.y, 0.06 - box.min.z);
  scene.add(gitar);
  addToInventoryTray('Gitar Elektrik', gitar);
});

// Wall panel
function buatGeometriArch(width, totalHeight, frameThickness, depth) {
  const radius = width / 2;
  const rectH = Math.max(0.05, totalHeight - radius);

  const outer = new THREE.Shape();
  outer.moveTo(-radius, 0);
  outer.lineTo(radius, 0);
  outer.lineTo(radius, rectH);
  outer.absarc(0, rectH, radius, 0, Math.PI, false);
  outer.closePath();

  const innerR = Math.max(0.04, radius - frameThickness);
  const hole = new THREE.Path();
  hole.moveTo(-innerR, frameThickness);
  hole.lineTo(-innerR, rectH);
  hole.absarc(0, rectH, innerR, Math.PI, 0, true);
  hole.lineTo(innerR, frameThickness);
  hole.closePath();
  outer.holes.push(hole);

  const frameGeo = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 20,
  });

  const isiShape = new THREE.Shape();
  isiShape.moveTo(-innerR, frameThickness);
  isiShape.lineTo(innerR, frameThickness);
  isiShape.lineTo(innerR, rectH);
  isiShape.absarc(0, rectH, innerR, 0, Math.PI, false);
  isiShape.closePath();

  const isiGeo = new THREE.ExtrudeGeometry(isiShape, {
    depth: depth * 0.45,
    bevelEnabled: false,
    curveSegments: 20,
  });

  return { frameGeo, isiGeo };
}

function buatWallPanel() {
  const panelGroup = new THREE.Group();
  const matLis = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.78 });
  const matIsi = new THREE.MeshStandardMaterial({ color: 0xEFF8F0, roughness: 0.88 });

  function tambahPanelBelakang(startX, width, baseY, railY, count) {
    const backingH = railY - baseY;
    const backing = new THREE.Mesh(new THREE.BoxGeometry(width, backingH, 0.015), matLis);
    backing.position.set(startX + width / 2, baseY + backingH / 2, 0.0075);
    panelGroup.add(backing);

    const rail = new THREE.Mesh(new RoundedBoxGeometry(width, 0.075, 0.06, 2, 0.015), matLis);
    rail.position.set(startX + width / 2, railY, 0.025);
    panelGroup.add(rail);

    const base = new THREE.Mesh(new RoundedBoxGeometry(width, 0.10, 0.05, 2, 0.015), matLis);
    base.position.set(startX + width / 2, baseY + 0.05, 0.02);
    panelGroup.add(base);

    const slotW = width / count;
    const archBottomY = baseY + 0.16;
    const archH = (railY - 0.10) - archBottomY;
    const pw = Math.min(0.74, slotW - 0.22);
    const { frameGeo, isiGeo } = buatGeometriArch(pw, archH, 0.065, 0.022);

    for (let i = 0; i < count; i++) {
      const cx = startX + slotW * (i + 0.5);
      const bingkai = new THREE.Mesh(frameGeo, matLis);
      bingkai.position.set(cx, archBottomY, 0.015);
      panelGroup.add(bingkai);

      const isi = new THREE.Mesh(isiGeo, matIsi);
      isi.position.set(cx, archBottomY, 0.015);
      panelGroup.add(isi);
    }
  }

  function tambahPanelKiri(startZ, depth, baseY, railY, count) {
    const backingH = railY - baseY;
    const backing = new THREE.Mesh(new THREE.BoxGeometry(0.015, backingH, depth), matLis);
    backing.position.set(0.0075, baseY + backingH / 2, startZ + depth / 2);
    panelGroup.add(backing);

    const rail = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.075, depth, 2, 0.015), matLis);
    rail.position.set(0.025, railY, startZ + depth / 2);
    panelGroup.add(rail);

    const base = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.10, depth, 2, 0.015), matLis);
    base.position.set(0.02, baseY + 0.05, startZ + depth / 2);
    panelGroup.add(base);

    const slotD = depth / count;
    const archBottomY = baseY + 0.16;
    const archH = (railY - 0.10) - archBottomY;
    const pd = Math.min(0.74, slotD - 0.22);
    const { frameGeo, isiGeo } = buatGeometriArch(pd, archH, 0.065, 0.022);

    for (let i = 0; i < count; i++) {
      const cz = startZ + slotD * (i + 0.5);
      const bingkai = new THREE.Mesh(frameGeo, matLis);
      bingkai.rotation.y = Math.PI / 2;
      bingkai.position.set(0.015, archBottomY, cz);
      panelGroup.add(bingkai);

      const isi = new THREE.Mesh(isiGeo, matIsi);
      isi.rotation.y = Math.PI / 2;
      isi.position.set(0.015, archBottomY, cz);
      panelGroup.add(isi);
    }
  }

  tambahPanelBelakang(0, lebar, permukaanLantai2, 1.95, 8);
  tambahPanelKiri(batasDepanLantai2, kedalaman - batasDepanLantai2, dasarLantai1, 1.45, 4);

  panelGroup.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return panelGroup;
}
scene.add(buatWallPanel());

function loadBeanBag(x, y, z, rotY, color) {
  gltfLoader.load('../template/Kursi_ruang tengah .glb', (gltf) => {
    const beanBag = gltf.scene;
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
    beanBag.scale.setScalar(0.88 / Math.max(rawSize.x, rawSize.y, rawSize.z));
    beanBag.rotation.y = rotY;
    beanBag.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(beanBag);
    const center = box.getCenter(new THREE.Vector3());
    beanBag.position.set(x - center.x, y - box.min.y, z - center.z);
    scene.add(beanBag);
    addToInventoryGroup('beanBags', 'Set Bean Bag', 3, beanBag, 1.35, 1);
  }, undefined, (error) => {
    console.error('Gagal memuat bean bag:', error);
  });
}

loadBeanBag(2.4, dasarLantai1, 7.2, Math.PI - 0.6, 0xF7C6D4);
loadBeanBag(3.5, dasarLantai1, 7.2, Math.PI, 0x8CD9A3);
loadBeanBag(4.6, dasarLantai1, 7.2, Math.PI + 0.6, 0x89C7E7);

// Mainan kereta
const trainUpdaters = [];
gltfLoader.load('../template/toy_train.glb', (gltf) => {
  const train = gltf.scene;

  const isUnderRail = (obj) => {
    let cur = obj;
    while (cur) {
      if (cur.name === 'Rail' || cur.name === 'Rail_2') return true;
      cur = cur.parent;
    }
    return false;
  };

  const findCarPrefix = (obj) => {
    let cur = obj;
    while (cur) {
      if (/^(1st|2nd|3rd|4th|Wheel|and)/.test(cur.name)) {
        if (cur.name.startsWith('1st')) return '1st';
        if (cur.name.startsWith('2nd')) return '2nd';
        if (cur.name.startsWith('3rd')) return '3rd';
        if (cur.name.startsWith('4th')) return '4th';
      }
      cur = cur.parent;
    }
    return 'other';
  };

  const paletGerbong = {
    '1st': {
      material:             0xFFF7EC,
      material_1:           0x6AC488,
      material_4:           0xB8ECC2,
      material_3:           0xFFF39C,
      Octane_Mix_Material1: 0x3B444B,
    },
    '2nd': {
      material:             0xFFF7EC,
      material_4:           0xF7C6D4,
      material_1:           0xFBE2EA,
      Octane_Mix_Material1: 0x3B444B,
    },
    '3rd': {
      material:             0xFFF7EC,
      material_1:           0x89C7E7,
      material_4:           0xC4EBF1,
      material_5:           0x89C7E7,
      material_6:           0xC4EBF1,
      material_7:           0x89C7E7,
      material_3:           0xFFF39C,
      Octane_Mix_Material1: 0x3B444B,
    },
    '4th': {
      material:             0xFFF7EC,
      material_4:           0x6AC488,
      material_1:           0xB8ECC2,
      material_3:           0xFFF39C,
      Octane_Mix_Material1: 0x3B444B,
    },
    other: {
      material:             0xFFF7EC,
      material_1:           0xB8ECC2,
      Octane_Mix_Material1: 0x3B444B,
    },
  };

  train.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = true;
    child.receiveShadow = true;

    const matName = child.material ? child.material.name : '';
    if (isUnderRail(child)) {
      const railHex = matName === 'Octane_Mix_Material1' ? 0x4A5852 : 0xC99E80;
      child.material = new THREE.MeshStandardMaterial({
        color: railHex,
        roughness: 0.72,
        metalness: 0.08,
      });
      return;
    }
    const carKey = child.name.includes('Wheel') ? 'other' : findCarPrefix(child);
    const table = paletGerbong[carKey] || paletGerbong.other;
    const hex = table[matName] ?? paletGerbong.other[matName];

    if (hex !== undefined) {
      child.material = new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.62,
        metalness: 0.05,
      });
    }
  });

  const rawBox = new THREE.Box3().setFromObject(train);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  train.scale.setScalar(2.70 / Math.max(rawSize.x, rawSize.y, rawSize.z));
  train.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(train);
  const center = box.getCenter(new THREE.Vector3());
  train.position.set(4.25 - center.x, permukaanLantai2 - box.min.y, 2.55 - center.z);
  scene.add(train);

  const carScale = 2.10;
  const bodyHeightMult = 1.32;
  const bodyChildMap = { '1st_0': '1st', '2nd_1': '2nd', '3rd_3': '3rd', '4th_5': '4th' };
  const carNodes = ['1st_0', '2nd_1', 'and_2', '3rd_3', 'and_4', '4th_5']
    .map((name) => train.getObjectByName(name))
    .filter(Boolean)
    .map((node) => {
      const baseX = node.position.x;
      const baseY = node.position.y;
      node.scale.setScalar(carScale);
      node.position.y = baseY;

      const bodyName = bodyChildMap[node.name];
      const body = bodyName ? node.getObjectByName(bodyName) : null;
      if (body) {
        node.updateMatrixWorld(true);
        const beforeMinY = new THREE.Box3().setFromObject(body).min.y;
        body.scale.y *= bodyHeightMult;
        body.updateMatrixWorld(true);
        const afterMinY = new THREE.Box3().setFromObject(body).min.y;
        const worldScaleY = node.getWorldScale(new THREE.Vector3()).y || 1;
        body.position.y += (beforeMinY - afterMinY) / worldScaleY;
      }

      return { node, offset: -baseX * carScale };
    });

  const halfStraight = 500;
  const radius = 1002;
  const straightLen = 2 * halfStraight;
  const arcLen = Math.PI * radius;
  const totalLen = 2 * straightLen + 2 * arcLen;

  function posisiDiRel(u) {
    const s = ((u % totalLen) + totalLen) % totalLen;
    if (s < straightLen) {
      return { x: halfStraight - s, z: radius, rotY: Math.PI / 2 };
    }
    if (s < straightLen + arcLen) {
      const a = (s - straightLen) / radius;
      return {
        x: -halfStraight - radius * Math.sin(a),
        z: radius * Math.cos(a),
        rotY: Math.PI / 2 - a,
      };
    }
    if (s < 2 * straightLen + arcLen) {
      const d = s - (straightLen + arcLen);
      return { x: -halfStraight + d, z: -radius, rotY: -Math.PI / 2 };
    }
    const a = (s - (2 * straightLen + arcLen)) / radius;
    return {
      x: halfStraight + radius * Math.sin(a),
      z: -radius * Math.cos(a),
      rotY: -Math.PI / 2 - a,
    };
  }

  let trackPhase = 250;
  const trainSpeed = 720;
  const updateTrain = (delta) => {
    trackPhase = (trackPhase + trainSpeed * delta) % totalLen;
    for (const { node, offset } of carNodes) {
      const p = posisiDiRel(trackPhase + offset);
      node.position.x = p.x;
      node.position.z = p.z;
      node.rotation.y = p.rotY;
    }
  };
  updateTrain(0);
  trainUpdaters.push(updateTrain);
  addToInventoryTray('Kereta Mainan', train);

  if (gltf.animations && gltf.animations.length > 0) {
    const wheelMixer = new THREE.AnimationMixer(train);
    wheelMixer.clipAction(gltf.animations[0]).play();
    workoutAnimations.push(wheelMixer);
  }
}, undefined, (error) => {
  console.error('Gagal memuat toy_train.glb:', error);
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
    addToInventoryTray('Bola Basket', grupBola);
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
  addToInventoryTray('Jendela', jendela);
});

// Ceruk jendela
const sillMat = new THREE.MeshStandardMaterial({ color: 0xFFF7EC, roughness: 0.75 });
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

const backSkyMat = new THREE.MeshBasicMaterial({ color: 0xFFFDF2 });
const backPanel = new THREE.Mesh(
  new THREE.BoxGeometry(0.02, yTop - yBottom, winW),
  [backSkyMat, wallOuterMat, wallOuterMat, wallOuterMat, wallOuterMat, wallOuterMat]
);
backPanel.position.set(-tebalDinding + 0.01, (yBottom + yTop) / 2, winZ);
backPanel.castShadow = false;
backPanel.receiveShadow = false;
scene.add(backPanel);

// SpotLight lembut dari ceruk jendela bagian bawah mengarah turun ke kasur
const windowLight = new THREE.SpotLight(0xfff0cc, 4.5, 12, Math.PI / 3.2, 0.85, 1.0);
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
  opacity: 0.055,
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
  const delta = clock.getDelta();
  const now = performance.now();
  for (let i = activeTweens.length - 1; i >= 0; i--) {
    const tw = activeTweens[i];
    const t = Math.min(1, (now - tw.start) / tw.duration);
    const k = tw.elastic ? easeOutElastic(t) : 1 - Math.pow(1 - t, 2);
    tw.obj[tw.prop].lerpVectors(tw.from, tw.to, k);
    tw.obj.updateMatrixWorld(true);
    if (t >= 1) activeTweens.splice(i, 1);
  }
  workoutAnimations.forEach((mixer) => mixer.update(delta));
  trainUpdaters.forEach((fn) => fn(delta));
  controls.update();
  renderer.render(scene, camera);
}
const clock = new THREE.Clock();
animate();
