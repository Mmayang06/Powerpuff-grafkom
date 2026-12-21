import * as THREE from 'three';
import anime from 'https://cdn.jsdelivr.net/npm/animejs@3.2.2/lib/anime.es.js';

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
  const actionBar = document.getElementById('item-actions');
  const btnRotateLeft = document.getElementById('btn-rotate-left');
  const btnRotateRight = document.getElementById('btn-rotate-right');
  const btnDeleteItem = document.getElementById('btn-delete-item');

  function updateActionBarPosition() {
    if (!actionBar) return;
    if (!selectedModel || !selectedModel.parent || getPendingPlacement()) {
      actionBar.classList.add('hidden');
      return;
    }
    const box = new THREE.Box3().setFromObject(selectedModel);
    const anchor = box.getCenter(new THREE.Vector3());
    anchor.y = box.max.y + 0.15;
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

  const draggableRaycaster = new THREE.Raycaster();
  const dragPointer = new THREE.Vector2();
  const dragPlane = new THREE.Plane();
  const dragIntersection = new THREE.Vector3();
  let activeDrag = null;
  let hoveredModel = null;
  let selectedModel = null;
  const draggableRoots = new WeakMap();
  const placedObjects = [];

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
      return;
    }

    if (event.button !== 0 || !placedObjects.length) return;
    updateDragPointer(event);
    const hits = draggableRaycaster.intersectObjects(placedObjects, true);
    if (!hits.length) {
      selectedModel = null;
      updateActionBarPosition();
      return;
    }

    const model = findDraggableRoot(hits[0].object);
    if (!model) return;

    selectedModel = model;
    updateActionBarPosition();

    const level = model.userData.dragLevel || 'floor';
    dragPlane.set(new THREE.Vector3(0, 1, 0), -model.position.y);
    if (!draggableRaycaster.ray.intersectPlane(dragPlane, dragIntersection)) return;

    activeDrag = {
      model,
      level,
      offset: model.position.clone().sub(dragIntersection),
    };

    const originalScale = model.userData.originalScale || new THREE.Vector3(1, 1, 1);
    anime.remove(model.scale);
    anime({
      targets: model.scale,
      x: originalScale.x * 1.04,
      y: originalScale.y * 1.04,
      z: originalScale.z * 1.04,
      duration: 150,
      easing: 'easeOutQuad',
    });

    controls.enabled = false;
    canvas.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  canvas.addEventListener('pointermove', (event) => {
    if (getPendingPlacement()) return;
    updateDragPointer(event);

    if (!activeDrag) {
      const hits = draggableRaycaster.intersectObjects(placedObjects, true);
      hoveredModel = hits.length ? findDraggableRoot(hits[0].object) : null;
      canvas.style.cursor = hoveredModel ? 'grab' : '';
      return;
    }

    const { model, level, offset } = activeDrag;
    if (!draggableRaycaster.ray.intersectPlane(dragPlane, dragIntersection)) return;

    const target = dragIntersection.add(offset);
    model.position.x = THREE.MathUtils.clamp(target.x, 0.15, room.lebar - 0.25);
    model.position.z = THREE.MathUtils.clamp(
      target.z,
      0.15,
      (level === 'loft' ? room.batasDepanLantai2 : room.kedalaman) - 0.2
    );
    model.updateMatrixWorld(true);
    updateActionBarPosition();
    event.preventDefault();
  });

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
    updateActionBarPosition();
    event.preventDefault();
  });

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
    canvas.style.cursor = '';
    if (event && canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
  }

  canvas.addEventListener('pointerup', endFurnitureDrag);
  canvas.addEventListener('pointercancel', endFurnitureDrag);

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