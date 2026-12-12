import Phaser from 'phaser';
import { hexToNumber, PAL } from '../art/palette';
import { makeTexture } from '../art/Painter';
import { sfx } from '../audio/AudioEngine';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import type { DayReportData } from '../systems/DayReport';
import { formatMoney } from '../systems/StatsSystem';
import { drawPanel, uiText } from './uiKit';
import { adaptText } from '../protagonist';

const W = 800;
const H = 500;
const X = Math.round((GAME_WIDTH - W) / 2);
const Y = Math.round((GAME_HEIGHT - H) / 2);
const COL_L = X + 34;
const COL_R = X + 430;
const MAX_FRIENDS = 6;
const PORTRAIT_SCALE = 2;
const EXPRESSION_FRAME = { neutral: 0, happy: 1, surprised: 2, love: 3 } as const;

/**
 * Resumo do fim do expediente: tarefas, dinheiro, corações do dia e a nota
 * de 1 a 5 estrelas da Anna, com um comentário dela.
 */
export class EndOfDayPanel {
  readonly root: Phaser.GameObjects.Container;
  private content: Phaser.GameObjects.Container;

  constructor(private readonly scene: Phaser.Scene) {
    makeTexture(scene, 'ui_star', 11, 11, (p) => star(p, '#f0c43a', '#c98a1e'));
    makeTexture(scene, 'ui_star_empty', 11, 11, (p) => star(p, '#b89a6a', '#8a7356'));
    const shade = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x120a06, 0.66).setOrigin(0);
    this.content = scene.add.container(0, 0);
    this.root = scene.add.container(0, 0, [shade, this.content]).setDepth(50).setVisible(false);
  }

  get isOpen(): boolean {
    return this.root.visible;
  }

  hide(): void {
    this.root.setVisible(false);
  }

  show(r: DayReportData, touch: boolean): void {
    const s = this.scene;
    this.content.removeAll(true);
    const g = s.add.graphics();
    drawPanel(g, X, Y, W, H);
    this.content.add(g);
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => {
      this.content.add(o);
      return o;
    };
    const label = (x: number, y: number, t: string) => add(uiText(s, x, y, t, { size: 13, bold: true, color: PAL.ui.inkSoft }));

    // ---- título
    add(uiText(s, GAME_WIDTH / 2, Y + 22, `FIM DO DIA ${r.day} · ${r.weekday.toUpperCase()}`, { size: 28, bold: true, color: '#8a2a1e' }).setOrigin(0.5, 0));
    add(
      uiText(s, GAME_WIDTH / 2, Y + 58, `Saída às ${r.clock}   ·   Energia ${r.energy}%`, { size: 15, color: PAL.ui.inkSoft }).setOrigin(0.5, 0),
    );
    // divisória vertical
    g.fillStyle(hexToNumber('#d9bd86'), 1).fillRect(X + W / 2 + 4, Y + 92, 2, 222);

    // ---- coluna esquerda: tarefas, dinheiro, conversas
    const compact = r.tasks.length > 3;
    let y = Y + 92;
    label(COL_L, y, 'TAREFAS');
    y += 20;
    for (const t of r.tasks) {
      g.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(COL_L, y + 2, 16, 16);
      g.fillStyle(hexToNumber(t.done ? '#cfe8b0' : '#fff8e6'), 1).fillRect(COL_L + 2, y + 4, 12, 12);
      if (t.done) {
        g.fillStyle(hexToNumber('#3f8a33'), 1);
        [
          [4, 9],
          [6, 11],
          [8, 9],
          [10, 7],
          [12, 5],
        ].forEach(([dx, dy]) => g.fillRect(COL_L + dx, y + dy, 2, 2));
      }
      // com 6 tarefas (dia 2 em diante) a lista fica mais compacta para caber
      const txt = add(uiText(s, COL_L + 24, y + (compact ? 1 : 0), t.text, { size: compact ? 14 : 16, wrap: compact ? 360 : 330, color: t.done ? PAL.ui.ink : '#8a2a1e' }));
      y += compact ? Math.max(20, txt.height + 3) : Math.max(22, txt.height + 4);
    }
    const talked = r.talked === 0 ? 'Não conversou com ninguém' : r.talked === 1 ? 'Conversou com 1 colega' : `Conversou com ${r.talked} colegas`;
    if (compact) {
      y += 6;
      label(COL_L, y, 'DINHEIRO E EQUIPE');
      y += 19;
      add(uiText(s, COL_L, y, `Ganhou ${formatMoney(r.earned)}  ·  Gastou ${formatMoney(r.spent)}`, { size: 15 }));
      y += 20;
      add(uiText(s, COL_L, y, `Na carteira: ${r.wallet}`, { size: 15, bold: true }));
      y += 20;
      add(uiText(s, COL_L, y, talked, { size: 15 }));
    } else {
      y += 8;
      label(COL_L, y, 'DINHEIRO');
      y += 20;
      add(uiText(s, COL_L, y, `Ganhou ${formatMoney(r.earned)}   ·   Gastou ${formatMoney(r.spent)}`, { size: 16 }));
      y += 22;
      add(uiText(s, COL_L, y, `Na carteira: ${r.wallet}`, { size: 16, bold: true }));
      y += 30;
      label(COL_L, y, 'EQUIPE');
      y += 20;
      add(uiText(s, COL_L, y, talked, { size: 16 }));
    }

    // ---- coluna direita: corações
    y = Y + 92;
    label(COL_R, y, 'CORAÇÕES HOJE');
    y += 22;
    if (!r.friends.length) {
      add(uiText(s, COL_R, y, 'Ninguém ganhou ponto de amizade hoje.', { size: 15, color: PAL.ui.inkSoft, wrap: 330 }));
      y += 24;
    }
    for (const f of r.friends.slice(0, MAX_FRIENDS)) {
      add(uiText(s, COL_R, y, f.name, { size: 16, bold: true }));
      add(uiText(s, COL_R + 104, y, `+${f.gained}`, { size: 15, bold: true, color: '#3f8a33' }));
      for (let h = 0; h < 5; h++) add(s.add.image(COL_R + 158 + h * 20, y + 9, h < f.hearts ? 'icon_heart' : 'icon_heart_empty').setScale(2));
      if (f.heartUp) add(uiText(s, COL_R + 262, y + 1, 'NOVO!', { size: 13, bold: true, color: '#e8436a' }));
      y += 26;
    }
    if (r.friends.length > MAX_FRIENDS) {
      add(uiText(s, COL_R, y, `e mais ${r.friends.length - MAX_FRIENDS}...`, { size: 14, color: PAL.ui.inkSoft }));
      y += 22;
    }
    if (r.romance) add(uiText(s, COL_R, Math.max(y + 4, Y + 286), 'Você viu mais uma cena do Dorval e da Bruna.', { size: 14, color: '#c8375a', wrap: 340 }));

    // ---- faixa de baixo: nota da Anna
    const by = Y + 330;
    g.fillStyle(hexToNumber('#ecd29c'), 1).fillRect(X + 22, by, W - 44, 122);
    const px = X + 34;
    g.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(px - 3, by + 18, 39 * PORTRAIT_SCALE + 6, 42 * PORTRAIT_SCALE + 6);
    add(s.add.image(px, by + 21, 'anna_portraits', EXPRESSION_FRAME[r.mood ?? 'neutral']).setOrigin(0).setScale(PORTRAIT_SCALE));
    const tx = px + 39 * PORTRAIT_SCALE + 22;
    label(tx, by + 12, 'NOTA DA ANNA');
    const starImgs: Phaser.GameObjects.Image[] = [];
    for (let i = 0; i < 5; i++) {
      const img = add(s.add.image(tx + 150 + i * 30, by + 19, i < r.stars ? 'ui_star' : 'ui_star_empty').setScale(0));
      starImgs.push(img);
    }
    add(uiText(s, tx, by + 40, adaptText(r.comment.join(' ')), { size: 16, wrap: W - (tx - X) - 40 }).setLineSpacing(4));

    // estrelas aparecem uma a uma
    starImgs.forEach((img, i) =>
      s.tweens.add({
        targets: img,
        scale: 2.4,
        delay: 250 + i * 170,
        duration: 220,
        ease: 'Back.easeOut',
        onStart: () => i < r.stars && sfx('blip'),
        onComplete: () => i === 4 && r.stars === 5 && sfx('fanfare'),
      }),
    );

    // ---- rodapé
    add(
      uiText(
        s,
        GAME_WIDTH / 2,
        Y + H - 30,
        touch ? 'E: dormir e ir para o próximo dia     Menu: voltar ao título' : 'E / Enter: dormir e ir para o próximo dia     M / Esc: menu',
        { size: 14, color: '#7a5533' },
      ).setOrigin(0.5, 0),
    );
    this.root.setVisible(true);
  }
}

function star(p: { rect: (x: number, y: number, w: number, h: number, c: string) => void }, fill: string, edge: string): void {
  const rows = [
    [5, 1],
    [5, 1],
    [4, 3],
    [0, 11],
    [1, 9],
    [2, 7],
    [2, 7],
    [1, 9],
    [1, 3, 7, 3],
    [0, 3, 8, 3],
    [0, 2, 9, 2],
  ];
  rows.forEach((r, y) => {
    p.rect(r[0], y, r[1], 1, fill);
    if (r.length > 2) p.rect(r[2], y, r[3], 1, fill);
  });
  p.rect(5, 0, 1, 1, edge);
  p.rect(0, 3, 1, 1, edge);
  p.rect(10, 3, 1, 1, edge);
}
