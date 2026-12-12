import type { CharacterId, Expression } from './characters';

export interface Catchphrase {
  text: string;
  expression?: Expression;
}

/**
 * Bordões de cada personagem. Aparecem de vez em quando:
 *  - num balão sobre a cabeça quando a Vivi passa perto;
 *  - no fim de algumas conversas.
 * Para adicionar um bordão novo, é só incluir aqui.
 */
export const CATCHPHRASES: Partial<Record<CharacterId, Catchphrase[]>> = {
  dorval: [{ text: 'Que aura da porra', expression: 'happy' }],
  ana: [{ text: 'Me empresta 30 mil', expression: 'happy' }],
};

/** Chance de o bordão fechar uma conversa (0..1). */
export const CATCHPHRASE_TALK_CHANCE = 0.35;

/** Intervalo (ms) entre balões de um mesmo personagem. */
export const CATCHPHRASE_BUBBLE_MIN_MS = 14000;
export const CATCHPHRASE_BUBBLE_MAX_MS = 32000;

/** Distância (px do mundo) da Vivi para o personagem falar sozinho. */
export const CATCHPHRASE_RANGE = 130;

export function randomCatchphrase(id: CharacterId): Catchphrase | null {
  const list = CATCHPHRASES[id];
  if (!list || list.length === 0) return null;
  return list[Math.floor(Math.random() * list.length)];
}
