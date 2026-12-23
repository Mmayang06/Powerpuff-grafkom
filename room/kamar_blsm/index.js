import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buatRuangan } from './ruangan.js';
import { loadSemuaFurnitur } from './furnitur.js';
import { setupBlossomCelebration } from './character.js';
import { setupProfessorGuide } from '../../characters/professorGuide.js';
import { loadExtraVariants } from './variants.js';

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
const {
  lebar,
  kedalaman,
  tinggi,
  tinggiLantai2,
  kedalamanKiriL2 = 3.0,
  pusatLengkungX = 4.6,
  radiusLengkungX = 1.9,
  radiusLengkungZ = 1.6,
  zMaksL2,
  batasXLantai2,
  loftWallMesh,
  updateWindowHoles,
} = room;

// Hitung batas depan tembok pink lantai 2 di koordinat x tertentu (termasuk lengkungan balkon)
function getLoftFrontZ(x) {
  const dx = (x - pusatLengkungX) / radiusLengkungX;
  if (Math.abs(dx) < 1) {
    return kedalamanKiriL2 + radiusLengkungZ * Math.sqrt(1 - dx * dx);
  }
  return kedalamanKiriL2;
}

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
  const entry = model.userData.catalogEntry;
  if (entry) {
    if (entry.activeInstance === model) {
      entry.activeInstance = null;
      entry.activeVariantKey = null;
    }
    if (entry.variants.length <= 1) entry.item.style.display = '';
    if (entry.guideInstance) entry.guideInstance.visible = true;
    placedCatalogItems.delete(entry);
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
      } else if (pos.rotY !== undefined) {
        activeDrag.model.rotation.y = pos.rotY;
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
  model.position.x = THREE.MathUtils.clamp(target.x, 0.35, lebar - 0.35);
  model.position.z = THREE.MathUtils.clamp(target.z, 0.35, kedalaman - 0.35);
  // Bisa pindah bebas antara lantai 1 dan lantai 2, tapi tidak boleh mendelep ke dinding lantai 2 atau melayang
  if (activeDrag.level !== 'wall') {
    const margin = model.userData.footprintMargin ?? 0.45;
    const insideLoftZ = model.position.z >= 0.25 && model.position.z <= zMaksL2 - margin;
    const [xMin, xMax] = insideLoftZ ? batasXLantai2(model.position.z) : [0, 0];
    const insideLoftX = insideLoftZ && model.position.x >= xMin + margin && model.position.x <= xMax - margin;
    if (insideLoftX) {
      model.position.y = tinggiLantai2 + 0.01;
      model.userData.dragLevel = 'loft';
    } else {
      model.position.y = 0.01;
      model.userData.dragLevel = 'floor';
      // Cegah mendelep masuk ke dalam tembok pink lantai 2 saat berada di lantai 1
      const minFrontZ = getLoftFrontZ(model.position.x) + Math.min(margin, 0.55);
      if (model.position.z < minFrontZ) {
        model.position.z = THREE.MathUtils.clamp(minFrontZ, 0.35, kedalaman - 0.35);
      }
    }
    activeDrag.level = model.userData.dragLevel;
    dragPlane.set(new THREE.Vector3(0, 1, 0), -model.position.y);
  }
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

// ===== Katalog Kiri + Popup 3 Varian + Drag & Click Placement (sama seperti kamar_bbl & kamar_btc) =====
const inventoryTray = document.getElementById('inventory-tray');
const variantPicker = document.getElementById('variant-picker');
const variantTitle = document.getElementById('variant-title');
const variantOptions = document.getElementById('variant-options');
const dragGhost = document.getElementById('catalog-drag-ghost');
const dragGhostImg = document.getElementById('catalog-drag-img');

let pendingPlacement = null;
let pendingTileDrag = null;
let openEntry = null;

const WALL_ITEMS = new Set(['AC', 'Jendela', 'Polaroid', 'TV']);
const SHARED_VARIANT_MAP = {
  Kasur: 'kasur',
  'Karpet Bunga': 'karpet',
  Cermin: 'cermin',
  'Set Bean Bag': 'sofa',
  TV: 'tv',
};
const leftWallPlane = new THREE.Plane(new THREE.Vector3(1, 0, 0), -0.06);
const backWallPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.06);
const loftPlacementPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -tinggiLantai2);
const floorPlacementPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function getPlacementPoint(clientX, clientY, isWallItem = false, footprintMargin = 0.45) {
  const rect = canvas.getBoundingClientRect();
  dragPointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  dragPointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  draggableRaycaster.setFromCamera(dragPointer, camera);

  const hitPoint = new THREE.Vector3();

  if (isWallItem) {
    const candidates = [];

    // 1. Cek tembok depan/lengkung lantai 2 (tempat TV menempel di bawah balkon!)
    if (loftWallMesh) {
      const loftHits = draggableRaycaster.intersectObject(loftWallMesh, false);
      for (const hit of loftHits) {
        if (!hit.face) continue;
        const n = hit.face.normal.clone().transformDirection(loftWallMesh.matrixWorld).normalize();
        if (n.z > 0.15 && Math.abs(n.y) < 0.3 && hit.point.y >= 0.08 && hit.point.y <= tinggiLantai2 - 0.15) {
          candidates.push({
            x: hit.point.x + n.x * 0.07,
            y: THREE.MathUtils.clamp(hit.point.y, 0.12, tinggiLantai2 - 0.25),
            z: hit.point.z + n.z * 0.07,
            level: 'wall',
            wall: 'loftFront',
            rotY: Math.atan2(n.x, n.z),
            insideRoom: true,
            dist: hit.point.distanceToSquared(camera.position),
          });
          break;
        }
      }
    }

    const hitLeft = new THREE.Vector3();
    if (draggableRaycaster.ray.intersectPlane(leftWallPlane, hitLeft)) {
      if (hitLeft.z >= 0.15 && hitLeft.z <= kedalaman - 0.15 && hitLeft.y >= 0.05 && hitLeft.y <= tinggi + 0.4) {
        candidates.push({
          x: 0.09,
          y: THREE.MathUtils.clamp(hitLeft.y, 0.1, tinggi - 0.15),
          z: THREE.MathUtils.clamp(hitLeft.z, 0.25, kedalaman - 0.25),
          level: 'wall',
          wall: 'left',
          rotY: Math.PI / 2,
          insideRoom: true,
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
          z: 0.09,
          level: 'wall',
          wall: 'back',
          rotY: 0,
          insideRoom: true,
          dist: hitBack.distanceToSquared(camera.position),
        });
      }
    }
    if (candidates.length > 0) {
      candidates.sort((a, b) => a.dist - b.dist);
      return candidates[0];
    }
  }

  // Semua furnitur lantai boleh ditaruh di lantai 2 asalkan benar-benar masuk di dalam area lantai 2 (tidak keluar bibir balkon / melayang)
  const m = THREE.MathUtils.clamp(footprintMargin, 0.30, 0.85);
  if (draggableRaycaster.ray.intersectPlane(loftPlacementPlane, hitPoint)) {
    if (hitPoint.z >= 0.25 && hitPoint.z <= zMaksL2 - m) {
      const [xMin, xMax] = batasXLantai2(hitPoint.z);
      if (hitPoint.x >= xMin + m && hitPoint.x <= xMax - m) {
        return {
          x: THREE.MathUtils.clamp(hitPoint.x, xMin + m, xMax - m),
          y: tinggiLantai2 + 0.01,
          z: THREE.MathUtils.clamp(hitPoint.z, 0.3, zMaksL2 - m),
          level: 'loft',
          insideRoom: true,
        };
      }
    }
  }
  if (draggableRaycaster.ray.intersectPlane(floorPlacementPlane, hitPoint)) {
    if (hitPoint.x >= -0.3 && hitPoint.x <= lebar + 0.3 && hitPoint.z >= -0.3 && hitPoint.z <= kedalaman + 0.3) {
      const clampedX = THREE.MathUtils.clamp(hitPoint.x, 0.35, lebar - 0.35);
      // Cegah barang lantai 1 mendelep masuk ke dalam tembok pink di bawah lantai 2
      const minFrontZ = getLoftFrontZ(clampedX) + Math.min(m, 0.55);
      const clampedZ = THREE.MathUtils.clamp(Math.max(hitPoint.z, minFrontZ), 0.35, kedalaman - 0.35);
      return {
        x: clampedX,
        y: 0.01,
        z: clampedZ,
        level: 'floor',
        insideRoom: true,
      };
    }
  }
  return { x: 4.0, y: 0.01, z: 5.5, level: 'floor', insideRoom: false };
}

