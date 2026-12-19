import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import anime from 'animejs';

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
camera.position.set(44, 30, 44);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(9.5, 4.5, 9.5);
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
const tinggi = 13.0;
const tebalDinding = 0.35;
const tebalLantai = 0.25;
const tinggiAlas = 2.0;
const celah = 0.03;

function buatWallpaperBubbles() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#D8E7FF';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#E6F0FF';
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
  tex.repeat.set(4, 2.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const wallInnerMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  map: buatWallpaperBubbles(),
  roughness: 0.88,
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

// Helper membuat dinding berlubang jendela dengan UV wallpaper yang selaras
function buatDindingBerlubang(W, H, tebal, hx1, hx2, hy1, hy2) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(W, 0);
  shape.lineTo(W, H);
  shape.lineTo(0, H);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(hx1, hy1);
  hole.lineTo(hx2, hy1);
  hole.lineTo(hx2, hy2);
  hole.lineTo(hx1, hy2);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, { depth: tebal, bevelEnabled: false });
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) / W, pos.getY(i) / H);
  }
  uv.needsUpdate = true;

  // Pisahkan grup material: sisi depan dalam (+Z) pakai wallInnerMat, belakang & tepi lubang pakai wallOuterMat
  geo.clearGroups();
  const triCount = pos.count / 3;
  for (let t = 0; t < triCount; t++) {
    const nz = norm.getZ(t * 3);
    geo.addGroup(t * 3, 3, nz > 0.9 ? 0 : 1);
  }

  const mesh = new THREE.Mesh(geo, [wallInnerMat, wallOuterMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// Dinding belakang (berlubang di x = 10.9 untuk window_frame + blind)
const W_belakang = lebar + tebalDinding;
const H_dinding = tinggi + tinggiAlas;
const dindingBelakang = buatDindingBerlubang(
  W_belakang, H_dinding, tebalDinding,
  15.6 + tebalDinding - 1.15, 15.6 + tebalDinding + 1.15,
  6.75 + tinggiAlas, 10.65 + tinggiAlas
);
dindingBelakang.position.set(-tebalDinding, -tinggiAlas, -tebalDinding);
scene.add(dindingBelakang);

// Dinding kiri (berlubang di z = 14.5 untuk window tirai di area art corner)
const dindingKiri = buatDindingBerlubang(
  kedalaman, H_dinding, tebalDinding,
  kedalaman - 16.2, kedalaman - 12.8,
  4.85 + tinggiAlas, 9.15 + tinggiAlas
);
dindingKiri.rotation.y = Math.PI / 2;
dindingKiri.position.set(-tebalDinding, -tinggiAlas, kedalaman);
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

const lebarLoft = lebar;
const dalamPanggung = 7.6;
const tinggiPanggung = 5.2;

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

const plinthDepanGeo = new THREE.BoxGeometry(lebar - 0.10, tinggiPlinth, plinthDepth);
const plinthDepan = new THREE.Mesh(plinthDepanGeo, baseMat);
plinthDepan.position.set((lebar - 0.10) / 2, plinthY, plinthStartZ + plinthDepth / 2);
plinthDepan.castShadow = true;
plinthDepan.receiveShadow = true;
scene.add(plinthDepan);

// Mezzanine / Loft full setembok + tangga menyamping dengan bordes lebar + lemari built-in
const panggungGroup = new THREE.Group();
const matPutihLoft = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.82 });
const matHandle    = new THREE.MeshStandardMaterial({ color: 0x9BB4E3, roughness: 0.35, metalness: 0.3 });

// Badan bawah loft (menyatu dari -tinggiAlas sampai bawah lantai loft, rata dengan plinth kanan)
const tinggiBadanLoft = tinggiAlas + tinggiPanggung - tebalLantai;
const badanLoftGeo = new THREE.BoxGeometry(lebarLoft - 0.10, tinggiBadanLoft, dalamPanggung - 0.08);
const badanLoft = new THREE.Mesh(badanLoftGeo, matPutihLoft);
badanLoft.position.set((lebarLoft - 0.10) / 2, -tinggiAlas + tinggiBadanLoft / 2, (dalamPanggung - 0.08) / 2);
badanLoft.castShadow = true;
badanLoft.receiveShadow = true;
panggungGroup.add(badanLoft);

// Pilar sudut kanan loft
const pilarLoft = new THREE.Mesh(
  new RoundedBoxGeometry(0.36, tinggiPanggung, 0.36, 2, 0.05),
  matPutihLoft
);
pilarLoft.position.set(lebarLoft - 0.24, tinggiPanggung / 2, dalamPanggung - 0.18);
pilarLoft.castShadow = true;
pilarLoft.receiveShadow = true;
panggungGroup.add(pilarLoft);

// Papan lantai kayu di atas loft (full setembok)
const jumlahPapanLoft = 5;
const dalamPapanLoft = (dalamPanggung - celah * (jumlahPapanLoft - 1)) / jumlahPapanLoft;
const papanLoftGeo = new RoundedBoxGeometry(lebarLoft, tebalLantai, dalamPapanLoft, 3, 0.06);

for (let i = 0; i < jumlahPapanLoft; i++) {
  const papan = new THREE.Mesh(papanLoftGeo, plankMat);
  const posZ = dalamPapanLoft / 2 + i * (dalamPapanLoft + celah);
  papan.position.set(lebarLoft / 2, tinggiPanggung - tebalLantai / 2, posZ);
  papan.castShadow = true;
  papan.receiveShadow = true;
  panggungGroup.add(papan);
}

// Tangga menyamping dempet ke dinding kiri (dipendekkan ke x = 8.4 agar tidak menabrak speaker)
const tanggaStartX = 8.4;
const tanggaEndX = 2.6;
const jumlahStep = 6;
const lebarStepX = (tanggaStartX - tanggaEndX) / jumlahStep;
const dalamStepZ = 1.95;
const tanggaZ = dalamPanggung + dalamStepZ / 2;
const tinggiStepY = tinggiPanggung / (jumlahStep + 1);

// Bordes atas tangga lebar menempel dinding kiri (x = 0..3.6)
const bordesRiser = new THREE.Mesh(
  new THREE.BoxGeometry(tanggaEndX, tinggiPanggung - tebalLantai, dalamStepZ - 0.10),
  matPutihLoft
);
bordesRiser.position.set(tanggaEndX / 2, (tinggiPanggung - tebalLantai) / 2, tanggaZ - 0.05);
bordesRiser.castShadow = true;
bordesRiser.receiveShadow = true;
panggungGroup.add(bordesRiser);

const bordesTread = new THREE.Mesh(
  new RoundedBoxGeometry(tanggaEndX + 0.04, tebalLantai, dalamStepZ, 3, 0.05),
  plankMat
);
bordesTread.position.set(tanggaEndX / 2, tinggiPanggung - tebalLantai / 2, tanggaZ);
bordesTread.castShadow = true;
bordesTread.receiveShadow = true;
panggungGroup.add(bordesTread);

