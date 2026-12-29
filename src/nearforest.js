// The thick forest close to the camera (docs/VISUALS_PLAN.md, "The landscape"). The trees planted over the whole map
// (SkiMap.buildTrees) are few enough for a phone to hold, so up close a wood looked nearly empty. This is one patch of
// trees, SIDE x SIDE squares of CELL metres, that follows the view: when a square leaves on one side, its trees are moved
// to the square that enters on the other. The number of trees never grows, and a place always has the same trees.
import { InstancedMesh, Sphere, DynamicDrawUsage } from 'three';

export const CELL = 80, SIDE = 11, PER_CELL = 90;      // 140 trees a hectare, out to 440 m
export const REACH = CELL * SIDE / 2;
// no trees this close to a person or a pin: from the usual view, slanting down, nothing then stands in front of them
export const CLEAR = 45, STEP = 10;
// how near the edge of a run, glade or lift line a tree may stand (groundFields: 0.5 is the edge, more is inside)
const EDGE = 0.35 * 255;
// how near a lift's line a tree may stand: the 9 m cut each side, and room for its own branches
const LIFT_CUT = 14;

const hash = (a, b, c) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 2147483629); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/**
 * The trees of one square, as [x, y, height (m), a number of its own from 0 to 1], in local metres: where the canopy file
 * has trees, as closed as it says and as tall. Never on a run, glade, slope outline, lift line or base area, nor on the
 * hatching of freeride and extreme terrain: all read from the picture the ground itself is drawn from (groundFields), so
 * nothing painted there is covered. That picture has a lift as one straight line from end to end, so lifts that bend are
 * kept clear along all their points too. spots: places to keep clear (CLEAR).
 */
export function cellTrees(ci, cj, { canopy, fields, W, H, lifts = [] }, spots = []) {
  const cuts = [], x0 = ci * CELL - LIFT_CUT, y0 = cj * CELL - LIFT_CUT, wide = CELL + 2 * LIFT_CUT;
  for (const { pts: p, hide } of lifts) if (!hide) for (let i = 0; i + 3 < p.length; i += 2) {
    if (Math.max(p[i], p[i + 2]) >= x0 && Math.min(p[i], p[i + 2]) <= x0 + wide && Math.max(p[i + 1], p[i + 3]) >= y0 && Math.min(p[i + 1], p[i + 3]) <= y0 + wide) cuts.push([p[i], p[i + 1], p[i + 2] - p[i], p[i + 3] - p[i + 1]]);
  }
  const out = [], { field, zc, tw, th } = fields, across = Math.ceil(Math.sqrt(PER_CELL)), step = CELL / across;
  for (let k = 0; k < PER_CELL; k++) {
    const x = (ci * CELL) + ((k % across) + hash(ci, cj, k * 4)) * step, y = (cj * CELL) + (Math.floor(k / across) + hash(ci, cj, k * 4 + 1)) * step;
    const a = Math.floor(x / canopy.cell), b = Math.floor(y / canopy.cell);
    if (a < 0 || b < 0 || a >= canopy.w || b >= canopy.h) continue;
    const o = b * canopy.w + a, r = hash(ci, cj, k * 4 + 2);
    if (canopy.cover[o] <= 60 || hash(ci, cj, k * 4 + 3) > canopy.cover[o] / 255) continue;
    const f = Math.min(th - 1, Math.floor((y / H) * th)) * tw + Math.min(tw - 1, Math.floor((x / W) * tw)), zone = zc[f] & 15;
    if (field[f * 4] > EDGE || field[f * 4 + 1] > EDGE || ((zone === 1 || zone === 2) && field[f * 4 + 2] > EDGE)) continue;
    if (cuts.some(([ax, ay, dx, dy]) => { const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - ax - t * dx, y - ay - t * dy) < LIFT_CUT; })) continue;
    if (spots.some(([sx, sy]) => Math.hypot(x - sx, y - sy) < CLEAR)) continue;
    out.push([x, y, Math.min(35, Math.max(4, canopy.height[o] || 12)) * (0.7 + r * 0.45), r]);
  }
  return out;
}

export class NearForest {
  /** place(x, y): the ground's place in the scene; tint(place, r): a tree's colour. */
  constructor(src, geometry, material, place, tint) {
    Object.assign(this, { src, place, tint, held: new Array(SIDE * SIDE).fill('') });
    const m = (this.mesh = new InstancedMesh(geometry, material, SIDE * SIDE * PER_CELL));
    m.setColorAt(0, tint(place(0, 0), 0));
    m.instanceMatrix.array.fill(0);
    m.instanceMatrix.setUsage(DynamicDrawUsage); m.instanceColor.setUsage(DynamicDrawUsage);
    m.visible = false;
    m.boundingSphere = new Sphere();
  }

  /**
   * Move the patch so it is centred on local (x, y), clear of the people and pins at `keep`; only the squares that changed
   * are planted again (a place counts as changed when someone has moved STEP metres).
   */
  follow(x, y, keep = []) {
    const spots = keep.map((p) => p.map((v) => Math.round(v / STEP) * STEP));
    const c0 = Math.round(x / CELL - SIDE / 2), r0 = Math.round(y / CELL - SIDE / 2), { instanceMatrix: M, instanceColor: K } = this.mesh;
    const mid = this.place(x, y);
    this.mesh.boundingSphere.center.copy(mid); this.mesh.boundingSphere.radius = REACH * 1.9;
    for (let j = r0; j < r0 + SIDE; j++) for (let i = c0; i < c0 + SIDE; i++) {
      const slot = (((j % SIDE) + SIDE) % SIDE) * SIDE + (((i % SIDE) + SIDE) % SIDE);
      const by = spots.filter(([sx, sy]) => sx > i * CELL - CLEAR && sx < (i + 1) * CELL + CLEAR && sy > j * CELL - CLEAR && sy < (j + 1) * CELL + CLEAR), id = `${i},${j}|${by.join(' ')}`;
      if (this.held[slot] === id) continue;
      this.held[slot] = id;
      const at = slot * PER_CELL, trees = cellTrees(i, j, this.src, by);
      M.array.fill(0, at * 16, (at + PER_CELL) * 16);
      trees.forEach(([tx, ty, tall, r], k) => {
        const p = this.place(tx, ty), o = (at + k) * 16, s = tall / 4.2, A = M.array;     // the cone is 4.2 units tall
        A[o] = A[o + 10] = s * (0.8 + r * 0.3); A[o + 5] = s; A[o + 12] = p.x; A[o + 13] = p.y - 0.5; A[o + 14] = p.z; A[o + 15] = 1;
        this.tint(p, r).toArray(K.array, (at + k) * 3);
      });
      M.addUpdateRange(at * 16, PER_CELL * 16); K.addUpdateRange(at * 3, PER_CELL * 3);
      M.needsUpdate = true; K.needsUpdate = true;
    }
  }
}
