import { CHARACTERS, type CharacterId } from '../data/characters';
import { CATCHPHRASE_TALK_CHANCE, randomCatchphrase } from '../data/catchphrases';
import { DIALOGUES, type DialogueLine } from '../data/dialogues';
import { MAX_BOXES_CARRIED } from '../data/items';
import type { Player } from '../entities/Player';
import type { GameContext } from '../GameContext';
import type { InteractionSystem } from '../systems/InteractionSystem';
import { socialTalk, talkerTop, talkLabel, type Talker } from './SocialTalk';
import { sfx } from '../audio/AudioEngine';
import { BRUNA_CRUSH_IDLE, COUPLE_IDLE } from '../data/romance';
import { fitsProtagonist } from '../protagonist';
import { DATING, VIVI_NPC } from '../data/dating';
import { brunaDatingLines } from './Dating';

const QUEST = 'primeiro_dia' as const;

export interface NpcTalkDeps {
  ctx: GameContext;
  npc: Talker;
  player: Player;
  interactions: InteractionSystem;
  /** Escolhe as falas conforme o estado do jogo. */
  pickLines: (ctx: GameContext) => DialogueLine[];
  /** Conversa ganha de objetos encostados (ex.: Emi atrás do balcão). */
  priority?: number;
}

/** Registra a conversa de um NPC secundário (Dorval, Ana, Bruna...). */
/** Falas especiais do dia (ex.: Gre-Nal) passam na frente das normais. */
export const talkHooks: {
  override: ((id: CharacterId) => DialogueLine[] | null) | null;
  /** Conversas que tomam conta de tudo (ex.: briga da firma). true = já conversou. */
  handlers: ((id: CharacterId) => Promise<boolean>)[];
} = { override: null, handlers: [] };

export function registerTalkingNpc(d: NpcTalkDeps): void {
  const name = CHARACTERS[d.npc.characterId].name;
  const verb = d.npc.characterId === 'calebe' ? 'Fazer carinho no' : 'Conversar com';
  d.interactions.register({
    id: d.npc.characterId,
    area: d.npc.area,
    label: () => talkLabel(d.ctx, d.npc.characterId, `${verb} ${name}`),
    anchor: () => ({ x: d.npc.x, y: talkerTop(d.npc) - 1 }),
    onInteract: () => void talk(d),
    enabled: () => !d.npc.away,
    priority: d.priority,
  });
}

async function talk(d: NpcTalkDeps): Promise<void> {
  if (d.npc.characterId === 'calebe') sfx('bark');
  await socialTalk(d, async () => {
    for (const h of talkHooks.handlers) if (await h(d.npc.characterId)) return;
    const special = talkHooks.override?.(d.npc.characterId) ?? null;
    await d.ctx.dialogue.play(special ?? withCatchphrase(d.npc.characterId, d.pickLines(d.ctx)));
  });
}

/** Às vezes o personagem fecha a conversa com o bordão dele. */
function withCatchphrase(id: CharacterId, lines: DialogueLine[]): DialogueLine[] {
  const cp = randomCatchphrase(id);
  if (!cp || Math.random() >= CATCHPHRASE_TALK_CHANCE) return lines;
  if (lines.some((l) => l.text === cp.text)) return lines;
  return [...lines, { speaker: id, text: cp.text, expression: cp.expression ?? 'happy' }];
}

/** Próxima fala de uma lista que se repete em ciclo. */
function cycle(ctx: GameContext, flag: string, all: DialogueLine[][]): DialogueLine[] {
  // tira falas que não combinam com o protagonista (ex.: falam do Dorval quando é ele quem joga)
  const fit = all.filter(fitsProtagonist);
  const list = fit.length ? fit : all;
  const i = Number(ctx.world.flags[flag] ?? 0);
  ctx.world.flags[flag] = (i + 1) % list.length;
  return list[i % list.length];
}

