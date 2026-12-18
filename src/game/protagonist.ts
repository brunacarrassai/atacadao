import type { CharacterId } from './data/characters';
import type { DialogueLine } from './data/dialogues';

/**
 * Quem o jogador controla. Os textos do jogo foram escritos com a Vivi como
 * protagonista; quando o escolhido é o Dorval, as falas passam por
 * `adaptLine`: as falas da protagonista viram dele, o nome muda e as
 * palavras que se referem a ela vão para o masculino.
 */

export type ProtagonistId = 'vivi' | 'dorval';

export interface ProtagonistInfo {
  id: ProtagonistId;
  name: string;
  /** Texto curto na seleção de personagem. */
  pitch: string;
  /** Cargo no perfil do painel de Colegas. */
  role: string;
}

export const PROTAGONISTS: Record<ProtagonistId, ProtagonistInfo> = {
  vivi: {
    id: 'vivi',
    name: 'Vivi',
    pitch: 'Repositora novata. Organizada, curiosa e boa de conversa. Primeiro dia no Atacadão.',
    role: 'Repositora do Atacadão',
  },
  dorval: {
    id: 'dorval',
    name: 'Dorval',
    pitch: 'O novato que conversa com as caixas. Filosófico, dramático e dono do bordão "Que aura da porra".',
    role: 'Repositor do Atacadão',
  },
};

let current: ProtagonistId = 'vivi';

export function protagonist(): ProtagonistId {
  return current;
}

export function protagonistInfo(): ProtagonistInfo {
  return PROTAGONISTS[current];
}

/** Define quem é o protagonista (antes de montar o contexto da partida). */
export function setProtagonist(id: ProtagonistId | undefined): void {
  current = id === 'dorval' ? 'dorval' : 'vivi';
  for (const fn of listeners) fn(current);
}

const listeners: ((id: ProtagonistId) => void)[] = [];
/** Avisa quando o protagonista muda (lista de colegas, etc.). */
export function onProtagonistChange(fn: (id: ProtagonistId) => void): void {
  listeners.push(fn);
}

/** O personagem é o protagonista atual? */
export function isPlayer(id: CharacterId | string): boolean {
  return id === current;
}

// ------------------------------------------------------------------ textos

/** Trocas para quando o Dorval é o protagonista (ordem importa). */
const NAME_SWAPS: [RegExp, string][] = [
  [/\buma Vivi\b/g, 'um Dorval'],
  [/\bA Vivi\b/g, 'O Dorval'],
  [/\ba Vivi\b/g, 'o Dorval'],
  [/\bda Vivi\b/g, 'do Dorval'],
  [/\bna Vivi\b/g, 'no Dorval'],
  [/\bpra Vivi\b/g, 'pro Dorval'],
  [/\bà Vivi\b/g, 'ao Dorval'],
  [/\bde Vivi\b/g, 'do Dorval'],
  [/\bVivi\b/g, 'Dorval'],
  [/\bVIVI\b/g, 'DORVAL'],
];

/** Palavras que se referem à protagonista em qualquer fala. */
const ABOUT_PLAYER: [RegExp, string][] = [
  [/\ba única novata\b/g, 'o único novato'],
  [/\ba novata\b/g, 'o novato'],
  [/\bA novata\b/g, 'O novato'],
  [/\bda novata\b/g, 'do novato'],
  [/\bpela novata\b/g, 'pelo novato'],
  [/\bDA NOVATA\b/g, 'DO NOVATO'],
  [/\ba primeira contratada\b/g, 'o primeiro contratado'],
  [/\ba convidada\b/g, 'o convidado'],
  [/\bnovata\b/g, 'novato'],
  [/\bNovata\b/g, 'Novato'],
  [/\bNOVATA\b/g, 'NOVATO'],
  [/\bcontratada\b/g, 'contratado'],
  [/\bUMA CAMPEÃ/g, 'UM CAMPEÃO'],
  [/\buma campeã/g, 'um campeão'],
  [/\bBem-vinda,/g, 'Bem-vindo,'],
  [/^Heroína$/g, 'Herói'],
  [/\bA campeã/g, 'O campeão'],
  [/\bVice-campeã/g, 'Vice-campeão'],
  [/\bBem-vinda\b/g, 'Bem-vindo'],
  [/\bbem-vinda\b/g, 'bem-vindo'],
  [/\ba nova\b/g, 'o novo'],
  [/\bnova repositora\b/g, 'novo repositor'],
  [/\brepositora nova\b/g, 'repositor novo'],
  [/\bMoça\b/g, 'Moço'],
  [/\bmoça\b/g, 'moço'],
];

