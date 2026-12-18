import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { CHARACTERS, type CharacterId } from '../data/characters';
import { sfx } from '../audio/AudioEngine';
import { drawPanel, uiText } from './uiKit';

export interface ChoicePayload {
  /** Quem pergunta (mostra o nome) e a pergunta. */
  speaker?: CharacterId | 'narrador';
  prompt: string;
  options: string[];
  /** Índice escolhido ao apertar Esc (padrão: o último). */
  cancel?: number;
}

/**
 * Menu de escolhas (até 5 opções). Teclado: ↑/↓ ou W/S + E/Espaço/Enter,
 * números 1-5, Esc = cancelar. Mouse/toque: clicar na opção.
 */
export class ChoicePanel {
  private c?: Phaser.GameObjects.Container;
  private rows: { bg: Phaser.GameObjects.Graphics; text: Phaser.GameObjects.Text; w: number; h: number }[] = [];
  private index = 0;
  private payload?: ChoicePayload;
  private done?: (i: number) => void;
  private openedAt = 0;

  constructor(private readonly scene: Phaser.Scene) {}

  get isOpen(): boolean {
    return !!this.c;
  }

  open(p: ChoicePayload, done: (i: number) => void): void {
    this.close();
    this.payload = p;
    this.done = done;
    this.index = 0;
    this.openedAt = performance.now();
    const s = this.scene;
    const w = 520;
    const rowH = 34;
    const head = p.speaker && p.speaker !== 'narrador' ? CHARACTERS[p.speaker].name : '';
    const promptText = uiText(s, 0, 0, p.prompt, { size: 16, wrap: w - 48 });
    const top = 18 + (head ? 22 : 0) + promptText.height + 12;
    const h = top + p.options.length * (rowH + 6) + 12;
    const c = s.add.container(GAME_WIDTH / 2 - w / 2, GAME_HEIGHT - h - 24).setDepth(500);
    const g = s.add.graphics();
    drawPanel(g, 0, 0, w, h);
    c.add(g);
    if (head) c.add(uiText(s, 24, 16, head, { size: 16, bold: true, color: CHARACTERS[p.speaker as CharacterId].nameColor ?? '#5a3a20' }));
    promptText.setPosition(24, 16 + (head ? 22 : 0));
    c.add(promptText);
    this.rows = p.options.map((label, i) => {
      const y = top + i * (rowH + 6);
      const bg = s.add.graphics();
      const text = uiText(s, 46, y + 8, `${i + 1}. ${label}`, { size: 15 });
      const zone = s.add.zone(w / 2, y + rowH / 2, w - 40, rowH).setInteractive({ useHandCursor: true });
      zone.on('pointerover', () => this.select(i));
      zone.on('pointerup', () => {
        if (performance.now() - this.openedAt > 200) this.pick(i);
      });
      c.add([bg, text, zone]);
      return { bg, text, w: w - 40, h: rowH };
    });
    this.c = c;
    this.select(0);
  }

  private select(i: number): void {
    this.index = Phaser.Math.Wrap(i, 0, this.rows.length);
    this.rows.forEach((r, k) => {
      const y = r.text.y - 8;
      r.bg.clear();
      r.bg.fillStyle(k === this.index ? 0xf0c86a : 0xf8ead0, 1).fillRoundedRect(20, y, r.w, r.h, 6);
      r.bg.lineStyle(2, k === this.index ? 0xa0602a : 0xc8a070, 1).strokeRoundedRect(20, y, r.w, r.h, 6);
      r.text.setFontStyle(k === this.index ? 'bold' : 'normal');
    });
  }

  /** Teclas vindas da UIScene. Retorna true se usou a tecla. */
  handle(key: 'up' | 'down' | 'confirm' | 'back' | number): boolean {
    if (!this.c || !this.payload) return false;
    if (performance.now() - this.openedAt < 150) return true;
    if (key === 'up') this.select(this.index - 1);
    else if (key === 'down') this.select(this.index + 1);
    else if (key === 'confirm') this.pick(this.index);
    else if (key === 'back') this.pick(this.payload.cancel ?? this.rows.length - 1);
    else if (typeof key === 'number' && key < this.rows.length) this.pick(key);
    return true;
  }

  private pick(i: number): void {
    const done = this.done;
    sfx('menu');
    this.close();
    done?.(i);
  }

  close(): void {
    this.c?.destroy();
    this.c = undefined;
    this.rows = [];
    this.payload = undefined;
    this.done = undefined;
  }
}
