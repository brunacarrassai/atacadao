import Phaser from 'phaser';
import { hexToNumber, PAL } from '../art/palette';
import { sfx } from '../audio/AudioEngine';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { CHARACTERS } from '../data/characters';
import { PROTAGONISTS, type ProtagonistId } from '../protagonist';
import { drawPanel, uiText } from './uiKit';

const ORDER: ProtagonistId[] = ['vivi', 'dorval'];
const CARD_W = 300;
const CARD_H = 380;
const GAP = 40;
const TOP = 100;

/**
 * Seleção de personagem do "Novo jogo": Vivi ou Dorval. Quem não for
 * escolhido trabalha na loja como colega.
 */
export class CharacterSelect {
  readonly root: Phaser.GameObjects.Container;
  private index = 0;
  private cards: { frame: Phaser.GameObjects.Graphics; art: Phaser.GameObjects.Image; x: number }[] = [];

  constructor(
    scene: Phaser.Scene,
    private readonly onPick: (id: ProtagonistId) => void,
    private readonly onCancel: () => void,
  ) {
    const s = scene;
    const shade = s.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x120a06, 0.78).setOrigin(0).setInteractive();
    const title = uiText(s, GAME_WIDTH / 2, 30, 'ESCOLHA QUEM VAI TRABALHAR HOJE', { size: 26, bold: true, color: '#f0c43a', stroke: true }).setOrigin(0.5, 0);
    const parts: Phaser.GameObjects.GameObject[] = [shade, title];
    const totalW = ORDER.length * CARD_W + (ORDER.length - 1) * GAP;
    ORDER.forEach((id, i) => {
      const x = (GAME_WIDTH - totalW) / 2 + i * (CARD_W + GAP);
      const frame = s.add.graphics();
      const art = s.add.image(x + CARD_W / 2, TOP + 236, CHARACTERS[id].fullArt.key).setOrigin(0.5, 1);
      const h = 214;
      art.setScale(h / art.height);
      const info = PROTAGONISTS[id];
      const name = uiText(s, x + CARD_W / 2, TOP + 246, info.name, { size: 26, bold: true, color: CHARACTERS[id].nameColor }).setOrigin(0.5, 0);
      const pitch = uiText(s, x + CARD_W / 2, TOP + 282, info.pitch, { size: 14, wrap: CARD_W - 36, align: 'center', color: PAL.ui.inkSoft }).setOrigin(0.5, 0);
      const zone = s.add.zone(x, TOP, CARD_W, CARD_H).setOrigin(0).setInteractive({ useHandCursor: true });
      zone.on('pointerdown', () => {
        if (this.index === i) this.confirm();
        else this.select(i);
      });
      this.cards.push({ frame, art, x });
      parts.push(frame, art, name, pitch, zone);
    });
    const hint = uiText(
      s,
      GAME_WIDTH / 2,
      TOP + CARD_H + 18,
      document.body.classList.contains('touch') ? 'Toque para escolher, toque de novo para começar' : '← →: escolher     E / Enter: começar     Esc: voltar',
      { size: 15, color: '#f4dfb0', stroke: true },
    ).setOrigin(0.5, 0);
    const note = uiText(s, GAME_WIDTH / 2, TOP + CARD_H + 42, 'Quem não for escolhido continua trabalhando na loja como colega.', {
      size: 13,
      color: '#c9b08a',
    }).setOrigin(0.5, 0);
    parts.push(hint, note);
    this.root = s.add.container(0, 0, parts).setDepth(70).setVisible(false);
  }

  get isOpen(): boolean {
    return this.root.visible;
  }

  open(): void {
    this.root.setVisible(true);
    this.select(0, false);
  }

  close(): void {
    this.root.setVisible(false);
  }

  move(dir: number): void {
    this.select((this.index + dir + ORDER.length) % ORDER.length);
  }

  private done = false;
  confirm(): void {
    if (this.done) return;
    this.done = true;
    sfx('fanfare');
    this.onPick(ORDER[this.index]);
  }

  cancel(): void {
    this.close();
    this.onCancel();
  }

  private select(i: number, sound = true): void {
    if (sound && i !== this.index) sfx('menu');
    this.index = i;
    this.cards.forEach((c, k) => {
      c.frame.clear();
      drawPanel(c.frame, c.x, TOP, CARD_W, CARD_H);
      if (k === i) {
        c.frame.lineStyle(4, hexToNumber('#f0c43a'), 1).strokeRect(c.x - 4, TOP - 4, CARD_W + 8, CARD_H + 8);
      }
      c.art.setAlpha(k === i ? 1 : 0.55);
    });
  }
}
