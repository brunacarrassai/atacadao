import Phaser from 'phaser';
import { CUSTOMER_VARIANTS, customerKey, makeCustomerTextures } from '../art/CustomerArt';
import { sfx } from '../audio/AudioEngine';
import { TILE } from '../constants';
import type { Direction } from '../data/characters';
import type { DialogueLine } from '../data/dialogues';
import { MAP_OBJECTS, SPAWNS } from '../data/map';
import { Walk, type Tile } from './Walk';
import type { Player } from '../entities/Player';
import type { GameContext } from '../GameContext';
import type { InteractionSystem } from '../systems/InteractionSystem';

// ------------------------------------------------------------------ mapa


/** Área da loja onde clientes andam (linhas). */
const STORE_ROWS = { from: 10, to: 24 };
const DOOR: Tile = { x: 17, y: 24 };
/** Filas: posição 0 é quem está sendo atendido (de frente para o caixa). */
const QUEUES: Record<1 | 2, Tile[]> = {
  1: [
    { x: 4, y: 20 },
    { x: 4, y: 19 },
    { x: 5, y: 19 },
    { x: 6, y: 19 },
    { x: 7, y: 19 },
    { x: 8, y: 19 },
  ],
  2: [
    { x: 9, y: 20 },
    { x: 10, y: 20 },
    { x: 12, y: 20 },
    { x: 13, y: 20 },
    { x: 14, y: 20 },
    { x: 15, y: 20 },
  ],
};

/** Clientes ligados? (desligados por enquanto: a loja fica só com a equipe) */
export const CUSTOMERS_ENABLED = false;

const SPEED = 42; // px/s
const SERVE_MS: [number, number] = [5000, 8000];
const PICK_MS: [number, number] = [1400, 2800];

/** Ritmo de chegada: normal e na hora do pico (12:00-14:00). */
const RATE = {
  normal: { every: 9000, max: 5 },
  peak: { every: 3200, max: 11 },
};
const PEAK = { from: 12 * 60, to: 14 * 60 };
const OPEN = { from: 8 * 60 + 10, to: 16 * 60 + 40 };

const CUSTOMER_TALK: DialogueLine[][] = [
  [
    { speaker: 'narrador', text: 'Cliente: "Moça, onde fica o café?"' },
    { speaker: 'vivi', text: 'Corredor 1, do lado do macarrão. Bem onde ninguém procura.', expression: 'happy' },
  ],
  [
    { speaker: 'narrador', text: 'Cliente: "Esse preço da placa vale pra caixa fechada ou pra unidade?"' },
    { speaker: 'vivi', text: '...Vou perguntar pra Ruiva. Ela que fez a placa.', expression: 'surprised' },
  ],
  [
    { speaker: 'narrador', text: 'Cliente: "Vocês têm aquele biscoito que saiu de linha em 2009?"' },
    { speaker: 'vivi', text: 'Infelizmente ele não voltou. A gente também sente falta.' },
  ],
  [
    { speaker: 'narrador', text: 'Cliente: "O pão tá saindo agora?"' },
    { speaker: 'vivi', text: 'O Thiago acabou de tirar uma fornada. Corre!', expression: 'happy' },
  ],
  [
    { speaker: 'narrador', text: 'Cliente: "Aquele cachorro trabalha aqui?"' },
    { speaker: 'vivi', text: 'O Calebe? Ele é o mascote. Tem mais tempo de casa que eu.', expression: 'happy' },
  ],
  [
    { speaker: 'narrador', text: 'Cliente: "Tem algum caixa vazio?"' },
    { speaker: 'vivi', text: 'O 1 e o 2 tão abertos. Escolhe a fila da Babi, ela é rápida.' },
  ],
  [
    { speaker: 'narrador', text: 'O cliente olha a lista de compras, olha a prateleira, olha a lista de novo.' },
    { speaker: 'vivi', text: 'Precisa de ajuda?' },
    { speaker: 'narrador', text: 'Cliente: "Não, não. Só tô decidindo se eu mereço o chocolate."' },
  ],
];

/** Lugares onde o cliente para e escolhe produtos (tile + para onde olhar). */
interface Spot extends Tile {
  face: Direction;
}

type State = 'enter' | 'walk' | 'pick' | 'toQueue' | 'queue' | 'paying' | 'leave' | 'gone';

