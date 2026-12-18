import { onNumpadDigit } from '../ui/numpad';
import Phaser from 'phaser';
import { playNote, SoundEngine, sfx } from '../audio/AudioEngine';
import { BASE_WIDTH, GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { EventBus, GameEvents } from '../events';
import { protagonist } from '../protagonist';
import { CHARACTERS } from '../data/characters';
import { drawPanel, uiText } from '../ui/uiKit';

/**
 * Karaokê do Javas com a Evelyn. As notas descem por 4 pistas; aperte na hora
 * que encostarem na linha (← ↓ ↑ → / A S W D / toque nos botões).
 * Nas partes da Evelyn ela canta sozinha; nas da Vivi e no refrão é com você.
 * As músicas são originais do jogo (letras inventadas).
 */

const DX = (GAME_WIDTH - BASE_WIDTH) / 2;
const LANE_X = [-150, -50, 50, 150].map((x) => GAME_WIDTH / 2 + x);
const HIT_Y = 392;
const TOP_Y = 96;
const TRAVEL = 1.7; // segundos do topo até a linha
const PERFECT = 0.07;
const GOOD = 0.14;
const LANE_COLORS = [0xe0503a, 0x3a8ad8, 0x3ab05a, 0xf0c43a];
const ARROWS = ['←', '↓', '↑', '→'];
/** Pentatônica de dó (duas oitavas). */
const SCALE = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3, 784.0];

type Who = 'vivi' | 'evelyn' | 'juntas';

interface SongLine {
  who: Who;
  text: string;
}

interface Song {
  title: string;
  vibe: string;
  bpm: number;
  seed: number;
  lines: SongLine[];
}

export const SONGS: Song[] = [
  {
    title: 'Sexta no Javas',
    vibe: 'pagodinho de fim de expediente',
    bpm: 104,
    seed: 3,
    lines: [
      { who: 'vivi', text: 'Bati o ponto às cinco em ponto' },
      { who: 'evelyn', text: 'Tirei o crachá, guardei no bolso' },
      { who: 'vivi', text: 'Atravessei a rua sem olhar pro arroz' },
      { who: 'juntas', text: 'Sexta no Javas, o resto é depois!' },
      { who: 'evelyn', text: 'Chope gelado, sinuca torta' },
      { who: 'vivi', text: 'Tem gente fantasiada na porta' },
      { who: 'juntas', text: 'Sexta no Javas, ninguém me cobra!' },
    ],
  },
  {
    title: 'Balada do Caixa 2',
    vibe: 'sofrência romântica',
    bpm: 92,
    seed: 11,
    lines: [
      { who: 'evelyn', text: 'Passei teu código, deu preço errado' },
      { who: 'vivi', text: 'Chamei a fiscal, coração travado' },
      { who: 'evelyn', text: 'Cancela o item, mas não cancela a gente' },
      { who: 'juntas', text: 'No caixa dois eu te amo eternamente' },
      { who: 'vivi', text: 'Troco certinho, cupom na mão' },
      { who: 'juntas', text: 'Fecha a gaveta, abre o coração' },
    ],
  },
  {
    title: 'Rock da Paleteira',
    vibe: 'rock pesado de estoque',
    bpm: 126,
    seed: 23,
    lines: [
      { who: 'vivi', text: 'Bip bip bip, sai da frente' },
      { who: 'evelyn', text: 'Lá vem palete de óleo quente' },
      { who: 'vivi', text: 'Corredor três, prateleira cheia' },
      { who: 'juntas', text: 'Rock da paleteira, a loja inteira!' },
      { who: 'evelyn', text: 'Caixa no ombro, fita na mão' },
      { who: 'vivi', text: 'Ninguém segura o estocão' },
      { who: 'juntas', text: 'Rock da paleteira, a loja inteira!' },
    ],
  },
];

interface Note {
  t: number; // segundos desde o começo
  lane: number;
  freq: number;
  mine: boolean;
  state: 'wait' | 'hit' | 'miss' | 'auto';
  img?: Phaser.GameObjects.Container;
}

interface Timed {
  line: SongLine;
  start: number;
  end: number;
}

export interface KaraokeResult {
  /** null = saiu antes de terminar. */
  song: string | null;
  accuracy: number;
  rating: 'estrela' | 'bom' | 'desafinou' | null;
}

