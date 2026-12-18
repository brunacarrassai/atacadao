/**
 * Som do jogo, todo sintetizado com Web Audio (sem arquivos):
 * efeitos curtos (bipe do caixa, "dim-dom" da senha, rodo no chão...)
 * e uma musiquinha de fundo em loop, no estilo chiptune.
 *
 * O navegador só libera áudio depois de um clique ou tecla; o motor se
 * destrava sozinho no primeiro gesto do jogador.
 */

export type SfxName =
  | 'beep'
  | 'beep3'
  | 'senha'
  | 'ticket'
  | 'squeegee'
  | 'paper'
  | 'coin'
  | 'fanfare'
  | 'heart'
  | 'heartUp'
  | 'blip'
  | 'menu'
  | 'pickup'
  | 'door'
  | 'bark'
  | 'slurp'
  | 'munch'
  | 'step'
  | 'error'
  | 'zap';

const STORAGE_KEY = 'atacadao-audio';
const VOLUME_KEY = 'atacadao-volume';
const MASTER_VOL = 0.8;
const MUSIC_VOL = 0.16;
const SFX_VOL = 0.55;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

// ----------------------------------------------------------------- música
// Dó maior, "boom-chick" de mercadinho: Cmaj7 · Am7 · Dm7 · G7
const BPM = 104;
const STEP = 60 / BPM / 2; // colcheia
const CHORDS: number[][] = [
  [48, 64, 67, 71], // C  (baixo C3; acorde E4 G4 B4)
  [45, 60, 64, 67], // Am
  [50, 65, 69, 72], // Dm
  [43, 65, 67, 71], // G7
];
const MELODY: number[][] = [
  [76, -1, 79, -1, 81, 79, 76, -1],
  [84, -1, 81, -1, 79, -1, 76, -1],
  [74, 76, 77, -1, 81, -1, 77, -1],
  [79, -1, 77, 76, 74, -1, 71, -1],
  [76, 79, 84, -1, 83, 81, 79, -1],
  [81, -1, 76, -1, 72, -1, 76, 79],
  [77, -1, 76, -1, 74, -1, 72, 74],
  [71, -1, 74, -1, 79, -1, -1, -1],
];
const BARS = MELODY.length;

/** 0,1 s de silêncio (usado só no truque do iPhone no silencioso). */
const SILENT_WAV =
  'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';

