import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function buatRuangan(scene) {
  scene.add(new THREE.AmbientLight(0xfff8f0, 0.55));

  const sun = new THREE.DirectionalLight(0xfffaee, 2.4);
  sun.position.set(14, 9, 4);
  // matikan bayangan cahaya matahari sementara
  // sun.castShadow = true;
  // sun.shadow.mapSize.set(2048, 2048);
  // sun.shadow.camera.near = 1;
  // sun.shadow.camera.far = 60;
  // sun.shadow.camera.left = -15;
  // sun.shadow.camera.right = 15;
  // sun.shadow.camera.top = 15;
  // sun.shadow.camera.bottom = -15;
  // sun.shadow.bias = -0.0005;
  // sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xddeeff, 0.5);
  fill.position.set(-6, 4, -6);
  scene.add(fill);

  // ukuran dasar ruangan dan lantai 2
  const lebar = 8;
  const kedalaman = 8;
  const tinggi = 4.0;
  const tinggiLantai2 = 1.7;
  const tebalDinding = 0.18;
  const tebalLantai = 0.15;
  const tebalLantai2 = tinggiLantai2;
  const tinggiAlas = 0.65;

  // papan lantai kayu polos tanpa tekstur (disamakan gaya room bbl dengan warna #FBF4EB)
  const jumlahPapan = 8;
  const celah = 0.03;
  const lebarPapan = (kedalaman - celah * (jumlahPapan - 1)) / jumlahPapan;
  const tinggiPapan = 0.16;

  // material dasar (lantai 1, lantai 2, & tangga memakai warna #FBF4EB)
  const plankMat = new THREE.MeshStandardMaterial({
    color: 0xFBF4EB,
    roughness: 0.72,
  });
  const wallTexLoader = new THREE.TextureLoader();
  const wallTex = wallTexLoader.load('./backroundDinding_blsm.png', (loaded) => {
    // potong tepi ke-5 agar pola garis vertikal menyambung mulus saat diulang
    const img = loaded.image;
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.width * 0.8));
    c.height = img.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, c.width, c.height, 0, 0, c.width, c.height);
    wallTex.image = c;
    wallTex.wrapS = THREE.RepeatWrapping;
    wallTex.wrapT = THREE.RepeatWrapping;
    wallTex.repeat.set(5, 1);
    wallTex.colorSpace = THREE.SRGBColorSpace;
    wallTex.needsUpdate = true;
  });
  wallTex.colorSpace = THREE.SRGBColorSpace;

  const wallMat = new THREE.MeshLambertMaterial({ color: 0xFFD1DC });
  const wallInnerMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: wallTex,
    roughness: 0.88,
  });
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xE4BEAE, roughness: 0.85 });
  const wallTrimMat = new THREE.MeshStandardMaterial({ color: 0xE4BEAE, roughness: 0.72 });
  const whiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

  const backWallMaterials = [
    wallMat,
    wallMat,
    wallMat,
    wallMat,
    wallInnerMat, // sisi dalam dinding belakang
    wallMat,
  ];

  // lantai utama (papan kayu berjajar warna polos)
  const plankGeo = new RoundedBoxGeometry(lebar, tinggiPapan, lebarPapan, 3, 0.06);
  for (let i = 0; i < jumlahPapan; i++) {
    const papan = new THREE.Mesh(plankGeo, plankMat);
    const posZ = lebarPapan / 2 + i * (lebarPapan + celah);
    papan.position.set(lebar / 2, -tinggiPapan / 2 + 0.015, posZ);
    papan.castShadow = true;
    papan.receiveShadow = true;
    scene.add(papan);
  }

  // helper membangun geometri dinding berlubang jendela dinamis
  const totalTinggiDinding = tinggi + tinggiAlas;

  function buatGeoDinding(lebarDinding, uvSpan, daftarLubang = []) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(lebarDinding, 0);
    shape.lineTo(lebarDinding, totalTinggiDinding);
    shape.lineTo(0, totalTinggiDinding);
    shape.closePath();

    const accepted = [];
    for (const h of daftarLubang) {
      const x1 = THREE.MathUtils.clamp(h.x1, 0.12, lebarDinding - 0.12);
      const x2 = THREE.MathUtils.clamp(h.x2, 0.12, lebarDinding - 0.12);
      const y1 = THREE.MathUtils.clamp(h.y1, tinggiAlas + 0.08, totalTinggiDinding - 0.12);
      const y2 = THREE.MathUtils.clamp(h.y2, tinggiAlas + 0.08, totalTinggiDinding - 0.12);
      if (x2 - x1 < 0.2 || y2 - y1 < 0.2) continue;
      // hindari lubang saling bertumpuk agar ExtrudeGeometry tetap rapi
      const overlap = accepted.some((a) => !(x2 <= a.x1 + 0.05 || x1 >= a.x2 - 0.05 || y2 <= a.y1 + 0.05 || y1 >= a.y2 - 0.05));
      if (overlap) continue;
      accepted.push({ x1, x2, y1, y2 });

      const hole = new THREE.Path();
      hole.moveTo(x1, y1);
      hole.lineTo(x2, y1);
      hole.lineTo(x2, y2);
      hole.lineTo(x1, y2);
      hole.closePath();
      shape.holes.push(hole);
    }

    const geo = new THREE.ExtrudeGeometry(shape, { depth: tebalDinding, bevelEnabled: false });
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, pos.getX(i) / uvSpan, (pos.getY(i) - tinggiAlas) / tinggi);
    }
    uv.needsUpdate = true;

    geo.clearGroups();
    const triCount = pos.count / 3;
    for (let t = 0; t < triCount; t++) {
      const nz = norm.getZ(t * 3);
      geo.addGroup(t * 3, 3, nz > 0.9 ? 0 : 1);
    }
    return geo;
  }

  // dinding belakang
  const dindingBelakang = new THREE.Mesh(
    buatGeoDinding(lebar + tebalDinding, lebar, []),
    [wallInnerMat, wallMat]
  );
  dindingBelakang.position.set(-tebalDinding, -tinggiAlas, -tebalDinding);
  dindingBelakang.castShadow = true;
  dindingBelakang.receiveShadow = true;
  scene.add(dindingBelakang);

  // dinding kiri (berlubang default di z = 6 untuk jendela di bawah AC + lubang dinamis untuk jendela tambahan)
  const lubangDefaultKiri = {
    x1: kedalaman - 6.55,
    x2: kedalaman - 5.45,
    y1: 1.64 + tinggiAlas,
    y2: 3.03 + tinggiAlas,
  };
  const dindingKiri = new THREE.Mesh(
    buatGeoDinding(kedalaman, kedalaman, [lubangDefaultKiri]),
    [wallInnerMat, wallMat]
  );
  dindingKiri.rotation.y = Math.PI / 2;
  dindingKiri.position.set(-tebalDinding, -tinggiAlas, kedalaman);
  dindingKiri.castShadow = true;
  dindingKiri.receiveShadow = true;
  scene.add(dindingKiri);

  // update lubang jendela secara dinamis di dinding kiri / belakang
  function updateWindowHoles(extraWindows = []) {
    const leftHoles = [lubangDefaultKiri];
    const backHoles = [];

    for (const w of extraWindows) {
      const halfW = w.halfW ?? 0.55;
      const y1 = w.yBottom + (w.offsetBottom ?? 0.14) + tinggiAlas;
      const y2 = w.yBottom + (w.offsetTop ?? 1.53) + tinggiAlas;
      if (w.wall === 'left') {
        leftHoles.push({
          x1: kedalaman - (w.coord + halfW),
          x2: kedalaman - (w.coord - halfW),
          y1,
          y2,
        });
      } else if (w.wall === 'back') {
        backHoles.push({
          x1: w.coord - halfW + tebalDinding,
          x2: w.coord + halfW + tebalDinding,
          y1,
          y2,
        });
      }
    }

    const oldKiri = dindingKiri.geometry;
    dindingKiri.geometry = buatGeoDinding(kedalaman, kedalaman, leftHoles);
    oldKiri.dispose();

    const oldBelakang = dindingBelakang.geometry;
    dindingBelakang.geometry = buatGeoDinding(lebar + tebalDinding, lebar, backHoles);
    oldBelakang.dispose();
  }

  // list atas dinding (samakan dengan room_bbl & room_btc)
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

  // alas bawah ruangan (rata di bawah papan lantai seperti room_bbl & room_btc)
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

  // lantai 2
  const kedalamanKiriL2 = 3.0;
  const pusatLengkungX = 4.6;
  const radiusLengkungX = 1.9;
  const radiusLengkungZ = 1.6;
  const lebarTangga = 1.1;

  const bentukLantai2 = new THREE.Shape();
  bentukLantai2.moveTo(0, 0);
  bentukLantai2.lineTo(lebar, 0);
  bentukLantai2.lineTo(lebar, kedalamanKiriL2);
  bentukLantai2.lineTo(pusatLengkungX + radiusLengkungX, kedalamanKiriL2);
  bentukLantai2.absellipse(pusatLengkungX, kedalamanKiriL2, radiusLengkungX, radiusLengkungZ, 0, Math.PI, false, 0);
  bentukLantai2.lineTo(0, kedalamanKiriL2);
  bentukLantai2.closePath();

  const tebalPapanL2 = 0.08;
  const lantai2Geo = new THREE.ExtrudeGeometry(bentukLantai2, {
    depth: tebalLantai2 - tebalPapanL2,
    bevelEnabled: false,
    curveSegments: 32,
  });
  lantai2Geo.rotateX(Math.PI / 2);

  // badan dinding pink lantai 2
  const lantai2 = new THREE.Mesh(lantai2Geo, wallMat);
  lantai2.position.y = tinggiLantai2 - tebalPapanL2;
  lantai2.castShadow = true;
  lantai2.receiveShadow = true;
  scene.add(lantai2);

  // papan kayu lantai 2 disamakan ukuran, celah, & teksturnya dengan lantai 1
  function batasXLantai2(z) {
    if (z <= kedalamanKiriL2) return [0, lebar];
    const t = Math.min(1, (z - kedalamanKiriL2) / radiusLengkungZ);
    const dx = radiusLengkungX * Math.sqrt(Math.max(0, 1 - t * t));
    return [pusatLengkungX - dx, pusatLengkungX + dx];
  }

  const zMaksL2 = kedalamanKiriL2 + radiusLengkungZ;
  for (let i = 0; i < jumlahPapan; i++) {
    const zA = i * (lebarPapan + celah);
    const zB = zA + lebarPapan;
    if (zA >= zMaksL2) break;

    if (zB <= kedalamanKiriL2) {
      const pGeo = new RoundedBoxGeometry(lebar, tebalPapanL2, lebarPapan, 3, 0.04);
      const papanL2 = new THREE.Mesh(pGeo, plankMat);
      papanL2.position.set(lebar / 2, tinggiLantai2 - tebalPapanL2 / 2, (zA + zB) / 2);
      papanL2.castShadow = true;
      papanL2.receiveShadow = true;
      scene.add(papanL2);
    } else {
      const zEnd = Math.min(zB, zMaksL2);
      const zSamples = [zA];
      if (zA < kedalamanKiriL2 && zEnd > kedalamanKiriL2) {
        zSamples.push(kedalamanKiriL2, kedalamanKiriL2 + 0.0001);
      }
      const stepStart = Math.max(zA, kedalamanKiriL2);
      for (let s = 1; s <= 24; s++) {
        zSamples.push(stepStart + ((zEnd - stepStart) * s) / 24);
      }

      const pShape = new THREE.Shape();
      const [xL0] = batasXLantai2(zSamples[0]);
      pShape.moveTo(xL0, -zSamples[0]);
      for (let s = 1; s < zSamples.length; s++) {
        pShape.lineTo(batasXLantai2(zSamples[s])[0], -zSamples[s]);
      }
      for (let s = zSamples.length - 1; s >= 0; s--) {
        pShape.lineTo(batasXLantai2(zSamples[s])[1], -zSamples[s]);
      }
      pShape.closePath();

      const pGeo = new THREE.ExtrudeGeometry(pShape, { depth: tebalPapanL2, bevelEnabled: false });
      pGeo.rotateX(-Math.PI / 2);

      const papanL2 = new THREE.Mesh(pGeo, plankMat);
      papanL2.position.y = tinggiLantai2 - tebalPapanL2;
      papanL2.castShadow = true;
      papanL2.receiveShadow = true;
      scene.add(papanL2);
    }
  }

  // tangga
  const jumlahTangga = 8;
  const panjangTangga = 2.4;
  const tinggiAnak = tinggiLantai2 / jumlahTangga;
  const dalamAnak = panjangTangga / jumlahTangga;
  const tebalPijakan = 0.04;
  const xTangga = lebarTangga / 2;

  const badanTanggaShape = new THREE.Shape();
  badanTanggaShape.moveTo(0, 0);
  badanTanggaShape.lineTo(panjangTangga, 0);
  for (let i = 0; i < jumlahTangga; i++) {
    const h = (i + 1) * tinggiAnak - tebalPijakan;
    const xDepan = panjangTangga - i * dalamAnak;
    const xBelakang = panjangTangga - (i + 1) * dalamAnak;
    badanTanggaShape.lineTo(xDepan, h);
    badanTanggaShape.lineTo(xBelakang, h);
  }
  badanTanggaShape.closePath();

  const badanTanggaGeo = new THREE.ExtrudeGeometry(badanTanggaShape, { depth: lebarTangga, bevelEnabled: false });
  const badanTangga = new THREE.Mesh(badanTanggaGeo, wallMat);
  badanTangga.rotation.y = -Math.PI / 2;
  badanTangga.position.set(lebarTangga, 0, kedalamanKiriL2);
  badanTangga.castShadow = true;
  badanTangga.receiveShadow = true;
  scene.add(badanTangga);

  for (let i = 0; i < jumlahTangga; i++) {
    const h = (i + 1) * tinggiAnak;
    const pz = kedalamanKiriL2 + panjangTangga - (i + 0.5) * dalamAnak;
    const pijakan = new THREE.Mesh(new THREE.BoxGeometry(lebarTangga + 0.02, tebalPijakan, dalamAnak + 0.03), plankMat);
    pijakan.position.set(xTangga, h - tebalPijakan / 2, pz + 0.015);
    pijakan.castShadow = true;
    pijakan.receiveShadow = true;
    scene.add(pijakan);
  }

  // pagar putih 
  const tinggiPagar = 0.68;

  function buatTiangUjung(px, py, pz) {
    const tiangUjung = new THREE.Mesh(new THREE.BoxGeometry(0.14, tinggiPagar + 0.04, 0.14), whiteMat);
    tiangUjung.position.set(px, py + (tinggiPagar + 0.04) / 2, pz);
    tiangUjung.castShadow = true;
    scene.add(tiangUjung);

    const alasTiang = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.18), whiteMat);
    alasTiang.position.set(px, py + 0.03, pz);
    alasTiang.castShadow = true;
    scene.add(alasTiang);

    const topi = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.07, 4), whiteMat);
    topi.rotation.y = Math.PI / 4;
    topi.position.set(px, py + tinggiPagar + 0.075, pz);
    topi.castShadow = true;
    scene.add(topi);
  }

  function buatPagarKurva(kurva, jumlahJeruji = 26, tiangAwal = true, tiangAkhir = true) {
    const titik = kurva.getSpacedPoints(jumlahJeruji);
    titik.forEach((p, idx) => {
      const awal = idx === 0;
      const akhir = idx === titik.length - 1;
      if (awal || akhir) {
        if ((awal && !tiangAwal) || (akhir && !tiangAkhir)) return;
        buatTiangUjung(p.x, p.y, p.z);
      } else {
        const jeruji = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, tinggiPagar, 12), whiteMat);
        jeruji.position.set(p.x, p.y + tinggiPagar / 2, p.z);
        jeruji.castShadow = true;
        jeruji.receiveShadow = true;
        scene.add(jeruji);
      }
    });

    // pager 
    for (let i = 0; i < titik.length - 1; i++) {
      const p1 = new THREE.Vector3(titik[i].x, titik[i].y + tinggiPagar, titik[i].z);
      const p2 = new THREE.Vector3(titik[i + 1].x, titik[i + 1].y + tinggiPagar, titik[i + 1].z);
      const panjang = p1.distanceTo(p2);

      const pegangan = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.06, panjang + 0.03), whiteMat);
      pegangan.position.copy(p1).add(p2).multiplyScalar(0.5);
      pegangan.lookAt(p2);
      pegangan.castShadow = true;
      pegangan.receiveShadow = true;
      scene.add(pegangan);

      const b1 = new THREE.Vector3(titik[i].x, titik[i].y + 0.03, titik[i].z);
      const b2 = new THREE.Vector3(titik[i + 1].x, titik[i + 1].y + 0.03, titik[i + 1].z);
      const lisBawah = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, panjang + 0.03), whiteMat);
      lisBawah.position.copy(b1).add(b2).multiplyScalar(0.5);
      lisBawah.lookAt(b2);
      lisBawah.castShadow = true;
      lisBawah.receiveShadow = true;
      scene.add(lisBawah);
    }
  }

  // pagar lantai 2
  const jalurPagarLantai2 = new THREE.CurvePath();
  const yP2 = tinggiLantai2;
  const zP2 = kedalamanKiriL2 - 0.06;
  const rxP2 = radiusLengkungX - 0.06;
  const rzP2 = radiusLengkungZ - 0.06;

  const titikLengkung = [];
  for (let i = 0; i <= 18; i++) {
    const sudut = Math.PI * (1 - i / 18);
    titikLengkung.push(new THREE.Vector3(
      pusatLengkungX + Math.cos(sudut) * rxP2,
      yP2,
      zP2 + Math.sin(sudut) * rzP2
    ));
  }

  jalurPagarLantai2.add(new THREE.LineCurve3(new THREE.Vector3(lebarTangga - 0.06, yP2, zP2), titikLengkung[0]));
  jalurPagarLantai2.add(new THREE.CatmullRomCurve3(titikLengkung));
  jalurPagarLantai2.add(new THREE.LineCurve3(titikLengkung[titikLengkung.length - 1], new THREE.Vector3(lebar - 0.08, yP2, zP2)));
  buatPagarKurva(jalurPagarLantai2, 34);

  // pagar tangga
  const jalurPagarTangga = new THREE.LineCurve3(
    new THREE.Vector3(lebarTangga - 0.06, tinggiAnak, kedalamanKiriL2 + panjangTangga - 0.1),
    new THREE.Vector3(lebarTangga - 0.06, tinggiLantai2, kedalamanKiriL2 - 0.06)
  );
  buatPagarKurva(jalurPagarTangga, 9, true, false);

  return { lebar, kedalaman, tinggi, tinggiLantai2, pusatLengkungX, zMaksL2, batasXLantai2, updateWindowHoles };
}
