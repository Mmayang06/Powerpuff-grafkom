//USER: kode utama hanya setup scene, kamera, cahaya, kontrol, dan load fungsi karakter (ambil dari praktikum)
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/Addons.js';
import { createBlossom } from './characters/blossom.js';
import { createBubbles } from './characters/bubbles.js';
import { createButtercup } from './characters/buttercup.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xE8F6FF);

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.set(0, 0.3, 7.2);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const cahaya = new THREE.AmbientLight(0xffffff, 0.75);
scene.add(cahaya);

const light1 = new THREE.PointLight(0xffffff, 25);
light1.position.set(3, 4, 4);
scene.add(light1);

const light2 = new THREE.PointLight(0xffffff, 15);
light2.position.set(-3, -2, 3);
scene.add(light2);

const blossom = createBlossom();
blossom.position.x = 0;
scene.add(blossom);

const bubbles = createBubbles();
bubbles.position.x = -3.4;
scene.add(bubbles);

const buttercup = createButtercup();
buttercup.position.set(3.4, 0.85, 0);
scene.add(buttercup);

window.addEventListener('resize', function () {
    var width = window.innerWidth;
    var height = window.innerHeight;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
});

function update() {
    controls.update();
    requestAnimationFrame(update);
    renderer.render(scene, camera);
}

update();
