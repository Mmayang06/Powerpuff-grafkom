import * as THREE from 'three';
import { createProfessor } from './professor.js';

function injectProfessorGuideStyles() {
  if (document.getElementById('prof-guide-styles')) return;
  const style = document.createElement('style');
  style.id = 'prof-guide-styles';
  style.textContent = `
    .prof-guide-wrap {
      position: fixed;
      inset: 0;
      z-index: 45;
      pointer-events: none;
    }
    .prof-guide-wrap.is-open {
      background: rgba(24, 42, 72, 0.24);
      backdrop-filter: blur(2px);
      pointer-events: auto;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .prof-guide-card {
      pointer-events: auto;
      display: flex;
      align-items: center;
      gap: 18px;
      width: min(540px, calc(100vw - 36px));
      padding: 18px 22px;
      border-radius: 14px 18px 16px 14px;
      background-color: #fffbf2;
      background-image: repeating-linear-gradient(to bottom,
          transparent 0,
          transparent 23px,
          rgba(155, 180, 227, 0.22) 24px);
      border: 1.5px solid #dce6f5;
      color: #39485e;
      font-family: 'Inter', system-ui, sans-serif;
    }

    .prof-guide-card.hidden {
      display: none;
    }

    .prof-avatar-box {
      flex: 0 0 142px;
      width: 142px;
      height: 176px;
      border-radius: 14px;
      background: radial-gradient(circle at 50% 42%, #eef7ff 0%, #d4ebfc 100%);
      border: 1.5px solid #dce6f5;
      overflow: hidden;
    }

    .prof-avatar-canvas {
      width: 100%;
      height: 100%;
      display: block;
    }

    .prof-dialog-col {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .prof-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .prof-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 6px;
      background: #7db8e8;
      color: #ffffff;
      font: 700 11.5px/1.2 'Poppins', 'Inter', sans-serif;
      letter-spacing: 0.6px;
      text-transform: uppercase;
    }

    .prof-close-btn {
      width: 28px;
      height: 28px;
      border-radius: 7px;
      border: 1px solid #dce6f5;
      background: #ffffff;
      color: #5b7290;
      font-size: 17px;
      line-height: 1;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .prof-close-btn:hover {
      border-color: #7db8e8;
      color: #2f4b70;
    }

    .prof-text {
      font-size: 14px;
      line-height: 1.6;
      color: #39485e;
    }

    .prof-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 4px;
    }

    .prof-next-btn {
      padding: 8px 16px;
      border-radius: 9px;
      border: 1px solid #67a6db;
      background: #7db8e8;
      color: #ffffff;
      font: 700 12.5px/1 'Poppins', 'Inter', sans-serif;
      cursor: pointer;
    }

    .prof-next-btn:hover {
      background: #6baadd;
    }

    .prof-toggle-btn {
      position: fixed;
      pointer-events: auto;
      padding: 10px 16px;
      border-radius: 10px 14px 12px 10px;
      background-color: #fffbf2;
      background-image: repeating-linear-gradient(to bottom,
          transparent 0,
          transparent 23px,
          rgba(155, 180, 227, 0.22) 24px);
      border: 1.5px solid #dce6f5;
      color: #39485e;
      font: 700 12.5px/1 'Poppins', 'Inter', sans-serif;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      transition: transform 0.15s ease, border-color 0.15s ease;
    }
    .prof-toggle-btn.pos-bottom-left { left: 22px; bottom: 22px; }
    .prof-toggle-btn.pos-top-right { right: 22px; top: 22px; }
    .prof-toggle-btn.pos-bottom-right { right: 22px; bottom: 74px; }

    .prof-toggle-btn:hover {
      border-color: #7db8e8;
      transform: translateY(-1px);
    }

    .prof-toggle-btn.hidden {
      display: none;
    }

    @media (max-width: 560px) {
      .prof-guide-card {
        flex-direction: column;
        text-align: center;
      }
      .prof-actions {
        justify-content: center;
      }
    }

    .prof-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #7db8e8;
      flex: 0 0 8px;
    }
  `;
  document.head.appendChild(style);
}

