import * as THREE from 'three';

// air mancur tengah + aksen 3 warna PPG
function buatAirMancurTaman() {
  const f = new THREE.Group();

  const matStone = new THREE.MeshStandardMaterial({ color: 0xfbf7ee, roughness: 0.72 });
  const matTrim = new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.78 });
  const matWater = new THREE.MeshStandardMaterial({
    color: 0x8be2ff,
    emissive: 0x45bce8,
    emissiveIntensity: 0.25,
    roughness: 0.16,
    metalness: 0.08,
    transparent: true,
    opacity: 0.9,
  });

  // pijakan bawah
  const step = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 2.04, 0.14, 24), matTrim);
  step.position.y = 0.07;
  step.castShadow = true;
  step.receiveShadow = true;
  f.add(step);

  // kolam luar
  const basinWall = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.72, 0.42, 24), matStone);
  basinWall.position.y = 0.34;
  basinWall.castShadow = true;
  basinWall.receiveShadow = true;
  f.add(basinWall);

  const basinRim = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.09, 10, 28), matStone);
  basinRim.rotation.x = Math.PI / 2;
  basinRim.position.y = 0.55;
  basinRim.castShadow = true;
  f.add(basinRim);

  // air kolam utama
  const waterMain = new THREE.Mesh(new THREE.CylinderGeometry(1.54, 1.54, 0.06, 24), matWater);
  waterMain.position.y = 0.565;
  waterMain.receiveShadow = true;
  f.add(waterMain);

  // pilar & mangkuk tingkat dua
  const pillar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 0.95, 16), matStone);
  pillar1.position.y = 0.92;
  pillar1.castShadow = true;
  f.add(pillar1);

  const bowl2 = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.42, 0.24, 20), matStone);
  bowl2.position.y = 1.44;
  bowl2.castShadow = true;
  f.add(bowl2);

  const water2 = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.05, 20), matWater);
  water2.position.y = 1.565;
  f.add(water2);

  // puncak air mancur
  const pillar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.55, 14), matStone);
  pillar2.position.y = 1.82;
  pillar2.castShadow = true;
  f.add(pillar2);

  const topOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xc2f2ff, emissive: 0x67d3ff, emissiveIntensity: 0.45, roughness: 0.15 })
  );
  topOrb.position.y = 2.2;
  f.add(topOrb);

  // bola warna pink, biru, hijau di pinggir kolam
  const ppgColors = [0xff8eb6, 0x76ccf7, 0x7fd99a];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 12, 10),
      new THREE.MeshStandardMaterial({ color: ppgColors[i % 3], roughness: 0.35 })
    );
    orb.position.set(Math.cos(a) * 1.62, 0.66, Math.sin(a) * 1.62);
    orb.castShadow = true;
    f.add(orb);
  }

  return f;
}

