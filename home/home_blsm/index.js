import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createBlossom } from '../../characters/blossom.js';
import { createFlyingTransition } from './transition.js';

// Helper untuk mewarnai satu sel pada grid 8x4 tekstur tanpa mengganggu sel lain
function recolorCell(d, w, h, col, row, tr, tg, tb, base = 200) {
  const xStart = Math.floor(w * col / 8);
  const xEnd   = Math.floor(w * (col + 1) / 8);
  const yStart = Math.floor(h * row / 4);
  const yEnd   = Math.floor(h * (row + 1) / 4);

  for (let y = yStart; y < yEnd; y++) {
    for (let x = xStart; x < xEnd; x++) {
      const i = (y * w + x) * 4;
      const shade = (d[i] + d[i + 1] + d[i + 2]) / (3 * base);
      d[i]     = Math.min(255, Math.round(tr * shade));
      d[i + 1] = Math.min(255, Math.round(tg * shade));
      d[i + 2] = Math.min(255, Math.round(tb * shade));
    }
  }
}

// Mengubah genteng -> pink pastel, tembok dalam -> cream, dan tiang putih -> pink sangat soft
function makePinkWallTexture(tex) {
  const img = tex.image;
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);

  const imgData = ctx.getImageData(0, 0, c.width, c.height);
  const d = imgData.data;

  recolorCell(d, c.width, c.height, 2, 2, 247, 134, 154, 137); 
  recolorCell(d, c.width, c.height, 6, 1, 249, 220, 228, 185); 
  recolorCell(d, c.width, c.height, 3, 0, 255, 250, 242, 235); 
  recolorCell(d, c.width, c.height, 2, 0, 255, 250, 242, 175);

  ctx.putImageData(imgData, 0, 0);

  const newTex = new THREE.CanvasTexture(c);
  newTex.flipY = tex.flipY;
  newTex.colorSpace = THREE.SRGBColorSpace;
  return newTex;
}

// Mengubah warna biru pada tekstur pintu menjadi pink tua, jendela & gagang tetap asli
function makePinkDoorTexture(tex) {
  const img = tex.image;
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);

  const imgData = ctx.getImageData(0, 0, c.width, c.height);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    // Hanya ubah biru tua/sedang pintu (r < 125), biarkan kaca jendela biru muda tetap biru
    if (b > r + 25 && b > g && r < 125) {
      const shade = (r + g + b) / (3 * 165);
      d[i] = Math.min(255, Math.round(247 * shade));
      d[i + 1] = Math.min(255, Math.round(134 * shade));
      d[i + 2] = Math.min(255, Math.round(154 * shade));
    }
  }
  ctx.putImageData(imgData, 0, 0);

  const newTex = new THREE.CanvasTexture(c);
  newTex.flipY = tex.flipY;
  newTex.colorSpace = THREE.SRGBColorSpace;
  return newTex;
}

// Pulau melayang lengkap Blossom (bisa dipanggil langsung dari map)
export function createBlossomIsland(gltfLoader = new GLTFLoader(), onHouseLoaded = null) {
const floatingGroup = new THREE.Group();
let updateBlossom = null;

function loadHomeModel(file, x = 0, z = 0, rotY = 0, pinkWall = false, scale = 1, getSurfaceY = null) {
  gltfLoader.load('../../template/Home_Pack/Assets/gltf/' + file, (gltf) => {
    const model = gltf.scene;
    model.rotation.y = rotY;
    model.scale.setScalar(scale);
    let pinkTex = null;
    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (pinkWall && child.material.map) {
          if (child.name === 'house_door') {
            child.material = child.material.clone();
            child.material.map = makePinkDoorTexture(child.material.map);
            child.material.needsUpdate = true;
          } else {
            if (!pinkTex) pinkTex = makePinkWallTexture(child.material.map);
            child.material.map = pinkTex;
            child.material.needsUpdate = true;
          }
        }
      }
    });
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const ySurface = getSurfaceY ? getSurfaceY(x, z, size.x * 0.4, size.z * 0.4) : 0;
    model.position.set(x, ySurface - box.min.y - 0.04, z);
    floatingGroup.add(model);
    if (file === 'house.gltf') onHouseLoaded?.(model);
  });
}

