import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ukuran utama kamar (dipakai bareng sama file drag, katalog, furnitur)
export const ROOM = {
  lebar: 8,
  kedalaman: 8,
  tinggi: 4,
  tebalDinding: 0.18,
  tebalLantai: 0.15,
  tinggiAlas: 0.65,
  dasarLantai1: 0.015,
  tinggiNaikLantai2: 0.78,
  batasDepanLantai2: 4.05,
  get permukaanLantai2() {
    return this.dasarLantai1 + this.tinggiNaikLantai2;
  },
};

// bikin gambar wallpaper garis hijau pastel pakai canvas
function buatWallpaperButtercup() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#D9F0DC';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#E8F7EA';
  const stripeW = size / 6;
  for (let i = 0; i < 6; i += 2) {
    ctx.fillRect(i * stripeW, 0, stripeW, size);
  }

  ctx.fillStyle = 'rgba(255, 247, 236, 0.55)';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(i * stripeW, 0, 3, size);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.5, 2.0);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// bangun lantai atas (mezzanine), tangga, sama pagar hijau
function buatLantai2() {
  const { lebar, dasarLantai1, tinggiNaikLantai2, batasDepanLantai2, permukaanLantai2 } = ROOM;
  const grupLantai2 = new THREE.Group();

  const warnaBadanLantai2 = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.82 });
  const warnaPapanLantai2 = new THREE.MeshStandardMaterial({ color: 0xF3D7CC, roughness: 0.72 });
  const warnaPagar = new THREE.MeshStandardMaterial({ color: 0x7AC793, roughness: 0.72 });

  // fungsi bantu buat bikin kotak lantai/pagar
  function tambahKotak(lebarX, tinggiY, panjangZ, x, y, z, material, radius = 0) {
    const geo = radius > 0
      ? new RoundedBoxGeometry(lebarX, tinggiY, panjangZ, 2, radius)
      : new THREE.BoxGeometry(lebarX, tinggiY, panjangZ);

    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    grupLantai2.add(mesh);
    return mesh;
  }

  const tinggiPapanL2 = 0.08;
  const tinggiBadan = tinggiNaikLantai2 - tinggiPapanL2;

  tambahKotak(
    lebar,
    tinggiBadan,
    batasDepanLantai2,
    lebar / 2,
    dasarLantai1 + tinggiBadan / 2,
    batasDepanLantai2 / 2,
    warnaBadanLantai2
  );

  const xTanggaMulai = 5.95;
  const xTanggaSelesai = 7.92;
  tambahKotak(
    xTanggaMulai,
    0.07,
    0.04,
    xTanggaMulai / 2,
    dasarLantai1 + 0.035,
    batasDepanLantai2 + 0.01,
    warnaBadanLantai2
  );

  // papan kayu lantai atas
  const jumlahPapanL2 = 5;
  const celahL2 = 0.01;
  const lebarPapanL2 = (batasDepanLantai2 - celahL2 * (jumlahPapanL2 - 1)) / jumlahPapanL2;
  for (let i = 0; i < jumlahPapanL2; i++) {
    const posZ = lebarPapanL2 / 2 + i * (lebarPapanL2 + celahL2);
    tambahKotak(
      lebar,
      tinggiPapanL2,
      lebarPapanL2,
      lebar / 2,
      permukaanLantai2 - tinggiPapanL2 / 2,
      posZ,
      warnaPapanLantai2,
      0.02
    );
  }

  // anak tangga naik ke lantai atas
  const lebarTanggaX = xTanggaSelesai - xTanggaMulai;
  const tengahTanggaX = (xTanggaMulai + xTanggaSelesai) / 2;
  const panjangStep = 0.56;
  const tinggiStep = tinggiNaikLantai2 / 3;
  const tebalTread = 0.07;

  [2, 1].forEach((level, idx) => {
    const zCenter = batasDepanLantai2 + panjangStep * (idx + 0.5);
    const totalH = tinggiStep * level;
    const bodyH = totalH - tebalTread;

    tambahKotak(
      lebarTanggaX,
      bodyH,
      panjangStep,
      tengahTanggaX,
      dasarLantai1 + bodyH / 2,
      zCenter,
      warnaBadanLantai2
    );
    tambahKotak(
      lebarTanggaX,
      tebalTread,
      panjangStep + 0.03,
      tengahTanggaX,
      dasarLantai1 + bodyH + tebalTread / 2,
      zCenter + 0.015,
      warnaPapanLantai2,
      0.015
    );
    tambahKotak(
      lebar - xTanggaSelesai,
      totalH,
      panjangStep,
      xTanggaSelesai + (lebar - xTanggaSelesai) / 2,
      dasarLantai1 + totalH / 2,
      zCenter,
      warnaBadanLantai2
    );
  });

  // pagar pengaman depan lantai atas + pagar miring di samping tangga
  const zPagar = batasDepanLantai2 - 0.08;
  const xMulaiPagar = 0.09;
  const xSelesaiPagar = xTanggaMulai - 0.03;
  const panjangPagar = xSelesaiPagar - xMulaiPagar;
  const tengahPagarX = (xMulaiPagar + xSelesaiPagar) / 2;

  [xMulaiPagar, xSelesaiPagar].forEach((xPost) => {
    tambahKotak(0.10, 0.56, 0.10, xPost, permukaanLantai2 + 0.28, zPagar, warnaPagar, 0.015);
    tambahKotak(0.13, 0.04, 0.13, xPost, permukaanLantai2 + 0.57, zPagar, warnaPagar, 0.01);
  });

  tambahKotak(panjangPagar, 0.08, 0.08, tengahPagarX, permukaanLantai2 + 0.49, zPagar, warnaPagar, 0.02);
  tambahKotak(panjangPagar, 0.05, 0.06, tengahPagarX, permukaanLantai2 + 0.07, zPagar, warnaPagar, 0.01);

  const jumlahTiang = Math.round(panjangPagar / 0.24);
  for (let i = 1; i < jumlahTiang; i++) {
    const x = xMulaiPagar + (panjangPagar * i) / jumlahTiang;
    tambahKotak(0.042, 0.42, 0.042, x, permukaanLantai2 + 0.28, zPagar, warnaPagar);
  }

  const zPostBawah = batasDepanLantai2 + panjangStep * 2 + 0.04;
  tambahKotak(0.10, 0.56, 0.10, xSelesaiPagar, dasarLantai1 + 0.28, zPostBawah, warnaPagar, 0.015);
  tambahKotak(0.13, 0.04, 0.13, xSelesaiPagar, dasarLantai1 + 0.57, zPostBawah, warnaPagar, 0.01);

  const dz = zPostBawah - zPagar;
  const dy = (dasarLantai1 + 0.49) - (permukaanLantai2 + 0.49);
  const panjangMiring = Math.hypot(dz, dy);
  const sudutMiringX = Math.atan2(-dy, dz);

  const relMiringAtas = tambahKotak(
    0.08,
    0.08,
    panjangMiring,
    xSelesaiPagar,
    (permukaanLantai2 + 0.49 + dasarLantai1 + 0.49) / 2,
    (zPagar + zPostBawah) / 2,
    warnaPagar,
    0.02
  );
  relMiringAtas.rotation.x = sudutMiringX;

  const relMiringBawah = tambahKotak(
    0.06,
    0.05,
    panjangMiring,
    xSelesaiPagar,
    (permukaanLantai2 + 0.11 + dasarLantai1 + 0.11) / 2,
    (zPagar + zPostBawah) / 2,
    warnaPagar,
    0.01
  );
  relMiringBawah.rotation.x = sudutMiringX;

  for (let i = 1; i <= 4; i++) {
    const t = i / 5;
    const zT = zPagar + dz * t;
    const yAtas = permukaanLantai2 + 0.49 + dy * t;
    const yBawah = permukaanLantai2 + 0.11 + dy * t;
    const hT = yAtas - yBawah;
    tambahKotak(0.042, hT, 0.042, xSelesaiPagar, (yAtas + yBawah) / 2, zT, warnaPagar);
  }

  return grupLantai2;
}

