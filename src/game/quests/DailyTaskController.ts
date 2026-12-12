import Phaser from 'phaser';
import { makeTexture } from '../art/Painter';
import { TILE } from '../constants';
import { clockLabel, DAILY_ALL_BONUS, DAILY_LINES, DAILY_TASKS, shiftAt, type DailyTaskId, type ShiftId } from '../data/dailyTasks';
import type { DialogueLine } from '../data/dialogues';
import { MAP_GRID, MAP_OBJECTS, SPAWNS } from '../data/map';
import type { Player } from '../entities/Player';
import { EventBus, GameEvents, toast } from '../events';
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
  private shownShift: ShiftId | null = null;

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
      ctx.daily.generate(ctx.time.day, {
        floorTiles: this.floorTiles(),
        shelves: this.commonShelves(),
        breadRacks: [...this.d.world.objects.values()].filter((o) => o.def.type === 'breadRack').map((o) => o.def.id),
        frontTiles: this.tilesIn([20, 21, 22, 23], { from: 12, to: 33 }, '.'),
        stockTiles: this.tilesIn([3, 4, 5, 6, 7], { from: 2, to: 32 }, ',').filter((k) => {
          const [x, y] = k.split(',').map(Number);
          return !(x >= 9 && x <= 13 && y <= 4); // geladeira e papelão do Tito
        }),
      });
      this.d.requestSave();
    }
    this.shownShift = shiftAt(ctx.time.minutes)?.id ?? null;
    this.buildMarkers();
  }

  /** Abertura do dia: quantas tarefas e quais são as da manhã. */
  introLines(): DialogueLine[] | null {
    const tasks = this.d.ctx.daily.tasks;
    if (!tasks.length) return null;
    const morning = tasks.filter((t) => DAILY_TASKS[t.id].shift === 'manha').map((t) => DAILY_TASKS[t.id].text.toLowerCase());
    return DAILY_LINES.intro(morning, tasks.length);
  }

  /** Troca de turno: libera os alvos do turno novo e tira os do anterior. */
  update(): void {
    const { ctx } = this.d;
    if (ctx.time.day < 2 || ctx.daily.day !== ctx.time.day) return;
    const now = shiftAt(ctx.time.minutes)?.id ?? null;
    if (now === this.shownShift) return;
    this.shownShift = now;
    this.buildMarkers();
    EventBus.emit(GameEvents.DailyUpdated); // painel muda de turno
    const msg = now ? DAILY_LINES.shiftStart[now] : null;
    const open = ctx.daily.tasks.some((t) => DAILY_TASKS[t.id].shift === now && !ctx.daily.isDone(t.id));
    if (msg && open) {
      sfx('blip');
      toast(msg);
    }
  }

  /** A tarefa é do turno de agora? */
  private inShift(id: DailyTaskId): boolean {
    const w = DAILY_TASKS[id].window;
    const m = this.d.ctx.time.minutes;
    return m >= w.from && m < w.to;
  }

  private tilesIn(rows: number[], cols: { from: number; to: number }, floor: string): string[] {
    const blocked = new Set<string>();
    for (const o of MAP_OBJECTS) {
      for (let x = o.tx; x < o.tx + (o.w ?? 1); x++) for (let y = o.ty; y < o.ty + (o.h ?? 1); y++) blocked.add(`${x},${y}`);
    }
    for (const sp of Object.values(SPAWNS)) blocked.add(`${Math.floor(sp.tx)},${sp.ty}`);
    const out: string[] = [];
    for (const y of rows) {
      for (let x = cols.from; x <= cols.to; x++) {
        if (MAP_GRID[y]?.[x] !== floor || blocked.has(`${x},${y}`)) continue;
        out.push(`${x},${y}`);
      }
    }
    return out;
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
    const { ctx } = this.d;
    for (const t of ctx.daily.tasks) {
      if (!this.inShift(t.id) || ctx.daily.isDone(t.id)) continue;
      switch (t.id) {
        case 'chao_molhado':
          this.floorMarkers('chao_molhado', 'daily_puddle', 'Secar a poça', DAILY_LINES.puddle, 'squeegee', true);
          break;
        case 'carrinhos':
          this.floorMarkers('carrinhos', 'daily_cart', 'Recolher o carrinho', DAILY_LINES.cart, 'pickup', false);
          break;
        case 'caixas_vazias':
          this.floorMarkers('caixas_vazias', 'daily_box', 'Desmontar a caixa', DAILY_LINES.boxes, 'paper', false);
          break;
        case 'validade':
          this.objectMarkers('validade', 'daily_tag', 'Conferir validade');
          break;
        case 'etiquetas':
          this.objectMarkers('etiquetas', 'daily_price', 'Trocar a etiqueta');
          break;
        case 'padaria':
          this.objectMarkers('padaria', 'daily_bread', 'Repor pão');
          break;
        default:
          break;
      }
    }
  }

  /** Alvos no chão (poças, carrinhos, caixas): somem quando resolvidos. */
  private floorMarkers(
    id: DailyTaskId,
    texture: string,
    label: string,
    pool: readonly DialogueLine[][],
    sound: Parameters<typeof sfx>[0],
    flat: boolean,
  ): void {
    const { scene, ctx, interactions } = this.d;
    const task = ctx.daily.task(id)!;
    for (const key of task.targets) {
      if (task.doneTargets.includes(key)) continue;
      const [tx, ty] = key.split(',').map(Number);
      const cx = tx * TILE + TILE / 2;
      const cy = ty * TILE + TILE / 2;
      const img = flat
        ? scene.add.image(cx, cy + 2, texture).setDepth(-900)
        : scene.add.image(cx, (ty + 1) * TILE - 2, texture).setOrigin(0.5, 1).setDepth((ty + 1) * TILE - 3);
      if (flat) scene.tweens.add({ targets: img, alpha: 0.75, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.markers.push(img);
      const iid = `daily_${id}_${key}`;
      this.markerIds.push(iid);
      interactions.register({
        id: iid,
        area: new Phaser.Geom.Rectangle(tx * TILE + 2, ty * TILE + 4, TILE - 4, TILE - 6),
        label: () => label,
        anchor: () => ({ x: cx, y: flat ? cy - 4 : cy - 14 }),
        priority: 1,
        enabled: () => !task.doneTargets.includes(key) && this.inShift(id),
        onInteract: () =>
          void this.act(id, pickOne(pool), key, () => {
            sfx(sound);
            scene.tweens.killTweensOf(img);
            scene.tweens.add({ targets: img, alpha: 0, scale: 0.4, duration: 300, onComplete: () => img.setVisible(false) });
          }),
      });
    }
  }

  /** Alvos em objetos (prateleiras, estantes de pão): plaquinha pulando em cima. */
  private objectMarkers(id: DailyTaskId, texture: string, label: string): void {
    const { scene, ctx, interactions } = this.d;
    const task = ctx.daily.task(id)!;
    for (const objId of task.targets) {
      if (task.doneTargets.includes(objId)) continue;
      const obj = this.d.world.objects.get(objId);
      if (!obj) continue;
      const top = obj.sprite.y - obj.sprite.displayHeight;
      const tag = scene.add.image(obj.sprite.x, top - 2, texture).setOrigin(0.5, 1).setDepth(49000);
      scene.tweens.add({ targets: tag, y: top - 5, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.markers.push(tag);
      const iid = `daily_${id}_${objId}`;
      this.markerIds.push(iid);
      interactions.register({
        id: iid,
        area: obj.area,
        label: () => label,
        anchor: () => ({ x: obj.sprite.x, y: top - 12 }),
        priority: 1,
        enabled: () => !task.doneTargets.includes(objId) && this.inShift(id),
        onInteract: () => {
          let lines: readonly DialogueLine[];
          let after: (() => void) | undefined;
          if (id === 'validade') {
            const bad = task.bad?.includes(objId);
            lines = pickOne(bad ? DAILY_LINES.expiryBad : DAILY_LINES.expiryOk);
            after = () => bad && sfx('error');
          } else lines = pickOne(id === 'padaria' ? DAILY_LINES.bread : DAILY_LINES.price);
          sfx(id === 'padaria' ? 'pickup' : 'paper');
          void this.act(id, lines, objId, () => {
            tag.setVisible(false);
            after?.();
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
        enabled: () => ctx.daily.isOpen('senhas_acougue') && this.inShift('senhas_acougue'),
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
      interactions.register({
        id: 'daily_checkout',
        area: checkout.area,
        label: () => 'Passar compras no caixa 2',
        anchor: () => ({ x: checkout.sprite.x, y: checkout.sprite.y - checkout.sprite.displayHeight }),
        priority: 1,
        enabled: () => ctx.daily.isOpen('caixa_pico') && this.inShift('caixa_pico'),
        onInteract: () => {
          sfx('beep3');
          this.d.onCheckoutServe?.();
          void this.act('caixa_pico', pickOne(DAILY_LINES.checkout));
        },
      });
    }
    const fruit = world.objects.get('fruit_stand');
    if (fruit) {
      interactions.register({
        id: 'daily_fruit',
        area: fruit.area,
        label: () => 'Separar frutas machucadas',
        anchor: () => ({ x: fruit.sprite.x, y: fruit.sprite.y - fruit.sprite.displayHeight }),
        priority: 1,
        enabled: () => ctx.daily.isOpen('hortifruti') && this.inShift('hortifruti'),
        onInteract: () => {
          sfx('pickup');
          void this.act('hortifruti', pickOne(DAILY_LINES.fruit));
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
    const def0 = DAILY_TASKS[id];
    if (ctx.time.minutes < def0.window.from) return void ctx.dialogue.play(DAILY_LINES.tooEarly(def0.shift, clockLabel(def0.window.from)));
    if (ctx.time.minutes >= def0.window.to) return void ctx.dialogue.play(DAILY_LINES.tooLate);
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
      if (finished) this.buildMarkers();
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
    makeTexture(scene, 'daily_cart', 18, 16, (p) => {
      // carrinho largado (de lado)
      p.rect(1, 2, 3, 1, '#2a1a12');
      p.rect(3, 3, 14, 1, '#2a1a12');
      p.rect(4, 4, 12, 6, '#8a98a8');
      for (let x = 5; x < 16; x += 2) p.rect(x, 4, 1, 6, '#c8d2dc');
      p.rect(4, 10, 12, 1, '#2a1a12');
      p.rect(5, 11, 1, 2, '#2a1a12');
      p.rect(14, 11, 1, 2, '#2a1a12');
      p.rect(4, 13, 3, 3, '#2a1a12');
      p.rect(13, 13, 3, 3, '#2a1a12');
      p.rect(5, 14, 1, 1, '#8a98a8');
      p.rect(14, 14, 1, 1, '#8a98a8');
    });
    makeTexture(scene, 'daily_box', 18, 12, (p) => {
      // caixa vazia aberta
      p.rect(2, 3, 14, 9, '#2a1a12');
      p.rect(3, 4, 12, 7, '#c08a52');
      p.rect(3, 4, 12, 2, '#8a5a32');
      p.rect(0, 1, 5, 3, '#d8a468');
      p.rect(13, 1, 5, 3, '#d8a468');
      p.rect(7, 7, 4, 1, '#8a5a32');
    });
    makeTexture(scene, 'daily_price', 9, 12, (p) => {
      p.rect(1, 0, 7, 9, '#2a1a12');
      p.rect(2, 1, 5, 7, '#f2c230');
      p.rect(3, 3, 3, 1, '#8a2a1e');
      p.rect(3, 5, 3, 1, '#8a2a1e');
      p.rect(3, 9, 3, 1, '#2a1a12');
      p.rect(4, 10, 1, 2, '#2a1a12');
    });
    makeTexture(scene, 'daily_bread', 12, 12, (p) => {
      p.rect(1, 0, 10, 9, '#2a1a12');
      p.rect(2, 1, 8, 7, '#fff8e6');
      p.rect(3, 3, 6, 3, '#d08a3a');
      p.rect(4, 3, 1, 1, '#f0c070');
      p.rect(6, 3, 1, 1, '#f0c070');
      p.rect(5, 9, 2, 1, '#2a1a12');
      p.rect(5, 10, 1, 2, '#2a1a12');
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