for (let s = 0; s < jumlahStep; s++) {
  const stepTopY = (s + 1) * tinggiStepY;
  const stepX = tanggaStartX - lebarStepX / 2 - s * lebarStepX;
  const riserH = stepTopY - tebalLantai;

  const riser = new THREE.Mesh(
    new THREE.BoxGeometry(lebarStepX - 0.04, riserH, dalamStepZ - 0.10),
    matPutihLoft
  );
  riser.position.set(stepX, riserH / 2, tanggaZ - 0.05);
  riser.castShadow = true;
  riser.receiveShadow = true;
  panggungGroup.add(riser);

  const tread = new THREE.Mesh(
    new RoundedBoxGeometry(lebarStepX + 0.06, tebalLantai, dalamStepZ, 3, 0.05),
    plankMat
  );
  tread.position.set(stepX, stepTopY - tebalLantai / 2, tanggaZ);
  tread.castShadow = true;
  tread.receiveShadow = true;
  panggungGroup.add(tread);
}

// Pegangan miring tangga + pegangan bordes atas lebar
const railTanggaZ = dalamPanggung + dalamStepZ - 0.12;
const pAtas = new THREE.Vector3(tanggaEndX, tinggiPanggung + 1.35, railTanggaZ);
const pBawah = new THREE.Vector3(tanggaStartX, 1.35, railTanggaZ);
const panjangHandrail = pAtas.distanceTo(pBawah);

const handrail = new THREE.Mesh(
  new RoundedBoxGeometry(panjangHandrail, 0.16, 0.16, 2, 0.04),
  railMat
);
handrail.position.copy(pAtas).add(pBawah).multiplyScalar(0.5);
handrail.rotation.z = Math.atan2(pBawah.y - pAtas.y, pBawah.x - pAtas.x);
handrail.castShadow = true;
panggungGroup.add(handrail);

const handrailBordes = new THREE.Mesh(
  new RoundedBoxGeometry(tanggaEndX, 0.16, 0.16, 2, 0.04),
  railMat
);
handrailBordes.position.set(tanggaEndX / 2, tinggiPanggung + 1.35, railTanggaZ);
handrailBordes.castShadow = true;
panggungGroup.add(handrailBordes);

for (const tiangX of [0.25, tanggaEndX, (tanggaEndX + tanggaStartX) / 2, tanggaStartX]) {
  const baseY = tiangX <= tanggaEndX
    ? tinggiPanggung
    : ((tiangX - tanggaStartX) / (tanggaEndX - tanggaStartX)) * tinggiPanggung;
  const hTiang = 1.35;
  const tiang = new THREE.Mesh(new RoundedBoxGeometry(0.14, hTiang, 0.14, 2, 0.03), railMat);
  tiang.position.set(tiangX, baseY + hTiang / 2, railTanggaZ);
  tiang.castShadow = true;
  panggungGroup.add(tiang);
}

// Pagar kayu di tepi depan loft (dari bukaan bordes x = 3.8 sampai ujung kanan loft x = 20)
const pagarPanggungGroup = new THREE.Group();
const pagarPanggungZ = dalamPanggung - 0.20;
const pagarStartX = tanggaEndX + 0.20;
const panjangPalang = lebarLoft - pagarStartX;

const tiangSudut = new THREE.Mesh(new RoundedBoxGeometry(0.28, 1.65, 0.28, 3, 0.05), railMat);
tiangSudut.position.set(pagarStartX, tinggiPanggung + 0.825, pagarPanggungZ);
tiangSudut.castShadow = true;
pagarPanggungGroup.add(tiangSudut);

const tiangKanan = new THREE.Mesh(new RoundedBoxGeometry(0.28, 1.65, 0.28, 3, 0.05), railMat);
tiangKanan.position.set(lebarLoft - 0.14, tinggiPanggung + 0.825, pagarPanggungZ);
tiangKanan.castShadow = true;
pagarPanggungGroup.add(tiangKanan);

const palangGeo = new RoundedBoxGeometry(panjangPalang, 0.18, 0.18, 3, 0.04);
const palangAtas = new THREE.Mesh(palangGeo, railMat);
palangAtas.position.set(pagarStartX + panjangPalang / 2, tinggiPanggung + 1.35, pagarPanggungZ);
palangAtas.castShadow = true;
pagarPanggungGroup.add(palangAtas);

const palangBawah = new THREE.Mesh(palangGeo, railMat);
palangBawah.position.set(pagarStartX + panjangPalang / 2, tinggiPanggung + 0.28, pagarPanggungZ);
palangBawah.castShadow = true;
pagarPanggungGroup.add(palangBawah);

const jumlahTiang = 11;
const tiangKecilGeo = new RoundedBoxGeometry(0.16, 1.35, 0.16, 3, 0.04);
const jarakTiang = (panjangPalang - 1.6) / (jumlahTiang - 1);
for (let i = 0; i < jumlahTiang; i++) {
  const tiang = new THREE.Mesh(tiangKecilGeo, railMat);
  const posX = pagarStartX + 0.80 + i * jarakTiang;
  tiang.position.set(posX, tinggiPanggung + 0.675, pagarPanggungZ);
  tiang.castShadow = true;
  pagarPanggungGroup.add(tiang);
}

panggungGroup.add(pagarPanggungGroup);

scene.add(panggungGroup);

// Furniture drag-and-drop: gunakan raycasting untuk memilih furniture,
// lalu Anime.js memberi easing saat furniture diangkat/dilepas.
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
  if (event.button !== 0) return;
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
  model.userData.originalScale = model.scale.clone();
  anime.remove(model.scale);
  anime({
    targets: model.scale,
    x: model.userData.originalScale.x * 1.05,
    y: model.userData.originalScale.y * 1.05,
    z: model.userData.originalScale.z * 1.05,
    duration: 160,
    easing: 'easeOutQuad',
  });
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
    canvas.style.cursor = hoveredModel ? 'grab' : 'default';
    return;
  }

  if (event.shiftKey) {
    const { model, level, verticalStartY, modelStartY } = activeDrag;
    const minY = level === 'loft' ? tinggiPanggung : 0;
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

  const { model, level, offset } = activeDrag;
  const target = dragIntersection.clone().add(offset);
  target.x = THREE.MathUtils.clamp(target.x, 0.5, lebar - 0.5);
  target.z = THREE.MathUtils.clamp(target.z, 0.5, (level === 'loft' ? dalamPanggung : kedalaman) - 0.5);

  if (level === 'loft') {
    model.position.x = target.x;
    model.position.z = target.z;
  } else {
    model.position.x = target.x;
    model.position.z = target.z;
  }
  model.updateMatrixWorld(true);
  event.preventDefault();
});

window.addEventListener('keydown', (event) => {
  const model = activeDrag ? activeDrag.model : hoveredModel;
  if (!model) return;

  const level = model.userData.dragLevel || 'floor';
  const minY = level === 'loft' ? tinggiPanggung : 0;
  const rotationStep = THREE.MathUtils.degToRad(15);

  if (event.key.toLowerCase() === 'q') model.rotation.y -= rotationStep;
  else if (event.key.toLowerCase() === 'e') model.rotation.y += rotationStep;
  else if (event.key.toLowerCase() === 'r') model.position.y = THREE.MathUtils.clamp(model.position.y + 0.25, minY, tinggi + 2);
  else if (event.key.toLowerCase() === 'f') model.position.y = THREE.MathUtils.clamp(model.position.y - 0.25, minY, tinggi + 2);
  else return;

  model.updateMatrixWorld(true);
  event.preventDefault();
});

function endFurnitureDrag(event) {
  if (!activeDrag) return;
  const { model } = activeDrag;
  const originalScale = model.userData.originalScale;
  anime.remove(model.scale);
  anime({
    targets: model.scale,
    x: originalScale.x,
    y: originalScale.y,
    z: originalScale.z,
    duration: 220,
    easing: 'easeOutElastic(1, .7)',
  });
  activeDrag = null;
  controls.enabled = true;
  if (event && canvas.hasPointerCapture(event.pointerId)) {
    canvas.releasePointerCapture(event.pointerId);
  }
}

