import Phaser from 'phaser';
import { hexToNumber, PAL } from '../art/palette';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { EventBus, GameEvents, type InteractionFocusPayload } from '../events';
import { zapLog, zapRead } from '../data/zap';
import type { GameContext } from '../GameContext';
import { LOW_ENERGY, MAX_ENERGY } from '../systems/StatsSystem';
import type { Listen } from './types';
import { drawPanel, uiText } from './uiKit';

const M = 12;

/** Relógio, dinheiro, barra de energia e aviso de interação. */
/**
 * Onde fica a barra de energia. No computador, no canto de baixo à direita;
 * no celular os botões E/F ficam nesse canto, então ela sobe para debaixo do dinheiro.
 */
function energyRect(): { x: number; y: number; w: number; h: number } {
  const touch = document.body.classList.contains('touch');
  const w = 34;
  const h = touch ? 118 : 150;
  return { x: GAME_WIDTH - M - w, y: touch ? M + 88 + 40 + 30 : GAME_HEIGHT - M - h, w, h };
}

export class HUD {
  private clockText: Phaser.GameObjects.Text;
  private dayText: Phaser.GameObjects.Text;
  private moneyText: Phaser.GameObjects.Text;
  private shiftBar: Phaser.GameObjects.Graphics;
  private energyFill: Phaser.GameObjects.Graphics;
  private energyFrame: Phaser.GameObjects.Container;
  private prompt: Phaser.GameObjects.Container;
  private promptBg: Phaser.GameObjects.Graphics;
  private promptText: Phaser.GameObjects.Text;
  private promptKey: Phaser.GameObjects.Image;
  private lowEnergyTween: Phaser.Tweens.Tween | null = null;
  readonly root: Phaser.GameObjects.Container;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly ctx: GameContext,
    listen: Listen,
  ) {
    this.root = scene.add.container(0, 0);

    // ---- relógio
    const cw = 196;
    const cx = GAME_WIDTH - M - cw;
    const g = scene.add.graphics();
    drawPanel(g, cx, M, cw, 84);
    this.dayText = uiText(scene, cx + 14, M + 10, '', { size: 16, color: PAL.ui.inkSoft });
    this.clockText = uiText(scene, cx + cw - 14, M + 4, '', { size: 32, bold: true }).setOrigin(1, 0);
    this.shiftBar = scene.add.graphics();
    const label = uiText(scene, cx + 14, M + 50, 'Expediente', { size: 12, color: PAL.ui.inkSoft });

    // ---- dinheiro
    const mg = scene.add.graphics();
    drawPanel(mg, cx + 56, M + 88, cw - 56, 40, { thin: true });
    const coin = scene.add.image(cx + 74, M + 108, 'icon_coin').setScale(2);
    this.moneyText = uiText(scene, cx + cw - 14, M + 97, '', { size: 18, bold: true }).setOrigin(1, 0);

    // ---- energia (vertical, canto inferior direito)
    const { x: ex, y: ey, w: ew, h: eh } = energyRect();
    const eg = scene.add.graphics();
    drawPanel(eg, ex, ey, ew, eh, { thin: true, fill: hexToNumber('#3b2416') });
    const bolt = scene.add.image(ex + ew / 2, ey - 2, 'icon_bolt').setScale(2).setOrigin(0.5, 1);
    this.energyFill = scene.add.graphics();
    this.energyFrame = scene.add.container(0, 0, [eg, this.energyFill, bolt]);

    // ---- aviso de interação
    this.promptBg = scene.add.graphics();
    this.promptKey = scene.add.image(0, 0, 'ui_key_e').setScale(2).setOrigin(0, 0.5);
    this.promptText = uiText(scene, 0, 0, '', { size: 18, bold: true }).setOrigin(0, 0.5);
    this.prompt = scene.add.container(0, 0, [this.promptBg, this.promptKey, this.promptText]).setVisible(false);

    // ---- celular (grupo do zap), à esquerda do dinheiro
    const pg = scene.add.graphics();
    drawPanel(pg, cx, M + 88, 50, 40, { thin: true });
    const phone = scene.add.image(cx + 25, M + 108, 'icon_phone').setScale(2);
    this.badge = scene.add.container(cx + 44, M + 90).setVisible(false);
    const bg = scene.add.graphics();
    bg.fillStyle(hexToNumber('#1f9a55'), 1).fillCircle(0, 0, 10);
    bg.lineStyle(2, hexToNumber(PAL.ui.frameDark), 1).strokeCircle(0, 0, 10);
    this.badgeText = uiText(scene, 0, -1, '', { size: 12, bold: true, color: '#ffffff' }).setOrigin(0.5);
    this.badge.add([bg, this.badgeText]);
    const hit = scene.add.zone(cx, M + 88, 50, 40).setOrigin(0).setInteractive({ useHandCursor: true });
    hit.on('pointerdown', () => EventBus.emit(GameEvents.TogglePhone));

    this.root.add([g, this.dayText, this.clockText, this.shiftBar, label, mg, coin, this.moneyText, pg, phone, hit, this.badge, this.energyFrame, this.prompt]);
    listen(GameEvents.ZapUpdated, () => this.refreshZap());
    this.refreshZap();

    listen(GameEvents.TimeChanged, () => this.refreshClock());
    listen(GameEvents.StatsChanged, () => this.refreshStats());
    listen(GameEvents.InteractionFocus, (p: InteractionFocusPayload) => this.setPrompt(p.label));
    this.refreshClock();
    this.refreshStats();
  }

  private badge: Phaser.GameObjects.Container;
  private badgeText: Phaser.GameObjects.Text;

  /** Bolinha verde com quantas mensagens não lidas. */
  private refreshZap(): void {
    const { day, minutes } = this.ctx.time;
    const f = this.ctx.world.flags;
    const unread = this.ctx.phoneOpen ? 0 : Math.max(0, zapLog(f, day, minutes).length - zapRead(f, day));
    this.badge.setVisible(unread > 0);
    this.badgeText.setText(unread > 9 ? '9+' : String(unread));
  }

  private refreshClock(): void {
    const t = this.ctx.time;
    this.clockText.setText(t.clock);
    this.dayText.setText(`${t.weekday} · Dia ${t.day}`);
    const cw = 196;
    const x = GAME_WIDTH - M - cw + 14;
    const w = cw - 28;
    const y = M + 66;
    this.shiftBar.clear();
    this.shiftBar.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(x, y, w, 8);
    this.shiftBar.fillStyle(hexToNumber('#f0c43a'), 1).fillRect(x + 1, y + 1, Math.round((w - 2) * t.shiftProgress), 6);
  }

  private refreshStats(): void {
    const s = this.ctx.stats;
    this.moneyText.setText(s.moneyLabel);

    const { x: ex, y: ey, w: ew, h: eh } = energyRect();
    const inner = { x: ex + 7, y: ey + 7, w: ew - 14, h: eh - 14 };
    const ratio = s.energy / MAX_ENERGY;
    const fillH = Math.round(inner.h * ratio);
    const color = ratio > 0.5 ? PAL.ui.green : ratio > LOW_ENERGY / MAX_ENERGY ? PAL.ui.yellow : PAL.ui.red;
    this.energyFill.clear();
    this.energyFill.fillStyle(hexToNumber(color), 1).fillRect(inner.x, inner.y + inner.h - fillH, inner.w, fillH);
    this.energyFill.fillStyle(0xffffff, 0.25).fillRect(inner.x, inner.y + inner.h - fillH, 3, fillH);

    if (s.isTired && !this.lowEnergyTween) {
      this.lowEnergyTween = this.scene.tweens.add({ targets: this.energyFrame, alpha: 0.45, yoyo: true, repeat: -1, duration: 400 });
    } else if (!s.isTired && this.lowEnergyTween) {
      this.lowEnergyTween.stop();
      this.lowEnergyTween = null;
      this.energyFrame.setAlpha(1);
    }
  }

  setPrompt(label: string | null): void {
    if (!label) {
      this.prompt.setVisible(false);
      return;
    }
    this.promptText.setText(label);
    const w = 26 + 12 + this.promptText.width + 26;
    const h = 44;
    const x = Math.round((GAME_WIDTH - w) / 2);
    const y = GAME_HEIGHT - M - 74 - h - 6;
    this.promptBg.clear();
    drawPanel(this.promptBg, x, y, w, h, { thin: true });
    this.promptKey.setPosition(x + 14, y + h / 2);
    this.promptText.setPosition(x + 14 + 26 + 12, y + h / 2 - 1);
    this.prompt.setVisible(true);
  }

  /** Durante o diálogo a barra de energia some (a caixa ocupa o canto inferior). */
  setDialogMode(open: boolean): void {
    this.energyFrame.setVisible(!open);
  }

  setVisible(v: boolean): void {
    this.root.setVisible(v);
  }
}
