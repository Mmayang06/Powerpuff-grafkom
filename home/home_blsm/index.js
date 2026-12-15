import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/loaders/GLTFLoader.js';

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdbe9f4);

// Kamera & kontrol orbit
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(15, 11, 16);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 2, 0);
controls.update();

// Pencahayaan
scene.add(new THREE.AmbientLight(0xffffff, 0.9));

const sun = new THREE.DirectionalLight(0xfff5e4, 1.8);
sun.position.set(10, 15, 10);
sun.castShadow = true;
scene.add(sun);

// Memuat alas rumah (floor_base.gltf) dan rumah (house.gltf) dari Home_Pack
const gltfLoader = new GLTFLoader();

// Helper untuk mewarnai satu sel pada grid 8x4 tekstur tanpa mengganggu sel lain
function recolorCell(d, w, h, col, row, tr, tg, tb, base = 200) {
  const xStart = Math.floor(w * col / 8);
  const xEnd   = Math.floor(w * (col + 1) / 8);
  const yStart = Math.floor(h * row / 4);
  const yEnd   = Math.floor(h * (row + 1) / 4);

  for (let y = yStart; y < yEnd; y++) {
    for (let x = xStart; x < xEnd; x++) {
      const i = (y * w + x) * 4;
      const shade = (d[i] + d[i + 1] + d[i + 2]) / (3 * base);
      d[i]     = Math.min(255, Math.round(tr * shade));
      d[i + 1] = Math.min(255, Math.round(tg * shade));
      d[i + 2] = Math.min(255, Math.round(tb * shade));
    }
  }
}

// Mengubah genteng -> pink pastel, tembok dalam -> cream, dan tiang putih -> pink sangat soft
function makePinkWallTexture(tex) {
  const img = tex.image;
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);

  const imgData = ctx.getImageData(0, 0, c.width, c.height);
  const d = imgData.data;

  recolorCell(d, c.width, c.height, 2, 2, 247, 134, 154, 137); 
  recolorCell(d, c.width, c.height, 6, 1, 249, 220, 228, 185); 
  recolorCell(d, c.width, c.height, 3, 0, 255, 250, 242, 235); 
  recolorCell(d, c.width, c.height, 2, 0, 255, 250, 242, 175);

  ctx.putImageData(imgData, 0, 0);

  const newTex = new THREE.CanvasTexture(c);
  newTex.flipY = tex.flipY;
  newTex.colorSpace = THREE.SRGBColorSpace;
  return newTex;
}

// Mengubah warna biru pada tekstur pintu menjadi pink tua, jendela & gagang tetap asli
function makePinkDoorTexture(tex) {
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
    // Hanya ubah biru tua/sedang pintu (r < 125), biarkan kaca jendela biru muda tetap biru
    if (b > r + 25 && b > g && r < 125) {
      const shade = (r + g + b) / (3 * 165);
      d[i] = Math.min(255, Math.round(247 * shade));
      d[i + 1] = Math.min(255, Math.round(134 * shade));
      d[i + 2] = Math.min(255, Math.round(154 * shade));
    }
  }
  ctx.putImageData(imgData, 0, 0);

  const newTex = new THREE.CanvasTexture(c);
  newTex.flipY = tex.flipY;
  newTex.colorSpace = THREE.SRGBColorSpace;
  return newTex;
}

function loadHomeModel(file, x = 0, y = 0, z = 0, rotY = 0, pinkWall = false, scale = 1) {
  gltfLoader.load('../Home_Pack/Assets/gltf/' + file, (gltf) => {
    const model = gltf.scene;
    model.position.set(x, y, z);
    model.rotation.y = rotY;
    model.scale.setScalar(scale);
    let pinkTex = null;
    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (pinkWall && child.material.map) {
          if (child.name === 'house_door') {
            child.material = child.material.clone();
            child.material.map = makePinkDoorTexture(child.material.map);
            child.material.needsUpdate = true;
          } else {
            if (!pinkTex) pinkTex = makePinkWallTexture(child.material.map);
            child.material.map = pinkTex;
            child.material.needsUpdate = true;
          }
        }
      }
    });
    scene.add(model);
  });
}

loadHomeModel('floor_base.gltf', 0, 0, 0, 0, false, 1.7);
loadHomeModel('house.gltf', 0, 0, -0.6, 0, true);

// Memuat elemen batu dari Taman_Pack di depan teras rumah
function loadTamanModel(file, x = 0, y = 0, z = 0, rotY = 0, scale = 1) {
  gltfLoader.load('../Taman_Pack/Assets/gltf/' + file, (gltf) => {
    const model = gltf.scene;
    model.rotation.y = rotY;
    model.scale.setScalar(scale);
    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    const bounds = new THREE.Box3().setFromObject(model);
    model.position.set(x, y - bounds.min.y, z);
    scene.add(model);
  });
}

// Jalur batu rapi lurus di tengah depan teras/pintu (nempel langsung di alas hijau y = 0)
loadTamanModel('cobble_stones.gltf', -0.5, 0, 4.3, 0, 1);
loadTamanModel('cobble_stones.gltf', -0.5, 0, 5.3, 0, 1);
loadTamanModel('cobble_stones.gltf', -0.5, 0, 6.3, 0, 1);
loadTamanModel('cobble_stones.gltf', 0.5, 0, 4.3, 0, 1);
loadTamanModel('cobble_stones.gltf', 0.5, 0, 5.3, 0, 1);
loadTamanModel('cobble_stones.gltf', 0.5, 0, 6.3, 0, 1);

// Menyesuaikan ukuran layar saat window di-resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Loop render
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