canvas.addEventListener('pointerup', endFurnitureDrag);
canvas.addEventListener('pointercancel', endFurnitureDrag);

function buatGeometriBintang(radiusLuar, radiusDalam, tebal) {
  const shape = new THREE.Shape();
  const sudutAwal = Math.PI / 2;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? radiusLuar : radiusDalam;
    const a = sudutAwal + (i * Math.PI) / 5;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: tebal,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.07,
    bevelSegments: 4,
  });
  geo.center();
  return geo;
}

function buatKasurAwan() {
  const kasur = new THREE.Group();

  const matDipan       = new THREE.MeshStandardMaterial({ color: 0xFFF7EC, roughness: 0.80 });
  const matKasur       = new THREE.MeshStandardMaterial({ color: 0xF2F9FF, roughness: 0.88 });
  const matSelimut     = new THREE.MeshStandardMaterial({ color: 0x89C7E7, roughness: 0.85 });
  const matBiruMuda    = new THREE.MeshStandardMaterial({ color: 0xC4EBF1, roughness: 0.84 });
  const matKuningSoft  = new THREE.MeshStandardMaterial({ color: 0xFFF39C, roughness: 0.85 });
  const matKuningCerah = new THREE.MeshStandardMaterial({ color: 0xFFD94A, roughness: 0.72 });
  const matMata        = new THREE.MeshStandardMaterial({ color: 0x2B253A, roughness: 0.30 });
  const matPutih       = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.25 });
  const matPipi        = new THREE.MeshStandardMaterial({ color: 0xFFE699, roughness: 0.82 });

  const kakiGeo = new THREE.SphereGeometry(0.32, 20, 16);
  const posisiKaki = [
    [-3.15, 0.22, -2.05],
    [ 3.15, 0.22, -2.05],
    [-3.15, 0.22,  2.05],
    [ 3.15, 0.22,  2.05],
  ];
  for (const [kx, ky, kz] of posisiKaki) {
    const kaki = new THREE.Mesh(kakiGeo, matDipan);
    kaki.scale.set(1.0, 0.72, 1.0);
    kaki.position.set(kx, ky, kz);
    kasur.add(kaki);
  }

  const dipan = new THREE.Mesh(new RoundedBoxGeometry(7.5, 0.65, 5.1, 4, 0.24), matDipan);
  dipan.position.set(0, 0.62, 0);
  kasur.add(dipan);

  const papanHeadboard = new THREE.Mesh(new RoundedBoxGeometry(0.65, 1.85, 5.1, 4, 0.24), matDipan);
  papanHeadboard.position.set(-3.42, 1.40, 0);
  kasur.add(papanHeadboard);

  const gumpalanAwan = [
    { r: 1.22, y: 2.72, z:  0.00 },
    { r: 0.96, y: 2.50, z: -1.25 },
    { r: 0.96, y: 2.50, z:  1.25 },
    { r: 0.76, y: 2.12, z: -2.08 },
    { r: 0.76, y: 2.12, z:  2.08 },
  ];
  for (const g of gumpalanAwan) {
    const awan = new THREE.Mesh(new THREE.SphereGeometry(g.r, 28, 22), matDipan);
    awan.scale.set(0.46, 1.0, 1.0);
    awan.position.set(-3.42, g.y, g.z);
    kasur.add(awan);
  }

  const papanFootboard = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.92, 5.1, 4, 0.20), matDipan);
  papanFootboard.position.set(3.52, 0.96, 0);
  kasur.add(papanFootboard);

  const lekukFoot = [
    { r: 0.48, y: 1.38, z:  0.00 },
    { r: 0.38, y: 1.30, z: -1.35 },
    { r: 0.38, y: 1.30, z:  1.35 },
  ];
  for (const f of lekukFoot) {
    const bump = new THREE.Mesh(new THREE.SphereGeometry(f.r, 20, 16), matDipan);
    bump.scale.set(0.55, 0.75, 1.2);
    bump.position.set(3.52, f.y, f.z);
    kasur.add(bump);
  }

  const bintangKecilGeo = buatGeometriBintang(0.46, 0.23, 0.14);
  const bintangAtasKiri = new THREE.Mesh(bintangKecilGeo, matKuningCerah);
  bintangAtasKiri.rotation.y = Math.PI / 2;
  bintangAtasKiri.rotation.x = 0.25;
  bintangAtasKiri.position.set(-3.16, 3.18, -1.62);
  kasur.add(bintangAtasKiri);

  const bintangAtasKanan = new THREE.Mesh(bintangKecilGeo, matKuningCerah);
  bintangAtasKanan.scale.setScalar(0.80);
  bintangAtasKanan.rotation.y = Math.PI / 2;
  bintangAtasKanan.rotation.x = -0.32;
  bintangAtasKanan.position.set(-3.16, 2.94, 1.80);
  kasur.add(bintangAtasKanan);

  const sprei = new THREE.Mesh(new RoundedBoxGeometry(6.55, 0.55, 4.55, 4, 0.20), matKasur);
  sprei.position.set(0.05, 1.12, 0);
  kasur.add(sprei);

  const selimut = new THREE.Mesh(new RoundedBoxGeometry(4.55, 0.64, 4.72, 5, 0.26), matSelimut);
  selimut.position.set(1.05, 1.20, 0);
  kasur.add(selimut);

  const lipatan = new THREE.Mesh(new RoundedBoxGeometry(0.82, 0.68, 4.76, 5, 0.24), matKuningSoft);
  lipatan.position.set(-1.05, 1.22, 0);
  kasur.add(lipatan);

  const gelembungList = [
    { x: 0.35, z: -1.25, r: 0.30, mat: matBiruMuda },
    { x: 1.45, z: -0.55, r: 0.24, mat: matKuningSoft },
    { x: 2.25, z:  1.15, r: 0.32, mat: matBiruMuda },
    { x: 0.70, z:  1.40, r: 0.22, mat: matKuningSoft },
    { x: 2.35, z: -1.35, r: 0.20, mat: matBiruMuda },
    { x: 1.55, z:  0.65, r: 0.18, mat: matPutih },
  ];
  for (const b of gelembungList) {
    const bubble = new THREE.Mesh(new THREE.SphereGeometry(b.r, 18, 14), b.mat);
    bubble.scale.set(1.0, 0.22, 1.0);
    bubble.position.set(b.x, 1.52, b.z);
    kasur.add(bubble);
  }

  const bantalGeo = new RoundedBoxGeometry(1.32, 0.38, 1.82, 4, 0.17);
  const bantalKiri = new THREE.Mesh(bantalGeo, matBiruMuda);
  bantalKiri.position.set(-2.38, 1.56, -1.12);
  bantalKiri.rotation.z = -0.22;
  kasur.add(bantalKiri);

  const bantalKanan = new THREE.Mesh(bantalGeo, matKuningSoft);
  bantalKanan.position.set(-2.38, 1.56, 1.12);
  bantalKanan.rotation.z = -0.22;
  kasur.add(bantalKanan);

  const bantalBintang = new THREE.Mesh(buatGeometriBintang(0.74, 0.38, 0.24), matKuningCerah);
  bantalBintang.rotation.y = Math.PI / 2;
  bantalBintang.rotation.z = -0.22;
  bantalBintang.position.set(-1.92, 1.72, 0);
  kasur.add(bantalBintang);

  kasur.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  return kasur;
}

