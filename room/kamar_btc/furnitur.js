import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// halusin sudut karpet
function buatShapeMembulat(pts, t = 0.2) {
  const n = pts.length;
  const lerpPt = (a, b, f) => new THREE.Vector2(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f);
  const shape = new THREE.Shape();
  const start = lerpPt(pts[0], pts[1], t);
  shape.moveTo(start.x, start.y);
  for (let i = 1; i <= n; i++) {
    const curr = pts[i % n];
    const prev = pts[(i - 1 + n) % n];
    const next = pts[(i + 1) % n];
    const enter = lerpPt(curr, prev, t);
    const exit = lerpPt(curr, next, t);
    shape.lineTo(enter.x, enter.y);
    shape.quadraticCurveTo(curr.x, curr.y, exit.x, exit.y);
  }
  shape.closePath();
  return shape;
}

// bikin bentuk 3D karpet bintang bergelombang
function buatGeometriStarburst(jumlahUjung, rLuar, rDalam, scaleX, scaleY, depth, bevel = 0.008) {
  const totalTitik = jumlahUjung * 2;
  const pts = [];
  for (let i = 0; i < totalTitik; i++) {
    const r = i % 2 === 0 ? rLuar : rDalam;
    const a = Math.PI / 2 + (i * Math.PI) / jumlahUjung;
    pts.push(new THREE.Vector2(Math.cos(a) * r * scaleX, Math.sin(a) * r * scaleY));
  }
  const shape = buatShapeMembulat(pts, 0.28);
  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 16,
  });
}

// bikin bentuk bintang 3D buat hiasan kasur Bubbles
function buatGeometriBintang(radiusLuar, radiusDalam, tebal) {
  const shape = new THREE.Shape();
  const sudutAwal = Math.PI / 2;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? radiusLuar : radiusDalam;
    const a = sudutAwal + (i * Math.PI) / 5;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: tebal,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.07,
    bevelSegments: 4,
  });
  geo.center();
  return geo;
}

// karpet bintang 3 lapis khusus Buttercup
function buatKarpetStarburstButtercup() {
  const karpet = new THREE.Group();
  const matLuar  = new THREE.MeshStandardMaterial({ color: 0xFFF7EC, roughness: 0.92 });
  const matDalam = new THREE.MeshStandardMaterial({ color: 0xC6EECA, roughness: 0.92 });
  const matAksen = new THREE.MeshStandardMaterial({ color: 0xFFF39C, roughness: 0.90 });

  const luar = new THREE.Mesh(buatGeometriStarburst(10, 1.95, 1.42, 1.12, 0.86, 0.034, 0.010), matLuar);
  luar.rotation.x = -Math.PI / 2;
  luar.position.y = 0.010;
  karpet.add(luar);

  const dalam = new THREE.Mesh(buatGeometriStarburst(10, 1.66, 1.18, 1.12, 0.86, 0.018, 0.008), matDalam);
  dalam.rotation.x = -Math.PI / 2;
  dalam.position.y = 0.048;
  karpet.add(dalam);

  const aksen = new THREE.Mesh(buatGeometriStarburst(10, 0.48, 0.31, 1.12, 0.86, 0.003, 0), matAksen);
  aksen.rotation.x = -Math.PI / 2;
  aksen.position.y = 0.073;
  karpet.add(aksen);

  karpet.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return karpet;
}

