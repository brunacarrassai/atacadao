import { decodeMask, MASK_CELL, savedMask } from '../data/casaMask';
import Phaser from 'phaser';
import { CHARACTERS, type CharacterId } from '../data/characters';
import type { DialogueLine } from '../data/dialogues';
import {
  AWARD_REACT,
  AWARDS,
  CASA_BLOCKS,
  CASA_FLOORS,
  CASA_H,
  CASA_SCALE,
  CASA_W,
  CROWD,
  drawAwards,
  isFem,
  PARTY_ARRIVE,
  PARTY_GUESTS,
  PARTY_LINES,
  PARTY_TALK,
  partyEdition,
  SECRET_TARGETS,
} from '../data/festa';
import { ITEMS, type ItemId } from '../data/items';
import { applyCostume } from '../data/costumes';
import { NPC } from '../entities/NPC';
import type { Player } from '../entities/Player';
import { EventBus, GameEvents, toast } from '../events';
import type { GameContext } from '../GameContext';
import { protagonist } from '../protagonist';
import { FriendshipSystem } from '../systems/FriendshipSystem';
import type { InteractionSystem } from '../systems/InteractionSystem';
import { sfx } from '../audio/AudioEngine';
import type { WorldFx } from './WorldFx';
import { talkerTop } from './SocialTalk';
import { zapEvent } from './Zap';

export interface CasaDeps {
  scene: Phaser.Scene;
  ctx: GameContext;
  player: Player;
  interactions: InteractionSystem;
  fx: WorldFx;
  originX: number;
  originY: number;
  onLeave: () => void;
  requestSave: () => void;
}

/** Itens que não dá pra dar de presente. */
const NOT_GIFTS = new Set<string>(['lista', 'caixa_arroz', 'caixa_feijao', 'caixa_oleo']);
const START_AUTO = 21 * 60;

/** A casa da Anna (festa do amigo secreto + Resenha Awards). */
export class CasaAnna {
  readonly widthPx = CASA_W;
  readonly heightPx = CASA_H;
  private active = false;
  private running = false;
  private npcs = new Map<CharacterId, NPC>();
  private colliders: Phaser.Physics.Arcade.Collider[] = [];

  constructor(private readonly d: CasaDeps) {
    const { scene, originX: ox, originY: oy } = d;
    scene.add.image(ox, oy, 'casa_anna').setOrigin(0).setDepth(-1000);
    // grade de chão: o que não é chão (ou é móvel) vira parede
    const solids = scene.physics.add.staticGroup();
    const C = MASK_CELL; // px do desenho por célula
    const inside = (rs: [number, number, number, number][], x: number, y: number) => rs.some(([a, b, c, e]) => x >= a && x < c && y >= b && y < e);
    // hitbox: a editada no navegador > a padrão do jogo > os retângulos do código
    const mask = savedMask() ?? decodeMask(scene.cache.text.get('casa_mask') as string | undefined);
    const cols = mask?.cols ?? Math.ceil(1448 / C);
    const rows = mask?.rows ?? Math.ceil(1086 / C);
    const canWalk = (c: number, r: number) =>
      mask ? mask.walk[r * cols + c] === 1 : inside(CASA_FLOORS, c * C + C / 2, r * C + C / 2) && !inside(CASA_BLOCKS, c * C + C / 2, r * C + C / 2);
    for (let r = 0; r < rows; r++) {
      let start = -1;
      for (let c = 0; c <= cols; c++) {
        const walk = c < cols && canWalk(c, r);
        if (!walk && c < cols) {
          if (start < 0) start = c;
          continue;
        }
        if (start >= 0) {
          const x = ox + start * C * CASA_SCALE;
          const w = (c - start) * C * CASA_SCALE;
          const y = oy + r * C * CASA_SCALE;
          const h = C * CASA_SCALE;
          solids.add(scene.add.zone(x + w / 2, y + h / 2, w, h));
          start = -1;
        }
      }
    }
    this.colliders.push(scene.physics.add.collider(d.player, solids));
    this.registerSpots();
  }

  get isActive(): boolean {
    return this.active;
  }

  get bounds(): Phaser.Geom.Rectangle {
    return new Phaser.Geom.Rectangle(this.d.originX, this.d.originY, this.widthPx, this.heightPx);
  }