// bentuk lengkungan (arch) buat hiasan panel dinding bawah
function buatGeometriArch(width, totalHeight, frameThickness, depth) {
  const radius = width / 2;
  const rectH = Math.max(0.05, totalHeight - radius);

  const outer = new THREE.Shape();
  outer.moveTo(-radius, 0);
  outer.lineTo(radius, 0);
  outer.lineTo(radius, rectH);
  outer.absarc(0, rectH, radius, 0, Math.PI, false);
  outer.closePath();

  const innerR = Math.max(0.04, radius - frameThickness);
  const hole = new THREE.Path();
  hole.moveTo(-innerR, frameThickness);
  hole.lineTo(-innerR, rectH);
  hole.absarc(0, rectH, innerR, Math.PI, 0, true);
  hole.lineTo(innerR, frameThickness);
  hole.closePath();
  outer.holes.push(hole);

  const frameGeo = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 20,
  });

  const isiShape = new THREE.Shape();
  isiShape.moveTo(-innerR, frameThickness);
  isiShape.lineTo(innerR, frameThickness);
  isiShape.lineTo(innerR, rectH);
  isiShape.absarc(0, rectH, innerR, 0, Math.PI, false);
  isiShape.closePath();

  const isiGeo = new THREE.ExtrudeGeometry(isiShape, {
    depth: depth * 0.45,
    bevelEnabled: false,
    curveSegments: 20,
  });

  return { frameGeo, isiGeo };
}

