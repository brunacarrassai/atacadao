import Phaser from 'phaser';
import { hexToNumber, PAL } from '../art/palette';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { CHARACTERS, EXPRESSION_FRAME } from '../data/characters';
import type { DialogueLine } from '../data/dialogues';
import { drawPanel, uiText } from './uiKit';

const W = 820;
const H = 172;
const X = Math.round((GAME_WIDTH - W) / 2);
const Y = GAME_HEIGHT - 12 - H;
const PORTRAIT_SCALE = 3;
const CHARS_PER_SECOND = 55;

/**
 * Caixa de diálogo com retrato (expressões da imagem de referência),
 * nome do personagem e efeito de máquina de escrever.
 */
export class DialogBox {
  readonly root: Phaser.GameObjects.Container;
  private bg: Phaser.GameObjects.Graphics;
  private portraitBg: Phaser.GameObjects.Graphics;
  private portrait: Phaser.GameObjects.Image;
  private nameText: Phaser.GameObjects.Text;
  private body: Phaser.GameObjects.Text;
  private nextArrow: Phaser.GameObjects.Graphics;

  private lines: DialogueLine[] = [];
  private index = 0;
  private fullText = '';
  private shown = 0;
  private typing = false;
  private onDone: (() => void) | null = null;

  constructor(private readonly scene: Phaser.Scene) {
    this.bg = scene.add.graphics();
    drawPanel(this.bg, X, Y, W, H);

    this.portraitBg = scene.add.graphics();
    this.portrait = scene.add.image(0, 0, 'vivi_portraits', 0).setScale(PORTRAIT_SCALE).setOrigin(0.5, 0);
    this.nameText = uiText(scene, 0, 0, '', { size: 18, bold: true, color: '#fff2cf', align: 'center' }).setOrigin(0.5, 0.5);
    this.body = uiText(scene, X + 28, Y + 24, '', { size: 21, wrap: W - 230, color: PAL.ui.ink });
    this.body.setLineSpacing(6);
    this.nextArrow = scene.add.graphics();
    this.nextArrow.fillStyle(hexToNumber('#8a2a1e'), 1);
    this.nextArrow.fillRect(0, 0, 12, 3).fillRect(2, 3, 8, 3).fillRect(4, 6, 4, 3);
    scene.tweens.add({ targets: this.nextArrow, y: '+=4', yoyo: true, repeat: -1, duration: 350 });

    this.root = scene.add
      .container(0, 0, [this.bg, this.portraitBg, this.portrait, this.nameText, this.body, this.nextArrow])
      .setVisible(false)
      .setDepth(20);
  }

  get isOpen(): boolean {
    return this.root.visible;
  }

  open(lines: DialogueLine[], onDone: () => void): void {
    this.lines = lines;
    this.index = 0;
    this.onDone = onDone;
    this.root.setVisible(true);
    this.root.setAlpha(0);
    this.scene.tweens.add({ targets: this.root, alpha: 1, duration: 120 });
    this.showLine();
  }

  /** E / Espaço / Enter / clique. */
  advance(): void {
    if (!this.isOpen) return;
    if (this.typing) {
      this.shown = this.fullText.length;
      this.body.setText(this.fullText);
      this.typing = false;
      return;
    }
    this.index++;
    if (this.index >= this.lines.length) {
      this.close();
      return;
    }
    this.showLine();
  }

  update(delta: number): void {
    if (!this.isOpen) return;
    if (this.typing) {
      this.shown = Math.min(this.fullText.length, this.shown + (delta / 1000) * CHARS_PER_SECOND);
      this.body.setText(this.fullText.slice(0, Math.floor(this.shown)));
      if (this.shown >= this.fullText.length) this.typing = false;
    }
    this.nextArrow.setVisible(!this.typing);
  }

  private showLine(): void {
    const line = this.lines[this.index];
    this.fullText = line.text;
    this.shown = 0;
    this.typing = true;
    this.body.setText('');

    const pw = 39 * PORTRAIT_SCALE;
    const ph = 42 * PORTRAIT_SCALE;
    const px = X + W - pw - 30;
    const py = Y + 14;
    this.portraitBg.clear();

    if (line.speaker === 'narrador') {
      this.portrait.setVisible(false);
      this.nameText.setVisible(false);
      this.body.setStyle({ fontStyle: 'italic', color: '#6b4a2e' });
      this.body.setWordWrapWidth(W - 70);
      this.nextArrow.setPosition(X + W - 36, Y + H - 34);
      return;
    }

    const ch = CHARACTERS[line.speaker];
    this.body.setStyle({ fontStyle: 'normal', color: PAL.ui.ink });
    this.body.setWordWrapWidth(W - 230);

    // moldura do retrato + placa do nome
    this.portraitBg.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(px - 4, py - 4, pw + 8, ph + 8);
    this.portraitBg.fillStyle(hexToNumber(PAL.ui.frame), 1).fillRect(px - 2, py - 2, pw + 4, ph + 4);
    this.portraitBg.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(px - 4, py + ph + 4, pw + 8, 26);
    this.portraitBg.fillStyle(hexToNumber(ch.nameColor), 1).fillRect(px - 2, py + ph + 6, pw + 4, 22);
    this.portraitBg.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(px - 26, Y + 14, 3, H - 28);

    this.portrait
      .setTexture(ch.portraits.key, EXPRESSION_FRAME[line.expression ?? 'neutral'])
      .setPosition(px + pw / 2, py)
      .setVisible(true);
    this.nameText.setText(ch.name).setPosition(px + pw / 2, py + ph + 17).setVisible(true);
    this.nextArrow.setPosition(px - 50, Y + H - 34);
  }

  private close(): void {
    this.root.setVisible(false);
    const done = this.onDone;
    this.onDone = null;
    done?.();
  }
}