  npc(id: CharacterId): NPC | undefined {
    return this.npcs.get(id);
  }

  private pos(x: number, y: number): { x: number; y: number } {
    return { x: this.d.originX + x * CASA_SCALE, y: this.d.originY + y * CASA_SCALE };
  }

  private get f() {
    return this.d.ctx.world.flags;
  }

  private get done(): boolean {
    return this.f.festaFeita === this.d.ctx.time.day;
  }

  /* --------------------------------------------------- amigo secreto */

  /** Sorteia quem a Vivi tirou (uma vez por festa). */
  ensureDraw(): (typeof SECRET_TARGETS)[number] {
    const day = this.d.ctx.time.day;
    if (this.f.amigoDia !== day) {
      this.f.amigoDia = day;
      this.f.amigoAlvo = Math.floor(Math.random() * SECRET_TARGETS.length) + 1;
      EventBus.emit(GameEvents.MissionUpdated);
    }
    return SECRET_TARGETS[Number(this.f.amigoAlvo) - 1] ?? SECRET_TARGETS[0];
  }

  /** Linhas do sorteio (de manhã, no dia da festa). */
  drawLines(): DialogueLine[] {
    const t = this.ensureDraw();
    return PARTY_LINES.draw(CHARACTERS[t.id].name, t.hint);
  }

  /* --------------------------------------------------- entrar / sair */

  enter(): void {
    const { scene, player } = this.d;
    this.active = true;
    this.running = false;
    const me = protagonist();
    for (const g of PARTY_GUESTS) {
      const id = g.id === me ? 'vivi' : g.id;
      if (id === me) continue;
      const p = this.pos(g.x, g.y);
      const n = new NPC(scene, p.x, p.y, id);
      if (id === 'fantasias') n.setSkin(applyCostume(this.d.ctx.time.day).key);
      n.face(g.face);
      this.colliders.push(scene.physics.add.collider(player, n.collider));
      this.npcs.set(id, n);
      this.registerTalk(n);
    }
    const a = this.pos(PARTY_ARRIVE.x, PARTY_ARRIVE.y);
    player.setPosition(a.x, a.y);
    player.body.reset(a.x, a.y);
    player.face('up');
    const b = this.bounds;
    scene.cameras.main.setBounds(b.x, b.y, b.width, b.height);
    this.f.festaDia = this.d.ctx.time.day;
    this.ensureDraw();
  }

  leave(): void {
    if (!this.active) return;
    this.active = false;
    for (const [id, n] of this.npcs) {
      this.d.interactions.unregister(`casa_${id}`);
      n.collider.destroy();
      n.destroy();
    }
    this.npcs.clear();
    this.colliders.splice(1).forEach((c) => c.destroy());
  }

  update(blocked: boolean): void {
    if (!this.active || this.running || this.done || blocked) return;
    if (this.d.ctx.time.minutes >= START_AUTO) void this.ceremony(true);
  }

  /* --------------------------------------------------- lugares */

  private registerSpots(): void {
    const { interactions, ctx, player, fx } = this.d;
    const on = () => this.active && !this.running;
    const spot = (id: string, r: [number, number, number, number], label: () => string, fn: () => Promise<void>) => {
      const a = this.pos(r[0], r[1]);
      const b = this.pos(r[2], r[3]);
      interactions.register({
        id,
        area: new Phaser.Geom.Rectangle(a.x, a.y, b.x - a.x, b.y - a.y),
        label,
        anchor: () => ({ x: (a.x + b.x) / 2, y: a.y - 6 }),
        enabled: on,
        onInteract: () => void fn(),
      });
    };
    const energy = async (n: number, lines: DialogueLine[]) => {
      ctx.stats.changeEnergy(n);
      fx.floatText(player.x, player.y - 46, `+${n} energia`, '#c6f28a');
      sfx('munch');
      await ctx.dialogue.play(lines);
    };
    spot('casa_mesa', [770, 580, 912, 765], () => 'Beliscar os salgadinhos', () => energy(15, PARTY_LINES.snack));
    spot('casa_geladeira', [905, 640, 1000, 670], () => 'Pegar um refri na geladeira', () => energy(10, PARTY_LINES.fridge));
    spot('casa_piscina', [395, 912, 724, 1062], () => 'Molhar os pés na piscina', () => energy(12, PARTY_LINES.pool));
    spot('casa_sofa', [395, 560, 500, 760], () => 'Sentar no sofá', () => energy(8, PARTY_LINES.sofa));
    spot('casa_sair', [726, 880, 786, 910], () => (this.done ? 'Ir pra casa (encerrar a noite)' : 'Ir embora'), async () => {
      if (!this.done) {
        await ctx.dialogue.play(PARTY_LINES.leaveEarly);
        return;
      }
      await ctx.dialogue.play(PARTY_LINES.leave);
      sfx('door');
      this.d.onLeave();
    });
  }

