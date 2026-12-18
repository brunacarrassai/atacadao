import type { CharacterId } from '../data/characters';
import { FRIEND_DEFS } from '../data/friendship';
import { TITO_LINES, TITO_STEPS } from '../data/titoRomance';
import { toast } from '../events';
import { isGrenalDay } from '../data/grenal';
import type { GameContext } from '../GameContext';
import { protagonist } from '../protagonist';
import { sfx } from '../audio/AudioEngine';

const BASE_ROLE = FRIEND_DEFS.tito.role;

export const isDatingTito = (ctx: GameContext): boolean => !!ctx.world.flags.titoDating;

/** Cargo do Tito no painel de colegas (muda quando namora a Vivi). */
export function applyTitoRole(ctx: GameContext): void {
  FRIEND_DEFS.tito.role = isDatingTito(ctx) && protagonist() === 'vivi' ? TITO_LINES.role : BASE_ROLE;
}

/**
 * O Tito gosta da Vivi: cenas ao conversar com ele, uma por dia, conforme
 * os corações. Na declaração a Vivi escolhe; no dia seguinte, o encontro.
 */
export class TitoRomance {
  constructor(
    private readonly ctx: GameContext,
    /** Corações em cima do Tito e da Vivi. */
    private readonly hearts: () => void,
  ) {
    applyTitoRole(ctx);
  }

  async talk(id: CharacterId): Promise<boolean> {
    if (id !== 'tito' || protagonist() !== 'vivi') return false;
    const { ctx } = this;
    const f = ctx.world.flags;
    const day = ctx.time.day;
    if (f.brunaDating) {
      if (!f.titoTakenSeen && Number(f.titoStep ?? 0) >= 1) {
        f.titoTakenSeen = true;
        await ctx.dialogue.play(TITO_LINES.taken);
        return true;
      }
      return false;
    }
    const step = Number(f.titoStep ?? 0);
    // uma cena por dia
    if (f.titoStepDay === day) return this.datingIdle();
    const next = TITO_STEPS[step];
    if (!next) return this.datingIdle();
    if (day < 2 || ctx.friendship.hearts('tito') < next.hearts || ctx.time.minutes < (next.from ?? 0)) return this.datingIdle();
    // o encontro só no dia seguinte à declaração aceita
    if (next.id === 'encontro' && (!f.titoDating || Number(f.titoDatingDay ?? day) >= day)) return this.datingIdle();

    await ctx.dialogue.play(next.lines);
    if (next.id === 'cafe') ctx.stats.changeEnergy(15);
    if (next.id === 'grenal') {
      const pick = await ctx.dialogue.choose({ speaker: 'vivi', prompt: 'Gremista vendo Gre-Nal do lado de um colorado...', options: TITO_LINES.grenalChoice });
      await ctx.dialogue.play(pick === 0 ? TITO_LINES.grenalA : TITO_LINES.grenalB);
    }
    if (next.id === 'declaracao') {
      const pick = await ctx.dialogue.choose({ speaker: 'vivi', prompt: 'O Tito está esperando a resposta...', options: TITO_LINES.confessChoice, cancel: 1 });
      if (pick !== 0) {
        await ctx.dialogue.play(TITO_LINES.wait);
        f.titoStepDay = day; // pergunta de novo outro dia
        return true;
      }
      await ctx.dialogue.play(TITO_LINES.accept);
      f.titoDating = true;
      f.titoDatingDay = day;
      applyTitoRole(ctx);
      ctx.friendship.add('tito', 15);
      sfx('fanfare');
      this.hearts();
      toast('Você e o Tito estão namorando!', 'icon_heart');
    }
    if (next.id === 'encontro') {
      this.hearts();
      sfx('heartUp');
    }
    f.titoStep = step + 1;
    f.titoStepDay = day;
    toast(`Cochilo do coração: ${next.title} (${step + 1}/${TITO_STEPS.length})`, 'icon_heart');
    return true;
  }

  /** Namorando: falas de casal (em rodízio). */
  private async datingIdle(): Promise<boolean> {
    const { ctx } = this;
    const f = ctx.world.flags;
    if (!f.titoDating || f.titoDatingDay === ctx.time.day) return false;
    if (isGrenalDay(ctx.time.day) && f.titoGrenalDay !== ctx.time.day) {
      f.titoGrenalDay = ctx.time.day;
      await ctx.dialogue.play(TITO_LINES.grenalPre);
      return true;
    }
    const i = Number(f.titoDatingIdle ?? 0);
    f.titoDatingIdle = (i + 1) % TITO_LINES.dating.length;
    await ctx.dialogue.play(TITO_LINES.dating[i % TITO_LINES.dating.length]);
    return true;
  }
}
