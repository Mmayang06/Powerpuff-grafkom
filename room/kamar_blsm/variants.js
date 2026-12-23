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

// 1. Varian Karpet Bubbles (Karpet Awan biru-kuning pastel, skala kamar Blossom)
function buatKarpetAwanBubbles() {
  const karpet = new THREE.Group();
  const matLuar = new THREE.MeshStandardMaterial({ color: 0xc4ebf1, roughness: 0.92 });
  const matDalam = new THREE.MeshStandardMaterial({ color: 0xfff7ec, roughness: 0.92 });
  const matAksen = new THREE.MeshStandardMaterial({ color: 0xfff39c, roughness: 0.90 });

  const cloudPts = [
    new THREE.Vector2(-1.05, -0.35),
    new THREE.Vector2(-0.65, -0.65),
    new THREE.Vector2(0.0, -0.58),
    new THREE.Vector2(0.65, -0.65),
    new THREE.Vector2(1.05, -0.35),
    new THREE.Vector2(1.15, 0.12),
    new THREE.Vector2(0.82, 0.56),
    new THREE.Vector2(0.32, 0.72),
    new THREE.Vector2(-0.32, 0.72),
    new THREE.Vector2(-0.82, 0.56),
    new THREE.Vector2(-1.15, 0.12),
  ];

  const geoLuar = new THREE.ExtrudeGeometry(buatShapeMembulat(cloudPts, 0.32), {
    depth: 0.025,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 3,
  });
  const luar = new THREE.Mesh(geoLuar, matLuar);
  luar.rotation.x = -Math.PI / 2;
  luar.position.y = 0.008;
  karpet.add(luar);

  const dalam = new THREE.Mesh(geoLuar, matDalam);
  dalam.rotation.x = -Math.PI / 2;
  dalam.scale.set(0.78, 0.78, 0.7);
  dalam.position.y = 0.028;
  karpet.add(dalam);

  const aksen = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.012, 24), matAksen);
  aksen.position.y = 0.045;
  karpet.add(aksen);

  karpet.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
  return karpet;
}

// 2. Varian Karpet Buttercup (Karpet Starburst hijau-kuning, skala kamar Blossom)
function buatKarpetStarburstButtercup() {
  const karpet = new THREE.Group();
  const matLuar = new THREE.MeshStandardMaterial({ color: 0xfff7ec, roughness: 0.92 });
  const matDalam = new THREE.MeshStandardMaterial({ color: 0xc6eeca, roughness: 0.92 });
  const matAksen = new THREE.MeshStandardMaterial({ color: 0xfff39c, roughness: 0.90 });

  const luar = new THREE.Mesh(buatGeometriStarburst(10, 1.15, 0.84, 1.12, 0.88, 0.024, 0.006), matLuar);
  luar.rotation.x = -Math.PI / 2;
  luar.position.y = 0.008;
  karpet.add(luar);

  const dalam = new THREE.Mesh(buatGeometriStarburst(10, 0.96, 0.68, 1.12, 0.88, 0.014, 0.005), matDalam);
  dalam.rotation.x = -Math.PI / 2;
  dalam.position.y = 0.032;
  karpet.add(dalam);

  const aksen = new THREE.Mesh(buatGeometriStarburst(10, 0.28, 0.18, 1.12, 0.88, 0.004, 0), matAksen);
  aksen.rotation.x = -Math.PI / 2;
  aksen.position.y = 0.048;
  karpet.add(aksen);

  karpet.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
  return karpet;
}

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

// 3. Varian Kasur Bubbles (persis sama dengan buatKasurAwan di kamar_bbl/furnitur.js)
function buatKasurAwanBubbles() {
  const kasur = new THREE.Group();

  const matDipan = new THREE.MeshStandardMaterial({ color: 0xfff7ec, roughness: 0.80 });
  const matKasur = new THREE.MeshStandardMaterial({ color: 0xf2f9ff, roughness: 0.88 });
  const matSelimut = new THREE.MeshStandardMaterial({ color: 0x89c7e7, roughness: 0.85 });
  const matBiruMuda = new THREE.MeshStandardMaterial({ color: 0xc4ebf1, roughness: 0.84 });
  const matKuningSoft = new THREE.MeshStandardMaterial({ color: 0xfff39c, roughness: 0.85 });
  const matKuningCerah = new THREE.MeshStandardMaterial({ color: 0xf7dea0, roughness: 0.72 });
  const matPutih = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });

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

  kasur.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });

  // Sesuaikan skala & orientasi ke kamar Blossom
  kasur.scale.setScalar(0.36);
  kasur.rotation.y = -Math.PI / 2;
  return kasur;
}

// Helper untuk men-tint clone objek ke warna tema Bubbles (biru) / Buttercup (hijau)
function createTintedClone(sourceObj, targetHex) {
  const cl = sourceObj.clone(true);
  cl.traverse((c) => {
    if (c.isMesh && c.material) {
      c.castShadow = true;
      c.receiveShadow = true;
      c.material = c.material.clone();
      if (c.material.color) {
        c.material.color.lerp(new THREE.Color(targetHex), 0.62);
      }
    }
  });
  return cl;
}

