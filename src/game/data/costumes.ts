import { CHARACTERS } from './characters';

/**
 * Fantasias do Matheus Fantasias. Ele troca de roupa todo dia do jogo
 * (dia 1 = primeira da lista, dia 2 = segunda, e assim por diante, em ciclo).
 * Para adicionar uma fantasia nova: gere os 3 PNGs com scripts/extract_sprites.py
 * (fantasias_<id>_walk / _portraits / _full) e inclua aqui.
 */
export interface Costume {
  id: string;
  /** Prefixo das texturas (walk = key, retratos = key_portraits, arte = key_full). */
  key: string;
  /** Como a loja chama a fantasia do dia. */
  name: string;
}

export const COSTUMES: Costume[] = [
  { id: 'palhaco', key: 'fantasias_palhaco', name: 'palhaço do balão vermelho' },
  { id: 'terno', key: 'fantasias_terno', name: 'palhaço de terno roxo' },
  { id: 'listrado', key: 'fantasias_listrado', name: 'listrado de chapéu de palha e bengala' },
  { id: 'aranha', key: 'fantasias_aranha', name: 'máscara de aranha com correntão' },
];

export function costumeForDay(day: number): Costume {
  return COSTUMES[(Math.max(1, day) - 1) % COSTUMES.length];
}

/** Aponta o personagem para a fantasia do dia (retrato na conversa e no painel de Colegas). */
export function applyCostume(day: number): Costume {
  const c = costumeForDay(day);
  const ch = CHARACTERS.fantasias;
  ch.walkSheet.key = c.key;
  ch.portraits.key = `${c.key}_portraits`;
  ch.fullArt.key = `${c.key}_full`;
  return c;
}