export function setupProfessorGuide({
  position = 'bottom-left',
  steps = [
    {
      badge: 'Professor Utonium',
      text: 'Halo! Aku siap membantumu menata kamar impian Powerpuff Girls.',
      pose: 'wave',
    },
  ],
  startOpen = true,
} = {}) {
  injectProfessorGuideStyles();

  const wrap = document.createElement('aside');
  wrap.className = startOpen ? 'prof-guide-wrap is-open' : 'prof-guide-wrap';
  wrap.setAttribute('aria-label', 'Panduan Professor Utonium');

  const card = document.createElement('div');
  card.className = startOpen ? 'prof-guide-card' : 'prof-guide-card hidden';

  const avatarBox = document.createElement('div');
  avatarBox.className = 'prof-avatar-box';
  const canvas = document.createElement('canvas');
  canvas.className = 'prof-avatar-canvas';
  avatarBox.appendChild(canvas);

  const dialogCol = document.createElement('div');
  dialogCol.className = 'prof-dialog-col';

  const header = document.createElement('div');
  header.className = 'prof-header';
  const badgeEl = document.createElement('span');
  badgeEl.className = 'prof-badge';
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'prof-close-btn';
  closeBtn.title = 'Tutup panduan';
  closeBtn.innerHTML = '&times;';
  header.append(badgeEl, closeBtn);

  const textEl = document.createElement('p');
  textEl.className = 'prof-text';

  const actions = document.createElement('div');
  actions.className = 'prof-actions';
  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'prof-next-btn';
  actions.appendChild(nextBtn);

  dialogCol.append(header, textEl, actions);
  card.append(avatarBox, dialogCol);

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = startOpen ? `prof-toggle-btn pos-${position} hidden` : `prof-toggle-btn pos-${position}`;
  toggleBtn.innerHTML = '<span class="prof-dot"></span><span>Tanya Professor</span>';

  wrap.append(card, toggleBtn);
  document.body.appendChild(wrap);

  // Setup mini 3D renderer untuk Professor
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(142, 176, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 142 / 176, 0.1, 30);
  camera.position.set(0, 1.0, 4.35);
  camera.lookAt(0, 0.65, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.95));
  const key = new THREE.DirectionalLight(0xfff9ee, 1.25);
  key.position.set(3, 5, 4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xd9eeff, 0.6);
  fill.position.set(-3, 2, -2);
  scene.add(fill);

  const professor = createProfessor();
  professor.scale.setScalar(0.88);
  professor.position.set(0, -0.35, 0);
  scene.add(professor);

  let stepIdx = 0;

  function renderStep() {
    const cur = steps[stepIdx] || steps[0];
    if (!cur) return;
    badgeEl.textContent = cur.badge || 'Professor Utonium';
    textEl.textContent = cur.text || '';
    professor.userData.setPose?.(cur.pose || 'idle');
    nextBtn.textContent = stepIdx < steps.length - 1 ? 'Lanjut →' : 'Mengerti';
  }

  function open() {
    wrap.classList.add('is-open');
    card.classList.remove('hidden');
    toggleBtn.classList.add('hidden');
  }

  function close() {
    wrap.classList.remove('is-open');
    card.classList.add('hidden');
    toggleBtn.classList.remove('hidden');
  }

  function setTip({ badge = 'Professor Utonium', text, pose = 'idle', autoOpen = false } = {}) {
    badgeEl.textContent = badge;
    if (text !== undefined) textEl.textContent = text;
    professor.userData.setPose?.(pose);
    nextBtn.textContent = 'Mengerti';
    stepIdx = steps.length - 1;
    if (autoOpen) open();
  }

  closeBtn.addEventListener('click', close);
  toggleBtn.addEventListener('click', open);
  nextBtn.addEventListener('click', () => {
    if (stepIdx < steps.length - 1) {
      stepIdx++;
      renderStep();
    } else {
      close();
    }
  });

  renderStep();

  function update(elapsed) {
    if (card.classList.contains('hidden')) return;
    professor.userData.updateAnim?.(elapsed);
    renderer.render(scene, camera);
  }

  return {
    open,
    close,
    setTip,
    update,
  };
}