export class KaraokeScene extends Phaser.Scene {
  private song: Song | null = null;
  private notes: Note[] = [];
  private timed: Timed[] = [];
  private startAt = 0;
  private playing = false;
  private ended = false;
  private hits = 0;
  private perfects = 0;
  private mineTotal = 0;
  private combo = 0;
  private lastBeat = -1;
  private lyric!: Phaser.GameObjects.Text;
  private lyricDone!: Phaser.GameObjects.Text;
  private whoText!: Phaser.GameObjects.Text;
  private judge!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private laneFlash: Phaser.GameObjects.Rectangle[] = [];
  private menu?: Phaser.GameObjects.Container;
  private songLen = 0;

  constructor() {
    super('KaraokeScene');
  }

  create(): void {
    this.song = null;
    this.notes = [];
    this.timed = [];
    this.playing = false;
    this.ended = false;
    this.hits = this.perfects = this.mineTotal = this.combo = 0;
    this.lastBeat = -1;
    this.laneFlash = [];
    SoundEngine.setDuck(0.15);

    this.drawStage();

    const kb = this.input.keyboard!;
    const lanes: [string[], number][] = [
      [['LEFT', 'A'], 0],
      [['DOWN', 'S'], 1],
      [['UP', 'W'], 2],
      [['RIGHT', 'D'], 3],
    ];
    for (const [keys, lane] of lanes) for (const k of keys) kb.on(`keydown-${k}`, () => this.press(lane));
    kb.on('keydown-ESC', () => this.finish());
    kb.on('keydown-M', () => this.finish());
    kb.on('keydown-ONE', () => this.pick(0));
    kb.on('keydown-TWO', () => this.pick(1));
    kb.on('keydown-THREE', () => this.pick(2));
    onNumpadDigit(this, (n) => n <= 3 && this.pick(n - 1));
    kb.on('keydown-E', () => (this.ended ? this.finish() : undefined));
    kb.on('keydown-ENTER', () => (this.ended ? this.finish() : this.song ? undefined : this.pick(0)));

    const exit = uiText(this, GAME_WIDTH - 20, 14, '[ Sair ]', { size: 14, bold: true, color: '#fff2cf', stroke: true }).setOrigin(1, 0).setDepth(50);
    exit.setInteractive({ useHandCursor: true }).on('pointerup', () => this.finish());

    this.showMenu();
  }

