// Map in squares (docs/MAP_SQUARES.md): a very large map is drawn whole on its coarse grid, and the ground around the
// skier is drawn again in detail from small squares (tools/build_tiles.py), 3 x 3 of them with the skier's square in
// the middle. Crossing into the next square loads the row beyond it and lets go of the row left behind, so the skier
// is always in the middle of the detailed part. Runs, lifts, friends and directions stay on the whole map.
import * as THREE from 'three';
import { decodeHeights } from './heights.js';
import { chunkSurface } from './terrainprep.js';

/** How far (m) past a square's edge the skier must go before the 3 x 3 moves: no flicking back and forth on a border. */
export const SQ_HYST = 150;

/**
 * The square at the middle of the detailed part for a skier at local (x, y): the current middle `cur` ([i, j] or null)
 * is kept while the skier is within `hyst` metres of it. null outside every square.
 */
export function middleSquare(idx, cur, x, y, hyst = SQ_HYST) {
  const sq = idx.sq;
  if (cur && idx.tiles[`${cur[0]}_${cur[1]}`]) {
    const x0 = cur[0] * sq - hyst, y0 = cur[1] * sq - hyst;
    if (x >= x0 && y >= y0 && x <= x0 + sq + 2 * hyst && y <= y0 + sq + 2 * hyst) return cur;
  }
  const i = Math.floor(x / sq), j = Math.floor(y / sq);
  return idx.tiles[`${i}_${j}`] ? [i, j] : null;
}

/** The squares that make up the detailed part around middle square m: up to 9 keys, fewer at the map's edge. */
export function windowKeys(idx, m) {
  const out = [];
  if (m) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
    const k = `${m[0] + di}_${m[1] + dj}`;
    if (idx.tiles[k]) out.push(k);
  }
  return out;
}

/** The local rectangle [x0, y0, x1, y1] the squares `keys` cover together (they always form a rectangle). */
export function windowRect(idx, keys) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const k of keys) {
    const [ax, ay, nx, ny] = idx.tiles[k], c = idx.cell;
    x0 = Math.min(x0, ax); y0 = Math.min(y0, ay); x1 = Math.max(x1, ax + (nx - 1) * c); y1 = Math.max(y1, ay + (ny - 1) * c);
  }
  return keys.length ? [x0, y0, x1, y1] : null;
}

/** Height (decimetres above zmin, as the map's grid) of the drawn flat triangle at (x, y) in one square, as SkiMap.surfaceZ. */
export function squareHeight(sq, x, y) {
  const c = sq.cell, fx = Math.min(Math.max((x - sq.x0) / c, 0), sq.nx - 1.001), fy = Math.min(Math.max((y - sq.y0) / c, 0), sq.ny - 1.001);
  const i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, o = j * sq.nx + i, h = sq.h;
  const za = h[o], zb = h[o + 1], zd = h[o + sq.nx], ze = h[o + sq.nx + 1];
  return u >= v ? za + u * (zb - za) + v * (ze - zb) : za + u * (ze - zd) + v * (zd - za);
}

const nextFrame = () => new Promise((r) => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(() => r()) : setTimeout(r, 0)));

export class MapSquares {
  /**
   * map: the SkiMap; idx: squares.json; base: URL folder of the squares (…/sq); fetcher: fetch.
   * The detailed squares are drawn with the map's own ground material, so their colours match the coarse ground.
   */
  constructor(map, idx, base, fetcher = (u) => fetch(u)) {
    this.map = map; this.idx = idx; this.base = base; this.fetcher = fetcher;
    this.cache = new Map();     // key -> {h, x0, y0, nx, ny, cell, group} (loaded, maybe not shown)
    this.shown = [];            // keys drawn now
    this.rect = null;           // what they cover
    this.mid = null;            // middle square wanted
    this.busy = false;
    this.group = new THREE.Group();
    map.scene.add(this.group);
  }

