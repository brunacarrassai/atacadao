import Phaser from 'phaser';
import { hexToNumber, PAL } from '../art/palette';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { CARS, type Car, type CarShape } from '../data/carona';
import { CHARACTERS, EXPRESSION_FRAME } from '../data/characters';
import { protagonist } from '../protagonist';
import { sfx } from '../audio/AudioEngine';
import { drawPanel, uiText } from './uiKit';

/* ------------------------------------------------------------------ carros */

interface ShapeDef {
  len: number;
  body: [number, number][];
  glass: [number, number][];
  wheels: [number, number];
}

const SHAPES: Record<CarShape, ShapeDef> = {
  // sedã moderno (Virtus, Onix)
  sedan: {
    len: 64,
    body: [[0, -8], [0, -16], [2, -19], [10, -20], [16, -21], [23, -30], [41, -30], [50, -21], [60, -19.5], [64, -16.5], [64, -8], [62, -6], [2, -6]],
    glass: [[18, -21], [24, -28.5], [40, -28.5], [47.5, -21]],
    wheels: [12, 51],
  },
  // sedã quadradão (Classic)
  sedanOld: {
    len: 62,
    body: [[0, -8], [0, -19], [12, -20], [15, -20.5], [19, -30], [42, -30], [49, -21], [61, -20], [62, -17], [62, -8], [61, -6], [1, -6]],
    glass: [[16.5, -21], [20.5, -28.5], [41, -28.5], [46.5, -21]],
    wheels: [11.5, 50],
  },
  // hatch 4 portas (Uno)
  hatch: {
    len: 54,
    body: [[0, -8], [0, -18], [1, -21], [3.5, -31], [33, -31], [42, -21], [51, -19.5], [54, -17], [54, -8], [52, -6], [2, -6]],
    glass: [[4.5, -21], [6, -29.5], [32, -29.5], [39.5, -21]],
    wheels: [10.5, 43],
  },
  // sedã comprido (Astra)
  astra: {
    len: 68,
    body: [[0, -8], [0, -16], [2, -19], [11, -20], [17, -21], [25, -30.5], [44, -30.5], [53, -21], [63, -19.5], [68, -16.5], [68, -8], [66, -6], [2, -6]],
    glass: [[19, -21], [26, -29], [43, -29], [50.5, -21]],
    wheels: [13, 55],
  },
};

const OUTLINE = 0x0b0b0e;

