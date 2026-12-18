import type { Wanderer } from '../entities/Wanderer';
import type { Player } from '../entities/Player';
import type { CharacterId } from '../data/characters';
import type { DialogueLine } from '../data/dialogues';
import { EventBus, GameEvents, toast } from '../events';
import type { GameContext } from '../GameContext';
import { zapEvent } from './Zap';
import { sfx } from '../audio/AudioEngine';

/**
 * Calebe solto: em alguns dias o Calebe escapa e sai correndo pela loja.
 * Dá pra pegar ele em 90 segundos (chegar perto e apertar E) antes que a
 * Anna veja. Um ossinho do açougue no inventário faz ele vir até você.
 */
const CHASE_MS = 90_000;
const RUN_SPEED = 92;

/** Dia de fuga? (~1 a cada 3 dias, a partir do dia 3) e a que horas. */
export function escapeFor(day: number): number | null {
  if (day < 3) return null;
  let t = (day * 2246822519) >>> 0;
  t = Math.imul(t ^ (t >>> 13), 3266489917);
  t = (t ^ (t >>> 16)) >>> 0;
  if (t % 3 !== 0) return null;
  return 9 * 60 + 30 + (t % 300); // entre 9:30 e 14:30
}

const N = (text: string): DialogueLine => ({ speaker: 'narrador', text });
const V = (text: string, expression: DialogueLine['expression'] = 'neutral'): DialogueLine => ({ speaker: 'vivi', text, expression });
const A = (text: string, expression: DialogueLine['expression'] = 'neutral'): DialogueLine => ({ speaker: 'anna', text, expression });

const LINES = {
  start: [
    N('Um latido ecoa pela loja. A coleira do Calebe está largada no chão... e ele não está nela.'),
    V('Ih. O Calebe fugiu! Preciso pegar ele antes que a Anna veja!', 'surprised'),
    N('Chegue perto e aperte E pra pegar. Um ossinho do açougue faz ele vir até você.'),
  ],
  caught: [
    N('A Vivi pega o Calebe no colo. Ele lambe a cara dela inteira, todo orgulhoso da aventura.'),
    V('Peguei você, fujão! A Anna nem ficou sabendo.', 'happy'),
    { speaker: 'calebe', text: 'Au!', expression: 'happy' },
  ] as DialogueLine[],
  lured: [
    N('O Calebe sente o cheiro do ossinho e vem correndo, abanando o rabo.'),
    V('Isso, vem cá. Troca justa: o ossinho pela coleira.', 'happy'),
    { speaker: 'calebe', text: 'Au! Au!', expression: 'love' },
  ] as DialogueLine[],
  failed: [
    A('VIVI! Tem um cachorro no corredor de frios lambendo a embalagem do presunto!', 'surprised'),
    V('Eu tava tentando pegar ele, juro!', 'surprised'),
    A('Pega esse cachorro e coloca a coleira. E aquele presunto agora é do Calebe.', 'neutral'),
    N('O Calebe volta pra coleira, satisfeito. O presunto não sobreviveu.'),
  ],
};

export class CalebeSolto {
  private running = false;
  private leftMs = 0;
  private lastBanner = '';

  constructor(
    private readonly ctx: GameContext,
    private readonly calebe: Wanderer,
    private readonly player: Player,
  ) {}

  private get flagKey(): string {
    return 'calebeFugaDia';
  }

  get active(): boolean {
    return this.running;
  }

  update(delta: number, blocked: boolean): void {
    const { ctx } = this;
    const day = ctx.time.day;
    if (!this.running) {
      const at = escapeFor(day);
      if (at === null || ctx.world.flags[this.flagKey] === day || blocked || ctx.ended) return;
      if (ctx.time.minutes < at || ctx.time.minutes > 16 * 60) return;
      this.start();
      return;
    }
    if (blocked) return;
    this.leftMs -= delta;
    const lure = ctx.inventory.has('ossinho');
    this.calebe.escape = { from: { x: this.player.x, y: this.player.y }, speed: RUN_SPEED, lure };
    const s = Math.max(0, Math.ceil(this.leftMs / 1000));
    const text = `🐕 Pega o Calebe! ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}${lure ? '  (ele sentiu o ossinho!)' : ''}`;
    if (text !== this.lastBanner) {
      this.lastBanner = text;
      EventBus.emit(GameEvents.Banner, text);
    }
    if (this.leftMs <= 0) void this.fail();
  }

  private start(): void {
    this.running = true;
    this.leftMs = CHASE_MS;
    this.ctx.world.flags[this.flagKey] = this.ctx.time.day;
    sfx('bark');
    zapEvent(this.ctx, 'calebe_fugiu');
    void this.ctx.dialogue.play(LINES.start);
  }

  private stop(): void {
    this.running = false;
    this.calebe.escape = null;
    this.lastBanner = '';
    EventBus.emit(GameEvents.Banner, null);
  }

  /** Conversa com o Calebe: durante a fuga, é pegar ele. */
  async talk(id: CharacterId): Promise<boolean> {
    if (id !== 'calebe' || !this.running) return false;
    const lured = this.ctx.inventory.has('ossinho');
    this.stop();
    if (lured) this.ctx.inventory.remove('ossinho');
    await this.ctx.dialogue.play(lured ? LINES.lured : LINES.caught);
    this.ctx.friendship.add('calebe', lured ? 20 : 15);
    this.ctx.world.flags.calebePegos = Number(this.ctx.world.flags.calebePegos ?? 0) + 1;
    sfx('fanfare');
    toast('Calebe de volta na coleira!', 'icon_heart');
    zapEvent(this.ctx, 'calebe_pego');
    return true;
  }

  private async fail(): Promise<void> {
    this.stop();
    zapEvent(this.ctx, 'calebe_perdido');
    await this.ctx.dialogue.play(LINES.failed);
  }

  /** Fim do dia / troca de dia: guarda tudo. */
  reset(): void {
    if (this.running) this.stop();
  }
}
