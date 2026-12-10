import Phaser from 'phaser';
import type { CharacterId, Direction } from '../data/characters';
import { Character } from './Character';

export interface WanderArea {
  /** Retângulo (px do mundo) onde o personagem pode passear. */
  bounds: Phaser.Geom.Rectangle;
  /** Velocidade em px/s. */
  speed: number;
}

const BODY_W = 14;
const BODY_H = 6;

/**
 * Personagem que perambula sozinho: escolhe um ponto, anda até lá,
 * para um pouco (farejando) e escolhe outro. Se travar em algo, desiste
 * do ponto e escolhe outro. Para quando alguém conversa com ele.
 */
export class Wanderer extends Character {
  declare body: Phaser.Physics.Arcade.Body;
  /** Área de interação que acompanha o personagem. */
  readonly area = new Phaser.Geom.Rectangle();

  private target: Phaser.Math.Vector2 | null = null;
  private waitMs = 1200;
  private stuckMs = 0;
  private lastPos = new Phaser.Math.Vector2();
  private talking = false;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    id: CharacterId,
    private readonly wander: WanderArea,
  ) {
    super(scene, x, y, id);
    scene.physics.add.existing(this);
    this.body.setSize(BODY_W, BODY_H);
    this.body.setOffset((this.width - BODY_W) / 2, this.height - BODY_H - 1);
    this.body.setCollideWorldBounds(true);
    this.face('right');
    this.lastPos.set(x, y);
    this.syncArea();
  }

  startTalk(towards: { x: number; y: number }): void {
    this.talking = true;
    this.halt();
    this.faceTowards(towards.x, towards.y);
  }

  endTalk(): void {
    this.talking = false;
    this.waitMs = Phaser.Math.Between(800, 1600);
  }

  /** Chamado pela cena a cada quadro. `frozen` = diálogo/pausa abertos. */
  updateWander(delta: number, frozen: boolean): void {
    this.syncArea();
    if (frozen || this.talking) {
      this.halt();
      return;
    }

    if (!this.target) {
      this.waitMs -= delta;
      if (this.waitMs <= 0) this.pickTarget();
      return;
    }

    const dx = this.target.x - this.x;
    const dy = this.target.y - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 4) {
      this.arrive();
      return;
    }

    const v = new Phaser.Math.Vector2(dx, dy).normalize().scale(this.wander.speed);
    this.body.setVelocity(v.x, v.y);
    const dir: Direction = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    this.playWalk(dir);

    // travou numa prateleira/parede? desiste deste ponto
    const moved = Phaser.Math.Distance.Between(this.x, this.y, this.lastPos.x, this.lastPos.y);
    this.stuckMs = moved < 0.3 ? this.stuckMs + delta : 0;
    this.lastPos.set(this.x, this.y);
    if (this.stuckMs > 450) this.arrive();
  }

  private pickTarget(): void {
    const b = this.wander.bounds;
    // passos curtos e na horizontal/vertical deixam o passeio mais natural
    const horizontal = Math.random() < 0.6;
    const len = Phaser.Math.Between(40, 140) * (Math.random() < 0.5 ? -1 : 1);
    const tx = Phaser.Math.Clamp(this.x + (horizontal ? len : Phaser.Math.Between(-16, 16)), b.left, b.right);
    const ty = Phaser.Math.Clamp(this.y + (horizontal ? Phaser.Math.Between(-12, 12) : len), b.top, b.bottom);
    this.target = new Phaser.Math.Vector2(tx, ty);
    this.stuckMs = 0;
  }

  private arrive(): void {
    this.target = null;
    this.halt();
    this.waitMs = Phaser.Math.Between(900, 3200);
  }

  private halt(): void {
    this.body.setVelocity(0, 0);
    if (this.anims.isPlaying) this.face(this.facing);
  }

  private syncArea(): void {
    this.area.setTo(this.x - 12, this.y - 14, 24, 16);
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    this.syncDepth();
  }
}
