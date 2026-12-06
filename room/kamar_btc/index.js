import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9e9b97);

const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.05;

const camera = new THREE.PerspectiveCamera(22, window.innerWidth / window.innerHeight, 0.1, 300);
camera.position.set(18, 15, 18);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(3, 1.5, 3);
controls.update();

// Pencahayaan ruangan (ambient, matahari, dan cahaya)
scene.add(new THREE.AmbientLight(0xfff8f0, 0.55));

const sun = new THREE.DirectionalLight(0xfffaee, 2.4);
sun.position.set(14, 9, 4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 60;
sun.shadow.camera.left = -12;
sun.shadow.camera.right = 12;
sun.shadow.camera.top = 12;
sun.shadow.camera.bottom = -12;
scene.add(sun);

const fill = new THREE.DirectionalLight(0xddeeff, 0.5);
fill.position.set(-6, 4, -6);
scene.add(fill);

// Ukuran ruangan
const lebar = 8;
const kedalaman = 8;
const tinggi = 4;
const tebalDinding = 0.18;
const tebalLantai = 0.15;

// tekstur lantai 
const floorTex = new THREE.TextureLoader().load('../CozyInteriors_Models/Patterns/CI_Pattern_16.jpg');
floorTex.wrapS = THREE.RepeatWrapping;
floorTex.wrapT = THREE.RepeatWrapping;
floorTex.repeat.set(lebar / 2, kedalaman / 2);

// Material lantai, dinding, dan alas dasar
const floorMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  map: floorTex,
  bumpMap: floorTex,
  bumpScale: 0.03,
  displacementMap: floorTex,
  displacementScale: 0.025,
  displacementBias: -0.02,
  roughness: 0.5,
});
const wallMat = new THREE.MeshLambertMaterial({ color: 0xCFE0C3 });
const baseMat = new THREE.MeshLambertMaterial({ color: 0xc2b8a8 });

// Material 6 sisi lantai
const floorMaterials = [
  baseMat,
  baseMat,
  floorMat,
  baseMat,
  baseMat,
  baseMat,
];

// Material 6 sisi dinding belakang
const backWallMaterials = [
  wallMat,
  wallMat,
  wallMat,
  wallMat,
  wallMat, // sisi dinding belakang
  wallMat,
];

// Material 6 sisi dinding kiri
const leftWallMaterials = [
  wallMat, // sisi dinding kiri
  wallMat,
  wallMat,
  wallMat,
  wallMat,
  wallMat,
];

// Lantai
// papan kayu cokelat
const plankMat = new THREE.MeshStandardMaterial({
  color: 0x8c6d53,
  roughness: 0.65,
  metalness: 0.05,
});

// 6 papan
const jumlahPapan = 6;
const celah = 0.01;
const lebarPapan = (kedalaman - celah * (jumlahPapan - 1)) / jumlahPapan;
const tinggiPapan = 0.16;

const plankGeo = new RoundedBoxGeometry(
  lebar,        // memanjang kiri-kanan
  tinggiPapan,
  lebarPapan,   // lebar tiap papan
  3,
  0.04
);

for (let i = 0; i < jumlahPapan; i++) {
  const papan = new THREE.Mesh(plankGeo, plankMat);
  const posZ = lebarPapan / 2 + i * (lebarPapan + celah);
  papan.position.set(lebar / 2, -tinggiPapan / 2 + 0.015, posZ);
  papan.castShadow = true;
  papan.receiveShadow = true;
  scene.add(papan);
}

// Dinding belakang
const dindingBelakangGeo = new THREE.BoxGeometry(lebar + tebalDinding, tinggi, tebalDinding);
const dindingBelakang = new THREE.Mesh(dindingBelakangGeo, backWallMaterials);
dindingBelakang.position.set(lebar / 2, tinggi / 2, -tebalDinding / 2);
dindingBelakang.castShadow = true;
dindingBelakang.receiveShadow = true;
scene.add(dindingBelakang);