// pulau tengah + taman air mancur + aset Taman_Pack
export function buatPulauTengah(gltfLoader, centerPos, mapWorld) {
  const centerHubGroup = new THREE.Group();
  centerHubGroup.position.copy(centerPos);
  mapWorld.add(centerHubGroup);

  gltfLoader.load('../../template/btc/home/little_floating_island.glb', (gltf) => {
    const islandModel = gltf.scene;
    const builtInToRemove = new Set([
      'Cube.001_1', 'Cube.002_2', 'Cube.003_3', 'Cube.004_4',
      'Object_7', 'Object_8', 'Object_10', 'Object_12', 'Object_14',
      'Cube.008_8', 'Cube.007_7', 'Object_21', 'Object_23', 'Object_24',
      'Cube.006_6', 'Object_16', 'Cube.005_5', 'Object_18', 'Object_19',
    ]);
    const toRemove = [];
    islandModel.traverse((c) => {
      if (builtInToRemove.has(c.name)) toRemove.push(c);
    });
    toRemove.forEach((n) => n.removeFromParent());

    const rawSize = new THREE.Box3().setFromObject(islandModel).getSize(new THREE.Vector3());
    islandModel.scale.setScalar(9.6 / Math.max(rawSize.x, rawSize.z));
    islandModel.updateMatrixWorld(true);
    islandModel.position.sub(new THREE.Box3().setFromObject(islandModel).getCenter(new THREE.Vector3()));

    islandModel.traverse((c) => {
      if (!c.isMesh) return;
      c.castShadow = true;
      c.receiveShadow = true;
      if (c.material?.name === 'Material.003') {
        c.material = c.material.clone();
        c.material.color.setHex(0x82d679);
      }
    });
    centerHubGroup.add(islandModel);
    centerHubGroup.updateMatrixWorld(true);

    // cari tinggi rumput biar objek nempel pas
    const grassObj = islandModel.getObjectByName('Object_5') || islandModel;
    const grassBox = new THREE.Box3().setFromObject(grassObj);
    const grassMinY = grassBox.min.y;
    const grassMaxY = grassBox.max.y;
    const hubRay = new THREE.Raycaster();
    const downVec = new THREE.Vector3(0, -1, 0);

    const sampleHubY = (px, pz) => {
      centerHubGroup.updateMatrixWorld(true);
      const origin = centerHubGroup.localToWorld(new THREE.Vector3(px, grassMaxY + 2, pz));
      hubRay.set(origin, downVec);
      const hits = hubRay.intersectObject(grassObj, true);
      return hits.length > 0 ? centerHubGroup.worldToLocal(hits[0].point.clone()).y : grassMinY;
    };

    function pasangAsetTaman(file, x, z, targetSize, rotY = 0, isHeight = false, yOffset = -0.02) {
      gltfLoader.load('../../template/Taman_Pack/Assets/gltf/' + file, (g) => {
        const m = g.scene;
        m.rotation.y = rotY;
        m.traverse((c) => {
          if (c.isMesh) {
            c.castShadow = true;
            c.receiveShadow = true;
          }
        });
        m.updateMatrixWorld(true);
        const rawSize = new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3());
        const ref = isHeight ? rawSize.y : Math.max(rawSize.x, rawSize.z);
        m.scale.setScalar(targetSize / (ref || 1));
        m.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(m);
        const center = box.getCenter(new THREE.Vector3());
        const gy = sampleHubY(x, z);
        m.position.set(x - center.x, gy - box.min.y + yOffset, z - center.z);
        centerHubGroup.add(m);
      });
    }

    // air mancur di tengah
    const airMancur = buatAirMancurTaman();
    airMancur.scale.setScalar(0.92);
    airMancur.position.set(0, sampleHubY(0, 0) - 0.02, 0);
    centerHubGroup.add(airMancur);

    // batu jalan setapak ke arah 3 jembatan
    pasangAsetTaman('cobble_stones_large.gltf', 0, 1.85, 1.15, 0, false, -0.01);
    pasangAsetTaman('cobble_stones.gltf', 0, -2.75, 0.95, 0.3, false, -0.01);
    pasangAsetTaman('cobble_stones_large.gltf', -1.65, 1.65, 1.1, 0.6, false, -0.01);
    pasangAsetTaman('cobble_stones.gltf', -2.65, 2.05, 0.92, 0.9, false, -0.01);
    pasangAsetTaman('cobble_stones_large.gltf', 1.65, 1.65, 1.1, -0.6, false, -0.01);
    pasangAsetTaman('cobble_stones.gltf', 2.65, 2.05, 0.92, -0.9, false, -0.01);

    // lampu taman & bangku
    pasangAsetTaman('street_lantern.gltf', -2.85, 0.35, 1.75, 0.4, true, -0.02);
    pasangAsetTaman('street_lantern.gltf', 2.85, 0.35, 1.75, -0.4, true, -0.02);
    pasangAsetTaman('bench.gltf', -2.35, 1.15, 1.05, 0.75, false, -0.02);

    // pohon, semak, bunga di pinggir
    pasangAsetTaman('tree.gltf', -2.45, -2.15, 2.1, 0.5, true, -0.03);
    pasangAsetTaman('tree.gltf', 2.45, -2.15, 2.0, -0.7, true, -0.03);
    pasangAsetTaman('bush.gltf', -1.25, 2.75, 0.8, 0.2, false, -0.02);
    pasangAsetTaman('bush.gltf', 1.25, 2.75, 0.8, -0.3, false, -0.02);
    pasangAsetTaman('flower_A.gltf', -0.75, 2.6, 0.52, 0.3, false, -0.01);
    pasangAsetTaman('flower_B.gltf', 0.75, 2.6, 0.52, -0.4, false, -0.01);
    pasangAsetTaman('flower_B.gltf', -1.55, -2.35, 0.5, 0.8, false, -0.01);
    pasangAsetTaman('flower_A.gltf', 1.55, -2.35, 0.5, -0.6, false, -0.01);
  });

  return centerHubGroup;
}
