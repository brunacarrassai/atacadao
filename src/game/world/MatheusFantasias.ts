import Phaser from 'phaser';
import { TILE } from '../constants';
import { applyCostume, type Costume } from '../data/costumes';
import { DIALOGUES, type DialogueLine } from '../data/dialogues';
import type { Direction } from '../data/characters';
import { NPC } from '../entities/NPC';
import type { Player } from '../entities/Player';
import { toast } from '../events';
import type { GameContext } from '../GameContext';
import { sfx } from '../audio/AudioEngine';
import { Walk, type Tile } from './Walk';
import type { WorldFx } from './WorldFx';

/** Horário em que ele aparece (17:00, fim do expediente). */
export const FANTASIAS_FROM = 17 * 60;
/** Entra pela porta da frente. */
const DOOR: Tile = { x: 18, y: 23 };
/** Não chega mais perto do que isso (tiles). */
const KEEP_DISTANCE = 2;
const STEP_MS = 650;
const SPEED = 58;

const GIGGLES = ['hehehe', 'hehe...', 'hihihi', 'he.', 'HEHEHE', '...'];

/**
 * NPC que anda: a área de conversa acompanha ele (a de NPC normal é fixa).
 */
export class StalkerNpc extends NPC {
  private readonly box = new Phaser.Geom.Rectangle();

  override get area(): Phaser.Geom.Rectangle {
    return this.box.setTo(this.x - 10, this.y - 14, 20, 16);
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    this.box.setTo(this.x - 10, this.y - 14, 20, 16);
  }
}

/**
 * Matheus Fantasias: aparece às 17h com a fantasia do dia e segue a Vivi
 * pela loja. Só anda quando ela está de costas; se ela olhar, ele congela
 * e fica encarando. De vez em quando solta uma risadinha.
 */
export class MatheusFantasias {
  private present = false;
  private moving = false;
  private stepMs = STEP_MS;
  private giggleMs = 5000;
  private costumeDay = -1;
  private costume!: Costume;
  private readonly walk = new Walk({ ignore: ['fantasias'] });

  constructor(
    _scene: Phaser.Scene,
    private readonly ctx: GameContext,
    readonly npc: StalkerNpc,
    private readonly player: Player,
    private readonly fx: WorldFx,
  ) {
    this.hide();
    this.syncCostume();
  }

  get isPresent(): boolean {
    return this.present;
  }

  /** Falas: apresentação, primeira vez com cada fantasia, depois falas da fantasia. */
  lines(): DialogueLine[] {
    const flags = this.ctx.world.flags;
    if (!flags.fantasiasMet) {
      flags.fantasiasMet = true;
      flags[`fantasias_seen_${this.costume.id}`] = true;
      return DIALOGUES.fantasiasIntro;
    }
    const seen = `fantasias_seen_${this.costume.id}`;
    const first = DIALOGUES[`fantasias_${this.costume.id}_first` as keyof typeof DIALOGUES] as DialogueLine[] | undefined;
    if (!flags[seen] && first) {
      flags[seen] = true;
      return first;
    }
    const own = (DIALOGUES[`fantasias_${this.costume.id}_idle` as keyof typeof DIALOGUES] as DialogueLine[][] | undefined) ?? [];
    const pool = [...own, ...DIALOGUES.fantasiasIdle];
    const i = Number(flags.fantasiasIdle ?? 0);
    flags.fantasiasIdle = (i + 1) % 1000;
    return pool[i % pool.length];
  }

