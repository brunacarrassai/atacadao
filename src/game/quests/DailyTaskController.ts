import Phaser from 'phaser';
import { makeTexture } from '../art/Painter';
import { TILE } from '../constants';
import { DAILY_ALL_BONUS, DAILY_LINES, DAILY_TASKS, type DailyTaskId } from '../data/dailyTasks';
import type { DialogueLine } from '../data/dialogues';
import { MAP_GRID, MAP_OBJECTS, SPAWNS } from '../data/map';
import type { Player } from '../entities/Player';
import { toast } from '../events';
import type { GameContext } from '../GameContext';
import type { InteractionSystem } from '../systems/InteractionSystem';
import { formatMoney } from '../systems/StatsSystem';
import type { World, WorldObject } from '../world/WorldBuilder';
import type { WorldFx } from '../world/WorldFx';
import { sfx } from '../audio/AudioEngine';

export interface DailyDeps {
  scene: Phaser.Scene;
  ctx: GameContext;
  world: World;
  player: Player;
  interactions: InteractionSystem;
  fx: WorldFx;
  requestSave: () => void;
  /** A Vivi atendeu alguém no caixa 2 (o primeiro da fila vai embora). */
  onCheckoutServe?: () => void;
}

/** Linhas de chão entre as gôndolas onde podem aparecer poças. */
const PUDDLE_ROWS = [13, 16, 19];
const PUDDLE_COLS = { from: 4, to: 33 };
/** Gasto de energia por ação de tarefa. */
const TASK_ENERGY = 1;

const pickOne = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

/**
 * Tarefas diárias (a partir do dia 2): poças para secar, senhas do açougue,
 * conferência de validade e caixa na hora do pico. Cria os marcadores no mapa
 * e as interações de cada uma.
 */
export class DailyTaskController {
  private markers: Phaser.GameObjects.GameObject[] = [];
  private markerIds: string[] = [];
  private busy = false;

  constructor(private readonly d: DailyDeps) {
    this.makeTextures();
    this.registerFixed();
  }

  /** Garante que o dia atual tem tarefas sorteadas e que o mapa mostra os alvos. */
  ensureToday(): void {
    const { ctx } = this.d;
    if (ctx.time.day < 2) {
      this.clearMarkers();
      return;
    }
    if (ctx.daily.day !== ctx.time.day) {
      ctx.daily.generate(ctx.time.day, { floorTiles: this.floorTiles(), shelves: this.commonShelves() });
      this.d.requestSave();
    }
    this.buildMarkers();
  }

  /** Nomes curtos das tarefas de hoje (para a abertura do dia). */
  todayNames(): string[] {
    return this.d.ctx.daily.tasks.map((t) => DAILY_TASKS[t.id].text.replace(/ \(.*\)$/, '').toLowerCase());
  }

  // ------------------------------------------------------------ mapa

  private floorTiles(): string[] {
    const blocked = new Set<string>();
    for (const o of MAP_OBJECTS) {
      if (o.noCollision && o.type !== 'wetSign') continue;
      for (let x = o.tx; x < o.tx + (o.w ?? 1); x++) for (let y = o.ty; y < o.ty + (o.h ?? 1); y++) blocked.add(`${x},${y}`);
    }
    for (const s of Object.values(SPAWNS)) blocked.add(`${Math.floor(s.tx)},${s.ty}`);
    const out: string[] = [];
    for (const y of PUDDLE_ROWS) {
      for (let x = PUDDLE_COLS.from; x <= PUDDLE_COLS.to; x++) {
        const ch = MAP_GRID[y]?.[x];
        if (ch !== '.' && ch !== ',') continue;
        if (blocked.has(`${x},${y}`)) continue;
        out.push(`${x},${y}`);
      }
    }
    return out;
  }

  private commonShelves(): string[] {
    return [...this.d.world.objects.values()].filter((o) => o.def.type === 'shelf' && !o.def.questTarget).map((o) => o.def.id);
  }