class Customer {
  readonly sprite: Phaser.GameObjects.Sprite;
  private shadow: Phaser.GameObjects.Image;
  private cart: Phaser.GameObjects.Container;
  private cartItems: Phaser.GameObjects.Graphics;
  state: State = 'enter';
  facing: Direction = 'up';
  path: Tile[] = [];
  timer = 0;
  stops: number;
  items = 0;
  queue: 1 | 2 | null = null;
  slot = -1;
  readonly id: string;
  readonly area = new Phaser.Geom.Rectangle(0, 0, 18, 20);

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    readonly variant: number,
    n: number,
  ) {
    this.id = `customer_${n}`;
    const key = customerKey(variant);
    this.shadow = scene.add.image(x, y, 'shadow').setAlpha(0);
    this.sprite = scene.add.sprite(x, y, key, 12).setOrigin(0.5, 1).setAlpha(0);
    const cartImg = scene.add.image(0, 0, 'cart').setOrigin(0.5, 1);
    this.cartItems = scene.add.graphics();
    this.cart = scene.add.container(x, y, [cartImg, this.cartItems]).setAlpha(0);
    this.stops = 2 + Math.floor(Math.random() * 3);
    scene.tweens.add({ targets: [this.sprite, this.shadow, this.cart], alpha: 1, duration: 500 });
  }

  get x(): number {
    return this.sprite.x;
  }

  get y(): number {
    return this.sprite.y;
  }

  /** Mais um produto no carrinho (bloquinhos coloridos no cesto). */
  addItem(): void {
    this.items++;
    const colors = ['#c8372d', '#f0c43a', '#3f9a4a', '#3f7fbf', '#e8e2d6', '#d86a8a', '#8a5a2e'];
    const i = this.items - 1;
    if (i >= 8) return;
    const col = i % 4;
    const row = Math.floor(i / 4);
    this.cartItems.fillStyle(Phaser.Display.Color.HexStringToColor(colors[(this.variant + i) % colors.length]).color, 1);
    this.cartItems.fillRect(-8 + col * 4, -18 - row * 4, 3, 4);
  }

  walkTo(tile: Tile, grid: Walk): boolean {
    const from = { x: Math.floor(this.x / TILE), y: Math.floor((this.y - 1) / TILE) };
    const path = grid.path(from, tile);
    if (!path) return false;
    this.path = path;
    return true;
  }

  /** Move pelo caminho. Retorna true quando chegou. */
  step(dt: number): boolean {
    if (!this.path.length) {
      this.idle();
      return true;
    }
    const next = this.path[0];
    const tx = next.x * TILE + TILE / 2;
    const ty = (next.y + 1) * TILE - 2;
    const dx = tx - this.x;
    const dy = ty - this.y;
    const dist = Math.hypot(dx, dy);
    const move = SPEED * dt;
    if (dist <= move) {
      this.sprite.setPosition(tx, ty);
      this.path.shift();
    } else {
      this.sprite.setPosition(this.x + (dx / dist) * move, this.y + (dy / dist) * move);
    }
    const dir: Direction = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    this.walkAnim(dir);
    if (!this.path.length) {
      this.idle();
      return true;
    }
    return false;
  }

  slide(dx: number, dy: number): void {
    this.sprite.setPosition(this.x + dx, this.y + dy);
  }

  face(dir: Direction): void {
    this.facing = dir;
    this.idle();
  }

  private walkAnim(dir: Direction): void {
    this.facing = dir;
    this.sprite.anims.play(`${customerKey(this.variant)}_walk_${dir}`, true);
  }

  idle(): void {
    this.sprite.anims.stop();
    const row = { down: 0, left: 1, right: 2, up: 3 }[this.facing];
    this.sprite.setFrame(row * 4);
  }

  sync(): void {
    const x = Math.round(this.x);
    const y = Math.round(this.y);
    this.sprite.setPosition(x, y);
    this.sprite.setDepth(y);
    this.shadow.setPosition(x, y - 1).setDepth(y - 0.5);
    // carrinho na frente da pessoa, conforme a direção
    const off = { down: [0, 12, 1], up: [0, -10, -1], right: [15, 1, 0.5], left: [-15, 1, 0.5] }[this.facing];
    this.cart.setPosition(x + off[0], y + off[1]).setDepth(y + off[2]);
    this.area.setTo(x - 9, y - 22, 18, 22);
  }

  fade(alpha: number): void {
    this.sprite.setAlpha(alpha);
    this.shadow.setAlpha(alpha);
    this.cart.setAlpha(alpha);
  }

  destroy(): void {
    this.sprite.destroy();
    this.shadow.destroy();
    this.cart.destroy();
  }
}

export interface CustomerDeps {
  scene: Phaser.Scene;
  ctx: GameContext;
  player: Player;
  interactions: InteractionSystem;
}

/**
 * Clientes da loja: entram pela porta, passeiam pelos corredores enchendo o
 * carrinho, fazem fila no caixa 1 ou 2 e vão embora. Na hora do pico vem
 * muito mais gente.
 */
