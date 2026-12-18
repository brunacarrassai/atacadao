import { adaptLine, adaptText } from '../protagonist';
import type { ChoicePayload } from '../ui/ChoicePanel';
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

  /** Pergunta com opções (menu). Resolve com o índice escolhido. */
  choose(p: ChoicePayload): Promise<number> {
    let picked = -1;
    const run = () =>
      new Promise<void>((resolve) => {
        this.open = true;
        EventBus.once(GameEvents.ChoiceClosed, (i: number) => {
          this.open = false;
          this.lockedUntil = performance.now() + 220;
          picked = i;
          resolve();
        });
        EventBus.emit(GameEvents.ChoiceOpen, { ...p, prompt: adaptText(p.prompt), options: p.options.map(adaptText) });
      });
    this.queue = this.queue.then(run);
    return this.queue.then(() => picked);
  }
}
