// 3D previews of riders for the Group tab and the Customize page: one small WebGL renderer,
// shared, draws either a slowly turning live preview or still pictures (cached) for lists.
import * as THREE from 'three';
import { makeAvatar, animateAvatar, waveAvatar, endWave } from './models.js';

let R = null;
// The rider turns slowly all the way round. The angle is kept here, so a change of look (which re-draws the page and
// the preview) carries the turn on instead of starting it again. Turned by hand, the rider stays put while held and for
// a moment after, then turns on from there.
const SPIN = 0.5;       // radians a second: once round in about 12.5 seconds
const SPIN_BACK = 3;    // seconds after letting go
let spinYaw = 0, heldUntil = 0;
function setup() {
  if (R) return R;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(3, window.devicePixelRatio || 1));
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xdfefff, 0x445566, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.7);
  sun.position.set(2.5, 4, 3.5);
  scene.add(sun);
  // a small round of snow to stand on
  const snow = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.35, 0.14, 32), new THREE.MeshLambertMaterial({ color: 0xeaf2fa }));
  snow.position.y = -0.02;
  scene.add(snow);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  R = { renderer, scene, camera, holder: new THREE.Group(), thumbs: new Map(), live: null };
  scene.add(R.holder);
  return R;
}

function show(avatar, color) {
  const r = setup();
  r.holder.clear();
  const av = makeAvatar(avatar, color);
  r.holder.add(av);
  return av;
}

function frame(w, h, close) {
  const r = setup();
  r.renderer.setSize(w, h, false);
  r.camera.aspect = w / h;
  r.camera.position.set(0, close ? 1.35 : 1.5, close ? 4.3 : 5.4);
  r.camera.lookAt(0, close ? 0.95 : 0.9, 0);
  r.camera.updateProjectionMatrix();
}

/** A still picture of a rider (data URL), turned three-quarters to the viewer. Cached. */
export function avatarThumb(avatar, color, size = 120) {
  const key = `${avatar}|${color}|${size}`;
  const r = setup();
  if (r.thumbs.has(key)) return r.thumbs.get(key);
  const live = r.live;
  const av = show(avatar, color);
  av.rotation.y = 0.55;
  frame(size, size, true);
  r.renderer.render(r.scene, r.camera);
  const url = r.renderer.domElement.toDataURL('image/png');
  r.thumbs.set(key, url);
  if (live) { r.holder.clear(); r.holder.add(live.av); }   // put the live preview back
  return url;
}

/** A close picture of a rider's head and shoulders (data URL), for the small round friend bubbles on the Apple Watch. */
export function avatarFace(avatar, color, size = 96) {
  const r = setup(), live = r.live, ratio = r.renderer.getPixelRatio(), old = new THREE.Vector2();
  r.renderer.getSize(old);
  const av = show(avatar, color);
  av.rotation.y = 0.4;
  r.holder.updateMatrixWorld(true);
  const top = new THREE.Box3().setFromObject(av).max.y;
  r.renderer.setPixelRatio(1);
  r.renderer.setSize(size, size, false);
  const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
  cam.position.set(0, top - 0.3, 2.6); cam.lookAt(0, top - 0.42, 0);
  r.renderer.render(r.scene, cam);
  const url = r.renderer.domElement.toDataURL('image/png');
  r.renderer.setPixelRatio(ratio);
  r.renderer.setSize(old.x, old.y, false);
  if (live) { r.holder.clear(); r.holder.add(live.av); }   // put the live preview back
  return url;
}

/**
 * A live, slowly turning preview inside `el` (a sized box). Returns a stop function. Only one
 * live preview runs at a time. Drag sideways to turn the rider round; a tap makes them wave.
 */
export function mountPreview(el, avatar, color) {
  const r = setup();
  if (r.live) r.live.stop();
  const canvas = r.renderer.domElement;
  el.innerHTML = '';
  el.appendChild(canvas);
  canvas.style.width = '100%'; canvas.style.height = '100%'; canvas.style.display = 'block';
  const av = show(avatar, color);
  let alive = true, last = performance.now(), t = 0, wave = null;
  const live = { av, stop: () => { alive = false; if (r.live === live) r.live = null; } };
  r.live = live;
  // drag sideways to turn the rider (a finger scrolling the page up or down does not count)
  let drag = null;
  canvas.style.touchAction = 'pan-y';
  canvas.onpointerdown = (e) => { drag = { x: e.clientX, y: e.clientY, y0: spinYaw, moved: false, id: e.pointerId }; canvas.setPointerCapture?.(e.pointerId); };
  canvas.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) drag.moved = true;
    if (drag.moved) { wave = null; endWave(av); spinYaw = drag.y0 + dx * 0.012; heldUntil = Infinity; }
  };
  canvas.onpointerup = canvas.onpointercancel = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && e.type === 'pointerup') wave = 0;
    if (drag.moved) heldUntil = performance.now() / 1000 + SPIN_BACK;
    drag = null;
  };
  const loop = () => {
    if (!alive || !el.isConnected) { live.stop(); return; }
    requestAnimationFrame(loop);
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000);
    last = now; t += dt;
    const w = Math.max(1, el.clientWidth), h = Math.max(1, el.clientHeight);
    frame(w, h, false);
    if (now / 1000 >= heldUntil) spinYaw = (spinYaw + dt * SPIN) % (Math.PI * 2);   // turn on from where it is
    av.userData.baseYaw = spinYaw;
    if (wave != null) {
      wave += dt / 2.8;
      if (wave >= 1) { wave = null; endWave(av); } else waveAvatar(av, wave, 0);
    } else av.rotation.y = av.userData.baseYaw;
    animateAvatar(av, t, dt, false);
    r.renderer.render(r.scene, r.camera);
  };
  loop();
  return live.stop;
}