// pasang panel dinding putih melengkung di dinding belakang & kiri
function buatWallPanel() {
  const { lebar, kedalaman, dasarLantai1, batasDepanLantai2, permukaanLantai2 } = ROOM;
  const panelGroup = new THREE.Group();
  const matLis = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.78 });
  const matIsi = new THREE.MeshStandardMaterial({ color: 0xEFF8F0, roughness: 0.88 });

  function tambahPanelBelakang(startX, width, baseY, railY, count) {
    const backingH = railY - baseY;
    const backing = new THREE.Mesh(new THREE.BoxGeometry(width, backingH, 0.015), matLis);
    backing.position.set(startX + width / 2, baseY + backingH / 2, 0.0075);
    panelGroup.add(backing);

    const rail = new THREE.Mesh(new RoundedBoxGeometry(width, 0.075, 0.06, 2, 0.015), matLis);
    rail.position.set(startX + width / 2, railY, 0.025);
    panelGroup.add(rail);

    const base = new THREE.Mesh(new RoundedBoxGeometry(width, 0.10, 0.05, 2, 0.015), matLis);
    base.position.set(startX + width / 2, baseY + 0.05, 0.02);
    panelGroup.add(base);

    const slotW = width / count;
    const archBottomY = baseY + 0.16;
    const archH = (railY - 0.10) - archBottomY;
    const pw = Math.min(0.74, slotW - 0.22);
    const { frameGeo, isiGeo } = buatGeometriArch(pw, archH, 0.065, 0.022);

    for (let i = 0; i < count; i++) {
      const cx = startX + slotW * (i + 0.5);
      const bingkai = new THREE.Mesh(frameGeo, matLis);
      bingkai.position.set(cx, archBottomY, 0.015);
      panelGroup.add(bingkai);

      const isi = new THREE.Mesh(isiGeo, matIsi);
      isi.position.set(cx, archBottomY, 0.015);
      panelGroup.add(isi);
    }
  }

  function tambahPanelKiri(startZ, depth, baseY, railY, count) {
    const backingH = railY - baseY;
    const backing = new THREE.Mesh(new THREE.BoxGeometry(0.015, backingH, depth), matLis);
    backing.position.set(0.0075, baseY + backingH / 2, startZ + depth / 2);
    panelGroup.add(backing);

    const rail = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.075, depth, 2, 0.015), matLis);
    rail.position.set(0.025, railY, startZ + depth / 2);
    panelGroup.add(rail);

    const base = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.10, depth, 2, 0.015), matLis);
    base.position.set(0.02, baseY + 0.05, startZ + depth / 2);
    panelGroup.add(base);

    const slotD = depth / count;
    const archBottomY = baseY + 0.16;
    const archH = (railY - 0.10) - archBottomY;
    const pd = Math.min(0.74, slotD - 0.22);
    const { frameGeo, isiGeo } = buatGeometriArch(pd, archH, 0.065, 0.022);

    for (let i = 0; i < count; i++) {
      const cz = startZ + slotD * (i + 0.5);
      const bingkai = new THREE.Mesh(frameGeo, matLis);
      bingkai.rotation.y = Math.PI / 2;
      bingkai.position.set(0.015, archBottomY, cz);
      panelGroup.add(bingkai);

      const isi = new THREE.Mesh(isiGeo, matIsi);
      isi.rotation.y = Math.PI / 2;
      isi.position.set(0.015, archBottomY, cz);
      panelGroup.add(isi);
    }
  }

  tambahPanelBelakang(0, lebar, permukaanLantai2, 1.95, 8);
  tambahPanelKiri(batasDepanLantai2, kedalaman - batasDepanLantai2, dasarLantai1, 1.45, 4);

  panelGroup.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return panelGroup;
}

