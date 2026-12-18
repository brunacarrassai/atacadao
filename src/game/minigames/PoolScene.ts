import Phaser from 'phaser';
import { sfx } from '../audio/AudioEngine';
import { BASE_WIDTH, GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { CHARACTERS, type CharacterId } from '../data/characters';
import { EventBus, GameEvents } from '../events';
import { protagonist } from '../protagonist';
import { drawPanel, uiText } from '../ui/uiKit';

/**
 * Sinuca do Javas. Mira com o mouse/dedo (ou ←/→), segura pra carregar a
 * força (a barra vai e volta) e solta pra tacar.
 *
 * Regra simples: 7 bolas coloridas. Encaçapou, ganha 1 ponto e joga de novo.
 * Errou ou matou a branca, passa a vez. Acabaram as bolas, ganha quem fez mais.
 */

const DX = (GAME_WIDTH - BASE_WIDTH) / 2;
/** Área de jogo (dentro das tabelas). */
const T = { x: 190 + DX, y: 130, w: 580, h: 290 };
const R = 9; // raio da bola
const POCKET_R = 15;
const FRICTION = 0.984; // por passo de 1/120 s
const STOP = 7; // px/s
const MAX_SPEED = 1100;
const STEP = 1 / 120;

const COLORS = [0xf2c230, 0x2a6ad8, 0xd8302a, 0x7a3ab0, 0xf08a2a, 0x2a9a4a, 0x8a2a2a];

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: number;
  cue: boolean;
  sunk: boolean;
}

export interface PoolSceneData {
  opponent: CharacterId;
  bet: number;
  /** Erro de mira da máquina (padrão 0.06). */
  noise?: number;
  /** Título no topo (campeonato). */
  title?: string;
  tournament?: boolean;
}

export interface PoolResult {
  opponent: CharacterId;
  /** null = saiu antes de acabar. */
  won: boolean | null;
  me: number;
  them: number;
  bet: number;
  tournament?: boolean;
}

const POCKETS = [
  { x: T.x, y: T.y },
  { x: T.x + T.w / 2, y: T.y - 4 },
  { x: T.x + T.w, y: T.y },
  { x: T.x, y: T.y + T.h },
  { x: T.x + T.w / 2, y: T.y + T.h + 4 },
  { x: T.x + T.w, y: T.y + T.h },
];

export class PoolScene extends Phaser.Scene {
  private balls: Ball[] = [];
  private cue!: Ball;
  private g!: Phaser.GameObjects.Graphics;
  private aim = Math.PI;
  private charging = false;
  private chargeT = 0;
  private power = 0;
  private turn: 0 | 1 = 0; // 0 = você, 1 = adversário
  private score: [number, number] = [0, 0];
  private moving = false;
  private pottedThisShot = 0;
  private scratched = false;
  private aiTimer = 0;
  private ended = false;
  private opp!: CharacterId;
  private bet = 0;
  private noise = 0.06;
  private tournament = false;
  private status!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private keys!: { left: Phaser.Input.Keyboard.Key; right: Phaser.Input.Keyboard.Key; a: Phaser.Input.Keyboard.Key; d: Phaser.Input.Keyboard.Key };

  constructor() {
    super('PoolScene');
  }

