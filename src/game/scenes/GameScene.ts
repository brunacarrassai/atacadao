import { COLLEAGUES_TO_MEET, QUESTS, type QuestId } from '../data/quests';
import { ALL_FRIENDS } from '../data/friendship';
import { CasaAnna } from '../world/CasaAnna';
import { isPartyDay, PARTY_LINES, partyEdition } from '../data/festa';
import { FriendshipSystem } from '../systems/FriendshipSystem';
import { CARS, RIDE_ARRIVE, RIDE_POINTS, rideTalk } from '../data/carona';
import type { RidePick } from '../ui/RidePanel';
import Phaser from 'phaser';
import type { CheckoutResult } from '../minigames/CheckoutScene';
import { COFFEE_BOOST_SPEED } from '../constants';
import { SCENES, TILE, WORLD_ZOOM } from '../constants';
import type { DialogueLine } from '../data/dialogues';
import { DIALOGUES } from '../data/dialogues';
import { SPAWNS } from '../data/map';
import { ITEMS } from '../data/items';
import { DailyTaskController } from '../quests/DailyTaskController';
import { Customers } from '../world/Customers';
import { DayLight } from '../world/DayLight';
import { TitoNap } from '../world/TitoNap';
import { HighEffect } from '../world/HighEffect';
import { MatheusFantasias, StalkerNpc } from '../world/MatheusFantasias';
import { protagonist, type ProtagonistId } from '../protagonist';
import { applyRoles, maybeHintBouquet } from '../world/Dating';
import { VIVI_NPC_SPOT } from '../data/map';
import { DayReport } from '../systems/DayReport';
import { BUY_IN_CENTS } from '../poker/PokerScene';
import { formatMoney } from '../systems/StatsSystem';
import { POKER_FRIENDS } from '../poker/opponents';
import { BREAK_LINES } from '../data/breakRoom';
import type { CharacterId } from '../data/characters';
import { RomanceScenes } from '../world/RomanceScenes';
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
import { anaLines, brunaLines, dorvalLines, gioLines, keilaLines, matheusLines, registerTalkingNpc, talkHooks, titoLines, calebeLines, alanaLines, ruivaLines, babiLines, fulberLines, luiLines, thiagoLines, emiLines, alanoLines, evelynLines, luizLines, brayanLines, viviNpcLines } from '../world/NpcTalk';
import { sfx } from '../audio/AudioEngine';
import { Javas } from '../world/Javas';
import type { PoolResult } from '../minigames/PoolScene';
import type { KaraokeResult } from '../minigames/KaraokeScene';
import { GrenalDay } from '../world/GrenalDay';
import { Briga } from '../world/Briga';
import { Bolao } from '../world/Bolao';
import { TitoRomance } from '../world/TitoRomance';
import { CalebeSolto } from '../world/CalebeSolto';
import { Missoes } from '../world/Missoes';
import { ZapWatcher } from '../world/Zap';
import { socialHooks } from '../world/SocialTalk';
import { ACCESSORIES, accessorySkin } from '../art/VisualSkins';
import { CHARACTERS } from '../data/characters';
import { fightForDay, fightIntro } from '../data/briga';
import { GRENAL_LINES, isGrenalDay } from '../data/grenal';
import { isFriday, JAVAS_LINES } from '../data/javas';

interface Keys {
  up: Phaser.Input.Keyboard.Key[];
  down: Phaser.Input.Keyboard.Key[];
  left: Phaser.Input.Keyboard.Key[];
  right: Phaser.Input.Keyboard.Key[];
  interact: Phaser.Input.Keyboard.Key;
  use: Phaser.Input.Keyboard.Key;
}

