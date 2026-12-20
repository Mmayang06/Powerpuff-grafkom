import * as THREE from 'three';
import anime from 'https://cdn.jsdelivr.net/npm/animejs@3.2.2/lib/anime.es.js';

// Katalog kiri & picker 3 varian
export function setupKatalog({ scene, camera, canvas, room, getDragApi }) {
  const inventoryTray = document.getElementById('inventory-tray');
  const variantPicker = document.getElementById('variant-picker');
  const variantTitle = document.getElementById('variant-title');
  const variantOptions = document.getElementById('variant-options');
  const dragGhost = document.getElementById('catalog-drag-ghost');
  const dragGhostImg = document.getElementById('catalog-drag-img');

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const loftPlacementPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -room.permukaanLantai2);
  const floorPlacementPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -room.dasarLantai1);
  let pendingPlacement = null;
  let pendingTileDrag = null;
  let openEntry = null;

  function wrapAtWorldCenter(rawObj) {
    rawObj.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(rawObj);
    const center = box.getCenter(new THREE.Vector3());
    const baseY = box.min.y;

    const inner = rawObj.clone(true);
    inner.position.x -= center.x;
    inner.position.y -= baseY;
    inner.position.z -= center.z;

    const wrapper = new THREE.Group();
    wrapper.add(inner);
    wrapper.position.set(center.x, baseY, center.z);
    wrapper.updateMatrixWorld(true);
    return { wrapper, level: baseY >= room.permukaanLantai2 - 0.05 ? 'loft' : 'floor' };
  }

  function placeVariantInstance(entry, variant, keepTarget = null) {
    const dragApi = getDragApi();
    const { wrapper, level: defaultLevel } = wrapAtWorldCenter(variant.sourceObj);
    let level = defaultLevel;

    if (keepTarget && keepTarget.parent) {
      wrapper.position.copy(keepTarget.position);
      wrapper.rotation.y = keepTarget.rotation.y;
      level = keepTarget.userData.dragLevel || defaultLevel;
    }

    wrapper.userData.originalScale = wrapper.scale.clone();
    wrapper.userData.catalogEntry = entry;
    scene.add(wrapper);
    dragApi.registerDraggableModel(wrapper, level);
    dragApi.placedObjects.push(wrapper);
    if (variant.onPlace) variant.onPlace(wrapper);

    entry.activeInstance = wrapper;
    entry.activeKey = variant.key;
    return wrapper;
  }

  function closeVariantPicker() {
    if (!variantPicker) return;
    variantPicker.classList.add('hidden');
    if (openEntry?.item) openEntry.item.classList.remove('terpilih');
    openEntry = null;
  }

  function updateDragVisual(clientX, clientY) {
    if (!pendingPlacement) return;
    const pos = getPlacementPoint(clientX, clientY);
    pendingPlacement.previewObj.position.set(pos.x, pos.y + 0.06, pos.z);
    pendingPlacement.previewObj.visible = pos.insideRoom;
    pendingPlacement.level = pos.level;
    pendingPlacement.insideRoom = pos.insideRoom;
    pendingPlacement.previewObj.updateMatrixWorld(true);

    if (dragGhost) {
      dragGhost.style.left = `${clientX}px`;
      dragGhost.style.top = `${clientY}px`;
      dragGhost.classList.toggle('hidden', pos.insideRoom);
    }
  }

  function startVariantDrag(entry, variant, event) {
    if (pendingPlacement) cancelPendingPlacement();
    const { wrapper } = wrapAtWorldCenter(variant.sourceObj);
    wrapper.userData.originalScale = wrapper.scale.clone();
    wrapper.userData.catalogEntry = entry;
    scene.add(wrapper);

    if (entry.activeInstance && entry.activeInstance.parent) {
      entry.activeInstance.visible = false;
    }
    if (dragGhostImg) {
      dragGhostImg.src = entry.variants.length === 1 && entry.img?.src ? entry.img.src : variant.thumbURL;
    }

    pendingPlacement = {
      entry,
      variant,
      previewObj: wrapper,
      level: 'floor',
      insideRoom: false,
      fromPicker: true,
      startX: event.clientX,
      startY: event.clientY,
    };
    getDragApi()?.setControlsEnabled(false);
    updateDragVisual(event.clientX, event.clientY);
    canvas.style.cursor = 'grabbing';
    closeVariantPicker();
  }

  function renderVariantPicker(entry) {
    if (!variantPicker || !variantTitle || !variantOptions) return;
    variantTitle.textContent = `Pilih ${entry.label}`;
    variantOptions.innerHTML = '';

    entry.variants.forEach((v) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'variant-opt';

      const img = document.createElement('img');
      img.src = v.thumbURL;
      img.alt = entry.label;

      btn.appendChild(img);
      btn.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        startVariantDrag(entry, v, e);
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
    const panelRight = window.innerWidth <= 900 ? 250 : 344;
    variantPicker.style.left = `${panelRight}px`;
    variantPicker.style.top = `${Math.min(rect.top, window.innerHeight - 150)}px`;
    variantPicker.classList.remove('hidden');
  }

  variantPicker?.addEventListener('click', (e) => e.stopPropagation());
  window.addEventListener('click', closeVariantPicker);

  function getPlacementPoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const hitPoint = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(loftPlacementPlane, hitPoint)) {
      if (
        hitPoint.x >= 0 &&
        hitPoint.x <= room.lebar &&
        hitPoint.z >= 0 &&
        hitPoint.z <= room.batasDepanLantai2
      ) {
        return {
          x: THREE.MathUtils.clamp(hitPoint.x, 0.3, room.lebar - 0.3),
          y: room.permukaanLantai2 + 0.01,
          z: THREE.MathUtils.clamp(hitPoint.z, 0.3, room.batasDepanLantai2 - 0.15),
          level: 'loft',
          insideRoom: true,
        };
      }
    }
    if (raycaster.ray.intersectPlane(floorPlacementPlane, hitPoint)) {
      const inside = hitPoint.x >= 0 && hitPoint.x <= room.lebar && hitPoint.z >= 0 && hitPoint.z <= room.kedalaman;
      return {
        x: THREE.MathUtils.clamp(hitPoint.x, 0.3, room.lebar - 0.3),
        y: room.dasarLantai1 + 0.01,
        z: THREE.MathUtils.clamp(hitPoint.z, 0.3, room.kedalaman - 0.3),
        level: 'floor',
        insideRoom: inside,
      };
    }
    return { x: 4.0, y: room.dasarLantai1 + 0.01, z: 5.5, level: 'floor', insideRoom: false };
  }

  function cancelPendingPlacement() {
    if (!pendingPlacement) return;
    if (pendingPlacement.entry?.activeInstance) {
      pendingPlacement.entry.activeInstance.visible = true;
    }
    if (pendingPlacement.previewObj) scene.remove(pendingPlacement.previewObj);
    if (dragGhost) dragGhost.classList.add('hidden');
    getDragApi()?.setControlsEnabled(true);
    pendingPlacement = null;
    canvas.style.cursor = '';
  }

  window.addEventListener('pointermove', (e) => {
    if (pendingTileDrag && !pendingPlacement) {
      const dist = Math.hypot(e.clientX - pendingTileDrag.startX, e.clientY - pendingTileDrag.startY);
      if (dist > 8) {
        const { entry, variant } = pendingTileDrag;
        pendingTileDrag = null;
        startVariantDrag(entry, variant, e);
      }
      return;
    }
    if (!pendingPlacement?.previewObj) return;
    updateDragVisual(e.clientX, e.clientY);
  });

  window.addEventListener('pointerup', (e) => {
    pendingTileDrag = null;
    if (!pendingPlacement?.fromPicker) return;
    const dist = Math.hypot(e.clientX - pendingPlacement.startX, e.clientY - pendingPlacement.startY);
    if (dist > 18) {
      if (pendingPlacement.insideRoom) {
        placePendingAtPointer(e);
      } else {
        cancelPendingPlacement();
      }
    } else {
      pendingPlacement.fromPicker = false;
    }
  });

  function placePendingAtPointer(event) {
    if (!pendingPlacement) return;
    const dragApi = getDragApi();
    const { entry, variant, previewObj } = pendingPlacement;
    const pos = getPlacementPoint(event.clientX, event.clientY);

    if (entry.activeInstance) deletePlacedModel(entry.activeInstance);

    previewObj.visible = true;
    previewObj.position.set(pos.x, pos.y, pos.z);
    previewObj.updateMatrixWorld(true);
    dragApi.registerDraggableModel(previewObj, pos.level);
    dragApi.placedObjects.push(previewObj);
    if (variant?.onPlace) variant.onPlace(previewObj);

    previewObj.scale.setScalar(0.86);
    anime.remove(previewObj.scale);
    anime({
      targets: previewObj.scale,
      x: 1,
      y: 1,
      z: 1,
      duration: 220,
      easing: 'easeOutElastic(1, .7)',
    });

    entry.activeInstance = previewObj;
    if (variant) {
      entry.activeKey = variant.key;
      if (entry.img) entry.img.src = variant.thumbURL;
    }

    if (dragGhost) dragGhost.classList.add('hidden');
    dragApi.setControlsEnabled(true);
    dragApi.setSelectedModel(previewObj);
    pendingPlacement = null;
    canvas.style.cursor = '';
  }

  function deletePlacedModel(model) {
    if (!model) return;
    const dragApi = getDragApi();
    if (typeof model.userData?.onRemove === 'function') {
      model.userData.onRemove();
    }
    scene.remove(model);
    const idx = dragApi.placedObjects.indexOf(model);
    if (idx !== -1) dragApi.placedObjects.splice(idx, 1);
    const owner = model.userData?.catalogEntry;
    if (owner && owner.activeInstance === model) owner.activeInstance = null;
    dragApi.clearModelRef(model);
  }

  // Offscreen renderer thumbnail katalog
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

  const variantEntries = new Map();

  function createTileElement(label) {
    const item = document.createElement('div');
    item.className = 'inv-item tunggal';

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

  function registerVariant(groupKey, catalogLabel, variantKey, variantLabel, sourceObj, { extraRotY = 0, keepLocalPos = false, thumbSourceObj = null, zoomFactor = 1, onPlace = null } = {}) {
    if (!inventoryTray) return null;

    if (!variantEntries.has(groupKey)) {
      const ui = createTileElement(catalogLabel);
      const entry = {
        label: catalogLabel,
        variants: [],
        activeKey: null,
        activeInstance: null,
        ...ui,
      };
      ui.item.addEventListener('click', (e) => {
        e.stopPropagation();
        if (entry.variants.length > 1) openVariantPicker(entry);
      });
      variantEntries.set(groupKey, entry);
    }

    const entry = variantEntries.get(groupKey);
    const thumbURL = renderThumbDataURL(thumbSourceObj || sourceObj, extraRotY, keepLocalPos, zoomFactor);
    const variant = { key: variantKey, label: variantLabel, sourceObj, keepLocalPos, thumbURL, onPlace };

    const posAcak = Math.floor(Math.random() * (entry.variants.length + 1));
    entry.variants.splice(posAcak, 0, variant);

    if (variantKey === 'buttercup' && !entry.activeInstance) {
      entry.img.src = thumbURL;
      placeVariantInstance(entry, variant);
    }

    const isMulti = entry.variants.length > 1;
    entry.item.classList.toggle('multi', isMulti);
    entry.item.classList.toggle('tunggal', !isMulti);

    if (openEntry === entry) renderVariantPicker(entry);
    return entry;
  }

  function registerBoxItem(label, sourceObj, opts = {}) {
    if (!inventoryTray) return null;
    const { extraRotY = 0, keepLocalPos = false, thumbSourceObj = null, zoomFactor = 1, onPlace = null } = opts;
    const ui = createTileElement(label);
    const thumbURL = renderThumbDataURL(thumbSourceObj || sourceObj, extraRotY, keepLocalPos, zoomFactor);
    ui.img.src = thumbURL;

    const variant = { key: 'buttercup', sourceObj, thumbURL, onPlace };
    const entry = { label, variants: [variant], activeKey: 'buttercup', activeInstance: null, ...ui };
    ui.item.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      pendingTileDrag = { entry, variant, startX: e.clientX, startY: e.clientY };
    });
    placeVariantInstance(entry, variant);
    return entry;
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

  const inventoryGroups = new Map();
  function registerBoxGroup(groupKey, label, expectedCount, obj, thumbZoom = 1, compactSpread = 1, variantOpts = null) {
    if (!inventoryTray) return;
    if (!inventoryGroups.has(groupKey)) {
      inventoryGroups.set(groupKey, { label, expectedCount, objs: [], entry: null, combined: null, thumbZoom, compactSpread, variantOpts });
    }
    const g = inventoryGroups.get(groupKey);
    g.objs.push(obj);
    if (g.objs.length === g.expectedCount) {
      const combined = new THREE.Group();
      g.objs.forEach((o) => combined.add(o.clone(true)));
      g.combined = combined;
      const thumbObj = g.compactSpread !== 1 ? buildCompactThumbGroup(g.objs, g.compactSpread) : combined;
      if (g.variantOpts) {
        g.entry = registerVariant(
          g.variantOpts.groupKey,
          g.label,
          g.variantOpts.variantKey,
          g.variantOpts.variantLabel,
          combined,
          { keepLocalPos: true, thumbSourceObj: thumbObj, zoomFactor: g.thumbZoom }
        );
      } else {
        g.entry = registerBoxItem(g.label, combined, { keepLocalPos: true, thumbSourceObj: thumbObj, zoomFactor: g.thumbZoom });
      }
    }
  }

  return {
    registerBoxItem,
    registerBoxGroup,
    registerVariant,
    renderThumbDataURL,
    getPendingPlacement: () => pendingPlacement,
    placePendingAtPointer,
    cancelPendingPlacement,
    deletePlacedModel,
  };
}
