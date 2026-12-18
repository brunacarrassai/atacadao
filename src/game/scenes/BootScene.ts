import { CARS } from '../data/carona';
import { HAND_DRAWN_SKINS } from '../art/VisualSkins';
import { GRENAL_PORTRAITS, GRENAL_SKINS } from '../data/grenal';
import Phaser from 'phaser';
import { TextureFactory } from '../art/TextureFactory';
import { GAME_HEIGHT, GAME_WIDTH, SCENES, WALK_CYCLE_SECONDS } from '../constants';
import { COSTUMES } from '../data/costumes';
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
      if (ch.id === 'fantasias') continue; // fantasias carregadas abaixo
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
    // Matheus Fantasias: uma folha por fantasia
    for (const c of COSTUMES) {
      this.load.spritesheet(c.key, `assets/sprites/${c.key}_walk.png`, { frameWidth: 24, frameHeight: 48 });
      this.load.spritesheet(`${c.key}_portraits`, `assets/sprites/${c.key}_portraits.png`, { frameWidth: 39, frameHeight: 42 });
      this.load.image(`${c.key}_full`, `assets/sprites/${c.key}_full.png`);
    }
    // Javas (bar da sexta): fundo, luz quente e varal de lâmpadas
    for (const k of ['javas_bg', 'javas_glow', 'javas_lights']) this.load.image(k, `assets/tilesets/${k}.png`);
    this.load.image('casa_anna', 'assets/tilesets/casa_anna.png');
    this.load.text('casa_mask', 'assets/casa_mask.txt');
    // fotos dos carros da carona
    for (const c of CARS) if (c.photo) this.load.image(c.photo, `assets/cars/${c.photo}.png`);
    // folhas de caminhada só do jogador
    this.load.spritesheet('dorval_player', 'assets/sprites/dorval_player_walk.png', { frameWidth: 24, frameHeight: 48 });
    // Dia de Gre-Nal: Vivi e Dorval de camisa do Grêmio
    for (const k of [...GRENAL_SKINS, ...HAND_DRAWN_SKINS]) this.load.spritesheet(k, `assets/sprites/${k}_walk.png`, { frameWidth: 24, frameHeight: 48 });
    for (const k of Object.values(GRENAL_PORTRAITS)) this.load.spritesheet(k, `assets/sprites/${k}.png`, { frameWidth: 39, frameHeight: 42 });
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
    // Dorval jogador e fantasias: 4x4 (parado, passo, parado, passo)
    for (const c of COSTUMES) {
      (Object.keys(DIRECTION_ROW) as Direction[]).forEach((dir) => {
        const start = DIRECTION_ROW[dir] * 4;
        this.anims.create({
          key: `${c.key}-walk-${dir}`,
          frames: this.anims.generateFrameNumbers(c.key, { start, end: start + 3 }),
          frameRate: 4 / WALK_CYCLE_SECONDS,
          repeat: -1,
        });
      });
    }
    for (const k of [...GRENAL_SKINS, ...HAND_DRAWN_SKINS]) {
      (Object.keys(DIRECTION_ROW) as Direction[]).forEach((dir) => {
        const start = DIRECTION_ROW[dir] * 4;
        this.anims.create({
          key: `${k}-walk-${dir}`,
          frames: this.anims.generateFrameNumbers(k, { start, end: start + 3 }),
          frameRate: 4 / WALK_CYCLE_SECONDS,
          repeat: -1,
        });
      });
    }
    (Object.keys(DIRECTION_ROW) as Direction[]).forEach((dir) => {
      const start = DIRECTION_ROW[dir] * 4;
      this.anims.create({
        key: `dorval_player-walk-${dir}`,
        frames: this.anims.generateFrameNumbers('dorval_player', { start, end: start + 3 }),
        frameRate: 4 / WALK_CYCLE_SECONDS,
        repeat: -1,
      });
    });
  }
}
