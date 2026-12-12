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
  /** Abre o minijogo do caixa com quantos clientes faltam. */
  onCheckoutGame?: (customers: number) => void;
}

/** Objeto de cada tarefa fixa (para a seta-guia). */
const FIXED_TARGET: Partial<Record<DailyTaskId, string>> = {
  caixa_pico: 'checkout_2',
  senhas_acougue: 'ticketMachine',
  hortifruti: 'fruit_stand',
};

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
  /** Alvos do turno de agora, para a seta-guia (posição em px + se já foi feito). */
  private guideTargets: { x: number; y: number; done: () => boolean }[] = [];
  private guide: Phaser.GameObjects.Image | null = null;
  private guideT = 0;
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
        stockTiles: this.tilesIn([3, 4, 5, 6, 7], { from: 2, to: 32 }, ',').filter((k) => {
          const [x, y] = k.split(',').map(Number);
          return !(x >= 9 && x <= 13 && y <= 4); // geladeira e papelão do Tito
        }),
      });
      this.d.requestSave();
    }
    this.moveHiddenCarts();
    this.shownShift = shiftAt(ctx.time.minutes)?.id ?? null;
    this.buildMarkers();
  }

  /**
   * Saves antigos sorteavam os carrinhos largados na frente da loja, do lado
   * da fila de carrinhos de verdade, onde quase não dava pra ver. Os que
   * ainda faltam vão para os corredores.
   */
  private moveHiddenCarts(): void {
    const task = this.d.ctx.daily.task('carrinhos');
    if (!task) return;
    const used = new Set<string>(this.d.ctx.daily.tasks.flatMap((t) => t.targets));
    const free = this.floorTiles().filter((k) => !used.has(k));
    let changed = false;
    task.targets = task.targets.map((k) => {
      const y = Number(k.split(',')[1]);
      if (task.doneTargets.includes(k) || PUDDLE_ROWS.includes(y) || !free.length) return k;
      changed = true;
      return free.splice(Math.floor(Math.random() * free.length), 1)[0];
    });
    if (changed) this.d.requestSave();
  }

  /** Abertura do dia: quantas tarefas e quais são as da manhã. */
  introLines(): DialogueLine[] | null {
    const tasks = this.d.ctx.daily.tasks;
    if (!tasks.length) return null;
    const morning = tasks.filter((t) => DAILY_TASKS[t.id].shift === 'manha').map((t) => DAILY_TASKS[t.id].text.toLowerCase());
    return DAILY_LINES.intro(morning, tasks.length);
  }

  /** Troca de turno: libera os alvos do turno novo e tira os do anterior. */
  update(delta = 16): void {
    const { ctx } = this.d;
    if (ctx.time.day < 2 || ctx.daily.day !== ctx.time.day) {
      this.guide?.setVisible(false);
      return;
    }
    this.updateGuide(delta);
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
    this.guideTargets = [];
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
        default: {
          // tarefas fixas (caixa 2, senhas, frutas): a seta-guia aponta pro objeto
          const objType = FIXED_TARGET[t.id];
          const obj = objType ? this.findFixed(objType) : null;
          if (obj) this.guideTargets.push({ x: obj.sprite.x, y: obj.sprite.y - 8, done: () => ctx.daily.isDone(t.id) });
          break;
        }
      }
    }
  }

  private findFixed(idOrType: string) {
    const byId = this.d.world.objects.get(idOrType);
    if (byId) return byId;
    return [...this.d.world.objects.values()].find((o) => o.def.type === idOrType) ?? null;
  }

  /**
   * Seta-guia: quando o alvo mais perto do turno está longe, uma setinha gira
   * em volta da Vivi apontando pra ele.
   */
  private updateGuide(delta: number): void {
    const { scene, player, ctx } = this.d;
    const blocked = ctx.dialogue.isOpen || ctx.cutscene || ctx.paused || ctx.friendsOpen;
    let best: { x: number; y: number } | null = null;
    let bestD = Infinity;
    for (const t of this.guideTargets) {
      if (t.done()) continue;
      const dist = Phaser.Math.Distance.Between(player.x, player.y, t.x, t.y);
      if (dist < bestD) {
        bestD = dist;
        best = t;
      }
    }
    const show = !!best && !blocked && bestD > TILE * 6;
    if (!show) {
      this.guide?.setVisible(false);
      return;
    }
    if (!this.guide) this.guide = scene.add.image(0, 0, 'daily_guide').setDepth(97000).setScale(1.5);
    this.guideT += delta;
    const ang = Phaser.Math.Angle.Between(player.x, player.y - 16, best!.x, best!.y);
    const r = 26 + Math.sin(this.guideT / 160) * 3;
    this.guide
      .setVisible(true)
      .setPosition(player.x + Math.cos(ang) * r, player.y - 16 + Math.sin(ang) * r)
      .setRotation(ang)
      .setAlpha(0.9);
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
      // setinha pulando em cima (carrinhos e caixas ficam fáceis de ver de longe)
      let arrow: Phaser.GameObjects.Image | null = null;
      if (!flat) {
        const top = (ty + 1) * TILE - 2 - img.displayHeight - 3;
        arrow = scene.add.image(cx, top, 'daily_arrow').setOrigin(0.5, 1).setDepth(49000);
        scene.tweens.add({ targets: arrow, y: top - 4, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        this.markers.push(arrow);
      }
      this.guideTargets.push({ x: cx, y: cy, done: () => task.doneTargets.includes(key) });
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
            if (arrow) {
              scene.tweens.killTweensOf(arrow);
              arrow.setVisible(false);
            }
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
      this.guideTargets.push({ x: obj.sprite.x, y: obj.sprite.y - 8, done: () => task.doneTargets.includes(objId) });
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
          const t = ctx.daily.task('caixa_pico');
          const left = t ? DAILY_TASKS.caixa_pico.required - t.progress : 1;
          if (this.d.onCheckoutGame) this.d.onCheckoutGame(Math.max(1, left));
          else {
            sfx('beep3');
            this.d.onCheckoutServe?.();
            void this.act('caixa_pico', pickOne(DAILY_LINES.checkout));
          }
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

  /** Volta do minijogo do caixa: cada cliente atendido conta 1 na tarefa. */
  async serveCheckout(res: { served: number; mistakes: number; tips: number }): Promise<void> {
    const { ctx, fx, player, scene } = this.d;
    if (res.served <= 0 || !ctx.daily.isOpen('caixa_pico')) return;
    const def = DAILY_TASKS.caixa_pico;
    let finished = false;
    for (let i = 0; i < res.served && ctx.daily.isOpen('caixa_pico'); i++) {
      finished = ctx.daily.advance('caixa_pico') || finished;
      ctx.time.advance(def.minutes);
      ctx.stats.changeEnergy(-TASK_ENERGY);
      this.d.onCheckoutServe?.();
    }
    if (res.tips > 0) ctx.stats.addMoney(res.tips);
    const t = ctx.daily.task('caixa_pico')!;
    fx.floatText(player.x, player.y - 46, `${t.progress}/${def.required}`, '#fff2b0');
    if (finished && res.mistakes === 0) ctx.world.flags.checkoutPerfect = ctx.time.day;
    const lines = DAILY_LINES.checkoutResult(res.served, res.mistakes, res.tips);
    if (finished && !t.rewarded) {
      ctx.daily.markRewarded('caixa_pico');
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
    await ctx.dialogue.play(lines);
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
    makeTexture(scene, 'daily_arrow', 11, 10, (p) => {
      // setinha amarela apontando pra baixo
      const o = '#2a1a12';
      p.rect(0, 0, 11, 5, o);
      p.rect(2, 5, 7, 2, o);
      p.rect(4, 7, 3, 2, o);
      p.rect(5, 9, 1, 1, o);
      p.rect(1, 1, 9, 3, '#f2c230');
      p.rect(3, 4, 5, 2, '#f2c230');
      p.rect(5, 6, 1, 2, '#f2c230');
      p.rect(1, 1, 9, 1, '#fff1a8');
    });
    makeTexture(scene, 'daily_guide', 10, 9, (p) => {
      // seta-guia apontando pra direita (gira na direção do alvo)
      const o = '#2a1a12';
      p.rect(0, 3, 6, 3, o);
      p.rect(5, 0, 2, 9, o);
      p.rect(7, 1, 1, 7, o);
      p.rect(8, 2, 1, 5, o);
      p.rect(9, 3, 1, 3, o);
      p.rect(1, 4, 6, 1, '#f2c230');
      p.rect(6, 1, 1, 7, '#f2c230');
      p.rect(7, 2, 1, 5, '#f2c230');
      p.rect(8, 3, 1, 3, '#f2c230');
    });
    makeTexture(scene, 'daily_cart', 18, 16, (p) => {
      // carrinho largado: vermelho (os da loja são cinza) e com um miojo esquecido dentro
      p.rect(1, 2, 3, 1, '#2a1a12');
      p.rect(3, 3, 14, 1, '#2a1a12');
      p.rect(4, 4, 12, 6, '#c8443a');
      for (let x = 5; x < 16; x += 2) p.rect(x, 4, 1, 6, '#f08a6a');
      p.rect(8, 2, 5, 3, '#2a1a12');
      p.rect(9, 2, 3, 2, '#f2c230');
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
