import { CHARACTERS, type CharacterId } from '../data/characters';
import { fightForDay, type Fight } from '../data/briga';
import { toast } from '../events';
import type { GameContext } from '../GameContext';
import { FriendshipSystem } from '../systems/FriendshipSystem';

const SIDE_PTS = 10;
const LOSE_PTS = -8;
const PEACE_PTS = 12;

/** Briga da firma do dia: ouvir os lados, dar razão ou fazer as pazes. */
export class Briga {
  constructor(private readonly ctx: GameContext) {}

  private get fight(): Fight | null {
    return fightForDay(this.ctx.time.day);
  }

  private key(f: Fight, k: string): string {
    return `briga_${f.id}_${k}`;
  }

  /** Já resolvida hoje? */
  private resolved(f: Fight): boolean {
    return this.ctx.world.flags[this.key(f, 'fim')] === this.ctx.time.day;
  }

  get active(): Fight | null {
    const f = this.fight;
    return f && !this.resolved(f) ? f : null;
  }

  /** Balão de quem está brigado. */
  chant(id: CharacterId): string | null {
    const f = this.active;
    const list = f?.sulk[id];
    if (!list || Math.random() < 0.4) return null;
    return list[Math.floor(Math.random() * list.length)];
  }

  /** Conversa com alguém da briga. Retorna true se a briga cuidou da conversa. */
  async talk(id: CharacterId): Promise<boolean> {
    const f = this.active;
    if (!f || (id !== f.a && id !== f.b)) return false;
    const { ctx } = this;
    const flags = ctx.world.flags;
    const day = ctx.time.day;
    const heardKey = this.key(f, `ouviu_${id}`);
    if (flags[heardKey] !== day) {
      flags[heardKey] = day;
      await ctx.dialogue.play(id === f.a ? f.sideA : f.sideB);
    } else {
      await ctx.dialogue.play([{ speaker: id, text: 'E aí, vai me dar razão ou não?', expression: 'neutral' }]);
    }
    const nameA = CHARACTERS[f.a].name;
    const nameB = CHARACTERS[f.b].name;
    const heardBoth = flags[this.key(f, `ouviu_${f.a}`)] === day && flags[this.key(f, `ouviu_${f.b}`)] === day;
    const other = id === f.a ? f.b : f.a;
    const options = heardBoth
      ? [`${nameA} tem razão`, `${nameB} tem razão`, 'Os dois têm culpa: façam as pazes', 'Não vou me meter']
      : [`Você tem razão, ${CHARACTERS[id].name}`, `Vou ouvir ${CHARACTERS[other].name} antes`, 'Não vou me meter'];
    const pick = await ctx.dialogue.choose({ speaker: 'vivi', prompt: `${nameA} x ${nameB}: e aí?`, options });
    if (heardBoth) {
      if (pick === 0) await this.side(f, f.a);
      else if (pick === 1) await this.side(f, f.b);
      else if (pick === 2) await this.peace(f);
      else await ctx.dialogue.play([{ speaker: 'vivi', text: 'Eu sou a Suíça. Neutra. Tchau.', expression: 'neutral' }]);
    } else if (pick === 0) await this.side(f, id);
    else if (pick === 1)
      await ctx.dialogue.play([{ speaker: 'vivi', text: `Deixa eu ouvir ${CHARACTERS[other].name} também. Justiça é justiça.`, expression: 'neutral' }]);
    else await ctx.dialogue.play([{ speaker: 'vivi', text: 'Melhor não me meter nisso...', expression: 'surprised' }]);
    return true;
  }

  private async side(f: Fight, winner: CharacterId): Promise<void> {
    const loser = winner === f.a ? f.b : f.a;
    await this.ctx.dialogue.play(winner === f.a ? f.winA : f.winB);
    this.finish(f);
    this.friend(winner, SIDE_PTS);
    this.friend(loser, LOSE_PTS);
    toast(`${CHARACTERS[loser].name} ficou chateado(a) com você.`);
  }

  private async peace(f: Fight): Promise<void> {
    await this.ctx.dialogue.play(f.peace);
    this.finish(f);
    this.friend(f.a, PEACE_PTS);
    this.friend(f.b, PEACE_PTS);
    toast('Paz na firma!', 'icon_heart');
  }

  private finish(f: Fight): void {
    this.ctx.world.flags[this.key(f, 'fim')] = this.ctx.time.day;
  }

  private friend(id: CharacterId, pts: number): void {
    if (FriendshipSystem.isFriend(id)) this.ctx.friendship.add(id, pts);
  }
}