export class Customers {
  private list: Customer[] = [];
  private walk = new Walk({ rows: STORE_ROWS });
  private spots: Spot[] = [];
  private spawnTimer = 2500;
  private count = 0;
  private serveTimers: Record<1 | 2, number> = { 1: 0, 2: 0 };

  constructor(private readonly d: CustomerDeps) {
    makeCustomerTextures(d.scene);
    this.makeAnims();
    this.spots = this.findSpots();
  }

  /** Quantas pessoas estão na fila de cada caixa. */
  queueLength(n: 1 | 2): number {
    return this.list.filter((c) => c.queue === n && (c.state === 'queue' || c.state === 'toQueue' || c.state === 'paying')).length;
  }

  /** A Vivi atendeu o primeiro da fila do caixa (tarefa do pico). */
  serveHead(n: 1 | 2): boolean {
    const head = this.list.find((c) => c.queue === n && c.slot === 0 && c.state === 'queue');
    if (!head) return false;
    this.pay(head);
    return true;
  }

  update(deltaMs: number, blocked: boolean): void {
    if (blocked || !CUSTOMERS_ENABLED) return;
    const dt = deltaMs / 1000;
    this.spawn(deltaMs);
    for (const q of [1, 2] as const) this.updateCashier(q, deltaMs);
    for (const c of this.list) this.updateCustomer(c, dt, deltaMs);
    const gone = this.list.filter((c) => c.state === 'gone');
    for (const c of gone) {
      this.d.interactions.unregister(c.id);
      c.destroy();
    }
    if (gone.length) this.list = this.list.filter((c) => c.state !== 'gone');
  }

  /** Começo do dia: loja vazia. */
  reset(): void {
    for (const c of this.list) {
      this.d.interactions.unregister(c.id);
      c.destroy();
    }
    this.list = [];
    this.spawnTimer = 2500;
  }

  // ------------------------------------------------------------ chegada

  private spawn(deltaMs: number): void {
    const m = this.d.ctx.time.minutes;
    if (m < OPEN.from || m > OPEN.to) return;
    const peak = m >= PEAK.from && m < PEAK.to;
    const rate = peak ? RATE.peak : RATE.normal;
    this.spawnTimer -= deltaMs;
    if (this.spawnTimer > 0) return;
    this.spawnTimer = rate.every * (0.7 + Math.random() * 0.6);
    if (this.list.length >= rate.max) return;

    const x = DOOR.x * TILE + TILE / 2 + (Math.random() < 0.5 ? -TILE : 0);
    const c = new Customer(this.d.scene, x, (DOOR.y + 1) * TILE + 14, Math.floor(Math.random() * CUSTOMER_VARIANTS), this.count++);
    c.facing = 'up';
    c.path = [{ x: Math.floor(x / TILE), y: DOOR.y }];
    this.list.push(c);
    this.d.interactions.register({
      id: c.id,
      area: c.area,
      label: () => 'Conversar com cliente',
      anchor: () => ({ x: c.x, y: c.y - 46 }),
      enabled: () => c.state !== 'leave' && c.state !== 'enter',
      onInteract: () => void this.talk(c),
    });
  }

