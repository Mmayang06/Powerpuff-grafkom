import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/environments/RoomEnvironment.js';
import { buatRuangan } from './ruangan.js';
import { loadSemuaFurnitur } from './furnitur.js';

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


const room = buatRuangan(scene);
const { lebar, kedalaman, tinggi, tinggiLantai2 } = room;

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


loadSemuaFurnitur({ scene, gltfLoader, room, addToInventoryTray, addToInventoryGroup });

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
