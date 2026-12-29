import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Scale: 1 unit = 10 cm.
const C = { box: '#f0d98f', boxDark: '#e3c876', inside: '#fbfaf6', ink: '#17263a', yarn: '#86a9cc' };
const BOX = { w: 2.7, d: 2.1, h: 0.95, t: 0.045 };
const TRAY = 0.54;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (p, a, b) => clamp((p - a) / (b - a));
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a, b, t) => a + (b - a) * t;

const mat = (color, roughness = 0.8, metalness = 0, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

function mesh(geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// ---- packaging ----
function createBase() {
  const g = new THREE.Group();
  const { w, d, h, t } = BOX;
  const out = mat(C.box, 0.85);
  const inn = mat(C.inside, 0.95);
  // face order: +x -x +y -y +z -z
  g.add(mesh(new THREE.BoxGeometry(t, h, d), [out, inn, inn, out, out, out], w / 2 - t / 2, h / 2, 0));
  g.add(mesh(new THREE.BoxGeometry(t, h, d), [inn, out, inn, out, out, out], -w / 2 + t / 2, h / 2, 0));
  g.add(mesh(new THREE.BoxGeometry(w - t * 2, h, t), [out, out, inn, out, out, inn], 0, h / 2, d / 2 - t / 2));
  g.add(mesh(new THREE.BoxGeometry(w - t * 2, h, t), [out, out, inn, out, inn, out], 0, h / 2, -d / 2 + t / 2));
  g.add(mesh(new THREE.BoxGeometry(w - t * 2, TRAY, d - t * 2), inn, 0, TRAY / 2, 0));
  return g;
}

function createLid() {
  const g = new THREE.Group();
  const w = BOX.w + 0.05, d = BOX.d + 0.05, h = 0.36, t = 0.04;
  const out = mat(C.box, 0.85);
  const inn = mat(C.inside, 0.95);
  const print = canvasTexture(1600, Math.round((1600 * d) / w), (c, W, H) => {
    c.fillStyle = C.box;
    c.fillRect(0, 0, W, H);
    c.fillStyle = C.ink;
    c.textAlign = 'center';
    c.font = '400 190px "Jost Variable", Futura, sans-serif';
    c.fillText('HobbyBox', W / 2, H / 2 + 30);
    c.font = '400 58px "Jost Variable", Futura, sans-serif';
    c.fillText('Crochet starter kit', W / 2, H / 2 + 130);
  });
  g.add(mesh(new THREE.BoxGeometry(w, t, d), [out, out, mat('#ffffff', 0.85, 0, { map: print }), inn, out, out], 0, h - t / 2, 0));
  g.add(mesh(new THREE.BoxGeometry(t, h - t, d), [out, inn, out, out, out, out], w / 2 - t / 2, (h - t) / 2, 0));
  g.add(mesh(new THREE.BoxGeometry(t, h - t, d), [inn, out, out, out, out, out], -w / 2 + t / 2, (h - t) / 2, 0));
  g.add(mesh(new THREE.BoxGeometry(w - t * 2, h - t, t), [out, out, out, out, out, inn], 0, (h - t) / 2, d / 2 - t / 2));
  g.add(mesh(new THREE.BoxGeometry(w - t * 2, h - t, t), [out, out, out, out, inn, out], 0, (h - t) / 2, -d / 2 + t / 2));
  return g;
}

// ---- the seven items ----
function createHook() {
  const g = new THREE.Group();
  const metal = mat('#e58f7b', 0.28, 0.75);
  const shaft = new THREE.LatheGeometry(
    [[0.001, 0], [0.014, 0.015], [0.025, 0.05], [0.025, 0.09], [0.017, 0.12], [0.017, 0.16], [0.025, 0.2], [0.025, 0.95], [0.03, 1.0], [0.03, 1.02]].map((p) => new THREE.Vector2(...p)), 24);
  shaft.rotateZ(-Math.PI / 2);
  g.add(mesh(shaft, metal, 0, 0.05, 0));
  const lip = mesh(new THREE.ConeGeometry(0.02, 0.07, 12), metal, 0.085, 0.076, 0);
  lip.rotation.z = -Math.PI / 2.6;
  g.add(lip);
  const grip = mesh(new THREE.CapsuleGeometry(0.05, 0.42, 8, 24), mat('#f3efe6', 0.6), 1.26, 0.05, 0);
  grip.rotation.z = Math.PI / 2;
  g.add(grip);
  return g;
}

function createYarn() {
  const g = new THREE.Group();
  const R = 0.42;
  const fibre = canvasTexture(64, 64, (c) => {
    c.fillStyle = C.yarn;
    c.fillRect(0, 0, 64, 64);
    for (let i = -64; i < 64; i += 8) {
      c.strokeStyle = i % 16 ? 'rgba(255,255,255,.28)' : 'rgba(25,50,85,.36)';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i + 64, 64);
      c.stroke();
    }
  });
  fibre.wrapS = fibre.wrapT = THREE.RepeatWrapping;
  fibre.repeat.set(1500, 1);
  const wool = mat('#ffffff', 1, 0, { map: fibre });
  g.add(mesh(new THREE.SphereGeometry(R - 0.02, 32, 24), mat('#6f93b8', 1), 0, R, 0));
  // one strand, wound around an axis that keeps drifting, like a hand-wound ball
  const pts = [];
  const n = 3000, u = new THREE.Vector3(), v = new THREE.Vector3(), axis = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const at = t * 21, el = Math.sin(t * 34) * 0.7;
    axis.set(Math.cos(el) * Math.cos(at), Math.sin(el), Math.cos(el) * Math.sin(at));
    u.set(0.3, 1, 0.2).cross(axis).normalize();
    v.crossVectors(axis, u);
    const a = t * Math.PI * 2 * 95;
    const r = R - 0.012 + t * 0.022;
    pts.push(new THREE.Vector3().addScaledVector(u, Math.cos(a) * r).addScaledVector(v, Math.sin(a) * r));
  }
  g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, 0.019, 6), wool, 0, R, 0));
  return g;
}

