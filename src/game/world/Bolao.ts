import Phaser from 'phaser';
import { TILE } from '../constants';
import { CHARACTERS, type CharacterId } from '../data/characters';
import { grenalWinner, isGrenalDay, scoreLabel } from '../data/grenal';
import { isFriday } from '../data/javas';
import { EventBus, GameEvents, toast } from '../events';
import type { GameContext } from '../GameContext';
import type { InteractionSystem } from '../systems/InteractionSystem';
import { formatMoney } from '../systems/StatsSystem';
import { zapEvent } from './Zap';
import { sfx } from '../audio/AudioEngine';
import { makeTexture } from '../art/Painter';

/**
 * Bolão da firma (planilha do Gio, na parede ao lado do mural).
 * - Gre-Nal: no dia do jogo, até 17:00 (Grêmio / empate / Inter).
 * - Sinuca: toda sexta, Keila x Luiz no Javas (sai no fim da noite).
 * - Pôquer do almoço: todo dia até 12:00, quem leva o pote (sai às 14:00).
 */
type Kind = 'grenal' | 'sinuca' | 'poker';

interface Market {
  kind: Kind;
  title: string;
  options: string[];
  /** Quanto paga cada opção (multiplica a aposta). */
  odds: number[];
  /** Até quando dá pra apostar (minutos do dia). */
  closes: number;
  /** Quando sai o resultado (minutos do dia; 24h = fim do dia). */
  settles: number;
  winner: (day: number) => number;
  result: (day: number) => string;
}

const POKER_PLAYERS: CharacterId[] = ['thiago', 'brayan', 'luiz', 'alano'];
const POOL_PLAYERS: CharacterId[] = ['keila', 'luiz'];
const AMOUNTS = [500, 1000];

/** Sorteio fixo por dia (o mesmo resultado se recarregar o save). */
function seeded(day: number, salt: number, n: number): number {
  let t = (day * 2654435761 + salt * 97) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return (((t ^ (t >>> 14)) >>> 0) % 1000) % n;
}

const name = (id: CharacterId) => CHARACTERS[id].name;

const MARKETS: Record<Kind, Market> = {
  grenal: {
    kind: 'grenal',
    title: 'Gre-Nal de hoje',
    options: ['Grêmio', 'Empate', 'Inter'],
    odds: [2, 3, 2],
    closes: 17 * 60,
    settles: 17 * 60,
    winner: (day) => ({ gremio: 0, empate: 1, inter: 2 })[grenalWinner(day)],
    result: (day) => scoreLabel(day),
  },
  sinuca: {
    kind: 'sinuca',
    title: 'Sinuca no Javas: Keila x Luiz',
    options: POOL_PLAYERS.map(name),
    odds: [2, 2],
    closes: 23 * 60,
    settles: 24 * 60,
    winner: (day) => seeded(day, 7, 2),
    result: (day) => `${name(POOL_PLAYERS[seeded(day, 7, 2)])} ganhou a sinuca`,
  },
  poker: {
    kind: 'poker',
    title: 'Pôquer do almoço: quem leva o pote?',
    options: POKER_PLAYERS.map(name),
    odds: [3, 3, 3, 3],
    closes: 12 * 60,
    settles: 14 * 60,
    winner: (day) => seeded(day, 13, POKER_PLAYERS.length),
    result: (day) => `${name(POKER_PLAYERS[seeded(day, 13, POKER_PLAYERS.length)])} levou o pote do pôquer`,
  },
};

const KINDS: Kind[] = ['grenal', 'sinuca', 'poker'];

const isOpenDay = (k: Kind, day: number) => (k === 'grenal' ? isGrenalDay(day) : k === 'sinuca' ? isFriday(day) : true);

interface Bet {
  day: number;
  pick: number;
  amount: number;
}

export class Bolao {
  constructor(
    scene: Phaser.Scene,
    private readonly ctx: GameContext,
    interactions: InteractionSystem,
  ) {
    // planilha pendurada na parede, ao lado do mural
    makeTexture(scene, 'bolao_sheet', 16, 18, (p) => {
      p.rect(0, 0, 16, 18, '#3a2416');
      p.rect(1, 1, 14, 16, '#f4efe0');
      p.rect(1, 1, 14, 3, '#2a7a3a');
      for (let y = 6; y < 16; y += 3) {
        p.rect(3, y, 10, 1, '#9aa0b0');
        p.rect(7, y - 1, 1, 3, '#c0c4d0');
      }
      p.rect(7, 0, 2, 2, '#d8302a'); // tachinha
    });
    const x = 15 * TILE + TILE;
    const y = 2 * TILE - 4;
    scene.add.image(x, y, 'bolao_sheet').setOrigin(0.5, 1).setDepth(y - 30);
    interactions.register({
      id: 'bolao',
      area: new Phaser.Geom.Rectangle(15 * TILE + 4, 2 * TILE, TILE * 2 - 8, 10),
      label: () => (this.openMarkets().length ? 'Planilha do bolão (aberto!)' : 'Planilha do bolão'),
      anchor: () => ({ x, y: y - 20 }),
      onInteract: () => void this.open(),
    });
  }