// Alas pulau melayang disamakan dengan home lain (little_floating_island.glb)
gltfLoader.load('../../template/blsm/home/little_floating_island.glb', (gltf) => {
  const islandModel = gltf.scene;
  const builtInToRemove = new Set([
    'Cube.001_1', 'Cube.002_2', 'Cube.003_3', 'Cube.004_4',
    'Object_7', 'Object_8', 'Object_10', 'Object_12', 'Object_14',
    'Cube.008_8', 'Cube.007_7', 'Object_21', 'Object_23', 'Object_24',
    'Cube.006_6', 'Object_16', 'Cube.005_5', 'Object_18', 'Object_19',
  ]);
  const toRemove = [];
  islandModel.traverse((child) => {
    if (builtInToRemove.has(child.name)) toRemove.push(child);
  });
  toRemove.forEach((node) => node.removeFromParent());

  const rawBox = new THREE.Box3().setFromObject(islandModel);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  islandModel.scale.setScalar(14.5 / Math.max(rawSize.x, rawSize.z));
  islandModel.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(islandModel);
  islandModel.position.sub(scaledBox.getCenter(new THREE.Vector3()));
  islandModel.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  floatingGroup.add(islandModel);
  const savedFloatY = floatingGroup.position.y;
  floatingGroup.position.y = 0;
  floatingGroup.updateMatrixWorld(true);

  const grassObj = islandModel.getObjectByName('Object_5') || islandModel;
  const grassBox = new THREE.Box3().setFromObject(grassObj);
  const grassMinY = floatingGroup.worldToLocal(new THREE.Vector3(0, grassBox.min.y, 0)).y;
  const grassMaxY = floatingGroup.worldToLocal(new THREE.Vector3(0, grassBox.max.y, 0)).y;

  const groundRay = new THREE.Raycaster();
  const downVec = new THREE.Vector3(0, -1, 0);
  const sampleY = (px, pz) => {
    floatingGroup.updateMatrixWorld(true);
    const origin = floatingGroup.localToWorld(new THREE.Vector3(px, grassMaxY + 2, pz));
    groundRay.set(origin, downVec);
    const hits = groundRay.intersectObject(grassObj, true);
    return hits.length > 0 ? floatingGroup.worldToLocal(hits[0].point.clone()).y : grassMinY;
  };
  const getGroundY = (px, pz, halfW = 0, halfD = 0) => {
    const samples = [sampleY(px, pz)];
    if (halfW > 0 || halfD > 0) {
      samples.push(
        sampleY(px - halfW, pz - halfD),
        sampleY(px + halfW, pz - halfD),
        sampleY(px - halfW, pz + halfD),
        sampleY(px + halfW, pz + halfD)
      );
    }
    return Math.min(...samples);
  };
  const getMaxGroundY = (px, pz, halfW = 0, halfD = 0) => {
    const samples = [sampleY(px, pz)];
    if (halfW > 0 || halfD > 0) {
      samples.push(
        sampleY(px - halfW, pz - halfD),
        sampleY(px + halfW, pz - halfD),
        sampleY(px - halfW, pz + halfD),
        sampleY(px + halfW, pz + halfD)
      );
    }
    return Math.max(...samples);
  };

  loadHomeModel('house.gltf', -0.7, -1.8, 0, true, 0.72, getGroundY);

  // Memuat kolam bunga (flower_pool.glb) & beberapa bunga pilihan dari flowers_pack_3.glb di pinggir kolam
  gltfLoader.load('../../template/blsm/home/flower_pool.glb', (gPool) => {
    const pool = gPool.scene;
    pool.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const poolRotY = -0.65;
    const pRawBox = new THREE.Box3().setFromObject(pool);
    const pRawSize = pRawBox.getSize(new THREE.Vector3());
    pool.scale.setScalar(3.6 / Math.max(pRawSize.x, pRawSize.z));
    pool.rotation.y = poolRotY;
    pool.updateMatrixWorld(true);

    const pBox = new THREE.Box3().setFromObject(pool);
    const pCenter = pBox.getCenter(new THREE.Vector3());
    const pSize = pBox.getSize(new THREE.Vector3());
    const px = 3.75;
    const pz = 0.45;
    pool.position.set(px - pCenter.x, 0, pz - pCenter.z);
    pool.updateMatrixWorld(true);

    const waterObj = pool.getObjectByName('Water') || pool;
    const waterMinY = new THREE.Box3().setFromObject(waterObj).min.y;
    const maxGround = getMaxGroundY(px, pz, pSize.x * 0.38, pSize.z * 0.38);
    pool.position.y = maxGround + 0.03 - waterMinY;
    floatingGroup.add(pool);

    // Ambil 4 bunga dari flowers_pack_3.glb lalu sebar acak di sekitar kolam
    gltfLoader.load('../../template/blsm/home/flowers_pack_3.glb', (gPack) => {
      gPack.scene.updateMatrixWorld(true);
      const bungaDipilih = new Map();
      const targetNama = new Set([
        'Plane020_lowPoly_flor23_0',
        'Plane017_lowPoly_flor23001_0',
        'Plane009_lowPoly_flor18002_0',
        'Plane005_lowPoly_flor13_0',
      ]);

      gPack.scene.traverse((child) => {
        if (!child.isMesh) return;
        const cleanName = child.name.replace(/\./g, '');
        if (targetNama.has(cleanName)) {
          bungaDipilih.set(cleanName, child);
        }
      });

      const titikSekitarKolam = [
        { nama: 'Plane020_lowPoly_flor23_0', dx: -2.05, dz: -0.35, tinggi: 0.76, rotY: 0.4 },
        { nama: 'Plane009_lowPoly_flor18002_0', dx: -0.75, dz: -1.95, tinggi: 0.56, rotY: 2.1 },
        { nama: 'Plane005_lowPoly_flor13_0', dx: 1.25, dz: -1.45, tinggi: 0.60, rotY: -0.8 },
        { nama: 'Plane017_lowPoly_flor23001_0', dx: 1.15, dz: 1.85, tinggi: 0.70, rotY: -1.4 },
      ];

      for (const item of titikSekitarKolam) {
        const src = bungaDipilih.get(item.nama);
        if (!src) continue;

        const geo = src.geometry.clone();
        geo.applyMatrix4(src.matrixWorld);
        const mat = src.material.clone();
        mat.side = THREE.DoubleSide;

        const flower = new THREE.Mesh(geo, mat);
        flower.castShadow = true;
        flower.receiveShadow = true;

        const rawFBox = new THREE.Box3().setFromObject(flower);
        const rawFSize = rawFBox.getSize(new THREE.Vector3());
        flower.scale.setScalar(item.tinggi / (rawFSize.y || 1));
        flower.rotation.y = item.rotY;
        flower.updateMatrixWorld(true);

        const fBox = new THREE.Box3().setFromObject(flower);
        const fCenter = fBox.getCenter(new THREE.Vector3());
        const fx = px + item.dx;
        const fz = pz + item.dz;
        const fy = sampleY(fx, fz);
        flower.position.set(fx - fCenter.x, fy - fBox.min.y - 0.01, fz - fCenter.z);
        floatingGroup.add(flower);
      }
    });
  });

  // Lampu taman (lamp.glb) di depan kanan area berumput (sesuai tanda lingkaran)
  gltfLoader.load('../../template/blsm/home/lamp.glb', (gLamp) => {
    const lamp = gLamp.scene;
    lamp.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;
      const parentName = child.parent?.name || '';
      const isGlass = parentName.startsWith('pPlane');
      if (child.material) {
        child.material = child.material.clone();
        child.material.transparent = isGlass;
        child.material.depthWrite = !isGlass;
        child.material.needsUpdate = true;
      }
    });

    const lRawBox = new THREE.Box3().setFromObject(lamp);
    const lRawSize = lRawBox.getSize(new THREE.Vector3());
    lamp.scale.setScalar(2.15 / (lRawSize.y || 1));
    lamp.rotation.y = -0.35;
    lamp.updateMatrixWorld(true);

    const lBox = new THREE.Box3().setFromObject(lamp);
    const lCenter = lBox.getCenter(new THREE.Vector3());
    const lSize = lBox.getSize(new THREE.Vector3());
    const lx = 3.25;
    const lz = 4.25;
    const ly = getGroundY(lx, lz, 0.12, 0.12);
    lamp.position.set(lx - lCenter.x, ly - lBox.min.y - 0.02, lz - lCenter.z);
    floatingGroup.add(lamp);

    const lampLight = new THREE.PointLight(0xffe6a3, 0.7, 3.6);
    lampLight.position.set(lx, ly + lSize.y * 0.78, lz);
    floatingGroup.add(lampLight);
  });

  // 3 kursi monster (pink, biru, hijau) di depan rumah sebelah kiri
  const makeMonsterChairTexture = (tex, tr, tg, tb) => {
    const img = tex.image;
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);

    const imgData = ctx.getImageData(0, 0, c.width, c.height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC > 0 ? (maxC - minC) / maxC : 0;
      // biarkan bagian hitam/putih pekat (mis. detail mata) tetap asli
      if (sat < 0.12 && (maxC < 55 || minC > 235)) continue;
      const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const shade = 0.55 + 0.55 * luma;
      d[i] = Math.min(255, Math.round(tr * shade));
      d[i + 1] = Math.min(255, Math.round(tg * shade));
      d[i + 2] = Math.min(255, Math.round(tb * shade));
    }
    ctx.putImageData(imgData, 0, 0);

    const newTex = new THREE.CanvasTexture(c);
    newTex.flipY = tex.flipY;
    newTex.colorSpace = THREE.SRGBColorSpace;
    return newTex;
  };

  gltfLoader.load('../../template/blsm/home/chair_monster.glb', (gChair) => {
    const kursiList = [
      { rgb: [255, 130, 175], x: -2.40, z: 1.10, rotY: 0.65 },  // pink Blossom
      { rgb: [98, 174, 235], x: -3.20, z: 1.65, rotY: 0.85 },   // biru Bubbles
      { rgb: [118, 199, 106], x: -3.55, z: 2.55, rotY: 1.05 }, // hijau Buttercup
    ];

    for (const cfg of kursiList) {
      const chair = gChair.scene.clone();
      chair.traverse((child) => {
        if (!child.isMesh) return;
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material?.name === 'chair' && child.material.map) {
          child.material = child.material.clone();
          child.material.map = makeMonsterChairTexture(child.material.map, ...cfg.rgb);
          child.material.metalness = 0.05;
          child.material.roughness = 0.72;
          child.material.needsUpdate = true;
        }
      });

      const cRawBox = new THREE.Box3().setFromObject(chair);
      const cRawSize = cRawBox.getSize(new THREE.Vector3());
      chair.scale.setScalar(0.95 / Math.max(cRawSize.x, cRawSize.y, cRawSize.z));
      chair.rotation.y = cfg.rotY;
      chair.updateMatrixWorld(true);

      const cBox = new THREE.Box3().setFromObject(chair);
      const cCenter = cBox.getCenter(new THREE.Vector3());
      const cy = getMaxGroundY(cfg.x, cfg.z, 0.22, 0.22);
      chair.position.set(cfg.x - cCenter.x, cy - cBox.min.y - 0.02, cfg.z - cCenter.z);
      floatingGroup.add(chair);
    }
  });

  // Jalur batu pijakan (stepping_stones.glb) lurus di depan teras pintu rumah
  gltfLoader.load('../../template/blsm/home/stepping_stones.glb', (gStones) => {
    gStones.scene.updateMatrixWorld(true);
    const rawBox = new THREE.Box3().setFromObject(gStones.scene);
    const rawCenter = rawBox.getCenter(new THREE.Vector3());
    const rawSize = rawBox.getSize(new THREE.Vector3());

    const clusters = [];
    gStones.scene.traverse((child) => {
      if (!child.isMesh) return;
      const geo = child.geometry.clone();
      geo.applyMatrix4(child.matrixWorld);
      geo.translate(-rawCenter.x, -rawCenter.y, -rawCenter.z);
      geo.computeBoundingBox();

      const gSize = new THREE.Vector3();
      const gCenter = new THREE.Vector3();
      geo.boundingBox.getSize(gSize);
      geo.boundingBox.getCenter(gCenter);
      if (gSize.x < 1e-3 && gSize.z < 1e-3) return;

      const mesh = new THREE.Mesh(geo, child.material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      let target = clusters.find((c) => Math.abs(c.cx - gCenter.x) < rawSize.x * 0.1);
      if (!target) {
        target = { cx: gCenter.x, meshes: [] };
        clusters.push(target);
      }
      target.meshes.push(mesh);
    });

    const sXZ = 3.45 / (rawSize.x || 1);
    const sY = sXZ * 2.0;
    for (const cluster of clusters) {
      const stoneGroup = new THREE.Group();
      cluster.meshes.forEach((m) => stoneGroup.add(m));
      stoneGroup.scale.set(sXZ, sY, sXZ);
      stoneGroup.rotation.y = Math.PI / 2 - 0.03;
      stoneGroup.position.set(-0.74, 0, 3.15);
      stoneGroup.updateMatrixWorld(true);

      const sBox = new THREE.Box3().setFromObject(stoneGroup);
      const sCenter = sBox.getCenter(new THREE.Vector3());
      const sy = getMaxGroundY(sCenter.x, sCenter.z, 0.22, 0.22);
      stoneGroup.position.y += sy - sBox.min.y - 0.01;
      floatingGroup.add(stoneGroup);
    }
  });

  // Karakter Blossom di halaman depan kanan (tanda lingkaran abu-abu) dengan animasi loncat terus
  const blossom = createBlossom();
  const blossomScale = 0.44;

  const [initArmL, initArmR] = blossom.userData.arms || [];
  if (initArmL && initArmR) {
    initArmL.rotation.set(-0.08, 0, -0.88);
    initArmR.rotation.set(-0.08, 0, 0.88);
  }

  blossom.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  blossom.scale.setScalar(blossomScale);
  blossom.rotation.y = 0.25;
  blossom.updateMatrixWorld(true);

  const bBox = new THREE.Box3().setFromObject(blossom);
  const bx = 1.75;
  const bz = 3.55;
  const by = getGroundY(bx, bz, 0.14, 0.14);
  const blossomBaseY = by - bBox.min.y + 0.008;
  const blossomBaseRotY = blossom.rotation.y;
  blossom.position.set(bx, blossomBaseY, bz);
  floatingGroup.add(blossom);

  updateBlossom = (elapsed) => {
    const hop = Math.pow(Math.abs(Math.sin(elapsed * 3.8)), 0.80);

    blossom.position.y = blossomBaseY + hop * 0.46;
    blossom.scale.set(
      blossomScale,
      blossomScale * (0.97 + hop * 0.05),
      blossomScale
    );
    blossom.rotation.y = blossomBaseRotY + Math.sin(elapsed * 1.5) * 0.10;

    const [armL, armR] = blossom.userData.arms || [];
    if (armL && armR) {
      armL.rotation.set(-0.08, 0, -0.88 - hop * 0.22);
      armR.rotation.set(-0.08, 0, 0.88 + hop * 0.22);
    }

    const [legL, legR] = blossom.userData.legs || [];
    if (legL && legR) {
      legL.rotation.set(-0.78 - hop * 0.35, 0, -0.10);
      legR.rotation.set(0.12 + hop * 0.18, 0, 0);
    }

    const head = blossom.userData.head;
    if (head) {
      head.rotation.z = Math.sin(elapsed * 3.8) * 0.05;
      head.rotation.x = -hop * 0.08;
      head.rotation.y = Math.sin(elapsed * 1.5) * 0.08;
    }

    // Kedip mata seperti Buttercup (tanpa kelopak miring / nyureng)
    const blinkCycle = elapsed % 4.0;
    const isBlink = (blinkCycle > 3.55 && blinkCycle < 3.66) || (blinkCycle > 3.76 && blinkCycle < 3.87);
    blossom.userData.setBlink?.(isBlink);
  };

  floatingGroup.position.y = savedFloatY;
});

