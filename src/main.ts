import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/700.css';
import './styles/main.css';
import Phaser from 'phaser';
import './game/ui/fontFix';
import { createGameConfig } from './game/config';

async function boot(): Promise<void> {
  // A fonte pixelada precisa estar carregada antes do Phaser gerar os textos.
  try {
    await Promise.all([
      document.fonts.load('16px "Pixelify Sans"'),
      document.fonts.load('bold 16px "Pixelify Sans"'),
    ]);
  } catch {
    /* segue com a fonte reserva */
  }
  const game = new Phaser.Game(createGameConfig('game-container'));
  (window as unknown as { __game?: Phaser.Game }).__game = game;
}

void boot();
