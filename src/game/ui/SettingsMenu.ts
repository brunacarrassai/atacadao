import Phaser from 'phaser';
import { hexToNumber, PAL } from '../art/palette';
import { sfx, SoundEngine } from '../audio/AudioEngine';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { drawPanel, uiText } from './uiKit';

export type MenuKey = 'up' | 'down' | 'left' | 'right' | 'confirm' | 'back';

interface Row {
  label: () => string;
  /** Linha com barra de volume (← → ajustam). */
  slider?: { get: () => number; set: (v: number) => void };
  /** Linha de liga/desliga (← → ou E alternam). */
  toggle?: { get: () => boolean; set: (v: boolean) => void };
  action?: () => void;
  danger?: boolean;
}

type Page = 'root' | 'config' | 'commands';

export interface SettingsMenuOptions {
  /** Título da página inicial ("PAUSADO" no jogo, "OPÇÕES" no título). */
  title: string;
  subtitle?: string;
  /** Itens extras da página inicial, antes de Configurações/Comandos. */
  before?: { label: string; action: () => void }[];
  /** Itens extras da página inicial, depois de Configurações/Comandos. */
  after?: { label: string; action: () => void; danger?: boolean }[];
  /** Chamado quando o menu é fechado (Esc na página inicial). */
  onClose: () => void;
}

const TOUCH_COMMANDS: [string, string][] = [
  ['Direcional', 'Andar'],
  ['Botão E ou toque', 'Interagir e avançar diálogo'],
  ['Barra de itens', 'Tocar para escolher o item'],
  ['Botão F', 'Usar o item (tomar café)'],
  ['Painel de tarefas', 'Tocar para abrir / fechar'],
  ['Colegas', 'Corações (toque para fechar)'],
  ['Menu', 'Este menu'],
  ['Tela cheia', 'Ocupar a tela toda (Android)'],
];

const COMMANDS_KEYBOARD: [string, string][] = [
  ['WASD / setas', 'Andar'],
  ['E / Espaço / Enter', 'Interagir e avançar diálogo'],
  ['1 a 6 / rodinha', 'Escolher item da barra'],
  ['F', 'Usar o item (tomar café)'],
  ['Tab', 'Mostrar / esconder tarefas'],
  ['C', 'Colegas e corações'],
  ['N', 'Som liga / desliga'],
  ['Esc', 'Este menu'],
];

const COMMANDS = (): [string, string][] =>
  typeof document !== 'undefined' && document.body.classList.contains('touch') ? TOUCH_COMMANDS : COMMANDS_KEYBOARD;

const W = 520;
const ROW_H = 46;
const SEGMENTS = 10;

/**
 * Menu de pausa e configurações: retomar, volume de música e efeitos,
 * lista de comandos e voltar ao menu. Usado no jogo (Esc) e na tela de título.
 */
