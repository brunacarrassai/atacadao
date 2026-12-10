import Phaser from 'phaser';
import type { CharacterId, Direction } from '../data/characters';
import { Character } from './Character';

const LOOK_DIRECTIONS: Direction[] = ['down', 'left', 'right', 'down'];

/**
 * Personagem não jogável. Fica no lugar, olha em volta de vez em quando
 * e vira para a Vivi durante a conversa.
 */
export class NPC extends Character {
  readonly collider: Phaser.GameObjects.Zone;
  private lookTimer = 0;
  private talking = false;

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
