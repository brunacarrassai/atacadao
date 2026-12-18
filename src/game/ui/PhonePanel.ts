import Phaser from 'phaser';
import { hexToNumber } from '../art/palette';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { CHARACTERS, EXPRESSION_FRAME, type CharacterId } from '../data/characters';
import { ZAP_GROUP, zapLog, type ZapEntry } from '../data/zap';
import type { GameContext } from '../GameContext';
import { adaptLine, protagonist } from '../protagonist';
import { clockLabel } from '../data/dailyTasks';
import { uiText } from './uiKit';

const PW = 340;
const PH = 500;
const PX = Math.round((GAME_WIDTH - PW) / 2);
const PY = Math.round((GAME_HEIGHT - PH) / 2);
/** Tela dentro do aparelho. */
const SX = PX + 12;
const SY = PY + 34;
const SW = PW - 24;
const SH = PH - 66;
const HEADER = 46;
const LIST_Y = SY + HEADER;
const LIST_H = SH - HEADER;

const NAME_COLORS = ['#c0392b', '#2471a3', '#1e8449', '#8e44ad', '#b9770e', '#a04000', '#117a65', '#c2185b', '#5d6d7e', '#7d3c98'];

function nameColor(id: string): string {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return NAME_COLORS[h % NAME_COLORS.length];
}