function createMarkers() {
  const g = new THREE.Group();
  [['#f0d98f', -0.11, -0.1], ['#e58f7b', 0.11, -0.08], ['#86a9cc', -0.09, 0.11], ['#e9bfc4', 0.13, 0.12]].forEach(([color, x, z], i) => {
    const m = mesh(new THREE.TorusGeometry(0.075, 0.017, 14, 36, Math.PI * 1.8), mat(color, 0.25), x, 0.018, z);
    m.rotation.set(Math.PI / 2, 0, i * 1.3);
    g.add(m);
  });
  return g;
}

function createNeedle() {
  const g = new THREE.Group();
  const steel = mat('#b9c2cb', 0.25, 1);
  const s = mesh(new THREE.CylinderGeometry(0.012, 0.008, 0.6, 14), steel, 0, 0.014, 0);
  s.rotation.z = Math.PI / 2;
  g.add(s);
  const eye = mesh(new THREE.TorusGeometry(0.03, 0.007, 10, 24), steel, -0.33, 0.014, 0);
  eye.scale.set(1.7, 0.75, 1);
  eye.rotation.x = Math.PI / 2;
  g.add(eye);
  return g;
}

function createScissors() {
  const g = new THREE.Group();
  const steel = mat('#c3cad1', 0.22, 1);
  const grip = mat(C.ink, 0.5);
  const sh = new THREE.Shape();
  sh.moveTo(-0.12, -0.03);
  sh.lineTo(0.62, -0.012);
  sh.quadraticCurveTo(0.68, 0, 0.6, 0.012);
  sh.lineTo(0, 0.055);
  sh.lineTo(-0.12, 0.03);
  const blade = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 });
  blade.rotateX(-Math.PI / 2);
  [1, -1].forEach((s, k) => {
    const h = new THREE.Group();
    const b = mesh(blade, steel);
    b.scale.z = s;
    h.add(b);
    const r = mesh(new THREE.TorusGeometry(0.105, 0.026, 14, 36), grip, -0.24, 0.016, s * 0.085);
    r.rotation.x = Math.PI / 2;
    r.scale.x = 1.25;
    h.add(r);
    h.rotation.y = s * 0.14;
    h.position.y = k * 0.02 + 0.012;
    g.add(h);
  });
  g.add(mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 20), mat('#8d969f', 0.3, 1), 0, 0.045, 0));
  steel.side = THREE.DoubleSide;
  return g;
}

function createTape() {
  const g = new THREE.Group();
  const profile = [[0.001, 0], [0.24, 0], [0.27, 0.03], [0.27, 0.11], [0.24, 0.14], [0.001, 0.14]].map((p) => new THREE.Vector2(...p));
  g.add(mesh(new THREE.LatheGeometry(profile, 56), mat('#e9bfc4', 0.35)));
  g.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.012, 40), mat('#fbfaf6', 0.4), 0, 0.145, 0));
  const tx = canvasTexture(512, 128, (c, W, H) => {
    c.fillStyle = '#fbfaf6';
    c.fillRect(0, 0, W, H);
    c.fillStyle = C.ink;
    c.font = '500 44px "Jost Variable", sans-serif';
    for (let i = 0; i <= 30; i++) {
      const x = i * 17;
      c.fillRect(x, 0, 2.5, i % 5 ? 26 : 46);
      if (i % 10 === 0 && i) c.fillText(i / 10, x - 11, 100);
    }
  });
  g.add(mesh(new THREE.BoxGeometry(0.42, 0.006, 0.12), [0, 0, 1, 0, 0, 0].map((f) => (f ? mat('#fff', 0.6, 0, { map: tx }) : mat('#fbfaf6'))), 0.44, 0.03, 0.12));
  g.add(mesh(new THREE.BoxGeometry(0.016, 0.05, 0.13), mat('#c3cad1', 0.25, 1), 0.65, 0.025, 0.12));
  return g;
}

