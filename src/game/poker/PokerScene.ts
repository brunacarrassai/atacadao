import { clockLabel } from '../data/dailyTasks';
import Phaser from 'phaser';
import { hexToNumber, PAL } from '../art/palette';
import { sfx } from '../audio/AudioEngine';
import { BASE_WIDTH, GAME_HEIGHT, GAME_WIDTH } from '../constants';

/** A mesa foi desenhada para 960 de largura; em tela mais larga (celular), fica centralizada. */
const DX = (GAME_WIDTH - BASE_WIDTH) / 2;
const CX = GAME_WIDTH / 2;
import { CHARACTERS, type CharacterId } from '../data/characters';
import { EventBus, GameEvents, toast } from '../events';
import type { GameContext } from '../GameContext';
import { formatMoney } from '../systems/StatsSystem';
import { FriendshipSystem } from '../systems/FriendshipSystem';
import { drawPanel, uiText } from '../ui/uiKit';
import { cardKey, evaluate } from './cards';
import { makeCardTextures } from './cardArt';
import { decide, friendLine, POKER_FRIENDS, type PokerFriend } from './opponents';
import { PokerGame, type ActionEvent } from './PokerGame';
import { protagonist, protagonistInfo } from '../protagonist';

/** Entrada: R$ 5,00 = 100 fichas (5 centavos cada). */
export const BUY_IN_CENTS = 500;
export const BUY_IN_CHIPS = 100;
const CENTS_PER_CHIP = BUY_IN_CENTS / BUY_IN_CHIPS;
/** Cada mão gasta alguns minutos do relógio. */
const MINUTES_PER_HAND = 6;
/** Pontos de amizade por jogar com o colega (uma vez por dia). */
const POKER_FRIENDSHIP = 4;
const AI_DELAY = 750;

export interface PokerSceneData {
  opponents: CharacterId[];
}

type Btn = {
  bg: Phaser.GameObjects.Graphics;
  text: Phaser.GameObjects.Text;
  zone: Phaser.GameObjects.Zone;
  x: number;
  y: number;
  w: number;
  h: number;
  action: (() => void) | null;
};

interface SeatView {
  x: number;
  y: number;
  name: Phaser.GameObjects.Text;
  chips: Phaser.GameObjects.Text;
  portrait: Phaser.GameObjects.Image;
  cards: Phaser.GameObjects.Image[];
  bubble: Phaser.GameObjects.Container;
  bubbleBg: Phaser.GameObjects.Graphics;
  bubbleText: Phaser.GameObjects.Text;
  betText: Phaser.GameObjects.Text;
  dealer: Phaser.GameObjects.Image;
}

/** Lugares na mesa: 0 = Vivi (embaixo), 1 = esquerda, 2 = em cima, 3 = direita. */
const SEAT_POS = [
  { x: 340 + DX, y: 448 },
  { x: 110 + DX, y: 228 },
  { x: CX, y: 50 },
  { x: 850 + DX, y: 228 },
];

export class PokerScene extends Phaser.Scene {
  private ctx!: GameContext;
  private poker!: PokerGame;
  private friends: (PokerFriend | null)[] = [];
  private seats: SeatView[] = [];
  private board: Phaser.GameObjects.Image[] = [];
  private potText!: Phaser.GameObjects.Text;
  private status!: Phaser.GameObjects.Text;
  private handName!: Phaser.GameObjects.Text;
  private wallet!: Phaser.GameObjects.Text;
  private buttons: Btn[] = [];
  private selected = 0;
  private aiTimer: Phaser.Time.TimerEvent | null = null;
  private handsPlayed = 0;
  private rebuys = 0;

  constructor() {
    super('PokerScene');
  }

  private clock!: Phaser.GameObjects.Text;

  update(_time: number, delta: number): void {
    this.ctx.time.update(delta);
    this.updateClock();
  }

  private updateClock(): void {
    this.clock.setText(clockLabel(this.ctx.time.minutes));
  }