/** Dorval, responsável pelo estoque. */
export function dorvalLines(ctx: GameContext): DialogueLine[] {
  const flags = ctx.world.flags;
  // a Vivi começou a namorar a Bruna: o Dorval reage uma vez
  if (flags.brunaDating && flags.dorvalMet && !flags.dorvalHeartbreak) {
    flags.dorvalHeartbreak = true;
    return DATING.dorvalHeartbreak;
  }
  if (!flags.dorvalMet) {
    flags.dorvalMet = true;
    const extra = ctx.quests.isDone(QUEST, 'receber_lista') ? DIALOGUES.dorvalHintBoxes : DIALOGUES.dorvalBeforeList;
    return [...DIALOGUES.dorvalIntro, ...extra];
  }
  const q = ctx.quests;
  if (q.status(QUEST) === 'active') {
    if (!q.isDone(QUEST, 'receber_lista')) return DIALOGUES.dorvalBeforeList;
    const carried = ctx.inventory.count((i) => i.kind === 'box');
    if (carried >= MAX_BOXES_CARRIED) return DIALOGUES.dorvalHandsFull;
    const picked = q.progressOf(QUEST, 'pegar_caixas');
    if (picked === 0) return DIALOGUES.dorvalHintBoxes;
    if (!q.isDone(QUEST, 'pegar_caixas')) return DIALOGUES.dorvalHintAlmost;
  }
  if (flags.dorvalBrunaCouple) return cycle(ctx, 'dorvalCoupleIdle', COUPLE_IDLE.dorval);
  return cycle(ctx, 'dorvalIdle', DIALOGUES.dorvalIdle);
}

/** Ana, operadora de caixa. */
export function anaLines(ctx: GameContext): DialogueLine[] {
  const flags = ctx.world.flags;
  if (!flags.anaMet) {
    flags.anaMet = true;
    return DIALOGUES.anaIntro;
  }
  const q = ctx.quests;
  if (q.status(QUEST) === 'active' && q.isDone(QUEST, 'receber_lista')) {
    if (ctx.inventory.count((i) => i.kind === 'box') > 0) return DIALOGUES.anaHintCarrying;
    if (!q.isDone(QUEST, 'abastecer')) return DIALOGUES.anaHintWorking;
  }
  if (q.status(QUEST) === 'completed' && !flags.anaCongrats) {
    flags.anaCongrats = true;
    return DIALOGUES.anaCongrats;
  }
  return cycle(ctx, 'anaIdle', DIALOGUES.anaIdle);
}

const SAMPLE_ENERGY = 10;

/** Bruna, promotora da degustação de café (dá um copinho uma vez). */
export function brunaLines(ctx: GameContext): DialogueLine[] {
  const flags = ctx.world.flags;
  const q = ctx.quests;
  if (!flags.brunaMet) {
    flags.brunaMet = true;
    flags.brunaSample = true;
    ctx.stats.changeEnergy(SAMPLE_ENERGY);
    ctx.coffeeBoost();
    return [...DIALOGUES.brunaIntro, ...DIALOGUES.brunaSample];
  }
  if (q.status(QUEST) === 'completed' && !flags.brunaCongrats) {
    flags.brunaCongrats = true;
    return DIALOGUES.brunaCongrats;
  }
  const dating = brunaDatingLines(ctx);
  if (dating) return dating;
  if (q.status(QUEST) === 'active' && q.isDone(QUEST, 'receber_lista') && !q.isDone(QUEST, 'abastecer')) {
    return DIALOGUES.brunaHint;
  }
  if (ctx.world.flags.dorvalBrunaCouple) return cycle(ctx, 'brunaCoupleIdle', COUPLE_IDLE.bruna);
  // ela também gosta dele: algumas falas soltas entregam
  return cycle(ctx, 'brunaIdle', [...DIALOGUES.brunaIdle, ...BRUNA_CRUSH_IDLE]);
}