export class SettingsMenu {
  readonly root: Phaser.GameObjects.Container;
  private content: Phaser.GameObjects.Container;
  private page: Page = 'root';
  private index = 0;
  private rows: Row[] = [];
  private rowTexts: Phaser.GameObjects.Text[] = [];
  private cursor: Phaser.GameObjects.Image;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly opts: SettingsMenuOptions,
  ) {
    const shade = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x120a06, 0.62).setOrigin(0).setInteractive();
    this.content = scene.add.container(0, 0);
    this.cursor = scene.add.image(0, 0, 'ui_arrow').setScale(2.4).setAngle(-90);
    scene.tweens.add({ targets: this.cursor, scaleX: 2, yoyo: true, repeat: -1, duration: 300 });
    this.root = scene.add.container(0, 0, [shade, this.content, this.cursor]).setDepth(60).setVisible(false);
  }

  get isOpen(): boolean {
    return this.root.visible;
  }

  open(page: Page = 'root'): void {
    this.root.setVisible(true);
    this.show(page);
  }

  close(): void {
    this.root.setVisible(false);
    this.opts.onClose();
  }

  /** Teclado. Retorna true se a tecla foi usada pelo menu. */
  handle(key: MenuKey): boolean {
    if (!this.isOpen) return false;
    const row = this.rows[this.index];
    switch (key) {
      case 'up':
        this.move(-1);
        break;
      case 'down':
        this.move(1);
        break;
      case 'left':
      case 'right': {
        const dir = key === 'left' ? -1 : 1;
        if (row?.slider) this.nudge(row, dir);
        else if (row?.toggle) this.flip(row);
        break;
      }
      case 'confirm':
        if (row?.toggle) this.flip(row);
        else if (row?.slider) this.nudge(row, 1);
        else row?.action?.();
        break;
      case 'back':
        if (this.page === 'root') this.close();
        else this.show('root');
        break;
    }
    return true;
  }

  // ------------------------------------------------------------ páginas

  private show(page: Page): void {
    const prev = this.page;
    this.page = page;
    this.rows = this.buildRows(page);
    // ao voltar para a página inicial, o cursor fica no item de onde veio
    if (page === 'root' && prev !== 'root') {
      const label = prev === 'config' ? 'Configurações' : 'Comandos';
      this.index = Math.max(0, this.rows.findIndex((r) => r.label() === label));
    } else this.index = 0;
    this.render();
  }

  private buildRows(page: Page): Row[] {
    const back: Row = { label: () => 'Voltar', action: () => this.show('root') };
    if (page === 'config') {
      return [
        {
          label: () => 'Música',
          slider: { get: () => SoundEngine.musicVolume, set: (v) => SoundEngine.setMusicVolume(v) },
        },
        {
          label: () => 'Efeitos sonoros',
          slider: {
            get: () => SoundEngine.sfxVolume,
            set: (v) => {
              SoundEngine.setSfxVolume(v);
              sfx('coin'); // amostra do volume novo
            },
          },
        },
        {
          label: () => 'Som',
          toggle: { get: () => !SoundEngine.isMuted, set: (v) => SoundEngine.setMuted(!v) },
        },
        back,
      ];
    }
    if (page === 'commands') return [back];
    const o = this.opts;
    return [
      ...(o.before ?? []).map((b) => ({ label: () => b.label, action: b.action })),
      { label: () => 'Configurações', action: () => this.show('config') },
      { label: () => 'Comandos', action: () => this.show('commands') },
      ...(o.after ?? []).map((b) => ({ label: () => b.label, action: b.action, danger: b.danger })),
    ];
  }

  private render(): void {
    const s = this.scene;
    this.content.removeAll(true);
    this.rowTexts = [];
    const page = this.page;
    const title = page === 'config' ? 'CONFIGURAÇÕES' : page === 'commands' ? 'COMANDOS' : this.opts.title;
    const subtitle = page === 'root' ? this.opts.subtitle : page === 'config' ? '← → ajustam   ·   Esc: voltar' : undefined;

    const commandsH = page === 'commands' ? COMMANDS().length * 30 + 16 : 0;
    const h = 40 + 36 + (subtitle ? 30 : 0) + 18 + commandsH + this.rows.length * ROW_H + 30;
    const x = Math.round((GAME_WIDTH - W) / 2);
    const y = Math.round((GAME_HEIGHT - h) / 2);
    const g = s.add.graphics();
    drawPanel(g, x, y, W, h);
    this.content.add(g);

    let cy = y + 30;
    this.content.add(uiText(s, GAME_WIDTH / 2, cy, title, { size: 30, bold: true, color: '#8a2a1e' }).setOrigin(0.5, 0));
    cy += 40;
    if (subtitle) {
      this.content.add(uiText(s, GAME_WIDTH / 2, cy, subtitle, { size: 14, color: PAL.ui.inkSoft, align: 'center' }).setOrigin(0.5, 0));
      cy += 30;
    }
    cy += 14;

    if (page === 'commands') {
      const kx = x + 44;
      const ax = x + 236;
      COMMANDS().forEach(([k, a], i) => {
        const ry = cy + i * 30;
        if (i % 2 === 0) g.fillStyle(hexToNumber('#ecd29c'), 1).fillRect(x + 30, ry - 4, W - 60, 28);
        this.content.add(uiText(s, kx, ry, k, { size: 16, bold: true, color: '#3b2416' }));
        this.content.add(uiText(s, ax, ry, a, { size: 16 }));
      });
      cy += commandsH;
    }

    this.rows.forEach((row, i) => {
      const ry = cy + i * ROW_H;
      const isSetting = !!(row.slider || row.toggle);
      const tx = isSetting ? x + 56 : GAME_WIDTH / 2;
      const t = uiText(s, tx, ry, row.label(), {
        size: 22,
        bold: true,
        color: row.danger ? '#8a2a1e' : '#3b2416',
      }).setOrigin(isSetting ? 0 : 0.5, 0);
      t.setInteractive({ useHandCursor: true });
      t.on('pointerover', () => this.focus(i));
      t.on('pointerdown', () => {
        this.focus(i);
        this.handle('confirm');
      });
      this.content.add(t);
      this.rowTexts.push(t);
      if (row.slider) this.drawSlider(row, x + 250, ry + 4, i);
      if (row.toggle) this.drawToggle(row, x + 250, ry + 2, i);
    });
    this.focus(this.index, false);
  }

  private drawSlider(row: Row, sx: number, sy: number, i: number): void {
    const s = this.scene;
    const value = row.slider!.get();
    const g = s.add.graphics();
    const segW = 14;
    const gap = 3;
    const barX = sx + 26;
    for (let k = 0; k < SEGMENTS; k++) {
      const on = k < Math.round(value * SEGMENTS);
      g.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(barX + k * (segW + gap), sy, segW, 20);
      g.fillStyle(hexToNumber(on ? '#e0a33a' : '#f3e2bd'), 1).fillRect(barX + k * (segW + gap) + 2, sy + 2, segW - 4, 16);
    }
    this.content.add(g);
    const left = s.add.image(sx + 8, sy + 10, 'ui_arrow').setScale(2.2).setAngle(90);
    const endX = barX + SEGMENTS * (segW + gap) + 8;
    const right = s.add.image(endX + 6, sy + 10, 'ui_arrow').setScale(2.2).setAngle(-90);
    const pct = uiText(s, endX + 26, sy, `${Math.round(value * 100)}%`, { size: 16, bold: true });
    for (const [btn, dir] of [
      [left, -1],
      [right, 1],
    ] as const) {
      btn.setInteractive({ useHandCursor: true });
      btn.on('pointerdown', () => {
        this.focus(i);
        this.nudge(row, dir);
      });
    }
    // clicar na barra escolhe o volume direto
    const hit = s.add.zone(barX, sy, SEGMENTS * (segW + gap), 20).setOrigin(0).setInteractive({ useHandCursor: true });
    hit.on('pointerdown', (p: Phaser.Input.Pointer) => {
      this.focus(i);
      const v = Math.ceil(((p.x - barX) / (SEGMENTS * (segW + gap))) * SEGMENTS) / SEGMENTS;
      row.slider!.set(v);
      this.render();
    });
    this.content.add([left, right, pct, hit]);
  }

  private drawToggle(row: Row, sx: number, sy: number, i: number): void {
    const s = this.scene;
    const on = row.toggle!.get();
    const g = s.add.graphics();
    g.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(sx + 26, sy, 120, 26);
    g.fillStyle(hexToNumber(on ? '#cfe8b0' : '#e6cfc0'), 1).fillRect(sx + 28, sy + 2, 116, 22);
    const t = uiText(s, sx + 86, sy + 3, on ? 'Ligado' : 'Desligado', { size: 16, bold: true, color: on ? '#2f6a27' : '#8a2a1e' }).setOrigin(0.5, 0);
    const hit = s.add.zone(sx + 26, sy, 120, 26).setOrigin(0).setInteractive({ useHandCursor: true });
    hit.on('pointerdown', () => {
      this.focus(i);
      this.flip(row);
    });
    this.content.add([g, t, hit]);
  }

  // ------------------------------------------------------------ ações

  private move(dir: number): void {
    if (!this.rows.length) return;
    this.focus((this.index + dir + this.rows.length) % this.rows.length);
  }

  private focus(i: number, sound = true): void {
    if (sound && i !== this.index) sfx('menu');
    this.index = i;
    const t = this.rowTexts[i];
    if (!t) return;
    const left = t.originX === 0 ? t.x : t.x - t.width / 2;
    this.cursor.setPosition(left - 20, t.y + t.height / 2);
    this.rowTexts.forEach((o, j) => o.setAlpha(j === i ? 1 : 0.78));
  }

  private nudge(row: Row, dir: number): void {
    const v = Math.max(0, Math.min(1, row.slider!.get() + dir / SEGMENTS));
    row.slider!.set(v);
    if (row.slider === this.rows[0]?.slider) sfx('menu');
    this.render();
  }

  private flip(row: Row): void {
    row.toggle!.set(!row.toggle!.get());
    sfx('menu');
    this.render();
  }
}
