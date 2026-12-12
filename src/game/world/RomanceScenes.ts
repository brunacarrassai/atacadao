import Phaser from 'phaser';
import { makeTexture } from '../art/Painter';
import { sfx } from '../audio/AudioEngine';
import { TILE } from '../constants';
import { FRIEND_DEFS } from '../data/friendship';
import { COUPLE_ROLES, COUPLE_SCENE, ROMANCE_SCENES, SPOTS, type RomanceScene } from '../data/romance';
import type { WorldFx } from './WorldFx';
import type { NPC } from '../entities/NPC';
import type { Player } from '../entities/Player';
import { toast } from '../events';
import type { GameContext } from '../GameContext';
import { Walk, type Tile } from './Walk';

export interface RomanceDeps {
  scene: Phaser.Scene;
  ctx: GameContext;
  player: Player;
  dorval: NPC;
  bruna: NPC;
  requestSave: () => void;
  fx: WorldFx;
}

/** Distância (px) da Vivi até o personagem do balão para a cena começar. */
const TRIGGER_DIST = TILE * 3.2;
const WALK_SPEED = 95;
/** Pontos de amizade com os dois ao fim de cada cena. */
const SCENE_FRIENDSHIP = 6;

/**
 * Cenas entre colegas: a história do Dorval e da Bruna. Uma cena por dia,
 * a partir do dia 2. Um balão com coração aparece em cima de quem "chama"
 * a cena; quando a Vivi chega perto, os dois andam até se encontrar,
 * conversam e voltam pro lugar.
 */
export class RomanceScenes {
  private marker: Phaser.GameObjects.Image;
  private playing = false;
  private t = 0;

  constructor(private readonly d: RomanceDeps) {
    makeTexture(d.scene, 'romance_marker', 13, 13, (p) => {
      const o = '#2a1a12';
      p.rect(1, 0, 11, 10, o);
      p.rect(0, 1, 13, 8, o);
      p.rect(2, 1, 9, 8, '#fff8e6');
      p.rect(1, 2, 11, 6, '#fff8e6');
      p.rect(4, 10, 3, 2, o);
      p.rect(5, 9, 2, 2, '#fff8e6');
      // coração
      const h = '#e8436a';
      p.rect(3, 3, 2, 2, h);
      p.rect(8, 3, 2, 2, h);
      p.rect(3, 4, 7, 2, h);
      p.rect(4, 6, 5, 1, h);
      p.rect(5, 7, 3, 1, h);
      p.rect(6, 8, 1, 1, h);
    });
    this.marker = d.scene.add.image(0, 0, 'romance_marker').setOrigin(0.5, 1).setDepth(60000).setVisible(false);
    // papéis voltam ao normal num jogo novo; viram "namorado(a)" depois da história
    if (this.isCouple) this.applyCoupleRoles();
    else {
      FRIEND_DEFS.dorval.role = BASE_ROLES.dorval;
      FRIEND_DEFS.bruna.role = BASE_ROLES.bruna;
    }
  }

  get isCouple(): boolean {
    return !!this.d.ctx.world.flags.dorvalBrunaCouple;
  }

  /** Cena que pode acontecer agora (ou null). */
  private pending(): RomanceScene | null {
    const { ctx } = this.d;
    const f = ctx.world.flags;
    if (f.brunaDating) return null;
    const step = Number(f.romanceStep ?? 0);
    const scene = ROMANCE_SCENES[step];
    if (!scene) return null;
    if (ctx.time.day < scene.minDay) return null;
    if (f.romanceDay === ctx.time.day) return null; // uma cena por dia
    const m = ctx.time.minutes;
    if (m < scene.window.from || m >= scene.window.to) return null;
    return scene;
  }

  update(delta: number, blocked: boolean): void {
    if (this.playing) return;
    if (this.isCouple) {
      this.updateCoupleScene(delta, blocked);
      return;
    }
    const scene = this.pending();
    if (!scene) {
      this.marker.setVisible(false);
      return;
    }
    const anchor = this.npc(scene.anchor);
    this.t += delta;
    this.marker
      .setVisible(true)
      .setPosition(Math.round(anchor.x), Math.round(anchor.y - anchor.displayHeight - 2 + Math.sin(this.t / 220) * 1.5));
    if (blocked) return;
    const dist = Phaser.Math.Distance.Between(this.d.player.x, this.d.player.y, anchor.x, anchor.y);
    if (dist < TRIGGER_DIST) void this.play(scene);
  }

  private npc(who: 'dorval' | 'bruna'): NPC {
    return who === 'dorval' ? this.d.dorval : this.d.bruna;
  }