function closeVariantPicker() {
  if (!variantPicker) return;
  variantPicker.classList.add('hidden');
  if (openEntry?.item) openEntry.item.classList.remove('terpilih');
  openEntry = null;
}

variantPicker?.addEventListener('click', (e) => e.stopPropagation());
window.addEventListener('click', closeVariantPicker);

function updatePlacementVisual(clientX, clientY) {
  if (!pendingPlacement?.previewObj) return;
  const pos = getPlacementPoint(clientX, clientY, pendingPlacement.isWallItem, pendingPlacement.footprintMargin);
  pendingPlacement.previewObj.position.set(pos.x, pos.y + (pendingPlacement.isWallItem ? 0 : 0.06), pos.z);
  pendingPlacement.previewObj.visible = pos.insideRoom;
  pendingPlacement.level = pos.level;
  pendingPlacement.insideRoom = pos.insideRoom;
  if (pos.wall) {
    pendingPlacement.previewObj.userData.wallSide = pos.wall;
    if (pendingPlacement.isWindow) {
      pendingPlacement.previewObj.rotation.y = pos.wall === 'back' ? -Math.PI / 2 : 0;
    } else if (pos.rotY !== undefined) {
      pendingPlacement.previewObj.rotation.y = pos.rotY;
    }
  }
  pendingPlacement.previewObj.updateMatrixWorld(true);
  if (pendingPlacement.isWindow) syncWindowHoles();

  if (dragGhost) {
    dragGhost.style.left = `${clientX}px`;
    dragGhost.style.top = `${clientY}px`;
    dragGhost.classList.toggle('hidden', pos.insideRoom);
  }
}

