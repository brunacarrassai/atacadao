import Phaser from 'phaser';
import { isIosBrowser } from '../../touch/TouchControls';
import { GAME_HEIGHT, GAME_WIDTH, SCENES } from '../constants';
import { SaveSystem } from '../systems/SaveSystem';
import { drawPanel, uiText } from '../ui/uiKit';
import { sfx, SoundEngine } from '../audio/AudioEngine';
import { SettingsMenu, type MenuKey } from '../ui/SettingsMenu';
import { CharacterSelect } from '../ui/CharacterSelect';
import type { ProtagonistId } from '../protagonist';

interface MenuOption {
  label: string;
  enabled: boolean;
  action: () => void;
}

/** Tela de título: novo jogo / continuar. */
export class MenuScene extends Phaser.Scene {
  private options: MenuOption[] = [];
  private optionTexts: Phaser.GameObjects.Text[] = [];
  private cursor!: Phaser.GameObjects.Image;
  private selected = 0;
  private settings!: SettingsMenu;
  private picker!: CharacterSelect;

  constructor() {
    super(SCENES.menu);
  }

  create(): void {
    this.drawBackground();

    // título
    const title = uiText(this, GAME_WIDTH / 2, 64, 'ATACADÃO', { size: 76, bold: true, color: '#f0c43a', stroke: true }).setOrigin(0.5, 0);
    title.setStroke('#8a2a1e', 12);
    title.setShadow(0, 6, '#2b1d16', 0, true, true);
    uiText(this, GAME_WIDTH / 2, 160, 'SOBREVIVENDO AO EXPEDIENTE', { size: 24, bold: true, color: '#fff2cf', stroke: true }).setOrigin(0.5, 0);

    // opções
    const hasSave = SaveSystem.hasSave();
    this.options = [
      { label: 'Continuar', enabled: hasSave, action: () => this.startGame(true) },
      { label: 'Novo jogo', enabled: true, action: () => this.picker.open() },
      { label: 'Configurações', enabled: true, action: () => this.settings.open() },
    ];
    this.selected = hasSave ? 0 : 1;

    const pw = 300;
    const ph = 196;
    const px = (GAME_WIDTH - pw) / 2;
    const py = 232;
    const g = this.add.graphics();
    drawPanel(g, px, py, pw, ph);
    this.optionTexts = this.options.map((o, i) => {
      const t = uiText(this, GAME_WIDTH / 2, py + 34 + i * 46, o.label, {
        size: 26,
        bold: true,
        color: o.enabled ? '#3b2416' : '#b89c74',
      }).setOrigin(0.5, 0);
      if (o.enabled) {
        t.setInteractive({ useHandCursor: true });
        t.on('pointerover', () => this.select(i));
        t.on('pointerdown', () => o.action());
      }
      return t;
    });
    this.cursor = this.add.image(0, 0, 'ui_arrow').setScale(3).setAngle(-90);
    this.tweens.add({ targets: this.cursor, scaleX: 2.6, yoyo: true, repeat: -1, duration: 300 });
    this.select(this.selected);

    if (isIosBrowser()) {
      uiText(this, GAME_WIDTH / 2, 488, 'iPhone: para jogar em tela cheia, toque em Compartilhar e "Adicionar à Tela de Início"', {
        size: 14,
        color: '#f0c43a',
        align: 'center',
      }).setOrigin(0.5, 0);
    }
    uiText(this, GAME_WIDTH / 2, 442, document.body.classList.contains('touch')
      ? 'Direcional: andar    E: interagir e avançar    F: usar item\nToque na barra de itens para escolher    Menu: pausar e configurações'
      : 'WASD / setas: andar    E: interagir    1-6 / rodinha: item\nF: usar item    Tab: tarefas    C: colegas    Z: zap    N: som    Esc: menu', {
      size: 16,
      color: '#e9cf98',
      align: 'center',
      stroke: true,
    }).setOrigin(0.5, 0);
    uiText(this, GAME_WIDTH / 2, GAME_HEIGHT - 26, 'protótipo v0.1', { size: 13, color: '#a88a66' }).setOrigin(0.5, 0);

    const kb = this.input.keyboard!;
    this.settings = new SettingsMenu(this, {
      title: 'OPÇÕES',
      after: [
        { label: 'Copiar código do save', action: () => void this.exportSave() },
        { label: 'Colar código do save', action: () => this.importSave() },
        { label: 'Editar hitbox da casa da Anna', action: () => void window.open('editor-casa.html', '_blank') },
        { label: 'Fechar', action: () => this.settings.close() },
      ],
      onClose: () => undefined,
    });
    this.picker = new CharacterSelect(
      this,
      (id) => this.startGame(false, id),
      () => undefined,
    );
    const picking = () => this.picker.isOpen;
    const routed = (key: MenuKey) => {
      if (picking()) {
        if (key === 'left' || key === 'up') this.picker.move(-1);
        else if (key === 'right' || key === 'down') this.picker.move(1);
        else if (key === 'confirm') this.picker.confirm();
        else if (key === 'back') this.picker.cancel();
        return true;
      }
      return this.settings.isOpen && this.settings.handle(key);
    };
    kb.on('keydown-UP', () => routed('up') || this.move(-1));
    kb.on('keydown-W', () => routed('up') || this.move(-1));
    kb.on('keydown-DOWN', () => routed('down') || this.move(1));
    kb.on('keydown-S', () => routed('down') || this.move(1));
    for (const [k, m] of [
      ['LEFT', 'left'],
      ['A', 'left'],
      ['RIGHT', 'right'],
      ['D', 'right'],
    ] as const) kb.on(`keydown-${k}`, () => routed(m));
    kb.on('keydown-ESC', () => routed('back'));
    const confirm = () => routed('confirm') || this.options[this.selected]?.action();
    kb.on('keydown-ENTER', confirm);
    kb.on('keydown-SPACE', confirm);
    kb.on('keydown-E', confirm);
    kb.on('keydown-N', () => SoundEngine.toggleMute());

    this.cameras.main.fadeIn(400, 29, 20, 16);
  }