/** Carro de lado, virado pra direita. `cx` é o centro, `base` o chão. */
export function drawCar(g: Phaser.GameObjects.Graphics, car: Car, cx: number, base: number, s: number, spin = 0, lights = false): void {
  const def = SHAPES[car.shape];
  const x0 = cx - (def.len * s) / 2;
  const P = (pts: [number, number][]) => pts.map(([x, y]) => new Phaser.Math.Vector2(x0 + x * s, base + y * s));
  const paint = hexToNumber(car.paint);
  const shade = hexToNumber(car.shade);
  const L = def.len;

  // sombra
  g.fillStyle(0x000000, 0.35).fillEllipse(cx, base + 1 * s, L * s * 0.98, 4 * s);
  // farol aceso (noite)
  if (lights) {
    g.fillStyle(0xfff2b0, 0.12).fillTriangle(x0 + (L - 1) * s, base - 15 * s, x0 + (L + 60) * s, base - 25 * s, x0 + (L + 60) * s, base + 2 * s);
  }
  // caixas de roda (atrás das rodas)
  for (const wx of def.wheels) g.fillStyle(OUTLINE, 1).fillCircle(x0 + wx * s, base - 6 * s, 7.6 * s);
  // carroceria
  const body = P(def.body);
  g.fillStyle(paint, 1).fillPoints(body, true);
  // parte de baixo mais escura
  g.fillStyle(shade, 1).fillRect(x0 + 1 * s, base - 11 * s, (L - 2) * s, 4.5 * s);
  // para-choques
  g.fillStyle(0x2a2a30, 1).fillRect(x0, base - 9 * s, 3 * s, 3 * s).fillRect(x0 + (L - 3) * s, base - 9 * s, 3 * s, 3 * s);
  // vidros + coluna do meio
  const glass = P(def.glass);
  g.fillStyle(0x24344a, 1).fillPoints(glass, true);
  const gx0 = def.glass[0][0];
  const gx1 = def.glass[3][0];
  const mid = (gx0 + gx1) / 2;
  g.fillStyle(paint, 1).fillRect(x0 + (mid - 1) * s, base - 29 * s, 2 * s, 8.5 * s);
  // reflexo
  g.fillStyle(0xffffff, 0.16).fillRect(x0 + (def.glass[1][0] + 2) * s, base - 27.5 * s, 4 * s, 1.2 * s);
  g.fillStyle(0xffffff, 0.1).fillRect(x0 + (mid + 3) * s, base - 27.5 * s, 3 * s, 1.2 * s);
  // linhas das portas e maçanetas
  g.fillStyle(shade, 1);
  g.fillRect(x0 + mid * s, base - 20.5 * s, 0.8 * s, 10 * s);
  g.fillRect(x0 + (gx0 - 1) * s, base - 20 * s, 0.8 * s, 9.5 * s);
  g.fillRect(x0 + (gx1 + 1) * s, base - 20 * s, 0.8 * s, 9.5 * s);
  g.fillStyle(0xd8d8dc, 1).fillRect(x0 + (mid - 5) * s, base - 17.5 * s, 2.4 * s, 0.9 * s).fillRect(x0 + (gx1 - 4) * s, base - 17.5 * s, 2.4 * s, 0.9 * s);
  // friso cromado no Classic
  if (car.shape === 'sedanOld') g.fillStyle(0xcfd2d6, 1).fillRect(x0 + 2 * s, base - 14 * s, (L - 4) * s, 0.8 * s);
  // farol e lanterna
  g.fillStyle(lights ? 0xfffbe0 : 0xf0ecd0, 1).fillRect(x0 + (L - 3.5) * s, base - 16.5 * s, 3 * s, 2.2 * s);
  g.fillStyle(0xd23a2a, 1).fillRect(x0 + 0.5 * s, base - 16.5 * s, 2.2 * s, 2.4 * s);
  // contorno
  g.lineStyle(Math.max(1.5, s * 0.6), OUTLINE, 1).strokePoints(body, true);
  g.lineStyle(Math.max(1, s * 0.4), OUTLINE, 1).strokePoints(glass, true);
  // rodas
  for (const wx of def.wheels) {
    const wx2 = x0 + wx * s;
    const wy = base - 6 * s;
    g.fillStyle(0x141416, 1).fillCircle(wx2, wy, 6 * s);
    g.fillStyle(0x9ea4aa, 1).fillCircle(wx2, wy, 3.4 * s);
    g.fillStyle(0x5a5e64, 1).fillCircle(wx2, wy, 1.2 * s);
    g.lineStyle(Math.max(1, s * 0.5), 0x5a5e64, 1);
    for (let k = 0; k < 3; k++) {
      const a = spin + (k * Math.PI * 2) / 3;
      g.lineBetween(wx2, wy, wx2 + Math.cos(a) * 3.2 * s, wy + Math.sin(a) * 3.2 * s);
    }
  }
}

/* ---------------------------------------------------------- seleção */

const CW = 280;
const CH = 168;
const GAP = 12;
const COLS = 3;
const PW = COLS * CW + (COLS - 1) * GAP + 40;
const PH = 2 * CH + GAP + 92;
const PX = Math.round((GAME_WIDTH - PW) / 2);
const PY = Math.round((GAME_HEIGHT - PH) / 2);

/** -1 = a pé; null = desistiu. */
export type RidePick = number | null;

/** Tela de escolher a carona: motorista + foto do carro. */
export class RidePicker {
  private root?: Phaser.GameObjects.Container;
  private cards: Phaser.GameObjects.Graphics[] = [];
  private index = 0;
  private done?: (i: RidePick) => void;
  private openedAt = 0;

  constructor(private readonly scene: Phaser.Scene) {}

  get isOpen(): boolean {
    return !!this.root;
  }

  open(done: (i: RidePick) => void, dest: 'javas' | 'anna' = 'javas'): void {
    this.close();
    this.done = done;
    this.openedAt = performance.now();
    const s = this.scene;
    const root = s.add.container(0, 0).setDepth(44);
    const shade = s.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x120a06, 0.6).setOrigin(0).setInteractive();
    const g = s.add.graphics();
    drawPanel(g, PX, PY, PW, PH);
    const title = uiText(s, PX + 22, PY + 14, dest === 'anna' ? 'CARONA PRA CASA DA ANNA' : 'CARONA PRO JAVAS', { size: 22, bold: true, color: '#8a2a1e' });
    const sub = uiText(s, PX + 22, PY + 42, 'Escolha com quem você vai', { size: 14, color: PAL.ui.inkSoft });
    const touch = document.body.classList.contains('touch');
    const hint = uiText(s, PX + PW - 22, PY + 20, touch ? 'Toque pra escolher' : '← → ↑ ↓ · E escolher · Esc voltar', { size: 12, color: PAL.ui.inkSoft }).setOrigin(1, 0);
    root.add([shade, g, title, sub, hint]);

