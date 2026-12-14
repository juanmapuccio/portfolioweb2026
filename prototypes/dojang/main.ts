// Throwaway: an ink dojang made of simple shapes, to measure frames per second on a real phone.
// Budget under test: toon material with 3 bands, inverted-hull outline, no shadows or post-processing,
// pixel ratio up to 1.5, no antialias, textures up to 1024 px, drawing only when something changes.
import * as THREE from 'three';

const INK = '#0a0d11';
const PAPER = '#f1eee8';
const LINE = '#c8c1b6';
const SOFT = '#aab0b8';
const GOLD = '#c9a227';
const TENETS = ['Cortesía', 'Integridad', 'Perseverancia', 'Autocontrol', 'Espíritu indomable'];

const canvas = document.querySelector<HTMLCanvasElement>('#scene')!;
const out = document.querySelector<HTMLElement>('#out')!;
const button = document.querySelector<HTMLButtonElement>('#run')!;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
renderer.setPixelRatio(dpr);

const scene = new THREE.Scene();
scene.background = new THREE.Color(INK);
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 80);

const bands = new THREE.DataTexture(new Uint8Array([90, 180, 255]), 3, 1, THREE.RedFormat);
bands.needsUpdate = true;
const toon = (color: string) => new THREE.MeshToonMaterial({ color, gradientMap: bands });
const hull = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
const paper = toon(PAPER);
const tatami = toon(LINE);
const wood = toon(SOFT);
const gold = toon(GOLD);

/** A box with its ink outline: the same box, slightly bigger, showing only its back faces. */
function box(w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number, outline = 0.03): THREE.Mesh {
  const geometry = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  if (outline > 0) {
    const edge = new THREE.Mesh(geometry, hull);
    edge.scale.set((w + outline * 2) / w, (h + outline * 2) / h, (d + outline * 2) / d);
    mesh.add(edge);
  }
  scene.add(mesh);
  return mesh;
}

function label(text: string, width: number, height: number): THREE.MeshBasicMaterial {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = Math.round((512 * height) / width);
  const g = c.getContext('2d')!;
  g.fillStyle = PAPER;
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = INK;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let size = 84;
  do {
    g.font = `800 ${size}px system-ui, sans-serif`;
    size -= 4;
  } while (g.measureText(text).width > c.width - 48 && size > 20);
  g.fillText(text, c.width / 2, c.height / 2);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map });
}

// Tatami floor: a grid of mats, so the camera has something to travel over.
for (let ix = -2; ix <= 2; ix++) {
  for (let iz = 0; iz < 20; iz++) box(1.9, 0.1, 1.9, tatami, ix * 2, -0.05, -iz * 2, 0.025);
}
// Walls with a lattice, and columns.
for (const side of [-5.4, 5.4]) {
  box(0.1, 4, 40, paper, side, 2, -19, 0);
  for (let z = 0; z >= -38; z -= 2) box(0.14, 4, 0.08, wood, side * 0.985, 2, z, 0.015);
  for (const y of [1.2, 2.8]) box(0.14, 0.08, 40, wood, side * 0.98, y, -19, 0.015);
  for (let z = -2; z >= -36; z -= 6) box(0.35, 4.2, 0.35, wood, side * 0.86, 2.1, z);
}
// Threshold: the door the camera enters through.
box(0.3, 3.6, 0.3, wood, -1.8, 1.8, -1);
box(0.3, 3.6, 0.3, wood, 1.8, 1.8, -1);
box(4.4, 0.3, 0.35, wood, 0, 3.7, -1);
// Five scrolls, alternating sides, turned toward the path.
TENETS.forEach((name, i) => {
  const side = i % 2 === 0 ? -1 : 1;
  const z = -6 - i * 4;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.4), label(name, 1.8, 2.4));
  sheet.position.set(side * 2.2, 1.9, z);
  sheet.rotation.y = -side * 0.5;
  scene.add(sheet);
  for (const y of [3.15, 0.65]) box(2, 0.12, 0.12, wood, side * 2.2, y, z).rotation.y = -side * 0.5;
});
// Project wall: NodoFit large in the gold frame, two small ones.
const wallZ = -30;
box(9, 4.2, 0.2, wood, 0, 2.1, wallZ - 0.2);
box(3.5, 2.3, 0.1, gold, 0, 2.25, wallZ, 0.04);
const main = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2), label('NodoFit', 3.2, 2));
main.position.set(0, 2.25, wallZ + 0.07);
scene.add(main);
[['NodoSur', -2.9], ['Satori Dojo', 2.9]].forEach(([name, x]) => {
  const card = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1), label(name as string, 1.6, 1.1));
  card.position.set(x as number, 2.25, wallZ);
  scene.add(card);
});

