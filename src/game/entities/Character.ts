import Phaser from 'phaser';
import { idleFrame, walkAnimKey, type CharacterId, type Direction } from '../data/characters';

/** Base comum para Vivi e NPCs: sprite com sombra, direção e animação. */
export class Character extends Phaser.Physics.Arcade.Sprite {
  facing: Direction = 'down';
  protected shadow: Phaser.GameObjects.Image;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    readonly characterId: CharacterId,
    /** Folha alternativa (ex.: 'dorval_player'); padrão = a do personagem. */
    protected skin: string = characterId,
  ) {
    super(scene, x, y, skin, 0);
    scene.add.existing(this);
    this.setOrigin(0.5, 1);
    this.shadow = scene.add.image(x, y, 'shadow').setOrigin(0.5, 0.5);
    this.syncDepth();
  }

  get skinKey(): string {
    return this.skin;
  }

  /** Troca a folha de sprites (ex.: fantasia do dia). */
  setSkin(key: string): void {
    this.skin = key;
    this.anims.stop();
    this.setTexture(key, idleFrame(this.characterId, this.facing));
  }

  face(dir: Direction): void {
    this.facing = dir;
    this.anims.stop();
    this.setFrame(idleFrame(this.characterId, dir));
  }

  /** Esconder o personagem também esconde a sombra. */
  override setVisible(value: boolean): this {
    super.setVisible(value);
    this.shadow?.setVisible(value);
    return this;
  }

  faceTowards(x: number, y: number): void {
    const dx = x - this.x;
    const dy = y - this.y;
    if (Math.abs(dx) > Math.abs(dy)) this.face(dx > 0 ? 'right' : 'left');
    else this.face(dy > 0 ? 'down' : 'up');
  }

  protected playWalk(dir: Direction): void {
    this.facing = dir;
    this.anims.play(this.skin === this.characterId ? walkAnimKey(this.characterId, dir) : `${this.skin}-walk-${dir}`, true);
  }

  protected syncDepth(): void {
    this.setDepth(this.y);
    this.shadow.setPosition(Math.round(this.x), Math.round(this.y - 1));
    this.shadow.setDepth(this.y - 0.5);
  }

  override destroy(fromScene?: boolean): void {
    this.shadow.destroy();
    super.destroy(fromScene);
  }
}
