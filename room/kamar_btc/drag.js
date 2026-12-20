import * as THREE from 'three';
import anime from 'https://cdn.jsdelivr.net/npm/animejs@3.2.2/lib/anime.es.js';

// atur geser & putar barang yang sudah ditaruh di kamar
export function setupDrag({
  canvas,
  camera,
  scene,
  controls,
  room,
  getPendingPlacement,
  onPlacePending,
  onCancelPending,
  onDeleteModel,
}) {
  // tombol putar & buang yang muncul di atas barang yang diklik
  const actionBar = document.getElementById('item-actions');
  const btnRotateLeft = document.getElementById('btn-rotate-left');
  const btnRotateRight = document.getElementById('btn-rotate-right');
  const btnDeleteItem = document.getElementById('btn-delete-item');

  // posisi tombol biar selalu nempel di atas barang yang lagi dipilih
  function updateActionBarPosition() {
    if (!actionBar) return;
    if (!selectedModel || !selectedModel.parent || getPendingPlacement()) {
      actionBar.classList.add('hidden');
      return;
    }
    const box = new THREE.Box3().setFromObject(selectedModel);
    const anchor = box.getCenter(new THREE.Vector3());
    anchor.y = box.max.y + 0.12;
    anchor.project(camera);

    if (anchor.z > 1) {
      actionBar.classList.add('hidden');
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const sx = THREE.MathUtils.clamp(rect.left + (anchor.x * 0.5 + 0.5) * rect.width, 72, window.innerWidth - 72);
    const sy = THREE.MathUtils.clamp(rect.top + (-anchor.y * 0.5 + 0.5) * rect.height, 64, window.innerHeight - 24);
    actionBar.style.left = `${sx}px`;
    actionBar.style.top = `${sy}px`;
    actionBar.classList.remove('hidden');
  }

  // aksi tombol putar kiri, putar kanan, sama buang barang
  actionBar?.addEventListener('pointerdown', (e) => e.stopPropagation());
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
    if (!selectedModel) return;
    onDeleteModel(selectedModel);
    updateActionBarPosition();
  });

  // deteksi klik & simpan barang yang lagi digeser
  const draggableRaycaster = new THREE.Raycaster();
  const dragPointer = new THREE.Vector2();
  const dragPlane = new THREE.Plane();
  const dragIntersection = new THREE.Vector3();
  let activeDrag = null;
  let hoveredModel = null;
  let selectedModel = null;
  const draggableRoots = new WeakMap();
  const placedObjects = [];

  // tandain barang biar bisa diklik dan digeser
  function registerDraggableModel(model, level = 'floor') {
    model.userData.draggable = true;
    model.userData.dragLevel = level;
    draggableRoots.set(model, model);
    model.traverse((child) => {
      if (child.isMesh) draggableRoots.set(child, model);
    });
    return model;
  }

  // ambil objek utama dari bagian barang yang diklik
  function findDraggableRoot(object) {
    let current = object;
    while (current) {
      if (draggableRoots.has(current)) return draggableRoots.get(current);
      current = current.parent;
    }
    return null;
  }

  // ubah posisi kursor mouse jadi titik di layar 3D
  function updateDragPointer(event) {
    const rect = canvas.getBoundingClientRect();
    dragPointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    dragPointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    draggableRaycaster.setFromCamera(dragPointer, camera);
  }

  // klik kiri buat taruh barang, klik kanan buat batal
  canvas.addEventListener('pointerdown', (event) => {
    if (getPendingPlacement()) {
      if (event.button === 0) {
        event.preventDefault();
        event.stopImmediatePropagation();
        onPlacePending(event);
      } else if (event.button === 2) {
        event.preventDefault();
        event.stopImmediatePropagation();
        onCancelPending();
      }
    }
  }, true);

  // pas klik barang di kamar buat mulai geser
  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || getPendingPlacement()) return;
    updateDragPointer(event);
    const hits = draggableRaycaster.intersectObjects(scene.children, true);
    const hit = hits.find((item) => findDraggableRoot(item.object));
    if (!hit) {
      selectedModel = null;
      return;
    }

    const model = findDraggableRoot(hit.object);
    selectedModel = model;
    const level = model.userData.dragLevel || 'floor';
    const modelWorldPosition = new THREE.Vector3();
    model.getWorldPosition(modelWorldPosition);
    dragPlane.set(new THREE.Vector3(0, 1, 0), -modelWorldPosition.y);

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
    // animasi barang agak membesar pas diangkat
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

  // pas mouse gerak buat geser barang
  canvas.addEventListener('pointermove', (event) => {
    if (getPendingPlacement()) return;
    updateDragPointer(event);
    // kalau lagi gak geser, ubah kursor jadi tangan pas kena barang
    if (!activeDrag) {
      const hits = draggableRaycaster.intersectObjects(scene.children, true);
      const hit = hits.find((item) => findDraggableRoot(item.object));
      hoveredModel = hit ? findDraggableRoot(hit.object) : null;
      canvas.style.cursor = hoveredModel ? 'grab' : 'default';
      return;
    }

    // tahan Shift sambil geser atas bawah buat naik turunin barang
    if (event.shiftKey) {
      const { model, level, verticalStartY, modelStartY } = activeDrag;
      const minY = level === 'loft' ? room.permukaanLantai2 : room.dasarLantai1;
      model.position.y = THREE.MathUtils.clamp(
        modelStartY - (event.clientY - verticalStartY) * 0.05,
        minY,
        room.tinggi + 2
      );
      model.userData.onSurface = false;
      model.updateMatrixWorld(true);
      event.preventDefault();
      return;
    }

    // cek kalau kursor di atas barang lain (meja, rak, kasur) biar gak tenggelam
    const { model, level, offset } = activeDrag;
    const otherPlaced = placedObjects.filter((obj) => obj !== model && obj.visible);
    if (otherPlaced.length) {
      const hits = draggableRaycaster.intersectObjects(otherPlaced, true);
      for (const hit of hits) {
        if (!hit.face) continue;
        const worldNormal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
        if (worldNormal.y > 0.55 && hit.point.y <= room.tinggi) {
          model.position.set(
            THREE.MathUtils.clamp(hit.point.x, 0.08, room.lebar - 0.15),
            hit.point.y,
            THREE.MathUtils.clamp(hit.point.z, 0.08, room.kedalaman - 0.15)
          );
          model.userData.onSurface = true;
          model.updateMatrixWorld(true);
          event.preventDefault();
          return;
        }
      }
    }

    // kalau digeser keluar dari atas meja, turunin lagi ke lantai
    if (model.userData.onSurface) {
      const baseY = level === 'loft' ? room.permukaanLantai2 : room.dasarLantai1;
      model.position.y = baseY;
      dragPlane.set(new THREE.Vector3(0, 1, 0), -baseY);
      model.userData.onSurface = false;
    }

    // geser barang mendatar di lantai
    if (!draggableRaycaster.ray.intersectPlane(dragPlane, dragIntersection)) return;

    const target = dragIntersection.clone().add(offset);
    model.position.x = THREE.MathUtils.clamp(target.x, 0.08, room.lebar - 0.15);
    model.position.z = THREE.MathUtils.clamp(
      target.z,
      0.08,
      (level === 'loft' ? room.batasDepanLantai2 : room.kedalaman) - 0.15
    );
    model.updateMatrixWorld(true);
    event.preventDefault();
  });

  // tombol keyboard: Q/E putar, R/F naik turun, Del hapus, Esc batal
  window.addEventListener('keydown', (event) => {
    const pending = getPendingPlacement();
    if (event.key === 'Escape' && pending) {
      onCancelPending();
      event.preventDefault();
      return;
    }
    const model = pending ? pending.previewObj : (activeDrag ? activeDrag.model : (selectedModel || hoveredModel));
    if ((event.key === 'Delete' || event.key === 'Backspace') && !pending && model) {
      onDeleteModel(model);
      event.preventDefault();
      return;
    }
    if (!model) return;

    const level = model.userData.dragLevel || 'floor';
    const minY = level === 'loft' ? room.permukaanLantai2 : room.dasarLantai1;
    const rotationStep = THREE.MathUtils.degToRad(15);
    const key = event.key.toLowerCase();

    if (key === 'q') model.rotation.y -= rotationStep;
    else if (key === 'e') model.rotation.y += rotationStep;
    else if (key === 'r') model.position.y = THREE.MathUtils.clamp(model.position.y + 0.25, minY, room.tinggi + 2);
    else if (key === 'f') model.position.y = THREE.MathUtils.clamp(model.position.y - 0.25, minY, room.tinggi + 2);
    else return;

    model.updateMatrixWorld(true);
    event.preventDefault();
  });

  // pas barang dilepas, balikin ukurannya ke normal
  function endFurnitureDrag(event) {
    if (!activeDrag) return;
    const { model } = activeDrag;
    const originalScale = model.userData.originalScale || new THREE.Vector3(1, 1, 1);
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

  // fungsi yang dipakai bareng file katalog
  return {
    registerDraggableModel,
    placedObjects,
    setControlsEnabled(enabled) {
      if (controls) controls.enabled = enabled;
    },
    setSelectedModel(model) {
      selectedModel = model;
      updateActionBarPosition();
    },
    clearModelRef(model) {
      if (selectedModel === model) selectedModel = null;
      if (hoveredModel === model) hoveredModel = null;
      updateActionBarPosition();
    },
    updateActionBarPosition,
  };
}
