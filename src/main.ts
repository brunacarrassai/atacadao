import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/700.css';
import './styles/main.css';
import Phaser from 'phaser';
import './game/ui/fontFix';
import { SoundEngine } from './game/audio/AudioEngine';
import { createGameConfig } from './game/config';
import { GAME_WIDTH, pickWidth } from './game/constants';
import { setupTouchControls } from './touch/TouchControls';

async function boot(): Promise<void> {
  // A fonte pixelada precisa estar carregada antes do Phaser gerar os textos.
  try {
    await Promise.all([
      document.fonts.load('16px "Pixelify Sans"'),
      document.fonts.load('bold 16px "Pixelify Sans"'),
      // o 2 e o 5 vêm de outra fonte (ver main.css): carrega antes também
      document.fonts.load('16px "Pixelify Sans"', '25'),
      document.fonts.load('bold 16px "Pixelify Sans"', '25'),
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

  // A largura do jogo é escolhida quando a página abre. Se nesse instante a
  // tela ainda estava mudando (ex.: o visualizador do Claude abrindo com
  // animação, ou o celular em pé), a largura fica errada e sobram faixas dos
  // lados. Enquanto estiver no menu, confere de novo e recarrega se precisar.
  // pede pro navegador não apagar o save sozinho quando faltar espaço
  void navigator.storage?.persist?.().catch(() => false);

  const RELOAD_KEY = 'atacadao-width-reload';
  const checkWidth = () => {
    const want = pickWidth();
    if (Math.abs(want - GAME_WIDTH) < 40) return;
    const inMenu = game.scene.isActive('MenuScene') && !game.scene.isActive('GameScene') && !game.scene.isActive('PokerScene');
    if (!inMenu) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (h > w) return; // em pé: espera girar
    let last = 0;
    try {
      last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
      if (Date.now() - last < 8000) return; // evita recarregar em sequência
      sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    } catch {
      return;
    }
    window.location.reload();
  };
  let widthTimer = 0;
  const scheduleCheck = () => {
    window.clearTimeout(widthTimer);
    widthTimer = window.setTimeout(checkWidth, 500);
  };
  window.addEventListener('resize', scheduleCheck);
  window.visualViewport?.addEventListener('resize', scheduleCheck);
  window.addEventListener('orientationchange', scheduleCheck);
  window.setTimeout(checkWidth, 700);
  window.setTimeout(checkWidth, 1800);
}

void boot();

// acesso pelo console para depuração do som
(window as unknown as { __sound: typeof SoundEngine }).__sound = SoundEngine;
