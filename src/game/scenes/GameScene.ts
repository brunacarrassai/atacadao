import Phaser from 'phaser';
import { SCENES, TILE, WORLD_ZOOM } from '../constants';
import type { DialogueLine } from '../data/dialogues';
import { DIALOGUES } from '../data/dialogues';
import { SPAWNS } from '../data/map';
import { NPC } from '../entities/NPC';
import { Wanderer } from '../entities/Wanderer';
import { Player } from '../entities/Player';
import { EventBus, GameEvents, toast } from '../events';
import { CONTEXT_KEY, GameContext } from '../GameContext';
import { FirstDayController } from '../quests/FirstDayController';
import { InteractionSystem } from '../systems/InteractionSystem';
import { SaveSystem, type SaveData } from '../systems/SaveSystem';
import { TimeSystem } from '../systems/TimeSystem';
import { MAX_ENERGY } from '../systems/StatsSystem';
import type { FriendshipChange } from '../systems/FriendshipSystem';
import { buildWorld, type World } from '../world/WorldBuilder';
import { registerWorldInteractions } from '../world/ObjectInteractions';
import { WorldFx } from '../world/WorldFx';
import { talkerTop } from '../world/SocialTalk';
import { AmbientChatter } from '../world/AmbientChatter';
import { GiftEffects } from '../world/GiftEffects';
import { anaLines, brunaLines, dorvalLines, gioLines, keilaLines, matheusLines, registerTalkingNpc, titoLines, calebeLines, alanaLines, ruivaLines, babiLines } from '../world/NpcTalk';

interface Keys {
  up: Phaser.Input.Keyboard.Key[];
  down: Phaser.Input.Keyboard.Key[];
  left: Phaser.Input.Keyboard.Key[];
  right: Phaser.Input.Keyboard.Key[];
  interact: Phaser.Input.Keyboard.Key;
}

/** Minutos do jogo entre cada ponto de energia perdido passivamente. */
const ENERGY_DECAY_EVERY = 10;
const AUTOSAVE_MS = 20000;

const INTRO: DialogueLine[] = [
  { speaker: 'narrador', text: 'Segunda-feira, 08:00. Primeiro dia de Vivi no Atacadão.' },
  { speaker: 'vivi', text: 'Ok, Vivi. Crachá no peito, tênis confortável, zero pânico. A Anna disse que me esperava aqui na frente.', expression: 'neutral' },
];

/** Cena do mundo: mapa, personagens, colisões, interações e missão. */
export class GameScene extends Phaser.Scene {
  private ctx!: GameContext;
  private world!: World;
  private player!: Player;
  private anna!: NPC;
  private dorval!: NPC;
  private ana!: NPC;
  private npcs = new Map<string, NPC | Wanderer>();
  private fx!: WorldFx;
  private chatter!: AmbientChatter;
  private gifts!: GiftEffects;
  private bruna!: NPC;
  private keila!: NPC;
  private gio!: NPC;
  private matheus!: NPC;
  private tito!: NPC;
  private calebe!: Wanderer;
  private alana!: NPC;
  private ruiva!: NPC;
  private babi!: NPC;
  private interactions!: InteractionSystem;
  private quest!: FirstDayController;
  private keys!: Keys;
  private loadSave = false;
  private dirty = false;
  private saveTimer = 0;
  private unsubscribers: (() => void)[] = [];

  constructor() {
    super(SCENES.game);
  }

  init(data: { load?: boolean }): void {
    this.loadSave = data.load === true;
  }

