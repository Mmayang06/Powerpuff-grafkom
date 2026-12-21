import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buatRuangan } from './ruangan.js';
import { loadSemuaFurnitur } from './furnitur.js';
import { setupBlossomCelebration } from './character.js';

const canvas = document.getElementById('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = null;

const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.08;

const camera = new THREE.PerspectiveCamera(22, window.innerWidth / window.innerHeight, 0.1, 300);
camera.position.set(28, 22, 28);

// ruangan diposisikan seimbang di tengah layar (sedikit ke kanan agar dinding kiri tidak tertutup katalog)
function updateCameraViewOffset() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.setViewOffset(w, h, -w * 0.03, 0, w, h);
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
const { lebar, kedalaman, tinggi, tinggiLantai2, zMaksL2, batasXLantai2, updateWindowHoles } = room;

const placedWindows = new Set();
function syncWindowHoles() {
  if (!updateWindowHoles) return;
  const holes = [];
  const collect = (obj) => {
    if (!obj || !obj.parent) return;
    const wall = obj.userData.wallSide || (obj.position.z < 0.35 ? 'back' : 'left');
    holes.push({
      wall,
      coord: wall === 'left' ? obj.position.z : obj.position.x,
      yBottom: obj.position.y,
    });
  };
  placedWindows.forEach(collect);
  if (pendingPlacement?.isWindow && pendingPlacement.previewObj) {
    collect(pendingPlacement.previewObj);
  }
  updateWindowHoles(holes);
}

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
let selectedModel = null;
const draggableRoots = new WeakMap();

const itemActionsEl = document.getElementById('item-actions');
const btnRotateLeft = document.getElementById('btn-rotate-left');
const btnRotateRight = document.getElementById('btn-rotate-right');
const btnDeleteItem = document.getElementById('btn-delete-item');

function selectModel(model) {
  selectedModel = model || null;
  if (!itemActionsEl) return;
  itemActionsEl.classList.toggle('hidden', !selectedModel);
}

function updateItemActionsPosition() {
  if (!itemActionsEl || !selectedModel) return;
  if (!selectedModel.parent) {
    selectModel(null);
    return;
  }
  const box = new THREE.Box3().setFromObject(selectedModel);
  const anchor = new THREE.Vector3(
    (box.min.x + box.max.x) / 2,
    box.max.y,
    (box.min.z + box.max.z) / 2
  );
  anchor.project(camera);
  const rect = canvas.getBoundingClientRect();
  const sx = rect.left + ((anchor.x + 1) / 2) * rect.width;
  const sy = rect.top + ((-anchor.y + 1) / 2) * rect.height;
  itemActionsEl.style.left = `${sx}px`;
  itemActionsEl.style.top = `${sy}px`;
}

function deleteSelectedModel(model) {
  if (!model) return;
  if (model.userData.sourceItemEl) {
    model.userData.sourceItemEl.style.display = '';
  }
  scene.remove(model);
  if (placedWindows.delete(model)) syncWindowHoles();
  if (selectedModel === model) selectModel(null);
  if (hoveredModel === model) hoveredModel = null;
  if (activeDrag?.model === model) {
    activeDrag = null;
    controls.enabled = true;
  }
}

btnRotateLeft?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!selectedModel) return;
  selectedModel.rotation.y -= THREE.MathUtils.degToRad(15);
  selectedModel.updateMatrixWorld(true);
});
btnRotateRight?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!selectedModel) return;
  selectedModel.rotation.y += THREE.MathUtils.degToRad(15);
  selectedModel.updateMatrixWorld(true);
});
btnDeleteItem?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (selectedModel) deleteSelectedModel(selectedModel);
});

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
  if (!hit) {
    selectModel(null);
    return;
  }

  const model = findDraggableRoot(hit.object);
  selectModel(model);
  const level = model.userData.dragLevel || 'floor';
  const modelWorldPosition = new THREE.Vector3();
  model.getWorldPosition(modelWorldPosition);
  const floorY = modelWorldPosition.y;
  dragPlane.set(new THREE.Vector3(0, 1, 0), -floorY);

  if (level !== 'wall' && !draggableRaycaster.ray.intersectPlane(dragPlane, dragIntersection)) return;

  activeDrag = {
    model,
    level,
    offset: level === 'wall' ? new THREE.Vector3() : modelWorldPosition.clone().sub(dragIntersection),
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

  if (activeDrag.level === 'wall') {
    const pos = getPlacementPoint(event.clientX, event.clientY, true);
    activeDrag.model.position.set(pos.x, pos.y, pos.z);
    if (pos.wall) {
      activeDrag.model.userData.wallSide = pos.wall;
      if (activeDrag.model.userData.isWindow) {
        activeDrag.model.rotation.y = pos.wall === 'back' ? -Math.PI / 2 : 0;
      }
    }
    activeDrag.model.updateMatrixWorld(true);
    if (activeDrag.model.userData.isWindow) syncWindowHoles();
    event.preventDefault();
    return;
  }

  if (!draggableRaycaster.ray.intersectPlane(dragPlane, dragIntersection)) return;

  const { model, offset } = activeDrag;
  const target = dragIntersection.clone().add(offset);
  model.position.x = THREE.MathUtils.clamp(target.x, 0.3, lebar - 0.3);
  model.position.z = THREE.MathUtils.clamp(target.z, 0.3, kedalaman - 0.3);
  model.updateMatrixWorld(true);
  if (model.userData.isWindow) syncWindowHoles();
  event.preventDefault();
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (pendingPlacement) {
      cancelPendingPlacement();
      event.preventDefault();
      return;
    }
    if (selectedModel) {
      selectModel(null);
      event.preventDefault();
      return;
    }
  }
  const model = pendingPlacement ? pendingPlacement.previewObj : (activeDrag ? activeDrag.model : (selectedModel || hoveredModel));
  if (!model) return;

  if ((event.key === 'Delete' || event.key === 'Backspace') && !pendingPlacement) {
    deleteSelectedModel(model);
    event.preventDefault();
    return;
  }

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
  if (model.userData.isWindow) syncWindowHoles();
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

