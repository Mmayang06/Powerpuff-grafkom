import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/geometries/RoundedBoxGeometry.js';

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
scene.background = new THREE.Color(0xdcf2e4);

// Kamera
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(8.8, 5.8, 11.2);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1.1, 0);
controls.update();

// Pencahayaan
scene.add(new THREE.AmbientLight(0xffffff, 0.72));
scene.add(new THREE.HemisphereLight(0xeefcf2, 0x6ea872, 0.55));

const sun = new THREE.DirectionalLight(0xfff5e4, 1.65);
sun.position.set(10, 15, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

// Grup utama pulau & rumah
const floatingGroup = new THREE.Group();
scene.add(floatingGroup);

function prepShadows(obj) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

// Rumah Buttercup
function createButtercupHouse() {
  const house = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf3efe4, roughness: 0.78 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xfaf8f2, roughness: 0.55 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x4b5e40, roughness: 0.72 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x6b8259, roughness: 0.62 });
  const deepGreenMat = new THREE.MeshStandardMaterial({ color: 0x435438, roughness: 0.68 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x969186, roughness: 0.88 });
  const darkStoneMat = new THREE.MeshStandardMaterial({ color: 0x7c776c, roughness: 0.9 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x6b4d38, roughness: 0.55 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xe4bf6a, metalness: 0.65, roughness: 0.3 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x826348, roughness: 0.75 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xfff3b2,
    emissive: 0xffdf78,
    emissiveIntensity: 0.65,
    roughness: 0.25,
  });
  const smokeMat = new THREE.MeshStandardMaterial({
    color: 0xf7fbf5,
    transparent: true,
    opacity: 0.85,
    roughness: 0.9,
  });

  function addBox(parent, w, h, d, x, y, z, mat, rx = 0, ry = 0, rz = 0) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    parent.add(mesh);
    return mesh;
  }

  function createGableWall(width, height, depth) {
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, 0);
    shape.lineTo(width / 2, 0);
    shape.lineTo(0, height);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    geo.translate(0, 0, -depth / 2);
    return new THREE.Mesh(geo, wallMat);
  }

  function createWindow({
    width = 0.48,
    height = 0.66,
    hasShutters = true,
    hasFlowerBox = true,
    isRound = false,
  } = {}) {
    const win = new THREE.Group();

    if (isRound) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(width / 2, 0.032, 10, 24), trimMat);
      const glass = new THREE.Mesh(new THREE.CircleGeometry(width / 2 - 0.01, 24), glassMat);
      glass.position.z = -0.005;
      addBox(win, width - 0.03, 0.022, 0.025, 0, 0, 0.008, trimMat);
      addBox(win, 0.022, width - 0.03, 0.025, 0, 0, 0.008, trimMat);
      win.add(ring, glass);
      return win;
    }

    addBox(win, width + 0.08, height + 0.08, 0.055, 0, 0, 0, trimMat);
    addBox(win, width - 0.04, height - 0.04, 0.065, 0, 0, 0.004, glassMat);
    addBox(win, 0.025, height - 0.02, 0.075, 0, 0, 0.008, trimMat);
    addBox(win, width - 0.02, 0.025, 0.075, 0, height * 0.12, 0.008, trimMat);
    addBox(win, width - 0.02, 0.025, 0.075, 0, -height * 0.16, 0.008, trimMat);
    addBox(win, width + 0.14, 0.055, 0.11, 0, -height / 2 - 0.04, 0.03, trimMat);

    if (hasShutters) {
      const sw = 0.16;
      [-1, 1].forEach((side) => {
        const sx = side * (width / 2 + 0.04 + sw / 2 + 0.015);
        addBox(win, sw, height + 0.04, 0.04, sx, 0, 0.01, greenMat);
        addBox(win, sw - 0.04, 0.02, 0.05, sx, height * 0.22, 0.012, deepGreenMat);
        addBox(win, sw - 0.04, 0.02, 0.05, sx, -height * 0.22, 0.012, deepGreenMat);
      });
    }

    if (hasFlowerBox) {
      const boxY = -height / 2 - 0.12;
      addBox(win, width + 0.1, 0.12, 0.15, 0, boxY, 0.07, woodMat);
      for (let i = -2; i <= 2; i++) {
        const bush = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), deepGreenMat);
        bush.position.set(i * 0.095, boxY + 0.075, 0.075);
        win.add(bush);
        if (i % 2 === 0) {
          const flower = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), trimMat);
          flower.position.set(i * 0.095, boxY + 0.125, 0.09);
          win.add(flower);
        }
      }
    }

    return win;
  }

  function createLantern() {
    const lantern = new THREE.Group();
    addBox(lantern, 0.045, 0.08, 0.05, 0, 0.06, 0.02, doorMat);
    addBox(lantern, 0.03, 0.03, 0.08, 0, 0.08, 0.05, doorMat);
    const topCap = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.05, 4), doorMat);
    topCap.rotation.y = Math.PI / 4;
    topCap.position.set(0, 0.065, 0.085);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), glassMat);
    bulb.position.set(0, 0.015, 0.085);
    addBox(lantern, 0.07, 0.015, 0.07, 0, -0.03, 0.085, doorMat);
    lantern.add(topCap, bulb);
    return lantern;
  }

  // Fondasi & teras
  const plinthH = 0.28;
  const mainPlinth = new THREE.Mesh(new RoundedBoxGeometry(2.64, plinthH, 2.24, 2, 0.04), stoneMat);
  mainPlinth.position.set(-0.05, plinthH / 2, 0);
  house.add(mainPlinth);

  const sidePlinth = new THREE.Mesh(new RoundedBoxGeometry(1.26, plinthH, 1.66, 2, 0.04), stoneMat);
  sidePlinth.position.set(1.34, plinthH / 2, 0.12);
  house.add(sidePlinth);

  const porch = new THREE.Mesh(new RoundedBoxGeometry(1.12, plinthH, 0.56, 2, 0.03), darkStoneMat);
  porch.position.set(-0.35, plinthH / 2, 1.32);
  const step1 = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.14, 0.28, 2, 0.02), stoneMat);
  step1.position.set(-0.35, 0.07, 1.68);
  house.add(porch, step1);

  // Dinding utama & sayap samping
  const mainWallH = 1.66;
  const mainWall = new THREE.Mesh(new RoundedBoxGeometry(2.48, mainWallH, 2.08, 3, 0.06), wallMat);
  mainWall.position.set(-0.05, plinthH + mainWallH / 2, 0);
  house.add(mainWall);

  const sideWallH = 1.52;
  const sideWall = new THREE.Mesh(new RoundedBoxGeometry(1.16, sideWallH, 1.50, 3, 0.06), wallMat);
  sideWall.position.set(1.34, plinthH + sideWallH / 2, 0.12);
  house.add(sideWall);

  // Lis & pilaster sudut
  addBox(house, 2.54, 0.06, 2.14, -0.05, plinthH + 0.03, 0, trimMat);
  addBox(house, 1.22, 0.06, 1.56, 1.34, plinthH + 0.03, 0.12, trimMat);
  [[-1.25, -1.0], [-1.25, 1.0], [1.15, -1.0]].forEach(([cx, cz]) => {
    addBox(house, 0.11, mainWallH, 0.11, cx, plinthH + mainWallH / 2, cz, trimMat);
  });
  [[1.88, -0.59], [1.88, 0.83], [0.80, 0.83]].forEach(([cx, cz]) => {
    addBox(house, 0.10, sideWallH, 0.10, cx, plinthH + sideWallH / 2, cz, trimMat);
  });

  // Atap pelana utama
  const mainEaveY = plinthH + mainWallH - 0.04;
  const mainRise = 1.12;
  const mainHalfZ = 1.20;
  const mainLenX = 2.78;
  const mainSlopeLen = Math.hypot(mainRise, mainHalfZ) + 0.12;
  const mainAngle = Math.atan2(mainRise, mainHalfZ);

  const mainGableFill = createGableWall(2.06, mainRise - 0.04, 2.44);
  mainGableFill.rotation.y = Math.PI / 2;
  mainGableFill.position.set(-0.05, mainEaveY, 0);
  house.add(mainGableFill);

  [-1, 1].forEach((side) => {
    addBox(
      house,
      mainLenX,
      0.12,
      mainSlopeLen,
      -0.05,
      mainEaveY + mainRise / 2 + 0.02,
      side * (mainHalfZ / 2),
      roofMat,
      side * mainAngle,
      0,
      0
    );
    addBox(house, mainLenX + 0.03, 0.07, 0.06, -0.05, mainEaveY - 0.02, side * mainHalfZ, trimMat);
  });
  addBox(house, mainLenX + 0.06, 0.11, 0.14, -0.05, mainEaveY + mainRise + 0.05, 0, greenMat);

  // Atap sayap kanan
  const sideEaveY = plinthH + sideWallH - 0.04;
  const sideRise = 0.96;
  const sideHalfX = 0.72;
  const sideLenZ = 1.78;
  const sideSlopeLen = Math.hypot(sideRise, sideHalfX) + 0.12;
  const sideAngle = Math.atan2(sideRise, sideHalfX);

  const sideGableFill = createGableWall(1.14, sideRise - 0.04, 1.48);
  sideGableFill.position.set(1.34, sideEaveY, 0.12);
  house.add(sideGableFill);

  [-1, 1].forEach((side) => {
    addBox(
      house,
      sideSlopeLen,
      0.11,
      sideLenZ,
      1.34 + side * (sideHalfX / 2),
      sideEaveY + sideRise / 2 + 0.02,
      0.12,
      roofMat,
      0,
      0,
      -side * sideAngle
    );
    addBox(
      house,
      sideSlopeLen,
      0.07,
      0.05,
      1.34 + side * (sideHalfX / 2),
      sideEaveY + sideRise / 2 + 0.01,
      0.12 + sideLenZ / 2 + 0.01,
      trimMat,
      0,
      0,
      -side * sideAngle
    );
  });
  addBox(house, 0.13, 0.10, sideLenZ + 0.05, 1.34, sideEaveY + sideRise + 0.04, 0.12, greenMat);

  const roundAtticWin = createWindow({ width: 0.38, isRound: true });
  roundAtticWin.position.set(1.34, sideEaveY + 0.36, 0.87);
  house.add(roundAtticWin);

  // Dormer atap depan
  const dormer = new THREE.Group();
  dormer.position.set(-0.38, 2.25, 0.62);
  addBox(dormer, 0.62, 0.56, 0.62, 0, 0, 0, wallMat);
  const dGable = createGableWall(0.62, 0.34, 0.62);
  dGable.position.set(0, 0.28, 0);
  dormer.add(dGable);
  [-1, 1].forEach((side) => {
    addBox(dormer, 0.48, 0.08, 0.76, side * 0.21, 0.44, 0.03, roofMat, 0, 0, -side * 0.72);
  });
  addBox(dormer, 0.10, 0.07, 0.78, 0, 0.61, 0.03, greenMat);
  const dormerWin = createWindow({ width: 0.34, height: 0.36, hasShutters: false, hasFlowerBox: false });
  dormerWin.position.set(0, 0.02, 0.31);
  dormer.add(dormerWin);
  house.add(dormer);

  // Pintu masuk & kanopi
  const doorGroup = new THREE.Group();
  doorGroup.position.set(-0.35, plinthH, 1.04);

  addBox(doorGroup, 0.68, 0.96, 0.08, 0, 0.48, 0, trimMat);
  const archFrame = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 0.08, 24, 1, false, 0, Math.PI),
    trimMat
  );
  archFrame.rotation.z = Math.PI / 2;
  archFrame.rotation.y = Math.PI / 2;
  archFrame.position.set(0, 0.96, 0);
  doorGroup.add(archFrame);

  addBox(doorGroup, 0.54, 0.90, 0.095, 0, 0.45, 0.005, doorMat);
  const archDoor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.27, 0.27, 0.095, 24, 1, false, 0, Math.PI),
    doorMat
  );
  archDoor.rotation.z = Math.PI / 2;
  archDoor.rotation.y = Math.PI / 2;
  archDoor.position.set(0, 0.90, 0.005);
  doorGroup.add(archDoor);

  const doorGlass = new THREE.Mesh(new THREE.CircleGeometry(0.11, 18), glassMat);
  doorGlass.position.set(0, 0.88, 0.056);
  const doorRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 18), brassMat);
  doorRing.position.set(0, 0.88, 0.056);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), brassMat);
  knob.position.set(0.18, 0.48, 0.07);
  doorGroup.add(doorGlass, doorRing, knob);

  addBox(doorGroup, 1.06, 0.08, 0.56, 0, 1.32, 0.28, roofMat);
  addBox(doorGroup, 1.10, 0.05, 0.60, 0, 1.28, 0.28, trimMat);
  addBox(doorGroup, 1.08, 0.04, 0.06, 0, 1.37, 0.54, greenMat);

  [-0.44, 0.44].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.16, 12), trimMat);
    post.position.set(px, 0.70, 0.49);
    addBox(doorGroup, 0.11, 0.14, 0.11, px, 0.07, 0.49, stoneMat);
    doorGroup.add(post);
  });

  const crestBg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 20), trimMat);
  crestBg.rotation.x = Math.PI / 2;
  crestBg.position.set(0, 1.42, 0.56);
  const crestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.05, 20), greenMat);
  crestCore.rotation.x = Math.PI / 2;
  crestCore.position.set(0, 1.42, 0.56);
  doorGroup.add(crestBg, crestCore);

  [-0.50, 0.50].forEach((lx) => {
    const l = createLantern();
    l.position.set(lx, 0.88, 0.02);
    doorGroup.add(l);
  });
  house.add(doorGroup);

  // Jendela semua sisi
  const frontWin = createWindow({ width: 0.52, height: 0.72, hasShutters: true, hasFlowerBox: true });
  frontWin.position.set(1.34, plinthH + 0.76, 0.87);
  house.add(frontWin);

  const leftWin = createWindow({ width: 0.56, height: 0.72, hasShutters: true, hasFlowerBox: true });
  leftWin.rotation.y = -Math.PI / 2;
  leftWin.position.set(-1.29, plinthH + 0.84, 0.08);
  house.add(leftWin);

  const rightWin = createWindow({ width: 0.50, height: 0.68, hasShutters: true, hasFlowerBox: true });
  rightWin.rotation.y = Math.PI / 2;
  rightWin.position.set(1.92, plinthH + 0.76, 0.12);
  house.add(rightWin);

  const backWinL = createWindow({ width: 0.48, height: 0.66, hasShutters: true, hasFlowerBox: true });
  backWinL.rotation.y = Math.PI;
  backWinL.position.set(-0.62, plinthH + 0.84, -1.04);

  const backWinR = createWindow({ width: 0.48, height: 0.66, hasShutters: true, hasFlowerBox: false });
  backWinR.rotation.y = Math.PI;
  backWinR.position.set(0.42, plinthH + 0.84, -1.04);
  house.add(backWinL, backWinR);

  // Dek belakang
  const backDeck = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.22, 0.60, 2, 0.02), woodMat);
  backDeck.position.set(1.42, 0.11, -0.92);
  house.add(backDeck);
  addBox(house, 0.92, 0.04, 0.04, 1.42, 0.56, -1.18, roofMat);
  addBox(house, 0.04, 0.04, 0.56, 1.86, 0.56, -0.92, roofMat);
  for (let i = 0; i <= 4; i++) {
    addBox(house, 0.03, 0.34, 0.03, 0.98 + i * 0.22, 0.39, -1.18, roofMat);
  }
  for (let i = 0; i <= 2; i++) {
    addBox(house, 0.03, 0.34, 0.03, 1.86, 0.39, -1.18 + i * 0.26, roofMat);
  }

  // Cerobong asap
  const chimney = new THREE.Group();
  chimney.position.set(-0.92, 2.0, -0.45);
  addBox(chimney, 0.36, 1.38, 0.36, 0, 0.69, 0, stoneMat);
  addBox(chimney, 0.44, 0.10, 0.44, 0, 1.38, 0, darkStoneMat);
  addBox(chimney, 0.30, 0.10, 0.30, 0, 1.46, 0, greenMat);

  const smokePuffs = [
    { baseY: 1.70, r: 0.11, ox: 0.02, oz: 0.01, phase: 0.0 },
    { baseY: 1.94, r: 0.14, ox: -0.04, oz: 0.03, phase: 1.4 },
    { baseY: 2.22, r: 0.10, ox: 0.03, oz: -0.02, phase: 2.8 },
  ].map((p) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(p.r, 12, 10), smokeMat);
    puff.position.set(p.ox, p.baseY, p.oz);
    puff.userData = p;
    chimney.add(puff);
    return puff;
  });
  house.add(chimney);

  prepShadows(house);

  house.userData.update = (elapsed) => {
    smokePuffs.forEach((puff) => {
      const { baseY, ox, oz, phase } = puff.userData;
      const t = elapsed * 1.4 + phase;
      puff.position.y = baseY + Math.sin(t) * 0.08;
      puff.position.x = ox + Math.cos(t * 0.7) * 0.03;
      puff.position.z = oz + Math.sin(t * 0.5) * 0.03;
      puff.scale.setScalar(1 + Math.sin(t) * 0.12);
    });
  };

  return house;
}