// bikin tekstur gradasi buat sinar matahari masuk dari jendela
function buatTeksturSinar() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  const gradY = ctx.createLinearGradient(0, 0, 0, 256);
  gradY.addColorStop(0.0, 'rgba(255, 242, 210, 0.45)');
  gradY.addColorStop(0.55, 'rgba(255, 232, 185, 0.14)');
  gradY.addColorStop(1.0, 'rgba(255, 225, 165, 0.0)');
  ctx.fillStyle = gradY;
  ctx.fillRect(0, 0, 256, 256);

  ctx.globalCompositeOperation = 'destination-in';
  const gradX = ctx.createLinearGradient(0, 0, 256, 0);
  gradX.addColorStop(0.0, 'rgba(0,0,0,0)');
  gradX.addColorStop(0.18, 'rgba(0,0,0,1)');
  gradX.addColorStop(0.82, 'rgba(0,0,0,1)');
  gradX.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradX;
  ctx.fillRect(0, 0, 256, 256);

  return new THREE.CanvasTexture(c);
}

// bangun struktur utama kamar + pencahayaan
export function buatRuangan(scene, gltfLoader) {
  const { lebar, kedalaman, tinggi, tebalDinding, tinggiAlas, permukaanLantai2 } = ROOM;

  // Pencahayaan ruangan
  scene.add(new THREE.AmbientLight(0xffffff, 0.72));

  const sun = new THREE.DirectionalLight(0xfffaf0, 1.80);
  sun.position.set(14, 9, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 60;
  sun.shadow.camera.left = -12;
  sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12;
  sun.shadow.camera.bottom = -12;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xdbe7ff, 0.68);
  fill.position.set(-6, 4, -6);
  scene.add(fill);

  // Material dinding & alas
  const wallInnerMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: buatWallpaperButtercup(),
    roughness: 0.88,
  });
  const wallOuterMat = new THREE.MeshStandardMaterial({ color: 0x8BB594, roughness: 0.85 });
  const wallTrimMat = new THREE.MeshStandardMaterial({ color: 0xE4BEAE, roughness: 0.72 });
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xE4BEAE, roughness: 0.85 });

  const backWallMaterials = [
    wallOuterMat,
    wallOuterMat,
    wallOuterMat,
    wallOuterMat,
    wallInnerMat,
    wallOuterMat,
  ];
  const leftWallMaterials = [
    wallInnerMat,
    wallOuterMat,
    wallOuterMat,
    wallOuterMat,
    wallOuterMat,
    wallOuterMat,
  ];

  // Lantai papan kayu
  const plankMat = new THREE.MeshStandardMaterial({ color: 0xF3D7CC, roughness: 0.72 });
  const jumlahPapan = 6;
  const celah = 0.015;
  const lebarPapan = (kedalaman - celah * (jumlahPapan - 1)) / jumlahPapan;
  const tinggiPapan = 0.16;
  const plankGeo = new RoundedBoxGeometry(lebar, tinggiPapan, lebarPapan, 3, 0.04);

  for (let i = 0; i < jumlahPapan; i++) {
    const papan = new THREE.Mesh(plankGeo, plankMat);
    const posZ = lebarPapan / 2 + i * (lebarPapan + celah);
    papan.position.set(lebar / 2, -tinggiPapan / 2 + 0.015, posZ);
    papan.castShadow = true;
    papan.receiveShadow = true;
    scene.add(papan);
  }

  // Dinding belakang
  const totalTinggiDinding = tinggi + tinggiAlas;
  const dindingBelakangGeo = new THREE.BoxGeometry(lebar + tebalDinding, totalTinggiDinding, tebalDinding);
  const dindingBelakang = new THREE.Mesh(dindingBelakangGeo, backWallMaterials);
  dindingBelakang.position.set(lebar / 2 - tebalDinding / 2, (tinggi - tinggiAlas) / 2, -tebalDinding / 2);
  dindingBelakang.castShadow = true;
  dindingBelakang.receiveShadow = true;
  scene.add(dindingBelakang);

  // Dinding kiri agak dekok buat jendela
  const winZ = 2.05;
  const winW = 1.70;
  const yBottom = 1.85;
  const yTop = 3.35;
  const zStart = winZ - winW / 2;
  const zEnd = winZ + winW / 2;

  function tambahBagianDindingKiri(wZ, hY, posY, posZ) {
    const geo = new THREE.BoxGeometry(tebalDinding, hY, wZ);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const worldZ = posZ + pos.getZ(i);
      const worldY = posY + pos.getY(i);
      uv.setXY(i, 1 - worldZ / kedalaman, worldY / tinggi);
    }
    uv.needsUpdate = true;

    const mesh = new THREE.Mesh(geo, leftWallMaterials);
    mesh.position.set(-tebalDinding / 2, posY, posZ);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  tambahBagianDindingKiri(zStart, totalTinggiDinding, (tinggi - tinggiAlas) / 2, zStart / 2);
  tambahBagianDindingKiri(kedalaman - zEnd, totalTinggiDinding, (tinggi - tinggiAlas) / 2, zEnd + (kedalaman - zEnd) / 2);
  tambahBagianDindingKiri(winW, yBottom + tinggiAlas, (yBottom - tinggiAlas) / 2, winZ);
  tambahBagianDindingKiri(winW, tinggi - yTop, yTop + (tinggi - yTop) / 2, winZ);

  // List atas dinding
  const tinggiList = 0.14;
  const lebarList = tebalDinding + 0.07;

  const listBelakang = new THREE.Mesh(
    new RoundedBoxGeometry(lebar + lebarList, tinggiList, lebarList, 3, 0.035),
    wallTrimMat
  );
  listBelakang.position.set(lebar / 2 - tebalDinding / 2, tinggi + tinggiList / 2 - 0.01, -tebalDinding / 2);
  listBelakang.castShadow = true;
  listBelakang.receiveShadow = true;
  scene.add(listBelakang);

  const listKiri = new THREE.Mesh(
    new RoundedBoxGeometry(lebarList, tinggiList, kedalaman + lebarList / 2, 3, 0.035),
    wallTrimMat
  );
  listKiri.position.set(-tebalDinding / 2, tinggi + tinggiList / 2 - 0.01, kedalaman / 2 - lebarList / 4 + 0.03);
  listKiri.castShadow = true;
  listKiri.receiveShadow = true;
  scene.add(listKiri);

  // Alas bawah
  const tinggiPlinth = tinggiAlas - (tinggiPapan - 0.015);
  const alasGeo = new THREE.BoxGeometry(lebar - 0.04, tinggiPlinth, kedalaman - 0.04);
  const alas = new THREE.Mesh(alasGeo, baseMat);
  alas.position.set(
    (lebar - 0.04) / 2,
    -(tinggiPapan - 0.015) - tinggiPlinth / 2,
    (kedalaman - 0.04) / 2
  );
  alas.castShadow = true;
  alas.receiveShadow = true;
  scene.add(alas);

  // Lantai 2 & wall panel
  scene.add(buatLantai2());
  scene.add(buatWallPanel());

  // Ceruk jendela
  const sillMat = new THREE.MeshStandardMaterial({ color: 0xFFF7EC, roughness: 0.75 });
  const sill = new THREE.Mesh(
    new THREE.BoxGeometry(tebalDinding + 0.08, 0.06, winW + 0.14),
    sillMat
  );
  sill.position.set(-tebalDinding / 2 + 0.06, yBottom + 0.03, winZ);
  sill.castShadow = true;
  sill.receiveShadow = true;
  scene.add(sill);

  const revealAtas = new THREE.Mesh(
    new THREE.BoxGeometry(tebalDinding - 0.02, 0.02, winW),
    sillMat
  );
  revealAtas.position.set(-tebalDinding / 2 + 0.01, yTop - 0.01, winZ);
  revealAtas.receiveShadow = true;
  scene.add(revealAtas);

  [-1, 1].forEach((sisi) => {
    const revealSamping = new THREE.Mesh(
      new THREE.BoxGeometry(tebalDinding - 0.02, yTop - yBottom, 0.02),
      sillMat
    );
    revealSamping.position.set(-tebalDinding / 2 + 0.01, (yBottom + yTop) / 2, winZ + sisi * (winW / 2 - 0.01));
    revealSamping.receiveShadow = true;
    scene.add(revealSamping);
  });

  const backSkyMat = new THREE.MeshBasicMaterial({ color: 0xFFFDF2 });
  const backPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, yTop - yBottom, winW),
    [backSkyMat, wallOuterMat, wallOuterMat, wallOuterMat, wallOuterMat, wallOuterMat]
  );
  backPanel.position.set(-tebalDinding + 0.01, (yBottom + yTop) / 2, winZ);
  backPanel.castShadow = false;
  backPanel.receiveShadow = false;
  scene.add(backPanel);

  // Cahaya jendela
  const windowLight = new THREE.SpotLight(0xfff0cc, 4.5, 12, Math.PI / 3.2, 0.85, 1.0);
  windowLight.position.set(-0.14, yBottom + 0.35, winZ);
  windowLight.target.position.set(1.5, permukaanLantai2, winZ + 0.1);
  windowLight.castShadow = true;
  windowLight.shadow.mapSize.set(2048, 2048);
  windowLight.shadow.camera.near = 0.03;
  windowLight.shadow.camera.far = 10;
  windowLight.shadow.bias = -0.0005;
  windowLight.shadow.radius = 4;
  scene.add(windowLight);
  scene.add(windowLight.target);

  const rayMat = new THREE.MeshBasicMaterial({
    map: buatTeksturSinar(),
    transparent: true,
    opacity: 0.055,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const rayGroup = new THREE.Group();
  rayGroup.position.set(-0.02, yBottom + 0.36, winZ);
  rayGroup.rotation.y = Math.PI / 2;

  const panjangSinar = 2.5;
  for (let i = 0; i < 4; i++) {
    const rayGeo = new THREE.PlaneGeometry(winW - 0.12, panjangSinar);
    rayGeo.translate(0, -panjangSinar / 2, 0);

    const ray = new THREE.Mesh(rayGeo, rayMat);
    ray.position.set(0, -0.08 * i, 0.04 * i);
    ray.rotation.x = -0.98;
    rayGroup.add(ray);
  }
  scene.add(rayGroup);
}
