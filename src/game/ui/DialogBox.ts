import Phaser from 'phaser';
import { hexToNumber, PAL } from '../art/palette';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { CHARACTERS, EXPRESSION_FRAME } from '../data/characters';
import type { DialogueLine } from '../data/dialogues';
import { drawPanel, uiText } from './uiKit';
import { sfx } from '../audio/AudioEngine';

/**
 * Proporções no estilo Stardew Valley: caixa ocupando a parte de baixo da
 * tela, texto grande à esquerda e um painel próprio à direita com o retrato
 * (4x = 156x168 px) e a placa do nome embaixo.
 */
const W = 800;
const H = 240;
const X = Math.round((GAME_WIDTH - W) / 2);
const Y = GAME_HEIGHT - 12 - H;
const PORTRAIT_SCALE = 4;
const PW = 39 * PORTRAIT_SCALE;
const PH = 42 * PORTRAIT_SCALE;
/** Largura do painel do retrato (à direita). */
const SIDE_W = PW + 36;
const TEXT_W = W - SIDE_W;
const TEXT_PAD = 26;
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

    this.portraitBg = scene.add.graphics();
    this.portrait = scene.add.image(0, 0, 'vivi_portraits', 0).setScale(PORTRAIT_SCALE).setOrigin(0.5, 0);
    this.nameText = uiText(scene, 0, 0, '', { size: 20, bold: true, color: PAL.ui.ink, align: 'center' }).setOrigin(0.5, 0.5);
    this.body = uiText(scene, X + TEXT_PAD, Y + TEXT_PAD, '', { size: 22, wrap: TEXT_W - TEXT_PAD * 2, color: PAL.ui.ink });
    this.body.setLineSpacing(8);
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
    sfx('blip');
    this.shown = 0;
    this.typing = true;
    this.body.setText('');

    this.bg.clear();
    this.portraitBg.clear();

    if (line.speaker === 'narrador') {
      // narrador: só a caixa de texto, na largura toda
      drawPanel(this.bg, X, Y, W, H);
      this.portrait.setVisible(false);
      this.nameText.setVisible(false);
      this.body.setStyle({ fontStyle: 'italic', color: '#6b4a2e' });
      this.body.setWordWrapWidth(W - TEXT_PAD * 2);
      this.nextArrow.setPosition(X + W - 36, Y + H - 32);
      return;
    }

    const ch = CHARACTERS[line.speaker];
    this.body.setStyle({ fontStyle: 'normal', color: PAL.ui.ink });
    this.body.setWordWrapWidth(TEXT_W - TEXT_PAD * 2);

    // dois painéis lado a lado: texto | retrato
    drawPanel(this.bg, X, Y, TEXT_W, H);
    drawPanel(this.bg, X + TEXT_W - 4, Y, SIDE_W + 4, H);

    const sx = X + TEXT_W;
    const px = sx + Math.round((SIDE_W - PW) / 2);
    const py = Y + 16;
    const g = this.portraitBg;
    // moldura do retrato
    g.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(px - 6, py - 6, PW + 12, PH + 12);
    g.fillStyle(hexToNumber(PAL.ui.frame), 1).fillRect(px - 4, py - 4, PW + 8, PH + 8);
    g.fillStyle(hexToNumber(PAL.ui.frameLight), 1).fillRect(px - 4, py - 4, PW + 8, 2);
    g.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(px - 1, py - 1, PW + 2, PH + 2);
    // placa do nome (papel com moldura, no mesmo estilo da caixa)
    const ny = py + PH + 8;
    const nh = H - (ny - Y) - 12;
    drawPanel(g, sx + 10, ny, SIDE_W - 20, nh, { thin: true });

    this.portrait
      .setTexture(ch.portraits.key, EXPRESSION_FRAME[line.expression ?? 'neutral'])
      .setPosition(px + PW / 2, py)
      .setVisible(true);
    this.nameText
      .setText(ch.name)
      .setColor(ch.nameColor)
      .setScale(1)
      .setPosition(sx + SIDE_W / 2, ny + nh / 2 - 1)
      .setVisible(true);
    // nomes compridos (ex.: "Matheus Fantasias") encolhem para caber na plaquinha
    const maxW = SIDE_W - 28;
    if (this.nameText.width > maxW) this.nameText.setScale(maxW / this.nameText.width);
    this.nextArrow.setPosition(X + TEXT_W - 36, Y + H - 32);
  }

  private close(): void {
    this.root.setVisible(false);
    const done = this.onDone;
    this.onDone = null;
    done?.();
  }
}
