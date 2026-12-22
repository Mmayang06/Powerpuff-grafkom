import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function createProfessor() {
  const matKulit = new THREE.MeshLambertMaterial({ color: 0xFFDCC4 });
  const matHitam = new THREE.MeshLambertMaterial({ color: 0x1A1A1A });
  const matJas = new THREE.MeshLambertMaterial({ color: 0xFFFFFF });
  const matJasBayangan = new THREE.MeshLambertMaterial({ color: 0xEAF0F6 });
  const matPutih = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });

  const professor = new THREE.Group();

  // Kepala kotak membulat khas Professor Utonium
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.48, 0);
  professor.add(headGroup);

  const kepala = new THREE.Mesh(new RoundedBoxGeometry(0.96, 1.18, 0.84, 5, 0.16), matKulit);
  headGroup.add(kepala);

  // Leher
  const leher = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.34, 20), matKulit);
  leher.position.set(0, -0.64, -0.02);
  headGroup.add(leher);

  // Telinga kiri & kanan
  const geoTelinga = new THREE.SphereGeometry(0.13, 16, 14);
  [-1, 1].forEach((sisi) => {
    const telinga = new THREE.Mesh(geoTelinga, matKulit);
    telinga.scale.set(0.55, 1.0, 0.7);
    telinga.position.set(sisi * 0.50, -0.02, -0.02);
    headGroup.add(telinga);
  });

  // Rambut hitam rata atas + bagian belakang & jambang
  const rambutAtas = new THREE.Mesh(new RoundedBoxGeometry(1.02, 0.28, 0.90, 4, 0.08), matHitam);
  rambutAtas.position.set(0, 0.56, -0.02);
  rambutAtas.rotation.z = -0.04;
  headGroup.add(rambutAtas);

  const rambutBelakang = new THREE.Mesh(new RoundedBoxGeometry(1.00, 0.82, 0.36, 4, 0.08), matHitam);
  rambutBelakang.position.set(0, 0.18, -0.30);
  headGroup.add(rambutBelakang);

  [-1, 1].forEach((sisi) => {
    const sisiRambut = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.44, 0.48, 3, 0.04), matHitam);
    sisiRambut.position.set(sisi * 0.46, 0.30, -0.14);
    headGroup.add(sisiRambut);
  });

  // Alis tebal
  const geoAlis = new RoundedBoxGeometry(0.26, 0.085, 0.07, 2, 0.02);
  const alisKiri = new THREE.Mesh(geoAlis, matHitam);
  alisKiri.position.set(-0.18, 0.28, 0.42);
  alisKiri.rotation.z = 0.08;
  const alisKanan = new THREE.Mesh(geoAlis, matHitam);
  alisKanan.position.set(0.18, 0.28, 0.42);
  alisKanan.rotation.z = -0.05;
  headGroup.add(alisKiri, alisKanan);

  // Mata kalem ramah (setengah lingkaran bawah + pupil + kilau)
  [-1, 1].forEach((sisi) => {
    const mata = new THREE.Group();
    mata.position.set(sisi * 0.18, 0.15, 0.415);

    const sclera = new THREE.Mesh(
      new THREE.SphereGeometry(0.115, 20, 16, 0, Math.PI * 2, Math.PI * 0.36, Math.PI * 0.64),
      matPutih
    );
    sclera.scale.set(1.0, 0.85, 0.35);

    const kelopak = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.045, 0.06, 2, 0.015), matHitam);
    kelopak.position.set(0, 0.045, 0.02);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 14), matHitam);
    pupil.scale.set(1, 1, 0.35);
    pupil.position.set(0, -0.01, 0.032);

    const kilau = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), matPutih);
    kilau.position.set(0.018, 0.01, 0.048);

    mata.add(sclera, kelopak, pupil, kilau);
    headGroup.add(mata);
  });

  // Hidung mancung kartun
  const hidung = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.26, 4), matKulit);
  hidung.rotation.y = Math.PI / 4;
  hidung.rotation.x = 0.38;
  hidung.position.set(0, 0.02, 0.47);
  headGroup.add(hidung);

  // Senyum hangat
  const mulut = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 10, 20, Math.PI), matHitam);
  mulut.position.set(0, -0.18, 0.42);
  mulut.rotation.z = Math.PI;
  headGroup.add(mulut);

  // Badan: Jas lab putih panjang + kerah + dasi hitam
  const torso = new THREE.Group();
  torso.position.set(0, 0.10, 0);
  professor.add(torso);

  const jas = new THREE.Mesh(new RoundedBoxGeometry(1.16, 1.56, 0.72, 5, 0.14), matJas);
  torso.add(jas);

  // Kerah V-neck & dasi hitam
  [-1, 1].forEach((sisi) => {
    const kerah = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.34, 0.10, 2, 0.02), matJasBayangan);
    kerah.position.set(sisi * 0.16, 0.64, 0.34);
    kerah.rotation.z = -sisi * 0.42;
    torso.add(kerah);
  });

  const simpulDasi = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.13, 0.08, 2, 0.02), matHitam);
  simpulDasi.position.set(0, 0.64, 0.365);
  const batangDasi = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.56, 4), matHitam);
  batangDasi.rotation.y = Math.PI / 4;
  batangDasi.rotation.z = Math.PI;
  batangDasi.scale.set(1.0, 1.0, 0.35);
  batangDasi.position.set(0, 0.36, 0.365);
  torso.add(simpulDasi, batangDasi);

  // Tangan kiri & kanan (punya bahu + siku supaya bisa bersedekap, melambai, atau menunjuk)
  function buatLengan(sisi) {
    const bahu = new THREE.Group();
    bahu.position.set(sisi * 0.62, 0.58, 0.04);

    const lenganAtas = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.36, 10, 18), matJas);
    lenganAtas.position.set(0, -0.22, 0);
    bahu.add(lenganAtas);

    const siku = new THREE.Group();
    siku.position.set(0, -0.44, 0);
    bahu.add(siku);

    const lenganBawah = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.34, 10, 18), matJas);
    lenganBawah.position.set(0, -0.20, 0);
    siku.add(lenganBawah);

    const tangan = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 14), matKulit);
    tangan.scale.set(1.0, 1.15, 0.8);
    tangan.position.set(0, -0.44, 0);
    siku.add(tangan);

    return { bahu, siku };
  }

  const armL = buatLengan(-1);
  const armR = buatLengan(1);
  torso.add(armL.bahu, armR.bahu);

  // Celana & sepatu hitam
  const kakiGroup = new THREE.Group();
  kakiGroup.position.set(0, -0.68, 0);
  professor.add(kakiGroup);

  [-1, 1].forEach((sisi) => {
    const celana = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.72, 20), matHitam);
    celana.position.set(sisi * 0.24, -0.34, 0);
    kakiGroup.add(celana);

    const sepatu = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 16), matHitam);
    sepatu.scale.set(0.92, 0.56, 1.55);
    sepatu.position.set(sisi * 0.24, -0.74, 0.08);
    kakiGroup.add(sepatu);
  });

  let currentPose = 'idle';

  function applyPose(pose) {
    currentPose = pose;
    if (pose === 'wave') {
      armL.bahu.rotation.set(0.08, 0, -0.22);
      armL.siku.rotation.set(-0.25, 0, 0.15);

      armR.bahu.rotation.set(-0.25, 0, 2.35);
      armR.siku.rotation.set(-0.45, 0, 0.25);
    } else if (pose === 'point') {
      armL.bahu.rotation.set(-0.45, 0.25, -1.05);
      armL.siku.rotation.set(-0.35, 0, 0);

      armR.bahu.rotation.set(0.25, -0.3, 0.35);
      armR.siku.rotation.set(-1.1, -0.5, 0);
    } else {
      // 'idle': pose bersedekap ramah
      armL.bahu.rotation.set(-0.55, 0.35, -0.32);
      armL.siku.rotation.set(-1.25, 0.85, 0.35);

      armR.bahu.rotation.set(-0.62, -0.35, 0.32);
      armR.siku.rotation.set(-1.20, -0.85, -0.35);
    }
  }

  applyPose('idle');

  professor.userData.setPose = applyPose;
  professor.userData.updateAnim = (elapsed) => {
    headGroup.rotation.y = Math.sin(elapsed * 1.1) * 0.08;
    headGroup.rotation.x = Math.sin(elapsed * 1.8) * 0.03;
    torso.position.y = 0.10 + Math.sin(elapsed * 2.1) * 0.015;

    if (currentPose === 'wave') {
      armR.bahu.rotation.z = 2.35 + Math.sin(elapsed * 7.5) * 0.22;
    } else if (currentPose === 'point') {
      armL.bahu.rotation.z = -1.05 + Math.sin(elapsed * 4.5) * 0.08;
    }
  };

  return professor;
}
