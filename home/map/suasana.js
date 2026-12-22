import * as THREE from 'three';

// burung, awan 3D, dan kupu-kupu di map
export function buatSuasanaLangit(scene, mapWorld) {
  const skyBirds = [];
  const matBird = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const wingGeo = new THREE.BoxGeometry(0.36, 0.036, 0.14);

  function tambahBurung(radius, heightY, speed, phase, scale = 1) {
    const bird = new THREE.Group();
    const leftPivot = new THREE.Group();
    const leftWing = new THREE.Mesh(wingGeo, matBird);
    leftWing.position.set(-0.18, 0, 0);
    leftPivot.add(leftWing);

    const rightPivot = new THREE.Group();
    const rightWing = new THREE.Mesh(wingGeo, matBird);
    rightWing.position.set(0.18, 0, 0);
    rightPivot.add(rightWing);

    bird.add(leftPivot, rightPivot);
    bird.scale.setScalar(scale);
    scene.add(bird);
    skyBirds.push({ bird, leftPivot, rightPivot, radius, heightY, speed, phase });
  }

  [
    [13.5, 8.2, 0.22, 0.4, 0.85],
    [15.0, 8.8, 0.20, 1.1, 0.72],
    [12.8, 7.6, 0.24, 3.0, 0.76],
    [14.2, 8.5, 0.21, 4.7, 0.70],
  ].forEach(([r, y, sp, ph, sc]) => tambahBurung(r, y, sp, ph, sc));

  // awan 3D jalan pelan dari kiri ke kanan
  const skyClouds = [];
  const matCloud = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe6f5ff,
    emissiveIntensity: 0.16,
    roughness: 0.95,
    metalness: 0.0,
    transparent: true,
    opacity: 0.72,
  });

  function tambahAwan3D(x, y, z, scale = 1, driftSpeed = 0.28, variant = 0) {
    const cloud = new THREE.Group();
    const layouts = [
      [[0, 0, 0, 1.15], [-1.2, -0.18, 0.1, 0.82], [1.15, -0.22, -0.08, 0.88], [0.35, 0.3, 0.14, 0.72]],
      [[0, 0, 0, 1.0], [-1.05, -0.14, -0.1, 0.85], [1.2, -0.2, 0.08, 0.7], [-0.35, 0.28, 0.12, 0.68], [0.62, 0.16, -0.12, 0.62]],
      [[0, 0, 0, 1.05], [-0.92, -0.18, 0.06, 0.72], [0.96, -0.15, -0.08, 0.78]],
      [[0, 0, 0, 1.2], [-1.35, -0.24, 0.05, 0.76], [1.3, -0.2, -0.06, 0.84], [-0.45, 0.34, -0.1, 0.74], [0.55, 0.24, 0.14, 0.7]],
    ];
    const puffs = layouts[variant % layouts.length];
    puffs.forEach(([px, py, pz, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), matCloud);
      puff.position.set(px, py, pz);
      puff.scale.set(1.38, 0.62, 0.92);
      cloud.add(puff);
    });
    cloud.position.set(x, y, z);
    cloud.scale.setScalar(scale);
    scene.add(cloud);
    skyClouds.push({ mesh: cloud, baseY: y, driftSpeed, phase: x * 0.15 + z * 0.08, wrapLimit: 48 });
  }

  [
    [-26, 0.8, -28, 1.5, 0.28, 0],
    [20, 1.8, -32, 1.4, 0.24, 2],
    [-33, -6.2, -8, 1.32, 0.31, 1],
    [31, -5.5, -10, 1.24, 0.27, 2],
    [-16, -9.8, 12, 1.45, 0.25, 3],
    [8, -10.5, -14, 1.6, 0.22, 0],
    [22, -9.2, 15, 1.28, 0.26, 1],
    [-1.8, -3.4, 8.2, 1.38, 0.24, 0],
    [3.6, -4.4, 10.6, 1.08, 0.29, 2],
  ].forEach(([x, y, z, sc, sp, v]) => tambahAwan3D(x, y, z, sc, sp, v));

  // kupu-kupu muter di atas taman
  const butterflies = [];
  const bfWingGeo = new THREE.CircleGeometry(0.16, 8);

  function tambahKupuKupu(colorHex, centerX, centerZ, radius, baseY, speed, phase) {
    const bf = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide });

    const leftPivot = new THREE.Group();
    const leftW = new THREE.Mesh(bfWingGeo, mat);
    leftW.position.set(-0.12, 0, 0);
    leftW.scale.set(1.1, 0.85, 1);
    leftPivot.add(leftW);

    const rightPivot = new THREE.Group();
    const rightW = new THREE.Mesh(bfWingGeo, mat);
    rightW.position.set(0.12, 0, 0);
    rightW.scale.set(1.1, 0.85, 1);
    rightPivot.add(rightW);

    bf.add(leftPivot, rightPivot);
    mapWorld.add(bf);
    butterflies.push({ bf, leftPivot, rightPivot, centerX, centerZ, radius, baseY, speed, phase });
  }

  [
    [0xff9ec2, 0, 0, 2.3, 2.1, 0.72, 0.2],
    [0x8ad8ff, 0.4, -0.3, 1.85, 2.45, 0.85, 2.1],
    [0x98e6b4, -0.4, 0.3, 2.6, 1.9, 0.65, 4.0],
    [0xffe58a, -10.8, 7.2, 2.1, 2.3, 0.78, 1.4],
    [0xffb5d8, 10.8, 7.2, 2.0, 2.25, 0.82, 3.2],
  ].forEach(([col, cx, cz, r, by, sp, ph]) => tambahKupuKupu(col, cx, cz, r, by, sp, ph));

  // gerak animasi tiap frame
  function update(elapsed) {
    butterflies.forEach((b) => {
      const a = elapsed * b.speed + b.phase;
      const bx = b.centerX + Math.cos(a) * b.radius;
      const bz = b.centerZ + Math.sin(a * 1.3) * (b.radius * 0.78);
      const by = b.baseY + Math.sin(elapsed * 2.4 + b.phase) * 0.25;
      b.bf.position.set(bx, by, bz);
      b.bf.rotation.y = Math.atan2(-Math.sin(a) * b.radius, Math.cos(a * 1.3) * b.radius * 0.78);
      const flap = Math.sin(elapsed * 13 + b.phase * 3) * 0.75;
      b.leftPivot.rotation.y = flap;
      b.rightPivot.rotation.y = -flap;
    });

    skyBirds.forEach((b) => {
      const a = elapsed * b.speed + b.phase;
      b.bird.position.set(
        Math.cos(a) * b.radius,
        b.heightY + Math.sin(elapsed * 1.5 + b.phase) * 0.35,
        Math.sin(a) * (b.radius * 0.72) - 3.5
      );
      b.bird.rotation.y = Math.atan2(-Math.sin(a) * b.radius, Math.cos(a) * (b.radius * 0.72));
      b.bird.rotation.z = -0.14;
      const flap = Math.sin(elapsed * 6.5 + b.phase * 2.0) * 0.52;
      b.leftPivot.rotation.z = -flap;
      b.rightPivot.rotation.z = flap;
    });

    skyClouds.forEach((c) => {
      c.mesh.position.x += c.driftSpeed * 0.016;
      if (c.mesh.position.x > c.wrapLimit) c.mesh.position.x = -c.wrapLimit;
      c.mesh.position.y = c.baseY + Math.sin(elapsed * 0.4 + c.phase) * 0.22;
    });
  }

  return { update };
}