  create(data: PoolSceneData): void {
    this.opp = data.opponent;
    this.bet = data.bet;
    this.noise = data.noise ?? 0.06;
    this.tournament = !!data.tournament;
    this.balls = [];
    this.score = [0, 0];
    this.turn = 0;
    this.ended = false;
    this.moving = false;
    this.charging = false;

    this.drawTable();
    this.g = this.add.graphics().setDepth(5);

    // bolas: branca à esquerda, triângulo de 7 à direita (1-2-3 + 1 atrás)
    this.cue = this.addBall(T.x + T.w * 0.25, T.y + T.h / 2, 0xf8f6ee, true);
    const fx = T.x + T.w * 0.68;
    const fy = T.y + T.h / 2;
    const d = R * 2 + 0.6;
    const spots: [number, number][] = [
      [0, 0],
      [1, -0.5],
      [1, 0.5],
      [2, -1],
      [2, 0],
      [2, 1],
      [3, 0],
    ];
    spots.forEach(([c, r], i) => this.addBall(fx + c * d * 0.87, fy + r * d, COLORS[i], false));

    // placar e nomes
    const me = CHARACTERS[protagonist()].name;
    const them = CHARACTERS[this.opp].name;
    this.add.image(T.x - 60, 70, CHARACTERS[protagonist()].portraits.key, 0).setScale(1.2);
    this.add.image(T.x + T.w + 60, 70, CHARACTERS[this.opp].portraits.key, 0).setScale(1.2);
    uiText(this, T.x - 30, 58, me, { size: 16, bold: true, color: '#fff2cf', stroke: true });
    uiText(this, T.x + T.w + 30, 58, them, { size: 16, bold: true, color: '#fff2cf', stroke: true }).setOrigin(1, 0);
    this.scoreText = uiText(this, GAME_WIDTH / 2, 50, '', { size: 26, bold: true, color: '#f0c43a', stroke: true }).setOrigin(0.5, 0);
    this.status = uiText(this, GAME_WIDTH / 2, 462, '', { size: 15, color: '#fff2cf', stroke: true, align: 'center' }).setOrigin(0.5, 0);
    uiText(
      this,
      GAME_WIDTH / 2,
      494,
      'Mire com o mouse/dedo (ou ← →) · segure pra carregar a força · solte pra tacar · Esc: sair',
      { size: 12, color: '#d8c49a', stroke: true },
    ).setOrigin(0.5, 0);
    if (data.title) uiText(this, GAME_WIDTH / 2, 30, data.title, { size: 12, bold: true, color: '#f0c43a', stroke: true }).setOrigin(0.5, 0);
    else if (this.bet > 0) uiText(this, GAME_WIDTH / 2, 30, `Valendo R$ ${(this.bet / 100).toFixed(2).replace('.', ',')}`, { size: 12, color: '#d8c49a', stroke: true }).setOrigin(0.5, 0);

    const exit = uiText(this, GAME_WIDTH - 20, 14, '[ Sair ]', { size: 14, bold: true, color: '#fff2cf', stroke: true }).setOrigin(1, 0);
    exit.setInteractive({ useHandCursor: true }).on('pointerup', () => this.finish());

    // controles
    const kb = this.input.keyboard!;
    this.keys = {
      left: kb.addKey('LEFT'),
      right: kb.addKey('RIGHT'),
      a: kb.addKey('A'),
      d: kb.addKey('D'),
    };
    kb.on('keydown-ESC', () => this.finish());
    kb.on('keydown-M', () => this.finish());
    const start = () => this.startCharge();
    const shoot = () => this.release();
    kb.on('keydown-SPACE', start);
    kb.on('keydown-E', () => (this.ended ? this.finish() : start()));
    kb.on('keydown-ENTER', () => (this.ended ? this.finish() : start()));
    kb.on('keyup-SPACE', shoot);
    kb.on('keyup-E', shoot);
    kb.on('keyup-ENTER', shoot);
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => this.aimAt(p.x, p.y));
    this.input.on('pointerdown', (p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      if (over.includes(exit)) return;
      if (this.ended) return;
      this.aimAt(p.x, p.y);
      this.startCharge();
    });
    this.input.on('pointerup', () => this.release());