    const me = protagonist();
    const items = [...CARS.map((c) => c as Car | null), null];
    this.cards = items.map((car, i) => {
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      const x = PX + 20 + col * (CW + GAP);
      const y = PY + 72 + row * (CH + GAP);
      const bg = s.add.graphics();
      root.add(bg);
      bg.setData('rect', [x, y]);
      if (car) {
        // "foto" do carro: fundo de rua à noite
        const pic = s.add.graphics();
        pic.fillStyle(0x34405e, 1).fillRoundedRect(x + 10, y + 10, CW - 20, 92, 6);
        pic.fillStyle(0x485474, 1).fillRect(x + 10, y + 62, CW - 20, 6);
        pic.fillStyle(0x55555e, 1).fillRect(x + 10, y + 82, CW - 20, 20);
        pic.fillStyle(0xf0c43a, 0.9);
        for (let dx = 18; dx < CW - 24; dx += 34) pic.fillRect(x + dx, y + 93, 16, 2);
        pic.fillStyle(0xfff2b0, 0.9).fillCircle(x + CW - 34, y + 26, 7);
        root.add(pic);
        if (car.photo && s.textures.exists(car.photo)) {
          // foto de verdade do carro
          const img = s.add.image(x + 10, y + 10, car.photo).setOrigin(0).setDisplaySize(CW - 20, 92);
          const fr = s.add.graphics();
          fr.lineStyle(2, 0x1a1210, 1).strokeRect(x + 10, y + 10, CW - 20, 92);
          root.add([img, fr]);
        } else drawCar(pic, car, x + CW / 2, y + 90, 2.6);
        // motorista
        const isMe = car.driver === me;
        const name = isMe ? 'Você dirige' : car.driverName;
        const port = s.add.image(x + 30, y + 132, CHARACTERS[car.driver].portraits.key, EXPRESSION_FRAME.happy).setScale(0.9);
        root.add(port);
        const nm = uiText(s, x + 56, y + 110, name, { size: 16, bold: true });
        const md = uiText(s, x + 56, y + 129, car.model, { size: 13, color: PAL.ui.ink });
        const cl = uiText(s, x + 56, y + 145, [car.colorName, car.year].filter(Boolean).join(' · '), { size: 12, color: PAL.ui.inkSoft });
        root.add([nm, md, cl]);
      } else {
        const w = uiText(s, x + CW / 2, y + 52, 'Ir a pé', { size: 22, bold: true }).setOrigin(0.5);
        const w2 = uiText(s, x + CW / 2, y + 84, dest === 'anna' ? 'Uma caminhadinha até a Anna' : 'Atravessar a rua com a galera', { size: 13, color: PAL.ui.inkSoft }).setOrigin(0.5);
        const feet = s.add.graphics();
        feet.fillStyle(0x3a2a20, 1).fillRoundedRect(x + CW / 2 - 22, y + 112, 16, 26, 6).fillRoundedRect(x + CW / 2 + 6, y + 120, 16, 26, 6);
        root.add([w, w2, feet]);
      }
      const zone = s.add.zone(x, y, CW, CH).setOrigin(0).setInteractive({ useHandCursor: true });
      zone.on('pointerover', () => this.select(i));
      zone.on('pointerup', () => performance.now() - this.openedAt > 200 && this.pick(i));
      root.add(zone);
      return bg;
    });
    this.root = root;
    this.select(0);
  }

  private select(i: number): void {
    this.index = Phaser.Math.Wrap(i, 0, this.cards.length);
    this.cards.forEach((bg, k) => {
      const [x, y] = bg.getData('rect') as [number, number];
      bg.clear();
      bg.fillStyle(k === this.index ? 0xf0c86a : 0xf8ead0, 1).fillRoundedRect(x, y, CW, CH, 8);
      bg.lineStyle(k === this.index ? 3 : 2, k === this.index ? 0xa0602a : 0xc8a070, 1).strokeRoundedRect(x, y, CW, CH, 8);
    });
  }

  handle(key: 'up' | 'down' | 'left' | 'right' | 'confirm' | 'back' | number): boolean {
    if (!this.root) return false;
    if (performance.now() - this.openedAt < 150) return true;
    const n = this.cards.length;
    if (key === 'left') this.select(this.index - 1);
    else if (key === 'right') this.select(this.index + 1);
    else if (key === 'up') this.select(this.index - COLS < 0 ? this.index : this.index - COLS);
    else if (key === 'down') this.select(this.index + COLS >= n ? this.index : this.index + COLS);
    else if (key === 'confirm') this.pick(this.index);
    else if (key === 'back') this.finish(null);
    else if (typeof key === 'number' && key < n) this.pick(key);
    return true;
  }

  private pick(i: number): void {
    this.finish(i === CARS.length ? -1 : i);
  }

  private finish(v: RidePick): void {
    const done = this.done;
    sfx('menu');
    this.close();
    done?.(v);
  }

  close(): void {
    this.root?.destroy();
    this.root = undefined;
    this.cards = [];
    this.done = undefined;
  }
}

/* ---------------------------------------------------------- viagem */