  private drawStage(): void {
    const g = this.add.graphics();
    g.fillStyle(0x140c1e, 1).fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    // luzes de palco
    const glows = [0xff4fa8, 0x4ad8ff, 0xffd23a];
    glows.forEach((c, i) => g.fillStyle(c, 0.07).fillEllipse(GAME_WIDTH / 2 + (i - 1) * 300, 40, 380, 260));
    // pistas
    for (let i = 0; i < 4; i++) {
      g.fillStyle(0x000000, 0.35).fillRect(LANE_X[i] - 40, TOP_Y - 20, 80, HIT_Y - TOP_Y + 50);
      g.lineStyle(1, LANE_COLORS[i], 0.25).strokeRect(LANE_X[i] - 40, TOP_Y - 20, 80, HIT_Y - TOP_Y + 50);
      this.laneFlash.push(this.add.rectangle(LANE_X[i], HIT_Y, 80, 26, LANE_COLORS[i], 0).setDepth(2));
    }
    // linha de acerto
    g.lineStyle(3, 0xfff2cf, 0.9).lineBetween(LANE_X[0] - 46, HIT_Y, LANE_X[3] + 46, HIT_Y);
    // botões das pistas (toque) com as setas
    for (let i = 0; i < 4; i++) {
      const bx = LANE_X[i];
      const by = 452;
      g.fillStyle(LANE_COLORS[i], 0.85).fillRoundedRect(bx - 38, by - 24, 76, 48, 10);
      g.fillStyle(0x000000, 0.25).fillRoundedRect(bx - 38, by + 14, 76, 10, { tl: 0, tr: 0, bl: 10, br: 10 });
      uiText(this, bx, by - 2, ARROWS[i], { size: 26, bold: true, color: '#fff2cf', stroke: true }).setOrigin(0.5);
      const z = this.add.zone(bx, by, 80, 60).setInteractive();
      z.on('pointerdown', () => this.press(i));
    }
    // cantoras
    const me = protagonist();
    this.add.image(LANE_X[0] - 150, 370, CHARACTERS[me].fullArt.key).setScale(1.4).setOrigin(0.5, 1);
    this.add.image(LANE_X[3] + 150, 370, CHARACTERS.evelyn.fullArt.key).setScale(1.4).setOrigin(0.5, 1).setFlipX(true);
    // microfone e caixas de som
    for (const x of [LANE_X[0] - 150, LANE_X[3] + 150]) {
      g.fillStyle(0x2a2a30, 1).fillRect(x - 1, 300, 3, 70);
      g.fillStyle(0x1a1a20, 1).fillRect(x - 12, 368, 26, 4);
    }
    g.fillStyle(0x1a1a20, 1).fillRect(DX + 20, 380, 60, 110);
    g.fillStyle(0x30303a, 1).fillCircle(DX + 50, 410, 18).fillCircle(DX + 50, 462, 22);
    g.fillStyle(0x1a1a20, 1).fillRect(GAME_WIDTH - DX - 80, 380, 60, 110);
    g.fillStyle(0x30303a, 1).fillCircle(GAME_WIDTH - DX - 50, 410, 18).fillCircle(GAME_WIDTH - DX - 50, 462, 22);

    this.whoText = uiText(this, GAME_WIDTH / 2, 10, '', { size: 14, bold: true, color: '#ffb0d8', stroke: true }).setOrigin(0.5, 0).setDepth(10);
    this.lyricDone = uiText(this, GAME_WIDTH / 2, 32, '', { size: 22, bold: true, color: '#ffd23a', stroke: true }).setOrigin(0.5, 0).setDepth(11);
    this.lyric = uiText(this, GAME_WIDTH / 2, 32, '', { size: 22, bold: true, color: '#fff2cf', stroke: true }).setOrigin(0.5, 0).setDepth(10);
    this.judge = uiText(this, GAME_WIDTH / 2, HIT_Y - 70, '', { size: 22, bold: true, color: '#fff2cf', stroke: true }).setOrigin(0.5).setDepth(12);
    this.scoreText = uiText(this, 20 + DX, 14, '', { size: 14, bold: true, color: '#fff2cf', stroke: true }).setDepth(10);
    uiText(this, GAME_WIDTH / 2, 500, '← ↓ ↑ →  ou  A S W D  ou toque nos botões · Esc: sair', { size: 12, color: '#c8b8d8', stroke: true }).setOrigin(0.5, 0);
  }

  private showMenu(): void {
    const c = this.add.container(GAME_WIDTH / 2, 250).setDepth(30);
    const g = this.add.graphics();
    drawPanel(g, -250, -130, 500, 270);
    c.add(g);
    c.add(uiText(this, 0, -114, 'Karaokê do Javas', { size: 22, bold: true, color: '#a0306a' }).setOrigin(0.5, 0));
    c.add(uiText(this, 0, -86, 'A Evelyn escolhe com você. Qual vai ser?', { size: 13, color: '#6a5040' }).setOrigin(0.5, 0));
    SONGS.forEach((s, i) => {
      const y = -50 + i * 62;
      const bg = this.add.graphics();
      bg.fillStyle(0xf8ead0, 1).fillRoundedRect(-220, y, 440, 54, 8);
      bg.lineStyle(2, 0xc8a070, 1).strokeRoundedRect(-220, y, 440, 54, 8);
      c.add(bg);
      c.add(uiText(this, -200, y + 8, `${i + 1}. ${s.title}`, { size: 17, bold: true }));
      c.add(uiText(this, -200, y + 31, s.vibe, { size: 12, color: '#7a6050' }));
      const z = this.add.zone(0, y + 27, 440, 54).setInteractive({ useHandCursor: true });
      z.on('pointerup', () => this.pick(i));
      c.add(z);
    });
    this.menu = c;
  }

  private pick(i: number): void {
    if (this.song || this.ended) return;
    this.song = SONGS[i];
    this.menu?.destroy();
    this.menu = undefined;
    this.build(this.song);
    sfx('menu');
    // contagem 3, 2, 1
    let n = 3;
    this.judge.setText('3');
    this.time.addEvent({
      delay: 600,
      repeat: 2,
      callback: () => {
        n--;
        this.judge.setText(n > 0 ? String(n) : 'Canta!');
        sfx('blip');
      },
    });
    this.startAt = this.time.now + 1800 + TRAVEL * 1000;
    this.playing = true;
  }

