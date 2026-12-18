import Phaser from 'phaser';
import { DIRECTION_ROW, type Direction } from '../data/characters';
import { WALK_CYCLE_SECONDS } from '../constants';

/**
 * Acessórios da Vivi, desenhados em pixel por cima da folha de caminhada
 * (a normal ou a do Gre-Nal). Para cada quadro achamos o topo e a largura da
 * cabeça e desenhamos o acessório ali, virado para o lado certo.
 * Quando chegarem sprites desenhados à mão, é só trocar a textura gerada.
 */
export interface Accessory {
  id: string;
  name: string;
}

export const ACCESSORIES: Accessory[] = [
  { id: 'nenhum', name: 'Sem acessório' },
  { id: 'bone_vermelho', name: 'Boné vermelho' },
  { id: 'bone_azul', name: 'Boné azul' },
  { id: 'gorro', name: 'Gorro de lã' },
  { id: 'laco', name: 'Laço rosa' },
  { id: 'bandana', name: 'Bandana' },
  { id: 'flores', name: 'Tiara de flores' },
];

/**
 * Folhas desenhadas à mão (public/assets/sprites/<chave>_walk.png, geradas por
 * scripts/import_grenal.py). Carregadas no Boot; têm prioridade sobre as geradas.
 */
export const HAND_DRAWN_SKINS = ['vivi_acc_flores'];

const FW = 24;
const FH = 48;
const OUT = '#1a1010';

type Px = (x: number, y: number, w: number, h: number, c: string) => void;

interface Head {
  top: number;
  left: number;
  right: number;
}

/** Topo da cabeça e largura do cabelo (linhas de cima do quadro). */
function headOf(data: Uint8ClampedArray, imgW: number, fx: number, fy: number): Head | null {
  let top = -1;
  for (let y = 0; y < FH && top < 0; y++) {
    for (let x = 0; x < FW; x++) if (data[((fy + y) * imgW + fx + x) * 4 + 3] > 128) { top = y; break; }
  }
  if (top < 0) return null;
  let left = FW;
  let right = -1;
  for (let y = top; y < top + 6; y++) {
    for (let x = 0; x < FW; x++) {
      if (data[((fy + y) * imgW + fx + x) * 4 + 3] > 128) {
        left = Math.min(left, x);
        right = Math.max(right, x);
      }
    }
  }
  return { top, left, right };
}

/** Consulta de pixels do quadro original (para o acessório seguir o formato da cabeça). */
interface Frame {
  solid: (x: number, y: number) => boolean;
  dark: (x: number, y: number) => boolean;
}

/** Pinta por cima do cabelo (só onde já tem pixel), mantendo o contorno preto. */
function paintRows(f: Frame, px: Px, y0: number, y1: number, color: string, xs?: [number, number]): void {
  for (let y = y0; y <= y1; y++) {
    for (let x = xs ? xs[0] : 0; x <= (xs ? xs[1] : FW - 1); x++) {
      if (!f.solid(x, y)) continue;
      const edge = !f.solid(x - 1, y) || !f.solid(x + 1, y) || !f.solid(x, y - 1);
      px(x, y, 1, 1, edge || f.dark(x, y) ? OUT : color);
    }
  }
}

/** Primeira e última coluna com pixel numa linha. */
function span(f: Frame, y: number): [number, number] | null {
  let l = -1;
  let r = -1;
  for (let x = 0; x < FW; x++) {
    if (f.solid(x, y)) {
      if (l < 0) l = x;
      r = x;
    }
  }
  return l < 0 ? null : [l, r];
}