function cancelPendingPlacement() {
  if (!pendingPlacement) return;
  const wasWindow = pendingPlacement.isWindow;
  const { entry, previewObj } = pendingPlacement;
  if (entry?.activeInstance && entry.activeInstance.parent) {
    entry.activeInstance.visible = true;
  }
  if (previewObj) scene.remove(previewObj);
  if (entry && entry.variants.length <= 1) {
    entry.item.style.display = '';
  }
  if (dragGhost) dragGhost.classList.add('hidden');
  controls.enabled = true;
  pendingPlacement = null;
  canvas.style.cursor = '';
  if (wasWindow) syncWindowHoles();
}

function startPlacement(entry, variant, clientX, clientY, isDragging = false) {
  if (pendingPlacement) cancelPendingPlacement();
  const sourceObj = variant.sourceObj;
  if (!sourceObj) return;

  if (entry.variants.length <= 1) {
    entry.item.style.display = 'none';
  }
  if (entry.activeInstance && entry.activeInstance.parent) {
    entry.activeInstance.visible = false;
  }
  if (dragGhostImg) {
    dragGhostImg.src = variant.thumbURL || entry.img?.src || '';
  }

  const clone = sourceObj.clone(true);
  if (!variant.keepLocalPos) clone.position.set(0, 0, 0);
  clone.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(clone);
  const center = box.getCenter(new THREE.Vector3());
  clone.position.x -= center.x;
  clone.position.y -= box.min.y;
  clone.position.z -= center.z;

  const size = box.getSize(new THREE.Vector3());
  const footprintMargin = THREE.MathUtils.clamp(Math.max(size.x, size.z) * 0.42, 0.32, 0.85);

  const previewObj = new THREE.Group();
  previewObj.add(clone);
  previewObj.userData.originalScale = new THREE.Vector3(1, 1, 1);
  previewObj.userData.footprintMargin = footprintMargin;

  const isWallItem = WALL_ITEMS.has(entry.label);
  const isWindow = entry.label === 'Jendela';
  previewObj.userData.isWindow = isWindow;
  scene.add(previewObj);

  pendingPlacement = {
    entry,
    variant,
    previewObj,
    level: entry.guideLevel || 'floor',
    footprintMargin,
    insideRoom: false,
    isWallItem,
    isWindow,
    isDragging,
  };
  controls.enabled = false;
  updatePlacementVisual(clientX, clientY);
  canvas.style.cursor = 'grabbing';
  closeVariantPicker();
}

