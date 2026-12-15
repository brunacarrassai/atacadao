import { PoolScene } from './minigames/PoolScene';
import { KaraokeScene } from './minigames/KaraokeScene';
import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { GameScene } from './scenes/GameScene';
import { UIScene } from './scenes/UIScene';
import { PokerScene } from './poker/PokerScene';
import { CheckoutScene } from './minigames/CheckoutScene';
import { GAME_HEIGHT, GAME_WIDTH } from './constants';

export * from './constants';

export function createGameConfig(parent: string): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#1d1410',
    pixelArt: true,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: 'arcade',
      // fixedStep desligado: a física anda junto com cada quadro desenhado,
      // evitando engasgos em monitores de 120/144 Hz
      arcade: { debug: false, gravity: { x: 0, y: 0 }, fixedStep: false },
    },
    scene: [BootScene, MenuScene, GameScene, UIScene, PokerScene, CheckoutScene, PoolScene, KaraokeScene],
  };
}
