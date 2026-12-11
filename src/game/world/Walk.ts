import { MAP_COLS, MAP_GRID, MAP_OBJECTS, MAP_ROWS, SPAWNS } from '../data/map';

export type Tile = { x: number; y: number };

export interface WalkOptions {
  /** Faixa de linhas permitida (padrão: o mapa todo). */
  rows?: { from: number; to: number };
  /** Personagens cujo lugar não bloqueia o caminho (quem está andando). */
  ignore?: string[];
}

/** Grade de tiles livres (BFS simples), usada por clientes e colegas que andam. */
export class Walk {
  private free: boolean[][] = [];

  constructor(opts: WalkOptions = {}) {
    const rows = opts.rows ?? { from: 0, to: MAP_ROWS - 1 };
    const skip = new Set(['vivi', 'calebe', ...(opts.ignore ?? [])]);
    const blocked = new Set<string>();
    for (const o of MAP_OBJECTS) {
      if (o.noCollision) continue;
      for (let x = o.tx; x < o.tx + (o.w ?? 1); x++) for (let y = o.ty; y < o.ty + (o.h ?? 1); y++) blocked.add(`${x},${y}`);
    }
    // funcionários parados ocupam o próprio tile
    for (const [id, s] of Object.entries(SPAWNS)) {
      if (skip.has(id)) continue;
      blocked.add(`${Math.floor(s.tx)},${s.ty}`);
    }
    for (let y = 0; y < MAP_ROWS; y++) {
      this.free[y] = [];
      for (let x = 0; x < MAP_COLS; x++) {
        const ch = MAP_GRID[y]?.[x] ?? 'T';
        const solid = ch === 'T' || ch === '#' || ch === 'D';
        this.free[y][x] = !solid && !blocked.has(`${x},${y}`) && y >= rows.from && y <= rows.to;
      }
    }
  }

  isFree(t: Tile): boolean {
    return !!this.free[t.y]?.[t.x];
  }

  path(from: Tile, to: Tile): Tile[] | null {
    if (!this.isFree(to)) return null;
    const key = (t: Tile) => t.y * MAP_COLS + t.x;
    const prev = new Map<number, number>();
    const start = key(from);
    prev.set(start, -1);
    const q: Tile[] = [from];
    while (q.length) {
      const cur = q.shift()!;
      if (cur.x === to.x && cur.y === to.y) {
        const out: Tile[] = [];
        let k = key(cur);
        while (k !== start && k !== -1) {
          out.unshift({ x: k % MAP_COLS, y: Math.floor(k / MAP_COLS) });
          k = prev.get(k)!;
        }
        return out;
      }
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const n = { x: cur.x + dx, y: cur.y + dy };
        if (!this.isFree(n) || prev.has(key(n))) continue;
        prev.set(key(n), key(cur));
        q.push(n);
      }
    }
    return null;
  }
}