  create(): void {
    const save = this.loadSave ? SaveSystem.load() : null;
    this.ctx = new GameContext(save);
    this.registry.set(CONTEXT_KEY, this.ctx);

    // mundo
    this.world = buildWorld(this, { stockedShelves: this.ctx.world.stockedShelves, takenBoxes: this.ctx.world.takenBoxes });
    this.physics.world.setBounds(0, 0, this.world.widthPx, this.world.heightPx);

    // personagens
    const start = save?.player ?? { x: SPAWNS.vivi.tx * TILE + TILE / 2, y: (SPAWNS.vivi.ty + 1) * TILE - 2, facing: 'up' as const };
    this.player = new Player(this, start.x, start.y);
    this.player.face(start.facing);
    this.anna = new NPC(this, SPAWNS.anna.tx * TILE + TILE / 2, (SPAWNS.anna.ty + 1) * TILE - 2, 'anna');

    this.physics.add.collider(this.player, this.world.layer);
    this.physics.add.collider(this.player, this.world.solids);
    this.dorval = new NPC(this, SPAWNS.dorval.tx * TILE + TILE / 2, (SPAWNS.dorval.ty + 1) * TILE - 2, 'dorval');
    this.physics.add.collider(this.player, this.anna.collider);
    this.ana = new NPC(this, SPAWNS.ana.tx * TILE + TILE / 2, (SPAWNS.ana.ty + 1) * TILE - 2, 'ana');
    this.physics.add.collider(this.player, this.dorval.collider);
    this.bruna = new NPC(this, SPAWNS.bruna.tx * TILE + TILE / 2, (SPAWNS.bruna.ty + 1) * TILE - 2, 'bruna');
    this.physics.add.collider(this.player, this.ana.collider);
    this.physics.add.collider(this.player, this.bruna.collider);
    this.keila = new NPC(this, SPAWNS.keila.tx * TILE + TILE / 2, (SPAWNS.keila.ty + 1) * TILE - 2, 'keila');
    this.physics.add.collider(this.player, this.keila.collider);
    this.gio = new NPC(this, SPAWNS.gio.tx * TILE + TILE / 2, (SPAWNS.gio.ty + 1) * TILE - 2, 'gio');
    this.physics.add.collider(this.player, this.gio.collider);
    this.matheus = new NPC(this, SPAWNS.matheus.tx * TILE + TILE / 2, (SPAWNS.matheus.ty + 1) * TILE - 2, 'matheus');
    this.physics.add.collider(this.player, this.matheus.collider);
    this.tito = new NPC(this, SPAWNS.tito.tx * TILE + TILE / 2, (SPAWNS.tito.ty + 1) * TILE - 2, 'tito');
    this.physics.add.collider(this.player, this.tito.collider);

    this.alana = new NPC(this, SPAWNS.alana.tx * TILE + TILE / 2, (SPAWNS.alana.ty + 1) * TILE - 2, 'alana');
    this.physics.add.collider(this.player, this.alana.collider);
    this.ruiva = new NPC(this, SPAWNS.ruiva.tx * TILE + TILE / 2, (SPAWNS.ruiva.ty + 1) * TILE - 2, 'ruiva');
    this.physics.add.collider(this.player, this.ruiva.collider);
    this.babi = new NPC(this, SPAWNS.babi.tx * TILE + TILE / 2, (SPAWNS.babi.ty + 1) * TILE - 2, 'babi');
    this.physics.add.collider(this.player, this.babi.collider);

    // Calebe perambula pela loja (não bloqueia a Vivi, mas desvia de tudo o resto)
    this.calebe = new Wanderer(this, SPAWNS.calebe.tx * TILE + TILE / 2, (SPAWNS.calebe.ty + 1) * TILE - 2, 'calebe', {
      bounds: new Phaser.Geom.Rectangle(TILE * 1.5, TILE * 10.6, TILE * 43, TILE * 13.2),
      speed: 38,
    });
    this.physics.add.collider(this.calebe, this.world.layer);
    this.physics.add.collider(this.calebe, this.world.solids);
    for (const n of [this.anna, this.dorval, this.ana, this.bruna, this.keila, this.gio, this.matheus, this.tito, this.alana, this.ruiva, this.babi]) {
      this.physics.add.collider(this.calebe, n.collider);
    }

    // câmera
    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.world.widthPx, this.world.heightPx);
    cam.setZoom(WORLD_ZOOM);
    // sem atraso (lerp 1): com pixels arredondados, o atraso fazia a Vivi tremer 1 px
    cam.startFollow(this.player, true, 1, 1, 0, 20);
    cam.setBackgroundColor('#1d1410');

    // sistemas
    this.interactions = new InteractionSystem(this);
    const fx = new WorldFx(this);
    this.fx = fx;
    this.npcs = new Map<string, NPC | Wanderer>([
      ['anna', this.anna],
      ['dorval', this.dorval],
      ['ana', this.ana],
      ['bruna', this.bruna],
      ['keila', this.keila],
      ['gio', this.gio],
      ['matheus', this.matheus],
      ['tito', this.tito],
      ['calebe', this.calebe],
      ['alana', this.alana],
      ['ruiva', this.ruiva],
      ['babi', this.babi],
    ]);
    this.quest = new FirstDayController({
      scene: this,
      ctx: this.ctx,
      world: this.world,
      player: this.player,
      anna: this.anna,
      interactions: this.interactions,
      fx,
      requestSave: () => (this.dirty = true),
    });
    const npcBase = { ctx: this.ctx, player: this.player, interactions: this.interactions };
    registerTalkingNpc({ ...npcBase, npc: this.dorval, pickLines: dorvalLines });
    registerTalkingNpc({ ...npcBase, npc: this.ana, pickLines: anaLines });
    registerTalkingNpc({ ...npcBase, npc: this.bruna, pickLines: brunaLines });
    registerTalkingNpc({ ...npcBase, npc: this.keila, pickLines: keilaLines });
    registerTalkingNpc({ ...npcBase, npc: this.gio, pickLines: gioLines });
    registerTalkingNpc({ ...npcBase, npc: this.matheus, pickLines: matheusLines });
    registerTalkingNpc({ ...npcBase, npc: this.tito, pickLines: titoLines });
    registerTalkingNpc({ ...npcBase, npc: this.calebe, pickLines: calebeLines });
    registerTalkingNpc({ ...npcBase, npc: this.alana, pickLines: alanaLines });
    registerTalkingNpc({ ...npcBase, npc: this.ruiva, pickLines: ruivaLines });
    registerTalkingNpc({ ...npcBase, npc: this.babi, pickLines: babiLines });
    this.gifts = new GiftEffects(this, this.ctx, this.world, this.interactions, (event, fn) => {
      EventBus.on(event, fn, this);
      this.unsubscribers.push(() => EventBus.off(event, fn, this));
    });
    registerWorldInteractions({
      ctx: this.ctx,
      world: this.world,
      player: this.player,
      interactions: this.interactions,
      fx,
      onEndDay: () => this.endDay(),
      gifts: this.gifts,
    });

