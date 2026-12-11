import { evaluate, newDeck, shuffle, type Card, type HandValue } from './cards';

/**
 * Texas Hold'em com limite fixo (mais fácil de jogar no celular):
 * blinds 2/4, apostas de 4 no pré-flop e no flop, 8 no turn e no river,
 * no máximo uma aposta e três aumentos por rodada.
 */

export const SMALL_BLIND = 2;
export const BIG_BLIND = 4;
const SMALL_BET = 4;
const BIG_BET = 8;
const MAX_RAISES = 4; // aposta + 3 aumentos

export type Street = 'preflop' | 'flop' | 'turn' | 'river' | 'showdown' | 'done';
export type ActionKind = 'fold' | 'check' | 'call' | 'bet' | 'raise';

export interface Seat {
  id: string; // 'vivi' ou id do colega
  name: string;
  chips: number;
  hole: Card[];
  bet: number; // nesta rodada
  total: number; // na mão inteira
  folded: boolean;
  allIn: boolean;
  acted: boolean;
  /** Fora da mesa (sem fichas). */
  out: boolean;
}

export interface LegalActions {
  toCall: number;
  canCheck: boolean;
  canCall: boolean;
  canBet: boolean; // ou aumentar
  betTo: number; // valor total da aposta se apostar/aumentar
  betIsRaise: boolean;
}

export interface Winner {
  seat: number;
  amount: number;
  hand?: HandValue;
}

export interface ActionEvent {
  seat: number;
  kind: ActionKind;
  amount: number; // fichas colocadas nesta ação
  to: number; // aposta total do jogador na rodada depois da ação
}

export class PokerGame {
  seats: Seat[];
  board: Card[] = [];
  street: Street = 'done';
  dealer = 0;
  turn = -1;
  currentBet = 0;
  raises = 0;
  winners: Winner[] = [];
  /** Mostra as cartas de todos no fim (houve showdown). */
  showdown = false;
  private deck: Card[] = [];

  constructor(players: { id: string; name: string; chips: number }[]) {
    this.seats = players.map((p) => ({ ...p, hole: [], bet: 0, total: 0, folded: false, allIn: false, acted: false, out: p.chips <= 0 }));
    this.dealer = Math.floor(Math.random() * this.seats.length);
  }

  get pot(): number {
    return this.seats.reduce((s, p) => s + p.total, 0);
  }

  /** Jogadores ainda na mão. */
  live(): number[] {
    return this.seats.map((_, i) => i).filter((i) => !this.seats[i].out && !this.seats[i].folded);
  }

  private next(from: number, pred: (s: Seat) => boolean): number {
    const n = this.seats.length;
    for (let k = 1; k <= n; k++) {
      const i = (from + k) % n;
      if (pred(this.seats[i])) return i;
    }
    return -1;
  }

  private canAct = (s: Seat) => !s.out && !s.folded && !s.allIn;

  /** Começa uma mão nova. Retorna false se não há gente suficiente. */
  startHand(): boolean {
    for (const s of this.seats) {
      s.out = s.chips <= 0;
      s.hole = [];
      s.bet = 0;
      s.total = 0;
      s.folded = false;
      s.allIn = false;
      s.acted = false;
    }
    if (this.seats.filter((s) => !s.out).length < 2) return false;
    this.board = [];
    this.winners = [];
    this.showdown = false;
    this.deck = shuffle(newDeck());
    this.dealer = this.next(this.dealer, (s) => !s.out);
    for (let r = 0; r < 2; r++) for (const s of this.seats) if (!s.out) s.hole.push(this.deck.pop()!);

    const sb = this.next(this.dealer, (s) => !s.out);
    const bb = this.next(sb, (s) => !s.out);
    this.put(sb, SMALL_BLIND);
    this.put(bb, BIG_BLIND);
    this.currentBet = BIG_BLIND;
    this.raises = 1;
    this.street = 'preflop';
    this.turn = this.next(bb, this.canAct);
    this.skipIfNobodyCanAct();
    return true;
  }

  private put(i: number, amount: number): number {
    const s = this.seats[i];
    const paid = Math.min(amount, s.chips);
    s.chips -= paid;
    s.bet += paid;
    s.total += paid;
    if (s.chips === 0) s.allIn = true;
    return paid;
  }

  private betSize(): number {
    return this.street === 'preflop' || this.street === 'flop' ? SMALL_BET : BIG_BET;
  }

  legal(i = this.turn): LegalActions {
    const s = this.seats[i];
    const toCall = Math.max(0, this.currentBet - s.bet);
    const canBet = this.raises < MAX_RAISES && s.chips > toCall;
    return {
      toCall: Math.min(toCall, s.chips),
      canCheck: toCall === 0,
      canCall: toCall > 0,
      canBet,
      betTo: Math.min(this.currentBet + this.betSize(), s.bet + s.chips),
      betIsRaise: this.currentBet > 0,
    };
  }

