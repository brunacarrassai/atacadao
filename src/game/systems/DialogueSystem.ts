import { adaptLine } from '../protagonist';
import type { DialogueLine } from '../data/dialogues';
import { EventBus, GameEvents, type DialogOpenPayload } from '../events';

/**
 * Ponte entre a lógica do jogo e a caixa de diálogo da UI.
 * `play` devolve uma Promise resolvida quando o jogador fecha o diálogo.
 */
export class DialogueSystem {
  private open = false;
  private queue: Promise<void> = Promise.resolve();
  /** Instante (ms) até quando novas interações ficam bloqueadas após fechar. */
  lockedUntil = 0;

  get isOpen(): boolean {
    return this.open;
  }

  play(lines: readonly DialogueLine[]): Promise<void> {
    const run = () =>
      new Promise<void>((resolve) => {
        this.open = true;
        const payload: DialogOpenPayload = { lines: lines.map(adaptLine) };
        EventBus.once(GameEvents.DialogClosed, () => {
          this.open = false;
          this.lockedUntil = performance.now() + 180;
          resolve();
        });
        EventBus.emit(GameEvents.DialogOpen, payload);
      });
    this.queue = this.queue.then(run);
    return this.queue;
  }
}