  private key(k: Kind): string {
    return `bolao_${k}`;
  }

  private bet(k: Kind): Bet | null {
    const f = this.ctx.world.flags;
    const day = f[`${this.key(k)}_dia`];
    if (typeof day !== 'number') return null;
    return { day, pick: Number(f[`${this.key(k)}_escolha`] ?? 0), amount: Number(f[`${this.key(k)}_valor`] ?? 0) };
  }

  private setBet(k: Kind, b: Bet): void {
    const f = this.ctx.world.flags;
    f[`${this.key(k)}_dia`] = b.day;
    f[`${this.key(k)}_escolha`] = b.pick;
    f[`${this.key(k)}_valor`] = b.amount;
  }

  private openMarkets(): Market[] {
    const { day, minutes } = this.ctx.time;
    return KINDS.filter((k) => isOpenDay(k, day) && minutes < MARKETS[k].closes && this.bet(k)?.day !== day).map((k) => MARKETS[k]);
  }

  private async open(): Promise<void> {
    const { ctx } = this;
    const open = this.openMarkets();
    const mine = KINDS.map((k) => [k, this.bet(k)] as const).filter(([, b]) => b && b.day === ctx.time.day);
    if (!open.length) {
      const lines = mine.length
        ? mine.map(([k, b]) => `${MARKETS[k].title}: ${MARKETS[k].options[b!.pick]} (${formatMoney(b!.amount)})`).join(' · ')
        : 'Nada aberto agora. Pôquer do almoço: até 12:00. Sinuca: sextas. Gre-Nal: no dia do jogo, até 17:00.';
      await ctx.dialogue.play([{ speaker: 'gio', text: mine.length ? `Suas apostas de hoje: ${lines}` : lines, expression: 'neutral' }]);
      return;
    }
    const which = await ctx.dialogue.choose({
      speaker: 'gio',
      prompt: 'Bolão da firma! Aposta em quê? (resultado sai no mesmo dia)',
      options: [...open.map((m) => m.title), 'Agora não'],
    });
    const m = open[which];
    if (!m) return;
    const pick = await ctx.dialogue.choose({
      speaker: 'gio',
      prompt: `${m.title}. Quem você acha?`,
      options: [...m.options.map((o, i) => `${o} (paga ${m.odds[i]}x)`), 'Desistir'],
    });
    if (pick >= m.options.length) return;
    const how = await ctx.dialogue.choose({
      speaker: 'gio',
      prompt: `Quanto vai no ${m.options[pick]}?`,
      options: [...AMOUNTS.map(formatMoney), 'Desistir'],
    });
    const amount = AMOUNTS[how];
    if (!amount) return;
    if (!ctx.stats.trySpend(amount)) {
      await ctx.dialogue.play([{ speaker: 'gio', text: 'Sem grana, sem bolão. Regra da casa.', expression: 'surprised' }]);
      return;
    }
    this.setBet(m.kind, { day: ctx.time.day, pick, amount });
    sfx('coin');
    await ctx.dialogue.play([
      { speaker: 'gio', text: `Anotado: ${formatMoney(amount)} no ${m.options[pick]}. Se der certo, leva ${formatMoney(amount * m.odds[pick])}.`, expression: 'happy' },
    ]);
  }

  /** Paga ou recolhe as apostas cujo resultado já saiu. `endOfDay` fecha tudo do dia. */
  settle(endOfDay = false): void {
    const { day, minutes } = this.ctx.time;
    for (const k of KINDS) {
      const b = this.bet(k);
      if (!b || b.amount <= 0) continue;
      const m = MARKETS[k];
      const due = b.day < day || endOfDay || minutes >= m.settles;
      if (!due) continue;
      const won = m.winner(b.day) === b.pick;
      const prize = b.amount * m.odds[b.pick];
      if (won) {
        this.ctx.stats.addMoney(prize);
        EventBus.emit(GameEvents.MissionSignal, 'bolao');
        zapEvent(this.ctx, 'bolao_ganhou');
      }
      sfx(won ? 'fanfare' : 'paper');
      toast(won ? `Bolão: ${m.result(b.day)}! Você ganhou ${formatMoney(prize)}!` : `Bolão: ${m.result(b.day)}. Perdeu ${formatMoney(b.amount)}.`);
      // marca como pago (mantém o dia pra não deixar apostar de novo)
      this.setBet(k, { ...b, amount: 0 });
    }
  }
}
