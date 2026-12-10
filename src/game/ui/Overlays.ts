import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { drawPanel, uiText } from './uiKit';

/** Tela escurecida com um painel central (pausa / fim do dia). */
export class CenterOverlay {
  readonly root: Phaser.GameObjects.Container;
  private body: Phaser.GameObjects.Text;
  private title: Phaser.GameObjects.Text;
  private footer: Phaser.GameObjects.Text;
  private panel: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    const shade = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x120a06, 0.62).setOrigin(0);
    this.panel = scene.add.graphics();
    this.title = uiText(scene, GAME_WIDTH / 2, 0, '', { size: 30, bold: true, color: '#8a2a1e', align: 'center' }).setOrigin(0.5, 0);
    this.body = uiText(scene, GAME_WIDTH / 2, 0, '', { size: 19, align: 'center', wrap: 440 }).setOrigin(0.5, 0);
    this.body.setLineSpacing(6);
    this.footer = uiText(scene, GAME_WIDTH / 2, 0, '', { size: 15, align: 'center', color: '#7a5533' }).setOrigin(0.5, 0);
    this.root = scene.add.container(0, 0, [shade, this.panel, this.title, this.body, this.footer]).setDepth(50).setVisible(false);
  }

  get isOpen(): boolean {
    return this.root.visible;
  }

  show(title: string, body: string, footer: string): void {
    this.title.setText(title);
    this.body.setText(body);
    this.footer.setText(footer);
    const w = 520;
    const h = 40 + this.title.height + 18 + this.body.height + 24 + this.footer.height + 34;
    const x = (GAME_WIDTH - w) / 2;
    const y = (GAME_HEIGHT - h) / 2;
    this.panel.clear();
    drawPanel(this.panel, x, y, w, h);
    this.title.setY(y + 32);
    this.body.setY(this.title.y + this.title.height + 18);
    this.footer.setY(this.body.y + this.body.height + 24);
    this.root.setVisible(true);
  }

  hide(): void {
    this.root.setVisible(false);
  }
}
