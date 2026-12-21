    import * as THREE from 'three';
    import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
    import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
    import { createBubbles } from '../../characters/bubbles.js';

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    document.body.appendChild(renderer.domElement);

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdbe9f4);

    // Kamera & OrbitControls (bisa diputar bebas dengan mouse)
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
    camera.position.set(14, 9.5, 16);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 0.5, 0);
    controls.update();

    // Pencahayaan
    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    scene.add(new THREE.HemisphereLight(0xeef7ff, 0x88aa77, 0.55));

    const sun = new THREE.DirectionalLight(0xfff5e4, 1.65);
    sun.position.set(10, 15, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    scene.add(sun);

    // Grup utama agar pulau & rumah mengambang dan berputar bersama
    const floatingGroup = new THREE.Group();
    scene.add(floatingGroup);

    const gltfLoader = new GLTFLoader();
    let islandModel = null;
    let houseModel = null;
    let pondModel = null;
    let swingModel = null;
    let blanketModel = null;
    let dessertModel = null;

    // Karakter Bubbles di halaman depan rumah
    const bubblesChar = createBubbles();
    bubblesChar.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    floatingGroup.add(bubblesChar);
    let bubblesBaseY = 0;
    const bubblesBaseRotY = 0.22;

    function getIslandSurfaceY(x, z) {
      islandModel.updateMatrixWorld(true);
      const islandBox = new THREE.Box3().setFromObject(islandModel);
      const raycaster = new THREE.Raycaster(
        new THREE.Vector3(x, islandBox.max.y + 5, z),
        new THREE.Vector3(0, -1, 0)
      );
      const hits = raycaster.intersectObject(islandModel, true);
      return hits.length > 0 ? hits[0].point.y : islandBox.max.y * 0.5;
    }

    function placeOnIsland(model, targetSize, isHeight, x, z, rotY = 0, yOffset = -0.02) {
      if (!islandModel || !model) return null;
      model.position.set(0, 0, 0);
      model.rotation.set(0, rotY, 0);
      model.scale.setScalar(1);
      model.updateMatrixWorld(true);

      const rawBox = new THREE.Box3().setFromObject(model);
      const rawSize = rawBox.getSize(new THREE.Vector3());
      const refDim = isHeight ? rawSize.y : Math.max(rawSize.x, rawSize.z);
      model.scale.setScalar(targetSize / (refDim || 1));
      model.updateMatrixWorld(true);

      const scaledBox = new THREE.Box3().setFromObject(model);
      const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
      const surfaceY = getIslandSurfaceY(x, z);

      model.position.set(
        x - scaledCenter.x,
        surfaceY - scaledBox.min.y + yOffset,
        z - scaledCenter.z
      );
      model.updateMatrixWorld(true);
      return new THREE.Box3().setFromObject(model);
    }

    function placeAllProps() {
      if (!islandModel) return;

      // Rumah di tengah pulau dengan tampak depan (pintu hati & lentera) menghadap kamera (+Z)
      placeOnIsland(houseModel, 4.6, false, 0, -1.2, -Math.PI / 2, -0.05);

      // Kolam ikan di depan kiri rumah
      placeOnIsland(pondModel, 3.2, false, -3.3, 2.2, 0.3, -0.08);

      // Ayunan kayu di belakang posisi sebelumnya agar lebih jauh dari kamera/pohon
      placeOnIsland(swingModel, 2.2, true, 3.4, 0.7, -Math.PI / 6, -0.03);

      // Karakter Bubbles berdiri di halaman depan rumah
      const bBox = placeOnIsland(bubblesChar, 1.15, true, -1.55, 1.65, bubblesBaseRotY, 0.008);
      if (bBox) bubblesBaseY = bubblesChar.position.y;

      // Karpet piknik di depan rumah + dessert tepat di atas permukaan karpetnya
      placeOnIsland(blanketModel, 2.5, false, 0.1, 2.9, 0.15, 0.025);
      if (blanketModel && dessertModel) {
        dessertModel.position.set(0, 0, 0);
        dessertModel.rotation.set(0, 0.4, 0);
        dessertModel.scale.setScalar(1);
        dessertModel.updateMatrixWorld(true);

        const rawBox = new THREE.Box3().setFromObject(dessertModel);
        const rawSize = rawBox.getSize(new THREE.Vector3());
        dessertModel.scale.setScalar(1.15 / (Math.max(rawSize.x, rawSize.z) || 1));
        dessertModel.updateMatrixWorld(true);

        const dBox = new THREE.Box3().setFromObject(dessertModel);
        const dCenter = dBox.getCenter(new THREE.Vector3());

        // Raycast tepat di tengah karpet untuk dapat tinggi permukaan datar karpet
        const bBox = new THREE.Box3().setFromObject(blanketModel);
        const ray = new THREE.Raycaster(
          new THREE.Vector3(0.1, bBox.max.y + 2, 2.9),
          new THREE.Vector3(0, -1, 0)
        );
        const hits = ray.intersectObjects([blanketModel, islandModel], true);
        const targetY = hits.length > 0 ? hits[0].point.y : getIslandSurfaceY(0.1, 2.9) + 0.02;

        dessertModel.position.set(
          0.1 - dCenter.x,
          targetY - dBox.min.y - 0.01,
          2.9 - dCenter.z
        );
      }
    }

    // Load pulau melayang (diperbesar menjadi 13.0)
    gltfLoader.load('../../template/bbl/home/little_floating_island.glb', (gltf) => {
      islandModel = gltf.scene;

      // Hapus rumah bawaan island (dinding, pilar, atap merah, pintu, alas ungu)
      const builtInHouseNames = new Set([
        'Cube.001_1', 'Cube.002_2', 'Cube.003_3', 'Cube.004_4',
        'Object_7', 'Object_8', 'Object_10', 'Object_12', 'Object_14'
      ]);
      const toRemove = [];
      islandModel.traverse((child) => {
        if (builtInHouseNames.has(child.name)) {
          toRemove.push(child);
        }
      });
      toRemove.forEach((node) => node.removeFromParent());

      const box = new THREE.Box3().setFromObject(islandModel);
      const size = box.getSize(new THREE.Vector3());
      const scale = 13.0 / Math.max(size.x, size.z);
      islandModel.scale.setScalar(scale);

      islandModel.updateMatrixWorld(true);
      const scaledBox = new THREE.Box3().setFromObject(islandModel);
      const center = scaledBox.getCenter(new THREE.Vector3());
      islandModel.position.sub(center);

      islandModel.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      floatingGroup.add(islandModel);
      placeAllProps();
    });

    function remapHouseTexture(srcTexture) {
      const img = srcTexture.image;
      if (!img) return srcTexture;

      const w = img.width || img.naturalWidth;
      const h = img.height || img.naturalHeight;
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);

      const cellW = w / 8;
      const cellH = h / 8;
      const paintCell = (col, row, hex) => {
        ctx.fillStyle = hex;
        ctx.fillRect(Math.round(col * cellW), Math.round(row * cellH), Math.ceil(cellW), Math.ceil(cellH));
      };

      paintCell(0, 6, '#89C7E7'); 
      paintCell(0, 7, '#FFF684'); 
      paintCell(0, 2, '#ADD8E5'); 
      paintCell(0, 3, '#FFD301'); 
      paintCell(0, 4, '#FFFFC2'); 
      paintCell(0, 5, '#C4EBF1'); 

      // Kolom 1 & 2 (jendela, bingkai, detail tambahan)
      paintCell(1, 0, '#FFFFC2'); 
      paintCell(1, 1, '#FFD301'); 
      paintCell(1, 2, '#FFFFC2'); 
      paintCell(1, 4, '#FFF684'); 
      paintCell(1, 5, '#FFFFC2'); 
      paintCell(1, 7, '#FFF684'); 
      paintCell(2, 7, '#C4EBF1'); 

      const outTex = new THREE.CanvasTexture(c);
      outTex.flipY = srcTexture.flipY;
      outTex.colorSpace = THREE.SRGBColorSpace;
      outTex.magFilter = THREE.NearestFilter;
      outTex.minFilter = THREE.NearestFilter;
      outTex.needsUpdate = true;
      return outTex;
    }

    // Load rumah low-poly
    gltfLoader.load('../../template/bbl/home/cute_low_poly_house.glb', (gltf) => {
      houseModel = gltf.scene;

      // Hapus alas bawaan rumah
      const toRemove = [];
      houseModel.traverse((child) => {
        if (child.name === 'Circle' || child.name === 'Circle_Material.001_0') {
          toRemove.push(child);
        }
      });
      toRemove.forEach((node) => node.removeFromParent());

      const processedMats = new Set();
      const remappedTextures = new Map();

      houseModel.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;

          const mat = child.material;
          if (mat && !processedMats.has(mat)) {
            processedMats.add(mat);

            if (mat.map) {
              if (!remappedTextures.has(mat.map)) {
                remappedTextures.set(mat.map, remapHouseTexture(mat.map));
              }
              mat.map = remappedTextures.get(mat.map);
            } else {
              mat.color.setHex(0xFFFFC2);
            }

            if (mat.name === 'Material.002' || mat.name === 'Material.003') {
              mat.emissive.setHex(0xFFD301);
              mat.emissiveIntensity = 0.7;
            }

            mat.roughness = 0.82;
            mat.needsUpdate = true;
          }
        }
      });

      floatingGroup.add(houseModel);
      placeAllProps();
    });

    function loadYardProp(file, onLoaded) {
      gltfLoader.load(file, (gltf) => {
        const model = gltf.scene;
        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        floatingGroup.add(model);
        onLoaded(model);
        placeAllProps();
      });
    }

    loadYardProp('../../template/bbl/home/little_pond__fish.glb', (m) => { pondModel = m; });
    loadYardProp('../../template/bbl/home/wooden_bench_swing.glb', (m) => { swingModel = m; });
    loadYardProp('../../template/bbl/home/picnic_blanket.glb', (m) => { blanketModel = m; });
    const warnaDessert = {
      pancake1:       0xF2BA72,
      pancake2:       0xFCE2A6,
      Honey:          0xF7B825,
      honey:          0xF7B825,
      'honey-2':      0xFFCA4B,
      'honey-3':      0xF0A51A,
      strawberry:     0xE84A5F,
      seeds:          0xFFE8A3,
      leave:          0x68B862,
      lemon_skin:     0xFFD93D,
      lemon:          0xFFF49C,
      glass:          0xE6F4FF,
      glass_cupplate: 0xF2F9FF,
      wood:           0xD8A882,
      'wood-dark':    0x9E6F4E,
      cloth:          0x89C7E7,
      'rope.':        0xE5CBA8,
      cap__0:         0xADD8E5,
      flower:         0xFFB3C6,
      golden_spoon:   0xFFD24C,
      material:       0xFFF7EC,
    };

    loadYardProp('../../template/bbl/home/picnic_dessert.glb', (m) => {
      m.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material = child.material.clone();
          const name = child.material.name;
          const hex = warnaDessert[name];
          if (hex !== undefined) {
            child.material.color.setHex(hex);
          }
          child.material.metalness = name === 'golden_spoon' ? 0.55 : 0.05;
          child.material.roughness = (name === 'glass' || name === 'glass_cupplate' || name === 'golden_spoon') ? 0.25 : 0.78;
          child.material.needsUpdate = true;
        }
      });
      dessertModel = m;
    });

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const clock = new THREE.Clock();

    // Mini preview bubble
    const previewCanvas = document.getElementById('bubbles-preview-canvas');
    let previewRenderer = null;
    let previewScene = null;
    let previewCamera = null;
    let previewBubbles = null;

    if (previewCanvas) {
      previewRenderer = new THREE.WebGLRenderer({ canvas: previewCanvas, antialias: true, alpha: true });
      previewRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      previewRenderer.setSize(221, 168, false);
      previewRenderer.outputColorSpace = THREE.SRGBColorSpace;

      previewScene = new THREE.Scene();
      previewCamera = new THREE.PerspectiveCamera(34, 221 / 168, 0.1, 50);
      previewCamera.position.set(0, 0.95, 5.2);
      previewCamera.lookAt(0, 0.78, 0);

      previewScene.add(new THREE.AmbientLight(0xffffff, 0.95));
      const pKey = new THREE.DirectionalLight(0xfff7e6, 1.35);
      pKey.position.set(3, 5, 4);
      previewScene.add(pKey);
      const pFill = new THREE.DirectionalLight(0xd9eeff, 0.65);
      pFill.position.set(-3, 2, -2);
      previewScene.add(pFill);

      previewBubbles = createBubbles();
      previewBubbles.scale.setScalar(0.84);
      previewBubbles.position.set(0, -0.35, 0);
      previewScene.add(previewBubbles);
    }

    // Raycasting klik pada rumah untuk membuka popup profil & backstory
    const modal = document.getElementById('house-modal');
    const closeBtn = document.getElementById('modal-close-btn');
    const cancelBtn = document.getElementById('modal-cancel-btn');
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = null;

    function openHouseModal() {
      if (!modal) return;
      modal.classList.remove('hidden');
      controls.enabled = false;
    }

    function closeHouseModal() {
      if (!modal) return;
      modal.classList.add('hidden');
      controls.enabled = true;
    }

    closeBtn?.addEventListener('click', closeHouseModal);
    cancelBtn?.addEventListener('click', closeHouseModal);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeHouseModal();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
        closeHouseModal();
      }
    });

    function isHitHouse(clientX, clientY) {
      if (!houseModel) return false;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      return raycaster.intersectObject(houseModel, true).length > 0;
    }

    renderer.domElement.addEventListener('pointerdown', (e) => {
      if (e.button === 0) downPos = { x: e.clientX, y: e.clientY };
    });

    renderer.domElement.addEventListener('pointermove', (e) => {
      if (modal && !modal.classList.contains('hidden')) return;
      renderer.domElement.style.cursor = isHitHouse(e.clientX, e.clientY) ? 'pointer' : 'grab';
    });

    renderer.domElement.addEventListener('pointerup', (e) => {
      if (e.button !== 0 || !downPos) return;
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      downPos = null;
      if (dist < 6 && isHitHouse(e.clientX, e.clientY)) {
        openHouseModal();
      }
    });

    function animate() {
      requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      floatingGroup.position.y = Math.sin(elapsed * 1.5) * 0.25;

      // Animasi idle ceria Bubbles
      if (islandModel) {
        bubblesChar.position.y = bubblesBaseY + Math.sin(elapsed * 2.6) * 0.03;
        bubblesChar.rotation.y = bubblesBaseRotY + Math.sin(elapsed * 1.35) * 0.14;
      }

      if (previewRenderer && previewBubbles && modal && !modal.classList.contains('hidden')) {
        previewBubbles.rotation.y = Math.sin(elapsed * 1.2) * 0.35;
        previewRenderer.render(previewScene, previewCamera);
      }

      controls.update();
      renderer.render(scene, camera);
    }

    animate();