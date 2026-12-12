import Phaser from 'phaser';
import { TILE } from '../constants';
import type { DialogueLine } from '../data/dialogues';
import { SPAWNS } from '../data/map';
import { idleFrame } from '../data/characters';
import type { NPC } from '../entities/NPC';
import type { GameContext } from '../GameContext';
import type { InteractionSystem } from '../systems/InteractionSystem';
import type { World } from './WorldBuilder';
import { Walk } from './Walk';

/** Horário do almoço do Tito. */
const NAP = { from: 12 * 60, to: 13 * 60 };
/** Onde ele deita: no papelão atrás da geladeira do estoque. */
const BED = { x: 11, y: 2 };
/** Tile de onde ele "entra" no papelão. */
const BED_DOOR = { x: 12, y: 3 };

const L = (speaker: DialogueLine['speaker'], text: string, expression: DialogueLine['expression'] = 'neutral'): DialogueLine => ({
  speaker,
  text,
  expression,
});

const WAKE_LINES: DialogueLine[][] = [
  [
    { speaker: 'narrador', text: 'Atrás da geladeira, em cima de um papelão escrito FRÁGIL, o Tito dorme com o crachá virado pra baixo.' },
    L('tito', 'Zzz... cento e vinte caixas... conferido... zzz...'),
    L('vivi', 'Ele confere caixa até dormindo.', 'surprised'),
  ],
  [L('tito', '...Hm? Não tô dormindo. Tô conferindo a temperatura da geladeira. Por dentro dos olhos.', 'surprised'), L('tito', 'Zzz.')],
  [L('tito', 'Zzz... não conta pro Matheus... zzz...'), L('vivi', 'Segredo do estoque. Prometo.', 'happy')],
  [L('tito', 'Dez minutinhos. O papelão é ortopédico.', 'happy'), { speaker: 'narrador', text: 'Não é.' }],
];

const FRIDGE_LINES: DialogueLine[][] = [
  [{ speaker: 'narrador', text: 'Dentro da geladeira: marmitas com nome, um iogurte com etiqueta "PREVENÇÃO DE PERDAS - NÃO MEXA" e meio pudim.' }],
  [L('vivi', 'Tem um bilhete na porta: "Quem pegou meu pudim, devolva. Sem perguntas." Assinado: Tito.', 'surprised')],
  [L('vivi', 'A geladeira faz um barulhinho constante. Deve ser por isso que o Tito dorme tão bem aqui atrás.', 'happy')],
];

/**
 * Soneca do Tito: das 12:00 às 13:00 ele vai até o papelão atrás da geladeira
 * do estoque, deita e dorme. Depois volta pro posto.
 */
export class TitoNap {
  private sleeping = false;
  private moving = false;
  private sleeper: Phaser.GameObjects.Image | null = null;
  private zzz: Phaser.GameObjects.Text | null = null;
  private zTimer = 0;
  private wakeIdx = 0;
  private fridgeIdx = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly ctx: GameContext,
    private readonly tito: NPC,
    interactions: InteractionSystem,
    world: World,
  ) {
    // falar com o Tito dormindo (no papelão)
    interactions.register({
      id: 'tito_nap',
      area: new Phaser.Geom.Rectangle((BED.x - 1) * TILE, BED.y * TILE, TILE * 3, TILE * 2),
      label: () => 'Acordar o Tito?',
      anchor: () => ({ x: (BED.x + 0.5) * TILE, y: BED.y * TILE - 6 }),
      enabled: () => this.sleeping,
      priority: 1,
      onInteract: () => void ctx.dialogue.play(WAKE_LINES[this.wakeIdx++ % WAKE_LINES.length]),
    });
    const fridge = world.objects.get('stock_fridge');
    if (fridge) {
      interactions.register({
        id: 'stock_fridge',
        area: fridge.area,
        label: () => 'Abrir a geladeira',
        anchor: () => ({ x: fridge.sprite.x, y: fridge.sprite.y - fridge.sprite.displayHeight }),
        onInteract: () => void ctx.dialogue.play(FRIDGE_LINES[this.fridgeIdx++ % FRIDGE_LINES.length]),
      });
    }
  }

  update(delta: number, blocked: boolean): void {
    const m = this.ctx.time.minutes;
    const napTime = m >= NAP.from && m < NAP.to;
    if (!blocked && !this.moving) {
      if (napTime && !this.sleeping) void this.goSleep();
      else if (!napTime && this.sleeping) void this.wakeUp();
    }
    // "Zzz" subindo
    if (this.sleeping && this.zzz) {
      this.zTimer += delta;
      const t = (this.zTimer % 1800) / 1800;
      this.zzz.setText(t < 0.33 ? 'z' : t < 0.66 ? 'zZ' : 'zZz');
      this.zzz.setY(BED.y * TILE - 2 - t * 8).setAlpha(1 - t * 0.6);
    }
  }

  private async goSleep(): Promise<void> {
    this.moving = true;
    const t = this.tito;
    t.away = true;
    const from = { x: Math.floor(t.x / TILE), y: Math.floor((t.y - 1) / TILE) };
    const path = new Walk({ ignore: ['tito'] }).path(from, BED_DOOR) ?? [BED_DOOR];
    await t.walkPath(path, 60, 'up');
    t.setVisible(false);
    // deitado no papelão
    // deitado de barriga pra cima, cabeça pra direita (pés escondidos atrás da geladeira)
    const frame = idleFrame('tito', 'down');
    this.sleeper = this.scene.add
      .image((BED.x + 0.5) * TILE, BED.y * TILE + 14, t.texture.key, frame)
      .setAngle(90)
      .setDepth(-400);
    this.zzz = this.scene.add
      .text((BED.x + 1) * TILE, BED.y * TILE, 'z', { fontFamily: 'Pixelify Sans, monospace', fontSize: '12px', color: '#ffffff', stroke: '#3b2416', strokeThickness: 3 })
      .setDepth(60000)
      .setResolution(2);
    this.sleeping = true;
    this.moving = false;
  }

  private async wakeUp(): Promise<void> {
    this.moving = true;
    this.sleeping = false;
    this.sleeper?.destroy();
    this.zzz?.destroy();
    this.sleeper = null;
    this.zzz = null;
    const t = this.tito;
    t.setVisible(true);
    const home = { x: Math.floor(SPAWNS.tito.tx), y: SPAWNS.tito.ty };
    const path = new Walk({ ignore: ['tito'] }).path(BED_DOOR, home) ?? [home];
    await t.walkPath(path, 60, 'down');
    t.release();
    t.away = false;
    this.moving = false;
  }
}