/** Keila, etiquetadora oficial. */
export function keilaLines(ctx: GameContext): DialogueLine[] {
  const flags = ctx.world.flags;
  const q = ctx.quests;
  if (!flags.keilaMet) {
    flags.keilaMet = true;
    return DIALOGUES.keilaIntro;
  }
  if (q.status(QUEST) === 'completed' && !flags.keilaCongrats) {
    flags.keilaCongrats = true;
    return DIALOGUES.keilaCongrats;
  }
  if (q.status(QUEST) === 'active' && q.isDone(QUEST, 'receber_lista') && !q.isDone(QUEST, 'abastecer')) {
    return ctx.inventory.count((i) => i.kind === 'box') > 0 ? DIALOGUES.keilaHintCarrying : DIALOGUES.keilaHintWorking;
  }
  return cycle(ctx, 'keilaIdle', DIALOGUES.keilaIdle);
}

/** Gio, locutor do alto-falante. */
export function gioLines(ctx: GameContext): DialogueLine[] {
  const flags = ctx.world.flags;
  const q = ctx.quests;
  if (!flags.gioMet) {
    flags.gioMet = true;
    return DIALOGUES.gioIntro;
  }
  if (q.status(QUEST) === 'completed' && !flags.gioCongrats) {
    flags.gioCongrats = true;
    return DIALOGUES.gioCongrats;
  }
  if (q.status(QUEST) === 'active' && q.isDone(QUEST, 'receber_lista') && !q.isDone(QUEST, 'abastecer')) {
    return DIALOGUES.gioHint;
  }
  return cycle(ctx, 'gioIdle', DIALOGUES.gioIdle);
}

/** Matheus, fiscal de prevenção de perdas. */
export function matheusLines(ctx: GameContext): DialogueLine[] {
  const flags = ctx.world.flags;
  const q = ctx.quests;
  if (!flags.matheusMet) {
    flags.matheusMet = true;
    return DIALOGUES.matheusIntro;
  }
  if (q.status(QUEST) === 'completed' && !flags.matheusCongrats) {
    flags.matheusCongrats = true;
    return DIALOGUES.matheusCongrats;
  }
  if (q.status(QUEST) === 'active' && q.isDone(QUEST, 'receber_lista') && !q.isDone(QUEST, 'abastecer')) {
    return DIALOGUES.matheusHint;
  }
  return cycle(ctx, 'matheusIdle', DIALOGUES.matheusIdle);
}

/** Tito, conferente de mercadoria (estoque). */
export function titoLines(ctx: GameContext): DialogueLine[] {
  const flags = ctx.world.flags;
  const q = ctx.quests;
  if (!flags.titoMet) {
    flags.titoMet = true;
    return DIALOGUES.titoIntro;
  }
  if (q.status(QUEST) === 'completed' && !flags.titoCongrats) {
    flags.titoCongrats = true;
    return DIALOGUES.titoCongrats;
  }
  if (q.status(QUEST) === 'active' && q.isDone(QUEST, 'receber_lista') && !q.isDone(QUEST, 'abastecer')) {
    return ctx.inventory.count((i) => i.kind === 'box') > 0 ? DIALOGUES.titoCarrying : DIALOGUES.titoHint;
  }
  return cycle(ctx, 'titoIdle', DIALOGUES.titoIdle);
}

/** Calebe, o cachorro mascote que perambula pela loja. */
export function calebeLines(ctx: GameContext): DialogueLine[] {
  const flags = ctx.world.flags;
  const q = ctx.quests;
  if (!flags.calebeMet) {
    flags.calebeMet = true;
    return DIALOGUES.calebeIntro;
  }
  if (q.status(QUEST) === 'active' && q.isDone(QUEST, 'receber_lista') && !q.isDone(QUEST, 'pegar_caixas') && Math.random() < 0.5) {
    return DIALOGUES.calebeHint;
  }
  return cycle(ctx, 'calebeIdle', DIALOGUES.calebeIdle);
}

