// How the ground of the 3D map looks (docs/VISUALS_PLAN.md, "The landscape"): wind-blown snow, rock faces, forest seen
// from above and frozen lakes, painted by the graphics chip from data every map already has. The patterns are three small
// repeating pictures worked out here, not downloaded. They carry smaller copies of themselves (mipmaps), so a pattern
// finer than a pixel turns into its average instead of shimmering. No three.js and no DOM: the worker uses it too.

export const TILE = 256;
// The soft noise and the tree tops cover four and two times the ground, at the same sharpness, so the same spot does not
// come back in rows (Connor, 2026-12-30). Laid out once, in the worker, so that costs a pixel nothing; what bends the
// ground (wideNoise in the shader) costs it four more small reads of the noise at detail 1 and 2.
const NOISE = TILE * 4, CROWN = TILE * 2;
const WIDE_MIP = 3, WIDE = NOISE >> WIDE_MIP;   // the small copy of the noise that bends the ground, and its size

/** The same numbers on every phone and every time, so a mountain always looks the same. */
function random(seed) {
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
}

/** RGBA picture from two n x n grids (0 to 1): a, b, then the slope of `a` along x and y (128 = level). */
function pack(n, a, b, steep) {
  const out = new Uint8Array(n * n * 4), at = (x, y) => a[((y + n) % n) * n + ((x + n) % n)];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const o = y * n + x;
    out[o * 4] = a[o] * 255; out[o * 4 + 1] = b[o] * 255;
    out[o * 4 + 2] = 127.5 + Math.max(-1, Math.min(1, (at(x + 1, y) - at(x - 1, y)) * steep)) * 127.5;
    out[o * 4 + 3] = 127.5 + Math.max(-1, Math.min(1, (at(x, y + 1) - at(x, y - 1)) * steep)) * 127.5;
  }
  return out;
}

/** Soft clouds of noise at five sizes, repeating without a seam. Red and green are two different ones. */
export function noiseTile() {
  const rnd = random(11), n = NOISE;
  const cloud = () => {
    const v = new Float32Array(n * n);
    for (let cells = 16, amp = 0.5; cells <= 256; cells *= 2, amp *= 0.55) {
      const g = Float32Array.from({ length: cells * cells }, rnd), step = n / cells;
      const ease = Float32Array.from({ length: step }, (_, k) => (k / step) ** 2 * (3 - (2 * k) / step));
      // a row of grid points drawn out over the picture's width; every line in between is a blend of two such rows
      const row = (j) => Float32Array.from({ length: n }, (_, x) => {
        const c = Math.floor(x / step), a = g[j * cells + c];
        return amp * (a + (g[j * cells + (c + 1) % cells] - a) * ease[x % step]);
      });
      const first = row(0);
      let up = first;
      for (let j = 0; j < cells; j++) {
        const low = j + 1 < cells ? row(j + 1) : first;
        for (let k = 0; k < step; k++) for (let x = 0, o = (j * step + k) * n; x < n; x++, o++) v[o] += up[x] + (low[x] - up[x]) * ease[k];
        up = low;
      }
    }
    // the same middle and contrast whatever the size: a few extremes are cut off
    let sum = 0, sq = 0;
    for (const k of v) { sum += k; sq += k * k; }
    const mean = sum / v.length, gain = 0.18 / Math.sqrt(sq / v.length - mean * mean);
    return v.map((k) => Math.max(0, Math.min(1, 0.5 + (k - mean) * gain)));
  };
  return pack(n, cloud(), cloud(), 9);
}

/**
 * Tree tops from above: red the height of the crown, green a number of its own per tree (a tree is drawn where the
 * forest's real cover is above it, so thin forest is scattered trees and thick forest is closed).
 */