function placePendingAtPointer(event) {
  if (!pendingPlacement) return;
  const { entry, previewObj, isWallItem, isWindow, footprintMargin } = pendingPlacement;
  const pos = getPlacementPoint(event.clientX, event.clientY, isWallItem, footprintMargin);

  // Jika dilepas di luar ruangan saat drag, batalkan dengan rapi
  if (!pos.insideRoom && pendingPlacement.isDragging) {
    cancelPendingPlacement();
    return;
  }

  // Hapus instance lama jika ganti varian
  if (entry.activeInstance && entry.activeInstance.parent) {
    scene.remove(entry.activeInstance);
    if (placedWindows.delete(entry.activeInstance)) syncWindowHoles();
  }

  previewObj.visible = true;
  previewObj.position.set(pos.x, pos.y, pos.z);
  if (pos.wall) {
    previewObj.userData.wallSide = pos.wall;
    if (isWindow) {
      previewObj.rotation.y = pos.wall === 'back' ? -Math.PI / 2 : 0;
    } else if (pos.rotY !== undefined) {
      previewObj.rotation.y = pos.rotY;
    }
  }
  previewObj.userData.catalogEntry = entry;
  previewObj.updateMatrixWorld(true);
  registerDraggableModel(previewObj, pos.level);

  entry.activeInstance = previewObj;
  entry.activeVariantKey = pendingPlacement.variant?.key || 'blossom';
  if (isWindow) placedWindows.add(previewObj);
  if (entry.guideInstance) entry.guideInstance.visible = false;
  placedCatalogItems.add(entry);
  notifyCatalogProgress();

  selectModel(previewObj);
  animateObjProp(previewObj, 'scale', new THREE.Vector3(1, 1, 1), 220, true);

  if (dragGhost) dragGhost.classList.add('hidden');
  controls.enabled = true;
  pendingPlacement = null;
  canvas.style.cursor = '';
  if (isWindow) syncWindowHoles();
}

window.addEventListener('pointermove', (e) => {
  if (pendingTileDrag && !pendingPlacement) {
    const dist = Math.hypot(e.clientX - pendingTileDrag.startX, e.clientY - pendingTileDrag.startY);
    if (dist > 6) {
      const { entry, variant } = pendingTileDrag;
      pendingTileDrag = null;
      startPlacement(entry, variant, e.clientX, e.clientY, true);
    }
    return;
  }
  if (!pendingPlacement?.previewObj) return;
  updatePlacementVisual(e.clientX, e.clientY);
});

window.addEventListener('pointerup', (e) => {
  if (pendingTileDrag && !pendingPlacement) {
    const { entry, variant } = pendingTileDrag;
    pendingTileDrag = null;
    // Klik biasa (bukan drag) -> langsung masuk mode click-to-place!
    startPlacement(entry, variant, e.clientX, e.clientY, false);
    return;
  }
  if (pendingPlacement && pendingPlacement.isDragging) {
    placePendingAtPointer(e);
  }
});