const kasurAwan = buatKasurAwan();
kasurAwan.scale.setScalar(0.86);
kasurAwan.rotation.y = 0;
kasurAwan.position.set(15.65, tinggiPanggung, 2.75);
registerDraggableModel(kasurAwan, 'loft');
panggungGroup.add(kasurAwan);

// Karpet awan empuk di lantai utama
function buatKarpetAwan() {
  const karpet = new THREE.Group();

  const matLuar   = new THREE.MeshStandardMaterial({ color: 0xFFF7EC, roughness: 0.92 });
  const matDalam  = new THREE.MeshStandardMaterial({ color: 0xC4EBF1, roughness: 0.92 });
  const matAksen  = new THREE.MeshStandardMaterial({ color: 0xFFF39C, roughness: 0.90 });

  // Lapisan dasar karpet berbentuk awan (gabungan silinder pipih lembut)
  const gumpalan = [
    { x:  0.0, z:  0.0, r: 3.1 },
    { x: -2.4, z:  0.2, r: 2.2 },
    { x:  2.4, z:  0.2, r: 2.2 },
    { x: -1.4, z: -1.5, r: 2.0 },
    { x:  1.4, z: -1.5, r: 2.0 },
    { x: -1.3, z:  1.6, r: 1.9 },
    { x:  1.3, z:  1.6, r: 1.9 },
  ];

  for (const g of gumpalan) {
    const luar = new THREE.Mesh(new THREE.CylinderGeometry(g.r, g.r + 0.06, 0.08, 32), matLuar);
    luar.position.set(g.x, 0.04, g.z);
    karpet.add(luar);

    const dalam = new THREE.Mesh(new THREE.CylinderGeometry(g.r * 0.80, g.r * 0.80, 0.04, 32), matDalam);
    dalam.position.set(g.x, 0.085, g.z);
    karpet.add(dalam);
  }

  // Aksen bintang kuning kecil di tengah karpet
  const bintangKarpet = new THREE.Mesh(buatGeometriBintang(0.75, 0.38, 0.04), matAksen);
  bintangKarpet.rotation.x = Math.PI / 2;
  bintangKarpet.position.set(0, 0.11, 0);
  karpet.add(bintangKarpet);

  karpet.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  return karpet;
}

const karpetAwan = buatKarpetAwan();
karpetAwan.scale.set(0.78, 1.0, 0.82);
karpetAwan.position.set(15.0, tinggiPanggung, 4.45);
panggungGroup.add(karpetAwan);

// Vanity pastel di loft: ditempatkan di samping jendela/back wall,
// tanpa menghalangi kasur maupun akses tangga.
function buatVanityPastel() {
  const vanity = new THREE.Group();
  const matCream = new THREE.MeshStandardMaterial({ color: 0xFFF7EC, roughness: 0.78 });
  const matPink = new THREE.MeshStandardMaterial({ color: 0x89C7E7, roughness: 0.72 });
  const matBlue = new THREE.MeshStandardMaterial({ color: 0xFFF39C, roughness: 0.78 });
  const matGold = new THREE.MeshStandardMaterial({ color: 0xFFD94A, roughness: 0.45, metalness: 0.18 });
  const matMirror = new THREE.MeshStandardMaterial({
    color: 0xDFF4FF,
    roughness: 0.12,
    metalness: 0.28,
  });

  const top = new THREE.Mesh(new RoundedBoxGeometry(4.8, 0.32, 1.55, 4, 0.12), matPink);
  top.position.set(0, 1.18, 0.52);
  vanity.add(top);

  const back = new THREE.Mesh(new RoundedBoxGeometry(4.8, 1.05, 0.42, 4, 0.12), matCream);
  back.position.set(0, 0.66, -0.12);
  vanity.add(back);

  for (const x of [-1.72, 1.72]) {
    const leg = new THREE.Mesh(new RoundedBoxGeometry(0.32, 1.15, 0.32, 3, 0.06), matCream);
    leg.position.set(x, 0.58, 0.52);
    vanity.add(leg);
  }

  for (const x of [-1.12, 0, 1.12]) {
    const drawer = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.62, 0.28, 3, 0.07), x === 0 ? matBlue : matCream);
    drawer.position.set(x, 0.68, 0.82);
    vanity.add(drawer);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), matGold);
    knob.position.set(x, 0.68, 1.01);
    vanity.add(knob);
  }

  const mirrorRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.13, 16, 64), matPink);
  mirrorRing.scale.set(1.15, 0.82, 1);
  mirrorRing.position.set(0, 3.25, 0.03);
  vanity.add(mirrorRing);

  const mirror = new THREE.Mesh(new THREE.CircleGeometry(1.18, 64), matMirror);
  mirror.scale.set(1.15, 0.82, 1);
  mirror.position.set(0, 3.25, 0.05);
  vanity.add(mirror);

  const accent = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 12, 32), matGold);
  accent.position.set(-1.35, 3.88, 0.05);
  accent.scale.set(1.25, 0.85, 1);
  vanity.add(accent);

  vanity.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return vanity;
}

const vanityPastel = buatVanityPastel();
vanityPastel.position.set(11.65, tinggiPanggung, 2.75);
vanityPastel.rotation.y = -Math.PI / 2;
registerDraggableModel(vanityPastel, 'loft');
panggungGroup.add(vanityPastel);

// Muat wardrobe & cermin di sudut kiri-belakang loft (seberang kasur)
const gltfLoader = new GLTFLoader();

function muatModelLoft(file, targetHeight, rotY, alignFn) {
  gltfLoader.load(file, (gltf) => {
    const model = gltf.scene;
    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const rawBox = new THREE.Box3().setFromObject(model);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const scale = targetHeight / (rawSize.y || 1);
    model.scale.setScalar(scale);
    model.rotation.y = rotY;
    model.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    alignFn(model, box, center);
    registerDraggableModel(model, 'loft');
    panggungGroup.add(model);
  });
}

