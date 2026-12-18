import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { CHARACTERS, EXPRESSION_FRAME, type CharacterId } from '../data/characters';
import { AWARDS } from '../data/festa';
import { applyCostume } from '../data/costumes';
import { protagonist } from '../protagonist';
import { uiText } from './uiKit';

/** O cartão fica na metade de cima: a caixa de diálogo usa a de baixo. */
const H = 316;
const GOLD = '#f2c75c';

/** Troféu dourado em pixel art. */
function drawTrophy(g: Phaser.GameObjects.Graphics, cx: number, top: number, s: number): void {
  const px = (x: number, y: number, w: number, h: number, c: number) => g.fillStyle(c, 1).fillRect(cx + x * s, top + y * s, w * s, h * s);
  const O = 0x3a1e0a;
  const D = 0xb8631c;
  const M = 0xe89a2c;
  const L = 0xf6c64e;
  const W = 0xfff0a8;
  // alças
  px(-13, 3, 4, 10, O);
  px(-12, 4, 2, 8, D);
  px(9, 3, 4, 10, O);
  px(10, 4, 2, 8, D);
  px(-11, 2, 3, 2, O);
  px(8, 2, 3, 2, O);
  // taça
  px(-9, 0, 18, 2, O);
  px(-9, 2, 18, 10, O);
  px(-8, 2, 16, 9, M);
  px(-8, 2, 16, 2, L);
  px(-6, 4, 3, 6, L);
  px(-5, 5, 1, 3, W);
  px(4, 4, 3, 6, D);
  px(-7, 12, 14, 2, O);
  px(-6, 11, 12, 2, D);
  px(-4, 14, 8, 2, O);
  px(-3, 13, 6, 2, M);
  // haste e base
  px(-2, 16, 4, 4, O);
  px(-1, 16, 2, 4, L);
  px(-5, 20, 10, 2, O);
  px(-4, 20, 8, 1, M);
  px(-7, 22, 14, 5, 0x1c1c24);
  px(-6, 23, 12, 3, 0x34343e);
  px(-3, 24, 6, 1, 0x55555f);
}

export interface AwardsReveal {
  winners: CharacterId[];
  title: string;
  quote: string;
  fem: boolean;
}

/** Cartão do Resenha Awards (categoria, troféu e quem ganhou). */
export class AwardsView {
  private root?: Phaser.GameObjects.Container;
  private title?: Phaser.GameObjects.Text;
  private reveal?: Phaser.GameObjects.Container;
  private confetti?: Phaser.GameObjects.Graphics;
  private t = 0;
  private bits: { x: number; y: number; c: number; v: number }[] = [];

  constructor(private readonly scene: Phaser.Scene) {}

  get isOpen(): boolean {
    return !!this.root;
  }

  show(cat: number, edition: number, title: string): void {
    const s = this.scene;
    if (!this.root) {
      this.root = s.add.container(0, 0).setDepth(18);
      const g = s.add.graphics();
      g.fillStyle(0x120c18, 1).fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      g.fillStyle(0x1d1726, 1).fillRoundedRect(GAME_WIDTH / 2 - 330, 62, 660, H - 72, 12);
      g.lineStyle(2, 0x3a2f48, 1).strokeRoundedRect(GAME_WIDTH / 2 - 330, 62, 660, H - 72, 12);
      this.confetti = s.add.graphics();
      const head = uiText(s, GAME_WIDTH / 2, 8, `RESENHA AWARDS 2026${edition > 1 ? ` · EDIÇÃO ${edition}` : ''}`, { size: 12, bold: true, color: GOLD }).setOrigin(0.5, 0);
      this.title = uiText(s, GAME_WIDTH / 2, 26, '', { size: 24, bold: true, color: GOLD }).setOrigin(0.5, 0);
      const trophy = s.add.graphics();
      drawTrophy(trophy, GAME_WIDTH / 2 - 170, 96, 5.4);
      this.root.add([g, this.confetti, head, this.title, trophy]);
      this.bits = Array.from({ length: 34 }, (_, i) => ({
        x: GAME_WIDTH / 2 - 320 + ((i * 97) % 640),
        y: 70 + ((i * 53) % 230),
        c: [0xe8483a, 0xf2c75c, 0x2fb38a, 0xf29a3a][i % 4],
        v: 8 + (i % 5) * 4,
      }));
    }
    this.title?.setText(`TROFÉU ${title.toUpperCase()}`);
    this.reveal?.destroy();
    this.reveal = s.add.container(0, 0);
    const desc = uiText(s, GAME_WIDTH / 2 + 110, 150, AWARDS[cat].desc, { size: 14, color: '#b8aec8', align: 'center', wrap: 300 }).setOrigin(0.5, 0);
    const q = uiText(s, GAME_WIDTH / 2 + 110, 190, '???', { size: 48, bold: true, color: '#fff2cf' }).setOrigin(0.5, 0);
    this.reveal.add([desc, q]);
    this.root.add(this.reveal);
  }