function renderVariantPicker(entry) {
  if (!variantPicker || !variantTitle || !variantOptions) return;
  variantTitle.textContent = `Pilih ${entry.label}`;
  variantOptions.innerHTML = '';

  entry.variants.forEach((v) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'variant-opt';
    btn.title = `${entry.label} (${v.label})`;

    const img = document.createElement('img');
    img.src = v.thumbURL;
    img.alt = `${entry.label} ${v.label}`;

    btn.appendChild(img);
    btn.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      pendingTileDrag = { entry, variant: v, startX: e.clientX, startY: e.clientY };
    });
    variantOptions.appendChild(btn);
  });
}

function openVariantPicker(entry) {
  if (!variantPicker || entry.variants.length <= 1) return;
  if (openEntry === entry && !variantPicker.classList.contains('hidden')) {
    closeVariantPicker();
    return;
  }
  if (openEntry?.item) openEntry.item.classList.remove('terpilih');
  openEntry = entry;
  entry.item.classList.add('terpilih');

  renderVariantPicker(entry);
  const rect = entry.item.getBoundingClientRect();
  const panelRight = window.innerWidth <= 900 ? 286 : 348;
  variantPicker.style.left = `${panelRight}px`;
  variantPicker.style.top = `${Math.max(16, Math.min(rect.top, window.innerHeight - 140))}px`;
  variantPicker.classList.remove('hidden');
}

// ===== Bayangan Siluet Panduan Furnitur (sama seperti kamar_bbl & kamar_btc) =====
const guideDepthMat = new THREE.MeshBasicMaterial({
  transparent: true,
  opacity: 0,
  colorWrite: false,
  depthWrite: true,
});

const guideSilhouetteMat = new THREE.MeshBasicMaterial({
  color: 0x7a5063,
  transparent: true,
  opacity: 0.30,
  depthWrite: false,
  depthFunc: THREE.LessEqualDepth,
});

function placeGuideSilhouette(sourceObj) {
  sourceObj.updateMatrixWorld(true);
  const ghost = sourceObj.clone(true);
  const depthMeshes = [];
  ghost.traverse((child) => {
    if (child.isMesh) {
      const depthClone = new THREE.Mesh(child.geometry, guideDepthMat);
      depthClone.position.copy(child.position);
      depthClone.rotation.copy(child.rotation);
      depthClone.scale.copy(child.scale);
      depthClone.renderOrder = 10;
      depthMeshes.push({ parent: child.parent, mesh: depthClone });

      child.material = guideSilhouetteMat;
      child.castShadow = false;
      child.receiveShadow = false;
      child.renderOrder = 11;
    }
  });
  depthMeshes.forEach(({ parent, mesh }) => parent.add(mesh));
  scene.add(ghost);
  return ghost;
}

const allCatalogItems = new Set();
const placedCatalogItems = new Set();
let professorGuide = null;
let alreadyAutoCelebrated = false;

