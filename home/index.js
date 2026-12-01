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

// Mengubah warna tembok dalam (sel lavender pada grid tekstur) menjadi pink, tiang putih & atap tetap asli
function makePinkWallTexture(tex) {
  const img = tex.image;
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);

  const imgData = ctx.getImageData(0, 0, c.width, c.height);
  const d = imgData.data;
  const xStart = Math.floor(c.width * 6 / 8);
  const xEnd   = Math.floor(c.width * 7 / 8);
  const yStart = Math.floor(c.height * 1 / 4);
  const yEnd   = Math.floor(c.height * 2 / 4);

  for (let y = yStart; y < yEnd; y++) {
    for (let x = xStart; x < xEnd; x++) {
      const i = (y * c.width + x) * 4;
      const shade = (d[i] + d[i + 1] + d[i + 2]) / (3 * 185);
      d[i]     = Math.min(255, Math.round(255 * shade));
      d[i + 1] = Math.min(255, Math.round(170 * shade));
      d[i + 2] = Math.min(255, Math.round(192 * shade));
    }
  }
  ctx.putImageData(imgData, 0, 0);

  const newTex = new THREE.CanvasTexture(c);
  newTex.flipY = tex.flipY;
  newTex.colorSpace = THREE.SRGBColorSpace;
  return newTex;
}

function loadHomeModel(file, x = 0, y = 0, z = 0, rotY = 0, pinkWall = false) {
  gltfLoader.load('./Home_Pack/Assets/gltf/' + file, (gltf) => {
    const model = gltf.scene;
    model.position.set(x, y, z);
    model.rotation.y = rotY;
    let pinkTex = null;
    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (pinkWall && child.material.map) {
          if (!pinkTex) pinkTex = makePinkWallTexture(child.material.map);
          child.material.map = pinkTex;
          child.material.needsUpdate = true;
        }
      }
    });
    scene.add(model);
  });
}

loadHomeModel('floor_base.gltf', 0, 0, 0);
loadHomeModel('house.gltf', 0, 0, -0.8, 0, true);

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
