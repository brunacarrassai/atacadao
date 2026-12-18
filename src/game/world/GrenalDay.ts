import Phaser from 'phaser';
import { CHARACTERS, type CharacterId } from '../data/characters';
import type { DialogueLine } from '../data/dialogues';
import { CHANTS, GRENAL_PORTRAITS, GRENAL_SKIN, grenalPostLine, grenalPreLine, grenalWinner, isGrenalDay, scoreLabel, TEAM_NAME, TEAMS, type Team } from '../data/grenal';
import { toast } from '../events';
import type { GameContext } from '../GameContext';
import { protagonist } from '../protagonist';
import { sfx } from '../audio/AudioEngine';
import { talkerTop } from './SocialTalk';

interface Body {
  readonly characterId: CharacterId;
  x: number;
  y: number;
  displayHeight: number;
  visible?: boolean;
  skinKey?: string;
  setSkin?: (key: string) => void;
}

const SHIFT_END = 17 * 60;

/**
 * Dia de Gre-Nal na loja: bandeirinha do time ao lado de cada um, falas de
 * provocação, gritos de torcida, placar às 17:00 e humor do dia seguinte.
 */
export class GrenalDay {
  private flags = new Map<Body, Phaser.GameObjects.Image>();
  /** Quem trocou de roupa hoje (e qual era a folha normal). */
  private dressed = new Map<Body, string>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly ctx: GameContext,
    private readonly people: () => Body[],
    /** Folha especial para alguém (ex.: a Vivi com acessório); null = padrão. */
    private readonly skinFor?: (p: Body, grenal: boolean) => string | null,
  ) {
    makeFlagTextures(scene);
  }

  /** Dia do jogo (hoje) ou o jogo de ontem, se o humor ainda vale. */
  private get gameDay(): number | null {
    const day = this.ctx.time.day;
    if (isGrenalDay(day)) return day;
    if (isGrenalDay(day - 1)) return day - 1;
    return null;
  }

  get isToday(): boolean {
    return isGrenalDay(this.ctx.time.day);
  }

  /** O resultado já saiu? (17:00 do dia do jogo, ou qualquer hora do dia seguinte) */
  get resultOut(): boolean {
    const gd = this.gameDay;
    if (gd === null) return false;
    return gd < this.ctx.time.day || this.ctx.time.minutes >= SHIFT_END;
  }

  playerTeam(): Team | undefined {
    return TEAMS[protagonist()];
  }

  /** Fala especial do Gre-Nal (uma por pessoa: antes do jogo e depois do resultado). */
  talkOverride(id: CharacterId): DialogueLine[] | null {
    const gd = this.gameDay;
    if (gd === null || !TEAMS[id]) return null;
    const f = this.ctx.world.flags;
    const day = this.ctx.time.day;
    if (!this.resultOut) {
      const key = `grenalPre_${id}`;
      if (f[key] === gd) return null;
      f[key] = gd;
      return grenalPreLine(id, this.playerTeam(), day);
    }
    const key = `grenalPost_${id}`;
    if (f[key] === gd) return null;
    f[key] = gd;
    return grenalPostLine(id, gd, day);
  }

  /** Grito de torcida no balão (só no dia do jogo, antes do resultado; depois, só quem ganhou). */
  chant(id: CharacterId): string | null {
    const team = TEAMS[id];
    if (!team || this.gameDay === null) return null;
    if (!this.isToday) return null;
    if (this.resultOut) {
      const w = grenalWinner(this.ctx.time.day);
      if (w !== team) return null;
      return `${TEAM_NAME[team].toUpperCase()}! ${scoreLabel(this.ctx.time.day)}`;
    }
    if (Math.random() < 0.4) return null;
    const list = CHANTS[team];
    return list[Math.floor(Math.random() * list.length)];
  }

  /** 17:00 no dia do jogo: placar no rádio. */
  announce(): void {
    if (!this.isToday) return;
    const day = this.ctx.time.day;
    const w = grenalWinner(day);
    const mine = this.playerTeam();
    sfx(w === mine ? 'fanfare' : 'paper');
    toast(`📻 Fim de jogo: ${scoreLabel(day)}`);
    this.ctx.world.flags.grenalLast = day;
  }

  /** Bandeirinhas acompanham as pessoas (só no dia do jogo). */
  update(): void {
    const on = this.isToday;
    if (!on) {
      if (this.flags.size) {
        this.flags.forEach((img) => img.destroy());
        this.flags.clear();
      }
      // fim do Gre-Nal: volta a roupa normal
      this.dressed.forEach((normal, p) => p.setSkin?.(this.skinFor?.(p, false) ?? normal));
      this.dressed.clear();
      setPortraits(false);
      return;
    }
    setPortraits(true);
    for (const p of this.people()) {
      // Vivi e Dorval vêm de camisa do Grêmio no dia do jogo
      const skin = GRENAL_SKIN[p.characterId];
      if (skin && p.setSkin && !this.dressed.has(p) && p.skinKey !== skin) {
        this.dressed.set(p, p.skinKey ?? p.characterId);
        p.setSkin(this.skinFor?.(p, true) ?? skin);
      }
      const team = TEAMS[p.characterId];
      // quem já está de camisa não precisa de bandeirinha
      if (!team || (skin && p.setSkin)) continue;
      let img = this.flags.get(p);
      if (!img) {
        img = this.scene.add.image(0, 0, `flag_${team}`).setOrigin(0, 1);
        this.flags.set(p, img);
      }
      img.setVisible(p.visible !== false);
      img.setPosition(Math.round(p.x + 5), Math.round(talkerTop(p) + 14));
      img.setDepth(p.y + 1);
    }
  }

  destroy(): void {
    this.dressed.clear();
    this.flags.forEach((img) => img.destroy());
    this.flags.clear();
  }
}

/** Troca os retratos dos diálogos (Dorval de camisa do Grêmio) no dia do jogo. */
function setPortraits(on: boolean): void {
  for (const [id, key] of Object.entries(GRENAL_PORTRAITS) as [CharacterId, string][]) {
    CHARACTERS[id].portraits.key = on ? key : `${id}_portraits`;
  }
}

/** Bandeirinhas 8x11 (mastro + pano). Só as cores dos times, sem escudo. */
function makeFlagTextures(scene: Phaser.Scene): void {
  const make = (key: string, stripes: number[]) => {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x6b4a2a, 1).fillRect(0, 0, 1, 11); // mastro
    stripes.forEach((c, i) => g.fillStyle(c, 1).fillRect(1, i * 2, 7, 2));
    g.fillStyle(0x1a1410, 1).fillRect(1, stripes.length * 2, 7, 1);
    g.generateTexture(key, 8, 11);
    g.destroy();
  };
  make('flag_gremio', [0x1d6fbf, 0x101010, 0xf4f4f4]);
  make('flag_inter', [0xd32a2a, 0xf4f4f4, 0xd32a2a]);
}