export function crownTile() {
  const rnd = random(23), n = CROWN, cells = 40, step = n / cells;
  const trees = Array.from({ length: cells * cells }, (_, k) => [((k % cells) + rnd()) * step, (Math.floor(k / cells) + rnd()) * step, 0.55 + rnd() * 0.45, rnd()]);
  const a = new Float32Array(n * n), b = new Float32Array(n * n), T = new Float64Array(9 * 4);
  for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) {
    // the nine trees that can reach this square, moved across the edge where the picture comes round again
    for (let k = 0; k < 9; k++) {
      const x = i + (k % 3) - 1, y = j + Math.floor(k / 3) - 1, wx = (x + cells) % cells, wy = (y + cells) % cells, t = trees[wy * cells + wx];
      T.set([t[0] + (x - wx) * step, t[1] + (y - wy) * step, 1 / (step * t[2]) ** 2, wy * cells + wx], k * 4);
    }
    for (let y = Math.ceil(j * step); y < (j + 1) * step; y++) for (let x = Math.ceil(i * step); x < (i + 1) * step; x++) {
      let near = Infinity, best = 0;
      for (let k = 0; k < 36; k += 4) {
        const dx = x - T[k], dy = y - T[k + 1], d = (dx * dx + dy * dy) * T[k + 2];
        if (d < near) { near = d; best = k; }
      }
      const t = trees[T[best + 3]];
      a[y * n + x] = Math.max(0, 1 - Math.sqrt(near)) * t[2]; b[y * n + x] = t[3];
    }
  }
  return pack(n, a, b, 5);
}

/**
 * Broken rock: blocks at three sizes, each a flat face leaning its own way, dark in the cracks between them. Red the
 * tone, green a soft number per block (for snow on ledges), blue and alpha the lean.
 */
export function rockTile() {
  const rnd = random(37), n = TILE, out = new Uint8Array(n * n * 4), sum = new Float32Array(n * n * 4);
  for (const [cells, amp, gap] of [[7, 0.5, 0.05], [17, 0.32, 0.08], [41, 0.18, 0.12]]) {
    const step = n / cells;
    // per block: where it is, its tone, its number and its lean
    const B = new Float32Array(cells * cells * 6);
    for (let k = 0; k < cells * cells; k++) B.set([((k % cells) + rnd()) * step, (Math.floor(k / cells) + rnd()) * step, rnd(), rnd(), rnd() * 2 - 1, rnd() * 2 - 1], k * 6);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = Math.floor(x / step), j = Math.floor(y / step);
      let d1 = Infinity, d2 = Infinity, b = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const k = (((j + dj + cells) % cells) * cells + ((i + di + cells) % cells)) * 6;
        let dx = Math.abs(x - B[k]), dy = Math.abs(y - B[k + 1]);
        if (dx > n / 2) dx = n - dx;
        if (dy > n / 2) dy = n - dy;
        const d = dx * dx + dy * dy;
        if (d < d1) { d2 = d1; d1 = d; b = k; } else if (d < d2) d2 = d;
      }
      const o = (y * n + x) * 4, open = Math.min(1, (Math.sqrt(d2) - Math.sqrt(d1)) / step / gap);
      sum[o] += amp * B[b + 2] * (0.35 + 0.65 * open); sum[o + 1] += amp * B[b + 3]; sum[o + 2] += amp * B[b + 4]; sum[o + 3] += amp * B[b + 5];
    }
  }
  // no lean on average, so that rock far away is lit like the slope it stands on
  let mx = 0, my = 0;
  for (let o = 0; o < sum.length; o += 4) { mx += sum[o + 2] / (n * n); my += sum[o + 3] / (n * n); }
  for (let o = 0; o < sum.length; o += 4) {
    out[o] = sum[o] * 255; out[o + 1] = sum[o + 1] * 255; out[o + 2] = 127.5 + Math.max(-1, Math.min(1, sum[o + 2] - mx)) * 127.5; out[o + 3] = 127.5 + Math.max(-1, Math.min(1, sum[o + 3] - my)) * 127.5;
  }
  return out;
}

/**
 * Is this drawing surface worked out by the processor, with no graphics chip (SwiftShader, llvmpipe, Microsoft Basic
 * Render)? The landscape is far too much for that. A browser that hides the name counts as having a chip.
 */
export function softwareGpu(gl) {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ''));
  } catch { return false; }
}

/** The three patterns the ground is painted with. */
export function patterns() { return { noise: noiseTile(), crown: crownTile(), rock: rockTile() }; }

