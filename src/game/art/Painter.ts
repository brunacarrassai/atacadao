import Phaser from 'phaser';

/** Fonte de pixel 3x5 para letreiros desenhados dentro das texturas. */
const GLYPHS: Record<string, string[]> = {
  A: ['010', '101', '111', '101', '101'],
  B: ['110', '101', '110', '101', '110'],
  C: ['011', '100', '100', '100', '011'],
  D: ['110', '101', '101', '101', '110'],
  E: ['111', '100', '110', '100', '111'],
  F: ['111', '100', '110', '100', '100'],
  G: ['011', '100', '101', '101', '011'],
  H: ['101', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'],
  J: ['001', '001', '001', '101', '010'],
  K: ['101', '101', '110', '101', '101'],
  L: ['100', '100', '100', '100', '111'],
  M: ['101', '111', '111', '101', '101'],
  N: ['110', '101', '101', '101', '101'],
  O: ['010', '101', '101', '101', '010'],
  P: ['110', '101', '110', '100', '100'],
  Q: ['010', '101', '101', '110', '011'],
  R: ['110', '101', '110', '101', '101'],
  S: ['011', '100', '010', '001', '110'],
  T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '111'],
  V: ['101', '101', '101', '101', '010'],
  W: ['101', '101', '111', '111', '101'],
  X: ['101', '101', '010', '101', '101'],
  Y: ['101', '101', '010', '010', '010'],
  Z: ['111', '001', '010', '100', '111'],
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['110', '001', '010', '100', '111'],
  '3': ['110', '001', '010', '001', '110'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '110', '001', '110'],
  '6': ['011', '100', '111', '101', '111'],
  '7': ['111', '001', '010', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '110'],
  '!': ['010', '010', '010', '000', '010'],
  '$': ['011', '110', '010', '011', '110'],
  '%': ['101', '001', '010', '100', '101'],
  '-': ['000', '000', '111', '000', '000'],
  '.': ['000', '000', '000', '000', '010'],
  ' ': ['000', '000', '000', '000', '000'],
};

/** Helpers para desenhar pixel art direto num canvas. */
export class Painter {
  constructor(public readonly ctx: CanvasRenderingContext2D) {
    ctx.imageSmoothingEnabled = false;
  }

  rect(x: number, y: number, w: number, h: number, color: string): void {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, w, h);
  }

  px(x: number, y: number, color: string): void {
    this.rect(x, y, 1, 1, color);
  }

  /** Retângulo com contorno de 1px. */
  box(x: number, y: number, w: number, h: number, fill: string, outline: string): void {
    this.rect(x, y, w, h, outline);
    this.rect(x + 1, y + 1, w - 2, h - 2, fill);
  }

  hline(x: number, y: number, w: number, color: string): void {
    this.rect(x, y, w, 1, color);
  }

  vline(x: number, y: number, h: number, color: string): void {
    this.rect(x, y, 1, h, color);
  }

  /** Elipse preenchida pixelada. */
  ellipse(cx: number, cy: number, rx: number, ry: number, color: string): void {
    for (let y = -ry; y <= ry; y++) {
      const span = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
      this.rect(cx - span, cy + y, span * 2, 1, color);
    }
  }

  textWidth(text: string, scale = 1): number {
    return text.length * 4 * scale - scale;
  }

  /** Texto com a fonte 3x5 (aceita Ã desenhando o til). */
  text(text: string, x: number, y: number, color: string, scale = 1): void {
    let cx = x;
    for (const raw of text.toUpperCase()) {
      const tilde = raw === 'Ã' || raw === 'Õ';
      const cedilla = raw === 'Ç';
      const ch = raw.normalize('NFD').replace(/[̀-ͯ]/g, '');
      const glyph = GLYPHS[ch] ?? GLYPHS[' '];
      glyph.forEach((rowBits, gy) => {
        for (let gx = 0; gx < 3; gx++) {
          if (rowBits[gx] === '1') this.rect(cx + gx * scale, y + gy * scale, scale, scale, color);
        }
      });
      if (cedilla) {
        this.rect(cx + scale, y + 5 * scale, scale, scale, color);
        this.rect(cx + 2 * scale, y + 6 * scale, scale, scale, color);
      }
      if (tilde) {
        this.rect(cx, y - 2 * scale, scale, scale, color);
        this.rect(cx + scale, y - 3 * scale, scale, scale, color);
        this.rect(cx + 2 * scale, y - 2 * scale, scale, scale, color);
      }
      cx += 4 * scale;
    }
  }
}

/** Gerador pseudoaleatório determinístico (as texturas saem sempre iguais). */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Cria uma textura de canvas (se ainda não existir) e entrega um Painter. */
export function makeTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (p: Painter) => void,
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, width, height);
  if (!tex) return;
  const painter = new Painter(tex.getContext());
  draw(painter);
  tex.refresh();
}