/** Alana, promotora do cartão da loja (oferece cartão no microfone). */
export function alanaLines(ctx: GameContext): DialogueLine[] {
  const flags = ctx.world.flags;
  const q = ctx.quests;
  if (!flags.alanaMet) {
    flags.alanaMet = true;
    return DIALOGUES.alanaIntro;
  }
  if (q.status(QUEST) === 'completed' && !flags.alanaCongrats) {
    flags.alanaCongrats = true;
    return DIALOGUES.alanaCongrats;
  }
  if (q.status(QUEST) === 'active' && q.isDone(QUEST, 'receber_lista') && !q.isDone(QUEST, 'abastecer')) {
    return DIALOGUES.alanaHint;
  }
  return cycle(ctx, 'alanaIdle', DIALOGUES.alanaIdle);
}

/** Ruiva, cartazista gerente (comanda e desenha os cartazes de oferta). */
export function ruivaLines(ctx: GameContext): DialogueLine[] {
  const flags = ctx.world.flags;
  const q = ctx.quests;
  if (!flags.ruivaMet) {
    flags.ruivaMet = true;
    return DIALOGUES.ruivaIntro;
  }
  if (q.status(QUEST) === 'completed' && !flags.ruivaCongrats) {
    flags.ruivaCongrats = true;
    return DIALOGUES.ruivaCongrats;
  }
  if (q.status(QUEST) === 'active' && q.isDone(QUEST, 'receber_lista') && !q.isDone(QUEST, 'abastecer')) {
    return DIALOGUES.ruivaHint;
  }
  return cycle(ctx, 'ruivaIdle', DIALOGUES.ruivaIdle);
}

/** Babi, operadora do caixa 2. */
export function babiLines(ctx: GameContext): DialogueLine[] {
  const flags = ctx.world.flags;
  const q = ctx.quests;
  if (!flags.babiMet) {
    flags.babiMet = true;
    return DIALOGUES.babiIntro;
  }
  if (q.status(QUEST) === 'completed' && !flags.babiCongrats) {
    flags.babiCongrats = true;
    return DIALOGUES.babiCongrats;
  }
  if (q.status(QUEST) === 'active' && q.isDone(QUEST, 'receber_lista') && !q.isDone(QUEST, 'abastecer')) {
    return DIALOGUES.babiHint;
  }
  return cycle(ctx, 'babiIdle', DIALOGUES.babiIdle);
}

/** Fulber, padeiro. */
export function fulberLines(ctx: GameContext): DialogueLine[] {
  const flags = ctx.world.flags;
  const q = ctx.quests;
  if (!flags.fulberMet) {
    flags.fulberMet = true;
    return DIALOGUES.fulberIntro;
  }
  if (q.status(QUEST) === 'completed' && !flags.fulberCongrats) {
    flags.fulberCongrats = true;
    return DIALOGUES.fulberCongrats;
  }
  if (q.status(QUEST) === 'active' && q.isDone(QUEST, 'receber_lista') && !q.isDone(QUEST, 'abastecer')) {
    return DIALOGUES.fulberHint;
  }
  return cycle(ctx, 'fulberIdle', DIALOGUES.fulberIdle);
}

/** Lui, repositora do hortifrúti. */
export function luiLines(ctx: GameContext): DialogueLine[] {
  const flags = ctx.world.flags;
  const q = ctx.quests;
  if (!flags.luiMet) {
    flags.luiMet = true;
    return DIALOGUES.luiIntro;
  }
  if (q.status(QUEST) === 'completed' && !flags.luiCongrats) {
    flags.luiCongrats = true;
    return DIALOGUES.luiCongrats;
  }
  if (q.status(QUEST) === 'active' && q.isDone(QUEST, 'receber_lista') && !q.isDone(QUEST, 'abastecer')) {
    return DIALOGUES.luiHint;
  }
  return cycle(ctx, 'luiIdle', DIALOGUES.luiIdle);
}