/** Mean of a grid over squares of 2r + 1 points, one direction after the other. */
function blur(src, nx, ny, r) {
  const pass = (from, n, step, m, line) => {      // m lines of n points, `step` apart along a line
    const out = new Float32Array(from.length);
    for (let j = 0; j < m; j++) {
      const a = j * line, end = a + (n - 1) * step;
      let sum = from[a] * r;
      for (let i = 0; i <= r; i++) sum += from[Math.min(end, a + i * step)];
      for (let o = a, i = 0; i < n; i++, o += step) { out[o] = sum / (2 * r + 1); sum += from[Math.min(end, o + (r + 1) * step)] - from[Math.max(a, o - r * step)]; }
    }
    return out;
  };
  return pass(pass(src, nx, 1, ny, nx), ny, nx, nx, 1);
}

/**
 * The shape of the land around each height point, as a picture (RGBA, one pixel a point). Red: 128 level ground, more on
 * ridges and less in bowls and gullies. Green: how much of the sun reaches it past higher ground, for a sun in the
 * south-west like the map's own light but lower (33 degrees). Blue: 255 where the ground is as level as a lake.
 * h: heights in tenths of a metre; cell: metres between points.
 */
export function reliefMap(h, nx, ny, cell) {
  const n = nx * ny, out = new Uint8Array(n * 4), z = Float32Array.from(h, (v) => v / 10);
  const small = Math.max(1, Math.round(45 / cell)), large = Math.max(2, Math.round(220 / cell));
  const near = blur(z, nx, ny, small), wide = blur(z, nx, ny, large);
  // the height below which a point is in shadow, carried from west to east: the sun is 1 across and 0.75 south
  const top = Float32Array.from(z), drop = 1.25 * cell * Math.tan((33 * Math.PI) / 180), soft = 5 + cell * 0.5;
  for (let i = 1; i < nx; i++) for (let j = 0; j < ny; j++) {
    const s = top[Math.max(0, j - 1) * nx + i - 1] * 0.75 + top[j * nx + i - 1] * 0.25 - drop;
    if (s > top[j * nx + i]) top[j * nx + i] = s;
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const o = j * nx + i;
    const open = (z[o] - near[o]) / (small * cell * 0.22) + (z[o] - wide[o]) / (large * cell * 0.3);
    out[o * 4] = 127.5 + 127.5 * Math.max(-1, Math.min(1, open));
    out[o * 4 + 1] = 255 * (1 - Math.min(1, (top[o] - z[o]) / soft));
    let step = 0;
    for (let k = 1; k < 3; k++) step = Math.max(step, Math.abs(h[i >= k ? o - k : o] - h[o]), Math.abs(h[i < nx - k ? o + k : o] - h[o]), Math.abs(h[j >= k ? o - k * nx : o] - h[o]), Math.abs(h[j < ny - k ? o + k * nx : o] - h[o]));
    out[o * 4 + 2] = 255 * Math.max(0, Math.min(1, (9 - step) / 5));
    out[o * 4 + 3] = 255;
  }
  dropSmall(out, nx, ny, 6000 / (cell * cell));
  return out;
}

/** Level spots of fewer than `least` points are no lakes (a car park, a shelf in the slope): their mark is taken off. */
function dropSmall(out, nx, ny, least) {
  const seen = new Uint8Array(nx * ny), level = (o) => !seen[o] && out[o * 4 + 2] > 0;
  for (let s = 0; s < nx * ny; s++) {
    if (!level(s)) continue;
    const spot = [s];
    seen[s] = 1;
    for (let k = 0; k < spot.length; k++) {
      const o = spot[k], i = o % nx;
      for (const q of [i > 0 ? o - 1 : o, i < nx - 1 ? o + 1 : o, o - nx, o + nx]) if (q >= 0 && q < nx * ny && level(q)) { seen[q] = 1; spot.push(q); }
    }
    if (spot.length < least) for (const o of spot) out[o * 4 + 2] = 0;
  }
}

/**
 * The land's colour, for the detailed map and the land round it alike, so nothing changes where they meet.
 * landCover(): the shares of forest, water and bare rock from the land cover file (one value per 140 m), at local metres
 * from the map's corner; without a file the land is thin forest up to the treeline.
 * landscape(): p place in the scene; n its normal; forest, water, bare: shares of the ground (0 to 1); relief: reliefMap
 * there; calm: 1 on a groomed run (smooth, white, no pattern), 0 elsewhere. It returns the colour and leaves in gN the
 * finely shaped normal and in gSun and gOpen the light, which landLight() applies after three.js has lit the surface.
 * uDetail: 2 everything; 1 without the finest patterns; 0 plain colours, before any pattern is read (slow phones). With
 * PLAIN_GROUND defined only the plain colours are compiled at all (switched off, or the phone cannot run the rest).
 */