/** A viagem: o carro andando pela cidade à noite enquanto a galera conversa. */
export class RideView {
  private root?: Phaser.GameObjects.Container;
  private carG?: Phaser.GameObjects.Graphics;
  private world?: Phaser.GameObjects.Graphics;
  private car?: Car;
  private t = 0;
  private buildings: { x: number; w: number; h: number; c: number; lit: number[] }[] = [];

  constructor(private readonly scene: Phaser.Scene) {}

  get isOpen(): boolean {
    return !!this.root;
  }

  open(index: number): void {
    this.close();
    const s = this.scene;
    this.car = CARS[index];
    this.t = 0;
    const root = s.add.container(0, 0).setDepth(18);
    const sky = s.add.graphics();
    sky.fillGradientStyle(0x0e1226, 0x0e1226, 0x2a2244, 0x2a2244, 1).fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    sky.fillStyle(0xfff4c8, 1).fillCircle(GAME_WIDTH - 120, 70, 18);
    sky.fillStyle(0x10142a, 1).fillCircle(GAME_WIDTH - 112, 65, 16);
    for (let i = 0; i < 40; i++) sky.fillStyle(0xffffff, 0.3 + (i % 3) * 0.2).fillRect((i * 97) % GAME_WIDTH, (i * 53) % 200, 2, 2);
    this.buildings = [];
    let x = 0;
    let k = 0;
    while (x < GAME_WIDTH + 200) {
      const w = 60 + ((k * 37) % 70);
      const h = 50 + ((k * 61) % 90);
      const lit: number[] = [];
      for (let j = 0; j < 12; j++) if ((k * 7 + j * 3) % 5 < 2) lit.push(j);
      this.buildings.push({ x, w, h, c: [0x1a1d33, 0x22253d, 0x1e2138][k % 3], lit });
      x += w + 6;
      k++;
    }
    this.world = s.add.graphics();
    this.carG = s.add.graphics();
    const c = this.car;
    const label = uiText(s, GAME_WIDTH / 2, 24, `${c.model} ${c.colorName}${c.year ? ` ${c.year}` : ''} · ${c.driver === protagonist() ? 'você dirigindo' : `${c.driverName} dirigindo`}`, {
      size: 16,
      bold: true,
      color: '#fff2cf',
      stroke: true,
    }).setOrigin(0.5, 0);
    root.add([sky, this.world, this.carG, label]);
    this.root = root;
    this.update(0);
  }

  update(delta: number): void {
    if (!this.root || !this.world || !this.carG || !this.car) return;
    this.t += delta / 1000;
    const g = this.world;
    // a caixa de diálogo ocupa a metade de baixo: a cena fica em cima
    const road = 220;
    g.clear();
    // prédios (parallax lento)
    const span = this.buildings.reduce((m, b) => Math.max(m, b.x + b.w), 0) + 6;
    for (const b of this.buildings) {
      const bx = ((((b.x - this.t * 30) % span) + span) % span) - 100;
      g.fillStyle(b.c, 1).fillRect(bx, road - 40 - b.h, b.w, b.h + 40);
      g.fillStyle(0xf0d27a, 0.75);
      for (const j of b.lit) {
        const wx = bx + 8 + (j % 3) * ((b.w - 16) / 3);
        const wy = road - 30 - b.h + 14 + Math.floor(j / 3) * 22;
        if (wy < road - 50) g.fillRect(wx, wy, 8, 10);
      }
    }
    // calçada e rua
    g.fillStyle(0x4a4650, 1).fillRect(0, road - 40, GAME_WIDTH, 22);
    g.fillStyle(0x2c2b31, 1).fillRect(0, road - 18, GAME_WIDTH, GAME_HEIGHT);
    g.fillStyle(0xe8c25a, 1);
    const off = (this.t * 320) % 90;
    for (let x = -off; x < GAME_WIDTH; x += 90) g.fillRect(x, road + 74, 46, 5);
    // postes (passam rápido)
    const poff = (this.t * 320) % 260;
    for (let x = -poff; x < GAME_WIDTH + 60; x += 260) {
      g.fillStyle(0x16161c, 1).fillRect(x, road - 190, 6, 170).fillRect(x, road - 190, 34, 5);
      g.fillStyle(0xfff0b0, 1).fillRect(x + 26, road - 186, 10, 5);
      g.fillStyle(0xfff0b0, 0.08).fillTriangle(x + 31, road - 182, x - 30, road - 18, x + 92, road - 18);
    }
    // carro
    const bob = Math.sin(this.t * 14) * 1.2;
    this.carG.clear();
    drawCar(this.carG, this.car, GAME_WIDTH * 0.42, road + 60 + bob, 3.6, this.t * 12, true);
  }

  close(): void {
    this.root?.destroy();
    this.root = undefined;
    this.carG = undefined;
    this.world = undefined;
  }
}
