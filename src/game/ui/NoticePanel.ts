import Phaser from 'phaser';
import { hexToNumber, PAL } from '../art/palette';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import type { Gossip } from '../data/gossip';
import { adaptText } from '../protagonist';
import { uiText } from './uiKit';

const W = 720;
const H = 430;

/** Cores dos bilhetes (papel, amarelo, rosa, azul). */
const NOTE_COLORS = ['#fff6dc', '#fff0a0', '#ffd6dc', '#d6ecff'];
const PIN_COLORS = [0xd8402a, 0x2a7ad8, 0x3aa04a, 0xe8b030];

/** Mural de fofocas: quadro de cortiça com 4 bilhetes presos por alfinete. */
export class NoticePanel {
  private root: Phaser.GameObjects.Container | null = null;
  private openedAt = 0;

  constructor(private readonly scene: Phaser.Scene) {}

  get isOpen(): boolean {
    return !!this.root;
  }

  /** Abriu há pouco? (evita que o mesmo toque/tecla que abriu já feche) */
  get justOpened(): boolean {
    return performance.now() - this.openedAt < 250;
  }

  open(notes: Gossip[], day: number): void {
    this.close();
    this.openedAt = performance.now();
    const s = this.scene;
    const X = Math.round((GAME_WIDTH - W) / 2);
    const Y = Math.round((GAME_HEIGHT - H) / 2);
    const items: Phaser.GameObjects.GameObject[] = [];

    items.push(s.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x120a06, 0.6).setOrigin(0));
    // moldura de madeira e cortiça
    const g = s.add.graphics();
    g.fillStyle(0x2a1a12, 1).fillRect(X - 4, Y - 4, W + 8, H + 8);
    g.fillStyle(0x7a4a2a, 1).fillRect(X, Y, W, H);
    g.fillStyle(0x5a3420, 1).fillRect(X + 4, Y + H - 8, W - 8, 4);
    g.fillStyle(0xb88452, 1).fillRect(X + 14, Y + 50, W - 28, H - 66);
    // pontinhos da cortiça (sempre iguais)
    let seed = 7;
    for (let i = 0; i < 420; i++) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const px = X + 16 + (seed % (W - 32));
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const py = Y + 52 + (seed % (H - 70));
      g.fillStyle(i % 3 ? 0xa27242 : 0xc89662, 1).fillRect(px, py, 2, 2);
    }
    items.push(g);
    items.push(uiText(s, X + 22, Y + 12, 'MURAL DE AVISOS', { size: 24, bold: true, color: '#fff2cf', stroke: true }));
    const touch = document.body.classList.contains('touch');
    items.push(
      uiText(s, X + W - 22, Y + 18, `Dia ${day} · ${touch ? 'toque para fechar' : 'E / Esc: fechar'}`, { size: 14, color: '#f0dcb0', stroke: true }).setOrigin(1, 0),
    );

    // 4 bilhetes em grade 2x2, um pouco tortos
    const angles = [-2.2, 1.6, 1.2, -1.4];
    const nw = 318;
    const nh = 160;
    notes.slice(0, 4).forEach((n, i) => {
      const cx = X + 32 + (i % 2) * (nw + 36) + nw / 2;
      const cy = Y + 66 + Math.floor(i / 2) * (nh + 22) + nh / 2;
      const note = s.add.container(cx, cy).setAngle(angles[i]);
      const ng = s.add.graphics();
      ng.fillStyle(0x000000, 0.25).fillRect(-nw / 2 + 4, -nh / 2 + 5, nw, nh);
      ng.fillStyle(hexToNumber(NOTE_COLORS[i % NOTE_COLORS.length]), 1).fillRect(-nw / 2, -nh / 2, nw, nh);
      ng.fillStyle(0x000000, 0.06).fillRect(-nw / 2, nh / 2 - 10, nw, 10);
      // alfinete
      ng.fillStyle(0x000000, 0.3).fillCircle(2, -nh / 2 + 9, 7);
      ng.fillStyle(PIN_COLORS[i % PIN_COLORS.length], 1).fillCircle(0, -nh / 2 + 7, 7);
      ng.fillStyle(0xffffff, 0.6).fillCircle(-2, -nh / 2 + 5, 2);
      const body = uiText(s, -nw / 2 + 16, -nh / 2 + 22, adaptText(`"${n.text}"`), {
        size: 15,
        color: PAL.ui.ink,
        wrap: nw - 32,
      });
      const by = uiText(s, nw / 2 - 16, nh / 2 - 14, `— ${n.by}`, { size: 13, bold: true, color: '#8a2a1e' }).setOrigin(1, 1);
      note.add([ng, body, by]);
      // entra caindo de leve, um de cada vez
      note.setScale(0.9).setAlpha(0);
      s.tweens.add({ targets: note, scale: 1, alpha: 1, duration: 200, delay: 60 + i * 90, ease: 'Back.easeOut' });
      items.push(note);
    });

    this.root = s.add.container(0, 0, items).setDepth(46);
  }

  close(): void {
    this.root?.destroy();
    this.root = null;
  }
}
