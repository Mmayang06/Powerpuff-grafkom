import * as THREE from 'three';
import { OrbitControls }   from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader }      from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Inisialisasi WebGL renderer dan pengaturan shadow/warna
const canvas   = document.getElementById('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(devicePixelRatio);
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type    = THREE.PCFSoftShadowMap;
renderer.outputColorSpace   = THREE.SRGBColorSpace;
renderer.toneMapping        = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.3;

// Setup scene, background, dan environment untuk pantulan cahaya
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9e9b97);

const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.05;

// Setup kamera isometric dan kontrol orbit mouse
const camera = new THREE.PerspectiveCamera(22, innerWidth / innerHeight, 0.1, 300);
camera.position.set(18, 15, 18);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(3, 1.5, 3);
controls.update();

// Pencahayaan ruangan (ambient, matahari miring untuk efek kedalaman, dan fill light)
scene.add(new THREE.AmbientLight(0xfff8f0, 0.55));

const sun = new THREE.DirectionalLight(0xfffaee, 2.4);
sun.position.set(14, 9, 4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near   = 1;
sun.shadow.camera.far    = 60;
sun.shadow.camera.left   = -12;
sun.shadow.camera.right  =  12;
sun.shadow.camera.top    =  12;
sun.shadow.camera.bottom = -12;
scene.add(sun);

const fill = new THREE.DirectionalLight(0xddeeff, 0.5);
fill.position.set(-6, 4, -6);
scene.add(fill);

// Ukuran ruangan (lebar, kedalaman, tinggi, tebal dinding, tebal lantai)
const W  = 8;
const D  = 8;
const H  = 4;
const TW = 0.18;
const TF = 0.15;

const texLoader = new THREE.TextureLoader();

// Membuat normal map dari gambar tekstur untuk memberi efek kedalaman garis
function createNormalMap(image, strength, repeatX, repeatY) {
  const w = image.width;
  const h = image.height;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.drawImage(image, 0, 0);

  const src = ctx.getImageData(0, 0, w, h).data;
  const out = ctx.createImageData(w, h);
  const dst = out.data;

  const lum = (x, y) => {
    const wx = (x + w) % w;
    const wy = (y + h) % h;
    const i = (wy * w + wx) * 4;
    return (0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2]) / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (lum(x + 1, y) - lum(x - 1, y)) * strength;
      const dy = (lum(x, y + 1) - lum(x, y - 1)) * strength;
      const len = Math.hypot(-dx, dy, 1);
      const nx = (-dx / len) * 0.5 + 0.5;
      const ny = (dy  / len) * 0.5 + 0.5;
      const nz = (1   / len) * 0.5 + 0.5;
      const i = (y * w + x) * 4;
      dst[i]     = nx * 255;
      dst[i + 1] = ny * 255;
      dst[i + 2] = nz * 255;
      dst[i + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);

  const normTex = new THREE.CanvasTexture(c);
  normTex.wrapS = normTex.wrapT = THREE.RepeatWrapping;
  normTex.repeat.set(repeatX, repeatY);
  normTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  normTex.colorSpace = THREE.NoColorSpace;
  return normTex;
}

// Memuat tekstur lantai dan menerapkan pengulangan serta normal map
const floorTex = texLoader.load('./CozyInteriors_Models/Patterns/CI_Pattern_16.jpg', tex => {
  const rx = W / 2;
  const ry = D / 2;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.colorSpace = THREE.SRGBColorSpace;

  floorMat.normalMap = createNormalMap(tex.image, 10.0, rx, ry);
  floorMat.needsUpdate = true;
});

// Material untuk lantai, dinding, dan alas dasar
const floorMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  map: floorTex,
  normalScale: new THREE.Vector2(3.0, 3.0),
  displacementMap: floorTex,
  displacementScale: 0.025,
  displacementBias: -0.02,
  roughnessMap: floorTex,
  roughness: 0.45,
  metalness: 0.05,
});
const wallMat  = new THREE.MeshLambertMaterial({ color: 0xFFBBC9 });
const baseMat  = new THREE.MeshLambertMaterial({ color: 0xc2b8a8 });

// Helper untuk membuat balok 3D dan menambahkannya ke scene
function box(w, h, d, mat, px, py, pz) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(px, py, pz);
  mesh.castShadow    = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

// Membangun struktur lantai, permukaan lantai 3D, dua dinding sudut, dan alas bawah
box(W, TF, D, baseMat, W/2, -TF/2, D/2);
const floorSurface = new THREE.Mesh(new THREE.PlaneGeometry(W, D, 200, 200), floorMat);
floorSurface.rotation.x = -Math.PI / 2;
floorSurface.position.set(W/2, 0.015, D/2);
floorSurface.receiveShadow = true;
scene.add(floorSurface);
box(W + TW, H, TW,    wallMat,   W/2,         H/2,    -TW/2);
box(TW, H, D,         wallMat,  -TW/2,        H/2,     D/2);
box(W + TW + 0.3, 0.12, D + TW + 0.3, baseMat,
    (W + TW + 0.3)/2 - TW - 0.15, -TF - 0.06,
    (D + TW + 0.3)/2 - TW - 0.15);

// Helper untuk memuat model GLB dari furniture pack (tiap bagian tetap warna solid aslinya, tanpa tekstur)
const gltfLoader = new GLTFLoader();
function loadPackModel(file, px, py, pz, ry = 0, scale = 1, colorOverrides = {}, rx = 0) {
  gltfLoader.load('./furniture_pack/models/gltf_format/' + file, gltf => {
    const obj = gltf.scene;
    obj.scale.setScalar(scale);
    obj.rotation.set(rx, ry, 0);
    obj.traverse(n => {
      if (!n.isMesh) return;
      const mats = Array.isArray(n.material) ? n.material : [n.material];
      mats.forEach(m => {
        m.map = null;
        m.normalMap = null;
        m.roughnessMap = null;
        m.metalnessMap = null;
        m.roughness = 0.75;
        m.metalness = 0;
        if (colorOverrides[m.name] !== undefined) {
          m.color.setHex(colorOverrides[m.name]);
        }
        m.needsUpdate = true;
      });
      n.castShadow    = true;
      n.receiveShadow = true;
    });
    const bounds = new THREE.Box3().setFromObject(obj);
    const center = bounds.getCenter(new THREE.Vector3());
    obj.position.set(px - center.x, py - bounds.min.y, pz - center.z);
    scene.add(obj);
  });
}

// Memasukkan kasur di tengah tembok kiri, meja di sebelahnya, dan lampu di atas meja
loadPackModel('single_bed.glb', 1.15, 0.015, 4.0, 0, 1, {
  'Material.019': 0xff8da1,
  'Material.007': 0xffb6c1,
});
loadPackModel('bedside_table.glb', 0.35, 0.015, 5.2);
loadPackModel('lamp.glb',          0.35, 0.56,  5.2, 0, 1, {
  'Material.034': 0xff8da1,
});
loadPackModel('couch.glb',         5.0,  0.015, 0.9, 0, 1, {
  'Material.006': 0xff8da1,
  'Material.009': 0xffb6c1,
}, Math.PI / 2);
loadPackModel('frames.glb',        5.0,  1.6,   0.06);

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

(function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
})();