  showWinners(r: AwardsReveal): void {
    if (!this.root) return;
    const s = this.scene;
    this.title?.setText(`TROFÉU ${r.title.toUpperCase()}`);
    this.reveal?.destroy();
    const c = s.add.container(0, 0);
    const me = protagonist();
    const cx = GAME_WIDTH / 2 + 110;
    r.winners.forEach((id, i) => {
      const x = r.winners.length === 1 ? cx : cx - 52 + i * 104;
      const frame = s.add.graphics();
      frame.fillStyle(0xf2c75c, 1).fillRect(x - 40, 86, 80, 86);
      frame.fillStyle(0x2a2236, 1).fillRect(x - 36, 90, 72, 78);
      const p = s.add.image(x, 129, CHARACTERS[id].portraits.key, EXPRESSION_FRAME.happy).setScale(1.75);
      c.add([frame, p]);
    });
    const names = r.winners.map((id) => (id === me ? 'Você' : CHARACTERS[id].name).toUpperCase());
    const name = uiText(s, cx, 180, `${names.join(' & ')}!`, { size: 26, bold: true, color: '#ffffff' }).setOrigin(0.5, 0);
    const quote = uiText(s, cx, 214, `"${r.quote}"`, { size: 13, color: '#d8d0e4', align: 'center', wrap: 320 }).setOrigin(0.5, 0);
    const tagText = r.winners.length > 1 ? 'CASAL DO ANO' : r.fem ? 'VENCEDORA' : 'VENCEDOR';
    const tag = uiText(s, GAME_WIDTH / 2 - 318, 270, tagText, { size: 11, bold: true, color: '#3fe08a' });
    const tagBg = s.add.graphics();
    tagBg.fillStyle(0x12402a, 1).fillRoundedRect(GAME_WIDTH / 2 - 324, 266, tag.width + 12, 20, 6);
    c.add([name, quote, tagBg, tag]);
    this.reveal = c;
    this.root.add(c);
    this.t = 0;
  }

  update(delta: number): void {
    if (!this.root || !this.confetti) return;
    this.t += delta / 1000;
    const g = this.confetti;
    g.clear();
    for (const b of this.bits) {
      const y = 70 + ((((b.y - 70 + this.t * b.v) % 230) + 230) % 230);
      g.fillStyle(b.c, 0.9).fillRect(b.x - 3, y - 1, 7, 3).fillRect(b.x - 1, y - 3, 3, 7);
    }
  }

  hide(): void {
    this.root?.destroy();
    this.root = undefined;
    this.reveal = undefined;
    this.title = undefined;
    this.confetti = undefined;
  }
}

/** Foto coletiva no fim da festa. */
export class PhotoView {
  private root?: Phaser.GameObjects.Container;

  constructor(private readonly scene: Phaser.Scene) {}

  show(ids: CharacterId[], day: number): void {
    this.hide();
    const s = this.scene;
    const root = s.add.container(0, 0).setDepth(18);
    const g = s.add.graphics();
    g.fillStyle(0x120c18, 1).fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    // polaroid
    const pw = 640;
    const ph = 272;
    const px = GAME_WIDTH / 2 - pw / 2;
    const py = 14;
    g.fillStyle(0xf8f4ea, 1).fillRect(px, py, pw, ph + 10);
    root.add(g);
    // fundo: a sala da casa da Anna
    if (s.textures.exists('casa_anna')) {
      const bg = s.add.image(px + 10, py + 10, 'casa_anna').setOrigin(0).setCrop(140, 290, 620, 230);
      bg.setPosition(px + 10 - 140, py + 10 - 290);
      root.add(bg);
    }
    const shade = s.add.graphics();
    shade.fillStyle(0x000000, 0.15).fillRect(px + 10, py + 10, pw - 20, 230);
    root.add(shade);
    // galera em duas fileiras (de frente)
    const back = ids.slice(0, Math.ceil(ids.length / 2));
    const front = ids.slice(Math.ceil(ids.length / 2));
    const row = (list: CharacterId[], y: number, scale: number) => {
      const step = Math.min(56, (pw - 60) / list.length);
      const x0 = GAME_WIDTH / 2 - ((list.length - 1) * step) / 2;
      list.forEach((id, i) => {
        const key = id === 'fantasias' ? applyCostume(day).key : CHARACTERS[id].walkSheet.key;
        const spr = s.add.sprite(x0 + i * step, y, key, 0).setOrigin(0.5, 1).setScale(scale);
        root.add(spr);
      });
    };
    row(back, py + 170, 1.9);
    row(front, py + 238, 2.1);
    const cap = uiText(s, GAME_WIDTH / 2, py + ph - 26, 'Resenha Awards 2026 · casa da Anna', { size: 16, bold: true, color: '#3a2a20' }).setOrigin(0.5, 0);
    root.add(cap);
    // flash
    const flash = s.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0xffffff, 1).setOrigin(0);
    root.add(flash);
    s.tweens.add({ targets: flash, alpha: 0, duration: 700, onComplete: () => flash.destroy() });
    this.root = root;
  }

  hide(): void {
    this.root?.destroy();
    this.root = undefined;
  }
}