// wardrobe 1
const warnaChildrenWardrobe = {
  vray_shelf:               0xFFF7EC, // rak utama rumah-rumahan -> krem-putih (sama dengan first_wardrobe)
  'vray_18_-_Default345':   0xFFF7EC, // badan & laci bawah -> krem-putih (sama dengan first_wardrobe)
  'vray_02_-_Default345':   0xFFF7EC, // detail badan lemari -> krem-putih
  'vray_04_-_Default5467':  0xFFF7EC, // kaki/hanger -> krem-putih
  'vray_17_-_Default':      0xFFF39C, // aksen kuning pastel
  vray_Material_167:        0xADD8E5, // kotak/keranjang -> biru muda
  vray_Material_167_0:      0xFFF39C, // kotak/keranjang -> kuning pastel
  vray_Material_2143575057: 0xC4EBF1, // aksen biru es
  Line001__0:               0xE4BEAE, // gantungan/tiang
  vray_Farb:                0x89C7E7, // mainan/aksen biru Bubbles
  vray_Farb254:             0xFFD94A, // mainan/aksen kuning cerah
  vray_dress1:              0x89C7E7, // dress gantung -> biru Bubbles
  vray_Fabric4173287:       0xFFF39C, // baju gantung -> kuning pastel
  vray_Fabric4241:          0xADD8E5, // baju gantung -> biru muda
  vray_Fabric256:           0xFFF39C, // baju gantung -> kuning pastel lembut
  vray_Fabric417:           0xC4EBF1, // baju/kain -> biru es
  vray_Fabric41732:         0xFFD94A, // aksen kain -> kuning cerah
  vray_Fabric4242:          0x89C7E7, // kain -> biru Bubbles
  vray_Fabric4242665:       0xFFF39C, // kain -> kuning pastel
  vray_Fabric2:             0xADD8E5, // kain -> biru muda
  vray_Fabric2_0:           0xADD8E5, // kain -> biru muda pastel
  vray_Fabric22:            0xC4EBF1, // kain -> biru es
  vray_Fabric2222:          0xFFF7EC, // kain -> krem putih
  vray_Fabric25634:         0x89C7E7, // kain -> biru Bubbles
  vray_Fabric259:           0xFFF39C, // kain -> kuning pastel
  vray_Fabric259_0:         0xADD8E5, // kain -> biru muda
  vray_linens:              0xFFF7EC, // lipatan baju -> krem putih
  vray_linens_0:            0xC4EBF1, // lipatan baju -> biru es
  vray_linens5:             0xFFF39C, // lipatan baju -> kuning pastel
  vray_vray_White_bottom:   0xFFFBF2, // bagian bawah putih hangat
  vray_vray_White_fabric:   0xFFFFFF, // kain putih bersih
  vray_vray_Black_fabric:   0x5A7EA8, // kain biru tua lembut
  vray_vray_Fibers:         0xE4BEAE, // keranjang anyaman krem kayu
  vray_vray_Plastic:        0xFFD94A, // aksen plastik kuning cerah
  Kedi2_Slot_4:             0x2B253A, // mata boneka kucing
  Kedi2_Slot_4_0:           0x2B253A, // detail boneka kucing
  vray__null:               0xFFF7EC,
};

muatModelLoft('./childrens_wardrobe.glb', 4.6, Math.PI / 2, (model, box, center) => {
  model.traverse((child) => {
    if (child.isMesh && child.material) {
      const hex = warnaChildrenWardrobe[child.material.name];
      if (hex !== undefined) {
        child.material.color.setHex(hex);
        child.material.roughness = 0.80;
      }
    }
  });
  model.position.set(0.25 - box.min.x, tinggiPanggung - box.min.y, 5.05 - center.z);
});

// wardrobe 2
muatModelLoft('./first_wardrobe.glb', 4.0, 0, (model, box, center) => {
  model.position.set(6.35 - center.x, tinggiPanggung - box.min.y, 0.25 - box.min.z);
  model.updateMatrixWorld(true);

  const worldBox = new THREE.Box3().setFromObject(model);
  const worldSize = worldBox.getSize(new THREE.Vector3());
  const tmpPos = new THREE.Vector3();
  const tmpCol = new THREE.Color();

  model.traverse((child) => {
    if (child.isMesh && child.geometry) {
      const geo = child.geometry.clone();
      const posAttr = geo.attributes.position;
      const colors = new Float32Array(posAttr.count * 3);

      for (let i = 0; i < posAttr.count; i++) {
        tmpPos.fromBufferAttribute(posAttr, i).applyMatrix4(child.matrixWorld);
        const nx = (tmpPos.x - worldBox.min.x) / (worldSize.x || 1);
        const ny = (tmpPos.y - worldBox.min.y) / (worldSize.y || 1);
        const nz = (tmpPos.z - worldBox.min.z) / (worldSize.z || 1);

        let hex;
        if (ny > 0.91 || ny < 0.05 || nx < 0.045 || nx > 0.955 || nz < 0.14) {
          // Rangka luar lemari -> krem-putih bersih
          hex = 0xFFF7EC;
        } else if (nz > 0.72 && (nx < 0.34 || nx > 0.56)) {
          // Pintu geser kiri & kanan -> biru langit Bubbles
          hex = 0x89C7E7;
        } else if (ny > 0.74) {
          // Lipatan baju & rak atas -> kuning pastel & krem kayu
          hex = ny > 0.80 ? 0xFFF39C : 0xE4BEAE;
        } else if (ny > 0.30) {
          // Baju gantung di tengah -> warna-warni pastel berbeda tiap baju
          if (nx < 0.39) hex = 0xFFD94A;
          else if (nx < 0.48) hex = 0x89C7E7;
          else hex = 0xC4EBF1;
        } else {
          // Kotak penyimpanan bawah -> krem kayu & kuning pastel
          hex = nx < 0.45 ? 0xE4BEAE : 0xFFF39C;
        }

        tmpCol.setHex(hex);
        colors[i * 3]     = tmpCol.r;
        colors[i * 3 + 1] = tmpCol.g;
        colors[i * 3 + 2] = tmpCol.b;
      }

      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      child.geometry = geo;
      child.material = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        vertexColors: true,
        roughness: 0.78,
      });
    }
  });
});

// kaca
muatModelLoft('./mirror.glb', 4.8, Math.PI / 4, (model, box, center) => {
  model.traverse((child) => {
    if (child.isMesh && child.material) {
      if (child.material.name === 'Base') {
        child.material.color.setHex(0xFFF7EC); // bingkai krem-putih sama dengan kedua wardrobe
        child.material.roughness = 0.72;
      } else if (child.material.name === 'Espejo') {
        child.material.color.setHex(0xE8F4FF); // kaca cermin biru es cerah mengilap
        child.material.metalness = 0.25;
        child.material.roughness = 0.15;
        child.material.side = THREE.DoubleSide;
      }
    }
  });
  model.position.set(2.05 - center.x, tinggiPanggung - box.min.y, 2.5 - center.z);
});

// Helper muat furnitur di lantai bawah (y = 0)
function muatModelLantaiBawah(file, targetHeight, rotY, alignFn) {
  gltfLoader.load(file, (gltf) => {
    const model = gltf.scene;
    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const rawBox = new THREE.Box3().setFromObject(model);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const scale = targetHeight / (rawSize.y || 1);
    model.scale.setScalar(scale);
    model.rotation.y = rotY;
    model.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    alignFn(model, box, center);
    registerDraggableModel(model, 'floor');
    scene.add(model);
  });
}

// 4. Sofa 2-Seater (denver_sofa_2_seat.glb) di area tengah-kanan lantai bawah
const warnaDenverSofa = {
  Denver_Sofa_3_Fabric_1: 0x89C7E7, // badan sofa -> biru langit Bubbles
  Denver_Sofa_2_Fabric_2: 0xFFF7EC, // bantal/sandaran -> krem putih
  Denver_Sofa_2_Fabric_3: 0xFFF39C, // bantal -> kuning pastel
  Denver_Sofa_2_Fabric_4: 0xC4EBF1, // bantal -> biru es muda
  Denver_Sofa_2_Fabric_5: 0xFFF7EC, // bantal -> krem putih
  Denver_Sofa_3_Fabric_6: 0xFFD94A, // bantal aksen -> kuning cerah
  Denver_Sofa_2_Fabric_7: 0xFFF39C, // bantal kecil -> kuning pastel
  Denver_Sofa_2_m1:       0xE4BEAE, // detail kayu/list -> krem kayu
  Denver_Sofa_2_m2:       0xE4BEAE, // kaki/detail -> krem kayu
};

