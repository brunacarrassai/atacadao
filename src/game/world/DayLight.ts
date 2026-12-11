import Phaser from 'phaser';
import { TILE } from '../constants';

/**
 * Luz da loja ao longo do expediente: manhã levemente quente e clara, meio do
 * dia neutro e fim da tarde cada vez mais alaranjado, com o sol entrando pela
 * porta da frente. Só o mundo muda; a interface fica com as cores normais.
 */

interface Key {
  /** Minuto do dia. */
  at: number;
  /** Cor multiplicada sobre a loja (branco = sem efeito). */
  tint: [number, number, number];
  /** Brilho do sol na porta (0..1). */
  sun: number;
}

const KEYS: Key[] = [
  { at: 8 * 60, tint: [255, 246, 232], sun: 0.25 },
  { at: 9 * 60 + 30, tint: [255, 255, 255], sun: 0 },
  { at: 14 * 60, tint: [255, 255, 255], sun: 0 },
  { at: 15 * 60 + 30, tint: [255, 236, 206], sun: 0.35 },
  { at: 16 * 60 + 15, tint: [255, 214, 168], sun: 0.65 },
  { at: 17 * 60, tint: [240, 178, 128], sun: 0.9 },
  { at: 18 * 60, tint: [190, 150, 140], sun: 0.4 },
];

/** Porta de entrada (tile). */
const DOOR = { x: 18, y: 25 };

export class DayLight {
  private shade: Phaser.GameObjects.Rectangle;
  private sun: Phaser.GameObjects.Image;
  private lastMinute = -1;

  constructor(scene: Phaser.Scene, widthPx: number, heightPx: number) {
    this.shade = scene.add
      .rectangle(0, 0, widthPx, heightPx, 0xffffff, 1)
      .setOrigin(0)
      .setDepth(90000)
      .setBlendMode(Phaser.BlendModes.MULTIPLY);

    // feixe de sol entrando pela porta (degradê radial, somado à cena)
    const key = 'daylight_sun';
    if (!scene.textures.exists(key)) {
      const size = 256;
      const tex = scene.textures.createCanvas(key, size, size);
      if (tex) {
        const ctx = tex.getContext();
        const g = ctx.createRadialGradient(size / 2, size, 0, size / 2, size, size);
        g.addColorStop(0, 'rgba(255,190,110,0.85)');
        g.addColorStop(0.45, 'rgba(255,160,80,0.35)');
        g.addColorStop(1, 'rgba(255,140,60,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, size, size);
        tex.refresh();
      }
    }
    this.sun = scene.add
      .image(DOOR.x * TILE, DOOR.y * TILE + 8, key)
      .setOrigin(0.5, 1)
      .setDisplaySize(TILE * 16, TILE * 9)
      .setDepth(90001)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0);
  }

  /** Atualiza a luz para o minuto atual (barato: só muda quando o minuto muda). */
  update(minutes: number): void {
    if (minutes === this.lastMinute) return;
    this.lastMinute = minutes;
    const { tint, sun } = sample(minutes);
    this.shade.setFillStyle(Phaser.Display.Color.GetColor(tint[0], tint[1], tint[2]), 1);
    this.sun.setAlpha(sun);
  }
}

function sample(m: number): { tint: [number, number, number]; sun: number } {
  if (m <= KEYS[0].at) return KEYS[0];
  for (let i = 1; i < KEYS.length; i++) {
    const a = KEYS[i - 1];
    const b = KEYS[i];
    if (m <= b.at) {
      const t = (m - a.at) / (b.at - a.at);
      const lerp = (x: number, y: number) => Math.round(x + (y - x) * t);
      return {
        tint: [lerp(a.tint[0], b.tint[0]), lerp(a.tint[1], b.tint[1]), lerp(a.tint[2], b.tint[2])],
        sun: a.sun + (b.sun - a.sun) * t,
      };
    }
  }
  return KEYS[KEYS.length - 1];
}
