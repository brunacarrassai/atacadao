import Phaser from 'phaser';
import type { CharacterId, Direction } from '../data/characters';
import { Character } from './Character';
import { TILE } from '../constants';

const LOOK_DIRECTIONS: Direction[] = ['down', 'left', 'right', 'down'];

/**
 * Personagem não jogável. Fica no lugar, olha em volta de vez em quando
 * e vira para a Vivi durante a conversa.
 */
export class NPC extends Character {
  readonly collider: Phaser.GameObjects.Zone;
  private lookTimer = 0;
  private talking = false;
  /** Fora do posto (ex.: Tito dormindo no almoço): a conversa normal fica desligada. */
  away = false;

  constructor(scene: Phaser.Scene, x: number, y: number, id: CharacterId) {
    super(scene, x, y, id);
    this.face('down');
    this.collider = scene.add.zone(x, y - 4, 14, 8);
    scene.physics.add.existing(this.collider, true);
    this.lookTimer = Phaser.Math.Between(2500, 5000);
  }

  startTalk(towards: { x: number; y: number }): void {
    this.talking = true;
    this.faceTowards(towards.x, towards.y);
  }

  endTalk(): void {
    this.talking = false;
    this.lookTimer = 3000;
  }

  /**
   * Anda por uma lista de tiles (para cenas entre colegas). Leva junto a
   * colisão e termina olhando para `face`.
   */
  walkPath(tiles: { x: number; y: number }[], speed = 70, face?: Direction): Promise<void> {
    this.talking = true;
    return new Promise((resolve) => {
      const next = () => {
        const t = tiles.shift();
        if (!t) {
          this.anims.stop();
          this.face(face ?? this.facing);
          this.syncCollider();
          resolve();
          return;
        }
        const tx = t.x * TILE + TILE / 2;
        const ty = (t.y + 1) * TILE - 2;
        const dx = tx - this.x;
        const dy = ty - this.y;
        this.playWalk(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
        this.scene.tweens.add({
          targets: this,
          x: tx,
          y: ty,
          duration: (Math.hypot(dx, dy) / speed) * 1000,
          onUpdate: () => this.syncDepth(),
          onComplete: next,
        });
      };
      next();
    });
  }

  /** Volta a olhar em volta sozinho (fim da cena). */
  release(): void {
    this.talking = false;
    this.lookTimer = 2500;
  }

  private syncCollider(): void {
    this.collider.setPosition(this.x, this.y - 4);
    (this.collider.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
  }

  /** Área de interação ao redor do NPC. */
  get area(): Phaser.Geom.Rectangle {
    return new Phaser.Geom.Rectangle(this.x - 10, this.y - 14, 20, 16);
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    if (this.talking) return;
    this.lookTimer -= delta;
    if (this.lookTimer <= 0) {
      this.face(Phaser.Utils.Array.GetRandom(LOOK_DIRECTIONS));
      this.lookTimer = Phaser.Math.Between(2500, 6000);
    }
  }
}
