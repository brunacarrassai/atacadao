import Phaser from 'phaser';
import { TextureFactory } from '../art/TextureFactory';
import { GAME_HEIGHT, GAME_WIDTH, SCENES, WALK_CYCLE_SECONDS } from '../constants';
import { CHARACTERS, DIRECTION_ROW, walkAnimKey, walkLayout, type Direction } from '../data/characters';

/** Carrega sprites das personagens, gera as texturas do cenário e cria animações. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENES.boot);
  }

  preload(): void {
    const barW = 360;
    const x = (GAME_WIDTH - barW) / 2;
    const y = GAME_HEIGHT / 2;
    const frame = this.add.rectangle(x - 4, y - 4, barW + 8, 24, 0x3b2416).setOrigin(0);
    const bar = this.add.rectangle(x, y, 0, 16, 0xf0c43a).setOrigin(0);
    this.load.on('progress', (v: number) => (bar.width = barW * v));
    this.load.on('complete', () => {
      frame.destroy();
      bar.destroy();
    });

    for (const ch of Object.values(CHARACTERS)) {
      this.load.spritesheet(ch.walkSheet.key, ch.walkSheet.url, {
        frameWidth: ch.walkSheet.frameWidth,
        frameHeight: ch.walkSheet.frameHeight,
      });
      this.load.spritesheet(ch.portraits.key, ch.portraits.url, {
        frameWidth: ch.portraits.frameWidth,
        frameHeight: ch.portraits.frameHeight,
      });
      this.load.image(ch.fullArt.key, ch.fullArt.url);
    }
  }

  create(): void {
    new TextureFactory(this).generateAll();
    this.createAnimations();
    this.scene.start(SCENES.menu);
  }

  private createAnimations(): void {
    for (const ch of Object.values(CHARACTERS)) {
      const layout = walkLayout(ch.id);
      (Object.keys(DIRECTION_ROW) as Direction[]).forEach((dir) => {
        const start = DIRECTION_ROW[dir] * layout.columns + layout.start;
        this.anims.create({
          key: walkAnimKey(ch.id, dir),
          frames: this.anims.generateFrameNumbers(ch.walkSheet.key, { start, end: start + layout.count - 1 }),
          // a passada dura sempre o mesmo tempo, com 4 ou 8 quadros
          frameRate: layout.count / WALK_CYCLE_SECONDS,
          repeat: -1,
        });
      });
    }
  }
}
