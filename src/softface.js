// A rider's head and shoulders as a small picture, worked out by the processor alone. The app's other rider pictures are
// drawn by the graphics chip (src/avatarview.js), which iPhones do not allow while the app is in the background; this
// one works with the phone in a pocket, so a friend who joins then still has their own face on the Apple Watch.
// The shapes, colours and lights are those of avatarview.js. Rider models have no image textures, so none are handled.
import * as THREE from 'three';
import { makeAvatar } from './models.js';

const SUN = new THREE.Vector3(2.5, 4, 3.5).normalize(), SUN_POWER = 1.7 / Math.PI, SKY_POWER = 1.6 / Math.PI;
const SKY = new THREE.Color(0xdfefff), GROUND = new THREE.Color(0x445566);
const FINE = 3;   // drawn this many times larger, then averaged, so edges are smooth

/** The picture as RGBA bytes, size x size. */
export function facePixels(avatar, color, size = 96) {
  const av = makeAvatar(avatar, color);
  av.rotation.y = 0.4;
  av.updateMatrixWorld(true);
  const top = new THREE.Box3().setFromObject(av).max.y;
  const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
  cam.position.set(0, top - 0.3, 2.6); cam.lookAt(0, top - 0.42, 0); cam.updateMatrixWorld(true);
  const view = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  const n = size * FINE, depth = new Float32Array(n * n).fill(Infinity), rgba = new Float32Array(n * n * 4);
  const meshes = [];
  av.traverseVisible((o) => { if (o.isMesh) meshes.push(o); });
  // glass is laid over what is behind it
  meshes.sort((a, b) => Number(!!a.material.transparent) - Number(!!b.material.transparent));
  for (const m of meshes) drawMesh(m, view, n, depth, rgba);
  av.traverse((o) => { if (o.isMesh && !o.geometry.userData.shared) o.geometry.dispose(); });
  const out = new Uint8Array(size * size * 4), srgb = (v) => Math.round(255 * Math.min(1, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055));
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let j = 0; j < FINE; j++) for (let i = 0; i < FINE; i++) { const k = 4 * ((y * FINE + j) * n + x * FINE + i), w = rgba[k + 3]; r += rgba[k] * w; g += rgba[k + 1] * w; b += rgba[k + 2] * w; a += w; }
    const k = 4 * (y * size + x);
    if (a) { out[k] = srgb(r / a); out[k + 1] = srgb(g / a); out[k + 2] = srgb(b / a); out[k + 3] = Math.round((255 * a) / (FINE * FINE)); }
  }
  return out;
}