  /** Copia o save como texto (o jogador guarda onde quiser). */
  private async exportSave(): Promise<void> {
    const code = SaveSystem.exportCode();
    if (!code) {
      window.alert('Ainda não tem save neste aparelho. Jogue um pouco primeiro!');
      return;
    }
    let copied = false;
    try {
      await navigator.clipboard.writeText(code);
      copied = true;
    } catch {
      /* sem permissão de área de transferência */
    }
    if (copied) window.alert('Código do save copiado! Guarde num lugar seguro (ex.: mande pra você mesmo no WhatsApp). Para voltar: Configurações > Colar código do save.');
    else window.prompt('Copie este código e guarde num lugar seguro:', code);
  }

  /** Cola um código de save e volta pro menu com "Continuar" liberado. */
  private importSave(): void {
    const code = window.prompt('Cole aqui o código do save (começa com ATACADAO1:)');
    if (!code) return;
    if (SaveSystem.hasSave() && !window.confirm('Isso substitui o save deste aparelho. Continuar?')) return;
    if (!SaveSystem.importCode(code)) {
      window.alert('Esse código não parece um save do Atacadão. Confira se copiou inteiro.');
      return;
    }
    window.alert('Save recuperado! Escolha "Continuar".');
    this.input.keyboard?.removeAllListeners();
    this.scene.restart();
  }

  private drawBackground(): void {
    // piso do mercado escurecido + faixa da marca
    this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'floor_pattern').setOrigin(0).setTileScale(2);
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x1d1410, 0.55).setOrigin(0);
    this.add.rectangle(0, 214, GAME_WIDTH, 8, 0xc8372d).setOrigin(0);
    this.add.rectangle(0, 222, GAME_WIDTH, 4, 0xf0b429).setOrigin(0);
  }

  private move(dir: number): void {
    let i = this.selected;
    for (let n = 0; n < this.options.length; n++) {
      i = (i + dir + this.options.length) % this.options.length;
      if (this.options[i].enabled) break;
    }
    if (i !== this.selected) sfx('menu');
    this.select(i);
  }

  private select(i: number): void {
    this.selected = i;
    const t = this.optionTexts[i];
    this.cursor.setPosition(t.x - t.width / 2 - 22, t.y + t.height / 2);
    this.optionTexts.forEach((o, j) => o.setScale(j === i ? 1.08 : 1));
  }

  private startGame(load: boolean, protagonist?: ProtagonistId): void {
    if (!load) SaveSystem.clear();
    this.input.keyboard?.removeAllListeners();
    this.cameras.main.fadeOut(300, 29, 20, 16);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start(SCENES.game, { load, protagonist });
    });
  }
}