scene.add(new THREE.AmbientLight(0xffffff, 1.1));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(2, 6, 3);
scene.add(sun);

const path = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 1.8, 4),
  new THREE.Vector3(0.3, 1.8, -4),
  new THREE.Vector3(-0.3, 1.8, -12),
  new THREE.Vector3(0.3, 1.8, -19),
  new THREE.Vector3(0, 2.1, -25.5)
]);
const eye = new THREE.Vector3();
const ahead = new THREE.Vector3();

let progress = 0;
function render(): void {
  path.getPointAt(progress, eye);
  path.getPointAt(Math.min(1, progress + 0.08), ahead);
  camera.position.copy(eye);
  camera.lookAt(progress > 0.92 ? ahead.set(0, 2.2, wallZ) : ahead);
  renderer.render(scene, camera);
}

function resize(): void {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // On an upright screen, widen the view so both sides of the path stay in frame.
  camera.fov = w < h ? 72 : 55;
  camera.updateProjectionMatrix();
  render();
}

let queued = 0;
let measuring = false;
function onScroll(): void {
  if (measuring || queued) return;
  queued = requestAnimationFrame(() => {
    queued = 0;
    const run = document.documentElement.scrollHeight - window.innerHeight;
    progress = run > 0 ? Math.min(1, Math.max(0, window.scrollY / run)) : 0;
    render();
  });
}

/** Draws every frame for 10 s along the whole path (the worst case) and reports how long each frame took. */
function measure(): void {
  measuring = true;
  button.disabled = true;
  out.textContent = 'Midiendo… no toques la pantalla.';
  const frames: number[] = [];
  let start = 0;
  let last = 0;
  const step = (now: number): void => {
    if (!start) start = last = now;
    else frames.push(now - last);
    last = now;
    const t = (now - start) / 10000;
    progress = t < 0.5 ? t * 2 : Math.max(0, 2 - t * 2);
    render();
    if (t < 1) return void requestAnimationFrame(step);
    measuring = false;
    button.disabled = false;
    const sorted = [...frames].sort((a, b) => a - b);
    const average = (1000 * frames.length) / frames.reduce((sum, ms) => sum + ms, 0);
    const p95 = sorted[Math.floor(sorted.length * 0.95)] ?? 0;
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    const verdict = average >= 50 && p95 <= 25 ? 'RINDE: va el dojang' : 'NO ALCANZA: conviene el plan B';
    out.textContent =
      `${average.toFixed(0)} FPS de promedio · 95% de los cuadros en ${p95.toFixed(1)} ms o menos\n` +
      `${verdict} (criterio: 50 FPS y 25 ms)\n` +
      `Lienzo ${size.x}×${size.y} · DPR ${dpr} · ${renderer.info.render.calls} dibujos · ${renderer.info.render.triangles} triángulos`;
  };
  requestAnimationFrame(step);
}

window.addEventListener('resize', resize);
window.addEventListener('scroll', onScroll, { passive: true });
button.addEventListener('click', measure);
canvas.addEventListener('webglcontextlost', () => {
  out.textContent = 'El celular cerró el 3D (se perdió el contexto WebGL): conviene el plan B.';
});
resize();
