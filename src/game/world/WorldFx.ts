import Phaser from 'phaser';
import { FONT } from '../constants';

/** Pequenos efeitos visuais no mundo (brilhos, textos flutuantes). */
export class WorldFx {
  constructor(private readonly scene: Phaser.Scene) {}

  sparkles(x: number, y: number, count = 8): void {
    for (let i = 0; i < count; i++) {
      const s = this.scene.add.image(x, y, 'sparkle').setDepth(90000);
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const dist = 10 + Math.random() * 10;
      this.scene.tweens.add({
        targets: s,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - 6,
        alpha: 0,
        duration: 550 + Math.random() * 200,
        ease: 'Quad.easeOut',
        onComplete: () => s.destroy(),
      });
    }
  }

  floatText(x: number, y: number, text: string, color = '#fff2b0'): void {
    const t = this.scene.add
      .text(x, y, text, {
        fontFamily: FONT,
        fontSize: '16px',
        color,
        stroke: '#2b1d16',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 1)
      .setScale(0.5)
      .setDepth(95000);
    this.scene.tweens.add({
      targets: t,
      y: y - 18,
      alpha: { from: 1, to: 0 },
      duration: 1300,
      ease: 'Sine.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  /** Coração subindo sobre um personagem (maior quando ganha um coração inteiro). */
  heart(x: number, y: number, big = false): void {
    const h = this.scene.add.image(x, y, 'icon_heart').setOrigin(0.5, 1).setDepth(96000).setScale(big ? 1.6 : 1);
    this.scene.tweens.add({
      targets: h,
      y: y - 16,
      alpha: { from: 1, to: 0 },
      duration: big ? 1400 : 1000,
      ease: 'Sine.easeOut',
      onComplete: () => h.destroy(),
    });
    if (big) this.sparkles(x, y - 6, 8);
  }

  /** "Pulinho" num objeto, para dar retorno de que algo mudou. */
  bump(target: Phaser.GameObjects.Image): void {
    this.scene.tweens.add({
      targets: target,
      scaleY: { from: 0.9, to: 1 },
      scaleX: { from: 1.06, to: 1 },
      duration: 260,
      ease: 'Back.easeOut',
    });
  }
}
