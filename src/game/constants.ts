/** Constantes globais do jogo (separadas de config.ts para evitar import circular com as cenas). */

/** Resolução interna do jogo (a tela é escalada para caber na janela). */
export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;

/** Tamanho do tile em pixels do mundo. */
export const TILE = 24;

/** Zoom da câmera do mundo (UI fica em 1x). */
export const WORLD_ZOOM = 2;

export const FONT = '"Pixelify Sans", monospace';

/** Velocidade da Vivi em px do mundo por segundo. */
export const PLAYER_SPEED = 92;

/** Segundos reais por minuto do relógio do jogo. */
export const SECONDS_PER_GAME_MINUTE = 1;

export const SCENES = {
  boot: 'BootScene',
  menu: 'MenuScene',
  game: 'GameScene',
  ui: 'UIScene',
} as const;

/** Duração de um ciclo completo de caminhada, em segundos (independe do número de quadros). */
export const WALK_CYCLE_SECONDS = 0.4;