function notifyCatalogProgress() {
  const placed = placedCatalogItems.size;
  const total = allCatalogItems.size;
  if (total <= 0) return;

  if (professorGuide) {
    if (placed === 1) {
      professorGuide.setTip({
        badge: 'Bagus!',
        text: 'Kerja bagus! Klik furnitur kapan saja untuk memutar (Q/E) atau atur tinggi (R/F).',
        pose: 'idle',
      });
    } else if (placed === Math.ceil(total / 2)) {
      professorGuide.setTip({
        badge: 'Setengah Jalan',
        text: `Kamar Blossom mulai terlihat cantik! Tinggal ${total - placed} furnitur lagi.`,
        pose: 'point',
      });
    }
  }

  if (placed >= total && !alreadyAutoCelebrated) {
    alreadyAutoCelebrated = true;
    startCelebration();
  }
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

const variantEntries = new Map();

function createTileElement(label) {
  const item = document.createElement('div');
  item.className = 'inv-item tunggal';
  item.title = label;

  const img = document.createElement('img');
  img.alt = label;
  img.draggable = false;

  const text = document.createElement('span');
  text.className = 'inv-label';
  text.textContent = label;

  item.append(img, text);
  inventoryTray.appendChild(item);
  return { item, img };
}

function detectGuideLevel(sourceObj, label) {
  if (WALL_ITEMS.has(label)) return 'wall';
  sourceObj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(sourceObj);
  return box.min.y >= tinggiLantai2 - 0.12 ? 'loft' : 'floor';
}

function registerVariant(groupKey, catalogLabel, variantKey, variantLabel, sourceObj, { extraRotY = 0, keepLocalPos = false, thumbSourceObj = null, zoomFactor = 1 } = {}) {
  if (!inventoryTray) return null;

  if (!variantEntries.has(groupKey)) {
    const ui = createTileElement(catalogLabel);
    const entry = {
      label: catalogLabel,
      variants: [],
      activeInstance: null,
      guideInstance: null,
      guideLevel: 'floor',
      ...ui,
    };
    ui.item.addEventListener('click', (e) => {
      e.stopPropagation();
      if (entry.variants.length > 1) openVariantPicker(entry);
    });
    variantEntries.set(groupKey, entry);
    allCatalogItems.add(entry);
  }

  const entry = variantEntries.get(groupKey);
  const thumbURL = renderThumbDataURL(thumbSourceObj || sourceObj, extraRotY, keepLocalPos, zoomFactor);
  const variant = { key: variantKey, label: variantLabel, sourceObj, keepLocalPos, thumbURL };

  // Taruh Blossom di urutan pertama agar rapi, atau acak/berurutan
  if (variantKey === 'blossom') {
    entry.variants.unshift(variant);
    entry.img.src = thumbURL;
    entry.guideLevel = detectGuideLevel(sourceObj, catalogLabel);
    if (!entry.guideInstance) {
      entry.guideInstance = placeGuideSilhouette(sourceObj);
    }
  } else {
    entry.variants.push(variant);
    if (!entry.img.src) entry.img.src = thumbURL;
  }

  const isMulti = entry.variants.length > 1;
  entry.item.classList.toggle('multi', isMulti);
  entry.item.classList.toggle('tunggal', !isMulti);

  if (openEntry === entry) renderVariantPicker(entry);
  return entry;
}

function addToInventoryTray(label, sourceObj, extraRotY = 0, keepLocalPos = false, thumbSourceObj = null, zoomFactor = 1) {
  if (!inventoryTray) return null;

  // Simpan salinan utuh untuk spawn & hapus benda asli dari kamar (diganti bayangan siluet)
  sourceObj.updateMatrixWorld(true);
  const spawnSource = sourceObj.clone(true);
  if (sourceObj.parent) sourceObj.parent.remove(sourceObj);

  // Jika furnitur ini ada juga di kamar Bubbles & Buttercup -> masukkan ke grup 3 varian!
  const sharedKey = SHARED_VARIANT_MAP[label];
  if (sharedKey) {
    const entry = registerVariant(sharedKey, label, 'blossom', 'Blossom', spawnSource, {
      extraRotY,
      keepLocalPos,
      thumbSourceObj,
      zoomFactor,
    });
    return { item: entry.item, img: entry.img };
  }

  // Jika furnitur khusus kamar Blossom (misal Kulkas, AC, Jendela, dll.) -> tunggal tanpa popup 3 pilihan
  const ui = createTileElement(label);
  const thumbURL = renderThumbDataURL(thumbSourceObj || spawnSource, extraRotY, keepLocalPos, zoomFactor);
  ui.img.src = thumbURL;

  const variant = { key: 'blossom', label: 'Blossom', sourceObj: spawnSource, keepLocalPos, thumbURL };
  const entry = {
    label,
    variants: [variant],
    activeInstance: null,
    guideInstance: placeGuideSilhouette(spawnSource),
    guideLevel: detectGuideLevel(spawnSource, label),
    ...ui,
  };
  allCatalogItems.add(entry);

  ui.item.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    closeVariantPicker();
    pendingTileDrag = { entry, variant, startX: e.clientX, startY: e.clientY };
  });

  return ui;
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
  obj.updateMatrixWorld(true);
  const cleanCopy = obj.clone(true);
  if (obj.parent) obj.parent.remove(obj);

  if (!inventoryGroups.has(groupKey)) {
    inventoryGroups.set(groupKey, { label, expectedCount, objs: [], entry: null, combined: null, thumbZoom, compactSpread });
  }
  const g = inventoryGroups.get(groupKey);
  g.objs.push(cleanCopy);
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
loadExtraVariants({ gltfLoader, registerVariant });