// Dekorasi halaman
function createButtercupYard(gltfLoader, getGroundY, parentGroup) {
  const yard = new THREE.Group();
  parentGroup.add(yard);

  function placeModel(model, { x, yOffset = -0.015, z, rotY = 0, scale = 1, alignToSlope = false }) {
    model.scale.setScalar(scale);
    if (alignToSlope) {
      const yL = getGroundY(x - 0.35, z);
      const yR = getGroundY(x + 0.35, z);
      const yB = getGroundY(x, z - 0.35);
      const yF = getGroundY(x, z + 0.35);
      const normal = new THREE.Vector3(-(yR - yL) / 0.7, 1, -(yF - yB) / 0.7).normalize();
      const qAlign = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
      const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
      model.quaternion.copy(qAlign).multiply(qYaw);
    } else {
      model.rotation.y = rotY;
    }
    prepShadows(model);
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const groundY = alignToSlope ? getGroundY(x, z) : getGroundY(x, z, size.x * 0.4, size.z * 0.4);
    model.position.set(x - center.x, groundY + yOffset - box.min.y, z - center.z);
    yard.add(model);
  }

  function loadMany(path, placements, onEach) {
    gltfLoader.load(path, (gltf) => {
      placements.forEach((cfg) => {
        const inst = gltf.scene.clone(true);
        if (onEach) onEach(inst, cfg);
        placeModel(inst, cfg);
      });
    });
  }

  // Jalan setapak batu
  loadMany('./assets/cobble_stones.gltf', [
    { x: -0.44, z: 1.66, rotY: 0.15, scale: 0.56, yOffset: -0.025 },
    { x: -0.34, z: 2.08, rotY: -0.25, scale: 0.52, yOffset: -0.025 },
    { x: -0.22, z: 2.48, rotY: 0.35, scale: 0.48, yOffset: -0.025 },
  ]);

  loadMany('./assets/cobblestones.gltf', [
    { x: -1.18, z: 1.52, rotY: 0.4, scale: 0.34, yOffset: -0.025 },
  ]);

  // Lampu taman klasik
  loadMany('./assets/street_lantern.gltf', [
    { x: -0.96, z: 1.88, rotY: 0.4, scale: 0.27 },
    { x: 0.24, z: 2.16, rotY: -0.5, scale: 0.27 },
  ], (_inst, cfg) => {
    const lampLight = new THREE.PointLight(0xffe188, 0.45, 2.4);
    lampLight.position.set(cfg.x, getGroundY(cfg.x, cfg.z) + 1.05, cfg.z);
    yard.add(lampLight);
  });

  // Bangku taman & kotak surat
  loadMany('./assets/bench_A.gltf', [
    { x: -1.84, z: 1.44, rotY: Math.PI / 4.5, scale: 0.36, yOffset: -0.04, alignToSlope: true },
  ]);

  loadMany('./assets/mailbox.gltf', [
    { x: 0.18, z: 2.52, rotY: -0.3, scale: 0.28 },
  ]);

  // Pagar semak kiri
  loadMany('./assets/hedge_straight.gltf', [
    { x: -2.26, z: -0.38, rotY: Math.PI / 2, scale: 0.33 },
  ]);

  // Semak & tanaman hias
  loadMany('./assets/bush.gltf', [
    { x: -2.06, z: 0.42, rotY: 0.4, scale: 0.40 },
    { x: 0.62, z: 1.18, rotY: -0.3, scale: 0.38 },
    { x: -1.78, z: -0.92, rotY: 1.1, scale: 0.42 },
    { x: 1.56, z: -1.16, rotY: 0.8, scale: 0.36 },
  ]);

  loadMany('./assets/foliage_A.gltf', [
    { x: -0.96, z: 1.24, rotY: 0.2, scale: 0.42 },
    { x: 0.28, z: 1.22, rotY: -0.4, scale: 0.40 },
  ]);

  // Bunga-bunga
  loadMany('./assets/flower_A.gltf', [
    { x: -0.78, z: 1.62, rotY: 0.2, scale: 0.72 },
    { x: -0.02, z: 1.88, rotY: 1.0, scale: 0.70 },
    { x: -1.96, z: 0.84, rotY: 0.5, scale: 0.72 },
    { x: 0.56, z: 1.58, rotY: 0.8, scale: 0.68 },
  ]);

  loadMany('./assets/flower_B.gltf', [
    { x: -0.68, z: 2.26, rotY: 0.4, scale: 0.75 },
    { x: -2.18, z: 0.54, rotY: 1.2, scale: 0.75 },
    { x: 1.48, z: 0.68, rotY: 0.3, scale: 0.72 },
  ]);

  // Ring basket outdoor
  gltfLoader.load('./assets/bola basket net.glb', (gltf) => {
    gltf.scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.name === 'net' || child.material?.name === 'Material.004') {
          child.material.side = THREE.DoubleSide;
        }
      }
    });

    const ringMesh = gltf.scene.getObjectByName('ring');
    if (ringMesh) {
      const stand = new THREE.Group();
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x4b5e40, metalness: 0.3, roughness: 0.5 });
      const boardMat = new THREE.MeshStandardMaterial({ color: 0xfaf8f2, roughness: 0.45 });
      const accentMat = new THREE.MeshStandardMaterial({ color: 0x6b8259, roughness: 0.55 });
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x8c877c, roughness: 0.85 });

      const pad = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.08, 0.28, 2, 0.02), baseMat);
      pad.position.set(0, 0.04, 0);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.045, 1.55, 12), poleMat);
      pole.position.set(0, 0.82, 0);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.16), poleMat);
      arm.position.set(0, 1.48, 0.08);

      const board = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.52, 0.04, 2, 0.015), boardMat);
      board.position.set(0, 1.54, 0.16);
      const borderTop = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.035, 0.045), accentMat);
      borderTop.position.set(0, 1.79, 0.16);
      const shooterBox = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.20, 0.046), accentMat);
      shooterBox.position.set(0, 1.46, 0.162);
      const shooterInner = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.048), boardMat);
      shooterInner.position.set(0, 1.46, 0.163);

      stand.add(pad, pole, arm, board, borderTop, shooterBox, shooterInner);

      const ringHolder = new THREE.Group();
      ringHolder.add(ringMesh);
      ringHolder.scale.setScalar(0.35);
      ringHolder.updateMatrixWorld(true);
      const rBox = new THREE.Box3().setFromObject(ringHolder);
      const rCenter = rBox.getCenter(new THREE.Vector3());
      ringHolder.position.set(0 - rCenter.x, 1.38 - rBox.max.y, 0.19 - rBox.min.z);
      stand.add(ringHolder);

      prepShadows(stand);
      stand.rotation.y = -Math.PI / 2;
      stand.updateMatrixWorld(true);
      const sBox = new THREE.Box3().setFromObject(stand);
      const sCenter = sBox.getCenter(new THREE.Vector3());
      const standGroundY = getGroundY(2.26, -0.45, 0.14, 0.14);
      stand.position.set(2.26 - sCenter.x, standGroundY - 0.015 - sBox.min.y, -0.45 - sCenter.z);
      yard.add(stand);
    }
  });

  // Sudut piknik & BBQ
  const picnic = new THREE.Group();
  const armyMat = new THREE.MeshStandardMaterial({ color: 0x6b8259, roughness: 0.72 });
  const armyDarkMat = new THREE.MeshStandardMaterial({ color: 0x4b5e40, roughness: 0.68 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfaf8f2, roughness: 0.65 });
  const blanketCheckMat = new THREE.MeshStandardMaterial({ color: 0xc99372, roughness: 0.78 });
  const buttercupBeanMat = new THREE.MeshStandardMaterial({ color: 0x76c76a, roughness: 0.75 });
  const bubblesBeanMat = new THREE.MeshStandardMaterial({ color: 0x62aeeb, roughness: 0.75 });
  const blossomBeanMat = new THREE.MeshStandardMaterial({ color: 0xff6b8b, roughness: 0.75 });
  const wickerMat = new THREE.MeshStandardMaterial({ color: 0xb08456, roughness: 0.82 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x6b4d38, roughness: 0.7 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xe4bf6a, metalness: 0.6, roughness: 0.35 });
  const snackMat = new THREE.MeshStandardMaterial({ color: 0xe8b468, roughness: 0.7 });

  // Tikar piknik cream & terakota hangat
  const blanketW = 1.06;
  const blanketD = 0.80;
  const blanketBase = new THREE.Mesh(
    new RoundedBoxGeometry(blanketW, 0.028, blanketD, 2, 0.01),
    creamMat
  );
  blanketBase.position.y = 0.014;
  picnic.add(blanketBase);

  const cols = 4;
  const rows = 3;
  const cellW = (blanketW - 0.08) / cols;
  const cellD = (blanketD - 0.08) / rows;
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      if ((c + r) % 2 === 0) {
        const patch = new THREE.Mesh(
          new THREE.BoxGeometry(cellW, 0.008, cellD),
          blanketCheckMat
        );
        patch.position.set(
          -(blanketW - 0.08) / 2 + cellW * (c + 0.5),
          0.029,
          -(blanketD - 0.08) / 2 + cellD * (r + 0.5)
        );
        picnic.add(patch);
      }
    }
  }

  // 3 bantal duduk piknik (hijau, biru, pink)
  function createPicnicCushion(mat) {
    const cushion = new THREE.Group();
    const pad = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.062, 0.24, 3, 0.026), mat);
    pad.position.y = 0.031;
    const piping = new THREE.Mesh(new RoundedBoxGeometry(0.248, 0.016, 0.248, 2, 0.008), creamMat);
    piping.position.y = 0.031;
    const button = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 12), creamMat);
    button.position.y = 0.061;
    cushion.add(pad, piping, button);
    return cushion;
  }

  [
    { mat: buttercupBeanMat, x: -0.34, z: -0.15, ry: 0.35 },
    { mat: bubblesBeanMat, x: -0.26, z: 0.20, ry: -0.25 },
    { mat: blossomBeanMat, x: 0.20, z: 0.22, ry: -0.95 },
  ].forEach((b) => {
    const cushion = createPicnicCushion(b.mat);
    cushion.position.set(b.x, 0.026, b.z);
    cushion.rotation.y = b.ry;
    picnic.add(cushion);
  });

  // Keranjang piknik
  const basket = new THREE.Group();
  basket.position.set(0.28, 0.028, -0.16);
  basket.rotation.y = -0.4;
  const basketBody = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.14, 0.17, 2, 0.02), wickerMat);
  basketBody.position.y = 0.07;
  const basketLid = new THREE.Mesh(new RoundedBoxGeometry(0.255, 0.025, 0.185, 2, 0.01), darkWoodMat);
  basketLid.position.y = 0.145;
  const basketCloth = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.032, 0.12, 2, 0.01), blanketCheckMat);
  basketCloth.position.y = 0.15;
  const basketHandle = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.013, 8, 16, Math.PI), darkWoodMat);
  basketHandle.position.y = 0.15;
  basket.add(basketBody, basketLid, basketCloth, basketHandle);
  picnic.add(basket);

  // 3 piring, gelas, & camilan
  [
    { x: -0.04, z: -0.08, cupMat: buttercupBeanMat },
    { x: -0.02, z: 0.12, cupMat: bubblesBeanMat },
    { x: 0.18, z: 0.02, cupMat: blossomBeanMat },
  ].forEach(({ x, z, cupMat }) => {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.048, 0.012, 16), creamMat);
    plate.position.set(x, 0.035, z);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), snackMat);
    bun.scale.set(1.2, 0.75, 1.0);
    bun.position.set(x, 0.048, z);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.016, 0.045, 12), cupMat);
    cup.position.set(x + 0.055, 0.052, z - 0.03);
    picnic.add(plate, bun, cup);
  });

  placeModel(picnic, { x: 0.04, z: -1.94, rotY: 0.14, yOffset: -0.018, alignToSlope: true });

  // Pemanggang BBQ mini
  const grill = new THREE.Group();
  const grillStoneMat = new THREE.MeshStandardMaterial({ color: 0x969186, roughness: 0.88 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x5c635e, metalness: 0.55, roughness: 0.4 });
  const steamMat = new THREE.MeshStandardMaterial({
    color: 0xf7fbf5,
    transparent: true,
    opacity: 0.75,
    roughness: 0.9,
  });

  const grillPad = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 0.04, 16), grillStoneMat);
  grillPad.position.y = 0.02;
  grill.add(grillPad);

  for (let i = 0; i < 3; i++) {
    const ang = (i * Math.PI * 2) / 3 + 0.3;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.32, 8), metalMat);
    leg.position.set(Math.cos(ang) * 0.09, 0.18, Math.sin(ang) * 0.09);
    leg.rotation.z = Math.cos(ang) * 0.2;
    leg.rotation.x = -Math.sin(ang) * 0.2;
    grill.add(leg);
  }

  const lowerBowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 18, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    armyDarkMat
  );
  lowerBowl.position.y = 0.42;

  const grillRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 8, 20), metalMat);
  grillRing.rotation.x = Math.PI / 2;
  grillRing.position.y = 0.42;

  const upperLid = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    armyMat
  );
  upperLid.position.y = 0.425;

  const lidHandle = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.022, 0.024, 2, 0.008), brassMat);
  lidHandle.position.y = 0.595;

  const grillSteam = [
    { baseY: 0.65, r: 0.042, ox: 0.02, phase: 0.0 },
    { baseY: 0.76, r: 0.052, ox: -0.02, phase: 1.5 },
  ].map((s) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(s.r, 10, 8), steamMat);
    puff.position.set(s.ox, s.baseY, 0);
    puff.userData = s;
    grill.add(puff);
    return puff;
  });

  grill.add(lowerBowl, grillRing, upperLid, lidHandle);
  placeModel(grill, { x: 0.88, z: -1.78, rotY: -0.35, yOffset: -0.015 });

  yard.userData.update = (elapsed) => {
    grillSteam.forEach((puff) => {
      const { baseY, ox, phase } = puff.userData;
      const t = elapsed * 1.6 + phase;
      puff.position.y = baseY + Math.sin(t) * 0.04;
      puff.position.x = ox + Math.cos(t * 0.8) * 0.015;
      puff.scale.setScalar(1 + Math.sin(t) * 0.15);
    });
  };

  return yard;
}