const WALL_ITEMS = new Set(['AC', 'Jendela', 'Polaroid', 'TV']);
const leftWallPlane = new THREE.Plane(new THREE.Vector3(1, 0, 0), -0.06);
const backWallPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.06);
const loftPlacementPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -tinggiLantai2);
const floorPlacementPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function getPlacementPoint(clientX, clientY, isWallItem = false) {
  const rect = canvas.getBoundingClientRect();
  dragPointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  dragPointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  draggableRaycaster.setFromCamera(dragPointer, camera);

  const hitPoint = new THREE.Vector3();

  if (isWallItem) {
    const candidates = [];
    const hitLeft = new THREE.Vector3();
    if (draggableRaycaster.ray.intersectPlane(leftWallPlane, hitLeft)) {
      if (hitLeft.z >= 0.15 && hitLeft.z <= kedalaman - 0.15 && hitLeft.y >= 0.05 && hitLeft.y <= tinggi + 0.4) {
        candidates.push({
          x: 0.08,
          y: THREE.MathUtils.clamp(hitLeft.y, 0.1, tinggi - 0.15),
          z: THREE.MathUtils.clamp(hitLeft.z, 0.25, kedalaman - 0.25),
          level: 'wall',
          wall: 'left',
          dist: hitLeft.distanceToSquared(camera.position),
        });
      }
    }
    const hitBack = new THREE.Vector3();
    if (draggableRaycaster.ray.intersectPlane(backWallPlane, hitBack)) {
      if (hitBack.x >= 0.15 && hitBack.x <= lebar - 0.15 && hitBack.y >= 0.05 && hitBack.y <= tinggi + 0.4) {
        candidates.push({
          x: THREE.MathUtils.clamp(hitBack.x, 0.25, lebar - 0.25),
          y: THREE.MathUtils.clamp(hitBack.y, 0.1, tinggi - 0.15),
          z: 0.08,
          level: 'wall',
          wall: 'back',
          dist: hitBack.distanceToSquared(camera.position),
        });
      }
    }
    if (candidates.length > 0) {
      candidates.sort((a, b) => a.dist - b.dist);
      return candidates[0];
    }
  }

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
  const wasWindow = pendingPlacement.isWindow;
  if (pendingPlacement.previewObj) {
    scene.remove(pendingPlacement.previewObj);
  }
  pendingPlacement.itemEl.style.display = '';
  pendingPlacement = null;
  canvas.style.cursor = '';
  if (wasWindow) syncWindowHoles();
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

  const isWallItem = WALL_ITEMS.has(itemEl._label);
  const isWindow = itemEl._label === 'Jendela';
  previewObj.userData.isWindow = isWindow;

  const pos = getPlacementPoint(clientX, clientY, isWallItem);
  previewObj.position.set(pos.x, pos.y + (isWallItem ? 0 : 0.06), pos.z);
  if (pos.wall) {
    previewObj.userData.wallSide = pos.wall;
    if (isWindow) previewObj.rotation.y = pos.wall === 'back' ? -Math.PI / 2 : 0;
  }
  scene.add(previewObj);

  pendingPlacement = { itemEl, keepLocalPos, previewObj, level: pos.level, isWallItem, isWindow };
  if (isWindow) syncWindowHoles();
  canvas.style.cursor = 'grabbing';
}