  update(delta: number, blocked: boolean): void {
    this.syncCostume();
    const m = this.ctx.time.minutes;
    if (m < FANTASIAS_FROM) {
      if (this.present) this.hide();
      return;
    }
    if (!this.present) {
      if (!blocked) this.appear();
      return;
    }
    if (blocked || this.moving) return;

    const me = this.tileOf(this.npc.x, this.npc.y);
    const you = this.tileOf(this.player.x, this.player.y);
    const dist = Math.hypot(me.x - you.x, me.y - you.y);

    // risadinha de vez em quando, mais frequente de perto
    this.giggleMs -= delta * (dist <= KEEP_DISTANCE + 1 ? 1.6 : 1);
    if (this.giggleMs <= 0) {
      this.giggleMs = Phaser.Math.Between(5000, 9000);
      this.fx.floatText(this.npc.x, this.npc.y - 50, Phaser.Utils.Array.GetRandom(GIGGLES), '#ff6a6a');
    }

    this.stepMs -= delta;
    if (this.stepMs > 0) return;
    this.stepMs = STEP_MS;

    // ela está olhando pra ele? congela e encara
    if (this.isWatched() || dist <= KEEP_DISTANCE + 0.5) {
      this.npc.faceTowards(this.player.x, this.player.y);
      return;
    }
    const goal = this.pickGoal(me, you);
    const path = goal ? this.walk.path(me, goal) : null;
    if (!path || path.length === 0) {
      this.npc.faceTowards(this.player.x, this.player.y);
      return;
    }
    // poucos passos por vez: ele "aparece" mais perto a cada olhada
    this.moving = true;
    const towards: Direction = this.dirTo(this.player.x - this.npc.x, this.player.y - this.npc.y);
    void this.npc.walkPath(path.slice(0, 2), SPEED, towards).then(() => {
      this.npc.release();
      this.npc.faceTowards(this.player.x, this.player.y);
      this.moving = false;
    });
  }

  /** Troca a fantasia quando o dia muda. */
  private syncCostume(): void {
    const day = this.ctx.time.day;
    if (day === this.costumeDay) return;
    this.costumeDay = day;
    this.costume = applyCostume(day);
    this.npc.setSkin(this.costume.key);
    if (this.present) this.hide();
  }

  private appear(): void {
    this.present = true;
    this.npc.away = false;
    const x = DOOR.x * TILE + TILE / 2;
    const y = (DOOR.y + 1) * TILE - 2;
    this.npc.setPosition(x, y);
    this.npc.setVisible(true);
    this.npc.release();
    this.npc.face('up');
    this.setSolid(true);
    this.stepMs = 1500;
    this.giggleMs = 1200;
    sfx('door');
    toast('17:00... alguém entrou pela porta da frente.');
  }

  private hide(): void {
    this.present = false;
    this.moving = false;
    this.npc.away = true;
    this.npc.setVisible(false);
    this.setSolid(false);
  }

  private setSolid(on: boolean): void {
    const body = this.npc.collider.body as Phaser.Physics.Arcade.StaticBody;
    body.enable = on;
    if (on) {
      this.npc.collider.setPosition(this.npc.x, this.npc.y - 4);
      body.updateFromGameObject();
    }
  }

  /** A Vivi está virada para o lado dele (ele está "no campo de visão"). */
  private isWatched(): boolean {
    const dx = this.npc.x - this.player.x;
    const dy = this.npc.y - this.player.y;
    switch (this.player.facing) {
      case 'left':
        return dx < 0 && Math.abs(dy) < Math.abs(dx) * 1.4;
      case 'right':
        return dx > 0 && Math.abs(dy) < Math.abs(dx) * 1.4;
      case 'up':
        return dy < 0 && Math.abs(dx) < Math.abs(dy) * 1.4;
      default:
        return dy > 0 && Math.abs(dx) < Math.abs(dy) * 1.4;
    }
  }

  /** Um tile livre a ~2 de distância da Vivi, de preferência atrás dela. */
  private pickGoal(me: Tile, you: Tile): Tile | null {
    const back: Record<Direction, Tile> = { up: { x: 0, y: 1 }, down: { x: 0, y: -1 }, left: { x: 1, y: 0 }, right: { x: -1, y: 0 } };
    const b = back[this.player.facing];
    const options: Tile[] = [];
    for (let dy = -KEEP_DISTANCE; dy <= KEEP_DISTANCE; dy++) {
      for (let dx = -KEEP_DISTANCE; dx <= KEEP_DISTANCE; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== KEEP_DISTANCE) continue;
        const t = { x: you.x + dx, y: you.y + dy };
        if (this.walk.isFree(t)) options.push(t);
      }
    }
    if (!options.length) return null;
    const score = (t: Tile) => {
      const behind = (t.x - you.x) * b.x + (t.y - you.y) * b.y; // > 0 = atrás dela
      return Math.hypot(t.x - me.x, t.y - me.y) - behind * 1.5;
    };
    return options.sort((a, c) => score(a) - score(c))[0];
  }

  private tileOf(x: number, y: number): Tile {
    return { x: Math.floor(x / TILE), y: Math.floor((y - 2) / TILE) };
  }

  private dirTo(dx: number, dy: number): Direction {
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
  }
}