function drawMesh(mesh, view, n, depth, rgba) {
  const g = mesh.geometry, pos = g.attributes.position, nor = g.attributes.normal, col = g.attributes.color, idx = g.index, mat = mesh.material;
  const count = idx ? idx.count : pos.count, lit = !mat.isMeshBasicMaterial, flat = mat.flatShading || !nor, alpha = mat.transparent ? mat.opacity : 1;
  const turn = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
  const P = [0, 1, 2].map(() => new THREE.Vector3()), N = [0, 1, 2].map(() => new THREE.Vector3()), S = [0, 1, 2].map(() => new THREE.Vector4());
  const C = [0, 1, 2].map(() => [1, 1, 1]), fn = new THREE.Vector3(), e = new THREE.Vector3(), p = new THREE.Vector3();
  for (let t = 0; t + 2 < count; t += 3) {
    let behind = false;
    for (let k = 0; k < 3; k++) {
      const i = idx ? idx.getX(t + k) : t + k;
      P[k].fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
      S[k].set(P[k].x, P[k].y, P[k].z, 1).applyMatrix4(view);
      if (S[k].w < 0.05) behind = true;
      if (!flat) N[k].fromBufferAttribute(nor, i).applyMatrix3(turn).normalize();
      const c = mat.color; C[k] = mat.vertexColors && col ? [c.r * col.getX(i), c.g * col.getY(i), c.b * col.getZ(i)] : [c.r, c.g, c.b];
    }
    if (behind) continue;
    const X = S.map((s) => ((s.x / s.w + 1) / 2) * n), Y = S.map((s) => ((1 - s.y / s.w) / 2) * n);
    const area = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0]), front = area < 0;
    if (!area || (!front && mat.side !== THREE.DoubleSide)) continue;
    fn.subVectors(P[1], P[0]).cross(e.subVectors(P[2], P[0])).normalize();
    const x0 = Math.max(0, Math.floor(Math.min(...X))), x1 = Math.min(n - 1, Math.ceil(Math.max(...X)));
    const y0 = Math.max(0, Math.floor(Math.min(...Y))), y1 = Math.min(n - 1, Math.ceil(Math.max(...Y)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const a = ((X[1] - x - 0.5) * (Y[2] - y - 0.5) - (X[2] - x - 0.5) * (Y[1] - y - 0.5)) / area;
      const b = ((X[2] - x - 0.5) * (Y[0] - y - 0.5) - (X[0] - x - 0.5) * (Y[2] - y - 0.5)) / area, c = 1 - a - b;
      if (a < 0 || b < 0 || c < 0) continue;
      const z = a * S[0].z / S[0].w + b * S[1].z / S[1].w + c * S[2].z / S[2].w, at = y * n + x;
      if (z >= depth[at]) continue;
      if (flat) p.copy(fn); else p.set(0, 0, 0).addScaledVector(N[0], a).addScaledVector(N[1], b).addScaledVector(N[2], c).normalize();
      if (!front) p.negate();
      const sun = lit ? Math.max(0, p.dot(SUN)) * SUN_POWER : 0, up = 0.5 * p.y + 0.5, k = 4 * at, under = rgba[k + 3];
      for (let q = 0; q < 3; q++) {
        const s = q === 0 ? 'r' : q === 1 ? 'g' : 'b', light = lit ? sun + (GROUND[s] + (SKY[s] - GROUND[s]) * up) * SKY_POWER : 1;
        const v = (a * C[0][q] + b * C[1][q] + c * C[2][q]) * light;
        rgba[k + q] = alpha === 1 ? v : (v * alpha + rgba[k + q] * under * (1 - alpha)) / (alpha + under * (1 - alpha));
      }
      rgba[k + 3] = alpha + under * (1 - alpha);
      if (alpha === 1) depth[at] = z;
    }
  }
}

/** RGBA bytes as a PNG file (not compressed: a 96-pixel picture is 37 KB and is sent once). */
export function png(rgba, size) {
  const rows = new Uint8Array(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) rows.set(rgba.subarray(y * size * 4, (y + 1) * size * 4), y * (size * 4 + 1) + 1);
  const be = (v) => [v >>> 24, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];
  const crc = (d) => { let c = -1; for (const b of d) { c ^= b; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0); } return ~c >>> 0; };
  const chunk = (name, data) => { const d = new Uint8Array(4 + data.length); d.set([...name].map((c) => c.charCodeAt(0))); d.set(data, 4); return [...be(data.length), ...d, ...be(crc(d))]; };
  let a = 1, b = 0; for (const v of rows) { a = (a + v) % 65521; b = (b + a) % 65521; }
  const zip = [0x78, 1];
  for (let i = 0; i < rows.length; i += 65535) { const part = rows.subarray(i, i + 65535), l = part.length; zip.push(i + 65535 >= rows.length ? 1 : 0, l & 255, l >> 8, ~l & 255, (~l >> 8) & 255, ...part); }
  zip.push(...be(((b << 16) | a) >>> 0));
  return new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, ...chunk('IHDR', [...be(size), ...be(size), 8, 6, 0, 0, 0]), ...chunk('IDAT', new Uint8Array(zip)), ...chunk('IEND', [])]);
}

/** The picture as base64 text, for the watch. */
export function facePicture(avatar, color, size = 96) {
  let s = ''; for (const b of png(facePixels(avatar, color, size), size)) s += String.fromCharCode(b);
  return btoa(s);
}