function createCard() {
  const w = 2.1, h = 1.48;
  const tx = canvasTexture(1470, 1036, (c, W, H) => {
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, W, H);
    c.fillStyle = C.ink;
    c.font = '400 104px "Jost Variable", sans-serif';
    c.fillText('Granny square', 90, 180);
    // three rounds of the square
    const cx = 370, cy = 580;
    [[250, '#86a9cc'], [168, '#a9c3dd'], [86, '#86a9cc']].forEach(([s, k]) => {
      c.fillStyle = k;
      c.beginPath();
      c.roundRect(cx - s, cy - s, s * 2, s * 2, s * 0.16);
      c.fill();
    });
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(cx, cy, 24, 0, 7);
    c.fill();
    c.fillStyle = C.ink;
    c.font = '400 50px "Jost Variable", sans-serif';
    ['Make the ring', 'Round 1', 'Round 2', 'Round 3', 'Fasten off', 'Weave in the ends'].forEach((s, i) => c.fillText(`${i + 1}   ${s}`, 780, 370 + i * 92));
  });
  const pivot = new THREE.Group();
  const paper = mat('#ffffff', 0.9);
  pivot.add(mesh(new THREE.BoxGeometry(w, h, 0.012), [paper, paper, paper, paper, mat('#ffffff', 0.9, 0, { map: tx }), paper], 0, h / 2, 0));
  return pivot;
}

// builder, position, rotation.y, close-up distance
const LAYOUT = [
  [createHook, [-1.15, TRAY, 0.54], 0, 5],
  [createYarn, [-0.72, 0.09, -0.36], 0.4, 5.4],
  [createMarkers, [0.42, TRAY, 0.19], 0, 3.4],
  [createNeedle, [-0.66, TRAY, 0.26], 0.12, 3.4],
  [createScissors, [0.98, TRAY, 0.1], Math.PI / 2, 4.6],
  [createTape, [0.16, TRAY, -0.42], -0.25, 4],
  [createCard, [0, 0.93, -0.95], 0, 6],
];