    this.chatter = new AmbientChatter(this, [...this.npcs.values()]);
    this.setupInput();
    this.setupEvents();
    this.refreshCarry();

    this.ctx.quests.start('primeiro_dia');
    this.scene.launch(SCENES.ui);

    cam.fadeIn(500, 29, 20, 16);
    if (!save) {
      this.time.delayedCall(650, () => void this.ctx.dialogue.play(INTRO));
    } else {
      this.time.delayedCall(400, () => toast('Progresso carregado'));
      this.time.delayedCall(700, () => void this.playDayIntro());
    }

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanup());
  }

  private setupInput(): void {
    const kb = this.input.keyboard!;
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = {
      up: [kb.addKey(K.W), kb.addKey(K.UP)],
      down: [kb.addKey(K.S), kb.addKey(K.DOWN)],
      left: [kb.addKey(K.A), kb.addKey(K.LEFT)],
      right: [kb.addKey(K.D), kb.addKey(K.RIGHT)],
      interact: kb.addKey(K.E),
    };
  }

  private setupEvents(): void {
    const on = (event: string, fn: (...args: never[]) => void) => {
      EventBus.on(event, fn, this);
      this.unsubscribers.push(() => EventBus.off(event, fn, this));
    };
    on(GameEvents.TimeChanged, (minutes: number) => {
      if (minutes % ENERGY_DECAY_EVERY === 0) this.ctx.stats.changeEnergy(-1);
    });
    on(GameEvents.WorkdayOver, () => toast('17:00 - Fim do expediente!'));
    on(GameEvents.QuestUpdated, () => (this.dirty = true));
    on(GameEvents.InventoryChanged, () => {
      this.dirty = true;
      this.refreshCarry();
    });
    on(GameEvents.QuestCompleted, () => {
      toast('Missão concluída: Primeiro dia de trabalho!');
      this.cameras.main.flash(250, 255, 240, 200);
    });
    on(GameEvents.StatsChanged, () => {
      const tired = this.ctx.stats.isTired;
      if (tired && !this.ctx.world.flags.tiredWarned) {
        this.ctx.world.flags.tiredWarned = true;
        void this.ctx.dialogue.play(DIALOGUES.tired);
      }
      if (!tired) this.ctx.world.flags.tiredWarned = false;
    });
    on(GameEvents.BackToMenu, () => this.backToMenu());
    on(GameEvents.NextDay, () => this.startNextDay());
    on(GameEvents.FriendshipChanged, (c: FriendshipChange) => this.onFriendship(c));
  }

  update(_time: number, delta: number): void {
    const ctx = this.ctx;
    const blocked = ctx.dialogue.isOpen || ctx.paused || ctx.ended || ctx.friendsOpen;

    if (blocked) {
      ctx.time.pause('ui');
      this.player.halt();
    } else {
      ctx.time.resume('ui');
      const s = ctx.stats;
      this.player.speedMultiplier = s.energy <= 0 ? 0.5 : s.isTired ? 0.72 : 1;
      this.player.move(this.readMovement());
    }

    ctx.time.update(delta);
    this.interactions.update(this.player.probe, this.player.feet, delta, blocked);

    if (!blocked && Phaser.Input.Keyboard.JustDown(this.keys.interact) && performance.now() > ctx.dialogue.lockedUntil) {
      this.player.halt();
      this.interactions.interact();
    }

    this.quest.update(delta);
    this.calebe.updateWander(delta, blocked);
    this.chatter.update(delta, this.player, blocked);
    this.gifts.refresh();

    this.saveTimer += delta;
    if (this.dirty && (this.saveTimer > AUTOSAVE_MS || !blocked)) {
      this.save();
    }
  }

  /** A primeira caixa do inventário aparece nas mãos da Vivi. */
  private refreshCarry(): void {
    const box = this.ctx.inventory.items().find((i) => i.kind === 'box');
    this.player.setCarrying(box ? box.icon : null);
  }

  private readMovement(): { x: number; y: number } {
    const down = (keys: Phaser.Input.Keyboard.Key[]) => keys.some((k) => k.isDown);
    return {
      x: (down(this.keys.right) ? 1 : 0) - (down(this.keys.left) ? 1 : 0),
      y: (down(this.keys.down) ? 1 : 0) - (down(this.keys.up) ? 1 : 0),
    };
  }

  private snapshot(): SaveData {
    const c = this.ctx;
    return {
      version: 1,
      savedAt: new Date().toISOString(),
      day: c.time.day,
      minutes: c.time.minutes,
      energy: c.stats.energy,
      moneyCents: c.stats.moneyCents,
      inventory: c.inventory.serialize(),
      quests: c.quests.serialize(),
      friendship: c.friendship.serialize(),
      world: structuredClone(c.world),
      player: { x: Math.round(this.player.x), y: Math.round(this.player.y), facing: this.player.facing },
    };
  }

  save(): void {
    SaveSystem.save(this.snapshot());
    this.dirty = false;
    this.saveTimer = 0;
  }

  private endDay(): void {
    const c = this.ctx;
    c.ended = true;
    EventBus.emit(GameEvents.EndOfDay, {
      day: c.time.day,
      money: c.stats.moneyLabel,
      clock: c.time.clock,
      energy: c.stats.energy,
    });
    // o save já fica pronto para o próximo dia (se o jogador voltar ao menu)
    const snap = this.snapshot();
    snap.day = c.time.day + 1;
    snap.minutes = TimeSystem.SHIFT_START;
    snap.energy = MAX_ENERGY;
    snap.player = this.spawnPoint();
    snap.world.flags.dayIntroShown = false;
    SaveSystem.save(snap);
    this.dirty = false;
  }

  /** Começa o dia seguinte: relógio às 08:00, energia cheia, Vivi na entrada. */
  private startNextDay(): void {
    const c = this.ctx;
    const cam = this.cameras.main;
    cam.fadeOut(350, 29, 20, 16);
    cam.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      c.time.day += 1;
      c.time.minutes = TimeSystem.SHIFT_START;
      c.stats.changeEnergy(MAX_ENERGY);
      c.world.flags.tiredWarned = false;
      const sp = this.spawnPoint();
      this.player.setPosition(sp.x, sp.y);
      this.player.body.reset(sp.x, sp.y);
      this.player.face(sp.facing);
      EventBus.emit(GameEvents.TimeChanged, c.time.minutes);
      c.ended = false;
      this.save();
      cam.fadeIn(450, 29, 20, 16);
      this.time.delayedCall(500, () => void this.playDayIntro());
    });
  }

  private spawnPoint(): { x: number; y: number; facing: 'up' } {
    return { x: SPAWNS.vivi.tx * TILE + TILE / 2, y: (SPAWNS.vivi.ty + 1) * TILE - 2, facing: 'up' };
  }

  /** Abertura curta de cada dia a partir do segundo. */
  private async playDayIntro(): Promise<void> {
    const c = this.ctx;
    if (c.time.day < 2 || c.world.flags.dayIntroShown) return;
    c.world.flags.dayIntroShown = true;
    const days = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'];
    const name = days[(c.time.day - 1) % 7];
    await c.dialogue.play([
      { speaker: 'narrador', text: `${name}, 08:00. Dia ${c.time.day} da Vivi no Atacadão.` },
      { speaker: 'vivi', text: 'Sem missão do gerente hoje. Bom dia pra conversar com o pessoal... e levar um café pra alguém.', expression: 'happy' },
    ]);
  }

  /** Coração flutuante sobre o colega quando a amizade sobe. */
  private onFriendship(c: FriendshipChange): void {
    this.dirty = true;
    if (c.gained <= 0) return;
    const npc = this.npcs.get(c.id);
    if (!npc) return;
    this.fx.heart(npc.x, talkerTop(npc) - 2, c.heartUp);
  }

  private backToMenu(): void {
    if (!this.ctx.ended) this.save();
    this.cameras.main.fadeOut(300, 29, 20, 16);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.stop(SCENES.ui);
      this.scene.start(SCENES.menu);
    });
  }

  private cleanup(): void {
    this.unsubscribers.forEach((u) => u());
    this.unsubscribers = [];
  }
}
