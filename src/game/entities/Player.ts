import Phaser from 'phaser';
import { PLAYER_SPEED } from '../constants';
import type { CharacterId, Direction } from '../data/characters';
import { Character } from './Character';

/** Folhas de caminhada usadas só quando o personagem é o jogador. */
export const PLAYER_SKINS = { dorval: 'dorval_player' } as const;

export interface MoveInput {
  x: number;
  y: number;
}

const BODY_W = 12;
const BODY_H = 7;

/** Protagonista (Vivi ou Dorval), controlado pelo jogador. */
export class Player extends Character {
  declare body: Phaser.Physics.Arcade.Body;
  speedMultiplier = 1;
  /** Caixa carregada (aparece nas mãos da Vivi). */
  private carried: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, x: number, y: number, id: CharacterId = 'vivi') {
    // o Dorval jogador usa uma folha própria; como NPC ele continua com a de sempre
    super(scene, x, y, id, id === 'dorval' ? PLAYER_SKINS.dorval : id);
    scene.physics.add.existing(this);
    this.body.setSize(BODY_W, BODY_H);
    this.body.setOffset((this.width - BODY_W) / 2, this.height - BODY_H - 1);
    this.body.setCollideWorldBounds(true);
    this.face('down');
    this.carried = scene.add.image(x, y, 'icon_caixa_arroz').setOrigin(0.5, 1).setVisible(false);
  }

  /** Mostra (ou esconde) a caixa nas mãos. */
  setCarrying(textureKey: string | null): void {
    if (!textureKey) {
      this.carried.setVisible(false);
      return;
    }
    this.carried.setTexture(textureKey).setVisible(true);
  }

  move(input: MoveInput): void {
    const v = new Phaser.Math.Vector2(input.x, input.y);
    if (v.lengthSq() > 0) {
      v.normalize().scale(PLAYER_SPEED * this.speedMultiplier);
      this.body.setVelocity(v.x, v.y);
      // a direção dominante define a animação
      let dir: Direction;
      if (Math.abs(input.x) > Math.abs(input.y)) dir = input.x > 0 ? 'right' : 'left';
      else dir = input.y > 0 ? 'down' : 'up';
      // mantém a direção anterior em diagonais para evitar "piscar"
      if (input.x !== 0 && input.y !== 0) {
        const keep =
          (this.facing === 'left' && input.x < 0) ||
          (this.facing === 'right' && input.x > 0) ||
          (this.facing === 'up' && input.y < 0) ||
          (this.facing === 'down' && input.y > 0);
        if (keep) dir = this.facing;
      }
      this.playWalk(dir);
      // a animação acompanha a velocidade (mais lenta quando a Vivi está cansada)
      this.anims.timeScale = this.speedMultiplier;
    } else {
      this.halt();
    }
  }

  halt(): void {
    this.body.setVelocity(0, 0);
    if (this.anims.isPlaying) this.face(this.facing);
  }

  /** Ponto dos pés (centro da caixa de colisão). */
  get feet(): Phaser.Math.Vector2 {
    return new Phaser.Math.Vector2(this.body.center.x, this.body.center.y);
  }

  /** Ponto logo à frente da Vivi, usado para detectar interações. */
  get probe(): Phaser.Math.Vector2 {
    const f = this.feet;
    const reach = 12;
    switch (this.facing) {
      case 'up':
        return f.add(new Phaser.Math.Vector2(0, -reach));
      case 'down':
        return f.add(new Phaser.Math.Vector2(0, reach));
      case 'left':
        return f.add(new Phaser.Math.Vector2(-reach, 0));
      case 'right':
        return f.add(new Phaser.Math.Vector2(reach, 0));
    }
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    this.syncDepth();
    if (this.carried.visible) {
      // de costas a caixa fica escondida atrás do corpo; de lado, um pouco à frente
      const side = this.facing === 'left' ? -5 : this.facing === 'right' ? 5 : 0;
      const bob = this.anims.isPlaying && this.anims.currentFrame && this.anims.currentFrame.index % 2 === 0 ? 1 : 0;
      this.carried.setPosition(Math.round(this.x + side), Math.round(this.y - 15 + bob));
      this.carried.setDepth(this.facing === 'up' ? this.y - 1 : this.y + 1);
    }
  }

  override destroy(fromScene?: boolean): void {
    this.carried.destroy();
    super.destroy(fromScene);
  }
}