  create(data: PokerSceneData): void {
    this.ctx = this.registry.get('ctx') as GameContext;
    // a conversa de entrada pausou o relógio; na mesa ele volta a andar
    this.ctx.time.resume('ui');
    makeCardTextures(this);
    this.seats = [];
    this.board = [];
    this.buttons = [];
    this.handsPlayed = 0;
    this.rebuys = 0;

    const players = [
      { id: protagonist(), name: protagonistInfo().name, chips: BUY_IN_CHIPS },
      ...data.opponents.map((id) => ({ id, name: CHARACTERS[id].name, chips: BUY_IN_CHIPS })),
    ];
    this.friends = [null, ...data.opponents.map((id) => POKER_FRIENDS.find((f) => f.id === id) ?? null)];
    this.poker = new PokerGame(players);

    this.drawTable();
    players.forEach((p, i) => this.seats.push(this.makeSeat(i, p.id as CharacterId)));
    for (let i = 0; i < 5; i++) {
      this.board.push(this.add.image(CX - 2 * 52 + i * 52, 236, 'card_slot').setScale(1.5));
    }
    this.potText = uiText(this, CX, 170, '', { size: 18, bold: true, color: '#fff2cf', stroke: true }).setOrigin(0.5);
    this.status = uiText(this, CX, 296, '', { size: 16, color: '#fff2cf', stroke: true, align: 'center', wrap: 520 }).setOrigin(0.5, 0);
    this.handName = uiText(this, CX, 345, '', { size: 14, bold: true, color: '#f0c43a', stroke: true }).setOrigin(0.5);
    this.wallet = uiText(this, 16, 14, '', { size: 15, bold: true, color: '#fff2cf', stroke: true });
    // o relógio da loja continua andando durante o pôquer
    this.clock = uiText(this, GAME_WIDTH - 16, 14, '', { size: 18, bold: true, color: '#fff2cf', stroke: true }).setOrigin(1, 0);
    this.updateClock();
    uiText(this, 16, 36, 'Limite fixo · blinds 2/4 · ficha = R$ 0,05', { size: 12, color: '#d8c49a', stroke: true });
    this.makeButtons();
    this.setupKeys();

    this.cameras.main.fadeIn(250, 20, 12, 8);
    this.startHand();
  }

  // ------------------------------------------------------------ desenho

  private drawTable(): void {
    const g = this.add.graphics();
    g.fillStyle(0x2a1a12, 1).fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    // tábuas do chão
    for (let y = 0; y < GAME_HEIGHT; y += 18) {
      g.fillStyle(y % 36 === 0 ? 0x3b2416 : 0x352014, 1).fillRect(0, y, GAME_WIDTH, 17);
    }
    g.fillStyle(0x000000, 0.3).fillEllipse(CX, 258, 760, 330);
    g.fillStyle(0x5a3420, 1).fillEllipse(CX, 250, 760, 320);
    g.fillStyle(0x7a4a2a, 1).fillEllipse(CX, 246, 740, 300);
    g.fillStyle(0x24603a, 1).fillEllipse(CX, 248, 690, 262);
    g.fillStyle(0x2f7a4a, 1).fillEllipse(CX, 244, 660, 236);
    g.lineStyle(2, 0x3a8a56, 1).strokeEllipse(CX, 244, 560, 170);
    uiText(this, CX, 322, 'ATACADÃO · COPA', { size: 12, bold: true, color: '#3a8a56' }).setOrigin(0.5).setAlpha(0.9);
  }

  private makeSeat(i: number, id: CharacterId): SeatView {
    const { x, y } = SEAT_POS[i];
    const isVivi = i === 0;
    const scale = isVivi ? 1.5 : 1.4;
    const px = isVivi ? x - 200 : x;
    const py = isVivi ? y - 22 : y;
    const frame = this.add.graphics();
    const pw = 39 * scale;
    const ph = 42 * scale;
    frame.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(px - pw / 2 - 3, py - ph / 2 - 3, pw + 6, ph + 6);
    frame.fillStyle(hexToNumber('#f3e2bd'), 1).fillRect(px - pw / 2, py - ph / 2, pw, ph);
    const portrait = this.add.image(px, py, CHARACTERS[id].portraits.key, 0).setScale(scale);
    const name = uiText(this, px, py + ph / 2 + 6, CHARACTERS[id].name, { size: 15, bold: true, color: '#fff2cf', stroke: true }).setOrigin(0.5, 0);
    const chips = uiText(this, px, py + ph / 2 + 24, '', { size: 14, color: '#f0c43a', stroke: true }).setOrigin(0.5, 0);

    // cartas: da Vivi grandes no centro de baixo; dos colegas pequenas viradas para a mesa
    const cards: Phaser.GameObjects.Image[] = [];
    for (let c = 0; c < 2; c++) {
      if (isVivi) cards.push(this.add.image(x - 34 + c * 68, y - 8, 'card_back').setScale(2.1));
      else {
        const cx = i === 1 ? x + 70 + c * 22 : i === 3 ? x - 92 + c * 22 : x + 62 + c * 22;
        const cy = i === 2 ? y + 4 : y + 8;
        cards.push(this.add.image(cx, cy, 'card_back').setScale(1.1));
      }
    }
    const betPos = isVivi ? { x: x + 100, y: y - 70 } : i === 1 ? { x: x + 150, y: y - 34 } : i === 3 ? { x: x - 150, y: y - 34 } : { x: x + 90, y: y + 74 };
    const betText = uiText(this, betPos.x, betPos.y, '', { size: 14, bold: true, color: '#fff2cf', stroke: true }).setOrigin(0.5);
    const dealer = this.add
      .image(isVivi ? x - 100 : i === 2 ? x - 70 : i === 1 ? x + 60 : x - 60, isVivi ? y - 60 : i === 2 ? y + 20 : y - 46, 'chip_dealer')
      .setScale(1.8)
      .setVisible(false);

    const bubbleBg = this.add.graphics();
    const bubbleText = uiText(this, 0, 0, '', { size: 13, wrap: 200 });
    const bubble = this.add.container(0, 0, [bubbleBg, bubbleText]).setDepth(20).setVisible(false);
    return { x: px, y: py, name, chips, portrait, cards, bubble, bubbleBg, bubbleText, betText, dealer };
  }

