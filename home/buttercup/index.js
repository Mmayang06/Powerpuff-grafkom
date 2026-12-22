import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createButtercup } from '../../characters/buttercup.js';
import { createFlyingTransition } from '../home_blsm/transition.js';

function prepShadows(obj) {
  obj.traverse((child) => {
    if (child.isMesh) {
      const isBackOutline = child.material?.side === THREE.BackSide;
      child.castShadow = !isBackOutline;
      child.receiveShadow = !isBackOutline;
    }
  });
}

// Rumah Buttercup
export function createButtercupHouse() {
  const house = new THREE.Group();

  function createSidingTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#FFFDF8';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      ctx.fillStyle = 'rgba(210, 202, 188, 0.36)';
      ctx.fillRect(0, y, 256, 3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.fillRect(0, y + 3, 256, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2.5);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createShingleTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#6DB884';
    ctx.fillRect(0, 0, 256, 256);
    const rows = 8;
    const cols = 6;
    const rowH = 256 / rows;
    const colW = 256 / cols;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const offset = (r % 2) * (colW / 2);
      for (let col = -1; col <= cols; col++) {
        const x = col * colW + offset;
        ctx.fillStyle = (r + col) % 2 === 0 ? 'rgba(255, 255, 255, 0.08)' : 'rgba(60, 125, 80, 0.09)';
        ctx.fillRect(x, y, colW - 2, rowH - 2);
        ctx.strokeStyle = 'rgba(54, 114, 72, 0.25)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, colW, rowH);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2.2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, map: createSidingTexture(), roughness: 0.78 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.55 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, map: createShingleTexture(), roughness: 0.72 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x8ADBA0, roughness: 0.60 });
  const deepGreenMat = new THREE.MeshStandardMaterial({ color: 0x4E9465, roughness: 0.65 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xE5E0D5, roughness: 0.85 });
  const darkStoneMat = new THREE.MeshStandardMaterial({ color: 0xCFC9BC, roughness: 0.88 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0xC49168, roughness: 0.58 });
  const lanternMat = new THREE.MeshStandardMaterial({ color: 0x454B4E, metalness: 0.35, roughness: 0.45 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xFFD94A, metalness: 0.45, roughness: 0.30 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xC99E7A, roughness: 0.72 });
  const potMat = new THREE.MeshStandardMaterial({ color: 0xD28A6C, roughness: 0.76 });
  const flowerMats = [
    new THREE.MeshStandardMaterial({ color: 0xF7C6D4, roughness: 0.72 }),
    new THREE.MeshStandardMaterial({ color: 0xFFF39C, roughness: 0.72 }),
    new THREE.MeshStandardMaterial({ color: 0xC4EBF1, roughness: 0.72 }),
  ];
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xCFEFFF,
    emissive: 0x9AD9FF,
    emissiveIntensity: 0.22,
    roughness: 0.18,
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
          const flower = new THREE.Mesh(
            new THREE.SphereGeometry(0.032, 8, 6),
            flowerMats[Math.abs(i / 2) % flowerMats.length]
          );
          flower.position.set(i * 0.095, boxY + 0.128, 0.09);
          win.add(flower);
        }
      }
    }

    return win;
  }

  function createLantern() {
    const lantern = new THREE.Group();
    addBox(lantern, 0.045, 0.08, 0.05, 0, 0.06, 0.02, lanternMat);
    addBox(lantern, 0.03, 0.03, 0.08, 0, 0.08, 0.05, lanternMat);
    const topCap = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.05, 4), lanternMat);
    topCap.rotation.y = Math.PI / 4;
    topCap.position.set(0, 0.065, 0.085);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), glassMat);
    bulb.position.set(0, 0.015, 0.085);
    addBox(lantern, 0.07, 0.015, 0.07, 0, -0.03, 0.085, lanternMat);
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

  const porch = new THREE.Mesh(new RoundedBoxGeometry(1.36, plinthH, 0.62, 2, 0.03), darkStoneMat);
  porch.position.set(-0.35, plinthH / 2, 1.33);
  const step1 = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.14, 0.26, 2, 0.02), stoneMat);
  step1.position.set(-0.35, 0.07, 1.70);
  house.add(porch, step1);

  // Keset pintu depan
  const matMesh = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.025, 0.26, 2, 0.01), greenMat);
  matMesh.position.set(-0.35, plinthH + 0.012, 1.27);
  house.add(matMesh);

  // Pagar teras mungil + pot bunga di kiri-kanan tangga
  [-1, 1].forEach((side) => {
    const railX = -0.35 + side * 0.62;
    addBox(house, 0.045, 0.04, 0.56, railX, plinthH + 0.34, 1.32, trimMat);
    addBox(house, 0.04, 0.03, 0.56, railX, plinthH + 0.08, 1.32, trimMat);
    for (let z = 1.12; z <= 1.54; z += 0.14) {
      addBox(house, 0.028, 0.26, 0.028, railX, plinthH + 0.21, z, trimMat);
    }

    const potX = -0.35 + side * 0.58;
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.062, 0.14, 14), potMat);
    pot.position.set(potX, plinthH + 0.07, 1.50);
    const shrub = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 10), deepGreenMat);
    shrub.position.set(potX, plinthH + 0.19, 1.50);
    const f1 = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), flowerMats[side === -1 ? 0 : 1]);
    f1.position.set(potX - 0.03, plinthH + 0.27, 1.53);
    const f2 = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), flowerMats[2]);
    f2.position.set(potX + 0.04, plinthH + 0.25, 1.51);
    house.add(pot, shrub, f1, f2);
  });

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
  const mainRise = 0.82;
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
    [-1, 1].forEach((gx) => {
      addBox(
        house,
        0.055,
        0.075,
        mainSlopeLen,
        -0.05 + gx * (mainLenX / 2 - 0.015),
        mainEaveY + mainRise / 2 + 0.01,
        side * (mainHalfZ / 2),
        trimMat,
        side * mainAngle,
        0,
        0
      );
    });
  });
  addBox(house, mainLenX + 0.06, 0.11, 0.14, -0.05, mainEaveY + mainRise + 0.05, 0, greenMat);

  // Atap sayap kanan
  const sideEaveY = plinthH + sideWallH - 0.04;
  const sideRise = 0.68;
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

  const roundAtticWin = createWindow({ width: 0.34, isRound: true });
  roundAtticWin.position.set(1.34, sideEaveY + 0.28, 0.87);
  house.add(roundAtticWin);

  // Dormer atap depan
  const dormer = new THREE.Group();
  dormer.position.set(-0.38, 2.06, 0.62);
  addBox(dormer, 0.62, 0.56, 0.62, 0, 0, 0, wallMat);
  const dGable = createGableWall(0.62, 0.22, 0.62);
  dGable.position.set(0, 0.28, 0);
  dormer.add(dGable);
  [-1, 1].forEach((side) => {
    addBox(dormer, 0.52, 0.08, 0.76, side * 0.16, 0.41, 0.03, roofMat, 0, 0, -side * 0.62);
    addBox(dormer, 0.52, 0.06, 0.05, side * 0.16, 0.40, 0.40, trimMat, 0, 0, -side * 0.62);
  });
  addBox(dormer, 0.10, 0.07, 0.78, 0, 0.53, 0.03, greenMat);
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

  addBox(doorGroup, 1.18, 0.08, 0.58, 0, 1.32, 0.29, roofMat);
  addBox(doorGroup, 1.22, 0.05, 0.62, 0, 1.28, 0.29, trimMat);
  addBox(doorGroup, 1.20, 0.04, 0.06, 0, 1.37, 0.56, greenMat);

  [-0.48, 0.48].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.16, 12), trimMat);
    post.position.set(px, 0.70, 0.51);
    addBox(doorGroup, 0.11, 0.14, 0.11, px, 0.07, 0.51, stoneMat);
    doorGroup.add(post);
  });

  const crestBg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 20), trimMat);
  crestBg.rotation.x = Math.PI / 2;
  crestBg.position.set(0, 1.42, 0.58);
  const crestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.05, 20), greenMat);
  crestCore.rotation.x = Math.PI / 2;
  crestCore.position.set(0, 1.42, 0.58);

  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.07 : 0.032;
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  starShape.closePath();
  const crestStar = new THREE.Mesh(
    new THREE.ExtrudeGeometry(starShape, { depth: 0.02, bevelEnabled: false }),
    brassMat
  );
  crestStar.position.set(0, 1.42, 0.60);
  doorGroup.add(crestBg, crestCore, crestStar);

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

  // Teras & kolam belakang
  const poolPatio = new THREE.Group();

  function createPoolTileTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#B8E8F5';
    ctx.fillRect(0, 0, 256, 256);
    const step = 32;
    for (let y = 0; y < 256; y += step) {
      for (let x = 0; x < 256; x += step) {
        if (((x + y) / step) % 2 === 0) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
          ctx.fillRect(x, y, step, step);
        }
      }
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 256; i += step) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createBeachBallTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    const colors = ['#FFFDF8', '#F7C6D4', '#FFFDF8', '#89C7E7', '#FFFDF8', '#7AC793'];
    const segW = 256 / colors.length;
    colors.forEach((col, idx) => {
      ctx.fillStyle = col;
      ctx.fillRect(idx * segW, 0, segW + 1, 128);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const tileMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, map: createPoolTileTexture(), roughness: 0.42 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x5AD8F0,
    roughness: 0.12,
    metalness: 0.08,
    transparent: true,
    opacity: 0.76,
  });
  const glassRailMat = new THREE.MeshStandardMaterial({
    color: 0xDFF5FF,
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const railPostMat = new THREE.MeshStandardMaterial({ color: 0xE8ECEF, metalness: 0.55, roughness: 0.28 });

  // Teras sekeliling kolam
  const patioH = plinthH + 0.08;
  const patioY = plinthH - patioH / 2;

  // Sayap kiri teras
  const leftPatio = new THREE.Mesh(new RoundedBoxGeometry(0.92, patioH, 1.38, 2, 0.025), stoneMat);
  leftPatio.position.set(-0.91, patioY, -1.81);
  poolPatio.add(leftPatio);

  for (let i = 0; i < 6; i++) {
    const paver = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.022, 0.13, 2, 0.008), woodMat);
    paver.position.set(-0.91, plinthH + 0.011, -1.25 - i * 0.21);
    poolPatio.add(paver);
  }

  // Sayap kanan teras
  const rightPatio = new THREE.Mesh(new RoundedBoxGeometry(0.82, patioH, 1.79, 2, 0.025), stoneMat);
  rightPatio.position.set(1.56, patioY, -1.605);
  poolPatio.add(rightPatio);

  const rightDeckWood = new THREE.Mesh(new RoundedBoxGeometry(0.74, 0.024, 1.62, 2, 0.012), woodMat);
  rightDeckWood.position.set(1.56, plinthH + 0.012, -1.60);
  poolPatio.add(rightDeckWood);

  // Pintu belakang
  const backDoor = new THREE.Group();
  backDoor.position.set(1.52, plinthH, -0.63);
  backDoor.rotation.y = Math.PI;
  const bdFrame = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.06, 0.06), trimMat);
  bdFrame.position.set(0, 0.53, 0);
  const bdLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.98, 0.072), doorMat);
  bdLeaf.position.set(0, 0.49, 0.005);
  const bdGlass = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.08), glassMat);
  bdGlass.position.set(0, 0.70, 0.008);
  const bdMullionV = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.36, 0.086), trimMat);
  bdMullionV.position.set(0, 0.70, 0.008);
  const bdMullionH = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.086), trimMat);
  bdMullionH.position.set(0, 0.70, 0.008);
  const bdKnob = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), brassMat);
  bdKnob.position.set(0.14, 0.44, 0.055);
  const bdStep = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.03, 0.14, 2, 0.008), stoneMat);
  bdStep.position.set(0, 0.015, 0.06);
  backDoor.add(bdFrame, bdLeaf, bdGlass, bdMullionV, bdMullionH, bdKnob, bdStep);
  poolPatio.add(backDoor);

  // Bingkai kolam
  const backRim = new THREE.Mesh(new RoundedBoxGeometry(1.60, patioH, 0.16, 2, 0.02), stoneMat);
  backRim.position.set(0.35, patioY, -2.42);
  const frontRim = new THREE.Mesh(new RoundedBoxGeometry(1.60, patioH, 0.22, 2, 0.02), stoneMat);
  frontRim.position.set(0.35, patioY, -1.23);
  poolPatio.add(backRim, frontRim);

  // Kolam renang
  const pW = 1.60;
  const pD = 1.00;
  const pCX = 0.35;
  const pCZ = -1.84;

  const poolFloor = new THREE.Mesh(new THREE.BoxGeometry(pW, 0.02, pD), tileMat);
  poolFloor.position.set(pCX, 0.07, pCZ);
  poolPatio.add(poolFloor);

  // Dinding kolam
  const innerWallH = plinthH - 0.07;
  const innerWallY = 0.07 + innerWallH / 2;
  [
    { w: pW, d: 0.02, x: pCX, z: pCZ - pD / 2 + 0.01 },
    { w: pW, d: 0.02, x: pCX, z: pCZ + pD / 2 - 0.01 },
    { w: 0.02, d: pD, x: pCX - pW / 2 + 0.01, z: pCZ },
    { w: 0.02, d: pD, x: pCX + pW / 2 - 0.01, z: pCZ },
  ].forEach(({ w, d, x, z }) => {
    const iw = new THREE.Mesh(new THREE.BoxGeometry(w, innerWallH, d), tileMat);
    iw.position.set(x, innerWallY, z);
    poolPatio.add(iw);
  });

  // Tepi kolam
  [
    { w: pW + 0.14, d: 0.09, x: pCX, z: pCZ - pD / 2 - 0.03 },
    { w: pW + 0.14, d: 0.09, x: pCX, z: pCZ + pD / 2 + 0.03 },
    { w: 0.09, d: pD + 0.14, x: pCX - pW / 2 - 0.03, z: pCZ },
    { w: 0.09, d: pD + 0.14, x: pCX + pW / 2 + 0.03, z: pCZ },
  ].forEach(({ w, d, x, z }) => {
    const coping = new THREE.Mesh(new RoundedBoxGeometry(w, 0.025, d, 2, 0.008), trimMat);
    coping.position.set(x, plinthH + 0.01, z);
    poolPatio.add(coping);
  });

  // Air kolam
  const poolWater = new THREE.Mesh(new THREE.BoxGeometry(pW - 0.02, 0.02, pD - 0.02), waterMat);
  poolWater.position.set(pCX, plinthH - 0.055, pCZ);
  poolPatio.add(poolWater);

  // Tangga kolam
  const ladder = new THREE.Group();
  ladder.position.set(pCX + pW / 2 + 0.02, plinthH + 0.02, pCZ);
  ladder.rotation.y = -Math.PI / 2;
  [-0.08, 0.08].forEach((lx) => {
    const rail = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.010, 8, 16, Math.PI), railPostMat);
    rail.rotation.y = Math.PI / 2;
    rail.position.set(lx, 0.04, 0);
    const downLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.15, 8), railPostMat);
    downLeg.position.set(lx, -0.03, -0.065);
    const backLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.07, 8), railPostMat);
    backLeg.position.set(lx, 0.01, 0.065);
    ladder.add(rail, downLeg, backLeg);
  });
  const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 8), railPostMat);
  rung.rotation.z = Math.PI / 2;
  rung.position.set(0, -0.04, -0.065);
  ladder.add(rung);
  poolPatio.add(ladder);

  // Pelampung & bola
  [
    { color: 0x7AC793, x: pCX - 0.44, z: pCZ - 0.12 },
    { color: 0xF7C6D4, x: pCX - 0.02, z: pCZ + 0.16 },
    { color: 0x89C7E7, x: pCX + 0.44, z: pCZ - 0.14 },
  ].forEach((cfg) => {
    const fGroup = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.155, 0.056, 14, 24),
      new THREE.MeshStandardMaterial({ color: cfg.color, roughness: 0.35 })
    );
    ring.rotation.x = Math.PI / 2;
    const stripe = new THREE.Mesh(
      new THREE.TorusGeometry(0.155, 0.024, 10, 24),
      trimMat
    );
    stripe.rotation.x = Math.PI / 2;
    stripe.position.y = 0.038;
    fGroup.add(ring, stripe);
    fGroup.position.set(cfg.x, plinthH - 0.045, cfg.z);
    poolPatio.add(fGroup);
  });

  const beachBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.088, 16, 12),
    new THREE.MeshStandardMaterial({ map: createBeachBallTexture(), roughness: 0.32 })
  );
  beachBall.position.set(pCX + 0.46, plinthH - 0.01, pCZ + 0.26);
  beachBall.rotation.set(0.4, 0.3, 0.2);
  poolPatio.add(beachBall);

  // Pagar kaca teras
  function addGlassBalustrade(x1, z1, x2, z2) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const ang = Math.atan2(dx, dz);
    const midX = (x1 + x2) / 2;
    const midZ = (z1 + z2) / 2;
    const railH = 0.34;

    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.018, railH - 0.04, len), glassRailMat);
    glass.position.set(midX, plinthH + railH / 2, midZ);
    glass.rotation.y = ang;
    poolPatio.add(glass);

    const topCap = new THREE.Mesh(new RoundedBoxGeometry(0.032, 0.022, len + 0.02, 2, 0.008), railPostMat);
    topCap.position.set(midX, plinthH + railH, midZ);
    topCap.rotation.y = ang;
    poolPatio.add(topCap);

    const steps = Math.max(2, Math.round(len / 0.85));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, railH, 8), railPostMat);
      post.position.set(x1 + dx * t, plinthH + railH / 2, z1 + dz * t);
      poolPatio.add(post);
    }
  }
  addGlassBalustrade(-1.33, -2.47, 1.93, -2.47);
  addGlassBalustrade(-1.33, -1.14, -1.33, -2.47);
  addGlassBalustrade(1.93, -2.47, 1.93, -0.72);

  // Tanaman hias teras
  [
    { x: -1.16, z: -2.28, r: 0.10, flIdx: 0 },
    { x: 1.72, z: -2.28, r: 0.11, flIdx: 1 },
  ].forEach(({ x, z, r, flIdx }) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r * 0.65, 0.14, 12), potMat);
    pot.position.set(x, plinthH + 0.07, z);
    const bush = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), deepGreenMat);
    bush.position.set(x, plinthH + 0.18, z);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), flowerMats[flIdx]);
    fl.position.set(x + 0.03, plinthH + 0.25, z + 0.03);
    poolPatio.add(pot, bush, fl);
  });

  // Meja & handuk teras
  const patioTable = new THREE.Group();
  patioTable.position.set(1.56, plinthH + 0.024, -2.02);
  const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.025, 16), trimMat);
  tTop.position.y = 0.20;
  const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.20, 10), woodMat);
  tLeg.position.y = 0.10;
  const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.018, 12), woodMat);
  tBase.position.y = 0.009;
  const drink1 = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.06, 10), flowerMats[0]);
  drink1.position.set(-0.05, 0.24, 0.02);
  const drink2 = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.06, 10), flowerMats[2]);
  drink2.position.set(0.06, 0.24, -0.03);
  patioTable.add(tTop, tLeg, tBase, drink1, drink2);
  poolPatio.add(patioTable);

  const towel1 = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.018, 0.34, 2, 0.008), flowerMats[0]);
  towel1.position.set(1.39, plinthH + 0.032, -1.26);
  towel1.rotation.y = 0.08;
  const towel2 = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.018, 0.34, 2, 0.008), flowerMats[2]);
  towel2.position.set(1.69, plinthH + 0.032, -1.26);
  towel2.rotation.y = -0.06;
  poolPatio.add(towel1, towel2);

  prepShadows(poolPatio);
  poolPatio.traverse((c) => {
    if (c.isMesh && c.material === glassRailMat) c.castShadow = false;
  });
  house.userData.attachPoolPatio = () => house.add(poolPatio);

  // Cerobong asap
  const chimney = new THREE.Group();
  chimney.position.set(-0.92, 2.0, -0.45);
  addBox(chimney, 0.36, 1.12, 0.36, 0, 0.56, 0, stoneMat);
  addBox(chimney, 0.44, 0.10, 0.44, 0, 1.12, 0, darkStoneMat);
  addBox(chimney, 0.30, 0.10, 0.30, 0, 1.20, 0, greenMat);

  const smokePuffs = [
    { baseY: 1.44, r: 0.11, ox: 0.02, oz: 0.01, phase: 0.0 },
    { baseY: 1.66, r: 0.14, ox: -0.04, oz: 0.03, phase: 1.4 },
    { baseY: 1.92, r: 0.10, ox: 0.03, oz: -0.02, phase: 2.8 },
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

  function placeModel(model, { x, yOffset = -0.015, z, rotY = 0, scale = 1, alignToSlope = false, groundHalf = null }) {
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
    const hw = groundHalf !== null ? groundHalf : size.x * 0.4;
    const hd = groundHalf !== null ? groundHalf : size.z * 0.4;
    const groundY = alignToSlope ? getGroundY(x, z) : getGroundY(x, z, hw, hd);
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
  loadMany('../../template/btc/home/cobble_stones.gltf', [
    { x: -0.44, z: 1.66, rotY: 0.15, scale: 0.56, yOffset: -0.025 },
    { x: -0.34, z: 2.08, rotY: -0.25, scale: 0.52, yOffset: -0.025 },
    { x: -0.22, z: 2.48, rotY: 0.35, scale: 0.48, yOffset: -0.025 },
  ]);

  loadMany('../../template/btc/home/cobblestones.gltf', [
    { x: -1.18, z: 1.52, rotY: 0.4, scale: 0.34, yOffset: -0.025 },
  ]);

  // Lampu taman klasik
  loadMany('../../template/btc/home/street_lantern.gltf', [
    { x: -0.96, z: 1.88, rotY: 0.4, scale: 0.27 },
    { x: 0.24, z: 2.16, rotY: -0.5, scale: 0.27 },
  ], (_inst, cfg) => {
    const lampLight = new THREE.PointLight(0xffe188, 0.45, 2.4);
    lampLight.position.set(cfg.x, getGroundY(cfg.x, cfg.z) + 1.05, cfg.z);
    yard.add(lampLight);
  });

  // Bangku taman & kotak surat
  function recolorBenchWood(srcTex) {
    const img = srcTex?.image;
    if (!img) return srcTex;
    const c = document.createElement('canvas');
    c.width = img.width || img.naturalWidth;
    c.height = img.height || img.naturalHeight;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const imgData = ctx.getImageData(0, 0, c.width, c.height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      if (b > r + 20 && b > g) {
        const shade = (r + g + b) / (3 * 165);
        d[i] = Math.min(255, Math.round(212 * shade));
        d[i + 1] = Math.min(255, Math.round(163 * shade));
        d[i + 2] = Math.min(255, Math.round(115 * shade));
      }
    }
    ctx.putImageData(imgData, 0, 0);
    const out = new THREE.CanvasTexture(c);
    out.flipY = srcTex.flipY;
    out.colorSpace = THREE.SRGBColorSpace;
    out.needsUpdate = true;
    return out;
  }

  loadMany('../../template/btc/home/bench_A.gltf', [
    { x: -1.84, z: 1.44, rotY: Math.PI / 4.5, scale: 0.36, yOffset: -0.04, alignToSlope: true },
  ], (inst) => {
    inst.traverse((c) => {
      if (c.isMesh && c.material?.map) {
        c.material = c.material.clone();
        c.material.map = recolorBenchWood(c.material.map);
        c.material.needsUpdate = true;
      }
    });
  });

  loadMany('../../template/btc/home/mailbox.gltf', [
    { x: 0.18, z: 2.52, rotY: -0.3, scale: 0.28 },
  ]);

  // Pagar semak kiri
  loadMany('../../template/btc/home/hedge_straight.gltf', [
    { x: -2.26, z: -0.38, rotY: Math.PI / 2, scale: 0.33 },
  ]);

  // Semak & tanaman hias
  loadMany('../../template/btc/home/bush.gltf', [
    { x: -2.06, z: 0.42, rotY: 0.4, scale: 0.40 },
    { x: 0.62, z: 1.18, rotY: -0.3, scale: 0.38 },
    { x: -1.78, z: -0.92, rotY: 1.1, scale: 0.42 },
    { x: 2.08, z: -2.22, rotY: 0.8, scale: 0.34 },
  ]);

  loadMany('../../template/btc/home/foliage_A.gltf', [
    { x: -0.96, z: 1.24, rotY: 0.2, scale: 0.42 },
    { x: 0.28, z: 1.22, rotY: -0.4, scale: 0.40 },
  ]);

  loadMany('../../template/btc/home/fountain.gltf', [
    { x: 1.18, z: 2.05, rotY: -0.35, scale: 0.28, yOffset: -0.025 },
  ], (inst) => {
    const water = inst.getObjectByName('fountain_water');
    if (water) {
      water.traverse((c) => {
        if (c.isMesh && c.material) {
          c.material = c.material.clone();
          c.material.transparent = true;
          c.material.opacity = 0.88;
          c.material.roughness = 0.18;
        }
      });
    }
  });

  // Bunga-bunga
  loadMany('../../template/btc/home/flower_A.gltf', [
    { x: -0.78, z: 1.62, rotY: 0.2, scale: 0.72 },
    { x: -0.02, z: 1.88, rotY: 1.0, scale: 0.70 },
    { x: -1.96, z: 0.84, rotY: 0.5, scale: 0.72 },
    { x: 0.56, z: 1.58, rotY: 0.8, scale: 0.68 },
  ]);

  loadMany('../../template/btc/home/flower_B.gltf', [
    { x: -0.68, z: 2.26, rotY: 0.4, scale: 0.75 },
    { x: -2.18, z: 0.54, rotY: 1.2, scale: 0.75 },
    { x: 1.48, z: 0.68, rotY: 0.3, scale: 0.72 },
  ]);

  // Ring basket outdoor
  gltfLoader.load('../../template/btc/home/bola basket net.glb', (gltf) => {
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
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x454B4E, metalness: 0.3, roughness: 0.5 });
      const boardMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.45 });
      const accentMat = new THREE.MeshStandardMaterial({ color: 0xE05A47, roughness: 0.55 });
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x8C877C, roughness: 0.85 });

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

  // Buttercup
  const buttercup = createButtercup();
  placeModel(buttercup, { x: 2.22, z: 1.92, rotY: 0.25, scale: 0.29, yOffset: 0.008, groundHalf: 0 });
  const buttercupBaseRotY = buttercup.rotation.y;

  const smooth01 = (t) => {
    const c = THREE.MathUtils.clamp(t, 0, 1);
    return c * c * (3 - 2 * c);
  };

  yard.userData.update = (elapsed) => {
    const head = buttercup.userData.head;

    // Transisi sidakep
    const poseCycle = elapsed % 6.0;
    let pose = 0;
    if (poseCycle >= 1.6 && poseCycle < 2.3) {
      pose = smooth01((poseCycle - 1.6) / 0.7);
    } else if (poseCycle >= 2.3 && poseCycle < 4.7) {
      pose = 1;
    } else if (poseCycle >= 4.7 && poseCycle < 5.4) {
      pose = 1 - smooth01((poseCycle - 4.7) / 0.7);
    }

    buttercup.userData.setPose?.(pose);
    buttercup.rotation.y = buttercupBaseRotY + Math.sin(elapsed * 1.35) * 0.14;

    if (head) {
      head.position.y = Math.sin(elapsed * 2.6) * 0.018;
      head.rotation.y = Math.sin(elapsed * 1.25) * 0.22;
      head.rotation.z = Math.sin(elapsed * 1.9 + 0.5) * 0.09 + pose * 0.04;
      head.rotation.x = Math.sin(elapsed * 2.8) * 0.05 + pose * 0.05;
    }

    // Kedip mata
    const blinkCycle = elapsed % 4.0;
    const isBlink = (blinkCycle > 3.55 && blinkCycle < 3.66) || (blinkCycle > 3.76 && blinkCycle < 3.87);
    buttercup.userData.setBlink?.(isBlink);
  };

  return yard;
}

