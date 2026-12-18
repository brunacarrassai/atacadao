import Phaser from 'phaser';

/**
 * Teclado numérico: usa o código físico da tecla (Numpad1..Numpad9), então
 * funciona com o Num Lock ligado ou desligado.
 */
export function onNumpadDigit(scene: Phaser.Scene, fn: (digit: number) => void): void {
  const handler = (e: KeyboardEvent) => {
    const m = /^Numpad([1-9])$/.exec(e.code);
    if (!m || !scene.sys.isActive()) return;
    fn(Number(m[1]));
  };
  window.addEventListener('keydown', handler);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => window.removeEventListener('keydown', handler));
  scene.events.once(Phaser.Scenes.Events.DESTROY, () => window.removeEventListener('keydown', handler));
}