floatingGroup.userData.update = (elapsed) => updateBlossom?.(elapsed);
return floatingGroup;
}

if (!document.body.dataset.mapPage) {
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdbe9f4);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(16, 11, 18);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 2.2, 0);
controls.update();

scene.add(new THREE.AmbientLight(0xffffff, 0.78));
scene.add(new THREE.HemisphereLight(0xfff5fa, 0x7ab87f, 0.5));

const sun = new THREE.DirectionalLight(0xfff5e4, 1.65);
sun.position.set(10, 15, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -8.5;
sun.shadow.camera.right = 8.5;
sun.shadow.camera.top = 8.5;
sun.shadow.camera.bottom = -8.5;
scene.add(sun);

let houseModel = null;
const floatingGroup = createBlossomIsland(new GLTFLoader(), (m) => { houseModel = m; });
scene.add(floatingGroup);

const flyingTransition = createFlyingTransition();
const clickRaycaster = new THREE.Raycaster();
const clickPointer = new THREE.Vector2();
let downX = 0;
let downY = 0;

function isPointerOnHouse(e) {
  if (!houseModel) return false;
  const rect = renderer.domElement.getBoundingClientRect();
  clickPointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  clickPointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  clickRaycaster.setFromCamera(clickPointer, camera);
  return clickRaycaster.intersectObject(houseModel, true).length > 0;
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  downX = e.clientX;
  downY = e.clientY;
});

renderer.domElement.addEventListener('pointermove', (e) => {
  renderer.domElement.style.cursor = isPointerOnHouse(e) ? 'pointer' : '';
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (e.button !== 0) return;
  if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
  if (isPointerOnHouse(e)) {
    flyingTransition.play('../../room/kamar_blsm/index.html');
  }
});

// Menyesuaikan ukuran layar saat window di-resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

// Loop render
function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();
  floatingGroup.position.y = Math.sin(elapsed * 1.5) * 0.22;
  floatingGroup.userData.update?.(elapsed);
  controls.update();
  renderer.render(scene, camera);
}
animate();
}