window.addEventListener('pointermove', (e) => {
  if (!pendingPlacement?.previewObj) return;
  const pos = getPlacementPoint(e.clientX, e.clientY, pendingPlacement.isWallItem);
  pendingPlacement.previewObj.position.set(pos.x, pos.y + (pendingPlacement.isWallItem ? 0 : 0.06), pos.z);
  pendingPlacement.level = pos.level;
  if (pos.wall) {
    pendingPlacement.previewObj.userData.wallSide = pos.wall;
    if (pendingPlacement.isWindow) {
      pendingPlacement.previewObj.rotation.y = pos.wall === 'back' ? -Math.PI / 2 : 0;
    }
  }
  pendingPlacement.previewObj.updateMatrixWorld(true);
  if (pendingPlacement.isWindow) syncWindowHoles();
});

function placePendingAtPointer(event) {
  if (!pendingPlacement) return;
  const { itemEl, previewObj, isWallItem, isWindow } = pendingPlacement;
  const pos = getPlacementPoint(event.clientX, event.clientY, isWallItem);

  previewObj.position.set(pos.x, pos.y, pos.z);
  if (pos.wall) {
    previewObj.userData.wallSide = pos.wall;
    if (isWindow) previewObj.rotation.y = pos.wall === 'back' ? -Math.PI / 2 : 0;
  }
  previewObj.userData.sourceItemEl = itemEl;
  previewObj.updateMatrixWorld(true);
  registerDraggableModel(previewObj, pos.level);
  if (isWindow) placedWindows.add(previewObj);
  selectModel(previewObj);
  animateObjProp(previewObj, 'scale', new THREE.Vector3(1, 1, 1), 220, true);

  pendingPlacement = null;
  canvas.style.cursor = '';
  if (isWindow) syncWindowHoles();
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
  item._label = label;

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

const blossomCelebration = setupBlossomCelebration({
  roomScene: scene,
  roomCamera: camera,
  controls,
});
const btnFinish = document.getElementById('btn-finish');
const btnEditAgain = document.getElementById('btn-edit-again');
const bottomRightActionsEl = document.querySelector('.bottom-right-actions');
const catalogPanelEl = document.getElementById('catalog-panel');
const guideNoteEl = document.getElementById('guide-note');

function exitCelebration() {
  blossomCelebration.stop();
  catalogPanelEl?.classList.remove('ui-hidden');
  guideNoteEl?.classList.remove('ui-hidden');
  bottomRightActionsEl?.classList.remove('ui-hidden');
  if (btnFinish) {
    btnFinish.textContent = '✓ Selesai';
    btnFinish.classList.remove('editing');
  }
}

btnFinish?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!blossomCelebration.isActive()) {
    if (pendingPlacement) cancelPendingPlacement();
    selectModel(null);
    blossomCelebration.start();
    catalogPanelEl?.classList.add('ui-hidden');
    guideNoteEl?.classList.add('ui-hidden');
    bottomRightActionsEl?.classList.add('ui-hidden');
  } else {
    exitCelebration();
  }
});

btnEditAgain?.addEventListener('click', (e) => {
  e.stopPropagation();
  exitCelebration();
});

window.addEventListener('resize', () => {
  updateCameraViewOffset();
  renderer.setSize(window.innerWidth, window.innerHeight);
  blossomCelebration.resize();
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
  blossomCelebration.update(now);
  controls.update();
  updateItemActionsPosition();
  renderer.render(scene, camera);
}
animate();
