import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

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

function buatKarpetStarburstButtercup() {
  const karpet = new THREE.Group();
  const matLuar = new THREE.MeshStandardMaterial({ color: 0xFFF7EC, roughness: 0.92 });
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

export function loadSemuaFurnitur({ gltfLoader, room, katalog }) {
  const { lebar, kedalaman, permukaanLantai2: tinggiPanggung, batasDepanLantai2: dalamPanggung } = room;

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

  function buatKasurAwan() {
    const kasur = new THREE.Group();

    const matDipan = new THREE.MeshStandardMaterial({ color: 0xFFF7EC, roughness: 0.80 });
    const matKasur = new THREE.MeshStandardMaterial({ color: 0xF2F9FF, roughness: 0.88 });
    const matSelimut = new THREE.MeshStandardMaterial({ color: 0x89C7E7, roughness: 0.85 });
    const matBiruMuda = new THREE.MeshStandardMaterial({ color: 0xC4EBF1, roughness: 0.84 });
    const matKuningSoft = new THREE.MeshStandardMaterial({ color: 0xFFF39C, roughness: 0.85 });
    const matKuningCerah = new THREE.MeshStandardMaterial({ color: 0xF7DEA0, roughness: 0.72 });
    const matMata = new THREE.MeshStandardMaterial({ color: 0x2B253A, roughness: 0.30 });
    const matPutih = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.25 });
    const matPipi = new THREE.MeshStandardMaterial({ color: 0xFFE699, roughness: 0.82 });

    const kakiGeo = new THREE.SphereGeometry(0.32, 20, 16);
    const posisiKaki = [
      [-3.15, 0.22, -2.05],
      [3.15, 0.22, -2.05],
      [-3.15, 0.22, 2.05],
      [3.15, 0.22, 2.05],
    ];
    for (const [kx, ky, kz] of posisiKaki) {
      const kaki = new THREE.Mesh(kakiGeo, matDipan);
      kaki.scale.set(1.0, 0.72, 1.0);
      kaki.position.set(kx, ky, kz);
      kasur.add(kaki);
    }

    const dipan = new THREE.Mesh(new RoundedBoxGeometry(7.5, 0.65, 5.1, 4, 0.24), matDipan);
    dipan.position.set(0, 0.62, 0);
    kasur.add(dipan);

    const papanHeadboard = new THREE.Mesh(new RoundedBoxGeometry(0.65, 1.85, 5.1, 4, 0.24), matDipan);
    papanHeadboard.position.set(-3.42, 1.40, 0);
    kasur.add(papanHeadboard);

    const gumpalanAwan = [
      { r: 1.22, y: 2.72, z: 0.00 },
      { r: 0.96, y: 2.50, z: -1.25 },
      { r: 0.96, y: 2.50, z: 1.25 },
      { r: 0.76, y: 2.12, z: -2.08 },
      { r: 0.76, y: 2.12, z: 2.08 },
    ];
    for (const g of gumpalanAwan) {
      const awan = new THREE.Mesh(new THREE.SphereGeometry(g.r, 28, 22), matDipan);
      awan.scale.set(0.46, 1.0, 1.0);
      awan.position.set(-3.42, g.y, g.z);
      kasur.add(awan);
    }

    const papanFootboard = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.92, 5.1, 4, 0.20), matDipan);
    papanFootboard.position.set(3.52, 0.96, 0);
    kasur.add(papanFootboard);

    const lekukFoot = [
      { r: 0.48, y: 1.38, z: 0.00 },
      { r: 0.38, y: 1.30, z: -1.35 },
      { r: 0.38, y: 1.30, z: 1.35 },
    ];
    for (const f of lekukFoot) {
      const bump = new THREE.Mesh(new THREE.SphereGeometry(f.r, 20, 16), matDipan);
      bump.scale.set(0.55, 0.75, 1.2);
      bump.position.set(3.52, f.y, f.z);
      kasur.add(bump);
    }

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

    const gelembungList = [
      { x: 0.35, z: -1.25, r: 0.30, mat: matBiruMuda },
      { x: 1.45, z: -0.55, r: 0.24, mat: matKuningSoft },
      { x: 2.25, z: 1.15, r: 0.32, mat: matBiruMuda },
      { x: 0.70, z: 1.40, r: 0.22, mat: matKuningSoft },
      { x: 2.35, z: -1.35, r: 0.20, mat: matBiruMuda },
      { x: 1.55, z: 0.65, r: 0.18, mat: matPutih },
    ];
    for (const b of gelembungList) {
      const bubble = new THREE.Mesh(new THREE.SphereGeometry(b.r, 18, 14), b.mat);
      bubble.scale.set(1.0, 0.22, 1.0);
      bubble.position.set(b.x, 1.52, b.z);
      kasur.add(bubble);
    }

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

  const kasurAwan = buatKasurAwan();
  kasurAwan.scale.setScalar(0.86);
  kasurAwan.rotation.y = 0;
  kasurAwan.position.set(15.65, tinggiPanggung, 2.95);
  katalog.registerVariant('kasur', 'Kasur', 'bubbles', 'Bubbles', kasurAwan, { keepLocalPos: true });

  // Varian Kasur Blossom (kids_bedroom.glb)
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
      }
    });
    bed.rotation.y = Math.PI / 2;
    bed.updateMatrixWorld(true);
    const rawSize = new THREE.Box3().setFromObject(bed).getSize(new THREE.Vector3());
    const sx = 6.2 / (rawSize.x || 1);
    const sz = 4.4 / (rawSize.z || 1);
    bed.scale.set(sx, (sx + sz) * 0.5, sz);
    bed.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(bed);
    const center = box.getCenter(new THREE.Vector3());
    bed.position.set(15.65 - center.x, tinggiPanggung - box.min.y, 2.95 - center.z);
    katalog.registerVariant('kasur', 'Kasur', 'blossom', 'Blossom', bed, { keepLocalPos: true });
  });

  // Varian Kasur Buttercup (single_bed.glb)
  gltfLoader.load('../../template/furniture_pack/models/gltf_format/single_bed.glb', (gltf) => {
    const bed = gltf.scene;
    const warnaBtc = {
      'Material.019': 0x6ab089,
      'Material.007': 0xb8e6b8,
      'Material.003': 0xE4BEAE,
      'Material.004': 0xE4BEAE,
      'Material.005': 0xD4AC96,
    };
    bed.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;
      if (child.material && warnaBtc[child.material.name]) {
        child.material = child.material.clone();
        child.material.color.setHex(warnaBtc[child.material.name]);
        child.material.roughness = 0.82;
      }
    });
    bed.scale.setScalar(5.0);
    bed.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(bed);
    const center = box.getCenter(new THREE.Vector3());
    bed.position.set(15.65 - center.x, tinggiPanggung - box.min.y, 2.95 - center.z);
    katalog.registerVariant('kasur', 'Kasur', 'buttercup', 'Buttercup', bed, { keepLocalPos: true });
  });

  // Karpet awan empuk di lantai utama
  function buatKarpetAwan() {
    const karpet = new THREE.Group();

    const matLuar = new THREE.MeshStandardMaterial({ color: 0xFFF7EC, roughness: 0.92 });
    const matDalam = new THREE.MeshStandardMaterial({ color: 0xC4EBF1, roughness: 0.92 });
    const matAksen = new THREE.MeshStandardMaterial({ color: 0xFFF39C, roughness: 0.90 });

    // Lapisan dasar karpet berbentuk awan (gabungan silinder pipih lembut)
    const gumpalan = [
      { x: 0.0, z: 0.0, r: 3.1 },
      { x: -2.4, z: 0.2, r: 2.2 },
      { x: 2.4, z: 0.2, r: 2.2 },
      { x: -1.4, z: -1.5, r: 2.0 },
      { x: 1.4, z: -1.5, r: 2.0 },
      { x: -1.3, z: 1.6, r: 1.9 },
      { x: 1.3, z: 1.6, r: 1.9 },
    ];

    for (const g of gumpalan) {
      const luar = new THREE.Mesh(new THREE.CylinderGeometry(g.r, g.r + 0.06, 0.08, 32), matLuar);
      luar.position.set(g.x, 0.04, g.z);
      karpet.add(luar);

      const dalam = new THREE.Mesh(new THREE.CylinderGeometry(g.r * 0.80, g.r * 0.80, 0.04, 32), matDalam);
      dalam.position.set(g.x, 0.085, g.z);
      karpet.add(dalam);
    }

    // Aksen bintang kuning kecil di tengah karpet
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

  const karpetAwan = buatKarpetAwan();
  karpetAwan.scale.set(0.78, 1.0, 0.82);
  karpetAwan.position.set(15.0, tinggiPanggung, 4.45);
  katalog.registerVariant('karpet', 'Karpet', 'bubbles', 'Bubbles', karpetAwan, { keepLocalPos: true });

  // Varian Karpet Blossom (rugs_pack.glb)
  gltfLoader.load('../../template/rugs_pack.glb', (gltf) => {
    const rugs = gltf.scene;
    const yangDihapus = [];
    rugs.traverse((child) => {
      if (child.name.startsWith('Round')) yangDihapus.push(child);
      else if (child.isMesh) child.receiveShadow = true;
    });
    yangDihapus.forEach((node) => node.parent?.remove(node));
    const rawSize = new THREE.Box3().setFromObject(rugs).getSize(new THREE.Vector3());
    const rsx = 7.4 / (rawSize.x || 1);
    const rsz = 5.4 / (rawSize.z || 1);
    rugs.scale.set(rsx, Math.min(rsx, rsz), rsz);
    rugs.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(rugs);
    const center = box.getCenter(new THREE.Vector3());
    rugs.position.set(15.0 - center.x, tinggiPanggung - box.min.y, 4.45 - center.z);
    katalog.registerVariant('karpet', 'Karpet', 'blossom', 'Blossom', rugs, { keepLocalPos: true });
  });

  // Varian Karpet Buttercup (starburst hijau)
  const karpetBtc = buatKarpetStarburstButtercup();
  karpetBtc.scale.set(1.75, 1.0, 1.75);
  karpetBtc.position.set(15.0, tinggiPanggung, 4.45);
  katalog.registerVariant('karpet', 'Karpet', 'buttercup', 'Buttercup', karpetBtc, { keepLocalPos: true });

  // Helper geometri hati 3D empuk untuk aksen vanity & kursi
  function buatGeometriHati(skala = 1, tebal = 0.14) {
    const s = new THREE.Shape();
    s.moveTo(0, -0.55 * skala);
    s.bezierCurveTo(0.65 * skala, -0.10 * skala, 0.75 * skala, 0.55 * skala, 0.32 * skala, 0.58 * skala);
    s.bezierCurveTo(0.12 * skala, 0.60 * skala, 0.00, 0.40 * skala, 0.00, 0.32 * skala);
    s.bezierCurveTo(0.00, 0.40 * skala, -0.12 * skala, 0.60 * skala, -0.32 * skala, 0.58 * skala);
    s.bezierCurveTo(-0.75 * skala, 0.55 * skala, -0.65 * skala, -0.10 * skala, 0.00, -0.55 * skala);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: tebal,
      bevelEnabled: true,
      bevelThickness: 0.04 * skala,
      bevelSize: 0.035 * skala,
      bevelSegments: 3,
    });
    geo.center();
    return geo;
  }

  // Helper sayap malaikat berlapis bulu empuk (sisi = -1 kiri, +1 kanan)
  function buatSayapMalaikat(sisi, matUtama, matBulu, skala = 1) {
    const sayap = new THREE.Group();
    const buluUtama = [
      { x: 0.35, y: 0.42, rx: 0.62, ry: 0.22, rz: -0.28 },
      { x: 0.56, y: 0.22, rx: 0.72, ry: 0.21, rz: -0.52 },
      { x: 0.62, y: -0.02, rx: 0.70, ry: 0.20, rz: -0.78 },
      { x: 0.54, y: -0.26, rx: 0.64, ry: 0.19, rz: -1.00 },
      { x: 0.42, y: -0.48, rx: 0.56, ry: 0.17, rz: -1.18 },
      { x: 0.28, y: -0.66, rx: 0.46, ry: 0.15, rz: -1.32 },
    ];
    const buluDalam = [
      { x: 0.22, y: 0.22, rx: 0.44, ry: 0.17, rz: -0.40 },
      { x: 0.32, y: 0.00, rx: 0.45, ry: 0.16, rz: -0.68 },
      { x: 0.28, y: -0.22, rx: 0.40, ry: 0.15, rz: -0.92 },
    ];

    const sphereGeo = new THREE.SphereGeometry(1, 18, 14);
    for (const b of buluUtama) {
      const m = new THREE.Mesh(sphereGeo, matUtama);
      m.scale.set(b.rx * skala, b.ry * skala, 0.14 * skala);
      m.position.set(sisi * b.x * skala, b.y * skala, 0);
      m.rotation.z = sisi * b.rz;
      sayap.add(m);
    }
    for (const b of buluDalam) {
      const m = new THREE.Mesh(sphereGeo, matBulu);
      m.scale.set(b.rx * skala, b.ry * skala, 0.15 * skala);
      m.position.set(sisi * b.x * skala, b.y * skala, 0.05 * skala);
      m.rotation.z = sisi * b.rz;
      sayap.add(m);
    }
    return sayap;
  }

  // Vanity sayap malaikat & hati bergaya Bubbles (biru langit, krem-putih, kuning emas)
  function buatVanityPastel() {
    const vanity = new THREE.Group();
    const matCream = new THREE.MeshStandardMaterial({ color: 0xFFF7EC, roughness: 0.78 });
    const matCreamWarm = new THREE.MeshStandardMaterial({ color: 0xF5E7D2, roughness: 0.80 });
    const matBiru = new THREE.MeshStandardMaterial({ color: 0x89C7E7, roughness: 0.70 });
    const matBiruMuda = new THREE.MeshStandardMaterial({ color: 0xADD8E5, roughness: 0.75 });
    const matKuningSoft = new THREE.MeshStandardMaterial({ color: 0xFFF39C, roughness: 0.78 });
    const matGold = new THREE.MeshStandardMaterial({ color: 0xF7DEA0, roughness: 0.42, metalness: 0.22 });
    const matMirror = new THREE.MeshStandardMaterial({
      color: 0xE6F6FF,
      roughness: 0.10,
      metalness: 0.28,
    });

    // Permukaan meja atas (biru langit Bubbles)
    const top = new THREE.Mesh(new RoundedBoxGeometry(4.45, 0.24, 1.56, 4, 0.10), matBiru);
    top.position.set(0, 1.62, 0.12);
    vanity.add(top);

    // 2 kabinet laci kiri & kanan + kaki melengkung
    const hatiKecilGeo = buatGeometriHati(0.24, 0.07);
    for (const sisi of [-1, 1]) {
      const px = sisi * 1.46;

      // Badan kabinet krem-putih
      const kabinet = new THREE.Mesh(new RoundedBoxGeometry(1.26, 1.18, 1.32, 4, 0.10), matCream);
      kabinet.position.set(px, 0.94, 0.08);
      vanity.add(kabinet);

      // Apron bawah kabinet biru lembut
      const apron = new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.18, 1.18, 3, 0.08), matBiru);
      apron.position.set(px, 0.34, 0.08);
      vanity.add(apron);

      // Laci atas (biru Bubbles + aksen bunga/rosette & daun krem)
      const laciAtas = new THREE.Mesh(new RoundedBoxGeometry(1.02, 0.44, 0.12, 3, 0.05), matBiru);
      laciAtas.position.set(px, 1.24, 0.74);
      vanity.add(laciAtas);

      const bungaTengah = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), matKuningSoft);
      bungaTengah.scale.set(1.0, 1.0, 0.55);
      bungaTengah.position.set(px, 1.24, 0.82);
      vanity.add(bungaTengah);

      for (const ds of [-1, 1]) {
        const daun = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 10), matCream);
        daun.scale.set(1.3, 0.65, 0.45);
        daun.rotation.z = ds * 0.28;
        daun.position.set(px + ds * 0.20, 1.20, 0.81);
        vanity.add(daun);
      }

      // Laci bawah (krem-putih berbingkai biru muda + kenop hati emas)
      const bingkaiBawah = new THREE.Mesh(new RoundedBoxGeometry(1.04, 0.46, 0.10, 3, 0.05), matBiruMuda);
      bingkaiBawah.position.set(px, 0.66, 0.73);
      vanity.add(bingkaiBawah);

      const laciBawah = new THREE.Mesh(new RoundedBoxGeometry(0.90, 0.34, 0.12, 3, 0.04), matCream);
      laciBawah.position.set(px, 0.66, 0.76);
      vanity.add(laciBawah);

      const kenopBawah = new THREE.Mesh(hatiKecilGeo, matGold);
      kenopBawah.position.set(px, 0.66, 0.84);
      vanity.add(kenopBawah);

      // 4 kaki cabriole kecil per kabinet
      for (const lx of [-0.46, 0.46]) {
        for (const lz of [-0.46, 0.46]) {
          const kakiAtas = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.34, 12), matCream);
          kakiAtas.position.set(px + lx, 0.22, 0.08 + lz);
          kakiAtas.rotation.z = -Math.sign(lx) * 0.14;
          vanity.add(kakiAtas);

          const ujungKaki = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), matCreamWarm);
          ujungKaki.position.set(px + lx * 1.08, 0.09, 0.08 + lz * 1.05);
          vanity.add(ujungKaki);
        }
      }
    }

    // Laci tengah krem-putih + kenop hati emas (ruang bawah terbuka untuk kursi)
    const laciTengahBox = new THREE.Mesh(new RoundedBoxGeometry(1.66, 0.42, 1.24, 3, 0.08), matCream);
    laciTengahBox.position.set(0, 1.32, 0.08);
    vanity.add(laciTengahBox);

    const laciTengahDepan = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.30, 0.10, 3, 0.04), matKuningSoft);
    laciTengahDepan.position.set(0, 1.32, 0.72);
    vanity.add(laciTengahDepan);

    const kenopTengah = new THREE.Mesh(hatiKecilGeo, matGold);
    kenopTengah.position.set(0, 1.32, 0.80);
    vanity.add(kenopTengah);

    // Palang penyangga belakang bawah
    const palangBelakang = new THREE.Mesh(new RoundedBoxGeometry(1.80, 0.14, 0.14, 2, 0.04), matCreamWarm);
    palangBelakang.position.set(0, 0.62, -0.36);
    vanity.add(palangBelakang);

    // --- CERMIN OVAL SAYAP MALAIKAT ---
    const mirrorY = 2.98;
    const mirrorZ = -0.18;

    // Dudukan bawah cermin + 2 lengkungan scroll kiri-kanan
    const alasCermin = new THREE.Mesh(new RoundedBoxGeometry(2.15, 0.18, 0.28, 3, 0.07), matBiru);
    alasCermin.position.set(0, 1.80, mirrorZ);
    vanity.add(alasCermin);

    for (const sisi of [-1, 1]) {
      const scroll = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.085, 12, 24, Math.PI * 1.45), matBiru);
      scroll.position.set(sisi * 0.96, 2.08, mirrorZ + 0.04);
      scroll.rotation.z = sisi === 1 ? -0.4 : Math.PI - 0.9;
      vanity.add(scroll);
    }

    // Bingkai oval biru langit + lis dalam krem + kaca mengilap
    const mirrorRing = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.14, 16, 48), matBiru);
    mirrorRing.scale.set(0.92, 1.18, 0.75);
    mirrorRing.position.set(0, mirrorY, mirrorZ);
    vanity.add(mirrorRing);

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.045, 12, 48), matCream);
    innerRing.scale.set(0.92, 1.18, 0.8);
    innerRing.position.set(0, mirrorY, mirrorZ + 0.06);
    vanity.add(innerRing);

    const mirrorGlass = new THREE.Mesh(new THREE.CircleGeometry(0.84, 48), matMirror);
    mirrorGlass.scale.set(0.92, 1.18, 1);
    mirrorGlass.position.set(0, mirrorY, mirrorZ + 0.05);
    vanity.add(mirrorGlass);

    // Sayap malaikat besar kiri & kanan cermin
    for (const sisi of [-1, 1]) {
      const sayapBesar = buatSayapMalaikat(sisi, matCream, matCreamWarm, 1.15);
      sayapBesar.position.set(sisi * 0.92, mirrorY + 0.08, mirrorZ - 0.06);
      vanity.add(sayapBesar);

      // Hati emas mungil di samping oval cermin
      const hatiSamping = new THREE.Mesh(buatGeometriHati(0.22, 0.07), matGold);
      hatiSamping.position.set(sisi * 0.90, mirrorY - 0.04, mirrorZ + 0.12);
      vanity.add(hatiSamping);
    }

    // Mahkota hati + sayap mini di puncak atas cermin
    const hatiAtasLuar = new THREE.Mesh(buatGeometriHati(0.46, 0.10), matGold);
    hatiAtasLuar.position.set(0, mirrorY + 1.24, mirrorZ + 0.05);
    vanity.add(hatiAtasLuar);

    const hatiAtasDalam = new THREE.Mesh(buatGeometriHati(0.32, 0.12), matBiru);
    hatiAtasDalam.position.set(0, mirrorY + 1.24, mirrorZ + 0.08);
    vanity.add(hatiAtasDalam);

    for (const sisi of [-1, 1]) {
      const sayapAtas = buatSayapMalaikat(sisi, matCream, matCreamWarm, 0.45);
      sayapAtas.position.set(sisi * 0.28, mirrorY + 1.12, mirrorZ + 0.02);
      sayapAtas.rotation.z = sisi * 0.42;
      vanity.add(sayapAtas);

      const sayapBawah = buatSayapMalaikat(sisi, matCream, matCreamWarm, 0.34);
      sayapBawah.position.set(sisi * 0.22, mirrorY - 1.06, mirrorZ + 0.08);
      sayapBawah.rotation.z = sisi * 0.65;
      vanity.add(sayapBawah);
    }

    // Hati emas di bagian bawah tengah cermin
    const hatiBawah = new THREE.Mesh(buatGeometriHati(0.32, 0.09), matGold);
    hatiBawah.position.set(0, mirrorY - 1.10, mirrorZ + 0.12);
    vanity.add(hatiBawah);

    vanity.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return vanity;
  }

  // Kursi vanity serasi bergaya Bubbles (dudukan empuk biru + sandaran hati krem & emas)
  function buatKursiVanity() {
    const kursi = new THREE.Group();
    const matCream = new THREE.MeshStandardMaterial({ color: 0xFFF7EC, roughness: 0.78 });
    const matBiru = new THREE.MeshStandardMaterial({ color: 0x89C7E7, roughness: 0.75 });
    const matKuningSoft = new THREE.MeshStandardMaterial({ color: 0xFFF39C, roughness: 0.78 });
    const matGold = new THREE.MeshStandardMaterial({ color: 0xF7DEA0, roughness: 0.42, metalness: 0.22 });

    // 4 kaki kursi melengkung
    const sudutKaki = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
    for (const a of sudutKaki) {
      const kaki = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.92, 12), matCream);
      kaki.position.set(Math.cos(a) * 0.46, 0.46, Math.sin(a) * 0.46);
      kaki.rotation.z = -Math.cos(a) * 0.10;
      kaki.rotation.x = Math.sin(a) * 0.10;
      kursi.add(kaki);

      const sepatu = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), matGold);
      sepatu.position.set(Math.cos(a) * 0.50, 0.06, Math.sin(a) * 0.50);
      kursi.add(sepatu);
    }

    // Ring dudukan krem + bantalan bulat biru Bubbles + lis kuning pastel
    const rangkaDuduk = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.60, 0.16, 28), matCream);
    rangkaDuduk.position.set(0, 0.92, 0);
    kursi.add(rangkaDuduk);

    const bantalDuduk = new THREE.Mesh(new THREE.CylinderGeometry(0.60, 0.62, 0.22, 28), matBiru);
    bantalDuduk.position.set(0, 1.08, 0);
    kursi.add(bantalDuduk);

    const lisDuduk = new THREE.Mesh(new THREE.TorusGeometry(0.61, 0.045, 12, 32), matKuningSoft);
    lisDuduk.rotation.x = Math.PI / 2;
    lisDuduk.position.set(0, 1.00, 0);
    kursi.add(lisDuduk);

    // Sandaran rendah berbentuk hati empuk
    const tiangSandaran = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.75, 12), matCream);
    tiangSandaran.position.set(0, 1.38, -0.54);
    tiangSandaran.rotation.x = -0.15;
    kursi.add(tiangSandaran);

    const sandaranLuar = new THREE.Mesh(buatGeometriHati(0.85, 0.14), matCream);
    sandaranLuar.position.set(0, 1.82, -0.60);
    sandaranLuar.rotation.x = -0.12;
    kursi.add(sandaranLuar);

    const sandaranBantal = new THREE.Mesh(buatGeometriHati(0.66, 0.16), matBiru);
    sandaranBantal.position.set(0, 1.82, -0.57);
    sandaranBantal.rotation.x = -0.12;
    kursi.add(sandaranBantal);

    const aksenEmas = new THREE.Mesh(buatGeometriHati(0.20, 0.08), matGold);
    aksenEmas.position.set(0, 2.26, -0.62);
    kursi.add(aksenEmas);

    kursi.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return kursi;
  }

  const vanityPastel = buatVanityPastel();
  vanityPastel.position.set(11.65, tinggiPanggung, 4);
  vanityPastel.rotation.y = -Math.PI / 2;
  katalog.registerBoxItem('Meja Rias', vanityPastel, { keepLocalPos: true });

  const kursiVanity = buatKursiVanity();
  kursiVanity.position.set(10, tinggiPanggung, 4);
  kursiVanity.rotation.y = Math.PI / 2;
  katalog.registerBoxItem('Kursi Rias', kursiVanity, { keepLocalPos: true });

  // Muat wardrobe & cermin di sudut kiri-belakang loft (seberang kasur)

  function muatModelLoft(file, targetHeight, rotY, alignFn, label) {
    gltfLoader.load(file, (gltf) => {
      const model = gltf.scene;
      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      const rawBox = new THREE.Box3().setFromObject(model);
      const rawSize = rawBox.getSize(new THREE.Vector3());
      const scale = targetHeight / (rawSize.y || 1);
      model.scale.setScalar(scale);
      model.rotation.y = rotY;
      model.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      alignFn(model, box, center);
      katalog.registerBoxItem(label || 'Furnitur', model, { keepLocalPos: true });
    });
  }

  // Bedside table di kiri vanity, dekat back wall loft.
  gltfLoader.load('../../template/bbl/room/heaps_and_woods_zoe_bedside_table.glb', (gltf) => {
    const table = gltf.scene;
    table.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          child.material = child.material.clone();
          child.material.map = null;
          const materialName = (child.material.name || '').toLowerCase();
          if (materialName.includes('wood') || materialName.includes('veneer')) {
            child.material.color.setHex(0xE4BEAE);
          } else if (materialName.includes('wicker')) {
            child.material.color.setHex(0xFFF7EC);
          } else {
            child.material.color.setHex(0xC4EBF1);
          }
          child.material.roughness = 0.78;
          child.material.needsUpdate = true;
        }
      }
    });

    const rawBox = new THREE.Box3().setFromObject(table);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    table.scale.setScalar(1.55 / (rawSize.y || 1));
    table.rotation.y = Math.PI / 2;
    table.updateMatrixWorld(true);

    const tableBox = new THREE.Box3().setFromObject(table);
    const tableCenter = tableBox.getCenter(new THREE.Vector3());
    table.position.set(11.45 - tableCenter.x, tinggiPanggung - tableBox.min.y, 0.95 - tableCenter.z);
    table.updateMatrixWorld(true);
    katalog.registerBoxItem('Nakas', table, { keepLocalPos: true });

    const placedTableBox = new THREE.Box3().setFromObject(table);
    gltfLoader.load('../../template/bbl/room/moon_lamp.glb', (lampGltf) => {
      const lamp = lampGltf.scene;
      lamp.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          if (child.material) {
            child.material = child.material.clone();
            const materialName = (child.material.name || '').toLowerCase();
            if (materialName.includes('wood')) {
              child.material.map = null;
              child.material.color.setHex(0xE4BEAE);
              child.material.roughness = 0.82;
            } else {
              child.material.map = null;
              child.material.color.setHex(0xC4EBF1);
              child.material.emissive.setHex(0x89C7E7);
              child.material.emissiveIntensity = 0.65;
              child.material.roughness = 0.45;
            }
            child.material.needsUpdate = true;
          }
        }
      });

      const lampRawBox = new THREE.Box3().setFromObject(lamp);
      const lampRawSize = lampRawBox.getSize(new THREE.Vector3());
      lamp.scale.setScalar(0.72 / (lampRawSize.y || 1));
      lamp.updateMatrixWorld(true);
      const lampBox = new THREE.Box3().setFromObject(lamp);
      const lampCenter = lampBox.getCenter(new THREE.Vector3());
      lamp.position.set(
        11.45 - lampCenter.x,
        placedTableBox.max.y - lampBox.min.y,
        0.95 - lampCenter.z
      );
      lamp.updateMatrixWorld(true);
      katalog.registerBoxItem('Lampu Bulan', lamp, { keepLocalPos: true });
    });
  });

  // wardrobe 1
  const warnaChildrenWardrobe = {
    vray_shelf: 0xFFF7EC, // rak utama rumah-rumahan -> krem-putih (sama dengan first_wardrobe)
    'vray_18_-_Default345': 0xFFF7EC, // badan & laci bawah -> krem-putih (sama dengan first_wardrobe)
    'vray_02_-_Default345': 0xFFF7EC, // detail badan lemari -> krem-putih
    'vray_04_-_Default5467': 0xFFF7EC, // kaki/hanger -> krem-putih
    'vray_17_-_Default': 0xFFF39C, // aksen kuning pastel
    vray_Material_167: 0xADD8E5, // kotak/keranjang -> biru muda
    vray_Material_167_0: 0xFFF39C, // kotak/keranjang -> kuning pastel
    vray_Material_2143575057: 0xC4EBF1, // aksen biru es
    Line001__0: 0xE4BEAE, // gantungan/tiang
    vray_Farb: 0x89C7E7, // mainan/aksen biru Bubbles
    vray_Farb254: 0xF7DEA0, // mainan/aksen kuning cerah
    vray_dress1: 0x89C7E7, // dress gantung -> biru Bubbles
    vray_Fabric4173287: 0xFFF39C, // baju gantung -> kuning pastel
    vray_Fabric4241: 0xADD8E5, // baju gantung -> biru muda
    vray_Fabric256: 0xFFF39C, // baju gantung -> kuning pastel lembut
    vray_Fabric417: 0xC4EBF1, // baju/kain -> biru es
    vray_Fabric41732: 0xF7DEA0, // aksen kain -> kuning cerah
    vray_Fabric4242: 0x89C7E7, // kain -> biru Bubbles
    vray_Fabric4242665: 0xFFF39C, // kain -> kuning pastel
    vray_Fabric2: 0xADD8E5, // kain -> biru muda
    vray_Fabric2_0: 0xADD8E5, // kain -> biru muda pastel
    vray_Fabric22: 0xC4EBF1, // kain -> biru es
    vray_Fabric2222: 0xFFF7EC, // kain -> krem putih
    vray_Fabric25634: 0x89C7E7, // kain -> biru Bubbles
    vray_Fabric259: 0xFFF39C, // kain -> kuning pastel
    vray_Fabric259_0: 0xADD8E5, // kain -> biru muda
    vray_linens: 0xFFF7EC, // lipatan baju -> krem putih
    vray_linens_0: 0xC4EBF1, // lipatan baju -> biru es
    vray_linens5: 0xFFF39C, // lipatan baju -> kuning pastel
    vray_vray_White_bottom: 0xFFFBF2, // bagian bawah putih hangat
    vray_vray_White_fabric: 0xFFFFFF, // kain putih bersih
    vray_vray_Black_fabric: 0x5A7EA8, // kain biru tua lembut
    vray_vray_Fibers: 0xE4BEAE, // keranjang anyaman krem kayu
    vray_vray_Plastic: 0xF7DEA0, // aksen plastik kuning cerah
    Kedi2_Slot_4: 0x2B253A, // mata boneka kucing
    Kedi2_Slot_4_0: 0x2B253A, // detail boneka kucing
    vray__null: 0xFFF7EC,
  };

  muatModelLoft('../../template/bbl/room/childrens_wardrobe.glb', 4.6, Math.PI / 2, (model, box, center) => {
    model.traverse((child) => {
      if (child.isMesh && child.material) {
        const hex = warnaChildrenWardrobe[child.material.name];
        if (hex !== undefined) {
          child.material.color.setHex(hex);
          child.material.roughness = 0.80;
        }
      }
    });
    model.position.set(0.25 - box.min.x, tinggiPanggung - box.min.y, 5.05 - center.z);
  }, 'Lemari Rak');

  // wardrobe 2
  muatModelLoft('../../template/bbl/room/first_wardrobe.glb', 4.0, 0, (model, box, center) => {
    model.position.set(6.35 - center.x, tinggiPanggung - box.min.y, 0.25 - box.min.z);
    model.updateMatrixWorld(true);

    const worldBox = new THREE.Box3().setFromObject(model);
    const worldSize = worldBox.getSize(new THREE.Vector3());
    const tmpPos = new THREE.Vector3();
    const tmpCol = new THREE.Color();

    model.traverse((child) => {
      if (child.isMesh && child.geometry) {
        const geo = child.geometry.clone();
        const posAttr = geo.attributes.position;
        const colors = new Float32Array(posAttr.count * 3);

        for (let i = 0; i < posAttr.count; i++) {
          tmpPos.fromBufferAttribute(posAttr, i).applyMatrix4(child.matrixWorld);
          const nx = (tmpPos.x - worldBox.min.x) / (worldSize.x || 1);
          const ny = (tmpPos.y - worldBox.min.y) / (worldSize.y || 1);
          const nz = (tmpPos.z - worldBox.min.z) / (worldSize.z || 1);

          let hex;
          if (ny > 0.91 || ny < 0.05 || nx < 0.045 || nx > 0.955 || nz < 0.14) {
            // Rangka luar lemari -> krem-putih bersih
            hex = 0xFFF7EC;
          } else if (nz > 0.72 && (nx < 0.34 || nx > 0.56)) {
            // Pintu geser kiri & kanan -> biru langit Bubbles
            hex = 0x89C7E7;
          } else if (ny > 0.74) {
            // Lipatan baju & rak atas -> kuning pastel & krem kayu
            hex = ny > 0.80 ? 0xFFF39C : 0xE4BEAE;
          } else if (ny > 0.30) {
            // Baju gantung di tengah -> warna-warni pastel berbeda tiap baju
            if (nx < 0.39) hex = 0xF7DEA0;
            else if (nx < 0.48) hex = 0x89C7E7;
            else hex = 0xC4EBF1;
          } else {
            // Kotak penyimpanan bawah -> krem kayu & kuning pastel
            hex = nx < 0.45 ? 0xE4BEAE : 0xFFF39C;
          }

          tmpCol.setHex(hex);
          colors[i * 3] = tmpCol.r;
          colors[i * 3 + 1] = tmpCol.g;
          colors[i * 3 + 2] = tmpCol.b;
        }

        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        child.geometry = geo;
        child.material = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          vertexColors: true,
          roughness: 0.78,
        });
      }
    });
  }, 'Lemari Geser');

  // kaca 3 varian (Bubbles, Blossom, Buttercup)
  gltfLoader.load('../../template/bbl/room/mirror.glb', (gltf) => {
    const model = gltf.scene;
    model.traverse((child) => {
      if (child.isMesh) {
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
      }
    });
    const rawSize = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
    model.scale.setScalar(4.8 / (rawSize.y || 1));
    model.rotation.y = Math.PI / 4;
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.set(2.05 - center.x, tinggiPanggung - box.min.y, 2.5 - center.z);
    katalog.registerVariant('cermin', 'Cermin', 'bubbles', 'Bubbles', model, { keepLocalPos: true });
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
    miror.scale.setScalar(4.8 / (rawSize.y || 1));
    miror.rotation.y = Math.PI / 4;
    miror.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(miror);
    const center = box.getCenter(new THREE.Vector3());
    miror.position.set(2.05 - center.x, tinggiPanggung - box.min.y, 2.5 - center.z);
    katalog.registerVariant('cermin', 'Cermin', 'blossom', 'Blossom', miror, { keepLocalPos: true });
  });

  gltfLoader.load('../../template/standing miror.glb', (gltf) => {
    const miror = gltf.scene;
    miror.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    const rawSize = new THREE.Box3().setFromObject(miror).getSize(new THREE.Vector3());
    miror.scale.setScalar(4.8 / (rawSize.y || 1));
    miror.rotation.y = Math.PI / 4;
    miror.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(miror);
    const center = box.getCenter(new THREE.Vector3());
    miror.position.set(2.05 - center.x, tinggiPanggung - box.min.y, 2.5 - center.z);
    katalog.registerVariant('cermin', 'Cermin', 'buttercup', 'Buttercup', miror, { keepLocalPos: true });
  });

  // Helper muat furnitur di lantai bawah (y = 0)
  function muatModelLantaiBawah(file, targetHeight, rotY, alignFn, label) {
    gltfLoader.load(file, (gltf) => {
      const model = gltf.scene;
      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      const rawBox = new THREE.Box3().setFromObject(model);
      const rawSize = rawBox.getSize(new THREE.Vector3());
      const scale = targetHeight / (rawSize.y || 1);
      model.scale.setScalar(scale);
      model.rotation.y = rotY;
      model.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      alignFn(model, box, center);
      katalog.registerBoxItem(label || 'Furnitur', model, { keepLocalPos: true });
    });
  }

  // 4. Sofa 2-Seater (denver_sofa_2_seat.glb) di area tengah-kanan lantai bawah
  const warnaDenverSofa = {
    Denver_Sofa_3_Fabric_1: 0x89C7E7, // badan sofa -> biru langit Bubbles
    Denver_Sofa_2_Fabric_2: 0xFFF7EC, // bantal/sandaran -> krem putih
    Denver_Sofa_2_Fabric_3: 0xFFF39C, // bantal -> kuning pastel
    Denver_Sofa_2_Fabric_4: 0xC4EBF1, // bantal -> biru es muda
    Denver_Sofa_2_Fabric_5: 0xFFF7EC, // bantal -> krem putih
    Denver_Sofa_3_Fabric_6: 0xF7DEA0, // bantal aksen -> kuning cerah
    Denver_Sofa_2_Fabric_7: 0xFFF39C, // bantal kecil -> kuning pastel
    Denver_Sofa_2_m1: 0xE4BEAE, // detail kayu/list -> krem kayu
    Denver_Sofa_2_m2: 0xE4BEAE, // kaki/detail -> krem kayu
  };

  gltfLoader.load('../../template/bbl/room/denver_sofa_2_seat.glb', (gltf) => {
    const model = gltf.scene;
    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          child.material = child.material.clone();
          const hex = warnaDenverSofa[child.material.name];
          if (hex !== undefined) {
            child.material.map = null;
            child.material.color.setHex(hex);
            child.material.roughness = 0.85;
            child.material.needsUpdate = true;
          }
        }
      }
    });
    const rawSize = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
    model.scale.setScalar(2.5 / (rawSize.y || 1));
    model.rotation.y = Math.PI;
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.set(13.8 - center.x, 0 - box.min.y, 17.6 - center.z);
    katalog.registerVariant('sofa', 'Sofa & Kursi', 'bubbles', 'Bubbles', model, { keepLocalPos: true });
  });

  // Varian Kursi Santai Blossom & Buttercup
  gltfLoader.load('../../template/Kursi_ruang tengah .glb', (gltf) => {
    const raw = gltf.scene;
    const rawSize = new THREE.Box3().setFromObject(raw).getSize(new THREE.Vector3());
    const s = 2.2 / (rawSize.y || 1);

    const kursiBlsm = raw.clone(true);
    kursiBlsm.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.material = new THREE.MeshStandardMaterial({ color: 0xffb3c6, roughness: 0.82 });
      }
    });
    kursiBlsm.scale.setScalar(s);
    kursiBlsm.rotation.y = Math.PI;
    kursiBlsm.updateMatrixWorld(true);
    const bBlsm = new THREE.Box3().setFromObject(kursiBlsm);
    const cBlsm = bBlsm.getCenter(new THREE.Vector3());
    kursiBlsm.position.set(13.8 - cBlsm.x, 0 - bBlsm.min.y, 17.6 - cBlsm.z);
    katalog.registerVariant('sofa', 'Sofa & Kursi', 'blossom', 'Blossom', kursiBlsm, { keepLocalPos: true });

    const kursiBtc = raw.clone(true);
    kursiBtc.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.material = new THREE.MeshStandardMaterial({ color: 0x7bc496, roughness: 0.82 });
      }
    });
    kursiBtc.scale.setScalar(s);
    kursiBtc.rotation.y = Math.PI;
    kursiBtc.updateMatrixWorld(true);
    const bBtc = new THREE.Box3().setFromObject(kursiBtc);
    const cBtc = bBtc.getCenter(new THREE.Vector3());
    kursiBtc.position.set(13.8 - cBtc.x, 0 - bBtc.min.y, 17.6 - cBtc.z);
    katalog.registerVariant('sofa', 'Sofa & Kursi', 'buttercup', 'Buttercup', kursiBtc, { keepLocalPos: true });
  });

  // Karpet lembut di bawah sofa.
  const rugGeo = new THREE.CircleGeometry(4.2, 64);
  const rugMat = new THREE.MeshStandardMaterial({
    color: 0xC4EBF1,
    roughness: 0.92,
  });
  const sofaRug = new THREE.Mesh(rugGeo, rugMat);
  sofaRug.rotation.x = -Math.PI / 2;
  sofaRug.scale.set(1.25, 0.72, 1);
  sofaRug.position.set(13.8, 0.035, 16.0);
  sofaRug.receiveShadow = true;
  katalog.registerBoxItem('Karpet Sofa', sofaRug, { keepLocalPos: true });

  // 4b. Corner Art (painter_tools.glb) di sudut kiri lantai bawah
  muatModelLantaiBawah('../../template/bbl/room/painter_tools.glb', 4.2, Math.PI / 2, (model, box, center) => {
    const paletArt = [0x89C7E7, 0xFFF39C, 0xFFF7EC, 0xF7DEA0, 0xADD8E5];
    let idx = 0;
    model.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material = child.material.clone();
        const n = child.name.toLowerCase();
        let hex;
        if (n.startsWith('desk')) hex = 0xFFF7EC;
        else if (n.startsWith('cloth')) hex = 0x89C7E7;
        else if (n.startsWith('pic')) hex = 0xFFF39C;
        else if (n.startsWith('frame')) hex = 0xE4BEAE;
        else if (n.startsWith('paper')) hex = 0xFFFFFF;
        else if (n.includes('board')) hex = 0xADD8E5;
        else if (n.startsWith('can:')) hex = 0xF7DEA0;
        else hex = paletArt[idx++ % paletArt.length];

        child.material.color.setHex(hex);
        child.material.roughness = 0.80;
        child.material.needsUpdate = true;
      }
    });
    model.position.set(0.55 - box.min.x, 0 - box.min.y, 16 - center.z);
  }, 'Art Corner');

  // Helper ganti piksel pink/magenta pada tekstur menjadi biru langit Bubbles
  function remapPinkToBlueTexture(srcTexture) {
    const img = srcTexture?.image;
    if (!img) return srcTexture;
    const c = document.createElement('canvas');
    c.width = img.width || img.naturalWidth;
    c.height = img.height || img.naturalHeight;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const imgData = ctx.getImageData(0, 0, c.width, c.height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      const r = d[i], g = d[i + 1], b = d[i + 2];
      // Deteksi piksel bernuansa pink / magenta / ungu kemerahan
      if (r > g + 18 && b > g + 6) {
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const shade = 0.72 + 0.42 * lum;
        d[i] = Math.min(255, Math.round(0x89 * shade));
        d[i + 1] = Math.min(255, Math.round(0xC7 * shade));
        d[i + 2] = Math.min(255, Math.round(0xE7 * shade));
      }
    }
    ctx.putImageData(imgData, 0, 0);
    const outTex = new THREE.CanvasTexture(c);
    outTex.flipY = srcTexture.flipY;
    outTex.colorSpace = THREE.SRGBColorSpace;
    outTex.needsUpdate = true;
    return outTex;
  }

  // Desktop cute di bawah tangga (warna pink/ungu bawaan diubah ke biru & kuning Bubbles)
  const warnaDesktopBubbles = {
    Material_59: 0x89C7E7, // pink -> biru langit Bubbles
    Material_65: 0xADD8E5, // pink -> biru muda
    Material_66: 0xFFF39C, // pink -> kuning pastel
    Material_60: 0xC4EBF1, // ungu -> biru es muda
  };

  muatModelLantaiBawah('../../template/bbl/room/desktop_cute.glb', 3.6, 0, (model, box, center) => {
    const remappedMaps = new Map();
    model.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material = child.material.clone();
        if (child.material.map) {
          if (!remappedMaps.has(child.material.map)) {
            remappedMaps.set(child.material.map, remapPinkToBlueTexture(child.material.map));
          }
          child.material.map = remappedMaps.get(child.material.map);
        }
        const hex = warnaDesktopBubbles[child.material.name];
        if (hex !== undefined) {
          child.material.color.setHex(hex);
        }
        child.material.roughness = 0.78;
        child.material.needsUpdate = true;
      }
    });
    model.position.set(3.2 - center.x, 0 - box.min.y, 10.6 - center.z);
  }, 'Meja Komputer');

  // Speaker set: rapi berpasangan di kiri-kanan meja TV (stereo hitam dihapus)

  gltfLoader.load('../../template/bbl/room/speaker_set.glb', (gltf) => {
    const src = gltf.scene;
    const meshes = [];
    src.traverse((child) => {
      if (child.isMesh) meshes.push(child);
    });

    // Ambil hanya 1 menara speaker utama (mesh index 2, 3, 4) agar rapi tidak bertumpuk
    meshes.forEach((m, idx) => {
      if (idx < 2 || idx > 4) m.removeFromParent();
    });

    const warnaSpeaker = {
      SpeakerPlastic1: 0x89C7E7,
      SpeakerPlastic2: 0xFFF7EC,
      SpeakerSpeaker1: 0xFFF39C,
    };

    src.traverse((child) => {
      if (child.isMesh && child.material) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.material = child.material.clone();
        child.material.map = null;
        const hex = warnaSpeaker[child.material.name] ?? 0x89C7E7;
        child.material.color.setHex(hex);
        child.material.roughness = 0.75;
        child.material.needsUpdate = true;
      }
    });

    const rawBox = new THREE.Box3().setFromObject(src);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    src.scale.setScalar(2.35 / (rawSize.y || 1));
    src.rotation.y = 0;
    src.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(src);
    const center = box.getCenter(new THREE.Vector3());

    src.position.set(10.15 - center.x, 0 - box.min.y, 8.25 - center.z);
    katalog.registerBoxGroup('speakers', 'Speaker Set', 2, src, 0.9);

    const rightSpeaker = src.clone(true);
    rightSpeaker.position.set(18.15 - center.x, 0 - box.min.y, 8.25 - center.z);
    katalog.registerBoxGroup('speakers', 'Speaker Set', 2, rightSpeaker, 0.9);
  });

  // Bookcase art supplies: dipotong menjadi 1 rak terbesar saja + warna pastel tema Bubbles
  gltfLoader.load('../../template/bbl/room/bookcase_for_art_supplies.glb', (gltf) => {
    const shelf = gltf.scene;
    shelf.updateMatrixWorld(true);

    const paletArtShelf = [0xFFF7EC, 0x89C7E7, 0xFFF39C, 0xF7DEA0, 0xC4EBF1];
    const keptWorldBox = new THREE.Box3();
    const vWorld = new THREE.Vector3();
    let meshIdx = 0;

    shelf.traverse((child) => {
      if (child.isMesh && child.geometry) {
        child.castShadow = true;
        child.receiveShadow = true;

        if (child.material) {
          child.material = child.material.clone();
          child.material.map = null;
          child.material.color.setHex(paletArtShelf[meshIdx % paletArtShelf.length]);
          child.material.roughness = 0.80;
          child.material.needsUpdate = true;
        }
        meshIdx++;

        const geo = child.geometry.clone();
        const pos = geo.attributes.position;
        const idx = geo.index;

        if (idx) {
          const kept = [];
          const va = new THREE.Vector3();
          const vb = new THREE.Vector3();
          const vc = new THREE.Vector3();
          for (let i = 0; i < idx.count; i += 3) {
            const a = idx.getX(i);
            const b = idx.getX(i + 1);
            const c = idx.getX(i + 2);
            va.fromBufferAttribute(pos, a).applyMatrix4(child.matrixWorld);
            vb.fromBufferAttribute(pos, b).applyMatrix4(child.matrixWorld);
            vc.fromBufferAttribute(pos, c).applyMatrix4(child.matrixWorld);

            const cz = (va.z + vb.z + vc.z) / 3;
            // Ambil hanya 1 modul rak tertinggi/terbesar (worldZ <= -0.08)
            if (cz > -0.08) continue;
            kept.push(a, b, c);
            keptWorldBox.expandByPoint(va);
            keptWorldBox.expandByPoint(vb);
            keptWorldBox.expandByPoint(vc);
          }
          geo.setIndex(kept);
          geo.computeBoundingSphere();
        }

        child.geometry = geo;
      }
    });

    if (!keptWorldBox.isEmpty()) {
      const rawSize = keptWorldBox.getSize(new THREE.Vector3());
      const scale = 4.4 / (rawSize.y || 1);
      shelf.scale.setScalar(scale);
      shelf.rotation.y = Math.PI / 2;
      shelf.updateMatrixWorld(true);

      // Hitung batas hasil rotasi dari keptWorldBox
      const corners = [
        new THREE.Vector3(keptWorldBox.min.x, keptWorldBox.min.y, keptWorldBox.min.z),
        new THREE.Vector3(keptWorldBox.max.x, keptWorldBox.min.y, keptWorldBox.min.z),
        new THREE.Vector3(keptWorldBox.min.x, keptWorldBox.max.y, keptWorldBox.min.z),
        new THREE.Vector3(keptWorldBox.max.x, keptWorldBox.max.y, keptWorldBox.min.z),
        new THREE.Vector3(keptWorldBox.min.x, keptWorldBox.min.y, keptWorldBox.max.z),
        new THREE.Vector3(keptWorldBox.max.x, keptWorldBox.min.y, keptWorldBox.max.z),
        new THREE.Vector3(keptWorldBox.min.x, keptWorldBox.max.y, keptWorldBox.max.z),
        new THREE.Vector3(keptWorldBox.max.x, keptWorldBox.max.y, keptWorldBox.max.z),
      ];
      const finalBox = new THREE.Box3();
      for (const pt of corners) {
        pt.applyMatrix4(shelf.matrixWorld);
        finalBox.expandByPoint(pt);
      }
      const finalCenter = finalBox.getCenter(new THREE.Vector3());
      shelf.position.set(4 - finalCenter.x, 0 - finalBox.min.y, 19.2 - finalCenter.z);
    }

    katalog.registerBoxItem('Rak Art', shelf, { keepLocalPos: true });

    model.position.set(17.35 - center.x, tinggiPanggung + 1.32 - box.min.y, 2.75 - center.z);
  }, 'Boneka Gajah');

  // Domba di lantai bawah dekat sofa
  muatModelLantaiBawah('../../template/bbl/room/stuffed_sheep.glb', 1.4, -0.5, (model, box, center) => {
    model.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material = child.material.clone();
        if (child.material.name === 'Material') child.material.color.setHex(0xFFF7EC);
        else if (child.material.name === 'Ribbon') child.material.color.setHex(0x89C7E7);
        else if (child.material.name === 'Face') child.material.color.setHex(0x2B253A);
        child.material.roughness = 0.85;
      }
    });
    model.position.set(7.4 - center.x, 0 - box.min.y, 16.8 - center.z);
  }, 'Boneka Domba');

  // Boneka merah di pojok depan area art
  muatModelLantaiBawah('../../template/bbl/room/handmade_stuffed_toy_red.glb', 1.35, 0.6, (model, box, center) => {
    model.position.set(4.8 - center.x, 0 - box.min.y, 17.6 - center.z);
  }, 'Boneka Merah');


  gltfLoader.load('../../template/bbl/room/cube_shelf.glb', (gltf) => {
    const baseModel = gltf.scene;
    baseModel.visible = true;
    baseModel.traverse((child) => {
      if (child.isMesh && child.material) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.material = child.material.clone();
        child.material.color.setHex(0xFFF7EC); // krem-putih sama persis dengan first_wardrobe
        child.material.roughness = 0.78;
      }
    });

    const rawBox = new THREE.Box3().setFromObject(baseModel);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const scale = 4.4 / (rawSize.y || 1);
    baseModel.scale.setScalar(scale);
    baseModel.rotation.y = -Math.PI / 2;
    baseModel.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(baseModel);
    const size = box.getSize(new THREE.Vector3());
    const jumlahRak = 2;
    const totalPanjangZ = size.z * jumlahRak;
    const startZ = dalamPanggung + 0.5 + ((kedalaman - dalamPanggung - 0.8) - totalPanjangZ) / 2;

    for (let i = 0; i < jumlahRak; i++) {
      const rak = i === 0 ? baseModel : baseModel.clone(true);
      if (i === 1) {
        rak.traverse((child) => {
          if (child.isMesh && child.material) {
            child.material = child.material.clone();
            child.material.color.setHex(0x89C7E7);
            child.material.roughness = 0.82;
          }
        });
      }
      rak.position.set(
        lebar - 0.25 - box.max.x,
        0 - box.min.y,
        startZ + i * size.z - box.min.z
      );
      katalog.registerBoxGroup('cubeshelf', 'Rak Kubus', jumlahRak, rak, 0.85);
    }

    // meja tv
    const tvTable = baseModel.clone(true);
    tvTable.position.set(0, 0, 0);
    tvTable.rotation.set(0, 0, 0);
    tvTable.scale.set(0.014, 0.0036, 0.012);
    tvTable.updateMatrixWorld(true);

    const tvBox = new THREE.Box3().setFromObject(tvTable);
    const tvCenter = tvBox.getCenter(new THREE.Vector3());
    tvTable.position.set(14.3 - tvCenter.x, 0 - tvBox.min.y, dalamPanggung + 0.06 - tvBox.min.z);
    tvTable.updateMatrixWorld(true);
    const placedTvTableBox = new THREE.Box3().setFromObject(tvTable);
    const tvTableTopY = placedTvTableBox.max.y;

    function cloneMejaTV(hexColor) {
      const m = tvTable.clone(true);
      m.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material = child.material.clone();
          child.material.color.setHex(hexColor);
        }
      });
      return m;
    }

    // tv 3 varian (Bubbles, Blossom, Buttercup)
    gltfLoader.load('../../template/bbl/room/tele.glb', (tvGltf) => {
      const tv = tvGltf.scene;
      tv.visible = true;
      tv.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      const rawTvBox = new THREE.Box3().setFromObject(tv);
      const rawTvSize = rawTvBox.getSize(new THREE.Vector3());
      const tvScale = 2.4 / (rawTvSize.y || 1);
      tv.scale.setScalar(tvScale);
      tv.updateMatrixWorld(true);

      const scaledTvBox = new THREE.Box3().setFromObject(tv);
      const scaledTvCenter = scaledTvBox.getCenter(new THREE.Vector3());
      tv.position.set(
        14.3 - scaledTvCenter.x,
        tvTableTopY - scaledTvBox.min.y,
        dalamPanggung + 0.65 - scaledTvCenter.z
      );

      const setBubbles = new THREE.Group();
      setBubbles.add(tvTable, tv);
      katalog.registerVariant('tv', 'Set Meja & TV', 'bubbles', 'Bubbles', setBubbles, { keepLocalPos: true });

      // Dinosaurus duduk di sebelah TV di atas meja TV
      muatModelLantaiBawah('../../template/bbl/room/stuffed_animal_dinosaur.glb', 1.15, -0.35, (dino, dBox, dCenter) => {
        dino.position.set(11.9 - dCenter.x, tvTableTopY - dBox.min.y, dalamPanggung + 0.65 - dCenter.z);
      }, 'Boneka Dino');
    }, undefined, (error) => {
      console.error('[kamar_bbl] Failed to load tele.glb', error);
    });

    gltfLoader.load('../../template/Screen TV.glb', (tvGltf) => {
      const tvBlsm = tvGltf.scene;
      tvBlsm.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      const rawSize = new THREE.Box3().setFromObject(tvBlsm).getSize(new THREE.Vector3());
      tvBlsm.scale.setScalar(2.4 / (rawSize.y || 1));
      tvBlsm.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(tvBlsm);
      const c = b.getCenter(new THREE.Vector3());
      tvBlsm.position.set(14.3 - c.x, tvTableTopY - b.min.y, dalamPanggung + 0.65 - c.z);

      const setBlossom = new THREE.Group();
      setBlossom.add(cloneMejaTV(0xffc8d6), tvBlsm);
      katalog.registerVariant('tv', 'Set Meja & TV', 'blossom', 'Blossom', setBlossom, { keepLocalPos: true });
    });

    gltfLoader.load('../../template/TV.glb', (tvGltf) => {
      const tvBtc = tvGltf.scene;
      tvBtc.scale.setScalar(1.45);
      tvBtc.rotation.y = Math.PI / 2;
      tvBtc.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      tvBtc.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(tvBtc);
      const c = b.getCenter(new THREE.Vector3());
      tvBtc.position.set(14.3 - c.x, tvTableTopY - b.min.y, dalamPanggung + 0.65 - c.z);

      const setButtercup = new THREE.Group();
      setButtercup.add(cloneMejaTV(0x9fd3b4), tvBtc);
      katalog.registerVariant('tv', 'Set Meja & TV', 'buttercup', 'Buttercup', setButtercup, { keepLocalPos: true });
    });
  }, undefined, (error) => {
    console.error('[kamar_bbl] Failed to load cube_shelf.glb', error);
  });

}