  /** The skier (or, with ?squares=cam, the camera) is at local (x, y): move the detailed part if needed. */
  update(x, y) {
    if (this.dead) return;
    const m = middleSquare(this.idx, this.mid, x, y);
    if (m && this.mid && m[0] === this.mid[0] && m[1] === this.mid[1]) return;
    if (!m && !this.mid) return;
    this.mid = m;
    this.pump();
  }

  /** Load what the wanted middle square needs, then swap it in all at once (so there is never a hole). */
  async pump() {
    if (this.busy) return;
    this.busy = true;
    try {
      for (;;) {
        const mid = this.mid, want = windowKeys(this.idx, mid);
        for (const k of want) if (!this.cache.has(k)) { await this.load(k); await nextFrame(); if (this.dead || this.mid !== mid) break; }
        if (this.dead) return;
        if (this.mid !== mid) continue;            // the skier moved on while loading: aim at the new middle
        this.show(want);
        break;
      }
    } catch (e) {
      console.warn('map squares:', e);
    } finally { this.busy = false; }
  }

  async load(k) {
    const r = await this.fetcher(`${this.base}/${k}.z16`);
    if (!r.ok) throw new Error(`square ${k}: ${r.status}`);
    const bytes = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    const [x0, y0, nx, ny] = this.idx.tiles[k], c = this.idx.cell;
    const h = decodeHeights(bytes, { nx, ny });
    if (this.dead) return;
    const { W, H } = this.map.geo, pos = new Float32Array(nx * ny * 3);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const o = j * nx + i;
      pos[o * 3] = x0 + i * c - W / 2; pos[o * 3 + 1] = h[o] / 10; pos[o * 3 + 2] = -(y0 + j * c - H / 2);
    }
    const S = chunkSurface(pos, nx, ny, { C: 50 });
    const attrs = { position: new THREE.BufferAttribute(S.pos, 3), normal: new THREE.BufferAttribute(S.nrm, 3) };
    const group = this.map.piecesOf(S, attrs, new THREE.BufferAttribute(S.index, 1), this.map.groundMat);
    group.visible = false;
    this.group.add(group);
    this.cache.set(k, { h, x0, y0, nx, ny, cell: c, group });
  }

  /** Draw exactly the squares `keys`, cut the coarse ground out under them, and drop the squares no longer needed. */
  show(keys) {
    const keep = new Set(keys);
    for (const [k, s] of this.cache) {
      s.group.visible = keep.has(k);
      if (!keep.has(k)) this.drop(k);
    }
    this.shown = keys;
    this.rect = windowRect(this.idx, keys);
    this.map.squaresChanged(this.rect);
  }

  drop(k) {
    const s = this.cache.get(k);
    if (!s) return;
    this.group.remove(s.group);
    s.group.traverse((o) => { for (const g of o.userData?.geos || []) g?.dispose(); });
    this.cache.delete(k);
  }

  /** Height (metres above zmin) of the detailed ground at (x, y), or null where no square is drawn. */
  heightAt(x, y) {
    const r = this.rect;
    if (!r || x < r[0] || y < r[1] || x > r[2] || y > r[3]) return null;
    const sq = this.idx.sq;
    let s = this.cache.get(`${Math.floor(x / sq)}_${Math.floor(y / sq)}`);
    // exactly on a square's far edge: the square before it has that edge too
    if (!s?.group.visible) s = this.cache.get(`${Math.floor((x - 0.01) / sq)}_${Math.floor((y - 0.01) / sq)}`);
    return s?.group.visible ? squareHeight(s, x, y) / 10 : null;
  }

  /** The ground pieces drawn now (for the map's distance detail, pickLods). */
  groups() { return this.shown.map((k) => this.cache.get(k)?.group).filter(Boolean); }

  dispose() {
    this.dead = true;
    for (const k of [...this.cache.keys()]) this.drop(k);
    this.map.scene.remove(this.group);
  }
}