class Engine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  private noiseBuf!: AudioBuffer;
  private muted: boolean;
  private musicOn = false;
  private nextStepTime = 0;
  private step = 0;
  private duck = 1;
  /** Volumes escolhidos nas configurações (0..1). */
  private musicVol = 1;
  private sfxVol = 1;

  constructor() {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      /* sem storage */
    }
    this.muted = saved === 'off';
    try {
      const v = JSON.parse(localStorage.getItem(VOLUME_KEY) ?? 'null') as { music?: number; sfx?: number } | null;
      if (v) {
        this.musicVol = clamp01(v.music ?? 1);
        this.sfxVol = clamp01(v.sfx ?? 1);
      }
    } catch {
      /* ignore */
    }
    if (typeof window !== 'undefined') {
      // O navegador só libera o som depois de um gesto. No iPhone o gesto que
      // vale é o fim do toque (touchend/click), não o começo; por isso escuta
      // todos. Também volta a ligar o som depois de trocar de app.
      const unlock = () => {
        const ctx = this.ensure();
        if (!ctx) return;
        this.iosPlaybackMode();
        if (ctx.state !== 'running') {
          void ctx.resume().catch(() => undefined);
          // iPhone: tocar um som vazio dentro do gesto "acorda" o áudio
          try {
            const b = ctx.createBufferSource();
            b.buffer = ctx.createBuffer(1, 1, 22050);
            b.connect(ctx.destination);
            b.start(0);
          } catch {
            /* ignore */
          }
        }
        this.startMusic();
      };
      for (const ev of ['keydown', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'click']) {
        window.addEventListener(ev, unlock, { capture: true, passive: true });
      }
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && this.ctx && this.ctx.state !== 'running') void this.ctx.resume().catch(() => undefined);
      });
    }
  }

  get isMuted(): boolean {
    return this.muted;
  }

  /** Liga/desliga todo o som. Retorna o novo estado (true = mudo). */
  toggleMute(): boolean {
    this.muted = !this.muted;
    try {
      localStorage.setItem(STORAGE_KEY, this.muted ? 'off' : 'on');
    } catch {
      /* ignore */
    }
    if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : MASTER_VOL, this.ctx.currentTime, 0.05);
    return this.muted;
  }

  get musicVolume(): number {
    return this.musicVol;
  }

  get sfxVolume(): number {
    return this.sfxVol;
  }

  setMusicVolume(v: number): void {
    this.musicVol = clamp01(Math.round(v * 10) / 10);
    this.applyVolumes();
  }

  setSfxVolume(v: number): void {
    this.sfxVol = clamp01(Math.round(v * 10) / 10);
    this.applyVolumes();
  }

  /** Liga/desliga sem alternar (usado no menu de configurações). */
  setMuted(m: boolean): void {
    if (m !== this.muted) this.toggleMute();
  }

  private applyVolumes(): void {
    try {
      localStorage.setItem(VOLUME_KEY, JSON.stringify({ music: this.musicVol, sfx: this.sfxVol }));
    } catch {
      /* ignore */
    }
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.musicBus.gain.setTargetAtTime(MUSIC_VOL * this.musicVol * this.duck, t, 0.05);
    this.sfxBus.gain.setTargetAtTime(SFX_VOL * this.sfxVol, t, 0.05);
  }

  /** Abaixa a música (pausa, fim do dia). 1 = normal. */
  setDuck(level: number): void {
    this.duck = level;
    if (this.ctx) this.musicBus.gain.setTargetAtTime(MUSIC_VOL * this.musicVol * level, this.ctx.currentTime, 0.15);
  }

  private playbackSet = false;

  /**
   * No iPhone com a chave de silencioso ligada, o som de sites (Web Audio)
   * fica mudo. Pedir o modo "reprodução" (como um vídeo ou música) faz o jogo
   * tocar mesmo assim. Safari 17+ tem navigator.audioSession; nos mais
   * antigos, um <audio> mudo em loop tem o mesmo efeito.
   */
  private iosPlaybackMode(): void {
    if (this.playbackSet) return;
    this.playbackSet = true;
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    try {
      if (nav.audioSession) nav.audioSession.type = 'playback';
    } catch {
      /* ignore */
    }
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (!ios || nav.audioSession) return;
    try {
      const a = document.createElement('audio');
      a.setAttribute('x-webkit-airplay', 'deny');
      a.preload = 'auto';
      a.loop = true;
      a.volume = 0.01;
      a.src = SILENT_WAV;
      void a.play().catch(() => undefined);
    } catch {
      /* ignore */
    }
  }

  private ensure(): AudioContext | null {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : MASTER_VOL;
    this.master.connect(ctx.destination);
    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = MUSIC_VOL * this.musicVol * this.duck;
    this.musicBus.connect(this.master);
    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = SFX_VOL * this.sfxVol;
    this.sfxBus.connect(this.master);
    // ruído branco reutilizável (rodo, chiado da impressora, chimbal)
    const len = ctx.sampleRate;
    this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return ctx;
  }

  // ------------------------------------------------------------- blocos

  private tone(
    freq: number,
    dur: number,
    opts: { type?: OscillatorType; vol?: number; at?: number; slide?: number; bus?: GainNode; attack?: number } = {},
  ): void {
    const ctx = this.ctx!;
    const t = opts.at ?? ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = opts.type ?? 'square';
    osc.frequency.setValueAtTime(freq, t);
    if (opts.slide) osc.frequency.exponentialRampToValueAtTime(opts.slide, t + dur);
    const vol = opts.vol ?? 0.2;
    const a = opts.attack ?? 0.005;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(opts.bus ?? this.sfxBus);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private noise(
    dur: number,
    opts: { vol?: number; at?: number; filter?: BiquadFilterType; freq?: number; sweep?: number; q?: number; bus?: GainNode } = {},
  ): void {
    const ctx = this.ctx!;
    const t = opts.at ?? ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = opts.filter ?? 'bandpass';
    f.frequency.setValueAtTime(opts.freq ?? 1500, t);
    if (opts.sweep) f.frequency.exponentialRampToValueAtTime(opts.sweep, t + dur);
    f.Q.value = opts.q ?? 1;
    const g = ctx.createGain();
    const vol = opts.vol ?? 0.2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(opts.bus ?? this.sfxBus);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.02);
  }

  /** Nota avulsa (karaokê): frequência em Hz. Volume baixo; respeita o mudo. */
  note(freq: number, dur: number, type: OscillatorType = 'triangle', vol = 0.12): void {
    const ctx = this.ensure();
    if (!ctx || ctx.state !== 'running' || this.muted) return;
    this.tone(freq, dur, { type, vol, attack: 0.01 });
  }

  // ------------------------------------------------------------- efeitos

  play(name: SfxName): void {
    const ctx = this.ensure();
    if (!ctx || ctx.state !== 'running' || this.muted) return;
    const t = ctx.currentTime;
    switch (name) {
      case 'beep': // leitor do caixa
        this.tone(1976, 0.1, { type: 'square', vol: 0.12 });
        break;
      case 'beep3':
        for (let i = 0; i < 3; i++) this.tone(1976, 0.08, { type: 'square', vol: 0.11, at: t + i * 0.16 });
        break;
      case 'senha': // "dim-dom" do painel de senha
        this.tone(988, 0.55, { type: 'triangle', vol: 0.32, at: t });
        this.tone(1976, 0.3, { type: 'sine', vol: 0.06, at: t });
        this.tone(784, 0.8, { type: 'triangle', vol: 0.32, at: t + 0.32 });
        this.tone(1568, 0.4, { type: 'sine', vol: 0.05, at: t + 0.32 });
        break;
      case 'ticket': // impressora de senha
        for (let i = 0; i < 5; i++) this.noise(0.04, { vol: 0.12, at: t + i * 0.055, filter: 'highpass', freq: 3000 });
        this.tone(1319, 0.08, { vol: 0.08, at: t + 0.32 });
        break;
      case 'squeegee': // rodo no chão molhado
        this.noise(0.38, { vol: 0.28, filter: 'bandpass', freq: 2400, sweep: 500, q: 2.5 });
        this.noise(0.3, { vol: 0.22, at: t + 0.42, filter: 'bandpass', freq: 2000, sweep: 450, q: 2.5 });
        this.noise(0.12, { vol: 0.08, at: t + 0.75, filter: 'highpass', freq: 5000 });
        break;
      case 'paper': // prancheta / conferindo
        this.noise(0.06, { vol: 0.14, filter: 'highpass', freq: 2500 });
        this.noise(0.08, { vol: 0.12, at: t + 0.12, filter: 'highpass', freq: 2000 });
        break;
      case 'coin':
        this.tone(988, 0.08, { vol: 0.13 });
        this.tone(1319, 0.32, { vol: 0.13, at: t + 0.08 });
        break;
      case 'fanfare':
        [72, 76, 79, 84].forEach((n, i) => this.tone(midi(n), i === 3 ? 0.5 : 0.14, { vol: 0.13, at: t + i * 0.11 }));
        this.tone(midi(88), 0.5, { type: 'triangle', vol: 0.1, at: t + 0.33 });
        break;
      case 'heart':
        this.tone(880, 0.12, { type: 'sine', vol: 0.18, slide: 1320 });
        this.tone(1320, 0.2, { type: 'sine', vol: 0.14, at: t + 0.12 });
        break;
      case 'heartUp':
        [76, 79, 83, 88].forEach((n, i) => this.tone(midi(n), 0.22, { type: 'sine', vol: 0.16, at: t + i * 0.09 }));
        break;
      case 'blip': // cada fala do diálogo
        this.tone(660 + Math.random() * 60, 0.035, { type: 'square', vol: 0.05 });
        break;
      case 'menu':
        this.tone(880, 0.05, { type: 'square', vol: 0.07 });
        break;
      case 'pickup':
        this.tone(440, 0.1, { type: 'triangle', vol: 0.2, slide: 880 });
        break;
      case 'door': // campainha da entrada
        this.tone(1319, 0.4, { type: 'sine', vol: 0.2 });
        this.tone(988, 0.7, { type: 'sine', vol: 0.2, at: t + 0.22 });
        break;
      case 'zap': // mensagem no grupo
        this.tone(1568, 0.07, { type: 'sine', vol: 0.16 });
        this.tone(2093, 0.12, { type: 'sine', vol: 0.14, at: t + 0.09 });
        break;
      case 'bark': // Calebe
        for (let i = 0; i < 2; i++) {
          this.tone(620, 0.09, { type: 'sawtooth', vol: 0.1, slide: 300, at: t + i * 0.16 });
          this.noise(0.07, { vol: 0.12, at: t + i * 0.16, filter: 'bandpass', freq: 900, q: 3 });
        }
        break;
      case 'slurp':
        this.noise(0.45, { vol: 0.2, filter: 'bandpass', freq: 350, sweep: 1400, q: 4 });
        this.tone(200, 0.12, { type: 'sine', vol: 0.12, at: t + 0.5, slide: 120 });
        break;
      case 'munch':
        for (let i = 0; i < 3; i++) this.noise(0.07, { vol: 0.2, at: t + i * 0.14, filter: 'lowpass', freq: 1200 });
        break;
      case 'step':
        this.noise(0.03, { vol: 0.035, filter: 'lowpass', freq: 700 });
        break;
      case 'error':
        this.tone(196, 0.16, { type: 'square', vol: 0.1 });
        break;
    }
  }

  // ------------------------------------------------------------- música

  private startMusic(): void {
    if (this.musicOn || !this.ctx) return;
    this.musicOn = true;
    this.nextStepTime = this.ctx.currentTime + 0.1;
    window.setInterval(() => this.schedule(), 90);
  }

  private schedule(): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    // se a aba ficou parada, não tenta "recuperar" o atraso
    if (this.nextStepTime < ctx.currentTime - 0.2) this.nextStepTime = ctx.currentTime + 0.05;
    while (this.nextStepTime < ctx.currentTime + 0.3) {
      this.playStep(this.step, this.nextStepTime);
      this.nextStepTime += STEP;
      this.step = (this.step + 1) % (BARS * 8 * 2);
    }
  }

  private playStep(step: number, t: number): void {
    const bus = this.musicBus;
    const bar = Math.floor(step / 8) % BARS;
    const beat = step % 8;
    const chord = CHORDS[bar % 4];
    const lap = Math.floor(step / (BARS * 8)); // 0 ou 1: na segunda volta a melodia descansa um pouco
    // baixo: tônica no 1, quinta no 5
    if (beat === 0) this.tone(midi(chord[0]), STEP * 3.4, { type: 'triangle', vol: 0.55, at: t, bus });
    if (beat === 4) this.tone(midi(chord[0] + 7), STEP * 3.4, { type: 'triangle', vol: 0.45, at: t, bus });
    if (beat === 6 && bar % 2 === 1) this.tone(midi(chord[0] + 12), STEP * 1.6, { type: 'triangle', vol: 0.35, at: t, bus });
    // acorde "chick" nos contratempos
    if (beat === 2 || beat === 6) {
      for (const n of chord.slice(1)) this.tone(midi(n), STEP * 0.9, { type: 'square', vol: 0.045, at: t, bus, attack: 0.01 });
    }
    // chimbal
    this.noise(0.03, { vol: beat % 2 === 0 ? 0.09 : 0.05, at: t, filter: 'highpass', freq: 7000, bus });
    if (beat === 4) this.noise(0.09, { vol: 0.12, at: t, filter: 'bandpass', freq: 1800, q: 0.8, bus });
    // melodia
    const note = MELODY[bar][beat];
    const rest = lap === 1 && bar % 4 === 3 && beat > 3;
    if (note > 0 && !rest) {
      let len = 1;
      while (beat + len < 8 && MELODY[bar][beat + len] === -1 && len < 2) len++;
      this.tone(midi(note), STEP * len * 0.92, { type: 'square', vol: 0.11, at: t, bus, attack: 0.01 });
      this.tone(midi(note + 12), STEP * len * 0.6, { type: 'sine', vol: 0.03, at: t, bus });
    }
  }
}

export const SoundEngine = new Engine();

/** Toca um efeito sonoro (ignorado se o som estiver desligado ou ainda travado). */
export function sfx(name: SfxName): void {
  try {
    SoundEngine.play(name);
  } catch {
    /* áudio indisponível */
  }
}

/** Toca uma nota (karaokê). */
export function playNote(freq: number, dur: number, type: OscillatorType = 'triangle', vol = 0.12): void {
  try {
    SoundEngine.note(freq, dur, type, vol);
  } catch {
    /* áudio indisponível */
  }
}
