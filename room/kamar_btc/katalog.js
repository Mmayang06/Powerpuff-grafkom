import * as THREE from 'three';
import anime from 'https://cdn.jsdelivr.net/npm/animejs@3.2.2/lib/anime.es.js';
export function setupKatalog({ scene, camera, canvas, room, getDragApi, onAllPlaced, onProgress }) {
  const allEntries = [];
  let alreadyCelebrated = false;

  const inventoryTray = document.getElementById('inventory-tray');
  const variantPicker = document.getElementById('variant-picker');
  const variantTitle = document.getElementById('variant-title');
  const variantOptions = document.getElementById('variant-options');
  const dragGhost = document.getElementById('catalog-drag-ghost');
  const dragGhostImg = document.getElementById('catalog-drag-img');

  // deteksi posisi taruh di lantai & dinding
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const loftPlacementPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -room.permukaanLantai2);
  const floorPlacementPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -room.dasarLantai1);
  const leftWallPlane = new THREE.Plane(new THREE.Vector3(1, 0, 0), -0.08);
  const backWallPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.16);
  let pendingPlacement = null;
  let pendingTileDrag = null;
  let openEntry = null;

  // siluet
  const guideDepthMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    colorWrite: false,
    depthWrite: true,
  });

  const guideSilhouetteMat = new THREE.MeshBasicMaterial({
    color: 0x4f6053,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    depthFunc: THREE.LessEqualDepth,
  });

  // biar ngga tenggelem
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

  // taruh bayangan siluet di kamar buat panduan posisi awal
  function placeGuideSilhouette(entry, variant) {
    const { wrapper, level } = wrapAtWorldCenter(variant.sourceObj);
    const depthMeshes = [];
    wrapper.traverse((child) => {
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
    wrapper.userData.dragLevel = level;
    scene.add(wrapper);
    entry.guideInstance = wrapper;
    entry.guideLevel = level;
    entry.activeKey = variant.key;
    return wrapper;
  }

  // tutup popup pilihan 3 varian
  function closeVariantPicker() {
    if (!variantPicker) return;
    variantPicker.classList.add('hidden');
    if (openEntry?.item) openEntry.item.classList.remove('terpilih');
    openEntry = null;
  }

  // gerakkin preview barang 3D ngikutin kursor pas di-drag dari katalog
  function updateDragVisual(clientX, clientY) {
    if (!pendingPlacement) return;
    const { previewObj } = pendingPlacement;

    const pos = getPlacementPoint(clientX, clientY);
    previewObj.position.set(pos.x, pos.y + (pos.onWall || pos.onSurface ? 0 : 0.06), pos.z);
    previewObj.visible = pos.insideRoom;
    pendingPlacement.level = pos.level;
    pendingPlacement.insideRoom = pos.insideRoom;
    pendingPlacement.onSurface = !!pos.onSurface;
    previewObj.updateMatrixWorld(true);

    if (dragGhost) {
      dragGhost.style.left = `${clientX}px`;
      dragGhost.style.top = `${clientY}px`;
      dragGhost.classList.toggle('hidden', pos.insideRoom);
    }
  }

  // mulai drag barang keluar dari katalog atau popup pilihan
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
      level: entry.guideLevel || 'floor',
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

  // 3 varian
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

  // popup 3 pilihan 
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
    const panelRight = window.innerWidth <= 900 ? 286 : 368;
    variantPicker.style.left = `${panelRight}px`;
    variantPicker.style.top = `${Math.min(rect.top, window.innerHeight - 150)}px`;
    variantPicker.classList.remove('hidden');
  }

  variantPicker?.addEventListener('click', (e) => e.stopPropagation());
  window.addEventListener('click', closeVariantPicker);

  // cari titik taruh barang
  function getPlacementPoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const dragApi = getDragApi();
    if (dragApi?.placedObjects?.length) {
      const targets = dragApi.placedObjects.filter((obj) => obj !== pendingPlacement?.previewObj && obj.visible);
      const hits = raycaster.intersectObjects(targets, true);
      for (const hit of hits) {
        if (!hit.face) continue;
        const worldNormal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
        if (worldNormal.y > 0.55 && hit.point.y <= room.tinggi) {
          return {
            x: THREE.MathUtils.clamp(hit.point.x, 0.08, room.lebar - 0.15),
            y: hit.point.y,
            z: THREE.MathUtils.clamp(hit.point.z, 0.08, room.kedalaman - 0.15),
            level: hit.point.z <= room.batasDepanLantai2 ? 'loft' : 'floor',
            insideRoom: true,
            onSurface: true,
          };
        }
      }
    }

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
      if (
        hitPoint.x >= 0 &&
        hitPoint.x <= room.lebar &&
        hitPoint.z >= room.batasDepanLantai2 &&
        hitPoint.z <= room.kedalaman
      ) {
        return {
          x: THREE.MathUtils.clamp(hitPoint.x, 0.08, room.lebar - 0.15),
          y: room.dasarLantai1 + 0.01,
          z: THREE.MathUtils.clamp(hitPoint.z, 0.08, room.kedalaman - 0.15),
          level: 'floor',
          insideRoom: true,
        };
      }
    }
    if (raycaster.ray.intersectPlane(leftWallPlane, hitPoint)) {
      const minY = hitPoint.z <= room.batasDepanLantai2 ? room.permukaanLantai2 : room.dasarLantai1;
      if (hitPoint.z >= 0 && hitPoint.z <= room.kedalaman && hitPoint.y >= minY && hitPoint.y <= room.tinggi) {
        return {
          x: 0.08,
          y: THREE.MathUtils.clamp(hitPoint.y, minY, room.tinggi - 0.15),
          z: THREE.MathUtils.clamp(hitPoint.z, 0.15, room.kedalaman - 0.15),
          level: hitPoint.z <= room.batasDepanLantai2 ? 'loft' : 'floor',
          insideRoom: true,
          onWall: true,
        };
      }
    }
    if (raycaster.ray.intersectPlane(backWallPlane, hitPoint)) {
      if (hitPoint.x >= 0 && hitPoint.x <= room.lebar && hitPoint.y >= room.permukaanLantai2 && hitPoint.y <= room.tinggi) {
        return {
          x: THREE.MathUtils.clamp(hitPoint.x, 0.15, room.lebar - 0.15),
          y: THREE.MathUtils.clamp(hitPoint.y, room.permukaanLantai2, room.tinggi - 0.15),
          z: 0.16,
          level: 'loft',
          insideRoom: true,
          onWall: true,
        };
      }
    }
    return { x: 4.0, y: room.dasarLantai1 + 0.01, z: 5.5, level: 'floor', insideRoom: false };
  }

  // batalin drag 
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

  // deteksi gerakan mouse 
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

  // lepas klik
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

  // taruh barang ke kamar + sembunyiin siluet
  function placePendingAtPointer(event) {
    if (!pendingPlacement) return;
    const dragApi = getDragApi();
    const { entry, variant, previewObj } = pendingPlacement;

    if (entry.activeInstance) deletePlacedModel(entry.activeInstance);

    const pos = getPlacementPoint(event.clientX, event.clientY);
    previewObj.position.set(pos.x, pos.y, pos.z);
    previewObj.userData.onSurface = !!pos.onSurface;

    previewObj.visible = true;
    previewObj.updateMatrixWorld(true);
    dragApi.registerDraggableModel(previewObj, pendingPlacement.level);
    dragApi.placedObjects.push(previewObj);
    if (variant?.onPlace) variant.onPlace(previewObj);

    if (entry.guideInstance) entry.guideInstance.visible = false;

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

    // cek kalau semua barang katalog sudah ditaruh, langsung buka popup perayaan
    const total = allEntries.length;
    const placed = allEntries.filter((e) => e.activeInstance).length;
    onProgress?.({ placed, total });
    if (total > 0 && placed === total && !alreadyCelebrated) {
      alreadyCelebrated = true;
      setTimeout(() => onAllPlaced?.(), 350);
    }
  }

  // hapus barang dari kamar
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
    if (owner && owner.activeInstance === model) {
      owner.activeInstance = null;
      if (owner.guideInstance) owner.guideInstance.visible = true;
    }
    dragApi.clearModelRef(model);
  }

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

  // bikin 1 kotak tile di panel katalog sebelah kiri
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

  // daftar barang yang punya pilihan
  function registerVariant(groupKey, catalogLabel, variantKey, variantLabel, sourceObj, { extraRotY = 0, keepLocalPos = false, thumbSourceObj = null, zoomFactor = 1, onPlace = null } = {}) {
    if (!inventoryTray) return null;

    if (!variantEntries.has(groupKey)) {
      const ui = createTileElement(catalogLabel);
      const entry = {
        label: catalogLabel,
        variants: [],
        activeKey: null,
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
      allEntries.push(entry);
    }

    const entry = variantEntries.get(groupKey);
    const thumbURL = renderThumbDataURL(thumbSourceObj || sourceObj, extraRotY, keepLocalPos, zoomFactor);
    const variant = { key: variantKey, label: variantLabel, sourceObj, keepLocalPos, thumbURL, onPlace };

    const posAcak = Math.floor(Math.random() * (entry.variants.length + 1));
    entry.variants.splice(posAcak, 0, variant);

    if (variantKey === 'buttercup' && !entry.guideInstance) {
      entry.img.src = thumbURL;
      placeGuideSilhouette(entry, variant);
    }

    const isMulti = entry.variants.length > 1;
    entry.item.classList.toggle('multi', isMulti);
    entry.item.classList.toggle('tunggal', !isMulti);

    if (openEntry === entry) renderVariantPicker(entry);
    return entry;
  }

  // barang yang ngga ada pilihan
  function registerBoxItem(label, sourceObj, opts = {}) {
    if (!inventoryTray) return null;
    const { extraRotY = 0, keepLocalPos = false, thumbSourceObj = null, zoomFactor = 1, onPlace = null } = opts;
    const ui = createTileElement(label);
    const thumbURL = renderThumbDataURL(thumbSourceObj || sourceObj, extraRotY, keepLocalPos, zoomFactor);
    ui.img.src = thumbURL;

    const variant = { key: 'buttercup', sourceObj, thumbURL, onPlace };
    const entry = {
      label,
      variants: [variant],
      activeKey: 'buttercup',
      activeInstance: null,
      guideInstance: null,
      guideLevel: 'floor',
      ...ui,
    };
    ui.item.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      pendingTileDrag = { entry, variant, startX: e.clientX, startY: e.clientY };
    });
    placeGuideSilhouette(entry, variant);
    allEntries.push(entry);
    return entry;
  }

  // rapetin jarak beberapa objek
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

  // gabungin beberapa model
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
    getProgress() {
      return {
        placed: allEntries.filter((e) => e.activeInstance).length,
        total: allEntries.length,
      };
    },
  };
}