// kasur bentuk awan + bantal bintang (pilihan varian Bubbles)
function buatKasurAwan() {
  const kasur = new THREE.Group();
  const matDipan       = new THREE.MeshStandardMaterial({ color: 0xFFF7EC, roughness: 0.80 });
  const matKasur       = new THREE.MeshStandardMaterial({ color: 0xF2F9FF, roughness: 0.88 });
  const matSelimut     = new THREE.MeshStandardMaterial({ color: 0x89C7E7, roughness: 0.85 });
  const matBiruMuda    = new THREE.MeshStandardMaterial({ color: 0xC4EBF1, roughness: 0.84 });
  const matKuningSoft  = new THREE.MeshStandardMaterial({ color: 0xFFF39C, roughness: 0.85 });
  const matKuningCerah = new THREE.MeshStandardMaterial({ color: 0xF7DEA0, roughness: 0.72 });
  const matPutih       = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.25 });

  const kakiGeo = new THREE.SphereGeometry(0.32, 20, 16);
  [[-3.15, 0.22, -2.05], [3.15, 0.22, -2.05], [-3.15, 0.22, 2.05], [3.15, 0.22, 2.05]].forEach(([kx, ky, kz]) => {
    const kaki = new THREE.Mesh(kakiGeo, matDipan);
    kaki.scale.set(1.0, 0.72, 1.0);
    kaki.position.set(kx, ky, kz);
    kasur.add(kaki);
  });

  const dipan = new THREE.Mesh(new RoundedBoxGeometry(7.5, 0.65, 5.1, 4, 0.24), matDipan);
  dipan.position.set(0, 0.62, 0);
  kasur.add(dipan);

  const papanHeadboard = new THREE.Mesh(new RoundedBoxGeometry(0.65, 1.85, 5.1, 4, 0.24), matDipan);
  papanHeadboard.position.set(-3.42, 1.40, 0);
  kasur.add(papanHeadboard);

  [
    { r: 1.22, y: 2.72, z:  0.00 },
    { r: 0.96, y: 2.50, z: -1.25 },
    { r: 0.96, y: 2.50, z:  1.25 },
    { r: 0.76, y: 2.12, z: -2.08 },
    { r: 0.76, y: 2.12, z:  2.08 },
  ].forEach((g) => {
    const awan = new THREE.Mesh(new THREE.SphereGeometry(g.r, 28, 22), matDipan);
    awan.scale.set(0.46, 1.0, 1.0);
    awan.position.set(-3.42, g.y, g.z);
    kasur.add(awan);
  });

  const papanFootboard = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.92, 5.1, 4, 0.20), matDipan);
  papanFootboard.position.set(3.52, 0.96, 0);
  kasur.add(papanFootboard);

  [
    { r: 0.48, y: 1.38, z:  0.00 },
    { r: 0.38, y: 1.30, z: -1.35 },
    { r: 0.38, y: 1.30, z:  1.35 },
  ].forEach((f) => {
    const bump = new THREE.Mesh(new THREE.SphereGeometry(f.r, 20, 16), matDipan);
    bump.scale.set(0.55, 0.75, 1.2);
    bump.position.set(3.52, f.y, f.z);
    kasur.add(bump);
  });

  const bintangKecilGeo = buatGeometriBintang(0.46, 0.23, 0.14);
  const bintangAtasKiri = new THREE.Mesh(bintangKecilGeo, matKuningCerah);
  bintangAtasKiri.rotation.y = Math.PI / 2;
  bintangAtasKiri.rotation.x = 0.25;
  bintangAtasKiri.position.set(-3.16, 3.18, -1.62);
  kasur.add(bintangAtasKiri);

  const bintangAtasKanan = new THREE.Mesh(bintangKecilGeo, matKuningCerah);
  bintangAtasKanan.scale.setScalar(0.80);
  bintangAtasKanan.rotation.y = Math.PI / 2;
  bintangAtasKanan.rotation.x = -0.32;
  bintangAtasKanan.position.set(-3.16, 2.94, 1.80);
  kasur.add(bintangAtasKanan);

  const sprei = new THREE.Mesh(new RoundedBoxGeometry(6.55, 0.55, 4.55, 4, 0.20), matKasur);
  sprei.position.set(0.05, 1.12, 0);
  kasur.add(sprei);

  const selimut = new THREE.Mesh(new RoundedBoxGeometry(4.55, 0.64, 4.72, 5, 0.26), matSelimut);
  selimut.position.set(1.05, 1.20, 0);
  kasur.add(selimut);

  const lipatan = new THREE.Mesh(new RoundedBoxGeometry(0.82, 0.68, 4.76, 5, 0.24), matKuningSoft);
  lipatan.position.set(-1.05, 1.22, 0);
  kasur.add(lipatan);

  [
    { x: 0.35, z: -1.25, r: 0.30, mat: matBiruMuda },
    { x: 1.45, z: -0.55, r: 0.24, mat: matKuningSoft },
    { x: 2.25, z:  1.15, r: 0.32, mat: matBiruMuda },
    { x: 0.70, z:  1.40, r: 0.22, mat: matKuningSoft },
    { x: 2.35, z: -1.35, r: 0.20, mat: matBiruMuda },
    { x: 1.55, z:  0.65, r: 0.18, mat: matPutih },
  ].forEach((b) => {
    const bubble = new THREE.Mesh(new THREE.SphereGeometry(b.r, 18, 14), b.mat);
    bubble.scale.set(1.0, 0.22, 1.0);
    bubble.position.set(b.x, 1.52, b.z);
    kasur.add(bubble);
  });

  const bantalGeo = new RoundedBoxGeometry(1.32, 0.38, 1.82, 4, 0.17);
  const bantalKiri = new THREE.Mesh(bantalGeo, matBiruMuda);
  bantalKiri.position.set(-2.38, 1.56, -1.12);
  bantalKiri.rotation.z = -0.22;
  kasur.add(bantalKiri);

  const bantalKanan = new THREE.Mesh(bantalGeo, matKuningSoft);
  bantalKanan.position.set(-2.38, 1.56, 1.12);
  bantalKanan.rotation.z = -0.22;
  kasur.add(bantalKanan);

  const bantalBintang = new THREE.Mesh(buatGeometriBintang(0.74, 0.38, 0.24), matKuningCerah);
  bantalBintang.rotation.y = Math.PI / 2;
  bantalBintang.rotation.z = -0.22;
  bantalBintang.position.set(-1.92, 1.72, 0);
  kasur.add(bantalBintang);

  kasur.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return kasur;
}

// karpet bentuk awan biru pastel (pilihan varian Bubbles)
function buatKarpetAwan() {
  const karpet = new THREE.Group();
  const matLuar  = new THREE.MeshStandardMaterial({ color: 0xFFF7EC, roughness: 0.92 });
  const matDalam = new THREE.MeshStandardMaterial({ color: 0xC4EBF1, roughness: 0.92 });
  const matAksen = new THREE.MeshStandardMaterial({ color: 0xFFF39C, roughness: 0.90 });

  [
    { x:  0.0, z:  0.0, r: 3.1 },
    { x: -2.4, z:  0.2, r: 2.2 },
    { x:  2.4, z:  0.2, r: 2.2 },
    { x: -1.4, z: -1.5, r: 2.0 },
    { x:  1.4, z: -1.5, r: 2.0 },
    { x: -1.3, z:  1.6, r: 1.9 },
    { x:  1.3, z:  1.6, r: 1.9 },
  ].forEach((g) => {
    const luar = new THREE.Mesh(new THREE.CylinderGeometry(g.r, g.r + 0.06, 0.08, 32), matLuar);
    luar.position.set(g.x, 0.04, g.z);
    karpet.add(luar);

    const dalam = new THREE.Mesh(new THREE.CylinderGeometry(g.r * 0.80, g.r * 0.80, 0.04, 32), matDalam);
    dalam.position.set(g.x, 0.085, g.z);
    karpet.add(dalam);
  });

  const bintangKarpet = new THREE.Mesh(buatGeometriBintang(0.75, 0.38, 0.04), matAksen);
  bintangKarpet.rotation.x = Math.PI / 2;
  bintangKarpet.position.set(0, 0.11, 0);
  karpet.add(bintangKarpet);

  karpet.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return karpet;
}