  private registerTalk(n: NPC): void {
    const id = n.characterId;
    this.d.interactions.register({
      id: `casa_${id}`,
      area: n.area,
      label: () => (id === 'anna' && !this.done ? 'Falar com a Anna (começar a festa)' : `Conversar com ${CHARACTERS[id].name}`),
      anchor: () => ({ x: n.x, y: talkerTop(n) - 1 }),
      enabled: () => this.active && !this.running,
      priority: 1,
      onInteract: () => void this.talk(n),
    });
  }

  private async talk(n: NPC): Promise<void> {
    const { ctx, player } = this.d;
    const id = n.characterId;
    n.startTalk(player);
    const sets = PARTY_TALK[id] ?? [[{ speaker: id, text: 'Que festa, hein?', expression: 'happy' }]];
    await ctx.dialogue.play(sets[Math.floor(Math.random() * sets.length)]);
    n.endTalk();
    ctx.world.flags[`conheceu_${id}`] = true;
    const night = `casaMet_${id}`;
    if (FriendshipSystem.isFriend(id) && this.f[night] !== ctx.time.day) {
      this.f[night] = ctx.time.day;
      ctx.friendship.add(id, 6);
    }
    if (id === 'anna' && !this.done) {
      const pick = await ctx.dialogue.choose({ speaker: 'anna', prompt: PARTY_LINES.startAsk, options: PARTY_LINES.startOpts, cancel: 1 });
      if (pick === 0) await this.ceremony(false);
    }
    this.d.requestSave();
  }

  /* --------------------------------------------------- a festa */

  private present(): CharacterId[] {
    return [...this.npcs.keys()];
  }