  /** Gera as notas da música: uma por palavra, espalhadas em 2 compassos por linha. */
  private build(song: Song): void {
    const beat = 60 / song.bpm;
    const lineLen = beat * 8;
    let seed = song.seed * 7919;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    let pitch = 4;
    song.lines.forEach((line, li) => {
      const start = li * lineLen;
      this.timed.push({ line, start, end: start + lineLen });
      const words = line.text.split(/\s+/).slice(0, 8);
      const slots = Math.max(words.length, 4);
      words.forEach((_w, wi) => {
        // em colcheias, com um pouco de swing
        const at = start + (wi * 7) / slots * beat + (rnd() < 0.3 ? beat / 2 : 0);
        pitch = Phaser.Math.Clamp(pitch + Math.floor(rnd() * 5) - 2, 0, SCALE.length - 1);
        const lane = pitch % 4;
        const mine = line.who !== 'evelyn';
        if (mine) this.mineTotal++;
        this.notes.push({ t: at, lane, freq: SCALE[pitch], mine, state: 'wait' });
      });
    });
    this.songLen = song.lines.length * lineLen + 1.2;
  }

  private get elapsed(): number {
    return (this.time.now - this.startAt) / 1000;
  }

  private press(lane: number): void {
    if (!this.playing || this.ended) return;
    this.flash(lane, 0.35);
    const now = this.elapsed;
    let best: Note | null = null;
    for (const n of this.notes) {
      if (n.state !== 'wait' || !n.mine || n.lane !== lane) continue;
      const d = Math.abs(n.t - now);
      if (d <= GOOD && (!best || d < Math.abs(best.t - now))) best = n;
    }
    if (!best) {
      this.combo = 0;
      return;
    }
    const d = Math.abs(best.t - now);
    best.state = 'hit';
    best.img?.destroy();
    this.hits++;
    this.combo++;
    if (d <= PERFECT) this.perfects++;
    playNote(best.freq, 0.28, 'triangle', 0.14);
    this.flash(lane, 0.8);
    this.showJudge(d <= PERFECT ? 'Perfeito!' : 'Boa!', d <= PERFECT ? '#ffd23a' : '#8ae08a');
  }

  private flash(lane: number, a: number): void {
    const r = this.laneFlash[lane];
    r.setAlpha(a);
    this.tweens.add({ targets: r, alpha: 0, duration: 180 });
  }

  private showJudge(text: string, color: string): void {
    this.judge.setText(this.combo >= 5 ? `${text} x${this.combo}` : text).setColor(color).setScale(1.2);
    this.tweens.add({ targets: this.judge, scale: 1, duration: 120 });
  }

