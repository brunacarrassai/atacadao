import { SECONDS_PER_GAME_MINUTE } from '../constants';
import { EventBus, GameEvents } from '../events';

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

/** Relógio do expediente. Avança 1 minuto do jogo a cada SECONDS_PER_GAME_MINUTE segundos. */
export class TimeSystem {
  static readonly SHIFT_START = 8 * 60;
  static readonly SHIFT_END = 17 * 60;

  minutes: number;
  day: number;
  private acc = 0;
  private pauseReasons = new Set<string>();

  constructor(minutes = TimeSystem.SHIFT_START, day = 1) {
    this.minutes = minutes;
    this.day = day;
  }

  pause(reason: string): void {
    this.pauseReasons.add(reason);
  }

  resume(reason: string): void {
    this.pauseReasons.delete(reason);
  }

  get paused(): boolean {
    return this.pauseReasons.size > 0;
  }

  get isWorkdayOver(): boolean {
    return this.minutes >= TimeSystem.SHIFT_END;
  }

  update(deltaMs: number): void {
    if (this.paused) return;
    this.acc += deltaMs / 1000;
    while (this.acc >= SECONDS_PER_GAME_MINUTE) {
      this.acc -= SECONDS_PER_GAME_MINUTE;
      this.minutes++;
      EventBus.emit(GameEvents.TimeChanged, this.minutes);
      if (this.minutes === TimeSystem.SHIFT_END) EventBus.emit(GameEvents.WorkdayOver);
    }
  }

  /** Pula minutos do relógio (ações que levam tempo, como secar o chão). */
  advance(minutes: number): void {
    for (let i = 0; i < minutes && this.minutes < TimeSystem.SHIFT_END; i++) {
      this.minutes++;
      EventBus.emit(GameEvents.TimeChanged, this.minutes);
      if (this.minutes === TimeSystem.SHIFT_END) EventBus.emit(GameEvents.WorkdayOver);
    }
  }

  /** "08:15" */
  get clock(): string {
    const h = Math.floor(this.minutes / 60) % 24;
    const m = this.minutes % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  get weekday(): string {
    return WEEKDAYS[(this.day - 1) % 7];
  }

  /** 0..1 do expediente já decorrido. */
  get shiftProgress(): number {
    const span = TimeSystem.SHIFT_END - TimeSystem.SHIFT_START;
    return Math.min(1, Math.max(0, (this.minutes - TimeSystem.SHIFT_START) / span));
  }
}
