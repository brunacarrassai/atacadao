/**
 * Hitbox da casa da Anna: uma grade de 73x55 células (cada uma = 20 px do
 * desenho original = 12 px no jogo). 1 = dá pra andar, 0 = parede/móvel.
 *
 * O padrão fica em public/assets/casa_mask.txt. O editor (editor-casa.html)
 * salva uma versão própria no navegador (localStorage), que o jogo usa no lugar.
 */
export const CASA_MASK_KEY = 'atacadao-casa-mask';
export const MASK_CELL = 20;

export interface CasaMask {
  cols: number;
  rows: number;
  walk: Uint8Array;
}

export function decodeMask(code: string | null | undefined): CasaMask | null {
  try {
    const m = /^CASA1:(\d+)x(\d+):([A-Za-z0-9+/=]+)$/.exec((code ?? '').trim());
    if (!m) return null;
    const cols = Number(m[1]);
    const rows = Number(m[2]);
    const bin = atob(m[3]);
    const walk = new Uint8Array(cols * rows);
    for (let i = 0; i < walk.length; i++) walk[i] = (bin.charCodeAt(i >> 3) >> (7 - (i & 7))) & 1;
    return { cols, rows, walk };
  } catch {
    return null;
  }
}

/** Versão editada no navegador (se tiver). */
export function savedMask(): CasaMask | null {
  try {
    return decodeMask(localStorage.getItem(CASA_MASK_KEY));
  } catch {
    return null;
  }
}