  update(): void {
    if (!this.playing || !this.song) return;
    const now = this.elapsed;

    // batida de fundo (bumbo leve em cada tempo)
    const beat = 60 / this.song.bpm;
    if (now >= 0) {
      const b = Math.floor(now / beat);
      if (b !== this.lastBeat && now < this.songLen - 1) {
        this.lastBeat = b;
        playNote(b % 4 === 0 ? 65.4 : 98, 0.12, 'sine', 0.18);
      }
    }

    for (const n of this.notes) {
      if (n.state !== 'wait') continue;
      const dt = n.t - now;
      if (dt > TRAVEL) continue;
      if (!n.img) n.img = this.makeNote(n);
      n.img.y = HIT_Y - (dt / TRAVEL) * (HIT_Y - TOP_Y);
      if (!n.mine && dt <= 0) {
        // parte da Evelyn: ela canta sozinha
        n.state = 'auto';
        n.img.destroy();
        playNote(n.freq * 1.0, 0.28, 'sine', 0.11);
        this.flash(n.lane, 0.3);
      } else if (n.mine && dt < -GOOD) {
        n.state = 'miss';
        this.combo = 0;
        n.img.destroy();
        playNote(n.freq * 0.94, 0.15, 'sawtooth', 0.05);
        this.showJudge('Desafinou...', '#ff9a8a');
      }
    }

    // letra com "pintura" de karaokê
    const cur = this.timed.find((l) => now >= l.start - 0.4 && now < l.end) ?? null;
    if (cur) {
      const who = cur.line.who === 'evelyn' ? 'Evelyn canta' : cur.line.who === 'vivi' ? 'Sua vez!' : 'Juntas!';
      this.whoText.setText(who).setColor(cur.line.who === 'evelyn' ? '#c8b8d8' : '#ffb0d8');
      this.lyric.setText(cur.line.text);
      const p = Phaser.Math.Clamp((now - cur.start) / (cur.end - cur.start - 0.6), 0, 1);
      const words = cur.line.text.split(' ');
      const k = Math.round(words.length * p);
      this.lyricDone.setText(words.slice(0, k).join(' '));
      // alinha a parte pintada à esquerda do texto inteiro
      this.lyricDone.setX(this.lyric.x - this.lyric.width / 2 + this.lyricDone.width / 2);
    } else if (now < 0) {
      this.lyric.setText(this.song.title);
      this.lyricDone.setText('');
      this.whoText.setText('');
    }
    const acc = this.mineTotal ? Math.round((this.hits / this.mineTotal) * 100) : 0;
    this.scoreText.setText(`${this.song.title} · acertos ${this.hits}/${this.mineTotal} (${acc}%)`);

    if (now > this.songLen) this.endSong();
  }

  private makeNote(n: Note): Phaser.GameObjects.Container {
    const c = this.add.container(LANE_X[n.lane], TOP_Y).setDepth(5);
    const g = this.add.graphics();
    const col = n.mine ? LANE_COLORS[n.lane] : 0x6a5a80;
    g.fillStyle(0x000000, 0.35).fillRoundedRect(-32, -9, 66, 22, 8);
    g.fillStyle(col, 1).fillRoundedRect(-33, -11, 66, 22, 8);
    g.fillStyle(0xffffff, 0.35).fillRoundedRect(-29, -9, 58, 6, 3);
    c.add(g);
    c.add(uiText(this, 0, 0, n.mine ? ARROWS[n.lane] : '♪', { size: 16, bold: true, color: '#fff2cf' }).setOrigin(0.5));
    return c;
  }

  private get accuracy(): number {
    return this.mineTotal ? this.hits / this.mineTotal : 0;
  }

  private get rating(): KaraokeResult['rating'] {
    const a = this.accuracy;
    return a >= 0.85 ? 'estrela' : a >= 0.6 ? 'bom' : 'desafinou';
  }

  private endSong(): void {
    if (this.ended) return;
    this.ended = true;
    this.playing = false;
    const r = this.rating;
    sfx(r === 'desafinou' ? 'paper' : 'fanfare');
    const c = this.add.container(GAME_WIDTH / 2, 250).setDepth(40);
    const g = this.add.graphics();
    drawPanel(g, -220, -80, 440, 160);
    c.add(g);
    const title = r === 'estrela' ? 'Estrela do Javas!' : r === 'bom' ? 'Mandou bem!' : 'Desafinou, mas foi com amor';
    c.add(uiText(this, 0, -60, title, { size: 22, bold: true, color: r === 'desafinou' ? '#a0302a' : '#2a7a3a' }).setOrigin(0.5, 0));
    c.add(
      uiText(this, 0, -22, `${this.hits}/${this.mineTotal} notas · ${this.perfects} perfeitas · ${Math.round(this.accuracy * 100)}%`, { size: 15 }).setOrigin(0.5, 0),
    );
    c.add(uiText(this, 0, 24, 'E / clique pra voltar pro Javas', { size: 13, color: '#6a5040' }).setOrigin(0.5, 0));
    this.time.delayedCall(400, () => this.input.once('pointerup', () => this.finish()));
  }

  private finish(): void {
    if (!this.scene.isActive()) return;
    SoundEngine.setDuck(1);
    const res: KaraokeResult = this.ended
      ? { song: this.song?.title ?? null, accuracy: this.accuracy, rating: this.rating }
      : { song: null, accuracy: 0, rating: null };
    this.input.keyboard?.removeAllListeners();
    this.input.removeAllListeners();
    this.scene.stop();
    EventBus.emit(GameEvents.KaraokeClosed, res);
  }
}
