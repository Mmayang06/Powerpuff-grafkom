import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const ROOM = {
  lebar: 20,
  kedalaman: 20,
  tinggi: 13.0,
  permukaanLantai2: 5.2,
  dasarLantai1: 0,
  batasDepanLantai2: 7.6,
};

export function buatRuangan(scene, gltfLoader) {
  scene.add(new THREE.AmbientLight(0xffffff, 0.78));

  const sun = new THREE.DirectionalLight(0xfffaf0, 1.8);
  sun.position.set(32, 28, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 120;
  sun.shadow.camera.left = -26;
  sun.shadow.camera.right = 26;
  sun.shadow.camera.top = 26;
  sun.shadow.camera.bottom = -26;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xdbe7ff, 0.70);
  fill.position.set(-18, 14, -14);
  scene.add(fill);

  const lebar = 20;
  const kedalaman = 20;
  const tinggi = 13.0;
  const tebalDinding = 0.35;
  const tebalLantai = 0.25;
  const tinggiAlas = 2.0;
  const celah = 0.03;

  function buatWallpaperBubbles() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#D8E7FF';
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = '#E6F0FF';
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
    tex.repeat.set(4, 2.2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const wallInnerMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: buatWallpaperBubbles(),
    roughness: 0.88,
  });
  const wallOuterMat = new THREE.MeshStandardMaterial({
    color: 0x9BB4E3,
    roughness: 0.85,
  });
  const wallTrimMat = new THREE.MeshStandardMaterial({
    color: 0xE4BEAE,
    roughness: 0.72,
  });
  const plankMat = new THREE.MeshStandardMaterial({
    color: 0xF3D7CC,
    roughness: 0.72,
  });
  const railMat = new THREE.MeshStandardMaterial({
    color: 0xE4BEAE,
    roughness: 0.72,
  });
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0xE4BEAE,
    roughness: 0.85,
  });

  // Helper membuat dinding berlubang jendela dengan UV wallpaper yang selaras
  function buatDindingBerlubang(W, H, tebal, hx1, hx2, hy1, hy2) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(W, 0);
    shape.lineTo(W, H);
    shape.lineTo(0, H);
    shape.closePath();

    const hole = new THREE.Path();
    hole.moveTo(hx1, hy1);
    hole.lineTo(hx2, hy1);
    hole.lineTo(hx2, hy2);
    hole.lineTo(hx1, hy2);
    hole.closePath();
    shape.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(shape, { depth: tebal, bevelEnabled: false });
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const uv = geo.attributes.uv;

    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, pos.getX(i) / W, pos.getY(i) / H);
    }
    uv.needsUpdate = true;

    geo.clearGroups();
    const triCount = pos.count / 3;
    for (let t = 0; t < triCount; t++) {
      const nz = norm.getZ(t * 3);
      geo.addGroup(t * 3, 3, nz > 0.9 ? 0 : 1);
    }

    const mesh = new THREE.Mesh(geo, [wallInnerMat, wallOuterMat]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  const W_belakang = lebar + tebalDinding;
  const H_dinding = tinggi + tinggiAlas;
  const dindingBelakang = buatDindingBerlubang(
    W_belakang, H_dinding, tebalDinding,
    15.6 + tebalDinding - 1.15, 15.6 + tebalDinding + 1.15,
    6.75 + tinggiAlas, 10.65 + tinggiAlas
  );
  dindingBelakang.position.set(-tebalDinding, -tinggiAlas, -tebalDinding);
  scene.add(dindingBelakang);
  const dindingKiri = buatDindingBerlubang(
    kedalaman, H_dinding, tebalDinding,
    kedalaman - 16.2, kedalaman - 12.8,
    4.85 + tinggiAlas, 9.15 + tinggiAlas
  );
  dindingKiri.rotation.y = Math.PI / 2;
  dindingKiri.position.set(-tebalDinding, -tinggiAlas, kedalaman);
  scene.add(dindingKiri);

  const tinggiList = 0.32;
  const lebarList = tebalDinding + 0.16;

  const listBelakangGeo = new RoundedBoxGeometry(lebar + lebarList + 0.08, tinggiList, lebarList, 3, 0.08);
  const listBelakang = new THREE.Mesh(listBelakangGeo, wallTrimMat);
  listBelakang.position.set(lebar / 2 - tebalDinding / 2, tinggi + tinggiList / 2 - 0.03, -tebalDinding / 2);
  listBelakang.castShadow = true;
  listBelakang.receiveShadow = true;
  scene.add(listBelakang);

  const listKiriGeo = new RoundedBoxGeometry(lebarList, tinggiList, kedalaman + lebarList / 2, 3, 0.08);
  const listKiri = new THREE.Mesh(listKiriGeo, wallTrimMat);
  listKiri.position.set(-tebalDinding / 2, tinggi + tinggiList / 2 - 0.03, kedalaman / 2 - lebarList / 4 + 0.08);
  listKiri.castShadow = true;
  listKiri.receiveShadow = true;
  scene.add(listKiri);

  const lebarLoft = lebar;
  const dalamPanggung = 7.6;
  const tinggiPanggung = 5.2;

  const jumlahPapanLantai = 12;
  const lebarPapan = (lebar - celah * (jumlahPapanLantai - 1)) / jumlahPapanLantai;
  const dalamLantaiBawah = kedalaman - dalamPanggung + 0.10;
  const plankGeo = new RoundedBoxGeometry(lebarPapan, tebalLantai, dalamLantaiBawah, 3, 0.06);

  for (let i = 0; i < jumlahPapanLantai; i++) {
    const papan = new THREE.Mesh(plankGeo, plankMat);
    const posX = lebarPapan / 2 + i * (lebarPapan + celah);
    papan.position.set(posX, -tebalLantai / 2, dalamPanggung + dalamLantaiBawah / 2);
    papan.castShadow = true;
    papan.receiveShadow = true;
    scene.add(papan);
  }

  const tinggiPlinth = tinggiAlas - tebalLantai;
  const plinthY = -tebalLantai - tinggiPlinth / 2;
  const plinthStartZ = dalamPanggung - 0.08;
  const plinthDepth = (kedalaman - 0.10) - plinthStartZ;

  const plinthDepanGeo = new THREE.BoxGeometry(lebar - 0.10, tinggiPlinth, plinthDepth);
  const plinthDepan = new THREE.Mesh(plinthDepanGeo, baseMat);
  plinthDepan.position.set((lebar - 0.10) / 2, plinthY, plinthStartZ + plinthDepth / 2);
  plinthDepan.castShadow = true;
  plinthDepan.receiveShadow = true;
  scene.add(plinthDepan);

  // Mezzanine
  const panggungGroup = new THREE.Group();
  const matPutihLoft = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.82 });
  const matHandle    = new THREE.MeshStandardMaterial({ color: 0x9BB4E3, roughness: 0.35, metalness: 0.3 });

  // Badan bawah loft 
  const tinggiBadanLoft = tinggiAlas + tinggiPanggung - tebalLantai;
  const badanLoftGeo = new THREE.BoxGeometry(lebarLoft - 0.10, tinggiBadanLoft, dalamPanggung - 0.08);
  const badanLoft = new THREE.Mesh(badanLoftGeo, matPutihLoft);
  badanLoft.position.set((lebarLoft - 0.10) / 2, -tinggiAlas + tinggiBadanLoft / 2, (dalamPanggung - 0.08) / 2);
  badanLoft.castShadow = true;
  badanLoft.receiveShadow = true;
  panggungGroup.add(badanLoft);

  // Pilar sudut kanan loft
  const pilarLoft = new THREE.Mesh(
    new RoundedBoxGeometry(0.36, tinggiPanggung, 0.36, 2, 0.05),
    matPutihLoft
  );
  pilarLoft.position.set(lebarLoft - 0.24, tinggiPanggung / 2, dalamPanggung - 0.18);
  pilarLoft.castShadow = true;
  pilarLoft.receiveShadow = true;
  panggungGroup.add(pilarLoft);

  // Papan lantai kayu di atas loft 
  const jumlahPapanLoft = 5;
  const dalamPapanLoft = (dalamPanggung - celah * (jumlahPapanLoft - 1)) / jumlahPapanLoft;
  const papanLoftGeo = new RoundedBoxGeometry(lebarLoft, tebalLantai, dalamPapanLoft, 3, 0.06);

  for (let i = 0; i < jumlahPapanLoft; i++) {
    const papan = new THREE.Mesh(papanLoftGeo, plankMat);
    const posZ = dalamPapanLoft / 2 + i * (dalamPapanLoft + celah);
    papan.position.set(lebarLoft / 2, tinggiPanggung - tebalLantai / 2, posZ);
    papan.castShadow = true;
    papan.receiveShadow = true;
    panggungGroup.add(papan);
  }

  // Tangga menyamping dempet ke dinding kiri
  const tanggaStartX = 8.4;
  const tanggaEndX = 2.6;
  const jumlahStep = 6;
  const lebarStepX = (tanggaStartX - tanggaEndX) / jumlahStep;
  const dalamStepZ = 1.95;
  const tanggaZ = dalamPanggung + dalamStepZ / 2;
  const tinggiStepY = tinggiPanggung / (jumlahStep + 1);

  // Bordes atas tangga lebar menempel dinding kiri 
  const bordesRiser = new THREE.Mesh(
    new THREE.BoxGeometry(tanggaEndX, tinggiPanggung - tebalLantai, dalamStepZ - 0.10),
    matPutihLoft
  );
  bordesRiser.position.set(tanggaEndX / 2, (tinggiPanggung - tebalLantai) / 2, tanggaZ - 0.05);
  bordesRiser.castShadow = true;
  bordesRiser.receiveShadow = true;
  panggungGroup.add(bordesRiser);

  const bordesTread = new THREE.Mesh(
    new RoundedBoxGeometry(tanggaEndX + 0.04, tebalLantai, dalamStepZ, 3, 0.05),
    plankMat
  );
  bordesTread.position.set(tanggaEndX / 2, tinggiPanggung - tebalLantai / 2, tanggaZ);
  bordesTread.castShadow = true;
  bordesTread.receiveShadow = true;
  panggungGroup.add(bordesTread);

  for (let s = 0; s < jumlahStep; s++) {
    const stepTopY = (s + 1) * tinggiStepY;
    const stepX = tanggaStartX - lebarStepX / 2 - s * lebarStepX;
    const riserH = stepTopY - tebalLantai;

    const riser = new THREE.Mesh(
      new THREE.BoxGeometry(lebarStepX - 0.04, riserH, dalamStepZ - 0.10),
      matPutihLoft
    );
    riser.position.set(stepX, riserH / 2, tanggaZ - 0.05);
    riser.castShadow = true;
    riser.receiveShadow = true;
    panggungGroup.add(riser);

    const tread = new THREE.Mesh(
      new RoundedBoxGeometry(lebarStepX + 0.06, tebalLantai, dalamStepZ, 3, 0.05),
      plankMat
    );
    tread.position.set(stepX, stepTopY - tebalLantai / 2, tanggaZ);
    tread.castShadow = true;
    tread.receiveShadow = true;
    panggungGroup.add(tread);
  }

  // Pegangan miring tangga + pegangan bordes atas lebar
  const railTanggaZ = dalamPanggung + dalamStepZ - 0.12;
  const pAtas = new THREE.Vector3(tanggaEndX, tinggiPanggung + 1.35, railTanggaZ);
  const pBawah = new THREE.Vector3(tanggaStartX, 1.35, railTanggaZ);
  const panjangHandrail = pAtas.distanceTo(pBawah);

  const handrail = new THREE.Mesh(
    new RoundedBoxGeometry(panjangHandrail, 0.16, 0.16, 2, 0.04),
    railMat
  );
  handrail.position.copy(pAtas).add(pBawah).multiplyScalar(0.5);
  handrail.rotation.z = Math.atan2(pBawah.y - pAtas.y, pBawah.x - pAtas.x);
  handrail.castShadow = true;
  panggungGroup.add(handrail);

  const handrailBordes = new THREE.Mesh(
    new RoundedBoxGeometry(tanggaEndX, 0.16, 0.16, 2, 0.04),
    railMat
  );
  handrailBordes.position.set(tanggaEndX / 2, tinggiPanggung + 1.35, railTanggaZ);
  handrailBordes.castShadow = true;
  panggungGroup.add(handrailBordes);

  for (const tiangX of [0.25, tanggaEndX, (tanggaEndX + tanggaStartX) / 2, tanggaStartX]) {
    const baseY = tiangX <= tanggaEndX
      ? tinggiPanggung
      : ((tiangX - tanggaStartX) / (tanggaEndX - tanggaStartX)) * tinggiPanggung;
    const hTiang = 1.35;
    const tiang = new THREE.Mesh(new RoundedBoxGeometry(0.14, hTiang, 0.14, 2, 0.03), railMat);
    tiang.position.set(tiangX, baseY + hTiang / 2, railTanggaZ);
    tiang.castShadow = true;
    panggungGroup.add(tiang);
  }

  // Pagar kayu di tepi depan loft
  const pagarPanggungGroup = new THREE.Group();
  const pagarPanggungZ = dalamPanggung - 0.20;
  const pagarStartX = tanggaEndX + 0.20;
  const panjangPalang = lebarLoft - pagarStartX;

  const tiangSudut = new THREE.Mesh(new RoundedBoxGeometry(0.28, 1.65, 0.28, 3, 0.05), railMat);
  tiangSudut.position.set(pagarStartX, tinggiPanggung + 0.825, pagarPanggungZ);
  tiangSudut.castShadow = true;
  pagarPanggungGroup.add(tiangSudut);

  const tiangKanan = new THREE.Mesh(new RoundedBoxGeometry(0.28, 1.65, 0.28, 3, 0.05), railMat);
  tiangKanan.position.set(lebarLoft - 0.14, tinggiPanggung + 0.825, pagarPanggungZ);
  tiangKanan.castShadow = true;
  pagarPanggungGroup.add(tiangKanan);

  const palangGeo = new RoundedBoxGeometry(panjangPalang, 0.18, 0.18, 3, 0.04);
  const palangAtas = new THREE.Mesh(palangGeo, railMat);
  palangAtas.position.set(pagarStartX + panjangPalang / 2, tinggiPanggung + 1.35, pagarPanggungZ);
  palangAtas.castShadow = true;
  pagarPanggungGroup.add(palangAtas);

  const palangBawah = new THREE.Mesh(palangGeo, railMat);
  palangBawah.position.set(pagarStartX + panjangPalang / 2, tinggiPanggung + 0.28, pagarPanggungZ);
  palangBawah.castShadow = true;
  pagarPanggungGroup.add(palangBawah);

  const jumlahTiang = 11;
  const tiangKecilGeo = new RoundedBoxGeometry(0.16, 1.35, 0.16, 3, 0.04);
  const jarakTiang = (panjangPalang - 1.6) / (jumlahTiang - 1);
  for (let i = 0; i < jumlahTiang; i++) {
    const tiang = new THREE.Mesh(tiangKecilGeo, railMat);
    const posX = pagarStartX + 0.80 + i * jarakTiang;
    tiang.position.set(posX, tinggiPanggung + 0.675, pagarPanggungZ);
    tiang.castShadow = true;
    pagarPanggungGroup.add(tiang);
  }

  panggungGroup.add(pagarPanggungGroup);

  scene.add(panggungGroup);



  // 4c. Jendela bertirai di dinding kiri bagian art corner (window.glb)
  gltfLoader.load('../../template/bbl/room/window.glb', (gltf) => {
    const win = gltf.scene;
    const warnaWin = {
      lambert2: 0xE4BEAE, // batang gorden -> krem kayu
      lambert3: 0x89C7E7, // gorden -> biru langit Bubbles
      lambert7: 0xFFF7EC, // kusen dalam -> krem putih
      blinn1:   0xFFFFFF, // kusen luar -> putih bersih
    };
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
    win.scale.setScalar(5.1 / (rawSize.y || 1));
    win.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(win);
    const center = box.getCenter(new THREE.Vector3());
    win.position.set(-0.08 - box.min.x, 4.4 - box.min.y, 14.5 - center.z);
    scene.add(win);
  });

  // 4d. Window frame + blind di sebelah kasur pada dinding belakang loft (window_frame.glb + window_blind_-_3mb.glb)
  const jendelaLoftX = 15.6;
  gltfLoader.load('../../template/bbl/room/window_frame.glb', (gltf) => {
    const winFrame = gltf.scene;
    winFrame.traverse((child) => {
      if (child.isMesh && child.material) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.material = child.material.clone();
        const isGlass = child.name.includes('1121');
        if (isGlass) {
          child.material.color.setHex(0xDFF2FF);
          child.material.transparent = true;
          child.material.opacity = 0.22;
          child.material.roughness = 0.1;
        } else {
          child.material.color.setHex(0xFFF7EC);
          child.material.roughness = 0.78;
        }
      }
    });

    const rawBox = new THREE.Box3().setFromObject(winFrame);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    winFrame.scale.setScalar(4.4 / (rawSize.y || 1));
    winFrame.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(winFrame);
    const center = box.getCenter(new THREE.Vector3());
    winFrame.position.set(jendelaLoftX - center.x, 6.5 - box.min.y, -0.06 - box.min.z);
    panggungGroup.add(winFrame);
  });

  gltfLoader.load('../../template/bbl/room/window_blind_-_3mb.glb', (gltf) => {
    const blind = gltf.scene;
    blind.traverse((child) => {
      if (child.isMesh && child.material) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.material = child.material.clone();
        child.material.color.setHex(0xFFFDF7);
        child.material.roughness = 0.82;
      }
    });

    const rawBox = new THREE.Box3().setFromObject(blind);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    blind.scale.setScalar(3.5 / (rawSize.y || 1));
    blind.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(blind);
    const center = box.getCenter(new THREE.Vector3());
    blind.position.set(jendelaLoftX - center.x, 7.15 - box.min.y, 0.18 - box.min.z);
    panggungGroup.add(blind);
  });

  // 4e. Stuffed animals tersebar di kamar
  // Gajah duduk di atas selimut kasur awan (loft)

  function buatWallPanel() {
    const panelGroup = new THREE.Group();
    const matLis = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.78 });
    const matIsi = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.85 });

    const tinggiRailLoftY = tinggiPanggung + 2.55;
    const tinggiRailBawahY = 3.25;

    function tambahPanelBelakang(startX, width, baseY, railY, count) {
      const backingH = railY - baseY;
      const backing = new THREE.Mesh(new THREE.BoxGeometry(width, backingH, 0.025), matLis);
      backing.position.set(startX + width / 2, baseY + backingH / 2, 0.0125);
      panelGroup.add(backing);

      const rail = new THREE.Mesh(new RoundedBoxGeometry(width, 0.15, 0.14, 2, 0.03), matLis);
      rail.position.set(startX + width / 2, railY, 0.05);
      panelGroup.add(rail);

      const base = new THREE.Mesh(new RoundedBoxGeometry(width, 0.22, 0.12, 2, 0.03), matLis);
      base.position.set(startX + width / 2, baseY + 0.11, 0.04);
      panelGroup.add(base);

      const slotW = width / count;
      const panelH = (railY - 0.20) - (baseY + 0.34);
      const centerY = (baseY + 0.34) + panelH / 2;

      for (let i = 0; i < count; i++) {
        const cx = startX + slotW * (i + 0.5);
        const pw = slotW - 0.55;
        const bingkai = new THREE.Mesh(new RoundedBoxGeometry(pw, panelH, 0.06, 2, 0.025), matLis);
        bingkai.position.set(cx, centerY, 0.032);
        panelGroup.add(bingkai);

        const isi = new THREE.Mesh(new RoundedBoxGeometry(pw - 0.24, panelH - 0.24, 0.07, 2, 0.02), matIsi);
        isi.position.set(cx, centerY, 0.038);
        panelGroup.add(isi);
      }
    }

    function tambahPanelKiri(startZ, depth, baseY, railY, count) {
      const backingH = railY - baseY;
      const backing = new THREE.Mesh(new THREE.BoxGeometry(0.025, backingH, depth), matLis);
      backing.position.set(0.0125, baseY + backingH / 2, startZ + depth / 2);
      panelGroup.add(backing);

      const rail = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.15, depth, 2, 0.03), matLis);
      rail.position.set(0.05, railY, startZ + depth / 2);
      panelGroup.add(rail);

      const base = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.22, depth, 2, 0.03), matLis);
      base.position.set(0.04, baseY + 0.11, startZ + depth / 2);
      panelGroup.add(base);

      const slotD = depth / count;
      const panelH = (railY - 0.20) - (baseY + 0.34);
      const centerY = (baseY + 0.34) + panelH / 2;

      for (let i = 0; i < count; i++) {
        const cz = startZ + slotD * (i + 0.5);
        const pd = slotD - 0.55;
        const bingkai = new THREE.Mesh(new RoundedBoxGeometry(0.06, panelH, pd, 2, 0.025), matLis);
        bingkai.position.set(0.032, centerY, cz);
        panelGroup.add(bingkai);

        const isi = new THREE.Mesh(new RoundedBoxGeometry(0.07, panelH - 0.24, pd - 0.24, 2, 0.02), matIsi);
        isi.position.set(0.038, centerY, cz);
        panelGroup.add(isi);
      }
    }

    // Wall panel hanya di lantai bawah (sisi dinding kiri di depan loft)
    tambahPanelKiri(dalamPanggung, kedalaman - dalamPanggung, 0, tinggiRailBawahY, 4);

    panelGroup.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    return panelGroup;
  }

  scene.add(buatWallPanel());
}