export function loadExtraVariants({ gltfLoader, registerVariant }) {
  // ===== 1. KASUR (Bubbles + Buttercup) =====
  const kasurBubbles = buatKasurAwanBubbles();
  registerVariant('kasur', 'Kasur', 'bubbles', 'Bubbles', kasurBubbles, { keepLocalPos: true });

  gltfLoader.load('../../template/furniture_pack/models/gltf_format/single_bed.glb', (gltf) => {
    const bed = gltf.scene;
    const warnaBtc = {
      'Material.019': 0x6ab089,
      'Material.007': 0xb8e6b8,
      'Material.003': 0xe4beae,
      'Material.004': 0xe4beae,
      'Material.005': 0xd4ac96,
    };
    bed.traverse((c) => {
      if (!c.isMesh) return;
      c.castShadow = true;
      c.receiveShadow = true;
      if (c.material && warnaBtc[c.material.name]) {
        c.material = c.material.clone();
        c.material.color.setHex(warnaBtc[c.material.name]);
        c.material.roughness = 0.82;
      }
    });
    const rawSize = new THREE.Box3().setFromObject(bed).getSize(new THREE.Vector3());
    const s = 2.45 / Math.max(rawSize.x, rawSize.y, rawSize.z, 0.01);
    bed.scale.setScalar(s);
    registerVariant('kasur', 'Kasur', 'buttercup', 'Buttercup', bed, { keepLocalPos: true });
  });

  // ===== 2. KARPET (Bubbles + Buttercup) =====
  registerVariant('karpet', 'Karpet Bunga', 'bubbles', 'Bubbles', buatKarpetAwanBubbles(), { keepLocalPos: true });
  registerVariant('karpet', 'Karpet Bunga', 'buttercup', 'Buttercup', buatKarpetStarburstButtercup(), { keepLocalPos: true });

  // ===== 3. CERMIN (Bubbles + Buttercup) =====
  gltfLoader.load('../../template/standing miror.glb', (gltf) => {
    const raw = gltf.scene;
    const rawSize = new THREE.Box3().setFromObject(raw).getSize(new THREE.Vector3());
    const s = 1.38 / (rawSize.y || 1);

    const cerminBbl = createTintedClone(raw, 0x89c7e7);
    cerminBbl.scale.setScalar(s);
    registerVariant('cermin', 'Cermin', 'bubbles', 'Bubbles', cerminBbl, { keepLocalPos: true });

    const cerminBtc = createTintedClone(raw, 0x7bc496);
    cerminBtc.scale.setScalar(s);
    registerVariant('cermin', 'Cermin', 'buttercup', 'Buttercup', cerminBtc, { keepLocalPos: true });
  });

  // ===== 4. SOFA / BEAN BAG (Bubbles Denver Sofa + Buttercup Green Bean Bag) =====
  gltfLoader.load('../../template/bbl/room/denver_sofa_2_seat.glb', (gltf) => {
    const sofa = gltf.scene;
    const warnaDenverSofa = {
      Denver_Sofa_3_Fabric_1: 0x89c7e7,
      Denver_Sofa_2_Fabric_2: 0xfff7ec,
      Denver_Sofa_2_Fabric_3: 0xfff39c,
      Denver_Sofa_2_Fabric_4: 0xc4ebf1,
      Denver_Sofa_2_Fabric_5: 0xfff7ec,
      Denver_Sofa_3_Fabric_6: 0xf7dea0,
      Denver_Sofa_2_Fabric_7: 0xfff39c,
      Denver_Sofa_2_m1: 0xe4beae,
      Denver_Sofa_2_m2: 0xe4beae,
    };
    sofa.traverse((c) => {
      if (!c.isMesh) return;
      c.castShadow = true;
      c.receiveShadow = true;
      if (c.material) {
        c.material = c.material.clone();
        const hex = warnaDenverSofa[c.material.name];
        if (hex !== undefined) {
          c.material.map = null;
          c.material.color.setHex(hex);
          c.material.roughness = 0.85;
        }
      }
    });
    const rawSize = new THREE.Box3().setFromObject(sofa).getSize(new THREE.Vector3());
    sofa.scale.setScalar(1.95 / Math.max(rawSize.x, rawSize.z, 0.01));
    sofa.rotation.y = Math.PI;
    registerVariant('sofa', 'Set Bean Bag', 'bubbles', 'Bubbles', sofa, { keepLocalPos: true });
  });

  gltfLoader.load('../../template/Kursi_ruang tengah .glb', (gltf) => {
    const raw = gltf.scene;
    const rawSize = new THREE.Box3().setFromObject(raw).getSize(new THREE.Vector3());
    const s = 1.15 / Math.max(rawSize.x, rawSize.y, rawSize.z, 0.01);
    const kursiBtc = raw.clone(true);
    kursiBtc.traverse((c) => {
      if (c.isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
        c.material = new THREE.MeshStandardMaterial({ color: 0x7bc496, roughness: 0.82 });
      }
    });
    kursiBtc.scale.setScalar(s);
    kursiBtc.rotation.y = Math.PI;
    registerVariant('sofa', 'Set Bean Bag', 'buttercup', 'Buttercup', kursiBtc, { keepLocalPos: true });
  });

  // ===== 5. TV (Bubbles biru + Buttercup hijau) =====
  gltfLoader.load('../../template/Screen TV.glb', (gltf) => {
    const raw = gltf.scene;
    const rawSize = new THREE.Box3().setFromObject(raw).getSize(new THREE.Vector3());
    const s = 1.45 / Math.max(rawSize.x, rawSize.y, rawSize.z, 0.01);

    const tvBbl = createTintedClone(raw, 0x89c7e7);
    tvBbl.scale.setScalar(s);
    registerVariant('tv', 'TV', 'bubbles', 'Bubbles', tvBbl, { keepLocalPos: true });

    const tvBtc = createTintedClone(raw, 0x7bc496);
    tvBtc.scale.setScalar(s);
    registerVariant('tv', 'TV', 'buttercup', 'Buttercup', tvBtc, { keepLocalPos: true });
  });
}
