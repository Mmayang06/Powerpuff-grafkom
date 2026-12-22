import * as THREE from 'three';
import { createBlossom } from '../../characters/blossom.js';
import { createBubbles } from '../../characters/bubbles.js';
import { createButtercup } from '../../characters/buttercup.js';
import { createFlyingTransition } from '../home_blsm/transition.js';

// data profil & cerita 3 karakter
const HOUSE_STORIES = {
  blossom: {
    theme: 'theme-blossom',
    name: 'Blossom',
    color: 'Pink Pastel & Merah Pita',
    hobby: 'Membaca Buku, Merencanakan Strategi & Berkebun',
    trait: 'Cerdas, Teratur, Pemberani & Pemimpin',
    title: 'Pondok Bunga & Ruang Belajar Blossom',
    paragraphs: [
      'Di pulau melayang yang penuh bunga segar, Blossom membangun rumah bernuansa pink lembut yang rapi dan manis. Di halaman depan, ia menata kolam bunga cantik, lampu taman hangat, dan kursi monster warna-warni untuk tempat berkumpul bersama adik-adiknya.',
      'Sebagai pemimpin Powerpuff Girls yang paling teratur, Blossom menyukai kamar yang tertata rapi sekaligus estetik—lengkap dengan meja belajar, rak buku favorit, cermin cantik, dan sudut santai bernuansa pink.',
      'Rumahnya sudah berdiri manis di atas pulau, tapi kamarnya masih menunggu sentuhanmu. Yuk masuk dan bantu Blossom menata kamarnya!',
    ],
    roomHref: '../../room/kamar_blsm/index.html',
    createChar: () => createBlossom(),
  },
  bubbles: {
    theme: 'theme-bubbles',
    name: 'Bubbles',
    color: 'Biru Langit & Kuning Pastel',
    hobby: 'Melukis, Bermain Musik & Merawat Boneka',
    trait: 'Ceria, Lembut, Kreatif & Penyayang',
    title: 'Rumah Awan & Studio Seni Bubbles',
    paragraphs: [
      'Di atas pulau melayang yang tenang jauh dari hiruk-pikuk Kota Townsville, Bubbles membangun pondok biru langit impiannya. Di halaman depan, ia menaruh kolam ikan kecil, ayunan kayu, dan karpet piknik untuk bersantai sambil menggambar pemandangan awan.',
      'Walau tampak lembut dan ceria, Bubbles selalu penuh imajinasi. Ia ingin kamar tidurnya di dalam rumah ini terasa seperti dunia awan yang hangat—lengkap dengan kasur empuk, sudut melukis, meja rias pastel, dan rak penuh boneka kesayangannya.',
      'Sekarang pondoknya sudah siap, tapi isi kamarnya masih menunggu sentuhanmu. Yuk masuk dan bantu Bubbles menata kamarnya!',
    ],
    roomHref: '../../room/kamar_bbl/index.html',
    createChar: () => createBubbles(),
  },
  buttercup: {
    theme: 'theme-buttercup',
    name: 'Buttercup',
    color: 'Hijau Mint & Hijau Army',
    hobby: 'Main Basket, Olahraga & Main Gitar',
    trait: 'Berani, Energik, Setia Kawan & Tangguh',
    title: 'Rumah Hijau & Markas Santai Buttercup',
    paragraphs: [
      'Di atas pulau melayang yang sejuk jauh dari hiruk-pikuk Kota Townsville, Buttercup membangun rumah hijau bergaya klasik modern yang tetap hangat dan nyaman. Di halaman depan, ia memasang ring basket untuk latihan sekaligus sudut piknik santai untuk berkumpul bersama Blossom dan Bubbles.',
      'Walau paling tangguh dan penuh semangat, Buttercup tetap suka ruang pribadi yang rapi dan keren—lengkap dengan sudut olahraga, gitar elektrik, pemutar vinyl, koleksi figur Hirono, serta area santai untuk menonton dan main bareng.',
      'Rumahnya sudah berdiri siap di atas pulau, tapi isi kamarnya masih menunggu sentuhanmu. Yuk masuk dan bantu Buttercup menata kamarnya!',
    ],
    roomHref: '../../room/kamar_btc/index.html',
    createChar: () => {
      const char = createButtercup();
      char.userData.setCoolFloat?.(true);
      return char;
    },
  },
};