    this.updateHud();
  }

  private addBall(x: number, y: number, color: number, cue: boolean): Ball {
    const b: Ball = { x, y, vx: 0, vy: 0, color, cue, sunk: false };
    this.balls.push(b);
    return b;
  }

  private drawTable(): void {
    const g = this.add.graphics();
    g.fillStyle(0x1a1012, 1).fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    // luz quente em cima da mesa
    g.fillStyle(0xffd890, 0.06).fillEllipse(GAME_WIDTH / 2, T.y + T.h / 2, T.w + 260, T.h + 200);
    // madeira
    g.fillStyle(0x3a1e10, 1).fillRoundedRect(T.x - 40, T.y - 40, T.w + 80, T.h + 80, 14);
    g.fillStyle(0x6a3a1e, 1).fillRoundedRect(T.x - 34, T.y - 34, T.w + 68, T.h + 68, 12);
    // tabelas
    g.fillStyle(0x1e6a3a, 1).fillRect(T.x - 14, T.y - 14, T.w + 28, T.h + 28);
    // pano
    g.fillStyle(0x2a8a4e, 1).fillRect(T.x, T.y, T.w, T.h);
    g.lineStyle(1, 0x36a060, 0.5).lineBetween(T.x + T.w * 0.25, T.y, T.x + T.w * 0.25, T.y + T.h);
    g.fillStyle(0x36a060, 0.6).fillCircle(T.x + T.w * 0.25, T.y + T.h / 2, 2);
    // marcações na madeira
    g.fillStyle(0xe8d8a8, 1);
    for (let i = 1; i < 8; i++) {
      if (i === 4) continue;
      g.fillCircle(T.x + (T.w * i) / 8, T.y - 26, 2);
      g.fillCircle(T.x + (T.w * i) / 8, T.y + T.h + 26, 2);
    }
    for (let i = 1; i < 4; i++) {
      g.fillCircle(T.x - 26, T.y + (T.h * i) / 4, 2);
      g.fillCircle(T.x + T.w + 26, T.y + (T.h * i) / 4, 2);
    }
    // caçapas
    for (const p of POCKETS) {
      g.fillStyle(0x0a0606, 1).fillCircle(p.x, p.y, POCKET_R);
      g.lineStyle(2, 0x2a1408, 1).strokeCircle(p.x, p.y, POCKET_R + 1);
    }
  }

  private get stopped(): boolean {
    return this.balls.every((b) => b.sunk || (b.vx === 0 && b.vy === 0));
  }

  private aimAt(px: number, py: number): void {
    if (this.turn !== 0 || this.moving || this.ended) return;
    const a = Math.atan2(py - this.cue.y, px - this.cue.x);
    if (Number.isFinite(a) && Math.hypot(px - this.cue.x, py - this.cue.y) > 4) this.aim = a;
  }

  private startCharge(): void {
    if (this.turn !== 0 || this.moving || this.ended || this.charging) return;
    this.charging = true;
    this.chargeT = 0;
  }

  private release(): void {
    if (!this.charging) return;
    this.charging = false;
    if (this.power < 0.04) return;
    this.shoot(this.aim, this.power);
  }

  private shoot(angle: number, power: number): void {
    const speed = 120 + power * (MAX_SPEED - 120);
    this.cue.vx = Math.cos(angle) * speed;
    this.cue.vy = Math.sin(angle) * speed;
    this.moving = true;
    this.pottedThisShot = 0;
    this.scratched = false;
    this.power = 0;
    sfx('pickup');
    this.updateHud();
  }

  update(_t: number, deltaMs: number): void {
    const dt = Math.min(deltaMs, 50) / 1000;

    // mira pelo teclado
    if (this.turn === 0 && !this.moving && !this.ended) {
      const k = this.keys;
      const rot = (k.left.isDown || k.a.isDown ? -1 : 0) + (k.right.isDown || k.d.isDown ? 1 : 0);
      this.aim += rot * dt * 1.6;
    }
    if (this.charging) {
      this.chargeT += dt;
      // vai e volta: 0 → 1 → 0 em 1,8 s
      const ph = (this.chargeT / 0.9) % 2;
      this.power = ph < 1 ? ph : 2 - ph;
    }

    if (this.moving) {
      let steps = Math.round(dt / STEP);
      while (steps-- > 0) this.physicsStep();
      if (this.stopped) this.endShot();
    } else if (this.turn === 1 && !this.ended) {
      this.aiTimer -= deltaMs;
      if (this.aiTimer <= 0) this.aiShoot();
    }
    this.draw();
  }

  private physicsStep(): void {
    const live = this.balls.filter((b) => !b.sunk);
    for (const b of live) {
      b.x += b.vx * STEP;
      b.y += b.vy * STEP;
      b.vx *= FRICTION;
      b.vy *= FRICTION;
      if (Math.hypot(b.vx, b.vy) < STOP) b.vx = b.vy = 0;
    }
    // colisões entre bolas (massas iguais, elástico)
    for (let i = 0; i < live.length; i++) {
      for (let j = i + 1; j < live.length; j++) {
        const a = live[i];
        const b = live[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        if (dist === 0 || dist >= R * 2) continue;
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = R * 2 - dist;
        a.x -= (nx * overlap) / 2;
        a.y -= (ny * overlap) / 2;
        b.x += (nx * overlap) / 2;
        b.y += (ny * overlap) / 2;
        const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (rel <= 0) continue;
        const imp = rel * 0.98;
        a.vx -= imp * nx;
        a.vy -= imp * ny;
        b.vx += imp * nx;
        b.vy += imp * ny;
        if (rel > 60) sfx('beep');
      }
    }
    for (const b of live) {
      // caçapas
      if (POCKETS.some((p) => Math.hypot(b.x - p.x, b.y - p.y) < POCKET_R - 1)) {
        this.sink(b);
        continue;
      }
      // tabelas (com folga perto das caçapas pra bola conseguir entrar)
      const nearPocket = POCKETS.some((p) => Math.hypot(b.x - p.x, b.y - p.y) < POCKET_R + R + 4);
      if (nearPocket) continue;
      if (b.x < T.x + R) {
        b.x = T.x + R;
        b.vx = Math.abs(b.vx) * 0.78;
      } else if (b.x > T.x + T.w - R) {
        b.x = T.x + T.w - R;
        b.vx = -Math.abs(b.vx) * 0.78;
      }
      if (b.y < T.y + R) {
        b.y = T.y + R;
        b.vy = Math.abs(b.vy) * 0.78;
      } else if (b.y > T.y + T.h - R) {
        b.y = T.y + T.h - R;
        b.vy = -Math.abs(b.vy) * 0.78;
      }
    }
    // segurança: bola que escapou da mesa conta como encaçapada
    for (const b of live) {
      if (!b.sunk && (b.x < T.x - 20 || b.x > T.x + T.w + 20 || b.y < T.y - 20 || b.y > T.y + T.h + 20)) this.sink(b);
    }
  }

  private sink(b: Ball): void {
    b.sunk = true;
    b.vx = b.vy = 0;
    sfx('coin');
    if (b.cue) this.scratched = true;
    else {
      this.pottedThisShot++;
      this.score[this.turn]++;
    }
  }

  private endShot(): void {
    this.moving = false;
    const left = this.balls.filter((b) => !b.cue && !b.sunk).length;
    if (this.scratched) {
      // branca volta pro ponto de saída (ou o mais perto livre)
      this.cue.sunk = false;
      this.cue.vx = this.cue.vy = 0;
      this.cue.x = T.x + T.w * 0.25;
      this.cue.y = T.y + T.h / 2;
      while (this.balls.some((b) => b !== this.cue && !b.sunk && Math.hypot(b.x - this.cue.x, b.y - this.cue.y) < R * 2 + 1)) this.cue.y += R;
    }
    if (left === 0) {
      this.gameOver();
      return;
    }
    if (this.scratched || this.pottedThisShot === 0) this.turn = this.turn === 0 ? 1 : 0;
    if (this.turn === 1) this.aiTimer = 900;
    else this.aim = Math.atan2(T.y + T.h / 2 - this.cue.y, T.x + T.w * 0.7 - this.cue.x);
    this.updateHud(this.scratched ? 'Matou a branca! ' : this.pottedThisShot > 0 ? 'Encaçapou! ' : '');
  }

  /** Adversário: escolhe a bola com a caçapa mais fácil e erra um pouco. */
  private aiShoot(): void {
    const targets = this.balls.filter((b) => !b.cue && !b.sunk);
    let best: { angle: number; score: number; dist: number } | null = null;
    for (const t of targets) {
      for (const p of POCKETS) {
        const tx = p.x - t.x;
        const ty = p.y - t.y;
        const tl = Math.hypot(tx, ty);
        // posição da "bola fantasma": onde a branca precisa encostar
        const gx = t.x - (tx / tl) * R * 2;
        const gy = t.y - (ty / tl) * R * 2;
        const cx = gx - this.cue.x;
        const cy = gy - this.cue.y;
        const cl = Math.hypot(cx, cy);
        const cut = (cx * tx + cy * ty) / (cl * tl); // 1 = reta
        if (cut < 0.25) continue;
        const blocked = this.balls.some((o) => o !== t && o !== this.cue && !o.sunk && segDist(this.cue.x, this.cue.y, gx, gy, o.x, o.y) < R * 2);
        const score = cut * 2 - (cl + tl) / 900 - (blocked ? 3 : 0);
        if (!best || score > best.score) best = { angle: Math.atan2(cy, cx), score, dist: cl + tl };
      }
    }
    const angle = best ? best.angle : Math.atan2(targets[0].y - this.cue.y, targets[0].x - this.cue.x);
    const noise = (Math.random() - 0.5) * this.noise;
    const power = Phaser.Math.Clamp((best?.dist ?? 400) / 900 + 0.25 + Math.random() * 0.1, 0.3, 0.9);
    this.aim = angle + noise;
    this.shoot(this.aim, power);
  }

  private gameOver(): void {
    this.ended = true;
    const won = this.score[0] > this.score[1];
    sfx(won ? 'fanfare' : 'paper');
    const them = CHARACTERS[this.opp].name;
    const c = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2).setDepth(20);
    const g = this.add.graphics();
    drawPanel(g, -200, -70, 400, 140);
    c.add(g);
    c.add(uiText(this, 0, -46, won ? 'Você ganhou!' : `${them} ganhou!`, { size: 24, bold: true, color: won ? '#2a7a3a' : '#a0302a' }).setOrigin(0.5, 0));
    const money = this.bet > 0 ? (won ? `+R$ ${(this.bet / 100).toFixed(2)}` : `-R$ ${(this.bet / 100).toFixed(2)}`).replace('.', ',') : this.tournament ? (won ? 'Vitória no campeonato!' : 'Fim do campeonato') : 'Valendo só a honra';
    c.add(uiText(this, 0, -8, `${this.score[0]} x ${this.score[1]} · ${money}`, { size: 16 }).setOrigin(0.5, 0));
    c.add(uiText(this, 0, 28, 'E / clique pra voltar pro Javas', { size: 13, color: '#6a5040' }).setOrigin(0.5, 0));
    this.time.delayedCall(400, () => this.input.once('pointerup', () => this.finish()));
    this.updateHud();
  }

  private finish(): void {
    if (!this.scene.isActive()) return;
    const res: PoolResult = {
      opponent: this.opp,
      won: this.ended ? this.score[0] > this.score[1] : null,
      me: this.score[0],
      them: this.score[1],
      bet: this.bet,
      tournament: this.tournament,
    };
    this.input.keyboard?.removeAllListeners();
    this.input.removeAllListeners();
    this.scene.stop();
    EventBus.emit(GameEvents.PoolClosed, res);
  }

  private updateHud(prefix = ''): void {
    this.scoreText.setText(`${this.score[0]}  x  ${this.score[1]}`);
    if (this.ended) {
      this.status.setText('');
      return;
    }
    const them = CHARACTERS[this.opp].name;
    if (this.moving) this.status.setText(prefix);
    else this.status.setText(prefix + (this.turn === 0 ? 'Sua vez: mire e segure pra tacar.' : `Vez de ${them}...`));
  }

  private draw(): void {
    const g = this.g;
    g.clear();
    // mira: linha até a primeira bola (ou tabela) + bola fantasma
    if (this.turn === 0 && !this.moving && !this.ended) {
      const dx = Math.cos(this.aim);
      const dy = Math.sin(this.aim);
      let hit = 900;
      for (const b of this.balls) {
        if (b.cue || b.sunk) continue;
        const t = rayCircle(this.cue.x, this.cue.y, dx, dy, b.x, b.y, R * 2);
        if (t !== null && t < hit) hit = t;
      }
      // até a tabela
      const tw = Math.min(
        dx > 0 ? (T.x + T.w - R - this.cue.x) / dx : dx < 0 ? (T.x + R - this.cue.x) / dx : 999,
        dy > 0 ? (T.y + T.h - R - this.cue.y) / dy : dy < 0 ? (T.y + R - this.cue.y) / dy : 999,
      );
      const len = Math.min(hit, tw);
      for (let s = R + 4; s < len; s += 10) g.fillStyle(0xffffff, 0.5).fillCircle(this.cue.x + dx * s, this.cue.y + dy * s, 1.3);
      if (hit <= tw) g.lineStyle(1, 0xffffff, 0.6).strokeCircle(this.cue.x + dx * hit, this.cue.y + dy * hit, R);
      // taco
      const back = 14 + this.power * 60;
      const x1 = this.cue.x - dx * (R + back);
      const y1 = this.cue.y - dy * (R + back);
      const x2 = x1 - dx * 220;
      const y2 = y1 - dy * 220;
      g.lineStyle(6, 0x4a2a14, 1).lineBetween(x1 - dx * 70, y1 - dy * 70, x2, y2);
      g.lineStyle(4, 0xd8b078, 1).lineBetween(x1, y1, x1 - dx * 70, y1 - dy * 70);
      g.lineStyle(4, 0x6aa0d8, 1).lineBetween(x1, y1, x1 - dx * 3, y1 - dy * 3);
    }
    // bolas
    for (const b of this.balls) {
      if (b.sunk) continue;
      g.fillStyle(0x000000, 0.3).fillCircle(b.x + 2, b.y + 3, R);
      g.fillStyle(b.color, 1).fillCircle(b.x, b.y, R);
      if (!b.cue) g.fillStyle(0xffffff, 1).fillCircle(b.x, b.y, 3.5);
      g.fillStyle(0xffffff, 0.55).fillCircle(b.x - 3, b.y - 3, 2.4);
    }
    // barra de força
    if (this.turn === 0 && !this.ended) {
      const bx = T.x + T.w + 52;
      const by = T.y + 20;
      const bh = T.h - 40;
      g.fillStyle(0x1a1012, 1).fillRect(bx - 2, by - 2, 18, bh + 4);
      g.fillStyle(0x3a2a20, 1).fillRect(bx, by, 14, bh);
      const ph = bh * this.power;
      const col = this.power < 0.5 ? 0x6ad06a : this.power < 0.8 ? 0xf0c43a : 0xe0503a;
      g.fillStyle(col, 1).fillRect(bx, by + bh - ph, 14, ph);
    }
  }
}

function segDist(x1: number, y1: number, x2: number, y2: number, px: number, py: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l2 = dx * dx + dy * dy || 1;
  const t = Phaser.Math.Clamp(((px - x1) * dx + (py - y1) * dy) / l2, 0, 1);
  return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
}

/** Distância ao longo do raio até encostar num círculo de raio r (ou null). */
function rayCircle(ox: number, oy: number, dx: number, dy: number, cx: number, cy: number, r: number): number | null {
  const fx = ox - cx;
  const fy = oy - cy;
  const b = fx * dx + fy * dy;
  const c = fx * fx + fy * fy - r * r;
  const disc = b * b - c;
  if (disc < 0) return null;
  const t = -b - Math.sqrt(disc);
  return t > 0 ? t : null;
}