// muat semua furnitur kamar dan daftarin ke katalog kiri
export function loadSemuaFurnitur({ gltfLoader, room, katalog }) {
  const { dasarLantai1, permukaanLantai2 } = room;
  const { registerBoxItem, registerBoxGroup, registerVariant, renderThumbDataURL } = katalog;

  // simpan daftar animasi (punching bag & kereta) biar jalan tiap frame
  const workoutAnimations = [];
  const trainUpdaters = [];
  const cozyThumbRefreshers = [];

  // fungsi bantu buat muat model dari folder furniture_pack & langsung atur warna/posisi
  function loadModel(file, x, y, z, rotY = 0, rotX = 0, warnaBaru = {}, skala = 1, label = '', onLoaded = null) {
    gltfLoader.load('../../template/furniture_pack/models/gltf_format/' + file, (gltf) => {
      const model = gltf.scene;
      model.scale.set(skala, skala, skala);
      model.rotation.set(rotX, rotY, 0);

      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          if (warnaBaru[child.material.name]) {
            child.material = child.material.clone();
            child.material.color.setHex(warnaBaru[child.material.name]);
            child.material.roughness = 0.82;
          }
        }
      });

      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      model.position.set(x - center.x, y - box.min.y, z - center.z);
      if (onLoaded) onLoaded(model);
      else if (label) registerBoxItem(label, model);
    });
  }

  // Kasur 3 varian (Buttercup, Blossom, Bubbles)
  loadModel('single_bed.glb', 1.37, permukaanLantai2, 1.80, -Math.PI / 2, 0, {
    'Material.019': 0x6ab089,
    'Material.007': 0xb8e6b8,
    'Material.003': 0xE4BEAE,
    'Material.004': 0xE4BEAE,
    'Material.005': 0xD4AC96,
  }, 2.0, '', (obj) => registerVariant('kasur', 'Kasur', 'buttercup', 'Buttercup', obj));

  gltfLoader.load('../../template/kids_bedroom.glb', (gltf) => {
    const bed = gltf.scene;
    const warnaKidsBed = {
      M_7____c: 0xffffff,
      M_7_Mat3d66_1155616_29_8705: 0xffffff,
      M_7_Mat3d66_1155616_33_920: 0xffd1dc,
      M_7_Mat3d66_1155616_108_8725: 0xff8da1,
      M_7_Mat3d66_1155616_28_8405: 0xfffaf3,
      M_7_Mat3d66_1155616_31_6027: 0xff82af,
      M_7_Mat3d66_1155616_31_6027_1: 0xffb6c1,
    };

    bed.traverse((child) => {
      if (!child.isMesh || !child.material) return;
      child.castShadow = true;
      child.receiveShadow = true;
      const matName = child.material.name;
      let hexBaru = warnaKidsBed[matName];

      if (child.name.includes('Mesh3')) hexBaru = 0x89c7e7;
      else if (child.name.includes('Mesh4')) hexBaru = 0xfff2a6;
      else if (child.name.includes('Mesh5')) hexBaru = 0xffffff;
      else if (child.name.includes('Mesh8')) hexBaru = 0xffc2d1;
      else if (child.name.includes('Mesh9')) hexBaru = 0xfff099;

      if (hexBaru !== undefined) {
        const isEar = matName === 'M_7____c' && (child.name.includes('Mesh2') || child.name.includes('Mesh7'));
        child.material = new THREE.MeshStandardMaterial({
          color: isEar ? 0xffb6c1 : hexBaru,
          metalness: 0,
          roughness: 0.92,
          side: THREE.DoubleSide,
        });
      } else {
        child.material = child.material.clone();
        child.material.metalness = 0;
        child.material.roughness = 0.92;
        child.material.needsUpdate = true;
      }
    });

    bed.rotation.y = 0;
    bed.updateMatrixWorld(true);
    const rawBox = new THREE.Box3().setFromObject(bed);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const sx = 1.72 / (rawSize.x || 1);
    const sz = 2.45 / (rawSize.z || 1);
    const sy = (sx + sz) * 0.5;
    bed.scale.set(sx, sy, sz);
    bed.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(bed);
    const center = box.getCenter(new THREE.Vector3());
    bed.position.set(1.37 - center.x, permukaanLantai2 - box.min.y, 1.80 - center.z);
    registerVariant('kasur', 'Kasur', 'blossom', 'Blossom', bed);
  });

  const kasurBubbles = buatKasurAwan();
  kasurBubbles.rotation.y = -Math.PI / 2;
  kasurBubbles.updateMatrixWorld(true);
  const rawKasurBbl = new THREE.Box3().setFromObject(kasurBubbles).getSize(new THREE.Vector3());
  const ksx = 1.72 / (rawKasurBbl.x || 1);
  const ksz = 2.45 / (rawKasurBbl.z || 1);
  const ksy = (ksx + ksz) * 0.5;
  kasurBubbles.scale.set(ksz, ksy, ksx);
  kasurBubbles.updateMatrixWorld(true);
  const kasurBblBox = new THREE.Box3().setFromObject(kasurBubbles);
  const kasurBblCenter = kasurBblBox.getCenter(new THREE.Vector3());
  kasurBubbles.position.set(1.37 - kasurBblCenter.x, permukaanLantai2 - kasurBblBox.min.y, 1.80 - kasurBblCenter.z);
  registerVariant('kasur', 'Kasur', 'bubbles', 'Bubbles', kasurBubbles);

  // Meja & lampu
  loadModel('bedside_table.glb', 3.35, permukaanLantai2, 0.62, -Math.PI / 2, 0, {
    'Material.006': 0xE4BEAE,
    'Material.025': 0xD4AC96,
  }, 1.6, 'Meja Samping');
  loadModel('lamp.glb', 3.35, permukaanLantai2 + 0.88, 0.62, 0, 0, {
    'Material.030': 0xE4BEAE,
    'Material.034': 0x6ab089,
  }, 1.6, 'Lampu Meja');

  // Rak dinding & Hirono
  gltfLoader.load('../../template/btc/room/Wall Shelf.glb', (gltf) => {
    const warnaRak = { Top: 0xD2A98E, Supports: 0xE4BEAE };
    const rak = gltf.scene;
    rak.scale.set(0.42, 0.55, 0.72);
    rak.rotation.y = -Math.PI / 2;

    rak.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (warnaRak[child.material.name]) {
          child.material.color.setHex(warnaRak[child.material.name]);
          child.material.roughness = 0.6;
        }
      }
    });

    const box = new THREE.Box3().setFromObject(rak);
    const center = box.getCenter(new THREE.Vector3());
    rak.position.set(6.20 - center.x, 2.45 - box.max.y, 0 - box.min.z);
    registerBoxItem('Rak Dinding', rak);
  });

  [
    ['hirono_cute.glb', 'Hirono Cute', 5.82, 2.45, 0.19, 0.12, 0.45],
    ['hirono_reshape_figure.glb', 'Hirono Reshape', 6.58, 2.45, 0.19, -0.12, 0.45],
  ].forEach(([file, label, x, y, z, rotY, targetTinggi]) => {
    gltfLoader.load('../../template/btc/room/' + file, (gltf) => {
      const figure = gltf.scene;
      figure.rotation.y = rotY;
      figure.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      const rawBox = new THREE.Box3().setFromObject(figure);
      figure.scale.setScalar(targetTinggi / rawBox.getSize(new THREE.Vector3()).y);

      const box = new THREE.Box3().setFromObject(figure);
      const center = box.getCenter(new THREE.Vector3());
      figure.position.set(x - center.x, y - box.min.y, z - center.z);
      registerBoxItem(label, figure);
    });
  });

  // Model CozyInteriors
  const refreshCozyThumbs = () => {
    cozyThumbRefreshers.forEach((fn) => fn());
  };

  const cozyPaletteTex = new THREE.TextureLoader().load('../../template/btc/room/CozyInteriors_Models/Palettes/CI_Theme_Sage.png', refreshCozyThumbs);
  cozyPaletteTex.flipY = false;
  cozyPaletteTex.colorSpace = THREE.SRGBColorSpace;

  const cozyWoodLightTex = new THREE.TextureLoader().load('../../template/btc/room/CozyInteriors_Models/Palettes/CI_Theme_Sage.png', (tex) => {
    const img = tex.image;
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const imgData = ctx.getImageData(0, 0, c.width, c.height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      if (r > b + 12 && r >= g && r < 210 && g < 185) {
        d[i]     = Math.min(255, Math.round(r + (228 - r) * 0.58));
        d[i + 1] = Math.min(255, Math.round(g + (192 - g) * 0.58));
        d[i + 2] = Math.min(255, Math.round(b + (174 - b) * 0.58));
      }
    }
    ctx.putImageData(imgData, 0, 0);
    tex.image = c;
    tex.needsUpdate = true;
    refreshCozyThumbs();
  });
  cozyWoodLightTex.flipY = false;
  cozyWoodLightTex.colorSpace = THREE.SRGBColorSpace;

  function loadCozyModel(subPath, x, y, z, rotY = 0, skala = 1, tintOrTex = 0xffffff, label = '') {
    gltfLoader.load('../../template/btc/room/CozyInteriors_Models/GLB/' + subPath, (gltf) => {
      const model = gltf.scene;
      model.scale.setScalar(skala);
      model.rotation.y = rotY;

      model.traverse((child) => {
        if (!child.isMesh) return;
        child.castShadow = true;
        child.receiveShadow = true;
        child.material = child.material.clone();
        child.material.vertexColors = false;
        if (child.material.name === 'CI_M_Emissive') {
          child.material.color.setHex(0xfff2cc);
          child.material.emissive.setHex(0xffd98a);
          child.material.emissiveIntensity = 0.85;
        } else if (tintOrTex instanceof THREE.Texture) {
          child.material.map = tintOrTex;
          child.material.color.setHex(0xffffff);
        } else if (tintOrTex !== 0xffffff) {
          child.material.map = null;
          child.material.color.setHex(tintOrTex);
        } else {
          child.material.map = cozyPaletteTex;
          child.material.color.setHex(0xffffff);
        }
        child.material.needsUpdate = true;
      });

      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      model.position.set(x - center.x, y - box.min.y, z - center.z);
      if (label) {
        const entry = registerBoxItem(label, model);
        if (entry) {
          cozyThumbRefreshers.push(() => {
            entry.img.src = renderThumbDataURL(model);
          });
        }
      }
    });
  }

  [
    ['Decor/CI_Decor_Frame_Cluster.glb', 1.37, 2.35, 0.02, 0, 1.25, 0xffffff, 'Pigura'],
    ['Decor/CI_Decor_Clock_Round.glb', 7.42, 2.85, 0.02, 0, 1.1, 0xffffff, 'Jam Dinding'],
    ['Office/CI_Office_CorkBoard.glb', 0.02, 1.85, 6.35, Math.PI / 2, 1.15, 0xffffff, 'Cork Board'],
    ['Living/CI_Living_RecordCabinet.glb', 6.20, permukaanLantai2, 0.28, 0, 1.0, cozyWoodLightTex, 'Kabinet Vinyl'],
    ['Living/CI_Living_RecordCrate.glb', 5.30, permukaanLantai2, 0.36, 0.22, 1.1, cozyWoodLightTex, 'Kotak Vinyl'],
    ['Decor/CI_Decor_ShoeRack.glb', 0.25, dasarLantai1, 6.20, Math.PI / 2, 1.25, cozyWoodLightTex, 'Rak Sepatu'],
    ['Living/CI_Living_BoardGame_Stack.glb', 3.55, dasarLantai1 + 0.075, 6.05, 0.45, 1.35, 0xffffff, 'Board Game'],
    ['Office/CI_Office_Laptop_Closed.glb', 3.00, dasarLantai1 + 0.075, 6.45, -0.35, 1.35, 0xffffff, 'Laptop'],
    ['Decor/CI_Decor_Book_Stack.glb', 4.10, dasarLantai1 + 0.075, 5.55, 0.85, 1.45, 0xffffff, 'Tumpukan Buku'],
  ].forEach((args) => loadCozyModel(...args));

  // Karpet 3 varian (Buttercup, Blossom, Bubbles)
  const karpetButtercup = buatKarpetStarburstButtercup();
  karpetButtercup.position.set(3.45, dasarLantai1, 6.15);
  registerVariant('karpet', 'Karpet', 'buttercup', 'Buttercup', karpetButtercup);

  gltfLoader.load('../../template/rugs_pack.glb', (gltf) => {
    const rugs = gltf.scene;
    const yangDihapus = [];
    rugs.traverse((child) => {
      if (child.name.startsWith('Round')) yangDihapus.push(child);
      else if (child.isMesh) child.receiveShadow = true;
    });
    yangDihapus.forEach((node) => node.parent?.remove(node));

    const rawBox = new THREE.Box3().setFromObject(rugs);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const rsx = 3.9 / (rawSize.x || 1);
    const rsz = 3.0 / (rawSize.z || 1);
    rugs.scale.set(rsx, Math.min(rsx, rsz), rsz);
    rugs.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(rugs);
    const center = box.getCenter(new THREE.Vector3());
    rugs.position.set(3.45 - center.x, dasarLantai1 - box.min.y, 6.15 - center.z);
    registerVariant('karpet', 'Karpet', 'blossom', 'Blossom', rugs);
  });

  const karpetBubbles = buatKarpetAwan();
  const rawKarpetBbl = new THREE.Box3().setFromObject(karpetBubbles).getSize(new THREE.Vector3());
  karpetBubbles.scale.set(4.0 / (rawKarpetBbl.x || 1), 0.55, 3.1 / (rawKarpetBbl.z || 1));
  karpetBubbles.updateMatrixWorld(true);
  const karpetBblBox = new THREE.Box3().setFromObject(karpetBubbles);
  const karpetBblCenter = karpetBblBox.getCenter(new THREE.Vector3());
  karpetBubbles.position.set(3.45 - karpetBblCenter.x, dasarLantai1 - karpetBblBox.min.y, 6.15 - karpetBblCenter.z);
  registerVariant('karpet', 'Karpet', 'bubbles', 'Bubbles', karpetBubbles);

  // Sudut workout
  const dumbbellBebanMat = new THREE.MeshStandardMaterial({ color: 0x5A6368, roughness: 0.58 });
  const dumbbellGripMat  = new THREE.MeshStandardMaterial({ color: 0xB8C0C4, metalness: 0.25, roughness: 0.45 });
  const dumbbellRingMat  = new THREE.MeshStandardMaterial({ color: 0xFFF7EC, roughness: 0.72 });
  const dumbbellHeadGeo  = new RoundedBoxGeometry(0.085, 0.115, 0.115, 3, 0.028);
  const dumbbellGripGeo  = new THREE.CylinderGeometry(0.022, 0.022, 0.26, 16);
  const dumbbellRingGeo  = new THREE.CylinderGeometry(0.032, 0.032, 0.016, 16);

  [
    [1.08, dasarLantai1, 5.28,  0.28],
    [1.28, dasarLantai1, 4.86, -0.22],
  ].forEach(([x, y, z, rotY]) => {
    const dumbbell = new THREE.Group();
    const centerY = 0.0575;

    const grip = new THREE.Mesh(dumbbellGripGeo, dumbbellGripMat);
    grip.rotation.z = Math.PI / 2;
    grip.position.y = centerY;
    dumbbell.add(grip);

    [-0.145, 0.145].forEach((xOffset) => {
      const head = new THREE.Mesh(dumbbellHeadGeo, dumbbellBebanMat);
      head.position.set(xOffset, centerY, 0);
      dumbbell.add(head);

      const ring = new THREE.Mesh(dumbbellRingGeo, dumbbellRingMat);
      ring.rotation.z = Math.PI / 2;
      ring.position.set(xOffset * 0.64, centerY, 0);
      dumbbell.add(ring);
    });

    dumbbell.position.set(x, y, z);
    dumbbell.rotation.y = rotY;
    dumbbell.traverse((part) => {
      if (part.isMesh) {
        part.castShadow = true;
        part.receiveShadow = true;
      }
    });
    registerBoxGroup('dumbbells', 'Set Dumbbell', 2, dumbbell, 1.35, 1);
  });

  gltfLoader.load('../../template/btc/room/punching_bag.glb', (gltf) => {
    const punchingBag = gltf.scene;
    const initialBox = new THREE.Box3().setFromObject(punchingBag);
    const initialSize = initialBox.getSize(new THREE.Vector3());
    punchingBag.rotation.order = 'YXZ';
    if (initialSize.z > initialSize.y) punchingBag.rotation.x = Math.PI / 2;
    punchingBag.rotation.y = Math.PI / 2;

    const orientedBox = new THREE.Box3().setFromObject(punchingBag);
    punchingBag.scale.setScalar(2.1 / orientedBox.getSize(new THREE.Vector3()).y);

    punchingBag.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const box = new THREE.Box3().setFromObject(punchingBag);
    const center = box.getCenter(new THREE.Vector3());
    punchingBag.position.set(0.09 - box.min.x, dasarLantai1 - box.min.y, 4.95 - center.z);

    const movement = gltf.animations.find((clip) => clip.name === 'ChainAction.001') || gltf.animations[0];
    registerBoxItem('Punching Bag', punchingBag, {
      onPlace: (placed) => {
        if (!movement) return;
        const mixer = new THREE.AnimationMixer(placed);
        mixer.clipAction(movement).play();
        workoutAnimations.push(mixer);
        placed.userData.onRemove = () => {
          const idx = workoutAnimations.indexOf(mixer);
          if (idx !== -1) workoutAnimations.splice(idx, 1);
        };
      },
    });
  }, undefined, (error) => {
    console.error('Gagal memuat punching bag:', error);
  });

  // Set Meja & TV 3 varian (Buttercup, Blossom, Bubbles)
  gltfLoader.load('../../template/btc/room/meja TV.glb', (gltfMeja) => {
    const mejaTV = gltfMeja.scene;
    mejaTV.scale.set(2.1, 1.5, 1.9);
    mejaTV.rotation.y = Math.PI;

    mejaTV.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material.name === 'wood') {
          child.material = child.material.clone();
          child.material.color.setHex(0xE4BEAE);
          child.material.roughness = 0.72;
        }
      }
    });

    const mejaBox = new THREE.Box3().setFromObject(mejaTV);
    const mejaCenter = mejaBox.getCenter(new THREE.Vector3());
    mejaTV.position.set(3.45 - mejaCenter.x, dasarLantai1 - mejaBox.min.y, 4.35 - mejaCenter.z);
    registerBoxGroup('tvSet', 'Set Meja & TV', 2, mejaTV, 1.15, 1, {
      groupKey: 'tv',
      variantKey: 'buttercup',
      variantLabel: 'Buttercup',
    });

    const mejaWorldBox = new THREE.Box3().setFromObject(mejaTV);
    const mejaTopY = mejaWorldBox.max.y;
    const mejaWidth = mejaWorldBox.getSize(new THREE.Vector3()).x;

    function cloneMejaTV(hexWood) {
      const m = mejaTV.clone(true);
      m.traverse((child) => {
        if (child.isMesh && child.material.name === 'wood') {
          child.material = child.material.clone();
          child.material.color.setHex(hexWood);
        }
      });
      return m;
    }

    gltfLoader.load('../../template/TV.glb', (gltfTV) => {
      const tv = gltfTV.scene;
      tv.scale.setScalar(0.50);
      tv.rotation.y = Math.PI / 2;

      tv.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          if (child.material.name === 'mat17') {
            child.material.emissive.setHex(0x1f4733);
            child.material.emissiveIntensity = 0.4;
          }
        }
      });

      const tvBox = new THREE.Box3().setFromObject(tv);
      const tvCenter = tvBox.getCenter(new THREE.Vector3());
      tv.position.set(3.45 - tvCenter.x, mejaTopY - tvBox.min.y, 4.34 - tvCenter.z);
      registerBoxGroup('tvSet', 'Set Meja & TV', 2, tv, 1.15, 1, {
        groupKey: 'tv',
        variantKey: 'buttercup',
        variantLabel: 'Buttercup',
      });
    });

    gltfLoader.load('../../template/Screen TV.glb', (gltfBlsm) => {
      const tvBlsm = gltfBlsm.scene;
      tvBlsm.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      const rawSize = new THREE.Box3().setFromObject(tvBlsm).getSize(new THREE.Vector3());
      const tvScale = Math.min((mejaWidth * 0.82) / (rawSize.x || 1), 0.85 / (rawSize.y || 1));
      tvBlsm.scale.setScalar(tvScale);
      tvBlsm.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(tvBlsm);
      const center = box.getCenter(new THREE.Vector3());
      tvBlsm.position.set(3.45 - center.x, mejaTopY - box.min.y, 4.34 - center.z);

      const setBlsm = new THREE.Group();
      setBlsm.add(cloneMejaTV(0xffc8d6), tvBlsm);
      registerVariant('tv', 'Set Meja & TV', 'blossom', 'Blossom', setBlsm, { keepLocalPos: true, zoomFactor: 1.15 });
    });

    gltfLoader.load('../../template/bbl/room/tele.glb', (gltfBbl) => {
      const tvBbl = gltfBbl.scene;
      tvBbl.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      const rawSize = new THREE.Box3().setFromObject(tvBbl).getSize(new THREE.Vector3());
      const tvScale = Math.min((mejaWidth * 0.82) / (rawSize.x || 1), 0.82 / (rawSize.y || 1));
      tvBbl.scale.setScalar(tvScale);
      tvBbl.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(tvBbl);
      const center = box.getCenter(new THREE.Vector3());
      tvBbl.position.set(3.45 - center.x, mejaTopY - box.min.y, 4.34 - center.z);

      const setBbl = new THREE.Group();
      setBbl.add(cloneMejaTV(0xd4ecfa), tvBbl);
      registerVariant('tv', 'Set Meja & TV', 'bubbles', 'Bubbles', setBbl, { keepLocalPos: true, zoomFactor: 1.15 });
    });
  });

  // Cermin 3 varian (Buttercup, Blossom, Bubbles)
  gltfLoader.load('../../template/standing miror.glb', (gltf) => {
    const miror = gltf.scene;
    miror.rotation.y = 0;
    miror.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const rawBox = new THREE.Box3().setFromObject(miror);
    miror.scale.setScalar(1.65 / rawBox.getSize(new THREE.Vector3()).y);

    const box = new THREE.Box3().setFromObject(miror);
    const center = box.getCenter(new THREE.Vector3());
    miror.position.set(7.2 - center.x, permukaanLantai2 - box.min.y, 0.55 - center.z);
    registerVariant('cermin', 'Cermin', 'buttercup', 'Buttercup', miror);
  });

  gltfLoader.load('../../template/standing_mirror.glb', (gltf) => {
    const miror = gltf.scene;
    miror.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const rawSize = new THREE.Box3().setFromObject(miror).getSize(new THREE.Vector3());
    miror.scale.setScalar(Math.min(1.65 / (rawSize.y || 1), 0.78 / (rawSize.x || 1)));
    miror.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(miror);
    const center = box.getCenter(new THREE.Vector3());
    miror.position.set(7.2 - center.x, permukaanLantai2 - box.min.y, 0.55 - center.z);
    registerVariant('cermin', 'Cermin', 'blossom', 'Blossom', miror);
  });

  gltfLoader.load('../../template/bbl/room/mirror.glb', (gltf) => {
    const miror = gltf.scene;
    miror.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;
      if (child.material?.name === 'Base') {
        child.material.color.setHex(0xFFF7EC);
        child.material.roughness = 0.72;
      } else if (child.material?.name === 'Espejo') {
        child.material.color.setHex(0xE8F4FF);
        child.material.metalness = 0.25;
        child.material.roughness = 0.15;
        child.material.side = THREE.DoubleSide;
      }
    });

    const rawSize = new THREE.Box3().setFromObject(miror).getSize(new THREE.Vector3());
    miror.scale.setScalar(Math.min(1.65 / (rawSize.y || 1), 0.78 / (rawSize.x || 1)));
    miror.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(miror);
    const center = box.getCenter(new THREE.Vector3());
    miror.position.set(7.2 - center.x, permukaanLantai2 - box.min.y, 0.55 - center.z);
    registerVariant('cermin', 'Cermin', 'bubbles', 'Bubbles', miror);
  });

  // Kotak sepatu
  const grupSepatu = new THREE.Group();
  [
    { warna: 0x3D4A44, tutup: 0x2F3B36, rotY: 0.10, dx: 0, dz: 0, h: 0 },
    { warna: 0x7AC793, tutup: 0x62B07B, rotY: -0.14, dx: 0.01, dz: -0.01, h: 0.145 },
    { warna: 0xFFF7EC, tutup: 0xEAD5C3, rotY: 0.24, dx: -0.01, dz: 0.01, h: 0.29 },
  ].forEach(({ warna, tutup, rotY, dx, dz, h }) => {
    const boks = new THREE.Group();
    const badan = new THREE.Mesh(
      new RoundedBoxGeometry(0.36, 0.115, 0.24, 2, 0.008),
      new THREE.MeshStandardMaterial({ color: warna, roughness: 0.6 })
    );
    badan.position.y = 0.0575;
    badan.castShadow = true;
    badan.receiveShadow = true;
    boks.add(badan);

    const lid = new THREE.Mesh(
      new RoundedBoxGeometry(0.375, 0.03, 0.255, 2, 0.006),
      new THREE.MeshStandardMaterial({ color: tutup, roughness: 0.55 })
    );
    lid.position.y = 0.13;
    lid.castShadow = true;
    boks.add(lid);

    boks.position.set(dx, h, dz);
    boks.rotation.y = rotY;
    grupSepatu.add(boks);
  });
  grupSepatu.position.set(0.42, dasarLantai1, 7.15);
  registerBoxItem('Kotak Sepatu', grupSepatu);

  // Tumpukan bantal
  gltfLoader.load('../../template/btc/room/bantal berantakan.glb', (gltf) => {
    const bantal = gltf.scene;
    bantal.rotation.y = 0.35;
    bantal.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.material.color.setHex(0xC6EECA);
        child.material.roughness = 0.85;
      }
    });

    const rawBox = new THREE.Box3().setFromObject(bantal);
    const maxHoriz = Math.max(
      rawBox.getSize(new THREE.Vector3()).x,
      rawBox.getSize(new THREE.Vector3()).z
    );
    bantal.scale.setScalar(1.50 / maxHoriz);

    const box = new THREE.Box3().setFromObject(bantal);
    const center = box.getCenter(new THREE.Vector3());
    bantal.position.set(6.45 - center.x, permukaanLantai2 - box.min.y, 2.15 - center.z);
    registerBoxItem('Bantal Santai', bantal);
  });

  // Gitar elektrik
  gltfLoader.load('../../template/btc/room/gitar elektrik.glb', (gltf) => {
    const gitar = gltf.scene;
    gitar.scale.set(0.068, 0.068, 0.068);
    gitar.rotation.x = -0.22;

    gitar.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const box = new THREE.Box3().setFromObject(gitar);
    const center = box.getCenter(new THREE.Vector3());
    gitar.position.set(4.40 - center.x, permukaanLantai2 - box.min.y, 0.06 - box.min.z);
    registerBoxItem('Gitar Elektrik', gitar);
  });

  // Bean bag
  [
    [2.4, dasarLantai1, 7.2, Math.PI - 0.6, 0xF7C6D4],
    [3.5, dasarLantai1, 7.2, Math.PI, 0x8CD9A3],
    [4.6, dasarLantai1, 7.2, Math.PI + 0.6, 0x89C7E7],
  ].forEach(([x, y, z, rotY, color]) => {
    gltfLoader.load('../../template/Kursi_ruang tengah .glb', (gltf) => {
      const beanBag = gltf.scene;
      beanBag.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          if (child.material.name === 'Bean_Bag') {
            child.material.color.setHex(color);
          }
        }
      });

      const rawBox = new THREE.Box3().setFromObject(beanBag);
      const rawSize = rawBox.getSize(new THREE.Vector3());
      beanBag.scale.setScalar(0.88 / Math.max(rawSize.x, rawSize.y, rawSize.z));
      beanBag.rotation.y = rotY;
      beanBag.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(beanBag);
      const center = box.getCenter(new THREE.Vector3());
      beanBag.position.set(x - center.x, y - box.min.y, z - center.z);
      registerBoxGroup('beanBags', 'Set Bean Bag', 3, beanBag, 1.35, 1);
    }, undefined, (error) => {
      console.error('Gagal memuat bean bag:', error);
    });
  });

  // Mainan kereta
  gltfLoader.load('../../template/btc/room/toy_train.glb', (gltf) => {
    const train = gltf.scene;

    const isUnderRail = (obj) => {
      let cur = obj;
      while (cur) {
        if (cur.name === 'Rail' || cur.name === 'Rail_2') return true;
        cur = cur.parent;
      }
      return false;
    };

    const findCarPrefix = (obj) => {
      let cur = obj;
      while (cur) {
        if (/^(1st|2nd|3rd|4th|Wheel|and)/.test(cur.name)) {
          if (cur.name.startsWith('1st')) return '1st';
          if (cur.name.startsWith('2nd')) return '2nd';
          if (cur.name.startsWith('3rd')) return '3rd';
          if (cur.name.startsWith('4th')) return '4th';
        }
        cur = cur.parent;
      }
      return 'other';
    };

    const paletGerbong = {
      '1st': { material: 0xFFF7EC, material_1: 0x6AC488, material_4: 0xB8ECC2, material_3: 0xFFF39C, Octane_Mix_Material1: 0x3B444B },
      '2nd': { material: 0xFFF7EC, material_4: 0xF7C6D4, material_1: 0xFBE2EA, Octane_Mix_Material1: 0x3B444B },
      '3rd': { material: 0xFFF7EC, material_1: 0x89C7E7, material_4: 0xC4EBF1, material_5: 0x89C7E7, material_6: 0xC4EBF1, material_7: 0x89C7E7, material_3: 0xFFF39C, Octane_Mix_Material1: 0x3B444B },
      '4th': { material: 0xFFF7EC, material_4: 0x6AC488, material_1: 0xB8ECC2, material_3: 0xFFF39C, Octane_Mix_Material1: 0x3B444B },
      other: { material: 0xFFF7EC, material_1: 0xB8ECC2, Octane_Mix_Material1: 0x3B444B },
    };

    train.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;

      const matName = child.material ? child.material.name : '';
      if (isUnderRail(child)) {
        const railHex = matName === 'Octane_Mix_Material1' ? 0x4A5852 : 0xC99E80;
        child.material = new THREE.MeshStandardMaterial({ color: railHex, roughness: 0.72, metalness: 0.08 });
        return;
      }
      const carKey = child.name.includes('Wheel') ? 'other' : findCarPrefix(child);
      const table = paletGerbong[carKey] || paletGerbong.other;
      const hex = table[matName] ?? paletGerbong.other[matName];

      if (hex !== undefined) {
        child.material = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.62, metalness: 0.05 });
      }
    });

    const rawBox = new THREE.Box3().setFromObject(train);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    train.scale.setScalar(2.70 / Math.max(rawSize.x, rawSize.y, rawSize.z));
    train.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(train);
    const center = box.getCenter(new THREE.Vector3());
    train.position.set(4.25 - center.x, permukaanLantai2 - box.min.y, 2.55 - center.z);

    const carScale = 2.10;
    const bodyHeightMult = 1.32;
    const bodyChildMap = { '1st_0': '1st', '2nd_1': '2nd', '3rd_3': '3rd', '4th_5': '4th' };
    const carInfos = ['1st_0', '2nd_1', 'and_2', '3rd_3', 'and_4', '4th_5']
      .map((name) => train.getObjectByName(name))
      .filter(Boolean)
      .map((node) => {
        const baseX = node.position.x;
        const baseY = node.position.y;
        node.scale.setScalar(carScale);
        node.position.y = baseY;

        const bodyName = bodyChildMap[node.name];
        const body = bodyName ? node.getObjectByName(bodyName) : null;
        if (body) {
          node.updateMatrixWorld(true);
          const beforeMinY = new THREE.Box3().setFromObject(body).min.y;
          body.scale.y *= bodyHeightMult;
          body.updateMatrixWorld(true);
          const afterMinY = new THREE.Box3().setFromObject(body).min.y;
          const worldScaleY = node.getWorldScale(new THREE.Vector3()).y || 1;
          body.position.y += (beforeMinY - afterMinY) / worldScaleY;
        }

        return { name: node.name, offset: -baseX * carScale };
      });

    const halfStraight = 500;
    const radius = 1002;
    const straightLen = 2 * halfStraight;
    const arcLen = Math.PI * radius;
    const totalLen = 2 * straightLen + 2 * arcLen;

    function posisiDiRel(u) {
      const s = ((u % totalLen) + totalLen) % totalLen;
      if (s < straightLen) return { x: halfStraight - s, z: radius, rotY: Math.PI / 2 };
      if (s < straightLen + arcLen) {
        const a = (s - straightLen) / radius;
        return { x: -halfStraight - radius * Math.sin(a), z: radius * Math.cos(a), rotY: Math.PI / 2 - a };
      }
      if (s < 2 * straightLen + arcLen) {
        const d = s - (straightLen + arcLen);
        return { x: -halfStraight + d, z: -radius, rotY: -Math.PI / 2 };
      }
      const a = (s - (2 * straightLen + arcLen)) / radius;
      return { x: halfStraight + radius * Math.sin(a), z: -radius * Math.cos(a), rotY: -Math.PI / 2 - a };
    }

    function applyTrainPhase(targetTrain, phase) {
      for (const info of carInfos) {
        const node = targetTrain.getObjectByName(info.name);
        if (!node) continue;
        const p = posisiDiRel(phase + info.offset);
        node.position.x = p.x;
        node.position.z = p.z;
        node.rotation.y = p.rotY;
      }
    }

    applyTrainPhase(train, 250);

    registerBoxItem('Kereta Mainan', train, {
      onPlace: (placed) => {
        let trackPhase = 250;
        const trainSpeed = 720;
        const updater = (delta) => {
          trackPhase = (trackPhase + trainSpeed * delta) % totalLen;
          applyTrainPhase(placed, trackPhase);
        };
        trainUpdaters.push(updater);
        let wheelMixer = null;
        if (gltf.animations && gltf.animations.length > 0) {
          wheelMixer = new THREE.AnimationMixer(placed);
          wheelMixer.clipAction(gltf.animations[0]).play();
          workoutAnimations.push(wheelMixer);
        }
        placed.userData.onRemove = () => {
          const ti = trainUpdaters.indexOf(updater);
          if (ti !== -1) trainUpdaters.splice(ti, 1);
          if (wheelMixer) {
            const wi = workoutAnimations.indexOf(wheelMixer);
            if (wi !== -1) workoutAnimations.splice(wi, 1);
          }
        };
      },
    });
  }, undefined, (error) => {
    console.error('Gagal memuat toy_train.glb:', error);
  });

  // Jendela 3 varian (Buttercup, Blossom, Bubbles)
  const winZ = 2.05;
  const yBottom = 1.85;
  const yTop = 3.35;

  gltfLoader.load('../../template/btc/room/jendela geret.glb', (gltf) => {
    const jendela = gltf.scene;
    jendela.scale.set(1.10, 0.46, 0.85);
    jendela.rotation.y = -Math.PI / 2;
    jendela.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const box = new THREE.Box3().setFromObject(jendela);
    const center = box.getCenter(new THREE.Vector3());
    jendela.position.set(0.02 - box.max.x, (yTop + 0.02) - box.max.y, winZ - center.z);
    registerVariant('jendela', 'Jendela', 'buttercup', 'Buttercup', jendela);
  });

  gltfLoader.load('../../template/blsm/room/window.glb', (gltf) => {
    const win = gltf.scene;
    const warnaWin = { lambert2: 0xFFFFFF, lambert3: 0xFF82AF, lambert7: 0xFFFFFF, blinn1: 0xFFFFFF };
    win.traverse((child) => {
      if (child.isMesh && child.material) {
        child.castShadow = true;
        child.receiveShadow = true;
        const hex = warnaWin[child.material.name];
        if (hex !== undefined) {
          child.material = new THREE.MeshStandardMaterial({
            color: hex,
            metalness: 0.05,
            roughness: 0.55,
            side: THREE.DoubleSide,
          });
        }
      }
    });

    const rawBox = new THREE.Box3().setFromObject(win);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const sy = 1.50 / (rawSize.y || 1);
    const sz = 1.72 / (rawSize.z || 1);
    win.scale.set(sy, sy, sz);
    win.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(win);
    const center = box.getCenter(new THREE.Vector3());
    win.position.set(0.01 - box.min.x, yBottom - box.min.y, winZ - center.z);
    registerVariant('jendela', 'Jendela', 'blossom', 'Blossom', win);
  });

  gltfLoader.load('../../template/bbl/room/window.glb', (gltf) => {
    const win = gltf.scene;
    const warnaWin = { lambert2: 0xE4BEAE, lambert3: 0x89C7E7, lambert7: 0xFFF7EC, blinn1: 0xFFFFFF };
    win.traverse((child) => {
      if (child.isMesh && child.material) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.material = child.material.clone();
        const hex = warnaWin[child.material.name];
        if (hex !== undefined) {
          child.material.color.setHex(hex);
          child.material.roughness = 0.78;
        }
      }
    });

    const rawBox = new THREE.Box3().setFromObject(win);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const sy = 1.50 / (rawSize.y || 1);
    const sz = 1.72 / (rawSize.z || 1);
    win.scale.set(sy, sy, sz);
    win.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(win);
    const center = box.getCenter(new THREE.Vector3());
    win.position.set(0.01 - box.min.x, yBottom - box.min.y, winZ - center.z);
    registerVariant('jendela', 'Jendela', 'bubbles', 'Bubbles', win);
  });

  // Bola basket
  gltfLoader.load('../../template/btc/room/bola basket net.glb', (gltf) => {
    gltf.scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const bolaMesh = gltf.scene.getObjectByName('Sphere');
    if (bolaMesh) {
      const grupBola = new THREE.Group();
      grupBola.add(bolaMesh);
      grupBola.scale.setScalar(0.42);

      const bolaBox = new THREE.Box3().setFromObject(grupBola);
      const bolaCenter = bolaBox.getCenter(new THREE.Vector3());
      grupBola.position.set(
        1.37 - bolaCenter.x,
        permukaanLantai2 + 0.822 - bolaBox.min.y,
        2.15 - bolaCenter.z
      );
      registerBoxItem('Bola Basket', grupBola);
    }
  });

  // dipanggil di loop render index.js buat gerakin animasi furnitur
  return {
    updateAnimasi(delta) {
      workoutAnimations.forEach((mixer) => mixer.update(delta));
      trainUpdaters.forEach((fn) => fn(delta));
    },
  };
}