  private async talk(c: Customer): Promise<void> {
    const { player, ctx } = this.d;
    const prev = c.facing;
    const dx = player.x - c.x;
    const dy = player.y - c.y;
    c.face(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
    c.sync();
    await ctx.dialogue.play(CUSTOMER_TALK[Math.floor(Math.random() * CUSTOMER_TALK.length)]);
    if (c.state === 'pick' || c.state === 'queue' || c.state === 'paying') c.face(prev);
  }

  // ------------------------------------------------------------ comportamento

  private updateCustomer(c: Customer, dt: number, deltaMs: number): void {
    switch (c.state) {
      case 'enter':
        if (c.step(dt)) this.nextStop(c);
        break;
      case 'walk':
        if (c.step(dt)) {
          c.state = 'pick';
          c.timer = rand(PICK_MS);
          c.face(c.facing);
        }
        break;
      case 'pick':
        c.timer -= deltaMs;
        if (c.timer <= 0) {
          c.addItem();
          if (Math.random() < 0.5) c.addItem();
          c.stops--;
          if (c.stops > 0) this.nextStop(c);
          else this.joinQueue(c);
        }
        break;
      case 'toQueue':
        if (c.step(dt)) {
          c.state = 'queue';
          c.face(c.slot === 0 ? 'down' : c.queue === 1 && c.slot === 1 ? 'down' : 'left');
        }
        break;
      case 'queue':
        break;
      case 'paying':
        c.timer -= deltaMs;
        if (c.timer <= 0) {
          c.state = 'leave';
          if (!c.walkTo(DOOR, this.walk)) c.path = [];
        }
        break;
      case 'leave':
        if (c.step(dt)) {
          // passa pela porta e some
          c.facing = 'down';
          c.slide(0, SPEED * dt);
          c.sprite.anims.play(`${customerKey(c.variant)}_walk_down`, true);
          c.fade(Math.max(0, c.sprite.alpha - dt * 2));
          if (c.sprite.alpha <= 0.02) c.state = 'gone';
        }
        break;
    }
    if (c.state !== 'gone') c.sync();
  }

  private nextStop(c: Customer): void {
    for (let tries = 0; tries < 6; tries++) {
      const s = this.spots[Math.floor(Math.random() * this.spots.length)];
      if (this.list.some((o) => o !== c && o.path.length && o.path[o.path.length - 1].x === s.x && o.path[o.path.length - 1].y === s.y)) continue;
      if (c.walkTo(s, this.walk)) {
        c.state = 'walk';
        const face = s.face;
        // ao chegar, vira para a prateleira
        const orig = c.step.bind(c);
        c.step = (dt: number) => {
          const done = orig(dt);
          if (done) {
            c.facing = face;
            c.step = orig;
          }
          return done;
        };
        return;
      }
    }
    this.joinQueue(c);
  }

  private joinQueue(c: Customer): void {
    const q: 1 | 2 = this.queueLength(1) < this.queueLength(2) ? 1 : this.queueLength(2) < this.queueLength(1) ? 2 : Math.random() < 0.5 ? 1 : 2;
    const slot = this.queueLength(q);
    if (slot >= QUEUES[q].length) {
      // fila lotada: desiste e passeia mais um pouco
      c.stops = 1;
      this.nextStop(c);
      return;
    }
    c.queue = q;
    c.slot = slot;
    c.state = 'toQueue';
    if (!c.walkTo(QUEUES[q][slot], this.walk)) c.path = [];
  }

  /** Ana (caixa 1) e Babi (caixa 2) atendem o primeiro da fila. */
  private updateCashier(q: 1 | 2, deltaMs: number): void {
    const head = this.list.find((c) => c.queue === q && c.slot === 0 && c.state === 'queue');
    if (!head) {
      this.serveTimers[q] = rand(SERVE_MS);
      return;
    }
    this.serveTimers[q] -= deltaMs;
    if (this.serveTimers[q] <= 0) {
      this.pay(head);
      this.serveTimers[q] = rand(SERVE_MS);
    }
  }

  private pay(c: Customer): void {
    c.state = 'paying';
    c.timer = 900;
    // bipe só se a Vivi estiver por perto
    if (Phaser.Math.Distance.Between(c.x, c.y, this.d.player.x, this.d.player.y) < 160) sfx('beep');
    const q = c.queue!;
    c.queue = null;
    c.slot = -1;
    // todo mundo anda uma posição
    for (const o of this.list) {
      if (o.queue !== q || o.slot <= 0) continue;
      o.slot--;
      o.state = 'toQueue';
      if (!o.walkTo(QUEUES[q][o.slot], this.walk)) o.path = [];
    }
  }

  // ------------------------------------------------------------ preparação

  private findSpots(): Spot[] {
    const spots: Spot[] = [];
    const add = (x: number, y: number, face: Direction) => {
      if (this.walk.isFree({ x, y }) && !Object.values(SPAWNS).some((s) => Math.floor(s.tx) === x && (s.ty === y || s.ty === y + 1))) spots.push({ x, y, face });
    };
    for (const o of MAP_OBJECTS) {
      if (o.type === 'shelf') {
        for (let x = o.tx; x < o.tx + (o.w ?? 1); x++) {
          add(x, o.ty + 1, 'up');
          if (Math.random() < 0.4) add(x, o.ty - 1, 'down');
        }
      }
      if (o.type === 'bakeryCase' || o.type === 'cakeCase' || o.type === 'fruitStand' || o.type === 'butcherCase' || o.type === 'mugShelf') {
        for (let x = o.tx; x < o.tx + (o.w ?? 1); x++) add(x, o.ty + 1, 'up');
      }
    }
    return spots;
  }

  private makeAnims(): void {
    const anims = this.d.scene.anims;
    const dirs: Direction[] = ['down', 'left', 'right', 'up'];
    for (let v = 0; v < CUSTOMER_VARIANTS; v++) {
      const key = customerKey(v);
      dirs.forEach((dir, row) => {
        const animKey = `${key}_walk_${dir}`;
        if (anims.exists(animKey)) return;
        anims.create({
          key: animKey,
          frames: [0, 1, 2, 3].map((c) => ({ key, frame: row * 4 + c })),
          frameRate: 8,
          repeat: -1,
        });
      });
    }
  }
}

function rand([a, b]: [number, number]): number {
  return a + Math.random() * (b - a);
}