// Dinding kiri
const dindingKiriGeo = new THREE.BoxGeometry(tebalDinding, tinggi, kedalaman);
const dindingKiri = new THREE.Mesh(dindingKiriGeo, leftWallMaterials);
dindingKiri.position.set(-tebalDinding / 2, tinggi / 2, kedalaman / 2);
dindingKiri.castShadow = true;
dindingKiri.receiveShadow = true;
scene.add(dindingKiri);

// Alas bawah
const alasGeo = new THREE.BoxGeometry(lebar + tebalDinding + 0.3, 0.12, kedalaman + tebalDinding + 0.3);
const alas = new THREE.Mesh(alasGeo, baseMat);
alas.position.set(
  (lebar + tebalDinding + 0.3) / 2 - tebalDinding - 0.15,
  -tebalLantai - 0.06,
  (kedalaman + tebalDinding + 0.3) / 2 - tebalDinding - 0.15
);
alas.castShadow = true;
alas.receiveShadow = true;
scene.add(alas);

// Helper untuk memuat model GLB dari furniture pack
const gltfLoader = new GLTFLoader();
function loadModel(file, x, y, z, rotY = 0, rotX = 0, warnaBaru = {}, skala = 1) {
  gltfLoader.load('../furniture_pack/models/gltf_format/' + file, (gltf) => {
    const model = gltf.scene;
    model.scale.set(skala, skala, skala);
    model.rotation.set(rotX, rotY, 0);

    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (warnaBaru[child.material.name]) {
          child.material.color.setHex(warnaBaru[child.material.name]);
        }
      }
    });

    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.set(x - center.x, y - box.min.y, z - center.z);
    scene.add(model);
  });
}

// lantai 2
function buatLantai2(tinggiLantai2 = 2.25) {
  const grupLantai2 = new THREE.Group();

  const warnaLantai2 = new THREE.MeshStandardMaterial({
    color: 0xa67f5b, 
    roughness: 0.6,
  });
  const warnaPagar = new THREE.MeshStandardMaterial({
    color: 0x6ab089,
    roughness: 0.6,
  });

  // Helper lantai 2
  function lantai2(lebarX, tinggiY, panjangZ, x, y, z, material, radius = 0) {
    let geo;
    if(radius > 0) {
      geo = new RoundedBoxGeometry(lebarX, tinggiY, panjangZ, 2, radius);
    }else {
      geo = new THREE.BoxGeometry(lebarX, tinggiY, panjangZ);
    }

    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    grupLantai2.add(mesh);
  }

  const tebalLantai2 = 0.16;
  const posisiY = tinggiLantai2 - tebalLantai2 / 2;

  // 1. Papan lantai 2 (kiri, belang)
  lantai2(3.4, tebalLantai2, kedalaman, 1.7, posisiY, kedalaman / 2, warnaLantai2, 0.03);
  lantai2(4.64, tebalLantai2, 2.8, 5.68, posisiY, 1.4, warnaLantai2, 0.03);

  // Helper pagar otomatis dari titik 
  function Pagar(x1, z1, x2, z2) {
    const jarakX = Math.abs(x2 - x1);
    const jarakZ = Math.abs(z2 - z1);
    const tengahX = (x1 + x2) / 2;
    const tengahZ = (z1 + z2) / 2;

    if (jarakX >= jarakZ) {
      // Pagar horizontal 
      lantai2(jarakX + 0.08, 0.08, 0.08, tengahX, tinggiLantai2 + 0.45, z1, warnaPagar, 0.02);
      const jumlahTiang = Math.round(jarakX / 0.28);
      for (let i = 0; i <= jumlahTiang; i++) {
        const x = x1 + ((x2 - x1) * i) / jumlahTiang;
        lantai2(0.05, 0.45, 0.05, x, tinggiLantai2 + 0.225, z1, warnaPagar);
      }
    } else {
      // Pagar vertikal 
      lantai2(0.08, 0.08, jarakZ + 0.08, x1, tinggiLantai2 + 0.45, tengahZ, warnaPagar, 0.02);
      const jumlahTiang = Math.round(jarakZ / 0.28);
      for (let i = 0; i <= jumlahTiang; i++) {
        const z = z1 + ((z2 - z1) * i) / jumlahTiang;
        lantai2(0.05, 0.45, 0.05, x1, tinggiLantai2 + 0.225, z, warnaPagar);
      }
    }
  }

  // pagar
  Pagar(0.04, 7.92, 3.32, 7.92); // depan kiri
  Pagar(3.32, 2.72, 3.32, 7.92); // dalam kiri
  Pagar(3.32, 2.72, 6.68, 2.72); // dalam belakang 
  Pagar(7.94, 0.04, 7.94, 2.72); // samping kanan

  return grupLantai2;
}
const lantai2 = buatLantai2(2.25);
scene.add(lantai2);