  private async play(scene: RomanceScene): Promise<void> {
    const { ctx, player } = this.d;
    this.playing = true;
    this.marker.setVisible(false);
    ctx.cutscene = true;
    player.halt();
    try {
      if (scene.before) await ctx.dialogue.play(scene.before);

      // quem precisa anda até o lugar da cena (em paralelo)
      await Promise.all(scene.moves.map((m) => this.walk(m.who, m.to, m.face)));
      // quem ficou parado vira para o outro
      if (scene.moves.length === 1) {
        const mover = this.npc(scene.moves[0].who);
        const still = this.npc(scene.moves[0].who === 'dorval' ? 'bruna' : 'dorval');
        still.startTalk({ x: mover.x, y: mover.y });
      }
      player.faceTowards(this.npc(scene.anchor).x, this.npc(scene.anchor).y);

      if (scene.kissAfter !== undefined) {
        await ctx.dialogue.play(scene.lines.slice(0, scene.kissAfter + 1));
        await this.kiss();
        await ctx.dialogue.play(scene.lines.slice(scene.kissAfter + 1));
      } else await ctx.dialogue.play(scene.lines);
      sfx('heart');

      // todo mundo volta pro lugar
      await Promise.all(
        scene.moves.map((m) => this.walk(m.who, SPOTS[m.who], m.who === 'dorval' ? 'down' : 'down')),
      );
      this.d.dorval.release();
      this.d.bruna.release();

      if (scene.after) await ctx.dialogue.play(scene.after);

      const f = ctx.world.flags;
      f.romanceStep = Number(f.romanceStep ?? 0) + 1;
      f.romanceDay = ctx.time.day;
      ctx.friendship.add('dorval', SCENE_FRIENDSHIP);
      ctx.friendship.add('bruna', SCENE_FRIENDSHIP);
      const last = f.romanceStep >= ROMANCE_SCENES.length;
      if (last) {
        f.dorvalBrunaCouple = true;
        f.coupleSinceDay = ctx.time.day;
        this.applyCoupleRoles();
        sfx('fanfare');
        toast('Dorval e Bruna estão namorando!', 'icon_heart');
      } else {
        toast(`Cena vista: ${scene.title} (${f.romanceStep}/${ROMANCE_SCENES.length})`, 'icon_heart');
      }
      this.d.requestSave();
    } finally {
      ctx.cutscene = false;
      this.playing = false;
    }
  }

  /**
   * Beijinho: os dois se inclinam um pro outro, sobem coraçõezinhos e eles
   * voltam devagar. Usado no fim da história e no flagra do estoque.
   */
  private async kiss(long = true): Promise<void> {
    const { scene, fx } = this.d;
    const a = this.d.dorval;
    const b = this.d.bruna;
    const dir = Math.sign(b.x - a.x) || 1;
    const gap = Math.abs(b.x - a.x);
    const lean = Math.max(0, Math.min(8, (gap - 12) / 2));
    const ax = a.x;
    const bx = b.x;
    a.startTalk({ x: b.x, y: b.y });
    b.startTalk({ x: a.x, y: a.y });
    await new Promise<void>((res) =>
      scene.tweens.add({ targets: a, x: ax + dir * lean, duration: 260, ease: 'Sine.easeOut' }) &&
      scene.tweens.add({ targets: b, x: bx - dir * lean, duration: 260, ease: 'Sine.easeOut', onComplete: () => res() }),
    );
    sfx('heart');
    const mx = (a.x + b.x) / 2;
    const top = Math.min(a.y - a.displayHeight, b.y - b.displayHeight) + 4;
    const hearts = long ? 5 : 3;
    for (let i = 0; i < hearts; i++) {
      scene.time.delayedCall(i * 170, () => fx.heart(mx + Phaser.Math.Between(-7, 7), top - Phaser.Math.Between(0, 6), i === 0));
    }
    await new Promise<void>((res) => scene.time.delayedCall(long ? 1200 : 800, () => res()));
    await new Promise<void>((res) =>
      scene.tweens.add({ targets: a, x: ax, duration: 320, ease: 'Sine.easeInOut' }) &&
      scene.tweens.add({ targets: b, x: bx, duration: 320, ease: 'Sine.easeInOut', onComplete: () => res() }),
    );
  }

  // ------------------------------------------------- flagra no estoque (depois do namoro)

  private staged = false;
  private staging = false;
  private stageKissMs = 0;

