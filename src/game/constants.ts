/** Constantes globais do jogo (separadas de config.ts para evitar import circular com as cenas). */

/** Altura interna do jogo (a tela é escalada para caber na janela). */
export const GAME_HEIGHT = 540;

/** Largura mínima (16:9) e máxima (tela bem comprida de celular deitado). */
export const BASE_WIDTH = 960;
const MAX_WIDTH = 1400;

/**
 * Largura interna do jogo. No computador é sempre 960 (16:9). Em celular e
 * tablet ela acompanha o formato da tela deitada, para o jogo ocupar a
 * largura toda em vez de deixar faixas pretas dos lados. É calculada uma vez,
 * ao abrir a página (usando a tela deitada mesmo se o celular estiver em pé).
 */
function safeAreaX(): number {
  try {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;visibility:hidden;padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)';
    document.documentElement.appendChild(el);
    const cs = getComputedStyle(el);
    const v = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    el.remove();
    return v;
  } catch {
    return 0;
  }
}

/** Largura ideal para a tela de agora (usada também para conferir depois que a página abriu). */
export function pickWidth(): number {
  if (typeof window === 'undefined') return BASE_WIDTH;
  const touch = window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (!touch) return BASE_WIDTH;
  const vv = window.visualViewport;
  let w = vv?.width ?? window.innerWidth;
  let h = vv?.height ?? window.innerHeight;
  // desconta o recorte da câmera (iPhone deitado), que fica de fora do jogo
  const inset = safeAreaX();
  if (w >= h) w -= inset;
  else h -= inset;
  const aspect = Math.max(w, h) / Math.max(1, Math.min(w, h));
  const width = Math.round(GAME_HEIGHT * aspect);
  return Math.round(Math.min(MAX_WIDTH, Math.max(BASE_WIDTH, width)) / 2) * 2;
}

export const GAME_WIDTH = pickWidth();

/** Tamanho do tile em pixels do mundo. */
export const TILE = 24;

/** Zoom da câmera do mundo (UI fica em 1x). */
export const WORLD_ZOOM = 2;

export const FONT = '"Pixelify Sans", monospace';

/** Velocidade da Vivi em px do mundo por segundo. */
export const PLAYER_SPEED = 104;

/** Café: quanto tempo (ms de jogo rodando) a Vivi fica mais rápida e quanto mais rápida. */
export const COFFEE_BOOST_MS = 3 * 60 * 1000;
export const COFFEE_BOOST_SPEED = 1.3;

/** Segundos reais por minuto do relógio do jogo. */
/** Segundos reais por minuto do jogo (0,75 s: um dia de 9 h dura ~7 min). */
export const SECONDS_PER_GAME_MINUTE = 0.75;

export const SCENES = {
  boot: 'BootScene',
  menu: 'MenuScene',
  game: 'GameScene',
  ui: 'UIScene',
} as const;

/** Duração de um ciclo completo de caminhada, em segundos (independe do número de quadros). */
export const WALK_CYCLE_SECONDS = 0.4;