muatModelLantaiBawah('./denver_sofa_2_seat.glb', 2.5, Math.PI, (model, box, center) => {
  model.traverse((child) => {
    if (child.isMesh && child.material) {
      child.material = child.material.clone();
      const hex = warnaDenverSofa[child.material.name];
      if (hex !== undefined) {
        child.material.map = null;
        child.material.color.setHex(hex);
        child.material.roughness = 0.85;
        child.material.needsUpdate = true;
      }
    }
  });
  model.position.set(13.8 - center.x, 0 - box.min.y, 17.6 - center.z);
});

// Karpet lembut di bawah sofa.
const rugGeo = new THREE.CircleGeometry(4.2, 64);
const rugMat = new THREE.MeshStandardMaterial({
  color: 0xC4EBF1,
  roughness: 0.92,
});
const sofaRug = new THREE.Mesh(rugGeo, rugMat);
sofaRug.rotation.x = -Math.PI / 2;
sofaRug.scale.set(1.25, 0.72, 1);
sofaRug.position.set(13.8, 0.035, 16.0);
sofaRug.receiveShadow = true;
scene.add(sofaRug);

// 4b. Corner Art (painter_tools.glb) di sudut kiri lantai bawah
muatModelLantaiBawah('./painter_tools.glb', 4.2, Math.PI / 2, (model, box, center) => {
  const paletArt = [0x89C7E7, 0xFFF39C, 0xFFF7EC, 0xFFD94A, 0xADD8E5];
  let idx = 0;
  model.traverse((child) => {
    if (child.isMesh && child.material) {
      child.material = child.material.clone();
      const n = child.name.toLowerCase();
      let hex;
      if (n.startsWith('desk')) hex = 0xFFF7EC;
      else if (n.startsWith('cloth')) hex = 0x89C7E7;
      else if (n.startsWith('pic')) hex = 0xFFF39C;
      else if (n.startsWith('frame')) hex = 0xE4BEAE;
      else if (n.startsWith('paper')) hex = 0xFFFFFF;
      else if (n.includes('board')) hex = 0xADD8E5;
      else if (n.startsWith('can:')) hex = 0xFFD94A;
      else hex = paletArt[idx++ % paletArt.length];

      child.material.color.setHex(hex);
      child.material.roughness = 0.80;
      child.material.needsUpdate = true;
    }
  });
  model.position.set(0.55 - box.min.x, 0 - box.min.y, 14.5 - center.z);
});

// Helper ganti piksel pink/magenta pada tekstur menjadi biru langit Bubbles
function remapPinkToBlueTexture(srcTexture) {
  const img = srcTexture?.image;
  if (!img) return srcTexture;
  const c = document.createElement('canvas');
  c.width = img.width || img.naturalWidth;
  c.height = img.height || img.naturalHeight;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, c.width, c.height);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const r = d[i], g = d[i + 1], b = d[i + 2];
    // Deteksi piksel bernuansa pink / magenta / ungu kemerahan
    if (r > g + 18 && b > g + 6) {
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const shade = 0.72 + 0.42 * lum;
      d[i]     = Math.min(255, Math.round(0x89 * shade));
      d[i + 1] = Math.min(255, Math.round(0xC7 * shade));
      d[i + 2] = Math.min(255, Math.round(0xE7 * shade));
    }
  }
  ctx.putImageData(imgData, 0, 0);
  const outTex = new THREE.CanvasTexture(c);
  outTex.flipY = srcTexture.flipY;
  outTex.colorSpace = THREE.SRGBColorSpace;
  outTex.needsUpdate = true;
  return outTex;
}

// Desktop cute di bawah tangga (warna pink/ungu bawaan diubah ke biru & kuning Bubbles)
const warnaDesktopBubbles = {
  Material_59: 0x89C7E7, // pink -> biru langit Bubbles
  Material_65: 0xADD8E5, // pink -> biru muda
  Material_66: 0xFFF39C, // pink -> kuning pastel
  Material_60: 0xC4EBF1, // ungu -> biru es muda
};

muatModelLantaiBawah('./desktop_cute.glb', 3.6, 0, (model, box, center) => {
  const remappedMaps = new Map();
  model.traverse((child) => {
    if (child.isMesh && child.material) {
      child.material = child.material.clone();
      if (child.material.map) {
        if (!remappedMaps.has(child.material.map)) {
          remappedMaps.set(child.material.map, remapPinkToBlueTexture(child.material.map));
        }
        child.material.map = remappedMaps.get(child.material.map);
      }
      const hex = warnaDesktopBubbles[child.material.name];
      if (hex !== undefined) {
        child.material.color.setHex(hex);
      }
      child.material.roughness = 0.78;
      child.material.needsUpdate = true;
    }
  });
  model.position.set(3.2 - center.x, 0 - box.min.y, 10.6 - center.z);
});

// Speaker set: rapi berpasangan di kiri-kanan meja TV (stereo hitam dihapus)

gltfLoader.load('./speaker_set.glb', (gltf) => {
  const src = gltf.scene;
  const meshes = [];
  src.traverse((child) => {
    if (child.isMesh) meshes.push(child);
  });

  // Ambil hanya 1 menara speaker utama (mesh index 2, 3, 4) agar rapi tidak bertumpuk
  meshes.forEach((m, idx) => {
    if (idx < 2 || idx > 4) m.removeFromParent();
  });

  const warnaSpeaker = {
    SpeakerPlastic1: 0x89C7E7, // bodi -> biru langit Bubbles
    SpeakerPlastic2: 0xFFF7EC, // panel belakang -> krem-putih
    SpeakerSpeaker1: 0xFFF39C, // corong speaker -> kuning pastel
  };

  src.traverse((child) => {
    if (child.isMesh && child.material) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.material = child.material.clone();
      child.material.map = null;
      const hex = warnaSpeaker[child.material.name] ?? 0x89C7E7;
      child.material.color.setHex(hex);
      child.material.roughness = 0.75;
      child.material.needsUpdate = true;
    }
  });

  const rawBox = new THREE.Box3().setFromObject(src);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  src.scale.setScalar(2.35 / (rawSize.y || 1));
  src.rotation.y = 0;
  src.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(src);
  const center = box.getCenter(new THREE.Vector3());

  // Speaker kiri & kanan sejajar rapi mengapit meja TV
  src.position.set(10.75 - center.x, 0 - box.min.y, 8.25 - center.z);
  registerDraggableModel(src, 'floor');
  scene.add(src);

  const rightSpeaker = src.clone(true);
  rightSpeaker.position.set(17.85 - center.x, 0 - box.min.y, 8.25 - center.z);
  registerDraggableModel(rightSpeaker, 'floor');
  scene.add(rightSpeaker);
});