function draw(id: string, dir: Direction, h: Head, f: Frame, px: Px): void {
  const t = h.top;
  const cx = Math.round((h.left + h.right) / 2);
  const cap = (main: string, dark: string) => {
    // copa do boné: as 4 primeiras linhas da cabeça
    paintRows(f, px, t, t + 3, main);
    const s = span(f, t + 1);
    if (s) px(Math.round((s[0] + s[1]) / 2), t + 1, 1, 1, '#ffffff');
    // aba
    const row = span(f, t + 4);
    if (!row) return;
    if (dir === 'down') {
      px(row[0] + 1, t + 4, row[1] - row[0] - 1, 1, dark);
      px(row[0] + 1, t + 5, row[1] - row[0] - 1, 1, OUT);
    } else if (dir === 'left') {
      px(row[0] - 3, t + 3, 4, 1, dark);
      px(row[0] - 3, t + 4, 4, 1, OUT);
    } else if (dir === 'right') {
      px(row[1], t + 3, 4, 1, dark);
      px(row[1], t + 4, 4, 1, OUT);
    }
  };
  switch (id) {
    case 'bone_vermelho':
      cap('#d8302a', '#8a1a14');
      break;
    case 'bone_azul':
      cap('#2a6ad8', '#163a80');
      break;
    case 'gorro': {
      paintRows(f, px, t, t + 2, '#e0a030');
      paintRows(f, px, t + 3, t + 4, '#f4efe0');
      const s = span(f, t);
      const mx = s ? Math.round((s[0] + s[1]) / 2) : cx;
      px(mx - 1, t - 3, 3, 1, OUT);
      px(mx - 2, t - 2, 5, 2, OUT);
      px(mx - 1, t - 2, 3, 2, '#f4efe0'); // pompom
      break;
    }
    case 'laco': {
      const s = span(f, t + 1) ?? [h.left, h.right];
      const bx = dir === 'left' ? s[1] - 3 : dir === 'right' ? s[0] - 2 : dir === 'up' ? cx - 3 : s[1] - 4;
      px(bx, t - 1, 7, 4, OUT);
      px(bx + 1, t, 2, 2, '#ff7ab8');
      px(bx + 4, t, 2, 2, '#ff7ab8');
      px(bx + 3, t, 1, 2, '#c03a7a');
      break;
    }
    case 'bandana': {
      paintRows(f, px, t + 3, t + 4, '#c8302a');
      const s = span(f, t + 4);
      if (s) for (let x = s[0] + 2; x < s[1] - 1; x += 3) px(x, t + 4, 1, 1, '#ffffff');
      if (s && dir === 'left') px(s[1] + 1, t + 4, 2, 2, '#c8302a');
      if (s && dir === 'right') px(s[0] - 2, t + 4, 2, 2, '#c8302a');
      if (dir === 'up') px(cx - 1, t + 5, 3, 3, '#c8302a');
      break;
    }
    case 'flores': {
      const s = span(f, t + 1);
      if (!s) break;
      for (let x = s[0]; x <= s[1]; x += 2) {
        let y = t;
        while (y < t + 4 && !f.solid(x, y)) y++;
        px(x, y - 1, 2, 2, (x - s[0]) % 4 === 0 ? '#ffd23a' : '#ff7ab8');
      }
      break;
    }
  }
}

/**
 * Cria (uma vez) a textura `${base}_acc_${id}` com o acessório desenhado em
 * todos os quadros, e as animações de caminhada dela. Devolve a chave.
 */
export function accessorySkin(scene: Phaser.Scene, base: string, id: string): string {
  if (id === 'nenhum') return base;
  const key = `${base}_acc_${id}`;
  const tm = scene.textures;
  if (!tm.exists(key)) {
    const src = tm.get(base).getSourceImage() as HTMLImageElement | HTMLCanvasElement;
    const W = src.width;
    const H = src.height;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext('2d')!;
    g.drawImage(src, 0, 0);
    const data = g.getImageData(0, 0, W, H).data;
    const cols = Math.floor(W / FW);
    const rows = Math.floor(H / FH);
    const dirs = Object.keys(DIRECTION_ROW) as Direction[];
    for (let row = 0; row < rows; row++) {
      const dir = dirs.find((d) => DIRECTION_ROW[d] === row) ?? 'down';
      for (let col = 0; col < cols; col++) {
        const fx = col * FW;
        const fy = row * FH;
        const head = headOf(data, W, fx, fy);
        if (!head) continue;
        const at = (x: number, y: number) => ((fy + y) * W + fx + x) * 4;
        const frame: Frame = {
          solid: (x, y) => x >= 0 && x < FW && y >= 0 && y < FH && data[at(x, y) + 3] > 128,
          dark: (x, y) => data[at(x, y)] + data[at(x, y) + 1] + data[at(x, y) + 2] < 110,
        };
        draw(id, dir, head, frame, (x, y, w, h, c) => {
          g.fillStyle = c;
          g.fillRect(fx + x, fy + y, w, h);
        });
      }
    }
    const tex = tm.addCanvas(key, canvas)!;
    let i = 0;
    for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) tex.add(i++, 0, col * FW, row * FH, FW, FH);
    for (const dir of dirs) {
      const start = DIRECTION_ROW[dir] * cols;
      scene.anims.create({
        key: `${key}-walk-${dir}`,
        frames: scene.anims.generateFrameNumbers(key, { start, end: start + cols - 1 }),
        frameRate: cols / WALK_CYCLE_SECONDS,
        repeat: -1,
      });
    }
  }
  return key;
}
