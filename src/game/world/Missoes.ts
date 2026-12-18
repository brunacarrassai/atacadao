import Phaser from 'phaser';
import { CHARACTERS, type CharacterId } from '../data/characters';
import { ITEMS } from '../data/items';
import { MISSION_UI, MISSIONS, type Mission } from '../data/missoes';
import { EventBus, GameEvents, toast } from '../events';
import type { GameContext } from '../GameContext';
import { FriendshipSystem } from '../systems/FriendshipSystem';
import { formatMoney } from '../systems/StatsSystem';
import { zapEvent } from './Zap';
import { sfx } from '../audio/AudioEngine';
import { makeTexture } from '../art/Painter';
import { talkerTop } from './SocialTalk';

interface Body {
  readonly characterId: CharacterId;
  x: number;
  y: number;
  displayHeight: number;
  visible?: boolean;
}

export type MissionSignal = 'sinuca' | 'karaoke' | 'bolao';

/** Missões dos colegas (uma por vez). */
export class Missoes {
  private markers = new Map<CharacterId, Phaser.GameObjects.Image>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly ctx: GameContext,
    private readonly people: () => Body[],
  ) {
    makeTexture(scene, 'mission_offer', 9, 13, (p) => {
      p.rect(2, 0, 5, 9, '#3a2410');
      p.rect(3, 1, 3, 7, '#ffd23a');
      p.rect(2, 10, 5, 3, '#3a2410');
      p.rect(3, 11, 3, 1, '#ffd23a');
    });
    makeTexture(scene, 'mission_turnin', 11, 13, (p) => {
      p.rect(1, 0, 9, 3, '#3a2410');
      p.rect(0, 2, 3, 3, '#3a2410');
      p.rect(8, 2, 3, 5, '#3a2410');
      p.rect(4, 6, 5, 3, '#3a2410');
      p.rect(4, 10, 3, 3, '#3a2410');
      p.rect(2, 1, 7, 1, '#7ad0ff');
      p.rect(1, 3, 1, 1, '#7ad0ff');
      p.rect(9, 3, 1, 3, '#7ad0ff');
      p.rect(5, 7, 3, 1, '#7ad0ff');
      p.rect(5, 11, 1, 1, '#7ad0ff');
    });
    const onSignal = (k: MissionSignal) => this.signal(k);
    EventBus.on(GameEvents.MissionSignal, onSignal);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => EventBus.off(GameEvents.MissionSignal, onSignal));
  }

  private get f() {
    return this.ctx.world.flags;
  }

  private get active(): Mission | null {
    const i = Number(this.f.missao ?? 0);
    return i > 0 ? MISSIONS[i - 1] ?? null : null;
  }

  private get stage(): number {
    return Number(this.f.missaoEtapa ?? 0);
  }

  private isDone(m: Mission): boolean {
    return !!this.f[`missaoFeita_${m.id}`];
  }

  /** Próxima missão que esse colega pode oferecer agora. */
  private offerFor(id: CharacterId): Mission | null {
    if (this.active) return null;
    if (this.f[`missaoRecusa_${id}`] === this.ctx.time.day) return null;
    return MISSIONS.find((m) => m.giver === id && !this.isDone(m) && this.ctx.time.day >= m.minDay) ?? null;
  }

  /** Lista curta pro painel/ajuda. */
  get summary(): string | null {
    const m = this.active;
    if (!m) return null;
    const back = this.stage === 1 ? ` (volte pra ${CHARACTERS[m.giver].name})` : '';
    return `${m.title}: ${m.goal}${back}`;
  }

  /** Avisos de sinuca, karaokê e bolão. */
  private signal(k: MissionSignal): void {
    const m = this.active;
    if (!m || m.objective.kind !== k || this.stage === 1) return;
    this.f.missaoEtapa = 1;
    EventBus.emit(GameEvents.MissionUpdated);
    toast(`Missão: pronto! Volte pra ${CHARACTERS[m.giver].name}.`, 'icon_heart');
  }

  /** Conversa: oferecer, avançar ou concluir. true = a missão cuidou da conversa. */
  async talk(id: CharacterId): Promise<boolean> {
    const { ctx } = this;
    const m = this.active;
    if (!m) {
      const offer = this.offerFor(id);
      if (!offer) return false;
      await ctx.dialogue.play(offer.offer);
      const pick = await ctx.dialogue.choose({ speaker: 'vivi', prompt: `Missão: ${offer.title}. ${offer.goal}.`, options: MISSION_UI.accept, cancel: 1 });
      if (pick !== 0) {
        this.f[`missaoRecusa_${id}`] = ctx.time.day;
        await ctx.dialogue.play([{ speaker: 'vivi', text: 'Agora não dá. Depois eu vejo isso, tá?', expression: 'neutral' }]);
        return true;
      }
      this.f.missao = MISSIONS.indexOf(offer) + 1;
      this.f.missaoEtapa = 0;
      sfx('menu');
      toast(`Nova missão: ${offer.goal}`, 'icon_heart');
      EventBus.emit(GameEvents.MissionUpdated);
      return true;
    }
    const o = m.objective;
    // parte do meio: falar com alguém / entregar algo
    if ((o.kind === 'talk' || o.kind === 'deliver') && id === o.target && this.stage === 0) {
      if (o.kind === 'deliver') {
        if (!ctx.inventory.has(o.item)) return false;
        ctx.inventory.remove(o.item);
        await ctx.dialogue.play([{ speaker: 'vivi', text: `Isso aqui é pra você. (${ITEMS[o.item].name})`, expression: 'happy' }]);
      }
      await ctx.dialogue.play(o.reply);
      this.f.missaoEtapa = 1;
      EventBus.emit(GameEvents.MissionUpdated);
      toast(`Missão: volte pra ${CHARACTERS[m.giver].name}.`);
      return true;
    }
    if (id !== m.giver) return false;
    const ready = o.kind === 'bring' ? ctx.inventory.has(o.item) : this.stage === 1;
    if (!ready) {
      await ctx.dialogue.play(m.waiting);
      const pick = await ctx.dialogue.choose({ speaker: 'vivi', prompt: m.goal, options: MISSION_UI.giveUp, cancel: 0 });
      if (pick === 1) {
        this.f.missao = 0;
        this.f.missaoEtapa = 0;
        toast('Missão abandonada.');
        EventBus.emit(GameEvents.MissionUpdated);
      }
      return true;
    }
    if (o.kind === 'bring') {
      ctx.inventory.remove(o.item);
      await ctx.dialogue.play([{ speaker: 'vivi', text: `Missão cumprida! (${ITEMS[o.item].name})`, expression: 'happy' }]);
    }
    await ctx.dialogue.play(m.done);
    this.f[`missaoFeita_${m.id}`] = true;
    this.f.missao = 0;
    this.f.missaoEtapa = 0;
    this.f.missoesFeitas = Number(this.f.missoesFeitas ?? 0) + 1;
    zapEvent(ctx, 'missao_feita');
    if (m.money > 0) ctx.stats.addMoney(m.money);
    if (FriendshipSystem.isFriend(m.giver)) ctx.friendship.add(m.giver, m.points);
    sfx('fanfare');
    EventBus.emit(GameEvents.MissionUpdated);
    toast(`Missão concluída: ${m.title}${m.money > 0 ? ` (+${formatMoney(m.money)})` : ''}`, 'icon_heart');
    return true;
  }

  /** "!" em quem tem missão pra dar; "?" em quem a Vivi precisa procurar. */
  update(hidden: boolean): void {
    const want = new Map<CharacterId, string>();
    if (!hidden) {
      const m = this.active;
      if (m) {
        const o = m.objective;
        if ((o.kind === 'talk' || o.kind === 'deliver') && this.stage === 0) want.set(o.target, 'mission_turnin');
        else if (o.kind === 'bring' ? this.ctx.inventory.has(o.item) : this.stage === 1) want.set(m.giver, 'mission_turnin');
      } else {
        for (const p of this.people()) if (this.offerFor(p.characterId)) want.set(p.characterId, 'mission_offer');
      }
    }
    for (const [id, img] of this.markers) {
      if (want.get(id) !== img.texture.key) {
        img.destroy();
        this.markers.delete(id);
      }
    }
    for (const p of this.people()) {
      const key = want.get(p.characterId);
      if (!key) continue;
      let img = this.markers.get(p.characterId);
      if (!img) {
        img = this.scene.add.image(0, 0, key).setOrigin(0.5, 1);
        this.scene.tweens.add({ targets: img, scale: 1.15, duration: 450, yoyo: true, repeat: -1 });
        this.markers.set(p.characterId, img);
      }
      img.setVisible(p.visible !== false);
      img.setPosition(Math.round(p.x), Math.round(talkerTop(p) - 3));
      img.setDepth(49500);
    }
  }
}