  private couplePending(): boolean {
    const { ctx } = this.d;
    const f = ctx.world.flags;
    if (f.coupleSceneSeen || f.brunaDating) return false;
    // saves antigos (namoro começou antes desta cena existir) não têm o dia: libera já
    const since = Number(f.coupleSinceDay ?? 0);
    if (ctx.time.day < since + COUPLE_SCENE.daysAfter) return false;
    const m = ctx.time.minutes;
    return m >= COUPLE_SCENE.window.from && m < COUPLE_SCENE.window.to;
  }

  private updateCoupleScene(delta: number, blocked: boolean): void {
    const pending = this.couplePending();
    if (!pending) {
      this.marker.setVisible(false);
      if (this.staged && !this.staging) void this.unstage();
      return;
    }
    if (!this.staged) {
      if (!blocked && !this.staging) void this.stage();
      return;
    }
    const { dorval, bruna, player } = this.d;
    this.t += delta;
    const mx = (dorval.x + bruna.x) / 2;
    this.marker
      .setVisible(true)
      .setPosition(Math.round(mx), Math.round(Math.min(dorval.y - dorval.displayHeight, bruna.y - bruna.displayHeight) - 2 + Math.sin(this.t / 220) * 1.5));
    // de longe dá pra ver os dois trocando selinhos
    this.stageKissMs -= delta;
    if (this.stageKissMs <= 0 && !blocked) {
      this.stageKissMs = 2600;
      this.d.fx.heart(mx, Math.min(dorval.y - dorval.displayHeight, bruna.y - bruna.displayHeight) + 4);
    }
    if (blocked) return;
    const dist = Phaser.Math.Distance.Between(player.x, player.y, mx, dorval.y);
    if (dist < TRIGGER_DIST) void this.playCoupleScene();
  }

  /** A Bruna vai até o esconderijo do lado do Dorval. */
  private async stage(): Promise<void> {
    this.staging = true;
    const grid = new Walk({ ignore: ['bruna', 'dorval'] });
    const spot = COUPLE_SCENE.hideouts.find((t) => grid.isFree(t)) ?? COUPLE_SCENE.hideouts[0];
    const { dorval, bruna } = this.d;
    bruna.away = true;
    dorval.away = true;
    await this.walk('bruna', spot, spot.x > SPOTS.dorval.x ? 'left' : spot.x < SPOTS.dorval.x ? 'right' : 'up');
    dorval.startTalk({ x: bruna.x, y: bruna.y });
    bruna.startTalk({ x: dorval.x, y: dorval.y });
    this.staged = true;
    this.staging = false;
  }

  /** Acabou o horário sem flagra: a Bruna volta (tenta de novo amanhã). */
  private async unstage(): Promise<void> {
    this.staging = true;
    await this.walk('bruna', SPOTS.bruna, 'down');
    this.d.dorval.release();
    this.d.bruna.release();
    this.d.bruna.away = false;
    this.d.dorval.away = false;
    this.staged = false;
    this.staging = false;
  }

  private async playCoupleScene(): Promise<void> {
    const { ctx, player } = this.d;
    this.playing = true;
    this.marker.setVisible(false);
    ctx.cutscene = true;
    player.halt();
    try {
      player.faceTowards(this.d.dorval.x, this.d.dorval.y);
      await this.kiss(false);
      await ctx.dialogue.play(COUPLE_SCENE.lines);
      await this.walk('bruna', SPOTS.bruna, 'down');
      this.d.dorval.release();
      this.d.bruna.release();
      this.d.bruna.away = false;
      this.d.dorval.away = false;
      this.staged = false;
      const f = ctx.world.flags;
      f.coupleSceneSeen = true;
      ctx.friendship.add('dorval', SCENE_FRIENDSHIP);
      ctx.friendship.add('bruna', SCENE_FRIENDSHIP);
      sfx('heart');
      toast(`Cena vista: ${COUPLE_SCENE.title}`, 'icon_heart');
      this.d.requestSave();
    } finally {
      ctx.cutscene = false;
      this.playing = false;
    }
  }

  private async walk(who: 'dorval' | 'bruna', to: Tile, face: SceneMove['face']): Promise<void> {
    const npc = this.npc(who);
    const grid = new Walk({ ignore: [who] });
    const from = { x: Math.floor(npc.x / TILE), y: Math.floor((npc.y - 1) / TILE) };
    const path = grid.path(from, to) ?? [to];
    await npc.walkPath(path, WALK_SPEED, face);
  }

  private applyCoupleRoles(): void {
    FRIEND_DEFS.dorval.role = COUPLE_ROLES.dorval;
    FRIEND_DEFS.bruna.role = COUPLE_ROLES.bruna;
  }
}

type SceneMove = RomanceScene['moves'][number];

const BASE_ROLES = { dorval: FRIEND_DEFS.dorval.role, bruna: FRIEND_DEFS.bruna.role };