// Bookcase art supplies: dipotong menjadi 1 rak terbesar saja + warna pastel tema Bubbles
gltfLoader.load('./bookcase_for_art_supplies.glb', (gltf) => {
  const shelf = gltf.scene;
  shelf.updateMatrixWorld(true);

  const paletArtShelf = [0xFFF7EC, 0x89C7E7, 0xFFF39C, 0xFFD94A, 0xC4EBF1];
  const keptWorldBox = new THREE.Box3();
  const vWorld = new THREE.Vector3();
  let meshIdx = 0;

  shelf.traverse((child) => {
    if (child.isMesh && child.geometry) {
      child.castShadow = true;
      child.receiveShadow = true;

      if (child.material) {
        child.material = child.material.clone();
        child.material.map = null;
        child.material.color.setHex(paletArtShelf[meshIdx % paletArtShelf.length]);
        child.material.roughness = 0.80;
        child.material.needsUpdate = true;
      }
      meshIdx++;

      const geo = child.geometry.clone();
      const pos = geo.attributes.position;
      const idx = geo.index;

      if (idx) {
        const kept = [];
        const va = new THREE.Vector3();
        const vb = new THREE.Vector3();
        const vc = new THREE.Vector3();
        for (let i = 0; i < idx.count; i += 3) {
          const a = idx.getX(i);
          const b = idx.getX(i + 1);
          const c = idx.getX(i + 2);
          va.fromBufferAttribute(pos, a).applyMatrix4(child.matrixWorld);
          vb.fromBufferAttribute(pos, b).applyMatrix4(child.matrixWorld);
          vc.fromBufferAttribute(pos, c).applyMatrix4(child.matrixWorld);

          const cz = (va.z + vb.z + vc.z) / 3;
          // Ambil hanya 1 modul rak tertinggi/terbesar (worldZ <= -0.08)
          if (cz > -0.08) continue;
          kept.push(a, b, c);
          keptWorldBox.expandByPoint(va);
          keptWorldBox.expandByPoint(vb);
          keptWorldBox.expandByPoint(vc);
        }
        geo.setIndex(kept);
        geo.computeBoundingSphere();
      }

      child.geometry = geo;
    }
  });

  if (!keptWorldBox.isEmpty()) {
    const rawSize = keptWorldBox.getSize(new THREE.Vector3());
    const scale = 4.4 / (rawSize.y || 1);
    shelf.scale.setScalar(scale);
    shelf.rotation.y = Math.PI / 2;
    shelf.updateMatrixWorld(true);

    // Hitung batas hasil rotasi dari keptWorldBox
    const corners = [
      new THREE.Vector3(keptWorldBox.min.x, keptWorldBox.min.y, keptWorldBox.min.z),
      new THREE.Vector3(keptWorldBox.max.x, keptWorldBox.min.y, keptWorldBox.min.z),
      new THREE.Vector3(keptWorldBox.min.x, keptWorldBox.max.y, keptWorldBox.min.z),
      new THREE.Vector3(keptWorldBox.max.x, keptWorldBox.max.y, keptWorldBox.min.z),
      new THREE.Vector3(keptWorldBox.min.x, keptWorldBox.min.y, keptWorldBox.max.z),
      new THREE.Vector3(keptWorldBox.max.x, keptWorldBox.min.y, keptWorldBox.max.z),
      new THREE.Vector3(keptWorldBox.min.x, keptWorldBox.max.y, keptWorldBox.max.z),
      new THREE.Vector3(keptWorldBox.max.x, keptWorldBox.max.y, keptWorldBox.max.z),
    ];
    const finalBox = new THREE.Box3();
    for (const pt of corners) {
      pt.applyMatrix4(shelf.matrixWorld);
      finalBox.expandByPoint(pt);
    }
    const finalCenter = finalBox.getCenter(new THREE.Vector3());
    shelf.position.set(3.6 - finalCenter.x, 0 - finalBox.min.y, 18.2 - finalCenter.z);
  }

  registerDraggableModel(shelf, 'floor');
  scene.add(shelf);
});

// 4c. Jendela bertirai di dinding kiri bagian art corner (window.glb)
gltfLoader.load('./window.glb', (gltf) => {
  const win = gltf.scene;
  const warnaWin = {
    lambert2: 0xE4BEAE, // batang gorden -> krem kayu
    lambert3: 0x89C7E7, // gorden -> biru langit Bubbles
    lambert7: 0xFFF7EC, // kusen dalam -> krem putih
    blinn1:   0xFFFFFF, // kusen luar -> putih bersih
  };
  win.traverse((child) => {
    if (child.isMesh && child.material) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.material = child.material.clone();
      const hex = warnaWin[child.material.name];
      if (hex !== undefined) {
        child.material.color.setHex(hex);
        child.material.roughness = 0.78;
      }
    }
  });

  const rawBox = new THREE.Box3().setFromObject(win);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  win.scale.setScalar(5.1 / (rawSize.y || 1));
  win.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(win);
  const center = box.getCenter(new THREE.Vector3());
  win.position.set(-0.08 - box.min.x, 4.4 - box.min.y, 14.5 - center.z);
  scene.add(win);
});

// 4d. Window frame + blind di sebelah kasur pada dinding belakang loft (window_frame.glb + window_blind_-_3mb.glb)
const jendelaLoftX = 15.6;
gltfLoader.load('./window_frame.glb', (gltf) => {
  const winFrame = gltf.scene;
  winFrame.traverse((child) => {
    if (child.isMesh && child.material) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.material = child.material.clone();
      const isGlass = child.name.includes('1121');
      if (isGlass) {
        child.material.color.setHex(0xDFF2FF);
        child.material.transparent = true;
        child.material.opacity = 0.22;
        child.material.roughness = 0.1;
      } else {
        child.material.color.setHex(0xFFF7EC);
        child.material.roughness = 0.78;
      }
    }
  });

  const rawBox = new THREE.Box3().setFromObject(winFrame);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  winFrame.scale.setScalar(4.4 / (rawSize.y || 1));
  winFrame.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(winFrame);
  const center = box.getCenter(new THREE.Vector3());
  winFrame.position.set(jendelaLoftX - center.x, 6.5 - box.min.y, -0.06 - box.min.z);
  panggungGroup.add(winFrame);
});

gltfLoader.load('./window_blind_-_3mb.glb', (gltf) => {
  const blind = gltf.scene;
  blind.traverse((child) => {
    if (child.isMesh && child.material) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.material = child.material.clone();
      child.material.color.setHex(0xFFFDF7);
      child.material.roughness = 0.82;
    }
  });

  const rawBox = new THREE.Box3().setFromObject(blind);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  blind.scale.setScalar(3.5 / (rawSize.y || 1));
  blind.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(blind);
  const center = box.getCenter(new THREE.Vector3());
  blind.position.set(jendelaLoftX - center.x, 7.15 - box.min.y, 0.18 - box.min.z);
  panggungGroup.add(blind);
});

// 4e. Stuffed animals tersebar di kamar
// Gajah duduk di atas selimut kasur awan (loft)
muatModelLoft('./elephant_stuffed_toy.glb', 1.4, -0.6, (model, box, center) => {
  model.position.set(17.35 - center.x, tinggiPanggung + 1.32 - box.min.y, 2.75 - center.z);
});

// Domba di lantai bawah dekat sofa
muatModelLantaiBawah('./stuffed_sheep.glb', 1.4, -0.5, (model, box, center) => {
  model.traverse((child) => {
    if (child.isMesh && child.material) {
      child.material = child.material.clone();
      if (child.material.name === 'Material') child.material.color.setHex(0xFFF7EC);
      else if (child.material.name === 'Ribbon') child.material.color.setHex(0x89C7E7);
      else if (child.material.name === 'Face') child.material.color.setHex(0x2B253A);
      child.material.roughness = 0.85;
    }
  });
  model.position.set(7.4 - center.x, 0 - box.min.y, 16.8 - center.z);
});

// Boneka merah di pojok depan area art
muatModelLantaiBawah('./handmade_stuffed_toy_red.glb', 1.35, 0.6, (model, box, center) => {
  model.position.set(4.8 - center.x, 0 - box.min.y, 17.6 - center.z);
});

