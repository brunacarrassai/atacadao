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
/** Aparelho de toque (celular): sem dica flutuante, que não some sem mouse. */
/** Itens que dá pra usar com F (verbo mostrado na dica). */
const USABLE: Partial<Record<string, string>> = { cafe_viagem: 'tomar', maconha: 'usar' };

const TOUCH = () => typeof document !== 'undefined' && document.body.classList.contains('touch');
const GAP = 4;
const PAD = 12;

/** Barra de inventário (hotbar) com dica ao passar o mouse. */
export class InventoryBar {
  readonly root: Phaser.GameObjects.Container;
  private icons: Phaser.GameObjects.Image[] = [];
  private cursor!: Phaser.GameObjects.Graphics;
  private nameLabel!: Phaser.GameObjects.Container;
  private nameBg!: Phaser.GameObjects.Graphics;
  private nameText!: Phaser.GameObjects.Text;
  private nameTimer: Phaser.Time.TimerEvent | null = null;
  private tooltip: Phaser.GameObjects.Container;
  private tipBg: Phaser.GameObjects.Graphics;
  private tipTitle: Phaser.GameObjects.Text;
  private tipBody: Phaser.GameObjects.Text;
  private readonly x: number;
  private readonly y: number;
  private numbers: Phaser.GameObjects.Text[] = [];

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
      const num = uiText(scene, sx + 4, sy + 2, String(i + 1), { size: 11, color: PAL.ui.inkSoft });
      this.numbers.push(num);
      // área de toque maior que o desenho (cobre o vão entre os espaços e
      // vai até a borda de baixo da tela), para acertar fácil com o dedo
      const hit = scene.add
        .zone(sx - GAP / 2, this.y - 6, SLOT + GAP, GAME_HEIGHT - this.y + 6)
        .setOrigin(0)
        .setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => {
        this.ctx.inventory.select(i);
        if (TOUCH()) this.tooltip.setVisible(false);
      });
      hit.on('pointerover', () => !TOUCH() && this.showTip(i, sx + SLOT / 2, sy));
      hit.on('pointerout', () => this.tooltip.setVisible(false));
      this.icons.push(icon);
    }

    this.tipBg = scene.add.graphics();
    this.tipTitle = uiText(scene, 0, 0, '', { size: 16, bold: true });
    this.tipBody = uiText(scene, 0, 0, '', { size: 14, wrap: 260, color: PAL.ui.inkSoft });
    this.tooltip = scene.add.container(0, 0, [this.tipBg, this.tipTitle, this.tipBody]).setVisible(false).setDepth(10);

    // moldura de seleção (amarela, por cima do espaço escolhido)
    this.cursor = scene.add.graphics();
    this.nameBg = scene.add.graphics();
    this.nameText = uiText(scene, 0, 0, '', { size: 15, bold: true }).setOrigin(0.5, 0.5);
    this.nameLabel = scene.add.container(0, 0, [this.nameBg, this.nameText]).setVisible(false);

    this.root = scene.add.container(0, 0, [g, ...this.numbers, ...this.icons, this.cursor, this.nameLabel]);
    listen(GameEvents.InventoryChanged, () => {
      this.render();
      const sel = this.ctx.inventory.selectedItem;
      if (!sel) this.nameLabel.setVisible(false);
      // item usável selecionado: a dica "F para usar" fica na tela
      else if (USABLE[sel]) this.showName();
    });
    listen(GameEvents.InventorySelected, () => {
      this.drawCursor();
      this.showName();
    });
    this.render();
    this.drawCursor();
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

  private slotX(i: number): number {
    return this.x + PAD + i * (SLOT + GAP);
  }

  private drawCursor(): void {
    const sx = this.slotX(this.ctx.inventory.selected);
    const sy = this.y + PAD;
    const c = this.cursor;
    c.clear();
    c.fillStyle(hexToNumber(PAL.ui.frameDark), 1);
    c.fillRect(sx - 4, sy - 4, SLOT + 8, 3).fillRect(sx - 4, sy + SLOT + 1, SLOT + 8, 3);
    c.fillRect(sx - 4, sy - 4, 3, SLOT + 8).fillRect(sx + SLOT + 1, sy - 4, 3, SLOT + 8);
    c.fillStyle(hexToNumber('#f0c43a'), 1);
    c.fillRect(sx - 3, sy - 3, SLOT + 6, 2).fillRect(sx - 3, sy + SLOT + 1, SLOT + 6, 2);
    c.fillRect(sx - 3, sy - 3, 2, SLOT + 6).fillRect(sx + SLOT + 1, sy - 3, 2, SLOT + 6);
  }

  /** Mostra o nome do item selecionado por um instante, acima da barra. */
  private showName(): void {
    const id = this.ctx.inventory.selectedItem;
    this.nameTimer?.remove();
    if (!id || !this.root.visible) {
      this.nameLabel.setVisible(false);
      return;
    }
    const item = ITEMS[id];
    const verb = USABLE[id];
    const hint = verb ? `  ·  aperte F para ${verb}` : item.kind === 'gift' ? '  ·  fale com alguém para dar' : '';
    this.nameText.setText(item.name + hint);
    const w = this.nameText.width + 24;
    const h = 28;
    // ao lado esquerdo da barra, para não cobrir o aviso de interação acima dela
    const cx = Math.max(w / 2 + 8, this.x - 10 - w / 2);
    const cy = this.y + (SLOT + PAD * 2) / 2;
    this.nameBg.clear();
    drawPanel(this.nameBg, cx - w / 2, cy - h / 2, w, h, { thin: true });
    this.nameText.setPosition(cx, cy - 1);
    this.nameLabel.setVisible(true);
    // itens usáveis mantêm a dica enquanto estiverem selecionados
    if (!verb) this.nameTimer = this.scene.time.delayedCall(1800, () => this.nameLabel.setVisible(false));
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