export const LANDSCAPE_GLSL = `
uniform float uLandTl;
uniform vec3 cSnow;
uniform sampler2D uLand;
uniform float uHasLand, uLandC;
uniform vec2 uLandO, uLandS, uMapO;
vec3 landCover(vec2 lp) {
  return uHasLand > 0.5 ? texture2D(uLand, (lp - uLandO + 0.5 * uLandC) / uLandS).rgb : vec3(0.6, 0.0, 0.0);
}
vec3 plainLand(vec3 p, vec3 n, float forest, float water, float bare, float calm) {
  float slope = sqrt(max(0.0, 1.0 - n.y * n.y)) / max(n.y, 0.05), above = p.y - uLandTl, w = max(fwidth(forest) * 0.6, 0.03);
  forest *= 1.0 - smoothstep(30.0, 90.0, above);
  vec3 c = mix(vec3(0.74, 0.80, 0.86), vec3(0.055, 0.110, 0.082), smoothstep(0.45 - w, 0.45 + w, forest));
  c = mix(c, vec3(0.50, 0.64, 0.74), smoothstep(0.35, 0.65, water));
  float from = mix(0.79, 0.58, smoothstep(0.0, 60.0, above)) - bare * 0.1;   // rock from 38 degrees, above the treeline from 30
  c = mix(c, vec3(0.255, 0.250, 0.245), smoothstep(from - 0.05, from + 0.05, slope));
  return mix(c, cSnow, calm);
}
#ifndef PLAIN_GROUND
uniform sampler2D uNoise, uCrown, uRock;
uniform float uDetail;
uniform vec3 uNear;
vec3 gN;
float gSun, gOpen;
// the rock pattern on an upright face: seen from the south and from the east, blended by which way it looks (side)
vec4 rockAt(vec3 p, float lean, vec2 size, vec2 side, vec3 dx, vec3 dy) {
  return textureGrad(uRock, (p.xy + vec2(p.y * lean, 0.0)) / size, (dx.xy + vec2(dx.y * lean, 0.0)) / size, (dy.xy + vec2(dy.y * lean, 0.0)) / size) * side.x
       + textureGrad(uRock, (p.zy - vec2(p.y * lean, 0.0)) / size, (dx.zy - vec2(dx.y * lean, 0.0)) / size, (dy.zy - vec2(dy.y * lean, 0.0)) / size) * side.y;
}
// The noise's small copy, blended here and not by the graphics chip: a chip blends in about 256 steps, and the ground is
// moved so far by this that each step would be a jump of up to a metre, cutting tree tops into strips close up.
vec4 wideNoise(highp vec2 uv) {
  highp vec2 at = uv * ${WIDE}.0 - 0.5, f = fract(at);
  ivec2 a = ivec2(floor(at)), b = (a + 1) & ${WIDE - 1};
  a &= ${WIDE - 1};
  return mix(mix(texelFetch(uNoise, a, ${WIDE_MIP}), texelFetch(uNoise, ivec2(b.x, a.y), ${WIDE_MIP}), f.x),
             mix(texelFetch(uNoise, ivec2(a.x, b.y), ${WIDE_MIP}), texelFetch(uNoise, b, ${WIDE_MIP}), f.x), f.y);
}
vec3 fullLand(vec3 p, vec3 n, float forest, float water, float bare, vec3 relief, float calm) {
  vec2 q = vec2(p.x, -p.z), qr = mat2(0.8, 0.6, -0.6, 0.8) * q;
  // The ground the patterns are laid on is bent gently with one very wide noise, so that no two copies of them line up or
  // look alike (bent harder, the trees look combed). The same at every distance: nothing changes while zooming.
  vec4 wide = wideNoise(q / 56000.0 + 0.37);
  vec2 bend = (wide.rg - 0.5) * 1000.0;
  q += bend; qr += bend.yx;
  vec4 big = texture2D(uNoise, q / 4520.0), mid = texture2D(uNoise, qr / 1148.0);
  // metres a pixel covers: the finest patterns fade out before they are small enough to repeat visibly. The slopes of p
  // are taken here, outside the branches below, where the graphics chip cannot work them out itself.
  vec3 dx = dFdx(p), dy = dFdy(p);
  float px = length(abs(dx.xz) + abs(dy.xz)), close = 1.0 - smoothstep(0.3, 1.6, px), near = 1.0 - smoothstep(0.8, 3.0, px);
  float wob = big.r * 0.55 + mid.r * 0.45 - 0.5;
  float slope = sqrt(max(0.0, 1.0 - n.y * n.y)) / max(n.y, 0.05);
  float cold = smoothstep(uLandTl - 520.0, uLandTl - 40.0, p.y + wob * 160.0);
  gSun = relief.g; gOpen = relief.r * 2.0 - 1.0;

  // open snow: hollows a little bluer, and drifts and ripples drawn out along the wind
  vec4 drift = texture2D(uNoise, qr / vec2(1240.0, 480.0));
  vec2 bump = (big.ba - 0.5) * 0.45 + (drift.ba - 0.5) * vec2(0.16, 0.34);
  if (uDetail > 1.5) bump += (texture2D(uNoise, (qr + (mid.rg - 0.5) * 34.0) / vec2(284.0, 116.0)).ba - 0.5) * vec2(0.10, 0.20) * close;
  vec3 c = mix(vec3(0.70, 0.79, 0.88), vec3(0.88, 0.92, 0.95), smoothstep(-0.7, 0.4, gOpen + (drift.r - 0.5) * 0.6));
  float rough = 1.0 - calm;

  // forest: single tree tops where they are bigger than a pixel, their average further away, so nothing flickers while
  // the map moves; only their shade where real trees stand (src/nearforest.js)
  forest *= (1.0 - smoothstep(uLandTl + 30.0, uLandTl + 90.0, p.y)) * rough;
  if (forest > 0.01) {
    float under = 1.0 - smoothstep(uNear.z * 0.7, uNear.z + 0.01, distance(p.xz, uNear.xy));
    vec2 qx = vec2(dx.x, -dx.z), qy = vec2(dy.x, -dy.z);
    vec4 mean = textureLod(uCrown, vec2(0.5), 9.0);
    vec4 crown = mix(textureGrad(uCrown, (q + (mid.rg - 0.5) * 9.0) / 256.0, qx / 256.0, qy / 256.0), mean, smoothstep(1.0, 3.5, px));
    vec4 clump = mix(textureGrad(uCrown, qr / 974.0, qx / 974.0, qy / 974.0), mean, smoothstep(6.0, 18.0, px));
    if (uDetail > 1.5 && close > 0.0) crown.r = max(0.0, crown.r + (textureGrad(uNoise, q / 92.0, qx / 92.0, qy / 92.0).r - 0.5) * 0.55 * close);
    float cover = forest + wob * 0.5 * min(1.0, forest * (1.0 - forest) * 4.0);
    float wood = smoothstep(-0.08, 0.08, cover - 0.06 - crown.g * 0.8) * smoothstep(0.03, 0.16, crown.r);
    // between the trees: shaded snow, darker the closer they stand
    c = mix(c, mix(vec3(0.42, 0.50, 0.58), vec3(0.075, 0.115, 0.115), smoothstep(0.35, 0.9, cover)), smoothstep(0.2, 0.75, cover) * 0.9);
    float top = crown.r * 0.95 + clump.r * 0.38 + (wide.r - 0.5) * 0.4;   // whole hillsides a little lighter or darker
    vec3 tree = mix(vec3(0.022, 0.050, 0.040), vec3(0.115, 0.215, 0.145), smoothstep(0.12, 0.95, top + wob * 0.55));
    tree = mix(tree, vec3(0.56, 0.66, 0.70), smoothstep(0.35, 1.15, top + wob * 0.5) * mix(0.34, 0.85, cold));
    tree = mix(tree, tree * 0.45 + vec3(0.016, 0.030, 0.026), under);
    c = mix(c, tree, wood);
    bump = mix(bump, (crown.ba - 0.5) * (0.95 - under * 0.6) + (clump.ba - 0.5) * 0.4, wood);
  }

  // frozen lakes: smooth, darker where the wind has cleared the snow off
  float ice = smoothstep(0.35, 0.65, water) * rough;
  c = mix(c, mix(vec3(0.36, 0.52, 0.63), vec3(0.76, 0.84, 0.90), smoothstep(0.35, 0.62, drift.r * 0.6 + big.g * 0.4)), ice);
  bump *= 1.0 - ice * 0.85;

  // rock on steep ground: blocks and cracks with snow on the ledges, seen from the side so faces are not smeared
  float rock = 0.0;
  vec3 facet = vec3(0.0);
  if (slope > 0.40 && rough > 0.0) {
    vec2 side = n.zx * n.zx / dot(n.xz, n.xz);
    vec3 r = vec3(p.x + bend.x, p.y + (big.g - 0.5) * 120.0, p.z + bend.y);
    vec4 face = rockAt(r, 0.0, vec2(610.0, 370.0), side, dx, dy), part = rockAt(r, 0.35, vec2(173.0, 118.0), side, dx, dy);
    float grain = part.r;
    vec4 lean = face * 0.7 + part;
    if (uDetail > 1.5 && near > 0.0) {
      vec4 fine = rockAt(r, -0.2, vec2(47.0, 36.0), side, dx, dy);
      grain = mix(grain, fine.r, 0.45 * near);
      lean = mix(lean, lean * 0.75 + fine * 0.425, near);
    }
    // a block leans up or down and to one side, along the slope
    vec2 tilt = lean.ba - 0.85;
    facet = vec3(n.z, 0.0, -n.x) / length(n.xz) * tilt.x + vec3(0.0, tilt.y, 0.0);
    // the steeper the likelier: above the treeline from about 30 degrees, so that a slope steep enough for avalanches
    // does not look like easy open snow; lower down from about 37. More so where the land cover says bare rock and less so under trees
    float high = smoothstep(uLandTl, uLandTl + 60.0, p.y);
    float steep = slope + high * 0.22 + (face.g - 0.5) * 0.65 + (part.g - 0.5) * 0.4 + wob * 0.5 + bare * 0.16 - forest * 0.3 + gOpen * 0.12 + (grain - 0.4) * 0.6 * near;
    float ledge = smoothstep(0.10, 0.34, tilt.y * 0.8 + (face.g - 0.5) * 0.5 + wob * 0.5 - max(0.0, slope - 0.9) * 0.14);
    rock = smoothstep(0.76, 0.88, steep) * smoothstep(mix(0.42, 0.40, high), mix(0.60, 0.52, high), slope) * rough * (1.0 - ledge * 0.92);
    // The three soft limits above make a wide grey seam close up. There the edge is drawn about a pixel wide; from further
    // away, where a pixel covers more than the seam, it stays soft, so nothing flickers. Next to pixels outside this
    // branch fwidth is not defined, but there the slope has already taken rock to 0, and the width is held in bounds.
    float seam = mix(0.5, clamp(fwidth(rock), 0.08, 0.5), near);
    rock = mix(rock, smoothstep(0.5 - seam, 0.5 + seam, rock), near);
    c = mix(c, mix(vec3(0.115, 0.118, 0.130), vec3(0.440, 0.415, 0.385), smoothstep(0.12, 0.62, face.r * 0.35 + grain * 0.65)), rock);
  }

  c = mix(c, cSnow, calm);
  bump *= mix(1.0, 0.25, calm);
  vec3 soft = vec3(-bump.x, 0.0, bump.y);
  gN = normalize(n + mix(soft, facet * 1.25, rock));
  return c;
}
/** Sun and shade: warm where the sun falls, blue where only the sky does, so ridges and bowls stand out. */
vec3 landLight(vec3 direct, vec3 sky) {
  return direct * mix(0.40, 1.06, gSun) + sky * vec3(1.10, 1.30, 1.58) * (1.0 + 0.22 * gOpen);
}
#endif
vec3 landscape(vec3 p, vec3 n, float forest, float water, float bare, vec3 relief, float calm) {
#ifndef PLAIN_GROUND
  if (uDetail > 0.5) return fullLand(p, n, forest, water, bare, relief, calm);
#endif
  return plainLand(p, n, forest, water, bare, calm);
}`;