// cube shelf
gltfLoader.load('./cube_shelf.glb', (gltf) => {
  const baseModel = gltf.scene;
  baseModel.visible = true;
  baseModel.traverse((child) => {
    if (child.isMesh && child.material) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.material = child.material.clone();
      child.material.color.setHex(0xFFF7EC); // krem-putih sama persis dengan first_wardrobe
      child.material.roughness = 0.78;
    }
  });

  const rawBox = new THREE.Box3().setFromObject(baseModel);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  const scale = 4.4 / (rawSize.y || 1);
  baseModel.scale.setScalar(scale);
  baseModel.rotation.y = -Math.PI / 2;
  baseModel.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(baseModel);
  const size = box.getSize(new THREE.Vector3());
  const jumlahRak = 2;
  const totalPanjangZ = size.z * jumlahRak;
  const startZ = dalamPanggung + 0.5 + ((kedalaman - dalamPanggung - 0.8) - totalPanjangZ) / 2;

  for (let i = 0; i < jumlahRak; i++) {
    const rak = i === 0 ? baseModel : baseModel.clone(true);
    if (i === 1) {
      rak.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material = child.material.clone();
          child.material.color.setHex(0x89C7E7);
          child.material.roughness = 0.82;
        }
      });
    }
    rak.position.set(
      lebar - 0.25 - box.max.x,
      0 - box.min.y,
      startZ + i * size.z - box.min.z
    );
    registerDraggableModel(rak, 'floor');
    scene.add(rak);
  }

  // meja tv
  const tvTable = baseModel.clone(true);
  tvTable.position.set(0, 0, 0);
  tvTable.rotation.set(0, 0, 0);
  tvTable.scale.set(0.014, 0.0036, 0.012);
  tvTable.updateMatrixWorld(true);

  const tvBox = new THREE.Box3().setFromObject(tvTable);
  const tvCenter = tvBox.getCenter(new THREE.Vector3());
  tvTable.position.set(14.3 - tvCenter.x, 0 - tvBox.min.y, dalamPanggung + 0.06 - tvBox.min.z);
  tvTable.updateMatrixWorld(true);
  const placedTvTableBox = new THREE.Box3().setFromObject(tvTable);
  const tvTableTopY = placedTvTableBox.max.y;
  registerDraggableModel(tvTable, 'floor');
  scene.add(tvTable);

  // tv
  gltfLoader.load('./tele.glb', (tvGltf) => {
    const tv = tvGltf.scene;
    tv.visible = true;
    tv.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const rawTvBox = new THREE.Box3().setFromObject(tv);
    const rawTvSize = rawTvBox.getSize(new THREE.Vector3());
    const tvScale = 2.4 / (rawTvSize.y || 1);
    tv.scale.setScalar(tvScale);
    tv.updateMatrixWorld(true);

    const scaledTvBox = new THREE.Box3().setFromObject(tv);
    const scaledTvCenter = scaledTvBox.getCenter(new THREE.Vector3());
    tv.position.set(
      14.3 - scaledTvCenter.x,
      tvTableTopY - scaledTvBox.min.y,
      dalamPanggung + 0.65 - scaledTvCenter.z
    );
    registerDraggableModel(tv, 'floor');
    scene.add(tv);

    // Dinosaurus duduk di sebelah TV di atas meja TV
    muatModelLantaiBawah('./stuffed_animal_dinosaur.glb', 1.15, -0.35, (dino, dBox, dCenter) => {
      dino.position.set(11.9 - dCenter.x, tvTableTopY - dBox.min.y, dalamPanggung + 0.65 - dCenter.z);
    });
  }, undefined, (error) => {
    console.error('[kamar_bbl] Failed to load tele.glb', error);
  });
}, undefined, (error) => {
  console.error('[kamar_bbl] Failed to load cube_shelf.glb', error);
});

// Wall panel 3D (menyesuaikan area loft kiri-belakang dan area double-height kanan)
function buatWallPanel() {
  const panelGroup = new THREE.Group();
  const matLis = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.78 });
  const matIsi = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.85 });

  const tinggiRailLoftY = tinggiPanggung + 2.55;
  const tinggiRailBawahY = 3.25;

  function tambahPanelBelakang(startX, width, baseY, railY, count) {
    const backingH = railY - baseY;
    const backing = new THREE.Mesh(new THREE.BoxGeometry(width, backingH, 0.025), matLis);
    backing.position.set(startX + width / 2, baseY + backingH / 2, 0.0125);
    panelGroup.add(backing);

    const rail = new THREE.Mesh(new RoundedBoxGeometry(width, 0.15, 0.14, 2, 0.03), matLis);
    rail.position.set(startX + width / 2, railY, 0.05);
    panelGroup.add(rail);

    const base = new THREE.Mesh(new RoundedBoxGeometry(width, 0.22, 0.12, 2, 0.03), matLis);
    base.position.set(startX + width / 2, baseY + 0.11, 0.04);
    panelGroup.add(base);

    const slotW = width / count;
    const panelH = (railY - 0.20) - (baseY + 0.34);
    const centerY = (baseY + 0.34) + panelH / 2;

    for (let i = 0; i < count; i++) {
      const cx = startX + slotW * (i + 0.5);
      const pw = slotW - 0.55;
      const bingkai = new THREE.Mesh(new RoundedBoxGeometry(pw, panelH, 0.06, 2, 0.025), matLis);
      bingkai.position.set(cx, centerY, 0.032);
      panelGroup.add(bingkai);

      const isi = new THREE.Mesh(new RoundedBoxGeometry(pw - 0.24, panelH - 0.24, 0.07, 2, 0.02), matIsi);
      isi.position.set(cx, centerY, 0.038);
      panelGroup.add(isi);
    }
  }

  function tambahPanelKiri(startZ, depth, baseY, railY, count) {
    const backingH = railY - baseY;
    const backing = new THREE.Mesh(new THREE.BoxGeometry(0.025, backingH, depth), matLis);
    backing.position.set(0.0125, baseY + backingH / 2, startZ + depth / 2);
    panelGroup.add(backing);

    const rail = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.15, depth, 2, 0.03), matLis);
    rail.position.set(0.05, railY, startZ + depth / 2);
    panelGroup.add(rail);

    const base = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.22, depth, 2, 0.03), matLis);
    base.position.set(0.04, baseY + 0.11, startZ + depth / 2);
    panelGroup.add(base);

    const slotD = depth / count;
    const panelH = (railY - 0.20) - (baseY + 0.34);
    const centerY = (baseY + 0.34) + panelH / 2;

    for (let i = 0; i < count; i++) {
      const cz = startZ + slotD * (i + 0.5);
      const pd = slotD - 0.55;
      const bingkai = new THREE.Mesh(new RoundedBoxGeometry(0.06, panelH, pd, 2, 0.025), matLis);
      bingkai.position.set(0.032, centerY, cz);
      panelGroup.add(bingkai);

      const isi = new THREE.Mesh(new RoundedBoxGeometry(0.07, panelH - 0.24, pd - 0.24, 2, 0.02), matIsi);
      isi.position.set(0.038, centerY, cz);
      panelGroup.add(isi);
    }
  }

  // Wall panel hanya di lantai bawah (sisi dinding kiri di depan loft)
  tambahPanelKiri(dalamPanggung, kedalaman - dalamPanggung, 0, tinggiRailBawahY, 4);

  panelGroup.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  return panelGroup;
}

scene.add(buatWallPanel());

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