/** Minutos do jogo entre cada ponto de energia perdido passivamente. */
const ENERGY_DECAY_EVERY = 10;
const AUTOSAVE_MS = 20000;
/** Café para viagem tomado pela própria Vivi: aumenta a energia de leve. */
const COFFEE_TO_GO_ENERGY = 10;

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
  /** Quem não foi escolhido vira NPC: Dorval no estoque ou Vivi nos corredores. */
  private swapNpc!: NPC;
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
  private fulber!: NPC;
  private daily!: DailyTaskController;
  private stepTimer = 0;
  private chosen?: ProtagonistId;
  private customers!: Customers;
  private light!: DayLight;
  private titoNap!: TitoNap;
  private high!: HighEffect;
  private fantasias!: MatheusFantasias;
  private report!: DayReport;
  private romance!: RomanceScenes | null;
  private lui!: NPC;
  private thiago!: NPC;
  private emi!: NPC;
  private alano!: NPC;
  private evelyn!: NPC;
  private brayan!: NPC;
  private luiz!: NPC;
  private interactions!: InteractionSystem;
  private javas!: Javas;
  private casa!: CasaAnna;
  private grenal!: GrenalDay;
  private briga!: Briga;
  private bolao!: Bolao;
  private bolaoTick = 0;
  private calebeSolto!: CalebeSolto;
  private missoes!: Missoes;
  private zap!: ZapWatcher;
  private quest!: FirstDayController;
  private keys!: Keys;
  private loadSave = false;
  private dirty = false;
  private saveTimer = 0;
  private unsubscribers: (() => void)[] = [];

  constructor() {
    super(SCENES.game);
  }

  init(data: { load?: boolean; protagonist?: ProtagonistId }): void {
    this.loadSave = data.load === true;
    this.chosen = data.protagonist;
  }

  create(): void {
    const save = this.loadSave ? SaveSystem.load() : null;
    this.ctx = new GameContext(save, this.chosen);
    this.registry.set(CONTEXT_KEY, this.ctx);

    // mundo
    this.world = buildWorld(this, { stockedShelves: this.ctx.world.stockedShelves, takenBoxes: this.ctx.world.takenBoxes });
    this.physics.world.setBounds(0, 0, this.world.widthPx, this.world.heightPx);

    // personagens
    const start = save?.player ?? { x: SPAWNS.vivi.tx * TILE + TILE / 2, y: (SPAWNS.vivi.ty + 1) * TILE - 2, facing: 'up' as const };
    this.player = new Player(this, start.x, start.y, protagonist());
    this.player.face(start.facing);
    this.anna = new NPC(this, SPAWNS.anna.tx * TILE + TILE / 2, (SPAWNS.anna.ty + 1) * TILE - 2, 'anna');

    this.physics.add.collider(this.player, this.world.layer);
    this.physics.add.collider(this.player, this.world.solids);
    const swapId = protagonist() === 'vivi' ? 'dorval' : 'vivi';
    const swapSpot = swapId === 'dorval' ? SPAWNS.dorval : VIVI_NPC_SPOT;
    this.swapNpc = new NPC(this, swapSpot.tx * TILE + TILE / 2, (swapSpot.ty + 1) * TILE - 2, swapId);
    this.physics.add.collider(this.player, this.anna.collider);
    this.ana = new NPC(this, SPAWNS.ana.tx * TILE + TILE / 2, (SPAWNS.ana.ty + 1) * TILE - 2, 'ana');
    this.physics.add.collider(this.player, this.swapNpc.collider);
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
    this.fulber = new NPC(this, SPAWNS.fulber.tx * TILE + TILE / 2, (SPAWNS.fulber.ty + 1) * TILE - 2, 'fulber');
    this.physics.add.collider(this.player, this.fulber.collider);
    this.lui = new NPC(this, SPAWNS.lui.tx * TILE + TILE / 2, (SPAWNS.lui.ty + 1) * TILE - 2, 'lui');
    this.physics.add.collider(this.player, this.lui.collider);
    this.thiago = new NPC(this, SPAWNS.thiago.tx * TILE + TILE / 2, (SPAWNS.thiago.ty + 1) * TILE - 2, 'thiago');
    this.physics.add.collider(this.player, this.thiago.collider);
    this.emi = new NPC(this, SPAWNS.emi.tx * TILE + TILE / 2, (SPAWNS.emi.ty + 1) * TILE - 2, 'emi');
    this.emi.face('down');
    this.physics.add.collider(this.player, this.emi.collider);
    this.alano = new NPC(this, SPAWNS.alano.tx * TILE + TILE / 2, (SPAWNS.alano.ty + 1) * TILE - 2, 'alano');
    this.alano.face('left');
    this.physics.add.collider(this.player, this.alano.collider);
    this.evelyn = new NPC(this, SPAWNS.evelyn.tx * TILE + TILE / 2, (SPAWNS.evelyn.ty + 1) * TILE - 2, 'evelyn');
    this.evelyn.face('down');
    this.physics.add.collider(this.player, this.evelyn.collider);
    this.luiz = new NPC(this, SPAWNS.luiz.tx * TILE + TILE / 2, (SPAWNS.luiz.ty + 1) * TILE - 2, 'luiz');
    this.luiz.face('down');
    this.physics.add.collider(this.player, this.luiz.collider);
    this.brayan = new NPC(this, SPAWNS.brayan.tx * TILE + TILE / 2, (SPAWNS.brayan.ty + 1) * TILE - 2, 'brayan');
    this.brayan.face('up');
    this.physics.add.collider(this.player, this.brayan.collider);

    // Calebe perambula pela loja (não bloqueia a Vivi, mas desvia de tudo o resto)
    this.calebe = new Wanderer(this, SPAWNS.calebe.tx * TILE + TILE / 2, (SPAWNS.calebe.ty + 1) * TILE - 2, 'calebe', {
      bounds: new Phaser.Geom.Rectangle(TILE * 1.5, TILE * 10.6, TILE * 43, TILE * 13.2),
      speed: 38,
    });
    this.physics.add.collider(this.calebe, this.world.layer);
    this.physics.add.collider(this.calebe, this.world.solids);
    for (const n of [this.anna, this.swapNpc, this.ana, this.bruna, this.keila, this.gio, this.matheus, this.tito, this.alana, this.ruiva, this.babi, this.fulber, this.lui, this.thiago, this.emi, this.alano, this.evelyn, this.luiz, this.brayan]) {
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
      [swapId, this.swapNpc],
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
      ['fulber', this.fulber],
      ['lui', this.lui],
      ['thiago', this.thiago],
      ['emi', this.emi],
      ['alano', this.alano],
      ['evelyn', this.evelyn],
      ['luiz', this.luiz],
      ['brayan', this.brayan],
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
    registerTalkingNpc({ ...npcBase, npc: this.swapNpc, pickLines: swapId === 'dorval' ? dorvalLines : viviNpcLines });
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
    registerTalkingNpc({ ...npcBase, npc: this.fulber, pickLines: fulberLines });
    registerTalkingNpc({ ...npcBase, npc: this.lui, pickLines: luiLines });
    registerTalkingNpc({ ...npcBase, npc: this.thiago, pickLines: thiagoLines });
    registerTalkingNpc({ ...npcBase, npc: this.emi, pickLines: emiLines, priority: 0.5 });
    registerTalkingNpc({ ...npcBase, npc: this.alano, pickLines: alanoLines, priority: 0.5 });
    registerTalkingNpc({ ...npcBase, npc: this.evelyn, pickLines: evelynLines, priority: 0.5 });
    registerTalkingNpc({ ...npcBase, npc: this.luiz, pickLines: luizLines, priority: 0.5 });
    registerTalkingNpc({ ...npcBase, npc: this.brayan, pickLines: brayanLines, priority: 0.5 });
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
      onPoker: () => void this.openPoker(),
      onJavas: () => void this.goRide('javas'),
      onParty: () => void this.goRide('anna'),
      onLocker: () => this.openLocker(),
    });
    // Javas: o bar da sexta, no mesmo mundo, à direita da loja (fora da câmera)
    this.javas = new Javas({
      scene: this,
      ctx: this.ctx,
      player: this.player,
      interactions: this.interactions,
      fx,
      originX: this.world.widthPx + TILE * 10,
      originY: 0,
      onLeave: () => this.endDay(),
      openMinigame: (key, data) => this.openMinigame(key, data),
      requestSave: () => (this.dirty = true),
    });
    // casa da Anna: à direita do Javas
    this.casa = new CasaAnna({
      scene: this,
      ctx: this.ctx,
      player: this.player,
      interactions: this.interactions,
      fx,
      originX: this.world.widthPx + TILE * 20 + this.javas.widthPx,
      originY: 0,
      onLeave: () => this.endDay(),
      requestSave: () => (this.dirty = true),
    });
    this.physics.world.setBounds(
      0,
      0,
      this.world.widthPx + TILE * 20 + this.javas.widthPx + this.casa.widthPx,
      Math.max(this.world.heightPx, this.javas.heightPx, this.casa.heightPx),
    );

    // a história "Oferta do dia" (Dorval e Bruna) só existe quando o Dorval é NPC
    this.romance =
      swapId === 'dorval'
        ? new RomanceScenes({
            scene: this,
            ctx: this.ctx,
            player: this.player,
            dorval: this.swapNpc,
            bruna: this.bruna,
            requestSave: () => (this.dirty = true),
            fx: this.fx,
          })
        : null;
    applyRoles(this.ctx);
    this.high = new HighEffect(this, this.player, this.fx);
    this.titoNap = new TitoNap(this, this.ctx, this.tito, this.interactions, this.world);
    // Matheus Fantasias: aparece às 17h com a fantasia do dia e segue a Vivi
    const fantNpc = new StalkerNpc(this, 0, 0, 'fantasias');
    this.physics.add.collider(this.player, fantNpc.collider);
    this.fantasias = new MatheusFantasias(this, this.ctx, fantNpc, this.player, this.fx);
    const fant = this.fantasias;
    registerTalkingNpc({ ...npcBase, npc: fantNpc, pickLines: () => fant.lines(), priority: 1.5 });
    this.light = new DayLight(this, this.world.widthPx, this.world.heightPx);
    this.light.update(this.ctx.time.minutes);
    this.customers = new Customers({ ctx: this.ctx, scene: this, player: this.player, interactions: this.interactions });
    this.daily = new DailyTaskController({
      scene: this,
      ctx: this.ctx,
      world: this.world,
      player: this.player,
      interactions: this.interactions,
      fx,
      requestSave: () => (this.dirty = true),
      onCheckoutServe: () => this.customers.serveHead(2),
      onCheckoutGame: (n: number) => this.openCheckout(n),
    });
    this.daily.ensureToday();

    this.chatter = new AmbientChatter(this, [...this.npcs.values()]);
    // Gre-Nal: bandeirinhas, provocações e placar às 17h
    this.grenal = new GrenalDay(this, this.ctx, () => [...this.npcs.values(), this.player], (p, g) =>
      p === this.player && protagonist() === 'vivi' ? this.lookKey(g) : null,
    );
    if (protagonist() === 'vivi') this.player.setSkin(this.lookKey(false));
    this.briga = new Briga(this.ctx);
    this.bolao = new Bolao(this, this.ctx, this.interactions);
    this.chatter.chant = (id) => this.grenal.chant(id) ?? this.briga.chant(id);
    talkHooks.override = (id) => this.grenal.talkOverride(id);
    const tito = new TitoRomance(this.ctx, () => {
      const n = this.npcs.get('tito');
      if (n) this.fx.heart(n.x, talkerTop(n) - 2, true);
      this.fx.heart(this.player.x, talkerTop(this.player) - 2, true);
    });
    this.calebeSolto = new CalebeSolto(this.ctx, this.calebe, this.player);
    this.missoes = new Missoes(this, this.ctx, () => [...this.npcs.values()]);
    this.zap = new ZapWatcher(this.ctx);
    socialHooks.before = [(id) => this.calebeSolto.talk(id), (id) => this.briga.talk(id), (id) => this.missoes.talk(id)];
    this.unsubscribers.push(() => (socialHooks.before = []));
    talkHooks.handlers = [(id) => this.calebeSolto.talk(id), (id) => this.briga.talk(id), (id) => tito.talk(id)];
    this.unsubscribers.push(() => {
      talkHooks.override = null;
      talkHooks.handlers = [];
      this.grenal.destroy();
    });
    this.setupInput();
    this.setupEvents();
    this.refreshCarry();

    this.ctx.quests.start('primeiro_dia');
    this.scene.launch(SCENES.ui);
    // saves antigos: quem já terminou o primeiro dia também ganha a missão nova
    if (this.ctx.quests.status('primeiro_dia') === 'completed') this.startMeetQuest(false);

    cam.fadeIn(500, 29, 20, 16);
    if (!save) {
      this.time.delayedCall(650, () => void this.ctx.dialogue.play(INTRO));
    } else {
      this.time.delayedCall(400, () => toast('Progresso carregado'));
      this.time.delayedCall(700, () => void this.playDayIntro());
    }

    // celular fecha a aba sem avisar: salva ao trocar de app ou sair da página
    const saveNow = () => {
      if (document.visibilityState === 'hidden' && !this.ctx.ended) this.save();
    };
    const saveOnHide = () => {
      if (!this.ctx.ended) this.save();
    };
    document.addEventListener('visibilitychange', saveNow);
    window.addEventListener('pagehide', saveOnHide);
    this.unsubscribers.push(() => {
      document.removeEventListener('visibilitychange', saveNow);
      window.removeEventListener('pagehide', saveOnHide);
    });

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
      use: kb.addKey(K.F),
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
    this.report = new DayReport(this.ctx);
    on(GameEvents.CheckoutClosed, (res: CheckoutResult) => {
      document.body.classList.remove('minigame');
      this.scene.resume();
      this.scene.resume('UIScene');
      this.ctx.dialogue.lockedUntil = performance.now() + 300;
      void this.daily.serveCheckout(res);
    });
    on(GameEvents.PoolClosed, (res: PoolResult) => {
      this.closeMinigame();
      void this.javas.poolResult(res);
    });
    on(GameEvents.KaraokeClosed, (res: KaraokeResult) => {
      this.closeMinigame();
      void this.javas.karaokeResult(res);
    });
    on(GameEvents.PokerClosed, (p: { message: string }) => {
      document.body.classList.remove('minigame');
      this.scene.resume();
      this.scene.resume('UIScene');
      // o E que fechou a mesa não deve virar interação
      this.ctx.dialogue.lockedUntil = performance.now() + 300;
      toast(p.message);
      this.dirty = true;
    });
    on(GameEvents.MoneyChanged, (cents: number) => {
      this.report.onMoney(cents);
      if (cents >= 500) this.playerQuip(0.5);
    });
    on(GameEvents.FriendshipChanged, (c: FriendshipChange) => this.report.onFriendship(c));
    on(GameEvents.WorkdayOver, () => this.grenal.announce());
    on(GameEvents.WorkdayOver, () =>
      toast(
        isFriday(this.ctx.time.day)
          ? '17:00 - Sextou! Saia pela porta da frente pro Javas.'
          : isPartyDay(this.ctx.time.day)
            ? '17:00 - Festa na casa da Anna! Saia pela porta da frente.'
            : '17:00 - Fim do expediente!',
      ),
    );
    on(GameEvents.QuestUpdated, () => (this.dirty = true));
    on(GameEvents.InventoryChanged, () => {
      this.dirty = true;
      this.refreshCarry();
    });
    on(GameEvents.QuestCompleted, (id: QuestId) => {
      toast(`Missão concluída: ${QUESTS[id].title}!`);
      sfx('fanfare');
      this.cameras.main.flash(250, 255, 240, 200);
      if (id === 'primeiro_dia') this.startMeetQuest(true);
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
    const blocked = ctx.dialogue.isOpen || ctx.paused || ctx.ended || ctx.friendsOpen || ctx.phoneOpen || ctx.cutscene || ctx.boardOpen;

    if (blocked) {
      ctx.time.pause('ui');
      this.player.halt();
    } else {
      ctx.time.resume('ui');
      const s = ctx.stats;
      // embalo do café: conta só com o jogo rodando (pausa e conversas não gastam)
      if (this.ctx.coffeeBoostMs > 0 && !blocked) {
        this.ctx.coffeeBoostMs -= delta;
        if (this.ctx.coffeeBoostMs <= 0) toast('O efeito do café passou.', 'icon_cafe');
      }
      const boost = this.ctx.coffeeBoostMs > 0 ? COFFEE_BOOST_SPEED : 1;
      this.player.speedMultiplier = (s.energy <= 0 ? 0.5 : s.isTired ? 0.72 : 1) * this.high.speedFactor * boost;
      const mv = this.readMovement();
      this.player.move(mv);
      if (mv.x || mv.y) {
        this.stepTimer -= delta;
        if (this.stepTimer <= 0) {
          sfx('step');
          this.stepTimer = 280 / this.player.speedMultiplier;
        }
      } else this.stepTimer = 0;
    }

    ctx.time.update(delta);
    this.interactions.update(this.player.probe, this.player.feet, delta, blocked);

    if (!blocked && Phaser.Input.Keyboard.JustDown(this.keys.interact) && performance.now() > ctx.dialogue.lockedUntil) {
      this.player.halt();
      this.interactions.interact();
    }

    if (!blocked && Phaser.Input.Keyboard.JustDown(this.keys.use)) this.useSelectedItem();

    this.quest.update(delta);
    this.daily.update(delta);
    this.calebeSolto.update(delta, blocked || this.away);
    this.calebe.updateWander(delta, blocked);
    this.customers.update(delta, blocked);
    this.light.update(ctx.time.minutes);
    this.titoNap.update(delta, blocked);
    this.high.update(delta);
    this.fantasias.update(delta, blocked || this.away);
    this.javas.update(blocked);
    this.casa.update(blocked);
    this.romance?.update(delta, blocked);
    this.chatter.update(delta, this.player, blocked);
    this.grenal.update();
    this.missoes.update(this.away || this.ctx.ended);
    this.zap.update(delta);
    this.meetTimer -= delta;
    if (this.meetTimer <= 0) {
      this.meetTimer = 500;
      this.updateMeetQuest();
      // dia de festa: o sorteio do amigo secreto já fica pronto (mesmo sem a abertura)
      if (isPartyDay(this.ctx.time.day) && this.ctx.world.flags.amigoDia !== this.ctx.time.day) this.casa.ensureDraw();
    }
    this.bolaoTick += delta;
    if (this.bolaoTick > 1000 && !blocked) {
      this.bolaoTick = 0;
      this.bolao.settle();
    }
    this.gifts.refresh();

    this.saveTimer += delta;
    // salva quando algo muda e, de qualquer jeito, a cada 20 s (relógio, posição)
    if ((this.dirty && !blocked) || (this.saveTimer > AUTOSAVE_MS && !ctx.ended)) {
      this.save();
    }
  }

  /** Minijogo por cima da loja (sinuca, karaokê): pausa tudo até ele fechar. */
  private openMinigame(key: string, data: object): void {
    this.player.halt();
    this.scene.pause();
    this.scene.pause('UIScene');
    document.body.classList.add('minigame');
    this.scene.launch(key, data);
    this.scene.bringToTop(key);
  }

  private closeMinigame(): void {
    document.body.classList.remove('minigame');
    this.scene.resume();
    this.scene.resume('UIScene');
    this.ctx.dialogue.lockedUntil = performance.now() + 300;
    this.dirty = true;
  }

  /** Folha da Vivi com o acessório escolhido (normal ou do Gre-Nal). */
  private lookKey(grenal: boolean): string {
    const acc = ACCESSORIES[Number(this.ctx.world.flags.viviVisual ?? 0)] ?? ACCESSORIES[0];
    return accessorySkin(this, grenal ? 'vivi_grenal' : 'vivi', acc.id);
  }

  /** Armário: escolher o acessório da Vivi. */
  private async openLocker(): Promise<boolean> {
    if (protagonist() !== 'vivi') return false;
    const cur = Number(this.ctx.world.flags.viviVisual ?? 0);
    const pick = await this.ctx.dialogue.choose({
      speaker: 'vivi',
      prompt: 'Meu armário. Vou mudar o visual hoje?',
      options: ['Trocar o acessório', 'Só dar uma olhada'],
      cancel: 1,
    });
    if (pick !== 0) return false;
    const i = await this.ctx.dialogue.choose({
      speaker: 'vivi',
      prompt: 'Qual vai ser?',
      options: [...ACCESSORIES.map((a, k) => (k === cur ? `${a.name} (usando)` : a.name))].slice(0, 7),
      cancel: cur,
    });
    if (i === cur || !ACCESSORIES[i]) return true;
    this.ctx.world.flags.viviVisual = i;
    this.player.setSkin(this.lookKey(isGrenalDay(this.ctx.time.day)));
    sfx('pickup');
    this.dirty = true;
    await this.ctx.dialogue.play([
      { speaker: 'vivi', text: i === 0 ? 'Visual clássico. Nunca erra.' : `${ACCESSORIES[i].name}. Tô linda, admite.`, expression: 'happy' },
    ]);
    return true;
  }

  /** Sexta depois das 17h: a porta da frente leva pro Javas. */
  /** Sexta: escolher a carona (motorista + carro) ou ir a pé. */
  private async goRide(dest: 'javas' | 'anna'): Promise<void> {
    const ctx = this.ctx;
    ctx.cutscene = true;
    this.player.halt();
    const pick = await new Promise<RidePick>((resolve) => {
      EventBus.once(GameEvents.RidePicked, resolve);
      EventBus.emit(GameEvents.RidePick, dest);
    });
    if (pick === null) {
      ctx.cutscene = false;
      return;
    }
    if (pick < 0) {
      ctx.cutscene = false;
      if (dest === 'anna') this.enterCasa();
      else this.enterJavas();
      return;
    }
    const car = CARS[pick];
    const cam = this.cameras.main;
    cam.fadeOut(300, 10, 8, 16);
    await new Promise<void>((r) => cam.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => r()));
    EventBus.emit(GameEvents.RideShow, pick);
    sfx('door');
    await new Promise<void>((r) => this.time.delayedCall(700, () => r()));
    const talk = rideTalk(car, !!ctx.world.flags.titoDating);
    await ctx.dialogue.play(
      dest === 'anna' ? talk.map((l) => ({ ...l, text: l.text.replace(/\bo Javas\b/g, 'a casa da Anna').replace(/\bJavas\b/g, 'casa da Anna') })) : talk,
    );
    // carona rende amizade (uma vez por sexta)
    if (ctx.world.flags.caronaDia !== ctx.time.day) {
      ctx.world.flags.caronaDia = ctx.time.day;
      ctx.world.flags.caronas = Number(ctx.world.flags.caronas ?? 0) + 1;
      for (const id of [car.driver, ...car.passengers]) {
        if (id === protagonist() || !FriendshipSystem.isFriend(id)) continue;
        ctx.friendship.add(id, id === car.driver ? RIDE_POINTS : Math.ceil(RIDE_POINTS / 2));
      }
    }
    EventBus.emit(GameEvents.RideHide);
    if (dest === 'anna') this.casa.enter();
    else this.javas.enter();
    ctx.cutscene = false;
    cam.fadeIn(500, 10, 8, 16);
    this.time.delayedCall(550, () => void ctx.dialogue.play(dest === 'anna' ? PARTY_LINES.arrive : RIDE_ARRIVE));
    this.dirty = true;
  }

  private meetTimer = 0;

  /** Missão "Conheça seus colegas" (depois do primeiro dia). */
  private startMeetQuest(announce: boolean): void {
    const q = this.ctx.quests;
    if (q.status('conhecer_colegas') !== 'inactive') return;
    // a Anna já foi conhecida no primeiro dia
    this.ctx.world.flags.conheceu_anna = true;
    q.start('conhecer_colegas');
    this.updateMeetQuest();
    if (announce) this.time.delayedCall(1600, () => toast(`Nova missão: Conheça seus colegas (0/${COLLEAGUES_TO_MEET})`));
  }

  private updateMeetQuest(): void {
    const q = this.ctx.quests;
    if (q.status('conhecer_colegas') !== 'active') return;
    const me = protagonist();
    const f = this.ctx.world.flags;
    const met = ALL_FRIENDS.filter((id) => id !== me && f[`conheceu_${id}`]).length;
    const now = q.progressOf('conhecer_colegas', 'conhecer');
    if (met > now) q.progress('conhecer_colegas', 'conhecer', met - now);
    if (q.allObjectivesDone('conhecer_colegas')) {
      q.complete('conhecer_colegas');
      this.ctx.stats.addMoney(QUESTS.conhecer_colegas.reward.money * 100);
      this.fx.floatText(this.player.x, this.player.y - 46, '+R$ 30,00', '#c6f28a');
      this.dirty = true;
    }
  }

  /** Festa na casa da Anna (a pé). */
  private enterCasa(): void {
    const cam = this.cameras.main;
    this.ctx.cutscene = true;
    this.player.halt();
    cam.fadeOut(400, 10, 8, 16);
    cam.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.casa.enter();
      this.ctx.cutscene = false;
      cam.fadeIn(500, 10, 8, 16);
      this.time.delayedCall(550, () => void this.ctx.dialogue.play(PARTY_LINES.arrive));
      this.dirty = true;
    });
  }

  /** Fora da loja (Javas ou casa da Anna). */
  private get away(): boolean {
    return this.javas.isActive || this.casa.isActive;
  }

  private enterJavas(): void {
    const cam = this.cameras.main;
    this.ctx.cutscene = true;
    this.player.halt();
    cam.fadeOut(400, 10, 8, 16);
    cam.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.javas.enter();
      this.ctx.cutscene = false;
      cam.fadeIn(500, 10, 8, 16);
      this.time.delayedCall(550, () => void this.ctx.dialogue.play(JAVAS_LINES.arrive));
      this.dirty = true;
    });
  }

  /** Mesa de pôquer da sala de descanso: entrada de R$ 5,00, três colegas sorteados. */
  /** Minijogo do caixa 2 (tarefa da hora do pico). */
  private openCheckout(customers: number): void {
    this.player.halt();
    this.scene.pause();
    this.scene.pause('UIScene');
    document.body.classList.add('minigame');
    this.scene.launch('CheckoutScene', { customers });
    this.scene.bringToTop('CheckoutScene');
  }

  private async openPoker(): Promise<void> {
    const ctx = this.ctx;
    await ctx.dialogue.play(BREAK_LINES.pokerIntro);
    if (!ctx.stats.trySpend(BUY_IN_CENTS)) {
      await ctx.dialogue.play([
        { speaker: 'vivi', text: `A entrada é ${formatMoney(BUY_IN_CENTS)} em fichas. Minha carteira não concorda.`, expression: 'surprised' },
      ]);
      return;
    }
    const pool = POKER_FRIENDS.filter((f) => f.id !== protagonist());
    const opponents: CharacterId[] = [];
    while (opponents.length < 3 && pool.length) opponents.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].id);
    this.player.halt();
    this.scene.pause();
    this.scene.pause('UIScene');
    document.body.classList.add('minigame');
    this.scene.launch('PokerScene', { opponents });
    this.scene.bringToTop('PokerScene');
  }

  /** F: usa o item selecionado (por enquanto, tomar o café para viagem). */
  private useSelectedItem(): void {
    const ctx = this.ctx;
    const item = ctx.inventory.selectedItem;
    if (!item) {
      toast('Nada selecionado. Use 1-6 ou a rodinha do mouse.');
      return;
    }
    if (item === 'cafe_viagem') {
      ctx.inventory.remove('cafe_viagem');
      const full = ctx.stats.energy >= MAX_ENERGY;
      ctx.stats.changeEnergy(COFFEE_TO_GO_ENERGY);
      sfx('slurp');
      this.fx.floatText(this.player.x, this.player.y - 46, full ? '+velocidade!' : `+${COFFEE_TO_GO_ENERGY} energia`, '#c6f28a');
      ctx.coffeeBoost();
      return;
    }
    if (item === 'maconha') {
      void this.smoke();
      return;
    }
    const def = ITEMS[item];
    toast(def.kind === 'gift' ? `${def.name}: fale com alguém para entregar.` : `Não dá pra usar ${def.name.toLowerCase()} assim.`, def.icon);
  }

  /** Usar a maconha do achados e perdidos: tela esquisita por alguns segundos. */
  private async smoke(): Promise<void> {
    const ctx = this.ctx;
    if (this.high.isActive) {
      toast('Calma... ainda tá batendo.');
      return;
    }
    ctx.inventory.remove('maconha');
    ctx.world.flags.smokedDay = ctx.time.day; // o mural de fofocas fica sabendo
    const lines: DialogueLine[] = [
      { speaker: 'narrador', text: 'Vivi se esconde atrás da prateleira e dá um tapinha rápido.' },
      { speaker: 'vivi', text: 'Ninguém viu. Ninguém viu. Ninguém...', expression: 'surprised' },
      { speaker: 'vivi', text: '...por que o chão tá mais bonito?', expression: 'love' },
    ];
    if (protagonist() === 'dorval') lines.push({ speaker: 'vivi', text: 'Que aura da porra.', expression: 'happy' });
    await ctx.dialogue.play(lines);
    this.high.start();
    this.dirty = true;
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
      protagonist: protagonist(),
      day: c.time.day,
      minutes: c.time.minutes,
      energy: c.stats.energy,
      moneyCents: c.stats.moneyCents,
      inventory: c.inventory.serialize(),
      quests: c.quests.serialize(),
      friendship: c.friendship.serialize(),
      daily: c.daily.serialize(),
      world: structuredClone(c.world),
      player: this.javas?.isActive || this.casa?.isActive ? this.spawnPoint() : { x: Math.round(this.player.x), y: Math.round(this.player.y), facing: this.player.facing },
    };
  }

  save(): void {
    SaveSystem.save(this.snapshot());
    this.dirty = false;
    this.saveTimer = 0;
  }

  private endDay(): void {
    const c = this.ctx;
    this.bolao.settle(true);
    this.calebeSolto.reset();
    c.ended = true;
    EventBus.emit(GameEvents.EndOfDay, this.report.build());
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
      // a abertura do dia (sexta, festa, Gre-Nal, briga...) tem que tocar de novo
      c.world.flags.dayIntroShown = false;
      this.daily.ensureToday();
      this.customers.reset();
      this.report.ensureDay();
      if (this.away) {
        this.javas.leave();
        this.casa.leave();
        cam.setBounds(0, 0, this.world.widthPx, this.world.heightPx);
      }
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
    ]);
    const intro = this.daily.introLines();
    if (intro) await c.dialogue.play(intro);
    if (isFriday(c.time.day)) await c.dialogue.play(JAVAS_LINES.fridayIntro);
    if (isPartyDay(c.time.day)) await c.dialogue.play([...PARTY_LINES.intro(partyEdition(c.time.day)), ...this.casa.drawLines()]);
    if (isGrenalDay(c.time.day)) await c.dialogue.play(GRENAL_LINES.intro(c.time.day));
    const fight = fightForDay(c.time.day);
    if (fight) await c.dialogue.play(fightIntro(fight, CHARACTERS[fight.a].name, CHARACTERS[fight.b].name));
  }

  /** Coração flutuante sobre o colega quando a amizade sobe. */
  private onFriendship(c: FriendshipChange): void {
    this.dirty = true;
    if (c.gained <= 0) return;
    if (c.id === 'bruna') maybeHintBouquet(this.ctx);
    if (c.heartUp) this.playerQuip();
    const npc = this.javas.isActive ? this.javas.npc(c.id) : this.casa.isActive ? this.casa.npc(c.id) : this.npcs.get(c.id);
    if (!npc) return;
    this.fx.heart(npc.x, talkerTop(npc) - 2, c.heartUp);
    sfx(c.heartUp ? 'heartUp' : 'heart');
  }

  private lastQuip = 0;
  /** O Dorval jogador solta o bordão em momentos bons (com intervalo). */
  private playerQuip(chance = 0.6): void {
    if (protagonist() !== 'dorval') return;
    const now = performance.now();
    if (now - this.lastQuip < 15000 || Math.random() > chance) return;
    this.lastQuip = now;
    this.time.delayedCall(500, () =>
      this.fx.floatText(this.player.x, this.player.y - 54, 'Que aura da porra!', '#fff2b0'),
    );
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