/** Celular com o grupo do zap. */
export class PhonePanel {
  readonly root: Phaser.GameObjects.Container;
  private list: Phaser.GameObjects.Container;
  private subtitle: Phaser.GameObjects.Text;
  private scroll = 0;
  private contentH = 0;
  private shown = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly ctx: GameContext,
    private readonly onClose: () => void,
  ) {
    const s = scene;
    const shade = s.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x120a06, 0.55).setOrigin(0).setInteractive();
    shade.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (!new Phaser.Geom.Rectangle(PX, PY, PW, PH).contains(p.x, p.y)) this.onClose();
    });
    const g = s.add.graphics();
    // aparelho
    g.fillStyle(0x0c0c10, 1).fillRoundedRect(PX - 3, PY - 3, PW + 6, PH + 6, 30);
    g.fillStyle(0x26262e, 1).fillRoundedRect(PX, PY, PW, PH, 28);
    g.fillStyle(0x0c0c10, 1).fillRoundedRect(PX + PW / 2 - 40, PY + 12, 80, 10, 5);
    g.fillStyle(0x3a3a44, 1).fillRoundedRect(PX + PW / 2 - 50, PY + PH - 9, 100, 4, 2);
    // fundo da conversa
    g.fillStyle(hexToNumber('#e9dfcf'), 1).fillRect(SX, SY, SW, SH);
    g.fillStyle(hexToNumber('#dccfb9'), 1);
    for (let y = LIST_Y + 8; y < SY + SH; y += 22) for (let x = SX + ((y / 22) % 2 ? 6 : 17); x < SX + SW; x += 22) g.fillRect(x, y, 2, 2);
    // cabeçalho
    g.fillStyle(hexToNumber('#1f6e4a'), 1).fillRect(SX, SY, SW, HEADER);
    g.fillStyle(hexToNumber('#f0c43a'), 1).fillCircle(SX + 24, SY + HEADER / 2, 15);
    const beer = uiText(s, SX + 24, SY + HEADER / 2, '🍻', { size: 16 }).setOrigin(0.5);
    const title = uiText(s, SX + 46, SY + 6, ZAP_GROUP, { size: 15, bold: true, color: '#ffffff' });
    this.subtitle = uiText(s, SX + 46, SY + 25, '', { size: 11, color: '#cdeedd' });
    const hint = uiText(
      s,
      GAME_WIDTH / 2,
      SY + SH + 6,
      document.body.classList.contains('touch') ? 'Arraste pra rolar · toque fora pra fechar' : 'Z / Esc: fechar · ↑ ↓ / rodinha: rolar',
      { size: 11, color: '#b8b8c4' },
    ).setOrigin(0.5, 0);

    this.list = s.add.container(0, 0);
    const maskG = s.make.graphics({}, false).fillStyle(0xffffff).fillRect(SX, LIST_Y, SW, LIST_H);
    this.list.setMask(maskG.createGeometryMask());

    // arrastar pra rolar (celular)
    const drag = s.add.zone(SX, LIST_Y, SW, LIST_H).setOrigin(0).setInteractive();
    let lastY: number | null = null;
    drag.on('pointerdown', (p: Phaser.Input.Pointer) => (lastY = p.y));
    drag.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (lastY === null || !p.isDown) return;
      this.scrollBy(lastY - p.y);
      lastY = p.y;
    });
    drag.on('pointerup', () => (lastY = null));
    drag.on('pointerout', () => (lastY = null));

    this.root = s.add.container(0, 0, [shade, g, beer, title, this.subtitle, this.list, drag, hint]).setDepth(500).setVisible(false);
  }

  get isOpen(): boolean {
    return this.root.visible;
  }

  open(): void {
    this.shown = -1;
    this.root.setVisible(true);
    this.refresh();
  }

  close(): void {
    this.root.setVisible(false);
  }

  scrollBy(dy: number): void {
    const max = Math.max(0, this.contentH - LIST_H);
    this.scroll = Phaser.Math.Clamp(this.scroll + dy, 0, max);
    this.list.y = -this.scroll;
  }

  /** Redesenha se chegou mensagem nova (e marca tudo como lido). */
  refresh(): void {
    if (!this.isOpen) return;
    const { day, minutes } = this.ctx.time;
    const log = zapLog(this.ctx.world.flags, day, minutes);
    this.ctx.world.flags.zapLidasDia = day;
    this.ctx.world.flags.zapLidas = log.length;
    if (log.length === this.shown) return;
    this.shown = log.length;
    this.render(log);
    // sempre mostra o fim da conversa
    this.scroll = 0;
    this.scrollBy(1e6);
  }

  private render(log: ZapEntry[]): void {
    const s = this.scene;
    this.list.removeAll(true);
    this.subtitle.setText(`${Object.keys(CHARACTERS).length - 2} participantes · hoje`);
    let y = LIST_Y + 10;
    const me = protagonist();
    const g = s.add.graphics();
    this.list.add(g);
    if (!log.length) {
      const t = uiText(s, SX + SW / 2, y + 30, 'Nenhuma mensagem ainda hoje.\nO grupo tá dormindo.', { size: 13, color: '#6a6050', align: 'center' }).setOrigin(0.5, 0);
      this.list.add(t);
    }
    let prev: string | null = null;
    for (const m of log) {
      if (m.from === 'sistema') {
        const t = uiText(s, SX + SW / 2, y + 4, m.text, { size: 11, color: '#5a5040', align: 'center', wrap: SW - 60 }).setOrigin(0.5, 0);
        g.fillStyle(hexToNumber('#f6eab0'), 1).fillRoundedRect(SX + SW / 2 - t.width / 2 - 8, y, t.width + 16, t.height + 8, 6);
        this.list.add(t);
        y += t.height + 16;
        prev = null;
        continue;
      }
      const line = adaptLine({ speaker: m.from, text: m.text, expression: 'neutral' });
      const from = line.speaker as CharacterId;
      const mine = from === me;
      const first = prev !== from;
      prev = from;
      const maxW = SW - 90;
      const body = uiText(s, 0, 0, line.text, { size: 14, color: '#1e1a14', wrap: maxW - 16 });
      const name = !mine && first ? uiText(s, 0, 0, CHARACTERS[from].name, { size: 12, bold: true, color: nameColor(from) }) : null;
      const time = uiText(s, 0, 0, clockLabel(Math.floor(m.at)), { size: 10, color: '#8a8070' });
      const w = Math.max(body.width, name?.width ?? 0, 0) + time.width + 26;
      const bw = Math.min(maxW, Math.max(w, 60));
      // texto comprido: o horário desce pra uma linha própria
      const bh = (name ? name.height + 2 : 0) + body.height + 12 + (w > maxW ? 11 : 0);
      const bx = mine ? SX + SW - 10 - bw : SX + 40;
      if (!mine && first) {
        const tex = CHARACTERS[from].portraits.key;
        const head = s.add.image(SX + 20, y + 13, tex, EXPRESSION_FRAME.neutral).setScale(0.62).setCrop(5, 0, 30, 30).setOrigin(0.5, 0.38);
        g.fillStyle(hexToNumber('#ffffff'), 1).fillCircle(SX + 20, y + 13, 14);
        this.list.add(head);
      }
      g.fillStyle(hexToNumber(mine ? '#d4f5c0' : '#ffffff'), 1).fillRoundedRect(bx, y, bw, bh, 7);
      g.fillStyle(hexToNumber('#000000'), 0.08).fillRect(bx + 4, y + bh, bw - 8, 2);
      let ty = y + 5;
      if (name) {
        name.setPosition(bx + 8, ty);
        ty += name.height + 2;
        this.list.add(name);
      }
      body.setPosition(bx + 8, ty);
      time.setPosition(bx + bw - 6, y + bh - 3).setOrigin(1, 1);
      this.list.add([body, time]);
      y += bh + (first ? 8 : 5);
    }
    this.contentH = y - LIST_Y + 6;
  }
}
