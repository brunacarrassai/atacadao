/** Cartas e avaliação de mãos do Texas Hold'em. */

export type Suit = 0 | 1 | 2 | 3; // espadas, copas, ouros, paus
export interface Card {
  rank: number; // 2..14 (11=J, 12=Q, 13=K, 14=A)
  suit: Suit;
}

export const RANK_LABEL: Record<number, string> = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
export const rankLabel = (r: number): string => RANK_LABEL[r] ?? String(r);
export const isRed = (s: Suit): boolean => s === 1 || s === 2;
export const cardKey = (c: Card): string => `card_${c.rank}_${c.suit}`;

export function newDeck(): Card[] {
  const d: Card[] = [];
  for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) d.push({ rank: r, suit: s as Suit });
  return d;
}

export function shuffle<T>(a: T[], rnd: () => number = Math.random): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Categorias, da pior para a melhor. */
export const HAND_NAMES = [
  'Carta alta',
  'Um par',
  'Dois pares',
  'Trinca',
  'Sequência',
  'Flush',
  'Full house',
  'Quadra',
  'Straight flush',
];

export interface HandValue {
  /** Maior = melhor. Comparável direto. */
  score: number;
  category: number;
  name: string;
}

/** Valor de exatamente 5 cartas. */
function score5(cs: Card[]): number {
  const ranks = cs.map((c) => c.rank).sort((a, b) => b - a);
  const flush = cs.every((c) => c.suit === cs[0].suit);
  const uniq = [...new Set(ranks)];
  let straightHigh = 0;
  if (uniq.length === 5) {
    if (ranks[0] - ranks[4] === 4) straightHigh = ranks[0];
    else if (ranks[0] === 14 && ranks[1] === 5) straightHigh = 5; // A-2-3-4-5
  }
  const counts = new Map<number, number>();
  for (const r of ranks) counts.set(r, (counts.get(r) ?? 0) + 1);
  // ordena por (quantidade desc, valor desc)
  const groups = [...counts.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0]);
  const kick = (vals: number[]) => vals.reduce((acc, v) => acc * 15 + v, 0);

  let cat: number;
  let tiebreak: number[];
  if (straightHigh && flush) {
    cat = 8;
    tiebreak = [straightHigh];
  } else if (groups[0][1] === 4) {
    cat = 7;
    tiebreak = [groups[0][0], groups[1][0]];
  } else if (groups[0][1] === 3 && groups[1][1] === 2) {
    cat = 6;
    tiebreak = [groups[0][0], groups[1][0]];
  } else if (flush) {
    cat = 5;
    tiebreak = ranks;
  } else if (straightHigh) {
    cat = 4;
    tiebreak = [straightHigh];
  } else if (groups[0][1] === 3) {
    cat = 3;
    tiebreak = groups.map((g) => g[0]);
  } else if (groups[0][1] === 2 && groups[1][1] === 2) {
    cat = 2;
    tiebreak = groups.map((g) => g[0]);
  } else if (groups[0][1] === 2) {
    cat = 1;
    tiebreak = groups.map((g) => g[0]);
  } else {
    cat = 0;
    tiebreak = ranks;
  }
  while (tiebreak.length < 5) tiebreak.push(0);
  return cat * 15 ** 5 + kick(tiebreak);
}

const COMBOS_7: number[][] = (() => {
  const out: number[][] = [];
  for (let a = 0; a < 7; a++)
    for (let b = a + 1; b < 7; b++) out.push([0, 1, 2, 3, 4, 5, 6].filter((i) => i !== a && i !== b));
  return out;
})();

/** Melhor mão de 5 a 7 cartas. */
export function evaluate(cards: Card[]): HandValue {
  let best = 0;
  if (cards.length <= 5) best = score5(cards);
  else if (cards.length === 7) {
    for (const idx of COMBOS_7) {
      const v = score5(idx.map((i) => cards[i]));
      if (v > best) best = v;
    }
  } else {
    // 6 cartas: tira uma de cada vez
    for (let i = 0; i < cards.length; i++) {
      const v = score5(cards.filter((_, j) => j !== i));
      if (v > best) best = v;
    }
  }
  const category = Math.floor(best / 15 ** 5);
  return { score: best, category, name: HAND_NAMES[category] };
}

/**
 * Chance de vencer (0..1) por simulação: sorteia as cartas que faltam e as
 * mãos dos adversários. Empate conta como meia vitória.
 */
export function equity(hole: Card[], board: Card[], opponents: number, iters = 220): number {
  if (opponents <= 0) return 1;
  const used = new Set([...hole, ...board].map((c) => c.rank * 4 + c.suit));
  const rest = newDeck().filter((c) => !used.has(c.rank * 4 + c.suit));
  let wins = 0;
  for (let it = 0; it < iters; it++) {
    // embaralha só o necessário
    const need = 5 - board.length + opponents * 2;
    for (let i = 0; i < need; i++) {
      const j = i + Math.floor(Math.random() * (rest.length - i));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    const fullBoard = board.concat(rest.slice(0, 5 - board.length));
    let k = 5 - board.length;
    const mine = evaluate(hole.concat(fullBoard)).score;
    let best = 0;
    for (let o = 0; o < opponents; o++) {
      const v = evaluate([rest[k], rest[k + 1], ...fullBoard]).score;
      k += 2;
      if (v > best) best = v;
    }
    if (mine > best) wins += 1;
    else if (mine === best) wins += 0.5;
  }
  return wins / iters;
}