  private async ceremony(auto: boolean): Promise<void> {
    if (this.running || this.done) return;
    this.running = true;
    const { ctx } = this.d;
    ctx.cutscene = true;
    this.d.player.halt();
    if (auto) await ctx.dialogue.play(PARTY_LINES.autoStart);
    // todo mundo na sala: a Vivi vai pro tapete, do lado da Anna
    const cam = this.d.scene.cameras.main;
    cam.fadeOut(300, 10, 8, 16);
    await new Promise<void>((r) => cam.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => r()));
    const spot = this.pos(512, 742);
    this.d.player.setPosition(spot.x, spot.y);
    this.d.player.body.reset(spot.x, spot.y);
    this.d.player.face('right');
    cam.fadeIn(300, 10, 8, 16);
    await this.secretFriend();
    await this.awards();
    await this.photo();
    this.f.festaFeita = ctx.time.day;
    this.f.festas = Number(this.f.festas ?? 0) + 1;
    zapEvent(ctx, 'festa_anna');
    ctx.cutscene = false;
    this.running = false;
    this.d.requestSave();
  }

  private async secretFriend(): Promise<void> {
    const { ctx } = this.d;
    const t = this.ensureDraw();
    const name = CHARACTERS[t.id].name;
    await ctx.dialogue.play([...PARTY_LINES.secretOpen, ...PARTY_LINES.secretOthers, ...PARTY_LINES.myTurn(name)]);
    const items = [...new Set(ctx.inventory.slots.filter((s): s is ItemId => !!s && !NOT_GIFTS.has(s)))];
    const opts = [...items.map((i) => ITEMS[i].name), PARTY_LINES.noGift];
    const pick = await ctx.dialogue.choose({ speaker: 'anna', prompt: PARTY_LINES.pickPrompt, options: opts.slice(-6), cancel: Math.min(opts.length, 6) - 1 });
    const shown = opts.slice(-6);
    const chosenName = shown[pick];
    const item = items.find((i) => ITEMS[i].name === chosenName);
    if (!item) {
      await ctx.dialogue.play(PARTY_LINES.giftNone(t.id));
      if (FriendshipSystem.isFriend(t.id)) ctx.friendship.add(t.id, -5);
    } else {
      ctx.inventory.remove(item);
      sfx('pickup');
      const fav = item === t.item;
      await ctx.dialogue.play(fav ? PARTY_LINES.giftFav(t.id, ITEMS[item].name) : PARTY_LINES.giftOk(t.id, ITEMS[item].name));
      if (FriendshipSystem.isFriend(t.id)) ctx.friendship.add(t.id, fav ? 30 : 10);
      if (fav) sfx('heartUp');
    }
    // quem tirou a Vivi
    const others = this.present().filter((id) => id !== t.id && id !== 'calebe' && id !== 'matheus' && id !== 'anna' && id !== 'fantasias');
    const giver = others[Math.floor(Math.random() * others.length)] ?? 'anna';
    await ctx.dialogue.play(PARTY_LINES.myGiver(giver));
    ctx.stats.addMoney(2000);
    sfx('coin');
    toast('Amigo secreto: +R$ 20,00 e um vale-abraço', 'icon_heart');
  }

  private async awards(): Promise<void> {
    const { ctx } = this.d;
    const me = protagonist();
    const edition = partyEdition(ctx.time.day);
    await ctx.dialogue.play(PARTY_LINES.awardsOpen);
    const winners = drawAwards(me, this.present());
    const crowdFrom = () => {
      const p = this.present().filter((id) => id !== 'calebe');
      return p[Math.floor(Math.random() * p.length)];
    };
    for (let i = 0; i < AWARDS.length; i++) {
      const cat = AWARDS[i];
      const w = winners[i];
      const title = cat.couple ? cat.title[0] : cat.title[isFem(w[0]) ? 1 : 0];
      EventBus.emit(GameEvents.AwardsShow, { cat: i, edition, title: cat.title[0] });
      await ctx.dialogue.play(PARTY_LINES.suspense(cat.title[0]));
      EventBus.emit(GameEvents.AwardsReveal, { winners: w, title, quote: cat.quote(''), fem: w.every(isFem) });
      sfx('fanfare');
      const names = w.map((id) => (id === me ? 'Você' : CHARACTERS[id].name));
      const head = cat.couple ? `${names[0]} e ${names[1]}!` : `${names[0]}!`;
      const lines: DialogueLine[] = [{ speaker: 'matheus', text: `${head} "${cat.quote(names[0])}"`, expression: 'happy' }];
      for (const id of w) {
        const r = AWARD_REACT[id === me ? 'vivi' : id];
        if (!r) continue;
        const good = cat.tone === 'good' || (cat.tone === 'mixed' && Math.random() < 0.5);
        lines.push(id === me ? (good ? r.good : r.bad) : { ...(good ? r.good : r.bad), keep: id === 'vivi' });
      }
      const crowd = crowdFrom();
      if (crowd && !w.includes(crowd)) lines.push({ speaker: crowd, text: CROWD[cat.tone][Math.floor(Math.random() * 3)], expression: 'happy' });
      await ctx.dialogue.play(lines);
      if (w.includes(me)) this.f.trofeus = Number(this.f.trofeus ?? 0) + 1;
      for (const id of w) if (id !== me && FriendshipSystem.isFriend(id)) ctx.friendship.add(id, 2);
    }
    EventBus.emit(GameEvents.AwardsHide);
  }

  private async photo(): Promise<void> {
    const { ctx } = this.d;
    await ctx.dialogue.play(PARTY_LINES.photo);
    sfx('senha');
    EventBus.emit(GameEvents.PhotoShow, [protagonist(), ...this.present()]);
    await new Promise<void>((r) => this.d.scene.time.delayedCall(900, () => r()));
    await ctx.dialogue.play(PARTY_LINES.photoAfter);
    EventBus.emit(GameEvents.PhotoHide);
  }
}