  private makeButtons(): void {
    const w = 168;
    const h = 46;
    const y = GAME_HEIGHT - h - 14;
    const xs = [GAME_WIDTH - 3 * (w + 10) - 6, GAME_WIDTH - 2 * (w + 10) - 6, GAME_WIDTH - (w + 10) - 6];
    xs.forEach((x, i) => {
      const bg = this.add.graphics();
      const text = uiText(this, x + w / 2, y + h / 2, '', { size: 16, bold: true }).setOrigin(0.5);
      const zone = this.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true });
      const b: Btn = { bg, text, zone, x, y, w, h, action: null };
      zone.on('pointerdown', () => {
        if (!b.action) return;
        this.selected = i;
        this.drawButtons();
        b.action();
      });
      this.buttons.push(b);
    });
  }

  /** Define os botões: [rótulo, ação] (null = escondido). */
  private setButtons(defs: ([string, () => void] | null)[]): void {
    this.buttons.forEach((b, i) => {
      const d = defs[i] ?? null;
      b.action = d ? d[1] : null;
      b.text.setText(d ? d[0] : '');
    });
    // seleção cai no primeiro botão ativo da direita para a esquerda
    if (!this.buttons[this.selected]?.action) this.selected = this.buttons.map((b) => !!b.action).lastIndexOf(true);
    this.drawButtons();
  }

  private drawButtons(): void {
    this.buttons.forEach((b, i) => {
      b.bg.clear();
      if (!b.action) {
        b.text.setVisible(false);
        return;
      }
      b.text.setVisible(true);
      drawPanel(b.bg, b.x, b.y, b.w, b.h, { thin: true });
      if (i === this.selected) {
        b.bg.lineStyle(3, 0xf0c43a, 1).strokeRect(b.x - 2, b.y - 2, b.w + 4, b.h + 4);
      }
    });
  }

  private setupKeys(): void {
    const kb = this.input.keyboard!;
    const move = (d: number) => {
      const active = this.buttons.map((b, i) => (b.action ? i : -1)).filter((i) => i >= 0);
      if (!active.length) return;
      const pos = Math.max(0, active.indexOf(this.selected));
      this.selected = active[(pos + d + active.length) % active.length];
      sfx('menu');
      this.drawButtons();
    };
    for (const k of ['LEFT', 'A', 'UP', 'W']) kb.on(`keydown-${k}`, () => move(-1));
    for (const k of ['RIGHT', 'D', 'DOWN', 'S']) kb.on(`keydown-${k}`, () => move(1));
    const press = () => this.buttons[this.selected]?.action?.();
    kb.on('keydown-E', press);
    kb.on('keydown-ENTER', press);
    kb.on('keydown-SPACE', press);
    kb.on('keydown-ESC', () => {
      if (this.poker.street === 'done') this.leave();
    });
  }

  // ------------------------------------------------------------ partida

  private startHand(): void {
    // colega sem fichas dá lugar a outro
    this.poker.seats.forEach((s, i) => {
      if (i > 0 && s.chips <= 0) this.replaceSeat(i);
    });
    if (!this.poker.startHand()) {
      this.leave();
      return;
    }
    this.handsPlayed++;
    for (const sv of this.seats) sv.bubble.setVisible(false);
    this.status.setText('Cartas na mesa. Boa sorte!');
    sfx('paper');
    this.refresh();
    this.nextTurn();
  }

  private replaceSeat(i: number): void {
    const old = this.friends[i];
    if (old) this.say(i, friendLine(old, 'bust'));
    const seated = new Set(this.poker.seats.map((s) => s.id));
    const pool = POKER_FRIENDS.filter((f) => !seated.has(f.id) && f.id !== protagonist());
    const f = pool[Math.floor(Math.random() * pool.length)];
    if (!f) return;
    this.friends[i] = f;
    const s = this.poker.seats[i];
    s.id = f.id;
    s.name = CHARACTERS[f.id].name;
    s.chips = BUY_IN_CHIPS;
    s.out = false;
    const sv = this.seats[i];
    sv.portrait.setTexture(CHARACTERS[f.id].portraits.key, 0);
    sv.name.setText(s.name);
    toast(`${s.name} sentou na mesa.`);
  }

  private nextTurn(): void {
    this.refresh();
    const g = this.poker;
    if (g.street === 'done') {
      this.endHand();
      return;
    }
    if (g.turn === 0) {
      this.showPlayerActions();
      return;
    }
    this.setButtons([null, null, null]);
    this.status.setText(`Vez de ${g.seats[g.turn].name}...`);
    this.aiTimer = this.time.delayedCall(AI_DELAY, () => {
      const seat = g.turn;
      const f = this.friends[seat]!;
      const ev = g.act(decide(g, seat, f));
      this.announce(ev);
      this.nextTurn();
    });
  }

  private showPlayerActions(): void {
    const l = this.poker.legal(0);
    this.status.setText(l.toCall > 0 ? `Sua vez: ${l.toCall} pra pagar.` : 'Sua vez.');
    const act = (k: 'fold' | 'call' | 'raise') => () => {
      this.setButtons([null, null, null]);
      const ev = this.poker.act(k);
      this.announce(ev);
      this.nextTurn();
    };
    this.setButtons([
      l.canCheck ? null : ['Desistir', act('fold')],
      [l.canCheck ? 'Passar' : `Pagar ${l.toCall}`, act('call')],
      l.canBet ? [l.betIsRaise ? `Aumentar p/ ${l.betTo}` : `Apostar ${l.betTo}`, act('raise')] : null,
    ]);
    this.selected = 1;
    this.drawButtons();
  }

  private announce(ev: ActionEvent): void {
    const verb = {
      fold: 'desistiu',
      check: 'passou',
      call: `pagou ${ev.amount}`,
      bet: `apostou ${ev.to}`,
      raise: `aumentou para ${ev.to}`,
    }[ev.kind];
    const who = ev.seat === 0 ? 'Você' : this.poker.seats[ev.seat].name;
    this.status.setText(`${who} ${verb}.`);
    if (ev.kind === 'bet' || ev.kind === 'raise' || ev.kind === 'call') sfx('coin');
    const f = this.friends[ev.seat];
    if (f && Math.random() < (ev.kind === 'raise' || ev.kind === 'bet' ? 0.7 : 0.35)) {
      this.say(ev.seat, friendLine(f, ev.kind === 'bet' ? 'raise' : ev.kind));
    }
  }

  private endHand(): void {
    const g = this.poker;
    this.refresh(true);
    const parts = g.winners.map((w) => {
      const who = w.seat === 0 ? 'Você' : g.seats[w.seat].name;
      const hand = w.hand ? ` com ${w.hand.name.toLowerCase()}` : '';
      return `${who} ganhou ${w.amount}${hand}`;
    });
    this.status.setText(parts.join(' · ') + '.');
    const viviWon = g.winners.some((w) => w.seat === 0);
    sfx(viviWon ? 'fanfare' : 'paper');
    g.winners.forEach((w) => {
      const f = this.friends[w.seat];
      if (f) this.say(w.seat, friendLine(f, 'win'));
    });
    if (viviWon) {
      // um perdedor comenta
      const loser = [1, 2, 3].find((i) => !g.winners.some((w) => w.seat === i) && !g.seats[i].out);
      if (loser && this.friends[loser]) this.say(loser, friendLine(this.friends[loser]!, 'lose'));
    }

    // relógio anda e amizade com quem jogou
    this.ctx.time.advance(MINUTES_PER_HAND);
    for (let i = 1; i < g.seats.length; i++) {
      const id = g.seats[i].id as CharacterId;
      const key = `poker_${id}`;
      if (this.ctx.world.flags[key] !== this.ctx.time.day && FriendshipSystem.isFriend(id)) {
        this.ctx.world.flags[key] = this.ctx.time.day;
        this.ctx.friendship.add(id, POKER_FRIENDSHIP);
      }
    }

    const broke = g.seats[0].chips <= 0;
    this.setButtons([
      ['Sair da mesa', () => this.leave()],
      null,
      broke
        ? [`Comprar fichas (${formatMoney(BUY_IN_CENTS)})`, () => this.rebuy()]
        : ['Próxima mão', () => this.startHand()],
    ]);
    this.selected = 2;
    this.drawButtons();
  }

  private rebuy(): void {
    if (!this.ctx.stats.trySpend(BUY_IN_CENTS)) {
      toast('Sem dinheiro para mais fichas.');
      return;
    }
    this.rebuys++;
    this.poker.seats[0].chips += BUY_IN_CHIPS;
    this.startHand();
  }

  private leave(): void {
    this.aiTimer?.remove();
    const chips = this.poker.seats[0].chips;
    const cents = chips * CENTS_PER_CHIP;
    if (cents > 0) this.ctx.stats.addMoney(cents);
    const invested = BUY_IN_CHIPS * (1 + this.rebuys);
    const diff = chips - invested;
    const msg =
      diff > 0
        ? `Saiu da mesa com ${chips} fichas: lucro de ${formatMoney(diff * CENTS_PER_CHIP)}!`
        : diff < 0
          ? `Saiu da mesa com ${chips} fichas (${formatMoney(cents)}). Perdeu ${formatMoney(-diff * CENTS_PER_CHIP)}.`
          : `Saiu da mesa no zero a zero.`;
    EventBus.emit(GameEvents.PokerClosed, { hands: this.handsPlayed, message: msg });
    this.scene.stop();
  }

  // ------------------------------------------------------------ tela

  private say(i: number, line: string | null): void {
    if (!line) return;
    const sv = this.seats[i];
    sv.bubbleText.setText(line);
    const w = Math.min(214, sv.bubbleText.width + 16);
    const h = sv.bubbleText.height + 12;
    const bx = i === 3 || i === 2 ? sv.x - w - 44 : i === 1 ? sv.x + 44 : sv.x + 46;
    const by = i === 2 ? sv.y - 20 : sv.y - 70;
    sv.bubbleBg.clear();
    drawPanel(sv.bubbleBg, bx, by, w, h, { thin: true });
    sv.bubbleText.setPosition(bx + 8, by + 6);
    sv.bubble.setVisible(true);
    this.time.delayedCall(2200, () => sv.bubble.setVisible(false));
  }

  private refresh(reveal = false): void {
    const g = this.poker;
    this.potText.setText(g.pot > 0 ? `Pote: ${g.pot}` : '');
    g.seats.forEach((s, i) => {
      const sv = this.seats[i];
      sv.chips.setText(s.out ? 'fora' : s.allIn && g.street !== 'done' ? `${s.chips} · all-in` : `${s.chips} fichas`);
      sv.betText.setText(s.bet > 0 && g.street !== 'done' ? `${s.bet}` : '');
      sv.dealer.setVisible(i === g.dealer);
      const showFace = i === 0 || (reveal && g.showdown && !s.folded);
      sv.cards.forEach((c, k) => {
        const card = s.hole[k];
        c.setVisible(!!card && !s.out);
        if (card) c.setTexture(showFace ? cardKey(card) : 'card_back');
        c.setAlpha(s.folded ? 0.35 : 1);
      });
      sv.portrait.setAlpha(s.folded || s.out ? 0.5 : 1);
      // destaque de quem está jogando
      sv.name.setColor(i === g.turn ? '#f0c43a' : '#fff2cf');
    });
    this.board.forEach((img, k) => {
      const c = g.board[k];
      img.setTexture(c ? cardKey(c) : 'card_slot');
    });
    const me = g.seats[0];
    this.handName.setText(me.hole.length === 2 && g.board.length >= 3 && !me.folded ? `Sua mão: ${evaluate([...me.hole, ...g.board]).name}` : '');
    const invested = BUY_IN_CHIPS * (1 + this.rebuys);
    this.wallet.setText(`Suas fichas: ${me.chips} (${formatMoney(me.chips * CENTS_PER_CHIP)}) · entrou com ${invested}`);
  }
}
