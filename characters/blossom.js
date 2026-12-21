import * as THREE from 'three';

export function createBlossom() {
  const blossom = new THREE.Group();

  // Palet warna Blossom
  const matKulit = new THREE.MeshLambertMaterial({ color: 0xfad6c2 });
  const matRambut = new THREE.MeshLambertMaterial({ color: 0xff9424, side: THREE.DoubleSide });
  const matPita = new THREE.MeshLambertMaterial({ color: 0xff1100 });
  const matBaju = new THREE.MeshLambertMaterial({ color: 0xf44557 });
  const matHitam = new THREE.MeshLambertMaterial({ color: 0x1a1a1a });
  const matPutih = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const matIris = new THREE.MeshLambertMaterial({ color: 0xf44557 });

  const headGroup = new THREE.Group();
  blossom.add(headGroup);

  // 1. Kepala (ukuran & skala sama persis dengan Buttercup)
  const kepala = new THREE.Mesh(new THREE.SphereGeometry(1.2, 48, 48), matKulit);
  kepala.scale.set(1.15, 0.95, 0.96);
  kepala.position.set(0, 0.85, 0);
  headGroup.add(kepala);

  // 2. Mata kiri & kanan (melengkung menempel persis mengikuti bola kepala Buttercup)
  const grupMata = new THREE.Group();
  grupMata.position.set(0, 0.85, 0);
  grupMata.scale.set(
    1.2 * 1.15 + 0.015,
    1.2 * 0.95 + 0.015,
    1.2 * 0.96 + 0.015
  );

  const geoOutline = new THREE.SphereGeometry(0.996, 48, 24, 0, Math.PI * 2, 0, 0.453);
  geoOutline.rotateX(Math.PI / 2);

  const geoSclera = new THREE.SphereGeometry(1.000, 48, 24, 0, Math.PI * 2, 0, 0.442);
  geoSclera.rotateX(Math.PI / 2);

  const geoIris = new THREE.SphereGeometry(1.005, 48, 24, 0, Math.PI * 2, 0, 0.375);
  geoIris.rotateX(Math.PI / 2);

  const geoPupil = new THREE.SphereGeometry(1.010, 48, 24, 0, Math.PI * 2, 0, 0.265);
  geoPupil.rotateX(Math.PI / 2);

  const geoKilau = new THREE.SphereGeometry(1.015, 48, 24, 0, Math.PI * 2, 0, 0.105);
  geoKilau.rotateX(Math.PI / 2);

  const geoKedipTutup = new THREE.SphereGeometry(1.018, 36, 20, 0, Math.PI * 2, 0, 0.47);
  geoKedipTutup.rotateX(Math.PI / 2);
  const geoKedipGaris = new THREE.TorusGeometry(1.020, 0.013, 10, 32, 0.82);
  geoKedipGaris.rotateZ(Math.PI / 2 - 0.41);
  geoKedipGaris.rotateX(Math.PI / 2);

  const kedipList = [];

  function buatMata(sisi) {
    const mata = new THREE.Group();
    mata.rotation.set(0.06, sisi * 0.48, 0, 'YXZ');

    const outline = new THREE.Mesh(geoOutline, matHitam);
    const sclera = new THREE.Mesh(geoSclera, matPutih);

    const iris = new THREE.Mesh(geoIris, matIris);
    iris.rotation.set(0.015, -sisi * 0.070, 0);

    const pupil = new THREE.Mesh(geoPupil, matHitam);
    pupil.rotation.set(0.02, -sisi * 0.19, 0);

    const kilau = new THREE.Mesh(geoKilau, matPutih);
    kilau.rotation.set(-0.005, -sisi * 0.19, 0);

    const kedipGroup = new THREE.Group();
    kedipGroup.add(
      new THREE.Mesh(geoKedipTutup, matKulit),
      new THREE.Mesh(geoKedipGaris, matHitam)
    );
    kedipGroup.visible = false;
    kedipList.push(kedipGroup);

    mata.add(outline, sclera, iris, pupil, kilau, kedipGroup);
    return mata;
  }

  grupMata.add(buatMata(-1));
  grupMata.add(buatMata(1));
  headGroup.add(grupMata);

  // 3. Mulut senyum terbuka bentuk D dengan lidah menempel di wajah
  const mulutGroup = new THREE.Group();
  mulutGroup.position.set(0, 0.33, 1.012);
  mulutGroup.rotation.x = 0.45;

  const sOutline = new THREE.Shape();
  sOutline.moveTo(-0.17, 0.065);
  sOutline.quadraticCurveTo(0, 0.015, 0.17, 0.065);
  sOutline.bezierCurveTo(0.185, -0.24, -0.185, -0.24, -0.17, 0.065);
  const geoMulutOutline = new THREE.ExtrudeGeometry(sOutline, { depth: 0.045, bevelEnabled: false, curveSegments: 24 });
  geoMulutOutline.translate(0, 0, -0.0225);
  mulutGroup.add(new THREE.Mesh(geoMulutOutline, matHitam));

  const sDalam = new THREE.Shape();
  sDalam.moveTo(-0.145, 0.042);
  sDalam.quadraticCurveTo(0, -0.005, 0.145, 0.042);
  sDalam.bezierCurveTo(0.158, -0.208, -0.158, -0.208, -0.145, 0.042);
  const mulutDalam = new THREE.Mesh(
    new THREE.ShapeGeometry(sDalam, 24),
    new THREE.MeshLambertMaterial({ color: 0x87273b })
  );
  mulutDalam.position.z = 0.024;
  mulutGroup.add(mulutDalam);

  const sLidah = new THREE.Shape();
  sLidah.moveTo(-0.105, -0.085);
  sLidah.quadraticCurveTo(0, -0.025, 0.105, -0.085);
  sLidah.bezierCurveTo(0.115, -0.195, -0.115, -0.195, -0.105, -0.085);
  const lidah = new THREE.Mesh(
    new THREE.ShapeGeometry(sLidah, 24),
    new THREE.MeshLambertMaterial({ color: 0xf26b8c })
  );
  lidah.position.z = 0.027;
  mulutGroup.add(lidah);

  headGroup.add(mulutGroup);

  // 4. Rambut kepala & poni 3 segitiga (tengah + kiri + kanan) menempel rapi
  const grupRambut = new THREE.Group();
  grupRambut.position.set(0, 0.85, 0);
  grupRambut.scale.set(
    1.2 * 1.15 + 0.045,
    1.2 * 0.95 + 0.045,
    1.2 * 0.96 + 0.045
  );

  const maxTheta = Math.PI * 0.999;
  const geoRambut = new THREE.SphereGeometry(1.0, 96, 48, 0, Math.PI * 2, 0, maxTheta);
  const pos = geoRambut.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const theta = Math.acos(THREE.MathUtils.clamp(y, -1, 1));
    const phi = Math.atan2(z, -x);

    let thetaBatas;
    if (z <= 0) {
      thetaBatas = Math.PI * 0.80;
    } else {
      const sudutDahi = Math.abs(phi - Math.PI / 2);

      if (sudutDahi < 0.14) {
        thetaBatas = 0.92 + (sudutDahi / 0.14) * (1.30 - 0.92);
      } else if (sudutDahi < 0.40) {
        thetaBatas = 1.30;
      } else if (sudutDahi < 0.60) {
        const t = Math.abs(sudutDahi - 0.50) / 0.10;
        thetaBatas = 1.00 + t * (1.32 - 1.00);
      } else if (sudutDahi < 0.86) {
        thetaBatas = 1.32 + ((sudutDahi - 0.60) / 0.26) * 0.08;
      } else {
        const t = (sudutDahi - 0.86) / (Math.PI / 2 - 0.86);
        const smooth = t * t * (3 - 2 * t);
        thetaBatas = 1.40 + smooth * (Math.PI * 0.80 - 1.40);
      }
    }

    if (theta > thetaBatas) {
      const skala = Math.sin(thetaBatas) / Math.max(Math.sin(theta), 0.0001);
      pos.setXYZ(i, x * skala, Math.cos(thetaBatas), z * skala);
    }
  }

  geoRambut.computeVertexNormals();
  grupRambut.add(new THREE.Mesh(geoRambut, matRambut));
  headGroup.add(grupRambut);

  // 5. Kuncir satu di belakang (melengkung huruf S dari belakang pita lalu melebar di ujung bawah)
  const kurvaKuncir = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0,  1.88, -0.35),
    new THREE.Vector3(0,  1.78, -1.30),
    new THREE.Vector3(0,  0.60, -1.62),
    new THREE.Vector3(0, -0.35, -1.42),
    new THREE.Vector3(0, -1.00, -1.85),
  ]);

  const geoKuncir = new THREE.CylinderGeometry(1, 1, 1, 36, 40);
  const kPos = geoKuncir.attributes.position;
  for (let i = 0; i < kPos.count; i++) {
    const x = kPos.getX(i);
    const y = kPos.getY(i); // +0.5 (pangkal atas) s/d -0.5 (ujung bawah)
    const z = kPos.getZ(i);
    const t = THREE.MathUtils.clamp(0.5 - y, 0, 1);

    const titik = kurvaKuncir.getPoint(t);
    const arah = kurvaKuncir.getTangent(t);
    // Normal di bidang YZ tegak lurus terhadap arah kurva
    const normalYZ = new THREE.Vector3(0, -arah.z, arah.y).normalize();

    const lebarX = 0.22 + 0.72 * Math.pow(t, 1.35) + 0.16 * Math.sin(t * Math.PI);
    const tebal = 0.18 + 0.22 * Math.sin(t * Math.PI * 0.85) + 0.14 * Math.pow(t, 3);

    kPos.setXYZ(
      i,
      titik.x + x * lebarX,
      titik.y + normalYZ.y * (z * tebal),
      titik.z + normalYZ.z * (z * tebal)
    );
  }
  geoKuncir.computeVertexNormals();

  const kuncirBelakang = new THREE.Mesh(geoKuncir, matRambut);
  headGroup.add(kuncirBelakang);

  // 6. Pita merah besar di atas kepala (bulat & halus dari samping seperti di gambar)
  const ikatPita = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 20), matPita);
  ikatPita.scale.set(1.2, 0.85, 0.85);
  ikatPita.position.set(0, 2.02, -0.10);
  headGroup.add(ikatPita);

  const geoDaunPita = new THREE.SphereGeometry(1, 32, 24);
  const pPos = geoDaunPita.attributes.position;
  for (let i = 0; i < pPos.count; i++) {
    const x = pPos.getX(i);
    const y = pPos.getY(i);
    const z = pPos.getZ(i);
    const t = (y + 1) / 2; // 0 di pangkal bawah, 1 di ujung atas
    const lebar = 0.26 + 0.14 * Math.sin(t * Math.PI) - 0.10 * t;
    pPos.setXYZ(i, x * lebar, y * 0.68, z * (lebar * 0.65));
  }
  geoDaunPita.computeVertexNormals();

  function buatDaunPita(sisi) {
    const daun = new THREE.Mesh(geoDaunPita, matPita);
    daun.position.set(sisi * 0.32, 2.54, -0.10);
    daun.rotation.z = -sisi * 0.26;
    return daun;
  }

  headGroup.add(buatDaunPita(-1));
  headGroup.add(buatDaunPita(1));

  // 7. Badan / Gaun pink dengan garis hitam di tengah (ukuran sama persis dengan Bubbles)
  const bajuAtas = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.37, 0.32, 32), matBaju);
  bajuAtas.position.set(0, -0.36, 0);
  blossom.add(bajuAtas);

  const bajuTengah = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.46, 0.32, 32), matHitam);
  bajuTengah.position.set(0, -0.68, 0);
  blossom.add(bajuTengah);

  const bajuBawah = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.55, 0.30, 32), matBaju);
  bajuBawah.position.set(0, -0.99, 0);
  blossom.add(bajuBawah);

  // 8. Tangan kiri & kanan dengan pivot bahu agar bisa diangkat saat animasi loncat
  function buatTangan(sisi) {
    const bahu = new THREE.Group();
    bahu.position.set(sisi * 0.35, -0.33, 0.02);
    bahu.rotation.z = sisi * 0.42;

    const tangan = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.34, 12, 24), matKulit);
    tangan.position.set(0, -0.25, 0);
    bahu.add(tangan);
    return bahu;
  }

  const armL = buatTangan(-1);
  const armR = buatTangan(1);
  blossom.add(armL, armR);

  // 9. Kaki putih & sepatu hitam (ukuran & posisi sama persis dengan Bubbles)
  function buatKaki(sisi) {
    const kaki = new THREE.Group();

    const kaus = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.135, 0.50, 24), matPutih);
    kaus.position.set(0, -0.25, 0);
    kaki.add(kaus);

    const sepatu = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 24), matHitam);
    sepatu.scale.set(0.95, 0.75, 1.32);
    sepatu.position.set(0, -0.54, 0.05);
    kaki.add(sepatu);

    const detail = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), matPutih);
    detail.scale.set(0.95, 0.42, 0.85);
    detail.position.set(0, -0.435, 0.07);
    kaki.add(detail);

    kaki.position.set(sisi * 0.21, -1.11, 0);
    return kaki;
  }

  const legL = buatKaki(-1);
  const legR = buatKaki(1);
  blossom.add(legL, legR);

  blossom.userData.head = headGroup;
  blossom.userData.arms = [armL, armR];
  blossom.userData.legs = [legL, legR];
  blossom.userData.setBlink = (closed) => {
    kedipList.forEach((k) => { k.visible = closed; });
  };

  return blossom;
}