/** Thiago, açougueiro. */
export function thiagoLines(ctx: GameContext): DialogueLine[] {
  const flags = ctx.world.flags;
  const q = ctx.quests;
  if (!flags.thiagoMet) {
    flags.thiagoMet = true;
    return DIALOGUES.thiagoIntro;
  }
  if (q.status(QUEST) === 'completed' && !flags.thiagoCongrats) {
    flags.thiagoCongrats = true;
    return DIALOGUES.thiagoCongrats;
  }
  if (q.status(QUEST) === 'active' && q.isDone(QUEST, 'receber_lista') && !q.isDone(QUEST, 'abastecer')) {
    return DIALOGUES.thiagoHint;
  }
  return cycle(ctx, 'thiagoIdle', DIALOGUES.thiagoIdle);
}

/** Alano, cuida dos carrinhos na entrada. */
export function alanoLines(ctx: GameContext): DialogueLine[] {
  const flags = ctx.world.flags;
  const q = ctx.quests;
  if (!flags.alanoMet) {
    flags.alanoMet = true;
    return DIALOGUES.alanoIntro;
  }
  if (q.status(QUEST) === 'completed' && !flags.alanoCongrats) {
    flags.alanoCongrats = true;
    return DIALOGUES.alanoCongrats;
  }
  if (q.status(QUEST) === 'active' && q.isDone(QUEST, 'receber_lista') && !q.isDone(QUEST, 'abastecer')) {
    return DIALOGUES.alanoHint;
  }
  return cycle(ctx, 'alanoIdle', DIALOGUES.alanoIdle);
}

function simpleLines(key: 'evelyn' | 'luiz' | 'brayan') {
  return (ctx: GameContext): DialogueLine[] => {
    const flags = ctx.world.flags;
    const q = ctx.quests;
    if (!flags[`${key}Met`]) {
      flags[`${key}Met`] = true;
      return DIALOGUES[`${key}Intro`];
    }
    if (q.status(QUEST) === 'completed' && !flags[`${key}Congrats`]) {
      flags[`${key}Congrats`] = true;
      return DIALOGUES[`${key}Congrats`];
    }
    if (q.status(QUEST) === 'active' && q.isDone(QUEST, 'receber_lista') && !q.isDone(QUEST, 'abastecer')) {
      return DIALOGUES[`${key}Hint`];
    }
    return cycle(ctx, `${key}Idle`, DIALOGUES[`${key}Idle`]);
  };
}

/** Evelyn, fiscal de caixa. */
export const evelynLines = simpleLines('evelyn');
/** Luiz, operador de paleteira no estoque. */
export const luizLines = simpleLines('luiz');
/** Brayan, promotor da Nestlé. */
export const brayanLines = simpleLines('brayan');

/** Emi, açougueira. */
export function emiLines(ctx: GameContext): DialogueLine[] {
  const flags = ctx.world.flags;
  const q = ctx.quests;
  if (!flags.emiMet) {
    flags.emiMet = true;
    return DIALOGUES.emiIntro;
  }
  if (q.status(QUEST) === 'completed' && !flags.emiCongrats) {
    flags.emiCongrats = true;
    return DIALOGUES.emiCongrats;
  }
  if (q.status(QUEST) === 'active' && q.isDone(QUEST, 'receber_lista') && !q.isDone(QUEST, 'abastecer')) {
    return DIALOGUES.emiHint;
  }
  return cycle(ctx, 'emiIdle', DIALOGUES.emiIdle);
}

/** Vivi como colega (quando o protagonista é o Dorval): repositora dos corredores. */
export function viviNpcLines(ctx: GameContext): DialogueLine[] {
  const flags = ctx.world.flags;
  const q = ctx.quests;
  if (!flags.viviNpcMet) {
    flags.viviNpcMet = true;
    return VIVI_NPC.intro;
  }
  if (q.status(QUEST) === 'completed' && !flags.viviNpcCongrats) {
    flags.viviNpcCongrats = true;
    return VIVI_NPC.congrats;
  }
  if (q.status(QUEST) === 'active' && q.isDone(QUEST, 'receber_lista') && !q.isDone(QUEST, 'abastecer')) {
    return VIVI_NPC.hint;
  }
  return cycle(ctx, 'viviNpcIdle', VIVI_NPC.idle);
}
