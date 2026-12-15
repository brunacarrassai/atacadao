import Phaser from 'phaser';
import { hexToNumber, PAL } from '../art/palette';
import { FONT } from '../constants';
import type { CharacterId } from '../data/characters';
import {
  CATCHPHRASE_BUBBLE_MAX_MS,
  CATCHPHRASE_BUBBLE_MIN_MS,
  CATCHPHRASE_RANGE,
  randomCatchphrase,
} from '../data/catchphrases';
import { talkerTop } from './SocialTalk';

interface Speaker {
  readonly characterId: CharacterId;
  x: number;
  y: number;
  displayHeight: number;
}

interface Slot {
  npc: Speaker;
  cooldown: number;
  bubble: Phaser.GameObjects.Container | null;
}

const BUBBLE_MS = 2800;

/** Balões de fala com bordões quando a Vivi passa perto de alguém. */
export class AmbientChatter {
  private slots: Slot[];
  /** Fala especial do dia (ex.: grito de torcida no Gre-Nal); null = bordão normal. */
  chant: ((id: CharacterId) => string | null) | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    npcs: Speaker[],
  ) {
    this.slots = npcs.map((npc) => ({ npc, cooldown: Phaser.Math.Between(3000, 9000), bubble: null }));
  }

  update(delta: number, player: { x: number; y: number }, blocked: boolean): void {
    for (const slot of this.slots) {
      if (slot.bubble) {
        slot.bubble.setPosition(Math.round(slot.npc.x), Math.round(talkerTop(slot.npc) - 4));
        if (blocked) this.hide(slot);
        continue;
      }
      slot.cooldown -= delta;
      if (slot.cooldown > 0 || blocked) continue;
      const near = Phaser.Math.Distance.Between(player.x, player.y, slot.npc.x, slot.npc.y) < CATCHPHRASE_RANGE;
      if (!near) {
        slot.cooldown = 1500;
        continue;
      }
      const special = this.chant?.(slot.npc.characterId) ?? null;
      const phrase = special ?? randomCatchphrase(slot.npc.characterId)?.text ?? null;
      if (!phrase) {
        slot.cooldown = 4000;
        continue;
      }
      this.show(slot, phrase);
      slot.cooldown = Phaser.Math.Between(CATCHPHRASE_BUBBLE_MIN_MS, CATCHPHRASE_BUBBLE_MAX_MS);
    }
  }

  private show(slot: Slot, text: string): void {
    const s = this.scene;
    // texto em 2x reduzido pela metade: fica nítido com o zoom 2 da câmera
    const label = s.add
      // bordões compridos quebram em mais de uma linha
      .text(0, 0, text, { fontFamily: FONT, fontSize: '16px', fontStyle: 'bold', color: PAL.ui.ink, align: 'center', wordWrap: { width: 260 } })
      .setOrigin(0.5, 1)
      .setScale(0.5);
    const w = Math.ceil(label.displayWidth) + 10;
    const h = Math.ceil(label.displayHeight) + 6;
    const g = s.add.graphics();
    g.fillStyle(hexToNumber(PAL.ui.frameDark), 1);
    g.fillRect(-w / 2 - 1, -h - 4, w + 2, h + 2);
    g.fillRect(-2, -3, 4, 2);
    g.fillRect(-1, -1, 2, 1);
    g.fillStyle(hexToNumber(PAL.ui.paper), 1);
    g.fillRect(-w / 2, -h - 3, w, h);
    g.fillRect(-1, -3, 2, 2);
    label.setPosition(0, -6);
    const c = s.add
      .container(Math.round(slot.npc.x), Math.round(talkerTop(slot.npc) - 4), [g, label])
      .setDepth(97000)
      .setScale(0.6)
      .setAlpha(0);
    s.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 180, ease: 'Back.easeOut' });
    slot.bubble = c;
    s.time.delayedCall(BUBBLE_MS, () => this.hide(slot));
  }

  private hide(slot: Slot): void {
    const b = slot.bubble;
    if (!b) return;
    slot.bubble = null;
    this.scene.tweens.add({ targets: b, alpha: 0, y: b.y - 4, duration: 220, onComplete: () => b.destroy() });
  }
}
