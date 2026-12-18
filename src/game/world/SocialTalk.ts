import type Phaser from 'phaser';
import { CHARACTERS } from '../data/characters';
import { DIALOGUES } from '../data/dialogues';
import { ITEMS } from '../data/items';
import { FRIEND_DEFS, FRIENDSHIP_GAIN } from '../data/friendship';
import type { CharacterId } from '../data/characters';
import type { Player } from '../entities/Player';
import { toast } from '../events';
import type { GameContext } from '../GameContext';
import { FriendshipSystem } from '../systems/FriendshipSystem';
import { emitGiftGiven } from './GiftEffects';
import { giveBouquet } from './Dating';

/** Qualquer personagem com quem dá pra conversar (NPC parado ou que perambula). */
export interface Talker {
  readonly characterId: CharacterId;
  x: number;
  y: number;
  displayHeight: number;
  area: Phaser.Geom.Rectangle;
  startTalk(towards: { x: number; y: number }): void;
  endTalk(): void;
  /** Fora do lugar de sempre (não dá pra conversar ali). */
  away?: boolean;
}

/** Topo visível do personagem (o Calebe é baixinho dentro de um quadro alto). */
export function talkerTop(t: Pick<Talker, 'characterId' | 'y' | 'displayHeight'>): number {
  return t.y - (t.characterId === 'calebe' ? 26 : t.displayHeight);
}

/** Texto do aviso de interação: "Dar Sketchbook para Ruiva" quando o item selecionado é presente aceito. */
export function talkLabel(ctx: GameContext, id: CharacterId, fallback: string): string {
  if (!FriendshipSystem.isFriend(id)) return fallback;
  const sel = ctx.inventory.selectedItem;
  if (!sel) return fallback;
  const def = FRIEND_DEFS[id];
  const name = CHARACTERS[id].name;
  if (sel === 'buque' && id === 'bruna') return `Entregar o buquê para ${name}`;
  if (def.favorite?.item === sel) return `Dar ${ITEMS[sel].name.toLowerCase()} para ${name}`;
  if (sel === 'cafe_viagem' && !def.noCoffee) return `Dar café para ${name}`;
  return fallback;
}

export interface SocialDeps {
  ctx: GameContext;
  npc: Talker;
  player: Player;
}

/**
 * Envolve qualquer conversa com um colega no sistema de amizade:
 * entrega de café, histórias liberadas pelos corações e pontos da
 * conversa do dia. `priority` = a conversa tem algo de missão que não
 * pode ser atrasado (nesse caso presente e história ficam para depois).
 */
export const socialHooks: { before: ((id: CharacterId) => Promise<boolean>)[] } = { before: [] };

export async function socialTalk(d: SocialDeps, normal: () => Promise<void>, priority = false): Promise<void> {
  const { ctx, npc, player } = d;
  const id = npc.characterId;
  // missão "Conheça seus colegas"
  ctx.world.flags[`conheceu_${id}`] = true;
  if (!FriendshipSystem.isFriend(id)) {
    for (const h of socialHooks.before) if (await h(id)) return;
    await normal();
    return;
  }
  const fr = ctx.friendship;
  const day = ctx.time.day;
  const def = FRIEND_DEFS[id];
  npc.startTalk(player);
  player.faceTowards(npc.x, npc.y);

  try {
    // missões dos colegas passam na frente de presentes e histórias
    if (!priority) {
      for (const h of socialHooks.before) {
        if (await h(id)) {
          fr.registerDailyTalk(id, day, FRIENDSHIP_GAIN.dailyTalk);
          return;
        }
      }
    }
    // o presente é o item SELECIONADO na barra (teclas 1-6 / rodinha do mouse)
    const sel = ctx.inventory.selectedItem;
    const fav = def.favorite;
    // 0) buquê: com a Bruna pode começar o namoro; com os outros, só um sorriso
    if (!priority && sel === 'buque' && id !== 'calebe') {
      await giveBouquet(ctx, id);
      fr.registerDailyTalk(id, day, FRIENDSHIP_GAIN.dailyTalk);
      return;
    }
    // 1) presente favorito (vale muito mais; um por dia, separado do café)
    if (!priority && fav && sel === fav.item) {
      if (fr.canGiftFavorite(id, day)) {
        await ctx.dialogue.play([...DIALOGUES.giveItem(ITEMS[fav.item].name), ...fav.lines]);
        ctx.inventory.remove(fav.item);
        fr.registerFavorite(id, day, FRIENDSHIP_GAIN.favorite);
        emitGiftGiven(id, fav.item, day);
        toast(`Presente favorito! ${CHARACTERS[id].name} amou.`, 'icon_heart');
      } else {
        await ctx.dialogue.play(DIALOGUES.favoriteRepeat(CHARACTERS[id].name, ITEMS[fav.item].name));
      }
      fr.registerDailyTalk(id, day, FRIENDSHIP_GAIN.dailyTalk);
      return;
    }
    // 2) café para viagem (presente comum)
    if (!priority && sel === 'cafe_viagem' && !def.noCoffee) {
      if (fr.canGift(id, day)) {
        await ctx.dialogue.play([...DIALOGUES.giveItem(ITEMS.cafe_viagem.name), ...def.gift]);
        ctx.inventory.remove('cafe_viagem');
        fr.registerGift(id, day, FRIENDSHIP_GAIN.gift);
      } else {
        await ctx.dialogue.play(def.giftRepeat);
      }
      fr.registerDailyTalk(id, day, FRIENDSHIP_GAIN.dailyTalk);
      return;
    }
    if (!priority && sel === 'cafe_viagem' && def.noCoffee) {
      // café não é coisa de cachorro: ele recusa e a Vivi continua com o copo
      await ctx.dialogue.play(def.noCoffee);
      fr.registerDailyTalk(id, day, FRIENDSHIP_GAIN.dailyTalk);
      return;
    }

    const event = priority ? null : fr.pendingEvent(id);
    if (event) {
      await ctx.dialogue.play(event.lines);
      fr.markSeen(id, event.id);
      toast(`História vista: ${event.title}`, 'icon_heart');
      fr.registerDailyTalk(id, day, FRIENDSHIP_GAIN.dailyTalk);
      return;
    }

    await normal();
    fr.registerDailyTalk(id, day, FRIENDSHIP_GAIN.dailyTalk);
  } finally {
    npc.endTalk();
  }
}
