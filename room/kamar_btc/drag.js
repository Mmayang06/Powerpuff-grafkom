import * as THREE from 'three';

// Kontrol penempatan item dari katalog (furnitur di dalam kamar tidak bisa digeser)
export function setupDrag({
  canvas,
  controls,
  room,
  getPendingPlacement,
  onPlacePending,
  onCancelPending,
}) {
  const placedObjects = [];

  function registerDraggableModel(model, level = 'floor') {
    model.userData.dragLevel = level;
    return model;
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
    }
  }, true);

  window.addEventListener('keydown', (event) => {
    const pending = getPendingPlacement();
    if (!pending?.previewObj) return;

    if (event.key === 'Escape') {
      onCancelPending();
      event.preventDefault();
      return;
    }

    const model = pending.previewObj;
    const minY = pending.level === 'loft' ? room.permukaanLantai2 : room.dasarLantai1;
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

  return {
    registerDraggableModel,
    placedObjects,
    setControlsEnabled(enabled) {
      if (controls) controls.enabled = enabled;
    },
    setSelectedModel() {},
    clearModelRef() {},
  };
}