  /** O jogador da vez age. Retorna o que aconteceu. */
  act(kind: ActionKind): ActionEvent {
    const i = this.turn;
    const s = this.seats[i];
    const l = this.legal(i);
    let amount = 0;
    let real: ActionKind = kind;
    if (kind === 'fold' && l.canCheck) real = 'check'; // não precisa desistir de graça
    if (real === 'fold') s.folded = true;
    else if (real === 'check' || real === 'call') {
      real = l.canCheck ? 'check' : 'call';
      amount = this.put(i, l.toCall);
    } else {
      if (!l.canBet) {
        real = l.canCheck ? 'check' : 'call';
        amount = this.put(i, l.toCall);
      } else {
        real = l.betIsRaise ? 'raise' : 'bet';
        amount = this.put(i, l.betTo - s.bet);
        if (s.bet > this.currentBet) {
          this.currentBet = s.bet;
          this.raises++;
          for (const o of this.seats) if (o !== s) o.acted = false;
        }
      }
    }
    s.acted = true;
    const ev: ActionEvent = { seat: i, kind: real, amount, to: s.bet };
    this.afterAction();
    return ev;
  }

  private afterAction(): void {
    const live = this.live();
    if (live.length === 1) {
      this.finish(false);
      return;
    }
    const pending = this.seats.some((s) => this.canAct(s) && (!s.acted || s.bet < this.currentBet));
    if (pending) {
      this.turn = this.next(this.turn, (s) => this.canAct(s) && (!s.acted || s.bet < this.currentBet));
      return;
    }
    this.nextStreet();
  }

  private nextStreet(): void {
    for (const s of this.seats) {
      s.bet = 0;
      s.acted = false;
    }
    this.currentBet = 0;
    this.raises = 0;
    if (this.street === 'preflop') {
      this.street = 'flop';
      this.board.push(this.deck.pop()!, this.deck.pop()!, this.deck.pop()!);
    } else if (this.street === 'flop') {
      this.street = 'turn';
      this.board.push(this.deck.pop()!);
    } else if (this.street === 'turn') {
      this.street = 'river';
      this.board.push(this.deck.pop()!);
    } else {
      this.finish(true);
      return;
    }
    this.turn = this.next(this.dealer, this.canAct);
    this.skipIfNobodyCanAct();
  }

  /** Se só um (ou nenhum) pode apostar, abre o resto da mesa direto. */
  private skipIfNobodyCanAct(): void {
    const actors = this.seats.filter(this.canAct);
    const facing = actors.filter((s) => s.bet < this.currentBet);
    if (actors.length >= 2 || facing.length > 0) return;
    while (this.board.length < 5) this.board.push(this.deck.pop()!);
    this.finish(true);
  }

  /** Divide o pote (com potes paralelos quando alguém está all-in). */
  private finish(showdown: boolean): void {
    this.street = 'showdown';
    this.turn = -1;
    this.showdown = showdown;
    const won = new Map<number, number>();
    const values = new Map<number, HandValue>();
    if (showdown) for (const i of this.live()) values.set(i, evaluate([...this.seats[i].hole, ...this.board]));

    const levels = [...new Set(this.seats.map((s) => s.total).filter((t) => t > 0))].sort((a, b) => a - b);
    let prev = 0;
    for (const lv of levels) {
      const contributors = this.seats.filter((s) => s.total >= lv).length;
      const potPart = (lv - prev) * contributors;
      let eligible = this.live().filter((i) => this.seats[i].total >= lv);
      prev = lv;
      if (potPart <= 0) continue;
      // sobra de quem desistiu depois de pôr mais que todos: vai para quem pôs mais entre os vivos
      if (!eligible.length) {
        const maxTotal = Math.max(...this.live().map((i) => this.seats[i].total));
        eligible = this.live().filter((i) => this.seats[i].total === maxTotal);
      }
      let best = -1;
      let champs: number[] = [];
      for (const i of eligible) {
        const v = showdown ? values.get(i)!.score : 0;
        if (v > best) {
          best = v;
          champs = [i];
        } else if (v === best) champs.push(i);
      }
      const share = Math.floor(potPart / champs.length);
      let rest = potPart - share * champs.length;
      for (const i of champs) {
        const extra = rest > 0 ? 1 : 0;
        rest -= extra;
        won.set(i, (won.get(i) ?? 0) + share + extra);
      }
    }
    for (const [i, amt] of won) this.seats[i].chips += amt;
    this.winners = [...won.entries()]
      .map(([seat, amount]) => ({ seat, amount, hand: showdown ? values.get(seat) : undefined }))
      .sort((a, b) => b.amount - a.amount);
    this.street = 'done';
  }
}