professorGuide = setupProfessorGuide({
  position: 'bottom-right',
  startOpen: true,
  steps: [
    {
      badge: 'Professor Utonium',
      text: 'Drag atau klik furnitur dari katalog kiri ke bayangan panduan di kamar Blossom!',
      pose: 'point',
    },
    {
      badge: 'Kontrol Furnitur',
      text: 'Klik barang yang sudah ditaruh untuk geser, putar (Q / E), naik-turun (R / F), atau hapus (Del).',
      pose: 'idle',
    },
  ],
});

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
const celebrationTitleEl = document.querySelector('.celebration-title');
const celebrationSubtitleEl = document.querySelector('.celebration-subtitle');

function startCelebration() {
  if (blossomCelebration.isActive()) return;
  if (pendingPlacement) cancelPendingPlacement();
  closeVariantPicker();
  selectModel(null);

  // Sembunyikan semua bayangan furnitur yang belum terisi saat animasi putar & kilau kamar
  allCatalogItems.forEach((entry) => {
    if (entry.guideInstance) entry.guideInstance.visible = false;
  });

  // Cek apakah ada furnitur yang bukan tema Blossom (misal pakai varian Bubbles/Buttercup) atau kamar belum selesai
  const hasWrongVariant = [...allCatalogItems].some(
    (entry) => entry.activeInstance && entry.activeVariantKey && entry.activeVariantKey !== 'blossom'
  );
  const isIncomplete = placedCatalogItems.size < allCatalogItems.size;
  const isSad = hasWrongVariant || isIncomplete;

  if (celebrationTitleEl && celebrationSubtitleEl) {
    if (hasWrongVariant) {
      celebrationTitleEl.textContent = 'Yah, Kok Bukan Punyaku...';
      celebrationSubtitleEl.textContent = 'Ada furnitur yang bukan tema Blossom nih, yuk ganti yang pink!';
    } else if (isIncomplete) {
      celebrationTitleEl.textContent = 'Yah, Kamarku Belum Selesai...';
      celebrationSubtitleEl.textContent = 'Masih ada furnitur yang belum ditaruh di kamar Blossom nih!';
    } else {
      celebrationTitleEl.textContent = 'Waaah, Kamarku Keren Banget!';
      celebrationSubtitleEl.textContent = 'Blossom suka banget sama hasil dekorasimu!';
    }
  }

  blossomCelebration.start({ sad: isSad });
  catalogPanelEl?.classList.add('ui-hidden');
  guideNoteEl?.classList.add('ui-hidden');
  bottomRightActionsEl?.classList.add('ui-hidden');
}

function exitCelebration() {
  blossomCelebration.stop();
  // Munculkan kembali bayangan hanya untuk furnitur yang belum ditaruh
  allCatalogItems.forEach((entry) => {
    if (entry.guideInstance) entry.guideInstance.visible = !entry.activeInstance;
  });
  catalogPanelEl?.classList.remove('ui-hidden');
  guideNoteEl?.classList.remove('ui-hidden');
  bottomRightActionsEl?.classList.remove('ui-hidden');
  if (btnFinish) {
    btnFinish.textContent = 'Selesai Dekorasi';
    btnFinish.classList.remove('editing');
  }
}

btnFinish?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!blossomCelebration.isActive()) {
    startCelebration();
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
  professorGuide?.update(now * 0.001);
  controls.update();
  updateItemActionsPosition();
  renderer.render(scene, camera);
}
animate();