// Pulau melayang
const house = createButtercupHouse();
floatingGroup.add(house);

const gltfLoader = new GLTFLoader();
let yard = null;

gltfLoader.load('./little_floating_island.glb', (gltf) => {
  const islandModel = gltf.scene;

  const builtInHouseNames = new Set([
    'Cube.001_1', 'Cube.002_2', 'Cube.003_3', 'Cube.004_4',
    'Object_7', 'Object_8', 'Object_10', 'Object_12', 'Object_14',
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
  const scale = 7.0 / Math.max(size.x, size.z);
  islandModel.scale.setScalar(scale);

  islandModel.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(islandModel);
  const center = scaledBox.getCenter(new THREE.Vector3());
  islandModel.position.sub(center);

  islandModel.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      if (child.material?.name === 'Material.003') {
        child.material.color.setHex(0x689e54);
      }
    }
  });

  floatingGroup.add(islandModel);
  islandModel.updateMatrixWorld(true);

  const grassObj = islandModel.getObjectByName('Object_5') || islandModel;
  const grassBox = new THREE.Box3().setFromObject(grassObj);
  const grassCenter = grassBox.getCenter(new THREE.Vector3());

  const groundRay = new THREE.Raycaster();
  const downVec = new THREE.Vector3(0, -1, 0);
  const sampleY = (px, pz) => {
    groundRay.set(new THREE.Vector3(px, grassBox.max.y + 2, pz), downVec);
    const hits = groundRay.intersectObject(grassObj, true);
    return hits.length > 0 ? hits[0].point.y : grassBox.max.y;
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

  const rawHouseBox = new THREE.Box3().setFromObject(house);
  const rawHouseSize = rawHouseBox.getSize(new THREE.Vector3());
  const houseScale = 3.05 / Math.max(rawHouseSize.x, rawHouseSize.z);
  house.scale.setScalar(houseScale);

  house.updateMatrixWorld(true);
  const houseBox = new THREE.Box3().setFromObject(house);
  const houseCenter = houseBox.getCenter(new THREE.Vector3());
  const houseSize = houseBox.getSize(new THREE.Vector3());
  const targetX = grassCenter.x - 0.14;
  const targetZ = grassCenter.z - 0.16;
  const houseGroundY = getGroundY(targetX, targetZ, houseSize.x * 0.42, houseSize.z * 0.42);

  house.position.set(
    targetX - houseCenter.x,
    houseGroundY - houseBox.min.y - 0.03,
    targetZ - houseCenter.z
  );

  yard = createButtercupYard(gltfLoader, getGroundY, floatingGroup);
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();

  floatingGroup.position.y = Math.sin(elapsed * 1.5) * 0.25;
  house.userData.update?.(elapsed);
  yard?.userData.update?.(elapsed);

  controls.update();
  renderer.render(scene, camera);
}

animate();
