import Phaser from 'phaser';
import { hexToNumber, PAL } from '../art/palette';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { CHARACTERS, EXPRESSION_FRAME } from '../data/characters';
import { FRIEND_DEFS, FRIENDS, MAX_HEARTS } from '../data/friendship';
import { ITEMS } from '../data/items';
import type { GameContext } from '../GameContext';
import { drawPanel, uiText } from './uiKit';
import { protagonist, protagonistInfo } from '../protagonist';

/** Painel em duas colunas para caber todos os colegas. */
const COLS = 3;
const CELL_W = 296;
const CELL_H = 57;
const PAD_X = 18;
const W = PAD_X * 2 + COLS * CELL_W;
const ROWS = Math.ceil(FRIENDS.length / COLS);
/** Faixa do perfil da Vivi no topo. */
const PROFILE_H = 60;
const PROFILE_TOP = 46;
const GRID_TOP = PROFILE_TOP + PROFILE_H + 6;
const H = GRID_TOP + ROWS * CELL_H + 24;
const X = Math.round((GAME_WIDTH - W) / 2);
const Y = Math.round((GAME_HEIGHT - H) / 2);

/** Painel "Colegas": corações, progresso e próxima história de cada um. */
export class FriendsPanel {
  readonly root: Phaser.GameObjects.Container;
  private content: Phaser.GameObjects.Container;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly ctx: GameContext,
  ) {
    const shade = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x120a06, 0.55).setOrigin(0);
    const g = scene.add.graphics();
    drawPanel(g, X, Y, W, H);
    const title = uiText(scene, X + 28, Y + 14, 'COLEGAS', { size: 26, bold: true, color: '#8a2a1e' });
    const hint = uiText(scene, X + W - 28, Y + 22, document.body.classList.contains('touch') ? 'Toque para fechar' : 'C / Esc: fechar', { size: 14, color: PAL.ui.inkSoft }).setOrigin(1, 0);
    this.content = scene.add.container(0, 0);
    this.root = scene.add.container(0, 0, [shade, g, title, hint, this.content]).setDepth(45).setVisible(false);
  }

  get isOpen(): boolean {
    return this.root.visible;
  }

  open(): void {
    this.render();
    this.root.setVisible(true);
  }

  close(): void {
    this.root.setVisible(false);
  }

  /** Faixa de perfil da Vivi: retrato, função e resumo das amizades. */
  private renderProfile(): void {
    const s = this.scene;
    const fr = this.ctx.friendship;
    const px = X + PAD_X;
    const py = Y + PROFILE_TOP;
    const g = s.add.graphics();
    g.fillStyle(hexToNumber('#ecd29c'), 1).fillRect(px, py, W - PAD_X * 2, PROFILE_H);
    g.fillStyle(hexToNumber(PAL.ui.paperDark), 1).fillRect(px, py + PROFILE_H - 2, W - PAD_X * 2, 2);
    g.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(px + 8, py + 4, 46, 52);
    g.fillStyle(hexToNumber(PAL.ui.frame), 1).fillRect(px + 10, py + 6, 42, 48);
    const vivi = CHARACTERS[protagonist()];
    const portrait = s.add
      .image(px + 31, py + 8, vivi.portraits.key, EXPRESSION_FRAME.happy)
      .setOrigin(0.5, 0)
      .setScale(1.1)
      .setCrop(3, 0, 33, 42);

    const totalHearts = FRIENDS.reduce((sum, id) => sum + fr.hearts(id), 0);
    const maxHearts = FRIENDS.length * MAX_HEARTS;
    const stories = FRIENDS.reduce((sum, id) => sum + fr.get(id).seenEvents.length, 0);
    const maxStories = FRIENDS.reduce((sum, id) => sum + FRIEND_DEFS[id].events.length, 0);
    const best = [...FRIENDS].sort((a, b) => fr.get(b).points - fr.get(a).points)[0];
    const bestName = fr.get(best).points > 0 ? CHARACTERS[best].name : 'ninguém ainda';
    const t = this.ctx.time;

    const name = uiText(s, px + 66, py + 2, vivi.name, { size: 22, bold: true, color: vivi.nameColor });
    const role = uiText(s, px + 66, py + 26, `${protagonistInfo().role} · ${t.weekday}, dia ${t.day} de trabalho`, {
      size: 13,
      color: PAL.ui.inkSoft,
    });
    const heart = s.add.image(px + 470, py + 14, 'icon_heart').setScale(2).setOrigin(0, 0.5);
    const stats1 = uiText(s, px + 494, py + 4, `${totalHearts} / ${maxHearts} corações`, { size: 15, bold: true });
    const stats2 = uiText(s, px + 470, py + 26, `Histórias vistas: ${stories} / ${maxStories}`, { size: 13, color: PAL.ui.inkSoft });
    const stats3 = uiText(s, px + 470, py + 40, `Mais próxima: ${bestName}`, { size: 13, color: PAL.ui.inkSoft });
    const money = uiText(s, px + 66, py + 40, `Carteira: ${this.ctx.stats.moneyLabel}`, { size: 13, color: PAL.ui.inkSoft });
    this.content.add([g, portrait, name, role, money, heart, stats1, stats2, stats3]);
  }

  private render(): void {
    const s = this.scene;
    const fr = this.ctx.friendship;
    const day = this.ctx.time.day;
    this.content.removeAll(true);
    this.renderProfile();

    const lines = s.add.graphics();
    lines.fillStyle(hexToNumber(PAL.ui.paperDark), 1);
    for (let r = 1; r < ROWS; r++) lines.fillRect(X + PAD_X, Y + GRID_TOP + r * CELL_H - 4, W - PAD_X * 2, 2);
    for (let c = 1; c < COLS; c++) lines.fillRect(X + PAD_X + c * CELL_W - 1, Y + GRID_TOP, 2, ROWS * CELL_H - 8);
    this.content.add(lines);

    FRIENDS.forEach((id, i) => {
      const cx = X + PAD_X + (i % COLS) * CELL_W + (i % COLS === 0 ? 0 : 10);
      const y = Y + GRID_TOP + Math.floor(i / COLS) * CELL_H;
      const ch = CHARACTERS[id];
      const hearts = fr.hearts(id);
      const st = fr.get(id);
      const parts: Phaser.GameObjects.GameObject[] = [];

      // retrato
      const g = s.add.graphics();
      g.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(cx, y, 46, 52);
      g.fillStyle(hexToNumber(PAL.ui.frame), 1).fillRect(cx + 2, y + 2, 42, 48);
      parts.push(g);
      const expr = hearts >= 3 ? 'love' : hearts >= 1 ? 'happy' : 'neutral';
      parts.push(
        s.add
          .image(cx + 23, y + 3, ch.portraits.key, EXPRESSION_FRAME[expr])
          .setOrigin(0.5, 0)
          .setScale(1.1)
          .setCrop(3, 0, 33, 42),
      );

      const tx = cx + 56;
      const nameText = uiText(s, tx, y - 3, ch.name, { size: 18, bold: true, color: ch.nameColor });
      parts.push(nameText);
      // favorito: coraçãozinho + ícone do item
      const fav = FRIEND_DEFS[id].favorite;
      if (fav) {
        const fx = tx + nameText.width + 8;
        parts.push(s.add.image(fx, y + 8, 'icon_heart').setOrigin(0, 0.5));
        parts.push(s.add.image(fx + 11, y + 8, ITEMS[fav.item].icon).setOrigin(0, 0.5));
        parts.push(uiText(s, fx + 29, y + 1, 'ama', { size: 12, color: '#b02a4a' }));
      }
      parts.push(uiText(s, tx, y + 14, FRIEND_DEFS[id].role, { size: 11, color: PAL.ui.inkSoft }));

      // corações + barra até o próximo
      for (let h = 0; h < MAX_HEARTS; h++) {
        parts.push(
          s.add
            .image(tx + h * 22, y + 34, h < hearts ? 'icon_heart' : 'icon_heart_empty')
            .setScale(2)
            .setOrigin(0, 0.5),
        );
      }
      const bx = tx + MAX_HEARTS * 22 + 4;
      const bw = 52;
      const pg = s.add.graphics();
      pg.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(bx, y + 30, bw, 8);
      pg.fillStyle(hexToNumber('#e8436a'), 1).fillRect(bx + 1, y + 31, Math.round((bw - 2) * fr.heartProgress(id)), 6);
      parts.push(pg);

      // próxima história + situação do dia
      const pending = fr.pendingEvent(id);
      const next = fr.nextLockedEvent(id);
      let story: string;
      let color: string = PAL.ui.ink;
      if (pending) {
        story = `Nova história com ${ch.name}!`;
        color = '#b02a4a';
      } else if (next) {
        story = `Próx. história: ${next.hearts} corações`;
      } else {
        story = 'Todas as histórias vistas';
        color = '#3f8a33';
      }
      parts.push(uiText(s, tx, y + 40, story, { size: 11, bold: !!pending, color }));
      // situação do dia, no canto direito da mesma linha
      const talked = st.lastTalkDay === day;
      const gifted = st.lastGiftDay === day;
      parts.push(
        uiText(s, cx + CELL_W - 22, y + 40, talked ? (gifted ? 'falou + café' : 'falou hoje') : 'não falou', {
          size: 11,
          bold: talked,
          color: talked ? '#3f8a33' : PAL.ui.inkSoft,
        }).setOrigin(1, 0),
      );

      this.content.add(parts);
    });

    this.content.add(
      uiText(
        s,
        GAME_WIDTH / 2,
        Y + H - 21,
        'Converse todo dia, leve café da garrafa térmica (sala de descanso, no estoque) e ajude nas tarefas.',
        { size: 14, color: PAL.ui.inkSoft, align: 'center' },
      ).setOrigin(0.5, 0),
    );
  }
}
