import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// jembatan kayu melengkung
function buatJembatanKayu(mapWorld, startPt, endPt, tinggiLengkung = 0.88) {
  const grup = new THREE.Group();
  const midPt = startPt.clone().lerp(endPt, 0.5);
  midPt.y += tinggiLengkung;

  const curve = new THREE.QuadraticBezierCurve3(startPt, midPt, endPt);
  const panjang = startPt.distanceTo(endPt);
  const jumlahPapan = Math.max(12, Math.round(panjang * 2.2));

  const matPapan1 = new THREE.MeshStandardMaterial({ color: 0xd9ab7e, roughness: 0.82 });
  const matPapan2 = new THREE.MeshStandardMaterial({ color: 0xc99667, roughness: 0.84 });
  const matTiang = new THREE.MeshStandardMaterial({ color: 0xa67346, roughness: 0.8 });
  const matTali = new THREE.MeshStandardMaterial({ color: 0xead8bc, roughness: 0.88 });

  const lebarJembatan = 1.48;
  const plankGeo = new RoundedBoxGeometry(lebarJembatan, 0.11, 0.33, 2, 0.025);

  const leftRopePts = [];
  const rightRopePts = [];
  const leftBeamPts = [];
  const rightBeamPts = [];
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= jumlahPapan; i++) {
    const t = i / jumlahPapan;
    const pt = curve.getPoint(t);
    const tangent = curve.getTangent(t).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, up).normalize();

    const papan = new THREE.Mesh(plankGeo, i % 2 === 0 ? matPapan1 : matPapan2);
    papan.position.copy(pt);
    papan.lookAt(pt.clone().add(tangent));
    papan.castShadow = true;
    papan.receiveShadow = true;
    grup.add(papan);

    const postOffset = lebarJembatan * 0.48;
    const beamOffset = lebarJembatan * 0.34;
    const tinggiTiang = 0.72;
    const sag = Math.sin(t * Math.PI) * 0.08;

    leftRopePts.push(pt.clone().addScaledVector(right, -postOffset).add(new THREE.Vector3(0, tinggiTiang - sag, 0)));
    rightRopePts.push(pt.clone().addScaledVector(right, postOffset).add(new THREE.Vector3(0, tinggiTiang - sag, 0)));
    leftBeamPts.push(pt.clone().addScaledVector(right, -beamOffset).add(new THREE.Vector3(0, -0.09, 0)));
    rightBeamPts.push(pt.clone().addScaledVector(right, beamOffset).add(new THREE.Vector3(0, -0.09, 0)));

    const isEnd = i === 0 || i === jumlahPapan;
    if (isEnd || i % 4 === 0) {
      // tiang ujung lebih panjang biar nancap ke pulau
      const extraDepth = isEnd ? 0.95 : 0.12;
      const totalH = tinggiTiang + extraDepth;
      const postRadius = isEnd ? 0.085 : 0.062;
      [-1, 1].forEach((sisi) => {
        const tiang = new THREE.Mesh(new THREE.CylinderGeometry(postRadius * 0.92, postRadius * 1.08, totalH, 10), matTiang);
        tiang.position.copy(pt).addScaledVector(right, sisi * postOffset);
        tiang.position.y += tinggiTiang - totalH * 0.5;
        tiang.castShadow = true;
        grup.add(tiang);

        const tutup = new THREE.Mesh(new THREE.SphereGeometry(isEnd ? 0.11 : 0.082, 10, 8), matPapan1);
        tutup.position.copy(pt).addScaledVector(right, sisi * postOffset);
        tutup.position.y += tinggiTiang + 0.04;
        grup.add(tutup);
      });

      // papan pijakan di ujung jembatan
      if (isEnd) {
        const deck = new THREE.Mesh(new RoundedBoxGeometry(lebarJembatan + 0.28, 0.14, 0.56, 2, 0.03), matTiang);
        deck.position.copy(pt).add(new THREE.Vector3(0, -0.04, 0));
        deck.lookAt(pt.clone().add(tangent).add(new THREE.Vector3(0, -0.04, 0)));
        deck.castShadow = true;
        deck.receiveShadow = true;
        grup.add(deck);
      }
    }
  }

  [leftBeamPts, rightBeamPts].forEach((pts) => {
    const beam = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.065, 8, false), matTiang);
    beam.castShadow = true;
    grup.add(beam);
  });

  [leftRopePts, rightRopePts].forEach((pts) => {
    const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.036, 8, false), matTali);
    rope.castShadow = true;
    grup.add(rope);
  });

  mapWorld.add(grup);
  return { grup, curve };
}

// nyambungin jembatan
export function buatSemuaJembatan(mapWorld, centerPos, islandConfig) {
  const hubRadius = 3.92;
  const outerRadius = 3.35;
  const hubDeckY = 0.62;
  const outerDeckY = 0.48;

  function sambungDariTengah(targetPos) {
    const dir = targetPos.clone().sub(centerPos).setY(0).normalize();
    const startPt = centerPos.clone().addScaledVector(dir, hubRadius).setY(centerPos.y + hubDeckY);
    const endPt = targetPos.clone().addScaledVector(dir, -outerRadius).setY(targetPos.y + outerDeckY);
    return { startPt, endPt, ...buatJembatanKayu(mapWorld, startPt, endPt, 0.78) };
  }

  const bridgeBlsm = sambungDariTengah(islandConfig[0].pos.clone());
  const bridgeBtc = sambungDariTengah(islandConfig[1].pos.clone());
  const bridgeBbl = sambungDariTengah(islandConfig[2].pos.clone());

  const mapPathCurve = new THREE.CatmullRomCurve3([
    centerPos.clone().setY(hubDeckY),
    bridgeBlsm.startPt,
    bridgeBlsm.curve.getPoint(0.5),
    bridgeBlsm.endPt,
    bridgeBlsm.curve.getPoint(0.5),
    centerPos.clone().setY(hubDeckY),
    bridgeBbl.startPt,
    bridgeBbl.curve.getPoint(0.5),
    bridgeBbl.endPt,
    bridgeBbl.curve.getPoint(0.5),
    centerPos.clone().setY(hubDeckY),
    bridgeBtc.startPt,
    bridgeBtc.curve.getPoint(0.5),
    bridgeBtc.endPt,
    bridgeBtc.curve.getPoint(0.5),
  ], true);

  return { mapPathCurve };
}
