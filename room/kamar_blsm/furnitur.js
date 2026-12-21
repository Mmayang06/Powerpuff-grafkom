import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js';

export function loadSemuaFurnitur({ scene, gltfLoader, room, addToInventoryTray, addToInventoryGroup }) {
  const { lebar, kedalaman, tinggi, tinggiLantai2, pusatLengkungX } = room;

  // manggil template kids_bedroom dengan warna disesuaikan tema kamar Blossom (putih & pink pastel), matte
  gltfLoader.load('../../template/kids_bedroom.glb', (gltf) => {
    const bed = gltf.scene;
    const warnaKidsBed = {
      M_7____c: 0xffffff, // rangka & headboard putih
      M_7_Mat3d66_1155616_29_8705: 0xffffff, // bantal belakang putih
      M_7_Mat3d66_1155616_33_920: 0xffd1dc, // bantal tengah pink muda
      M_7_Mat3d66_1155616_108_8725: 0xff8da1, // bantal kecil depan pink cerah
      M_7_Mat3d66_1155616_28_8405: 0xfffaf3, // sprei kasur krem putih
      M_7_Mat3d66_1155616_31_6027: 0xff82af, // selimut utama pink cerah
      M_7_Mat3d66_1155616_31_6027_1: 0xffb6c1, // lipatan selimut pink pastel
    };

    bed.traverse((child) => {
      if (!child.isMesh || !child.material) return;
      child.castShadow = true;
      child.receiveShadow = true;
      const matName = child.material.name;
      let hexBaru = warnaKidsBed[matName];

      // warna bantal dibuat bervariasi: biru, butter yellow, putih, & pink
      if (child.name.includes('Mesh3')) hexBaru = 0x89c7e7;      // bantal tinggi belakang -> biru
      else if (child.name.includes('Mesh4')) hexBaru = 0xfff2a6; // bantal baris tengah -> butter yellow
      else if (child.name.includes('Mesh5')) hexBaru = 0xffffff; // bantal datar bawah -> putih
      else if (child.name.includes('Mesh8')) hexBaru = 0xffc2d1; // bantal depan -> pink pastel
      else if (child.name.includes('Mesh9')) hexBaru = 0xfff099; // bantal kecil tengah -> butter yellow

      if (hexBaru !== undefined) {
        // telinga headboard (Mesh2 & Mesh7) diberi pink pastel agar senada dengan ruangan
        const isEar = matName === 'M_7____c' && (child.name.includes('Mesh2') || child.name.includes('Mesh7'));
        child.material = new THREE.MeshStandardMaterial({
          color: isEar ? 0xffb6c1 : hexBaru,
          metalness: 0,
          roughness: 0.92,
          envMapIntensity: 0,
          side: THREE.DoubleSide,
        });
      } else {
        child.material = child.material.clone();
        child.material.metalness = 0;
        child.material.roughness = 0.92;
        child.material.envMapIntensity = 0;
        child.material.needsUpdate = true;
      }
    });

    const rawBox = new THREE.Box3().setFromObject(bed);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const skala = 2.75 / Math.max(rawSize.x, rawSize.y, rawSize.z);
    bed.scale.setScalar(skala);

    const box = new THREE.Box3().setFromObject(bed);
    const center = box.getCenter(new THREE.Vector3());
    bed.position.set(pusatLengkungX - center.x, tinggiLantai2 - box.min.y, 1.35 - center.z);
    scene.add(bed);
    addToInventoryTray('Kasur', bed);
  });

  // manggil template desktop_design_cute warna pink (hilangkan bagian ungu) mepet tembok belakang
  gltfLoader.load('../../template/blsm/room/desktop_design_cute.glb', (gltf) => {
    const desk = gltf.scene;
    const warnaPinkDesk = {
      Material_76: 0xffc2cd, // meja
      Material_72: 0xffd1dc, // laci
      Material_65: 0xff8da1, // aksen & rak
      Material_66: 0xff8da1, // kursi
      Material_59: 0xff8da1, // keyboard
      Material_60: 0xffb6c1, // tombol keyboard ungu -> pink
      Material_64: 0xffb6c1,
      Material_80: 0xff8da1,
      Material_58: 0xffd1dc,
      Material_83: 0xffc2cd,
      Material_88: 0xff8da1,
      Material_63: 0xff8da1,
      Str001__0: 0xffb6c1,
    };
    desk.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;
      const matName = child.material.name;
      if (warnaPinkDesk[matName] !== undefined) {
        if (matName === 'Material_76' || matName === 'Material_72') {
          child.material.map = null;
        }
        child.material.color.setHex(warnaPinkDesk[matName]);
        child.material.needsUpdate = true;
      }
    });

    const rawBox = new THREE.Box3().setFromObject(desk);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const skala = 1.55 / Math.max(rawSize.x, rawSize.y, rawSize.z);
    desk.scale.setScalar(skala);
    desk.rotation.y = 0;

    const box = new THREE.Box3().setFromObject(desk);
    const center = box.getCenter(new THREE.Vector3());
    desk.position.set(6.55 - center.x, tinggiLantai2 - box.min.y, 0.68 - center.z);
    scene.add(desk);
    addToInventoryTray('Meja Komputer', desk);
  });

  // fungsi untuk muat file .glb langsung dari folder template/
  function loadTemplateGLB(file, x, y, z, rotY = 0, ukuran = 1.5, warnaBaru = {}, textureBaru = {}, matte = false, label = '', onLoaded = null) {
    gltfLoader.load('../../template/' + file, (gltf) => {
      const obj = gltf.scene;
      obj.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          if (textureBaru[child.material.name] !== undefined) {
            child.material.map = textureBaru[child.material.name];
            child.material.color.setHex(0xffffff);
            child.material.needsUpdate = true;
          }
          if (warnaBaru[child.material.name] !== undefined) {
            child.material.color.setHex(warnaBaru[child.material.name]);
          }
          if (matte) {
            child.material.metalness = 0;
            child.material.roughness = 1;
            child.material.envMapIntensity = 0;
          }
        }
      });

      const rawBox = new THREE.Box3().setFromObject(obj);
      const rawSize = rawBox.getSize(new THREE.Vector3());
      const skala = ukuran / Math.max(rawSize.x, rawSize.y, rawSize.z);
      obj.scale.setScalar(skala);
      obj.rotation.y = rotY;

      const box = new THREE.Box3().setFromObject(obj);
      const center = box.getCenter(new THREE.Vector3());
      obj.position.set(x - center.x, y - box.min.y, z - center.z);
      scene.add(obj);
      if (onLoaded) onLoaded(obj);
      else if (label) addToInventoryTray(label, obj);
    });
  }

  // Load powerpuff to canvas
  const ppgCanvasTex = new THREE.TextureLoader().load('ppg_canvas.jpg', () => {
    refreshInventoryGroup('lukis');
  });
  ppgCanvasTex.colorSpace = THREE.SRGBColorSpace;
  ppgCanvasTex.flipY = true;
  gltfLoader.load('../../template/blsm/room/Canvas.glb', (gltf) => {
    const obj = gltf.scene;
    obj.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;
      if (child.material.name === 'Material.003') {
        child.material.color.setHex(0xe6d4be);
      }
      if (child.material.name === 'Material.034') {
        // powerpuff canvas
        const pos = child.geometry.attributes.position;
        const box = new THREE.Box3().setFromBufferAttribute(pos);
        const uvs = new Float32Array(pos.count * 2);
        const spanY = box.max.y - box.min.y || 1;
        const spanZ = box.max.z - box.min.z || 1;
        for (let i = 0; i < pos.count; i++) {
          uvs[i * 2] = 1 - (pos.getY(i) - box.min.y) / spanY;
          uvs[i * 2 + 1] = (pos.getZ(i) - box.min.z) / spanZ;
        }
        child.geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        child.material.map = ppgCanvasTex;
        child.material.color.setHex(0xffffff);
        child.material.needsUpdate = true;
      }
    });

    const rawBox = new THREE.Box3().setFromObject(obj);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const skala = 1.1 / Math.max(rawSize.x, rawSize.y, rawSize.z);
    obj.scale.setScalar(skala);
    obj.rotation.y = 0;

    const box = new THREE.Box3().setFromObject(obj);
    const center = box.getCenter(new THREE.Vector3());
    obj.position.set(7.65 - center.x, tinggiLantai2 - box.min.y, 1.75 - center.z);
    scene.add(obj);
    addToInventoryGroup('lukis', 'Set Lukis', 2, obj);
  });

  // standing mirror
  loadTemplateGLB('standing_mirror.glb', 1.88, tinggiLantai2, 0.35, 0, 1.35, {}, {}, false, 'Cermin');

  // rak buku lantai 2
  gltfLoader.load('../../template/blsm/room/bookshelf.glb', (gltf) => {
    const shelf = gltf.scene;

    shelf.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;

      if (!child.name.includes('Books')) {
        child.material = new THREE.MeshStandardMaterial({
          color: 0xffb6c1, // rangka rak pink pastel senada room blsm
          metalness: 0,
          roughness: 0.82,
          envMapIntensity: 0,
        });
      }
    });

    const rawBox = new THREE.Box3().setFromObject(shelf);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    shelf.scale.setScalar(1.35 / Math.max(rawSize.x, rawSize.y, rawSize.z));

    const box = new THREE.Box3().setFromObject(shelf);
    const center = box.getCenter(new THREE.Vector3());
    shelf.position.set(2.9 - center.x, tinggiLantai2 - box.min.y, 0.28 - center.z);
    scene.add(shelf);
    addToInventoryTray('Rak Buku Atas', shelf);
  });

  // wall moldings putih di bagian bawah tembok (hanya 1 model panel bingkai dari stavros_brussels_collection_wall_moldings)
  gltfLoader.load('../../template/blsm/room/stavros_brussels_collection_wall_moldings.glb', (gltf) => {
    const templateMolding = gltf.scene;
    const panelDipakai = new Set(['Object_12', 'Object_13', 'Object_14', 'Object_15', 'Object_16', 'Object_17']);
    const dihapus = [];
    const moldingWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.05,
      roughness: 0.65,
    });

    templateMolding.traverse((child) => {
      if (!child.isMesh) return;
      if (!panelDipakai.has(child.name)) {
        dihapus.push(child);
      } else {
        child.castShadow = true;
        child.receiveShadow = true;
        child.material = moldingWhiteMat;
      }
    });
    dihapus.forEach((node) => {
      node.parent?.remove(node);
      node.geometry?.dispose();
    });

    const rawBox = new THREE.Box3().setFromObject(templateMolding);
    const rawSize = rawBox.getSize(new THREE.Vector3());

    const pasangDeretPanel = (wall, posStart, posEnd, yBottom, height, jumlahPanel) => {
      const totalSpan = posEnd - posStart;
      const panelW = totalSpan / jumlahPanel;

      // papan dasar putih padat di belakang bingkai molding
      const papanGeo = wall === 'back'
        ? new THREE.BoxGeometry(totalSpan, height, 0.014)
        : new THREE.BoxGeometry(0.014, height, totalSpan);
      const papan = new THREE.Mesh(papanGeo, moldingWhiteMat);
      papan.castShadow = true;
      papan.receiveShadow = true;
      if (wall === 'back') {
        papan.position.set(posStart + totalSpan / 2, yBottom + height / 2, 0.008);
      } else {
        papan.position.set(0.008, yBottom + height / 2, posStart + totalSpan / 2);
      }
      scene.add(papan);

      for (let i = 0; i < jumlahPanel; i++) {
        const seg = templateMolding.clone();
        seg.scale.set((panelW * 0.94) / (rawSize.x || 1), (height * 0.90) / (rawSize.y || 1), 0.018 / (rawSize.z || 1));
        if (wall === 'left') seg.rotation.y = Math.PI / 2;
        seg.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(seg);
        const center = box.getCenter(new THREE.Vector3());
        const posCenter = posStart + (i + 0.5) * panelW;
        const yPos = yBottom + height * 0.05 - box.min.y;
        if (wall === 'back') {
          seg.position.set(posCenter - center.x, yPos, 0.015 - box.min.z);
        } else {
          seg.position.set(0.015 - box.min.x, yPos, posCenter - center.z);
        }
        scene.add(seg);
      }
    };

    // panel tembok lantai 2
    pasangDeretPanel('back', 0, lebar, tinggiLantai2, 1.15, 6);

    // panel tembok lantai 1 
    pasangDeretPanel('left', kedalamanKiriL2, kedalaman, 0, 1.30, 3);
  });

  // polaroid dikeataskan di dinding belakang
  loadTemplateGLB('blsm/room/Polaroids by Jarlan Perez - 6BgcoF0LL6y.glb', 6.55, tinggiLantai2 + 1.35, 0.06, -Math.PI / 2, 0.9, {}, {}, false, 'Polaroid');

  // TV
  const tvX = pusatLengkungX;
  const tvY = 0.80;
  const tvZ = 4.66;
  loadTemplateGLB('Screen TV.glb', tvX, tvY, tvZ, 0, 1.45, {}, {}, false, 'TV');

  // bean bag (disatukan jadi 1 set di inventori, posisi sejajar sama persis dengan di kamar)
  loadTemplateGLB('Kursi_ruang tengah .glb', 3.60, 0, 6.95, Math.PI - 0.55, 1.1, {
    Bean_Bag: 0x76c76a,
  }, {}, false, '', (obj) => addToInventoryGroup('beanBags', 'Set Bean Bag', 3, obj, 1.35, 1));
  loadTemplateGLB('Kursi_ruang tengah .glb', pusatLengkungX, 0, 7.50, Math.PI, 1.1, {
    Bean_Bag: 0xff8da1,
  }, {}, false, '', (obj) => addToInventoryGroup('beanBags', 'Set Bean Bag', 3, obj, 1.35, 1));
  loadTemplateGLB('Kursi_ruang tengah .glb', 5.60, 0, 6.95, Math.PI + 0.55, 1.1, {
    Bean_Bag: 0x62AEEB,
  }, {}, false, '', (obj) => addToInventoryGroup('beanBags', 'Set Bean Bag', 3, obj, 1.35, 1));

  // ubah warna kulkas
  function makeButterYellowFridgeTexture(tex) {
    const img = tex.image;
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);

    const imgData = ctx.getImageData(0, 0, c.width, c.height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      if (r > 140 && g > 110 && b < 100 && r - b > 50) {
        const shade = 0.78 + 0.24 * (Math.max(r, g, b) / 255);
        d[i] = Math.min(255, Math.round(255 * shade));
        d[i + 1] = Math.min(255, Math.round(240 * shade));
        d[i + 2] = Math.min(255, Math.round(170 * shade));
      }
    }
    ctx.putImageData(imgData, 0, 0);

    const newTex = new THREE.CanvasTexture(c);
    newTex.flipY = tex.flipY;
    newTex.colorSpace = THREE.SRGBColorSpace;
    return newTex;
  }

  // kulkas 
  gltfLoader.load('../../template/blsm/room/little_yellow_fridge.glb', (gltf) => {
    const fridge = gltf.scene;
    fridge.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;
      if (child.material?.map) {
        child.material = child.material.clone();
        child.material.map = makeButterYellowFridgeTexture(child.material.map);
        child.material.color.setHex(0xffffff);
        child.material.needsUpdate = true;
      }
    });

    const rawBox = new THREE.Box3().setFromObject(fridge);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const skala = 1.55 / Math.max(rawSize.x, rawSize.y, rawSize.z);
    fridge.scale.setScalar(skala);
    fridge.rotation.y = 0;

    const box = new THREE.Box3().setFromObject(fridge);
    const center = box.getCenter(new THREE.Vector3());
    fridge.position.set(7.25 - center.x, 0 - box.min.y, 3.55 - center.z);
    scene.add(fridge);
    addToInventoryTray('Kulkas', fridge);
  });

  // karpet lantai 1
  gltfLoader.load('../../template/rugs_pack.glb', (gltf) => {
    const rugs = gltf.scene;
    const yangDihapus = [];
    rugs.traverse((child) => {
      if (child.name.startsWith('Round')) {
        yangDihapus.push(child);
      } else if (child.isMesh) {
        child.receiveShadow = true;
      }
    });
    yangDihapus.forEach((node) => node.parent?.remove(node));

    const rawBox = new THREE.Box3().setFromObject(rugs);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const skala = 3.2 / Math.max(rawSize.x, rawSize.y, rawSize.z);
    rugs.scale.setScalar(skala);

    const box = new THREE.Box3().setFromObject(rugs);
    const center = box.getCenter(new THREE.Vector3());
    rugs.position.set(pusatLengkungX - center.x, 0.01 - box.min.y, 6.3 - center.z);
    scene.add(rugs);
    addToInventoryTray('Karpet Bunga', rugs);
  });

  // meja depan tv
  gltfLoader.load('../../template/blsm/room/Table Large Circular by CreativeTrio - aG6qYcqcI0.glb', (gltf) => {
    const meja = gltf.scene;
    meja.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;
      child.material.map = null;
      child.material.color.setHex(0xffb6c1);
      child.material.metalness = 0;
      child.material.roughness = 1;
      child.material.envMapIntensity = 0;
      child.material.needsUpdate = true;
    });

    const rawBox = new THREE.Box3().setFromObject(meja);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    meja.scale.setScalar(1.5 / Math.max(rawSize.x, rawSize.y, rawSize.z));

    const box = new THREE.Box3().setFromObject(meja);
    const center = box.getCenter(new THREE.Vector3());
    meja.position.set(pusatLengkungX - center.x, 0 - box.min.y, 6.05 - center.z);
    scene.add(meja);
    addToInventoryGroup('mejaSnack', 'Set Meja & Snack', 5, meja);

    const tableTopY = new THREE.Box3().setFromObject(meja).max.y;

    // PS3
    loadTemplateGLB('blsm/room/PS3 Slim by mason - 7n7w9AvZSKP.glb', pusatLengkungX - 0.32, tableTopY, 5.85, 0.25, 0.80, {}, {}, false, '', (obj) => addToInventoryGroup('mejaSnack', 'Set Meja & Snack', 5, obj));

    // Pizza & pizza box
    loadTemplateGLB('blsm/room/Pizza Box by Kenney - PSqXX0pj5o.glb', pusatLengkungX + 0.28, tableTopY, 6.20, -0.35, 0.55, {}, {}, false, '', (obj) => addToInventoryGroup('mejaSnack', 'Set Meja & Snack', 5, obj));
    loadTemplateGLB('blsm/room/Pizza by Lyle Entwistle - a_MxQCzFhNF.glb', pusatLengkungX + 0.28, tableTopY + 0.02, 6.20, -0.35, 0.42, {}, {}, false, '', (obj) => addToInventoryGroup('mejaSnack', 'Set Meja & Snack', 5, obj));

    // Sushi
    loadTemplateGLB('blsm/room/SUSHI .glb', pusatLengkungX - 0.22, tableTopY, 6.32, 0.4, 0.75, {}, {}, false, '', (obj) => addToInventoryGroup('mejaSnack', 'Set Meja & Snack', 5, obj));
  });

  // karpet lantai 2 
  loadTemplateGLB('blsm/room/Carpet.glb', pusatLengkungX, tinggiLantai2 + 0.01, 2.5, 0, 3, {
    carpet: 0xffb6c1,
    carpetDarker: 0xff5c8a,
  }, {}, false, 'Karpet Atas');

  loadTemplateGLB('blsm/room/books_books.glb', pusatLengkungX, tinggiLantai2 + 0.039, 3.35, 0.35, 0.58, {}, {}, false, 'Buku Atas');

  // tumpukan buku lantai 1 
  loadTemplateGLB('blsm/room/pila_de_libros__stack_of_books.glb', 2.05, 0.015, 4.95, -0.35, 0.75, {}, {}, false, 'Tumpukan Buku');

  // lemari lantai 2 
  loadTemplateGLB('blsm/room/baby_girl_closet.glb', 0.88, tinggiLantai2, 0.35, -0.1314, 2.05, {}, {}, false, 'Lemari');

  //AC
  gltfLoader.load('../../template/blsm/room/AC.glb', (gltf) => {
    const ac = gltf.scene;
    ac.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;
      child.material = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.05,
        roughness: 0.4,
      });
    });

    const rawBox = new THREE.Box3().setFromObject(ac);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    ac.scale.setScalar(1.30 / Math.max(rawSize.x, rawSize.y, rawSize.z));
    ac.rotation.y = Math.PI / 2;

    const box = new THREE.Box3().setFromObject(ac);
    const center = box.getCenter(new THREE.Vector3());
    ac.position.set(0.18 - center.x, tinggiLantai2 + 1.62 - box.min.y, 6 - center.z);
    scene.add(ac);
    addToInventoryTray('AC', ac);
  });

  // jendela bertirai di bawah AC (kusen & batang putih, gorden pink senada selimut kasur)
  gltfLoader.load('../../template/blsm/room/window.glb', (gltf) => {
    const win = gltf.scene;
    const warnaWin = {
      lambert2: 0xFFFFFF, // batang gorden -> putih
      lambert3: 0xFF82AF, // gorden -> pink cerah sama kayak selimut kasur
      lambert7: 0xFFFFFF, // kusen dalam -> putih
      blinn1:   0xFFFFFF, // kusen luar -> putih
    };
    win.traverse((child) => {
      if (child.isMesh && child.material) {
        child.castShadow = true;
        child.receiveShadow = true;
        const hex = warnaWin[child.material.name];
        if (hex !== undefined) {
          child.material = new THREE.MeshStandardMaterial({
            color: hex,
            metalness: 0.05,
            roughness: 0.55,
            side: THREE.DoubleSide,
          });
        }
      }
    });

    const rawBox = new THREE.Box3().setFromObject(win);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    win.scale.setScalar(1.65 / (rawSize.y || 1));
    win.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(win);
    const center = box.getCenter(new THREE.Vector3());
    win.position.set(-0.03 - box.min.x, 1.50 - box.min.y, 6 - center.z);
    scene.add(win);
    addToInventoryTray('Jendela', win);
  });

  // warnai setiap buku terpisah di dalam satu mesh dengan palet warna ruangan
  function warnaiBukuPerPulau(geo, palet) {
    const idx = geo.index;
    const pos = geo.attributes.position;
    if (!idx || !pos) return;

    const vertCount = pos.count;
    const parent = Array.from({ length: vertCount }, (_, i) => i);
    const find = (x) => {
      while (parent[x] !== x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
      }
      return x;
    };
    const union = (a, b) => {
      const ra = find(a), rb = find(b);
      if (ra !== rb) parent[ra] = rb;
    };

    // satukan vertex berdasarkan posisi sama dan segitiga yang terhubung
    const posMap = new Map();
    for (let i = 0; i < vertCount; i++) {
      const k = `${Math.round(pos.getX(i) * 100)},${Math.round(pos.getY(i) * 100)},${Math.round(pos.getZ(i) * 100)}`;
      if (posMap.has(k)) union(i, posMap.get(k));
      else posMap.set(k, i);
    }
    for (let i = 0; i < idx.count; i += 3) {
      const a = idx.getX(i), b = idx.getX(i + 1), c = idx.getX(i + 2);
      union(a, b);
      union(b, c);
    }

    const rootColor = new Map();
    const colors = new Float32Array(vertCount * 3);
    const tmpColor = new THREE.Color();
    let nextSlot = 0;
    for (let i = 0; i < vertCount; i++) {
      const r = find(i);
      if (!rootColor.has(r)) {
        rootColor.set(r, palet[nextSlot++ % palet.length]);
      }
      tmpColor.setHex(rootColor.get(r));
      colors[i * 3] = tmpColor.r;
      colors[i * 3 + 1] = tmpColor.g;
      colors[i * 3 + 2] = tmpColor.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }

  // rak buku bookcase_with_books dengan warna disesuaikan tema kamar
  gltfLoader.load('../../template/blsm/room/bookcase_with_books.glb', (gltf) => {
    const rak = gltf.scene;
    const paletBuku = [0xff82af, 0x89c7e7, 0xfff099, 0xffb6c1, 0xfffaf3];

    rak.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;

      const n = child.name;
      if (n.includes('livros') || n.includes('Livros')) {
        warnaiBukuPerPulau(child.geometry, paletBuku);
        child.material = new THREE.MeshStandardMaterial({
          vertexColors: true,
          metalness: 0,
          roughness: 0.80,
        });
      } else {
        let hex = 0xffffff;
        if (n.includes('polySurface6')) hex = 0xffd1dc; // panel belakang dalam rak -> pink muda
        else if (n.includes('polySurface2')) hex = 0xff5c8a; // lis mahkota atas -> pink tua
        else if (n.includes('pCylinder11')) hex = 0xffffff; // bagian kabinet bawah -> putih
        else if (n.includes('pCylinder1')) hex = 0xffe885; // pegangan kecil -> butter yellow

        child.material = new THREE.MeshStandardMaterial({
          color: hex,
          metalness: 0,
          roughness: 0.72,
        });
      }
    });

    const rawBox = new THREE.Box3().setFromObject(rak);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    rak.scale.setScalar(1.5 / Math.max(rawSize.x, rawSize.y, rawSize.z));
    rak.rotation.y = -Math.PI / 2;

    const box = new THREE.Box3().setFromObject(rak);
    const center = box.getCenter(new THREE.Vector3());
    rak.position.set(1.95 - center.x, 0 - box.min.y, 3.20 - center.z);
    scene.add(rak);
    addToInventoryGroup('rakBawah', 'Set Rak & Bangku', 2, rak);
  });

  // step stool 
  loadTemplateGLB('blsm/room/step_stool.glb', 2.05, 0, 3.70, 0.3, 0.45, {
    'Material.003': 0xffb6c1,
  }, {
    'Material.003': null,
  }, true, '', (obj) => addToInventoryGroup('rakBawah', 'Set Rak & Bangku', 2, obj));

  // Alat lukis dari
  gltfLoader.load('../../template/blsm/room/painting_prop_set.glb', (gltf) => {
    const propSet = gltf.scene;
    const yangDihapus = [];
    propSet.traverse((child) => {
      if (child.name === 'Canvas' || child.name === 'EaselMerged') {
        yangDihapus.push(child);
      } else if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    yangDihapus.forEach((node) => node.parent?.remove(node));

    const rawBox = new THREE.Box3().setFromObject(propSet);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const skala = 1.0 / Math.max(rawSize.x, rawSize.y, rawSize.z);
    propSet.scale.setScalar(skala);
    propSet.rotation.y = -0.3 - Math.PI / 2;

    const box = new THREE.Box3().setFromObject(propSet);
    const center = box.getCenter(new THREE.Vector3());
    propSet.position.set(7.15 - center.x, tinggiLantai2 - box.min.y, 1.75 - center.z);
    scene.add(propSet);
    addToInventoryGroup('lukis', 'Set Lukis', 2, propSet);
  });
}