// Pulau melayang lengkap Buttercup (bisa dipanggil langsung dari map)
export function createButtercupIsland(gltfLoader = new GLTFLoader()) {
  const floatingGroup = new THREE.Group();
  const house = createButtercupHouse();
  floatingGroup.add(house);
  let yard = null;

  gltfLoader.load('../../template/btc/home/little_floating_island.glb', (gltf) => {
    const islandModel = gltf.scene;

    const builtInToRemove = new Set([
      'Cube.001_1', 'Cube.002_2', 'Cube.003_3', 'Cube.004_4',
      'Object_7', 'Object_8', 'Object_10', 'Object_12', 'Object_14',
      'Cube.008_8', 'Cube.007_7', 'Object_21', 'Object_23', 'Object_24',
      'Cube.006_6', 'Object_16', 'Cube.005_5', 'Object_18', 'Object_19',
    ]);
    const toRemove = [];
    islandModel.traverse((child) => {
      if (builtInToRemove.has(child.name)) {
        toRemove.push(child);
      }
    });
    toRemove.forEach((node) => node.removeFromParent());

    const box = new THREE.Box3().setFromObject(islandModel);
    const size = box.getSize(new THREE.Vector3());
    const scale = 8.8 / Math.max(size.x, size.z);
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
          child.material = child.material.clone();
          child.material.color.setHex(0x7BD174);
        }
      }
    });

    floatingGroup.add(islandModel);
    const savedFloatY = floatingGroup.position.y;
    floatingGroup.position.y = 0;
    floatingGroup.updateMatrixWorld(true);

    const grassObj = islandModel.getObjectByName('Object_5') || islandModel;
    const grassBox = new THREE.Box3().setFromObject(grassObj);
    const grassCenter = floatingGroup.worldToLocal(grassBox.getCenter(new THREE.Vector3()));
    const grassLocalMinY = floatingGroup.worldToLocal(new THREE.Vector3(0, grassBox.min.y, 0)).y;
    const grassLocalMaxY = floatingGroup.worldToLocal(new THREE.Vector3(0, grassBox.max.y, 0)).y;

    const groundRay = new THREE.Raycaster();
    const downVec = new THREE.Vector3(0, -1, 0);
    const sampleY = (px, pz) => {
      floatingGroup.updateMatrixWorld(true);
      const rayOrigin = floatingGroup.localToWorld(new THREE.Vector3(px, grassLocalMaxY + 2, pz));
      groundRay.set(rayOrigin, downVec);
      const hits = groundRay.intersectObject(grassObj, true);
      return hits.length > 0
        ? floatingGroup.worldToLocal(hits[0].point.clone()).y
        : grassLocalMinY;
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
    const houseCenter = floatingGroup.worldToLocal(houseBox.getCenter(new THREE.Vector3()));
    const houseMinY = floatingGroup.worldToLocal(new THREE.Vector3(0, houseBox.min.y, 0)).y;
    const houseSize = houseBox.getSize(new THREE.Vector3());
    const targetX = grassCenter.x - 0.14;
    const targetZ = grassCenter.z - 0.16;
    const houseGroundY = getGroundY(targetX, targetZ, houseSize.x * 0.42, houseSize.z * 0.42);

    house.position.set(
      targetX - houseCenter.x,
      houseGroundY - houseMinY - 0.03,
      targetZ - houseCenter.z
    );
    house.userData.attachPoolPatio?.();
    floatingGroup.position.y = savedFloatY;

    yard = createButtercupYard(gltfLoader, getGroundY, floatingGroup);
  });

  floatingGroup.userData.house = house;
  floatingGroup.userData.update = (elapsed) => {
    house.userData.update?.(elapsed);
    yard?.userData.update?.(elapsed);
  };
  return floatingGroup;
}

