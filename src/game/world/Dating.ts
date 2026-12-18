import { TITO_LINES } from '../data/titoRomance';
import { sfx } from '../audio/AudioEngine';
import { CHARACTERS, type CharacterId } from '../data/characters';
import { DATING } from '../data/dating';
import type { DialogueLine } from '../data/dialogues';
import { FRIEND_DEFS, MAX_HEARTS } from '../data/friendship';
import { COUPLE_ROLES } from '../data/romance';
import { toast } from '../events';
import type { GameContext } from '../GameContext';
import { protagonist } from '../protagonist';

/**
 * Namoro com a Bruna (para qualquer protagonista). Com 5 corações, entregar
 * o buquê da banca da Lui começa o namoro. Se a Vivi joga e a história do
 * Dorval com a Bruna já terminou em namoro, a Bruna recusa com carinho.
 */

/** Cargos originais (antes de qualquer namoro). */
const BASE_ROLES = { dorval: FRIEND_DEFS.dorval.role, bruna: FRIEND_DEFS.bruna.role };

export function isDatingBruna(ctx: GameContext): boolean {
  return !!ctx.world.flags.brunaDating;
}

/** A Bruna já está com o Dorval (NPC)? Só acontece quando a Vivi joga. */
function brunaTaken(ctx: GameContext): boolean {
  return protagonist() === 'vivi' && !!ctx.world.flags.dorvalBrunaCouple && !isDatingBruna(ctx);
}

/** Atualiza os cargos no painel de Colegas conforme os namoros. */
export function applyRoles(ctx: GameContext): void {
  FRIEND_DEFS.dorval.role = BASE_ROLES.dorval;
  FRIEND_DEFS.bruna.role = BASE_ROLES.bruna;
  if (isDatingBruna(ctx)) FRIEND_DEFS.bruna.role = DATING.roles[protagonist()];
  else if (brunaTaken(ctx)) {
    FRIEND_DEFS.dorval.role = COUPLE_ROLES.dorval;
    FRIEND_DEFS.bruna.role = COUPLE_ROLES.bruna;
  }
}

/** Entregar o buquê para alguém. Retorna true se tratou a conversa. */
export async function giveBouquet(ctx: GameContext, to: CharacterId): Promise<void> {
  if (to !== 'bruna') {
    await ctx.dialogue.play(DATING.bouquetOther(CHARACTERS[to].name));
    return;
  }
  if (isDatingBruna(ctx)) {
    // já namorando: vira só um presente carinhoso
    await ctx.dialogue.play([{ speaker: 'bruna', text: 'Mais flores? Assim a placa vai ficar com ciúme.', expression: 'love' }]);
    ctx.inventory.remove('buque');
    ctx.friendship.add('bruna', 10);
    return;
  }
  if (brunaTaken(ctx)) {
    await ctx.dialogue.play(DATING.bouquetTaken);
    return;
  }
  if (ctx.world.flags.titoDating && protagonist() === 'vivi') {
    await ctx.dialogue.play(TITO_LINES.bouquetBlocked);
    return;
  }
  if (ctx.friendship.hearts('bruna') < MAX_HEARTS) {
    await ctx.dialogue.play(DATING.bouquetTooEarly);
    return;
  }
  await ctx.dialogue.play(DATING.accept[protagonist()]);
  ctx.inventory.remove('buque');
  const f = ctx.world.flags;
  f.brunaDating = true;
  f.brunaDatingDay = ctx.time.day;
  applyRoles(ctx);
  sfx('fanfare');
  toast(`Você e a Bruna estão namorando!`, 'icon_heart');
}

/** Falas da Bruna enquanto namora o protagonista (ou null se não namora). */
export function brunaDatingLines(ctx: GameContext): DialogueLine[] | null {
  if (!isDatingBruna(ctx)) return null;
  const f = ctx.world.flags;
  const p = protagonist();
  // primeiro encontro: no dia seguinte ao buquê
  if (!f.brunaDateSeen && ctx.time.day > Number(f.brunaDatingDay ?? 0)) {
    f.brunaDateSeen = true;
    ctx.friendship.add('bruna', 10);
    return DATING.date[p];
  }
  const list = DATING.idle[p];
  const i = Number(f.brunaDatingIdle ?? 0);
  f.brunaDatingIdle = (i + 1) % list.length;
  return list[i % list.length];
}

/** Aviso único quando a Bruna chega a 5 corações. */
export function maybeHintBouquet(ctx: GameContext): void {
  const f = ctx.world.flags;
  if (f.bouquetHint || isDatingBruna(ctx) || brunaTaken(ctx)) return;
  if (ctx.friendship.hearts('bruna') < MAX_HEARTS) return;
  f.bouquetHint = true;
  toast(DATING.hintToast, 'icon_buque');
}
