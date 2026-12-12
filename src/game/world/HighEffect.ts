import Phaser from 'phaser';
import { WORLD_ZOOM } from '../constants';
import type { Player } from '../entities/Player';
import { adaptText } from '../protagonist';
import type { WorldFx } from './WorldFx';

/** Quanto dura a "viagem" (ms de tempo real). */
export const HIGH_MS = 14000;
/** Quanto tempo leva para entrar e para sair do efeito. */
const FADE_MS = 2200;
/** Acima da luz do dia (90000) e abaixo dos textos flutuantes (95000). */
const DEPTH = 94000;

const THOUGHTS = [
  'o corredor tá respirando?',
  'as latas de milho tão me olhando',
  'que cor é o som do caixa?',
  'eu sempre tive mãos?',
  'o Calebe sabe de tudo',
  'o pão de queijo me chamou',
  'quantos azulejos tem nessa loja...',
  'a placa de OFERTA tá dançando',
];

/**
 * Efeito de tela depois de usar a maconha: cores girando, borda escura pulsando,
 * câmera balançando e pensamentos soltos sobre a cabeça.
 *
 * Feito só com camadas comuns (retângulos com mistura de cor e uma vinheta),
 * sem filtros de câmera (postFX): em algumas placas de vídeo os filtros
 * deixavam a tela num estado ruim depois de removidos.
 */
export class HighEffect {
  private active = false;
  private elapsed = 0;
  private thoughtMs = 0;
  private thoughts: string[] = [];
  private tint: Phaser.GameObjects.Rectangle | null = null;
  private glow: Phaser.GameObjects.Rectangle | null = null;
  private vignette: Phaser.GameObjects.Image | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly player: Player,
    private readonly fx: WorldFx,
  ) {}

  get isActive(): boolean {
    return this.active;
  }

  /** Fator de velocidade enquanto dura (anda mais devagar, tranquilão). */
  get speedFactor(): number {
    return this.active ? 0.8 : 1;
  }

  start(): void {
    this.elapsed = 0;
    this.thoughtMs = 1600;
    this.thoughts = Phaser.Utils.Array.Shuffle([...THOUGHTS]);
    if (!this.active) this.createLayers();
    this.active = true;
  }

  private createLayers(): void {
    const s = this.scene;
    const cam = s.cameras.main;
    const cx = cam.width / 2;
    const cy = cam.height / 2;
    // bem maior que a tela, para cobrir mesmo com a câmera girando
    const big = Math.max(cam.width, cam.height) * 2;
    this.tint = s.add
      .rectangle(cx, cy, big, big, 0xffffff, 1)
      .setScrollFactor(0)
      .setDepth(DEPTH)
      .setBlendMode(Phaser.BlendModes.MULTIPLY)
      .setAlpha(0);
    this.glow = s.add
      .rectangle(cx, cy, big, big, 0x000000, 1)
      .setScrollFactor(0)
      .setDepth(DEPTH + 1)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0);
    const key = 'high_vignette';
    if (!s.textures.exists(key)) {
      const size = 256;
      const tex = s.textures.createCanvas(key, size, size);
      if (tex) {
        const ctx = tex.getContext();
        const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.25, size / 2, size / 2, size * 0.72);
        g.addColorStop(0, 'rgba(20,0,30,0)');
        g.addColorStop(0.6, 'rgba(30,0,40,0.35)');
        g.addColorStop(1, 'rgba(10,0,20,0.9)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, size, size);
        tex.refresh();
      }
    }
    this.vignette = s.add.image(cx, cy, key).setScrollFactor(0).setDepth(DEPTH + 2).setAlpha(0);
  }

  update(delta: number): void {
    if (!this.active) return;
    this.elapsed += delta;
    const t = this.elapsed / 1000;
    // intensidade: sobe, fica, desce
    const k = Math.min(1, this.elapsed / FADE_MS, (HIGH_MS - this.elapsed) / FADE_MS);
    if (this.elapsed >= HIGH_MS || k <= 0) {
      this.stop();
      return;
    }
    const cam = this.scene.cameras.main;
    cam.setRotation(Math.sin(t * 1.3) * 0.035 * k);
    cam.setZoom(WORLD_ZOOM * (1 + Math.sin(t * 0.9) * 0.05 * k));

    // cores girando: um tom multiplicado por cima e o tom oposto somado de leve
    const hue = (t * 0.25) % 1;
    const a = Phaser.Display.Color.HSVToRGB(hue, 0.55, 1) as Phaser.Types.Display.ColorObject;
    const b = Phaser.Display.Color.HSVToRGB((hue + 0.5) % 1, 0.9, 0.55) as Phaser.Types.Display.ColorObject;
    this.tint?.setFillStyle(Phaser.Display.Color.GetColor(a.r, a.g, a.b), 1).setAlpha(0.9 * k);
    this.glow?.setFillStyle(Phaser.Display.Color.GetColor(b.r, b.g, b.b), 1).setAlpha((0.18 + Math.sin(t * 2.2) * 0.06) * k);
    if (this.vignette) {
      // a vinheta acompanha o zoom para cobrir sempre a tela inteira
      const w = (cam.width / cam.zoom) * (1.15 + Math.sin(t * 1.7) * 0.08);
      const h = (cam.height / cam.zoom) * (1.15 + Math.sin(t * 1.7) * 0.08);
      this.vignette.setDisplaySize(w, h).setAlpha(0.85 * k);
    }

    this.thoughtMs -= delta;
    if (this.thoughtMs <= 0 && this.elapsed < HIGH_MS - FADE_MS) {
      this.thoughtMs = Phaser.Math.Between(2200, 3200);
      const text = this.thoughts.shift() ?? Phaser.Utils.Array.GetRandom(THOUGHTS);
      const c = Phaser.Display.Color.HSVToRGB(Math.random(), 0.45, 1) as Phaser.Types.Display.ColorObject;
      this.fx.floatText(this.player.x, this.player.y - 50, adaptText(text), Phaser.Display.Color.RGBToString(c.r, c.g, c.b));
    }
  }

  stop(): void {
    if (!this.active) return;
    this.active = false;
    const cam = this.scene.cameras.main;
    cam.setRotation(0);
    cam.setZoom(WORLD_ZOOM);
    this.tint?.destroy();
    this.glow?.destroy();
    this.vignette?.destroy();
    this.tint = this.glow = this.vignette = null;
  }
}
