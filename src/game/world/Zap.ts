import { CHARACTERS, type CharacterId } from '../data/characters';
import { postZapEvent, zapLog, type ZapEvent } from '../data/zap';
import { EventBus, GameEvents, toast } from '../events';
import type { GameContext } from '../GameContext';
import { adaptLine, protagonist } from '../protagonist';
import { sfx } from '../audio/AudioEngine';

/** Algo aconteceu: o grupo comenta. */
export function zapEvent(ctx: GameContext, key: ZapEvent): void {
  postZapEvent(ctx.world.flags, key, ctx.time.day, Math.floor(ctx.time.minutes));
}

/** Fica de olho no grupo e avisa quando chega mensagem nova. */
export class ZapWatcher {
  private day: number;
  private count: number;
  private acc = 0;

  constructor(private readonly ctx: GameContext) {
    this.day = ctx.time.day;
    this.count = this.current();
  }

  private current(): number {
    return zapLog(this.ctx.world.flags, this.ctx.time.day, this.ctx.time.minutes).length;
  }

  update(delta: number): void {
    this.acc += delta;
    if (this.acc < 400) return;
    this.acc = 0;
    const { ctx } = this;
    if (ctx.time.day !== this.day) {
      this.day = ctx.time.day;
      this.count = 0;
    }
    const log = zapLog(ctx.world.flags, ctx.time.day, ctx.time.minutes);
    if (log.length === this.count) return;
    const fresh = log.slice(this.count);
    this.count = log.length;
    EventBus.emit(GameEvents.ZapUpdated);
    if (ctx.phoneOpen || ctx.ended) return;
    const me = protagonist();
    const last = [...fresh].reverse().find((m) => m.from !== 'sistema' && adaptLine({ speaker: m.from, text: m.text }).speaker !== me);
    if (!last) return;
    const line = adaptLine({ speaker: last.from as CharacterId, text: last.text });
    const text = line.text.length > 40 ? `${line.text.slice(0, 38)}…` : line.text;
    sfx('zap');
    toast(`${CHARACTERS[line.speaker as CharacterId].name}: ${text}`, 'icon_phone');
  }
}
