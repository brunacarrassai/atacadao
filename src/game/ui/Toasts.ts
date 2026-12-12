import Phaser from 'phaser';
import { GAME_WIDTH } from '../constants';
import { GameEvents, type ToastPayload } from '../events';
import type { Listen } from './types';
import { drawPanel, uiText } from './uiKit';
import { adaptText } from '../protagonist';

/** Avisos rápidos no topo da tela ("Pegou: caixa de arroz"). */
export class Toasts {
  private active: Phaser.GameObjects.Container[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    listen: Listen,
  ) {
    listen(GameEvents.Toast, (p: ToastPayload) => this.show(p));
  }

  show({ text: raw, icon }: ToastPayload): void {
    const text = adaptText(raw);
    const s = this.scene;
    const label = uiText(s, 0, 0, text, { size: 17, bold: true }).setOrigin(0, 0.5);
    const iconW = icon ? 40 : 0;
    const w = label.width + iconW + 36;
    const h = 42;
    const g = s.add.graphics();
    drawPanel(g, -w / 2, -h / 2, w, h, { thin: true });
    label.setPosition(-w / 2 + 18 + iconW, -1);
    const parts: Phaser.GameObjects.GameObject[] = [g, label];
    if (icon) parts.push(s.add.image(-w / 2 + 18 + 14, 0, icon).setScale(2));

    const c = s.add.container(GAME_WIDTH / 2, -30, parts).setDepth(30);
    this.active.push(c);
    this.layout();
    s.tweens.add({
      targets: c,
      alpha: 0,
      delay: 2600,
      duration: 400,
      onComplete: () => {
        this.active = this.active.filter((x) => x !== c);
        c.destroy();
        this.layout();
      },
    });
  }

  private layout(): void {
    this.active.forEach((c, i) => {
      this.scene.tweens.add({ targets: c, y: 40 + i * 48, duration: 220, ease: 'Back.easeOut' });
    });
  }
}