// Kasur 
loadModel('single_bed.glb', 1.37, 2.25, 1.80, -Math.PI / 2, 0, {
  'Material.019': 0x6ab089, 
  'Material.007': 0xb8e6b8, 
}, 2.0);

// Meja
loadModel('bedside_table.glb', 3.35, 2.25, 0.62, -Math.PI / 2, 0, {}, 1.6);
loadModel('lamp.glb', 3.35, 3.13, 0.62, 0, 0, {
  'Material.034': 0x6ab089, 
}, 1.6);

// 3 Lemari 
loadModel('simple_library_B.glb', 0.54, 0.015, 5.65, 0, 0, {}, 1.38); 
loadModel('simple_library_C.glb', 0.54, 0.015, 6.57, 0, 0, {}, 1.38); 
loadModel('simple_library_A.glb', 0.54, 0.015, 7.49, 0, 0, {}, 1.38); 

// Meja belajar 
gltfLoader.load('./meja_belajar.glb', (gltf) => {
  const mejaBelajar = gltf.scene;

  // Hapus pot 
  const bagianDihapus = [];
  mejaBelajar.traverse((child) => {
    if (child.name.includes('Houseplant') || child.name.includes('Cabinet')) {
      bagianDihapus.push(child);
    }
  });
  for (const bagian of bagianDihapus) {
    bagian.removeFromParent();
  }

  mejaBelajar.scale.set(1.28, 1.28, 1.28);
  mejaBelajar.rotation.y = Math.PI / 2; 

  mejaBelajar.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.material.metalness = 0; 

      if (child.material.name === '_5_Drawer') {
        child.material.color.setHex(0xf0e8dc); 
      }
      if (child.material.name === '_5_Drawer_1') {
        child.material.color.setHex(0xa67f5b); 
      }
      if (child.material.name === 'Mat.006') {
        child.material.map = null;
        child.material.color.setHex(0xb8e6b8); 
        child.material.needsUpdate = true;
      }
      if (child.material.name === 'Material.001') {
        child.material.map = null;
        child.material.color.setHex(0xb8e6b8); 
        child.material.needsUpdate = true;
      }
      if (child.material.name === 'Executive__2.003') {
        child.material.color.setHex(0x6ab089); 
      }
      if (child.material.name === 'Executive.003') {
        child.material.color.setHex(0xb8e6b8); 
      }
    }
  });

  const box = new THREE.Box3().setFromObject(mejaBelajar);
  const center = box.getCenter(new THREE.Vector3());
  mejaBelajar.position.set(1.45 - center.x, 0.015 - box.min.y, 0.98 - center.z);
  scene.add(mejaBelajar);
});

// Tangga 
gltfLoader.load('../stairs.glb', (gltf) => {
  const tangga = gltf.scene;
  tangga.scale.set(1.45, 1.67, 1.52);
  tangga.rotation.y = -Math.PI / 2;

  tangga.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  const box = new THREE.Box3().setFromObject(tangga);
  const center = box.getCenter(new THREE.Vector3());
  tangga.position.set(7.32 - center.x, 0.015 - box.min.y, 4.08 - center.z);
  scene.add(tangga);
});

// Gitar elektrik
gltfLoader.load('./gitar elektrik.glb', (gltf) => {
  const gitar = gltf.scene;
  gitar.scale.set(0.068, 0.068, 0.068);
  gitar.rotation.x = -0.22; 

  gitar.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  const box = new THREE.Box3().setFromObject(gitar);
  const center = box.getCenter(new THREE.Vector3());
  gitar.position.set(4.40 - center.x, 2.25 - box.min.y, 0.03 - box.min.z);
  scene.add(gitar);
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
