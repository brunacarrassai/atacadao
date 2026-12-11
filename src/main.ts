import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/700.css';
import './styles/main.css';
import Phaser from 'phaser';
import './game/ui/fontFix';
import { SoundEngine } from './game/audio/AudioEngine';
import { createGameConfig } from './game/config';
import { setupTouchControls } from './touch/TouchControls';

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
  setupTouchControls();
  const game = new Phaser.Game(createGameConfig('game-container'));
  (window as unknown as { __game?: Phaser.Game }).__game = game;

  // No celular a barra do navegador aparece/some e a tela gira: o jogo
  // recalcula onde está na página antes de cada toque, para o toque cair
  // no lugar certo (ex.: nos espaços da barra de itens).
  const syncBounds = () => {
    if (!game.canvas) return;
    const r = game.canvas.getBoundingClientRect();
    const b = game.scale.canvasBounds;
    if (Math.abs(r.left - b.left) > 0.5 || Math.abs(r.top - b.top) > 0.5 || Math.abs(r.width - b.width) > 0.5) {
      game.scale.updateBounds();
    }
  };
  window.addEventListener('touchstart', syncBounds, { capture: true, passive: true });
  window.addEventListener('pointerdown', syncBounds, { capture: true });
  const refresh = () => window.setTimeout(() => game.scale.refresh(), 250);
  window.addEventListener('orientationchange', refresh);
  window.visualViewport?.addEventListener('resize', refresh);
  document.addEventListener('fullscreenchange', refresh);
}

void boot();

// acesso pelo console para depuração do som
(window as unknown as { __sound: typeof SoundEngine }).__sound = SoundEngine;
