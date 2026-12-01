import * as THREE from 'three';

let scene = new THREE.Scene();
scene.background = new THREE.Color(0xe8f6ff);
let camera = new THREE.PerspectiveCamera(
    45, 
    window.innerWidth / window.innerHeight, 
    0.1, 
    1000);
let renderer = new THREE.WebGLRenderer({antialias: true});

renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

camera.position.z = 5;

// kepala buttercup
const kepala_buttercup = new THREE.SphereGeometry(1.2, 48, 48);
const kepala_material = new THREE.MeshBasicMaterial({color: 0xfddac5});
const kepala_mesh = new THREE.Mesh(kepala_buttercup, kepala_material);

kepala_mesh.scale.set(1.15, 0.95, 0.96);
scene.add(kepala_mesh); 

const outline_material = new THREE.MeshBasicMaterial({color: 0x050505, side: THREE.BackSide});
const outline_mesh = new THREE.Mesh(kepala_buttercup, outline_material);
outline_mesh.scale.set(1.15 * 1.03, 0.95 * 1.03, 0.96 * 1.03);
scene.add(outline_mesh);

function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
}
animate();

// mata buttercup
const grup_mata = new THREE.Group();
grup_mata.scale.set(
    1.2 * 1.15 + 0.015,
    1.2 * 0.95 + 0.015,
    1.2 * 0.96 + 0.015
);
scene.add(grup_mata);
// Material mata
const material_mata_hitam = new THREE.MeshBasicMaterial({ color: 0x050505 });
const material_mata_putih = new THREE.MeshBasicMaterial({ color: 0xffffff });
const material_mata_hijau = new THREE.MeshBasicMaterial({ color: 0x76c76a });

// Geometry 5 lapisan mata
const geo_outline = new THREE.SphereGeometry(0.996, 48, 24, 0, Math.PI * 2, 0, 0.395);
geo_outline.rotateX(Math.PI / 2);

const geo_putih_luar = new THREE.SphereGeometry(1.000, 48, 24, 0, Math.PI * 2, 0, 0.375);
geo_putih_luar.rotateX(Math.PI / 2);

const geo_ijo = new THREE.SphereGeometry(1.005, 48, 24, 0, Math.PI * 2, 0, 0.305);
geo_ijo.rotateX(Math.PI / 2);

const geo_item = new THREE.SphereGeometry(1.010, 48, 24, 0, Math.PI * 2, 0, 0.235);
geo_item.rotateX(Math.PI / 2);

const geo_putih_dalem = new THREE.SphereGeometry(1.015, 48, 24, 0, Math.PI * 2, 0, 0.085);
geo_putih_dalem.rotateX(Math.PI / 2);

// mata kiri
const mata_kiri = new THREE.Group();
mata_kiri.rotation.set(0.04, -0.43, 0, 'YXZ');

const outline_kiri = new THREE.Mesh(geo_outline, material_mata_hitam);
const sklera_kiri = new THREE.Mesh(geo_putih_luar, material_mata_putih);

const iris_kiri = new THREE.Mesh(geo_ijo, material_mata_hijau);
iris_kiri.rotation.set(-0.02, 0.05, 0);

const pupil_kiri = new THREE.Mesh(geo_item, material_mata_hitam);
pupil_kiri.rotation.set(-0.035, 0.07, 0);

const highlight_kiri = new THREE.Mesh(geo_putih_dalem, material_mata_putih);
highlight_kiri.rotation.set(-0.12, 0.06, 0);

mata_kiri.add(outline_kiri, sklera_kiri, iris_kiri, pupil_kiri, highlight_kiri);
grup_mata.add(mata_kiri);

// mata kanan
const mata_kanan = new THREE.Group();
mata_kanan.rotation.set(0.04, 0.43, 0, 'YXZ');
const outline_kanan = new THREE.Mesh(geo_outline, material_mata_hitam);

const sklera_kanan = new THREE.Mesh(geo_putih_luar, material_mata_putih);

const iris_kanan = new THREE.Mesh(geo_ijo, material_mata_hijau);
iris_kanan.rotation.set(-0.02, -0.05, 0);

const pupil_kanan = new THREE.Mesh(geo_item, material_mata_hitam );
pupil_kanan.rotation.set(-0.035, -0.07, 0);

const highlight_kanan = new THREE.Mesh(geo_putih_dalem, material_mata_putih);
highlight_kanan.rotation.set(-0.12, -0.06, 0);

mata_kanan.add(outline_kanan, sklera_kanan, iris_kanan, pupil_kanan, highlight_kanan);
grup_mata.add(mata_kanan);

// baju buttercup
const grup_badan = new THREE.Group();
scene.add(grup_badan);

const mat_baju_hitam = new THREE.MeshBasicMaterial({ color: 0x0b0b0b });
const mat_baju_hijau = new THREE.MeshBasicMaterial({ color: 0x76c76a });
const mat_garis_luar = new THREE.MeshBasicMaterial({color: 0x050505,side: THREE.BackSide,
});

const gaun_atas = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.26, 32),mat_baju_hitam);
gaun_atas.position.set(0, -1.18, -0.04);

const gaun_sabuk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.22, 32),mat_baju_hijau);
gaun_sabuk.position.set(0, -1.42, -0.04);

const gaun_bawah = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.41, 0.13, 32),mat_baju_hitam);
gaun_bawah.position.set(0, -1.595, -0.04);

const gaun_outline = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.425, 0.625, 32),mat_garis_luar);
gaun_outline.position.set(0, -1.355, -0.04);

grup_badan.add(gaun_atas, gaun_sabuk, gaun_bawah, gaun_outline);
