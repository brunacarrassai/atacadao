import type { CharacterId, Expression } from './characters';
import type { DialogueLine } from './dialogues';

/** Campeonato de sinuca do Javas (sextas). Chave de 8, mata-mata. */
export const TOURNEY_FEE = 500;
export const TOURNEY_PRIZE = 3000;
export const TOURNEY_SECOND = 1000;
/** Mira da máquina por rodada (quanto menor, mais certeira). */
export const TOURNEY_NOISE = [0.11, 0.07, 0.035];
export const ROUND_NAMES = ['Quartas de final', 'Semifinal', 'Final'];

export const TOURNEY_FIELD: CharacterId[] = ['luiz', 'keila', 'thiago', 'brayan', 'alano', 'matheus', 'fulber'];

/** Sorteio fixo do dia (sempre a mesma chave naquela sexta). */
function rand(day: number, salt: number): number {
  const x = Math.sin(day * 97.13 + salt * 13.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Chave: posição 0 é a Vivi; 1..7 os colegas sorteados. */
export function bracket(day: number): CharacterId[] {
  const pool = [...TOURNEY_FIELD];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand(day, i) * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return ['vivi', ...pool] as CharacterId[];
}

/** Força de cada um na sinuca (pros jogos simulados). */
const SKILL: Partial<Record<CharacterId, number>> = { luiz: 9, keila: 8, thiago: 6, brayan: 5, alano: 6, matheus: 5, fulber: 7 };

function simulate(day: number, a: CharacterId, b: CharacterId, salt: number): CharacterId {
  const sa = SKILL[a] ?? 5;
  const sb = SKILL[b] ?? 5;
  return rand(day, salt) < sa / (sa + sb) ? a : b;
}

/** Quem a Vivi enfrenta em cada rodada (os outros jogos são simulados). */
export function opponentFor(day: number, round: number): CharacterId {
  const b = bracket(day);
  if (round === 0) return b[1];
  if (round === 1) return simulate(day, b[2], b[3], 101);
  const w1 = simulate(day, b[4], b[5], 102);
  const w2 = simulate(day, b[6], b[7], 103);
  return simulate(day, w1, w2, 104);
}

/** Texto da chave pra mostrar na inscrição. */
export function bracketText(day: number, names: (id: CharacterId) => string): string {
  const b = bracket(day);
  const pairs = [0, 2, 4, 6].map((i) => `${names(b[i])} x ${names(b[i + 1])}`);
  return `Chave: ${pairs.join(' · ')}`;
}

const L = (speaker: CharacterId, text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker, text, expression });

export const TOURNEY_LINES = {
  sign: [L('luiz', 'Campeonato de sinuca do Javas! Oito na chave, mata-mata. Inscrição cinco conto, campeão leva trinta.', 'happy')],
  noMoney: [L('vivi', 'Cinco reais de inscrição... e eu sem nada no bolso.', 'surprised')],
  out: [L('luiz', 'Hoje já era pra você. Senta aí e torce, que a final vai ser boa.', 'neutral')],
  champToday: [L('luiz', 'A campeã da noite! Senta que hoje a cerveja é por conta da fama.', 'love')],
  round: (round: string, opp: string): DialogueLine[] => [L('luiz', `${round}! Você contra ${opp}. Passa giz no taco.`, 'happy')],
  wo: (opp: string): DialogueLine[] => [L('luiz', `Largou o jogo no meio? W.O. pra ${opp}. Regra é regra.`, 'surprised')],
  win: (opp: string): DialogueLine[] => [L(opp as CharacterId, 'Perdi, mas foi bonito. Vai lá e ganha essa porcaria.', 'happy')],
  lose: (opp: string): DialogueLine[] => [L(opp as CharacterId, 'Foi mal, Vivi. Campeonato é campeonato.', 'happy')],
  champion: [
    L('luiz', 'TEMOS UMA CAMPEÃ! Salva de palmas pro Javas inteiro!', 'love'),
    L('vivi', 'Eu? Campeã? Alguém tira uma foto!', 'love'),
  ],
  vice: [L('luiz', 'Vice-campeã! Leva dez conto de consolação e a dignidade intacta.', 'happy')],
};