  private clearMarkers(): void {
    this.markers.forEach((m) => m.destroy());
    this.markers = [];
    this.markerIds.forEach((id) => this.d.interactions.unregister(id));
    this.markerIds = [];
  }

  private buildMarkers(): void {
    this.clearMarkers();
    const { scene, ctx, interactions } = this.d;

    const puddles = ctx.daily.task('chao_molhado');
    for (const key of puddles?.targets ?? []) {
      if (puddles!.doneTargets.includes(key)) continue;
      const [tx, ty] = key.split(',').map(Number);
      const cx = tx * TILE + TILE / 2;
      const cy = ty * TILE + TILE / 2;
      const img = scene.add.image(cx, cy + 2, 'daily_puddle').setDepth(-900);
      scene.tweens.add({ targets: img, alpha: 0.75, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.markers.push(img);
      const id = `daily_puddle_${key}`;
      this.markerIds.push(id);
      interactions.register({
        id,
        area: new Phaser.Geom.Rectangle(tx * TILE + 2, ty * TILE + 4, TILE - 4, TILE - 6),
        label: () => 'Secar a poça',
        anchor: () => ({ x: cx, y: cy - 4 }),
        priority: 1,
        enabled: () => !puddles!.doneTargets.includes(key),
        onInteract: () =>
          void this.act('chao_molhado', pickOne(DAILY_LINES.puddle), key, () => {
            sfx('squeegee');
            scene.tweens.killTweensOf(img);
            scene.tweens.add({ targets: img, alpha: 0, scale: 0.4, duration: 300, onComplete: () => img.setVisible(false) });
          }),
      });
    }

    const check = ctx.daily.task('validade');
    for (const shelfId of check?.targets ?? []) {
      if (check!.doneTargets.includes(shelfId)) continue;
      const obj = this.d.world.objects.get(shelfId);
      if (!obj) continue;
      const top = obj.sprite.y - obj.sprite.displayHeight;
      const tag = scene.add.image(obj.sprite.x, top - 2, 'daily_tag').setOrigin(0.5, 1).setDepth(49000);
      scene.tweens.add({ targets: tag, y: top - 5, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.markers.push(tag);
      const id = `daily_check_${shelfId}`;
      this.markerIds.push(id);
      interactions.register({
        id,
        area: obj.area,
        label: () => 'Conferir validade',
        anchor: () => ({ x: obj.sprite.x, y: top - 12 }),
        priority: 1,
        enabled: () => !check!.doneTargets.includes(shelfId),
        onInteract: () => {
          const bad = check!.bad?.includes(shelfId);
          const lines = pickOne(bad ? DAILY_LINES.expiryBad : DAILY_LINES.expiryOk);
          sfx('paper');
          void this.act('validade', lines, shelfId, () => {
            tag.setVisible(false);
            if (bad) sfx('error');
          });
        },
      });
    }
  }

  /** Interações fixas que só valem quando a tarefa foi sorteada hoje. */
  private registerFixed(): void {
    const { ctx, world, interactions } = this.d;
    const ticket = this.findObject('ticketMachine');
    if (ticket) {
      interactions.register({
        id: 'daily_ticket',
        area: ticket.area,
        label: () => `Chamar a senha ${this.nextTicket()}`,
        anchor: () => ({ x: ticket.sprite.x, y: ticket.sprite.y - ticket.sprite.displayHeight }),
        priority: 1,
        enabled: () => ctx.daily.isOpen('senhas_acougue'),
        onInteract: () => {
          const n = this.nextTicket();
          ctx.world.flags.calledTicket = n;
          sfx('senha');
          void this.act('senhas_acougue', pickOne(DAILY_LINES.ticket(n)));
        },
      });
    }
    const checkout = world.objects.get('checkout_2');
    if (checkout) {
      const win = DAILY_TASKS.caixa_pico.window!;
      interactions.register({
        id: 'daily_checkout',
        area: checkout.area,
        label: () => {
          const m = ctx.time.minutes;
          if (m < win.from) return 'Caixa 2 (pico às 12:00)';
          if (m >= win.to) return 'Caixa 2 (o pico já passou)';
          return 'Passar compras no caixa 2';
        },
        anchor: () => ({ x: checkout.sprite.x, y: checkout.sprite.y - checkout.sprite.displayHeight }),
        priority: 1,
        enabled: () => ctx.daily.isOpen('caixa_pico'),
        onInteract: () => {
          const m = ctx.time.minutes;
          if (m < win.from) return void ctx.dialogue.play(DAILY_LINES.tooEarly);
          if (m >= win.to) return void ctx.dialogue.play(DAILY_LINES.tooLate);
          sfx('beep3');
          this.d.onCheckoutServe?.();
          void this.act('caixa_pico', pickOne(DAILY_LINES.checkout));
        },
      });
    }
  }

  private nextTicket(): number {
    return Number(this.d.ctx.world.flags.calledTicket ?? 47) + 1;
  }

  private findObject(type: string): WorldObject | undefined {
    return [...this.d.world.objects.values()].find((o) => o.def.type === type);
  }

  // ------------------------------------------------------------ ações

  private async act(id: DailyTaskId, lines: readonly DialogueLine[], target?: string, onDone?: () => void): Promise<void> {
    const { ctx, fx, player, scene } = this.d;
    if (this.busy || !ctx.daily.isOpen(id)) return;
    this.busy = true;
    try {
      await ctx.dialogue.play(lines);
      const finished = ctx.daily.advance(id, target);
      onDone?.();
      const def = DAILY_TASKS[id];
      ctx.time.advance(def.minutes);
      ctx.stats.changeEnergy(-TASK_ENERGY);
      const t = ctx.daily.task(id)!;
      fx.floatText(player.x, player.y - 46, `${t.progress}/${def.required}`, '#fff2b0');
      if (finished && !t.rewarded) {
        ctx.daily.markRewarded(id);
        ctx.stats.addMoney(def.reward);
        fx.sparkles(player.x, player.y - 24, 10);
        sfx('coin');
        toast(`Tarefa concluída! +${formatMoney(def.reward)}`, 'icon_coin');
      }
      if (ctx.daily.allDone && !ctx.daily.bonusPaid) {
        ctx.daily.markBonusPaid();
        ctx.stats.addMoney(DAILY_ALL_BONUS);
        scene.cameras.main.flash(250, 255, 240, 200);
        scene.time.delayedCall(500, () => sfx('fanfare'));
        scene.time.delayedCall(900, () => toast(`Todas as tarefas do dia! Bônus +${formatMoney(DAILY_ALL_BONUS)}`, 'icon_coin'));
      }
      this.d.requestSave();
    } finally {
      this.busy = false;
    }
  }

  // ------------------------------------------------------------ texturas

  private makeTextures(): void {
    const scene = this.d.scene;
    makeTexture(scene, 'daily_puddle', 22, 12, (p) => {
      p.ellipse(11, 6, 10, 5, 'rgba(90,150,200,0.55)');
      p.ellipse(9, 5, 6, 3, 'rgba(140,195,235,0.65)');
      p.rect(6, 3, 3, 1, 'rgba(235,248,255,0.9)');
      p.rect(14, 7, 2, 1, 'rgba(235,248,255,0.8)');
    });
    makeTexture(scene, 'daily_tag', 9, 12, (p) => {
      p.rect(1, 0, 7, 9, '#2a1a12');
      p.rect(2, 1, 5, 7, '#e8436a');
      p.rect(4, 2, 1, 3, '#fff8e6');
      p.rect(4, 6, 1, 1, '#fff8e6');
      p.rect(3, 9, 3, 1, '#2a1a12');
      p.rect(4, 10, 1, 2, '#2a1a12');
    });
  }
}