if (!document.body.dataset.mapPage) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdcf2e4);

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(10.0, 6.4, 12.6);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 1.1, 0);
  controls.update();

  scene.add(new THREE.AmbientLight(0xffffff, 0.72));
  scene.add(new THREE.HemisphereLight(0xeefcf2, 0x6ea872, 0.55));

  const sun = new THREE.DirectionalLight(0xfff5e4, 1.65);
  sun.position.set(10, 15, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -6.2;
  sun.shadow.camera.right = 6.2;
  sun.shadow.camera.top = 6.2;
  sun.shadow.camera.bottom = -6.2;
  scene.add(sun);

  const floatingGroup = createButtercupIsland(new GLTFLoader());
  const house = floatingGroup.userData.house;
  scene.add(floatingGroup);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // preview mini karakter Buttercup di dalam popup profil
  const previewCanvas = document.getElementById('buttercup-preview-canvas');
  let previewRenderer = null;
  let previewScene = null;
  let previewCamera = null;
  let previewButtercup = null;

  if (previewCanvas) {
    previewRenderer = new THREE.WebGLRenderer({ canvas: previewCanvas, antialias: true, alpha: true });
    previewRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    previewRenderer.setSize(221, 168, false);
    previewRenderer.outputColorSpace = THREE.SRGBColorSpace;

    previewScene = new THREE.Scene();
    previewCamera = new THREE.PerspectiveCamera(34, 221 / 168, 0.1, 50);
    previewCamera.position.set(0, 0.15, 5.2);
    previewCamera.lookAt(0, 0, 0);

    previewScene.add(new THREE.AmbientLight(0xffffff, 0.95));
    const pKey = new THREE.DirectionalLight(0xfff7e6, 1.35);
    pKey.position.set(3, 5, 4);
    previewScene.add(pKey);
    const pFill = new THREE.DirectionalLight(0xdff7e6, 0.65);
    pFill.position.set(-3, 2, -2);
    previewScene.add(pFill);

    const rawButtercup = createButtercup();
    const pRawBox = new THREE.Box3().setFromObject(rawButtercup);
    const pRawSize = pRawBox.getSize(new THREE.Vector3());
    rawButtercup.scale.setScalar(2.45 / (pRawSize.y || 1));
    rawButtercup.updateMatrixWorld(true);
    const pBox = new THREE.Box3().setFromObject(rawButtercup);
    const pCenter = pBox.getCenter(new THREE.Vector3());
    rawButtercup.position.sub(pCenter);

    previewButtercup = new THREE.Group();
    previewButtercup.add(rawButtercup);
    previewScene.add(previewButtercup);
  }

  // klik rumah buat buka popup profil & tombol masuk ke kamar
  const modal = document.getElementById('house-modal');
  const closeBtn = document.getElementById('modal-close-btn');
  const cancelBtn = document.getElementById('modal-cancel-btn');
  const roomLink = document.getElementById('modal-room-link');
  const flyingTransition = createFlyingTransition();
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
  roomLink?.addEventListener('click', (e) => {
    e.preventDefault();
    closeHouseModal();
    flyingTransition.play(roomLink.getAttribute('href'), 'buttercup');
  });
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeHouseModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
      closeHouseModal();
    }
  });

  function isHitHouse(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObject(house, true).length > 0;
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

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    floatingGroup.position.y = Math.sin(elapsed * 1.5) * 0.25;
    floatingGroup.userData.update?.(elapsed);

    if (previewRenderer && previewButtercup && modal && !modal.classList.contains('hidden')) {
      previewButtercup.rotation.y = Math.sin(elapsed * 1.2) * 0.35;
      previewRenderer.render(previewScene, previewCamera);
    }

    controls.update();
    renderer.render(scene, camera);
  }

  animate();
}
