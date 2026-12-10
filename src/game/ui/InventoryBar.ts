import Phaser from 'phaser';
import { hexToNumber, PAL } from '../art/palette';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { ITEMS } from '../data/items';
import { GameEvents } from '../events';
import type { GameContext } from '../GameContext';
import { INVENTORY_SLOTS } from '../systems/InventorySystem';
import type { Listen } from './types';
import { drawPanel, uiText } from './uiKit';

const SLOT = 48;
const GAP = 4;
const PAD = 12;

/** Barra de inventário (hotbar) com dica ao passar o mouse. */
export class InventoryBar {
  readonly root: Phaser.GameObjects.Container;
  private icons: Phaser.GameObjects.Image[] = [];
  private tooltip: Phaser.GameObjects.Container;
  private tipBg: Phaser.GameObjects.Graphics;
  private tipTitle: Phaser.GameObjects.Text;
  private tipBody: Phaser.GameObjects.Text;
  private readonly x: number;
  private readonly y: number;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly ctx: GameContext,
    listen: Listen,
  ) {
    const w = INVENTORY_SLOTS * SLOT + (INVENTORY_SLOTS - 1) * GAP + PAD * 2;
    const h = SLOT + PAD * 2;
    this.x = Math.round((GAME_WIDTH - w) / 2);
    this.y = GAME_HEIGHT - 12 - h;

    const g = scene.add.graphics();
    drawPanel(g, this.x, this.y, w, h, { thin: true });
    for (let i = 0; i < INVENTORY_SLOTS; i++) {
      const sx = this.x + PAD + i * (SLOT + GAP);
      const sy = this.y + PAD;
      g.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(sx, sy, SLOT, SLOT);
      g.fillStyle(hexToNumber('#e9cf98'), 1).fillRect(sx + 2, sy + 2, SLOT - 4, SLOT - 4);
      g.fillStyle(hexToNumber('#dcbd80'), 1).fillRect(sx + 2, sy + SLOT - 6, SLOT - 4, 4);
      const icon = scene.add.image(sx + SLOT / 2, sy + SLOT / 2, 'icon_lista').setScale(2).setVisible(false);
      const hit = scene.add.zone(sx, sy, SLOT, SLOT).setOrigin(0).setInteractive();
      hit.on('pointerover', () => this.showTip(i, sx + SLOT / 2, sy));
      hit.on('pointerout', () => this.tooltip.setVisible(false));
      this.icons.push(icon);
    }

    this.tipBg = scene.add.graphics();
    this.tipTitle = uiText(scene, 0, 0, '', { size: 16, bold: true });
    this.tipBody = uiText(scene, 0, 0, '', { size: 14, wrap: 260, color: PAL.ui.inkSoft });
    this.tooltip = scene.add.container(0, 0, [this.tipBg, this.tipTitle, this.tipBody]).setVisible(false).setDepth(10);

    this.root = scene.add.container(0, 0, [g, ...this.icons]);
    listen(GameEvents.InventoryChanged, () => this.render());
    this.render();
  }

  private render(): void {
    this.ctx.inventory.slots.forEach((id, i) => {
      const icon = this.icons[i];
      if (id) {
        icon.setTexture(ITEMS[id].icon).setVisible(true);
        this.scene.tweens.add({ targets: icon, scale: { from: 2.6, to: 2 }, duration: 220, ease: 'Back.easeOut' });
      } else {
        icon.setVisible(false);
      }
    });
  }

  private showTip(slot: number, cx: number, top: number): void {
    const id = this.ctx.inventory.slots[slot];
    if (!id || !this.root.visible) return;
    const item = ITEMS[id];
    this.tipTitle.setText(item.name);
    this.tipBody.setText(item.description);
    const w = Math.max(this.tipTitle.width, this.tipBody.width) + 32;
    const h = this.tipTitle.height + this.tipBody.height + 34;
    const x = Phaser.Math.Clamp(cx - w / 2, 8, GAME_WIDTH - w - 8);
    const y = top - h - 8;
    this.tipBg.clear();
    drawPanel(this.tipBg, x, y, w, h, { thin: true });
    this.tipTitle.setPosition(x + 16, y + 12);
    this.tipBody.setPosition(x + 16, y + 14 + this.tipTitle.height);
    this.tooltip.setVisible(true);
  }

  setVisible(v: boolean): void {
    this.root.setVisible(v);
    if (!v) this.tooltip.setVisible(false);
  }
}
