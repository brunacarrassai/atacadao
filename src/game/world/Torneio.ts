import { CHARACTERS, type CharacterId } from '../data/characters';
import {
  bracketText,
  opponentFor,
  ROUND_NAMES,
  TOURNEY_FEE,
  TOURNEY_LINES,
  TOURNEY_NOISE,
  TOURNEY_PRIZE,
  TOURNEY_SECOND,
} from '../data/torneio';
import { toast } from '../events';
import type { GameContext } from '../GameContext';
import type { PoolResult, PoolSceneData } from '../minigames/PoolScene';
import { FriendshipSystem } from '../systems/FriendshipSystem';
import { formatMoney } from '../systems/StatsSystem';
import { zapEvent } from './Zap';
import { sfx } from '../audio/AudioEngine';
import { protagonist } from '../protagonist';

/** Feminino pra Vivi, masculino pro Dorval. */
const g = (fem: string, masc: string): string => (protagonist() === 'vivi' ? fem : masc);

/**
 * Campeonato de sinuca do Javas. Flags (só números):
 *  torneioDia   = sexta em que a Vivi se inscreveu
 *  torneioRodada = 0 quartas, 1 semi, 2 final, 3 campeã
 *  torneioFora  = sexta em que ela foi eliminada
 *  torneioTitulos = quantos campeonatos ganhou
 */
export class Torneio {
  constructor(
    private readonly ctx: GameContext,
    private readonly open: (data: PoolSceneData) => void,
    private readonly save: () => void,
  ) {}

  private get f() {
    return this.ctx.world.flags;
  }

  private get day(): number {
    return this.ctx.time.day;
  }

  private get joined(): boolean {
    return this.f.torneioDia === this.day;
  }

  private get round(): number {
    return Number(this.f.torneioRodada ?? 0);
  }

  label(): string {
    if (!this.joined) return `Campeonato de sinuca (inscrição ${formatMoney(TOURNEY_FEE)})`;
    if (this.f.torneioFora === this.day) return `Campeonato de sinuca (${g('eliminada', 'eliminado')})`;
    if (this.round >= 3) return `Campeonato de sinuca (${g('campeã', 'campeão')}!)`;
    return `Campeonato: jogar ${ROUND_NAMES[this.round].toLowerCase()}`;
  }

  async interact(): Promise<void> {
    const { ctx } = this;
    if (this.f.torneioFora === this.day) {
      await ctx.dialogue.play(TOURNEY_LINES.out);
      return;
    }
    if (this.joined && this.round >= 3) {
      await ctx.dialogue.play(TOURNEY_LINES.champToday);
      return;
    }
    if (!this.joined) {
      await ctx.dialogue.play(TOURNEY_LINES.sign);
      const names = (id: CharacterId) => (id === 'vivi' ? 'Você' : CHARACTERS[id].name);
      const pick = await ctx.dialogue.choose({
        speaker: 'luiz',
        prompt: bracketText(this.day, names),
        options: [`Me inscrever (${formatMoney(TOURNEY_FEE)})`, 'Só olhar'],
        cancel: 1,
      });
      if (pick !== 0) return;
      if (!ctx.stats.trySpend(TOURNEY_FEE)) {
        await ctx.dialogue.play(TOURNEY_LINES.noMoney);
        return;
      }
      sfx('coin');
      this.f.torneioDia = this.day;
      this.f.torneioRodada = 0;
      toast(`${g('Inscrita', 'Inscrito')} no campeonato de sinuca!`);
      this.save();
    }
    const opp = opponentFor(this.day, this.round);
    await ctx.dialogue.play(TOURNEY_LINES.round(ROUND_NAMES[this.round], CHARACTERS[opp].name));
    this.open({
      opponent: opp,
      bet: 0,
      noise: TOURNEY_NOISE[this.round],
      title: `Campeonato · ${ROUND_NAMES[this.round]}`,
      tournament: true,
    });
  }

  /** Volta de uma partida do campeonato. */
  async result(res: PoolResult): Promise<void> {
    const { ctx } = this;
    const name = CHARACTERS[res.opponent].name;
    if (!res.won) {
      this.f.torneioFora = this.day;
      if (res.won === null) await ctx.dialogue.play(TOURNEY_LINES.wo(name));
      else await ctx.dialogue.play(TOURNEY_LINES.lose(res.opponent));
      if (this.round === 2) {
        ctx.stats.addMoney(TOURNEY_SECOND);
        await ctx.dialogue.play(TOURNEY_LINES.vice);
        toast(`${g('Vice-campeã', 'Vice-campeão')}! +${formatMoney(TOURNEY_SECOND)}`);
      } else toast(`${g('Eliminada', 'Eliminado')} nas ${ROUND_NAMES[this.round].toLowerCase()}.`);
      this.save();
      return;
    }
    if (FriendshipSystem.isFriend(res.opponent)) ctx.friendship.add(res.opponent, 5);
    const next = this.round + 1;
    this.f.torneioRodada = next;
    if (next >= 3) {
      this.f.torneioTitulos = Number(this.f.torneioTitulos ?? 0) + 1;
      zapEvent(ctx, 'torneio_campea');
      ctx.stats.addMoney(TOURNEY_PRIZE);
      sfx('fanfare');
      await ctx.dialogue.play(TOURNEY_LINES.champion);
      toast(`${g('Campeã', 'Campeão')} do Javas! +${formatMoney(TOURNEY_PRIZE)}`, 'icon_heart');
    } else {
      await ctx.dialogue.play(TOURNEY_LINES.win(res.opponent));
      toast(`Passou! Próxima: ${ROUND_NAMES[next].toLowerCase()} contra ${CHARACTERS[opponentFor(this.day, next)].name}.`);
    }
    this.save();
  }
}