/** Palavras na boca da protagonista (primeira pessoa). */
const SPOKEN_BY_PLAYER: [RegExp, string][] = [
  [/\bObrigada\b/g, 'Obrigado'],
  [/\bCampeã/g, 'Campeão'],
  [/\bobrigada\b/g, 'obrigado'],
  [/\bsozinha\b/g, 'sozinho'],
  [/\bocupada\b/g, 'ocupado'],
  [/\binteira\b/g, 'inteiro'],
  [/\bcansada\b/g, 'cansado'],
  [/\bpronta\b/g, 'pronto'],
  [/\bnervosa\b/g, 'nervoso'],
  [/\bapaixonada\b/g, 'apaixonado'],
  [/\bHidratada\b/g, 'Hidratado'],
  [/\bEu mesma\b/g, 'Eu mesmo'],
  [/\beu mesma\b/g, 'eu mesmo'],
  [/\brepositora\b/g, 'repositor'],
];

/** Frases inteiras que precisam de outra versão quando o Dorval joga. */
const DORVAL_SENTENCES: [string, string][] = [
  [
    'Lá você vai achar o Dorval. Ele cuida do estoque. Se ele estiver filosofando, só concorda.',
    'Lá ficam as caixas. A partir de hoje elas são responsabilidade sua. Trata elas bem.',
  ],
  ['O do Dorval tem um adesivo da Cláudia.', 'O meu tem um adesivo da Cláudia.'],
  ['Melhor entregar logo pro Dorval antes que o Matheus veja nas câmeras.', 'Melhor guardar logo antes que o Matheus veja nas câmeras.'],
  ['Sabe a caixa Cláudia do Dorval? Ele me mostrou', 'Sabe a sua caixa Cláudia? Você me mostrou'],
  ['O Dorval chorou. Disse que foi a coisa mais bonita que ele já viu no estoque.', 'Você chorou. Disse que foi a coisa mais bonita que já viu no estoque.'],
  ['o barulho do Dorval abrindo o estoque', 'o seu barulho abrindo o estoque'],
];

/** Falas de outros sobre o Dorval em terceira pessoa (agora ele é quem joga). */
const DORVAL_THIRD_PERSON: [RegExp, string][] = [
  [/\ba Cláudia do Dorval\b/g, 'a sua Cláudia'],
  [/\bA Cláudia do Dorval\b/g, 'A sua Cláudia'],
  [/\bdo Dorval\b/g, 'de você'],
  [/\bpro Dorval\b/g, 'pra você'],
  [/\bO Dorval\b/g, 'Você'],
  [/\bo Dorval\b/g, 'você'],
];

function apply(text: string, rules: [RegExp, string][]): string {
  return rules.reduce((t, [re, to]) => t.replace(re, to), text);
}

/** Adapta um texto solto (toasts, resumos) ao protagonista. */
export function adaptText(text: string): string {
  if (current === 'vivi') return text;
  return apply(apply(text, NAME_SWAPS), ABOUT_PLAYER);
}

/** Adapta uma fala ao protagonista atual. Falas com `keep` ficam como estão. */
export function adaptLine(line: DialogueLine): DialogueLine {
  if (current === 'vivi' || line.keep) return line;
  const fromPlayer = line.speaker === 'vivi';
  let text = line.text;
  for (const [from, to] of DORVAL_SENTENCES) text = text.split(from).join(to);
  if (!fromPlayer && line.speaker !== 'dorval' && line.speaker !== 'narrador') text = apply(text, DORVAL_THIRD_PERSON);
  text = apply(apply(text, NAME_SWAPS), ABOUT_PLAYER);
  if (fromPlayer) text = apply(text, SPOKEN_BY_PLAYER);
  return { ...line, speaker: fromPlayer ? current : line.speaker, text };
}

/** Falas soltas que não fazem sentido com este protagonista (ex.: falam dele em terceira pessoa). */
export function fitsProtagonist(lines: readonly DialogueLine[]): boolean {
  if (current === 'vivi') return true;
  return !lines.some((l) => !l.keep && l.speaker !== 'vivi' && l.speaker !== 'dorval' && /\bDorval\b/.test(l.text));
}