// popup profil, preview 3D karakter, sama transisi ke kamar
export function initStoryModal(controls) {
  const modal = document.getElementById('house-modal');
  const profileModal = document.getElementById('profile-modal');
  const closeBtn = document.getElementById('modal-close-btn');
  const cancelBtn = document.getElementById('modal-cancel-btn');
  const roomLink = document.getElementById('modal-room-link');
  const flyingTransition = createFlyingTransition();
  const bioName = document.getElementById('bio-name');
  const bioColor = document.getElementById('bio-color');
  const bioHobby = document.getElementById('bio-hobby');
  const bioTrait = document.getElementById('bio-trait');
  const storyTitle = document.getElementById('story-title');
  const storyText = document.getElementById('story-text');
  const previewCanvas = document.getElementById('char-preview-canvas');

  let previewRenderer = null;
  let previewScene = null;
  let previewCamera = null;
  let previewChar = null;
  let activeStoryKey = null;

  if (previewCanvas) {
    previewRenderer = new THREE.WebGLRenderer({ canvas: previewCanvas, antialias: true, alpha: true });
    previewRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    previewRenderer.setSize(221, 168, false);
    previewRenderer.outputColorSpace = THREE.SRGBColorSpace;

    previewScene = new THREE.Scene();
    previewCamera = new THREE.PerspectiveCamera(34, 221 / 168, 0.1, 50);
    previewCamera.position.set(0, 0.45, 5.0);
    previewCamera.lookAt(0, 0.04, 0);

    previewScene.add(new THREE.AmbientLight(0xffffff, 0.95));
    const pKey = new THREE.DirectionalLight(0xfff7e6, 1.35);
    pKey.position.set(3, 5, 4);
    previewScene.add(pKey);
    const pFill = new THREE.DirectionalLight(0xeef6ff, 0.65);
    pFill.position.set(-3, 2, -2);
    previewScene.add(pFill);
  }

  function isOpen() {
    return Boolean(modal && !modal.classList.contains('hidden'));
  }

  function open(key) {
    const data = HOUSE_STORIES[key];
    if (!data || !modal) return;
    activeStoryKey = key;

    profileModal?.classList.remove('theme-blossom', 'theme-bubbles', 'theme-buttercup');
    if (data.theme && key !== 'buttercup') profileModal?.classList.add(data.theme);

    if (bioName) bioName.textContent = data.name;
    if (bioColor) bioColor.textContent = data.color;
    if (bioHobby) bioHobby.textContent = data.hobby;
    if (bioTrait) bioTrait.textContent = data.trait;
    if (storyTitle) storyTitle.textContent = data.title;
    if (storyText) storyText.innerHTML = data.paragraphs.map((p) => `<p>${p}</p>`).join('');
    if (roomLink) roomLink.href = data.roomHref;

    if (previewScene) {
      if (previewChar) previewScene.remove(previewChar);
      const rawChar = data.createChar();
      const rawSize = new THREE.Box3().setFromObject(rawChar).getSize(new THREE.Vector3());
      rawChar.scale.setScalar(2.45 / (rawSize.y || 1));
      rawChar.updateMatrixWorld(true);
      rawChar.position.sub(new THREE.Box3().setFromObject(rawChar).getCenter(new THREE.Vector3()));
      previewChar = new THREE.Group();
      previewChar.add(rawChar);
      previewScene.add(previewChar);
    }

    modal.classList.remove('hidden');
    controls.enabled = false;
  }

  function close() {
    if (!modal) return;
    modal.classList.add('hidden');
    controls.enabled = true;
  }

  closeBtn?.addEventListener('click', close);
  cancelBtn?.addEventListener('click', close);
  roomLink?.addEventListener('click', (e) => {
    e.preventDefault();
    const target = roomLink.getAttribute('href');
    if (!target || target === '#') return;
    close();
    flyingTransition.play(target);
  });
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) close();
  });

  function update(elapsed) {
    if (previewRenderer && previewChar && isOpen()) {
      previewChar.position.y = Math.sin(elapsed * 2.2) * 0.08;
      previewChar.rotation.y = (activeStoryKey === 'buttercup' ? 0.24 : 0) + Math.sin(elapsed * 1.1) * 0.22;
      previewRenderer.render(previewScene, previewCamera);
    }
  }

  return { open, close, isOpen, update };
}
