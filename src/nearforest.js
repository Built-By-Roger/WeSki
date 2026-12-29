// The thick forest close to the camera (docs/VISUALS_PLAN.md, "The landscape"). The trees planted over the whole map
// (SkiMap.buildTrees) are few enough for a phone to hold, so up close a wood looked nearly empty. This is one patch of
// trees, SIDE x SIDE squares of CELL metres, that follows the view: when a square leaves on one side, its trees are moved
// to the square that enters on the other. The number of trees never grows, and a place always has the same trees.
import { InstancedMesh, Sphere, DynamicDrawUsage } from 'three';

export const CELL = 80, SIDE = 11, PER_CELL = 90;      // 140 trees a hectare, out to 440 m
export const REACH = CELL * SIDE / 2;

const hash = (a, b, c) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 2147483629); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/**
 * The trees of one square, as [x, y, height (m), a number of its own from 0 to 1], in local metres: where the canopy file
 * has trees, as closed as it says and as tall, never on a groomed run, slope outline, lift line or base area.
 */
export function cellTrees(ci, cj, { canopy, mask, grid }) {
  const out = [], { nx, ny, cell } = grid, across = Math.ceil(Math.sqrt(PER_CELL)), step = CELL / across;
  for (let k = 0; k < PER_CELL; k++) {
    const x = (ci * CELL) + ((k % across) + hash(ci, cj, k * 4)) * step, y = (cj * CELL) + (Math.floor(k / across) + hash(ci, cj, k * 4 + 1)) * step;
    const a = Math.floor(x / canopy.cell), b = Math.floor(y / canopy.cell);
    if (a < 0 || b < 0 || a >= canopy.w || b >= canopy.h) continue;
    const o = b * canopy.w + a, r = hash(ci, cj, k * 4 + 2);
    if (canopy.cover[o] <= 60 || hash(ci, cj, k * 4 + 3) > canopy.cover[o] / 255) continue;
    if (mask[Math.min(ny - 1, Math.round(y / cell)) * nx + Math.min(nx - 1, Math.round(x / cell))] >= 0.45) continue;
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

  /** Move the patch so it is centred on local (x, y); only the squares that changed are planted again. */
  follow(x, y) {
    const c0 = Math.round(x / CELL - SIDE / 2), r0 = Math.round(y / CELL - SIDE / 2), { instanceMatrix: M, instanceColor: K } = this.mesh;
    const mid = this.place(x, y);
    this.mesh.boundingSphere.center.copy(mid); this.mesh.boundingSphere.radius = REACH * 1.9;
    for (let j = r0; j < r0 + SIDE; j++) for (let i = c0; i < c0 + SIDE; i++) {
      const slot = (((j % SIDE) + SIDE) % SIDE) * SIDE + (((i % SIDE) + SIDE) % SIDE), id = `${i},${j}`;
      if (this.held[slot] === id) continue;
      this.held[slot] = id;
      const at = slot * PER_CELL, trees = cellTrees(i, j, this.src);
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