export function createKit(canvas, { onPick, reduced, pace = 0.14, drop = 0.17 }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.74;
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 60);

  const sun = new THREE.DirectionalLight('#fffaf0', 1.6);
  sun.position.set(3.2, 8, 3.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 18 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.012;
  sun.shadow.radius = 7;
  scene.add(sun);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: '#2d4766', opacity: 0.13 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const lid = createLid();
  scene.add(createBase(), lid);

  const hit = new THREE.MeshBasicMaterial({ visible: false });
  const items = LAYOUT.map(([make, pos, ry, near], i) => {
    const g = make();
    g.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(g);
    const size = b.getSize(new THREE.Vector3());
    const centre = b.getCenter(new THREE.Vector3());
    // generous invisible target so thin tools are easy to tap
    const target = new THREE.Mesh(new THREE.BoxGeometry(size.x + 0.06, Math.max(size.y, 0.1), Math.max(size.z, 0.16)), hit);
    target.position.copy(centre);
    g.add(target);
    g.position.set(...pos);
    g.rotation.y = ry;
    g.userData = { index: i, home: new THREE.Vector3(...pos), lift: 0, near, centre };
    scene.add(g);
    return g;
  });
  const card = items[6];

  let progress = 0, shown = 0, selected = -1, hovered = -1, turn = 0, visible = true, raf = 0;
  const cur = { th: 0.5, ph: 1, r: 12, t: new THREE.Vector3(0, 0.6, 0) };
  const want = { ...cur, t: cur.t.clone() };
  let first = true;

  function pose(p) {
    const up = ease(span(p, 0.1, 0.42));
    const away = ease(span(p, 0.3, 0.66));
    // lid lifts straight up, then swings back and out of frame
    lid.position.set(away * 2.2, mix(0.63, 1.95, up) + away * 5.5, away * -2.5);
    lid.rotation.set(away * -0.5, away * 0.35, away * -0.35);
    lid.visible = away < 1;

    const c = ease(span(p, 0.34, 0.68));
    card.rotation.x = mix(Math.PI / 2, -0.1, c);
    card.userData.home.y = mix(0.945, 0.37, c);
    items.forEach((g, i) => {
      const { home } = g.userData;
      const t = span(p, 0.42 + i * 0.035, 0.68 + i * 0.035);
      const hop = i === 6 ? 0 : Math.sin(t * Math.PI) * 0.3;
      g.position.set(home.x, home.y + hop + g.userData.lift, home.z);
    });
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    // keep the box beside the text on wide screens, below it on narrow ones
    const wide = w > 860;
    cam.setViewOffset(w, h, wide ? -w * 0.2 : 0, wide ? -h * 0.02 : -h * drop, w, h);
    cam.updateProjectionMatrix();
    wake();
  }

  function frame() {
    raf = 0;
    const k = first || reduced ? 1 : 0.09;
    shown += (progress - shown) * (first || reduced ? 1 : pace);
    const open = ease(span(shown, 0.12, 0.7));
    const narrow = cam.aspect < 1 ? Math.min(1.75, 1.05 / cam.aspect) : Math.max(1, 1.55 / cam.aspect);

    if (selected >= 0) {
      const g = items[selected];
      want.t.copy(g.userData.centre).applyEuler(g.rotation).add(g.userData.home);
      want.t.y += 0.3;
      want.r = g.userData.near * (cam.aspect < 1 ? 1.5 : 1.12);
      want.ph = selected === 6 ? 1.28 : 0.85;
      if (cam.aspect >= 1) {
        // beside the text: lean in only part of the way so the box never slides under it
        want.t.multiplyScalar(0.38).add(new THREE.Vector3(0, 0.4, -0.1));
        want.r = 7.7;
        want.ph = selected === 6 ? 1.0 : 0.74;
      }
    } else {
      want.t.set(0, mix(0.45, 0.7, open), mix(0, -0.3, open));
      want.r = mix(9.8, 9.6, open) * narrow;
      want.ph = mix(1.02, 0.7, open);
    }
    want.th = mix(-0.62, -0.32, open) + turn;

    for (const key of ['th', 'ph', 'r']) cur[key] += (want[key] - cur[key]) * k;
    cur.t.lerp(want.t, k);
    let moving = Math.abs(progress - shown) > 0.0004 || Math.abs(want.r - cur.r) > 0.002 || Math.abs(want.th - cur.th) > 0.0005 || cur.t.distanceTo(want.t) > 0.001;

    items.forEach((g, i) => {
      const goal = i === selected ? (i === 6 ? 0.1 : 0.42) : i === hovered ? 0.07 : 0;
      const d = goal - g.userData.lift;
      g.userData.lift += d * (reduced ? 1 : 0.12);
      if (Math.abs(d) > 0.001) moving = true;
    });

    pose(shown);
    cam.position.set(
      cur.t.x + cur.r * Math.sin(cur.ph) * Math.sin(cur.th),
      cur.t.y + cur.r * Math.cos(cur.ph),
      cur.t.z + cur.r * Math.sin(cur.ph) * Math.cos(cur.th),
    );
    cam.lookAt(cur.t);
    renderer.render(scene, cam);
    first = false;
    if (moving) wake();
  }
  function wake() {
    if (!raf && visible) raf = requestAnimationFrame(frame);
  }

  // ---- pointer ----
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(e) {
    if (!onPick || shown < 0.72) return -1;
    const b = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    let o = ray.intersectObjects(items, true)[0]?.object;
    while (o && o.userData.index === undefined) o = o.parent;
    return o ? o.userData.index : -1;
  }
  let down = null;
  canvas.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY, turn, moved: 0 };
    if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (down) {
      const dx = e.clientX - down.x;
      down.moved = Math.max(down.moved, Math.hypot(dx, e.clientY - down.y));
      turn = clamp(down.turn - dx * 0.006, -1.1, 1.5);
      return wake();
    }
    if (e.pointerType !== 'mouse') return;
    const i = pick(e);
    if (i !== hovered) {
      hovered = i;
      canvas.style.cursor = i >= 0 ? 'pointer' : 'grab';
      wake();
    }
  });
  canvas.addEventListener('pointerup', (e) => {
    if (onPick && down && down.moved < 5 && shown > 0.72) {
      const i = pick(e);
      onPick(i === selected ? -1 : i);
    }
    down = null;
  });
  canvas.addEventListener('pointercancel', () => (down = null));
  canvas.addEventListener('pointerleave', () => {
    hovered = -1;
    wake();
  });

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    wake();
  }).observe(canvas);
  resize();

  return {
    setProgress(p) {
      if (p === progress) return;
      progress = p;
      if (p < 0.6) turn *= 0.9;
      wake();
    },
    select(i) {
      selected = i;
      wake();
    },
  };
}
