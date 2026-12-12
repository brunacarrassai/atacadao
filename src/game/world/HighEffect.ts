import Phaser from 'phaser';
import { WORLD_ZOOM } from '../constants';
import type { Player } from '../entities/Player';
import { adaptText } from '../protagonist';
import type { WorldFx } from './WorldFx';

/** Quanto dura a "viagem" (ms de tempo real). */
export const HIGH_MS = 14000;
/** Quanto tempo leva para entrar e para sair do efeito. */
const FADE_MS = 2200;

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
 * Efeito de tela depois de usar a maconha: cores girando, imagem ondulando,
 * câmera balançando e pensamentos soltos sobre a cabeça. Só mexe na câmera
 * do mundo (a interface continua normal). Sem WebGL, fica só o balanço.
 */
export class HighEffect {
  private active = false;
  private elapsed = 0;
  private thoughtMs = 0;
  private thoughts: string[] = [];
  private color: Phaser.FX.ColorMatrix | null = null;
  private barrel: Phaser.FX.Barrel | null = null;
  private vignette: Phaser.FX.Vignette | null = null;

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
    const cam = this.scene.cameras.main;
    this.elapsed = 0;
    this.thoughtMs = 1600;
    this.thoughts = Phaser.Utils.Array.Shuffle([...THOUGHTS]);
    if (!this.active && cam.postFX) {
      this.color = cam.postFX.addColorMatrix();
      this.barrel = cam.postFX.addBarrel(1);
      this.vignette = cam.postFX.addVignette(0.5, 0.5, 0.9, 0);
    }
    this.active = true;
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

    if (this.color) {
      this.color.reset();
      this.color.hue((t * 90) % 360, false);
      this.color.saturate(0.8 * k, true);
      this.color.alpha = k;
    }
    if (this.barrel) this.barrel.amount = 1 + Math.sin(t * 2.2) * 0.12 * k;
    if (this.vignette) {
      this.vignette.strength = 0.35 * k;
      this.vignette.radius = 0.75 - Math.sin(t * 1.7) * 0.08;
    }

    this.thoughtMs -= delta;
    if (this.thoughtMs <= 0 && this.elapsed < HIGH_MS - FADE_MS) {
      this.thoughtMs = Phaser.Math.Between(2200, 3200);
      const text = this.thoughts.shift() ?? Phaser.Utils.Array.GetRandom(THOUGHTS);
      const hue = Phaser.Display.Color.HSVToRGB(Math.random(), 0.45, 1) as Phaser.Types.Display.ColorObject;
      const color = Phaser.Display.Color.RGBToString(hue.r, hue.g, hue.b);
      this.fx.floatText(this.player.x, this.player.y - 50, adaptText(text), color);
    }
  }

  stop(): void {
    if (!this.active) return;
    this.active = false;
    const cam = this.scene.cameras.main;
    cam.setRotation(0);
    cam.setZoom(WORLD_ZOOM);
    // a câmera do mundo não usa outros efeitos: limpa tudo
    if (this.color || this.barrel || this.vignette) cam.postFX?.clear();
    this.color = this.barrel = this.vignette = null;
  }
}
