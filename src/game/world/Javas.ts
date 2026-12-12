import Phaser from 'phaser';
import { TILE } from '../constants';
import { CHARACTERS, type CharacterId } from '../data/characters';
import type { DialogueLine } from '../data/dialogues';
import {
  CHAIR_ENERGY,
  CHOPE_ENERGY,
  CHOPE_PRICE,
  FRITAS_ENERGY,
  FRITAS_PRICE,
  JAVAS_ARRIVE,
  JAVAS_CLOSE,
  JAVAS_COLS,
  JAVAS_GUESTS,
  JAVAS_LINES,
  JAVAS_MARGIN,
  JAVAS_ROWS,
  JAVAS_SOLIDS,
  JAVAS_TALK,
  JAVAS_TALK_POINTS,
  POOL_BET,
  POOL_OPPONENT,
} from '../data/javas';
import { NPC } from '../entities/NPC';
import { applyCostume } from '../data/costumes';
import type { Player } from '../entities/Player';
import { toast } from '../events';
import type { GameContext } from '../GameContext';
import { protagonist } from '../protagonist';
import { FriendshipSystem } from '../systems/FriendshipSystem';
import type { InteractionSystem } from '../systems/InteractionSystem';
import { formatMoney } from '../systems/StatsSystem';
import { sfx } from '../audio/AudioEngine';
import type { WorldFx } from './WorldFx';
import { talkerTop } from './SocialTalk';

export interface JavasDeps {
  scene: Phaser.Scene;
  ctx: GameContext;
  player: Player;
  interactions: InteractionSystem;
  fx: WorldFx;
  /** Canto superior esquerdo da imagem do Javas no mundo (px). */
  originX: number;
  originY: number;
  onLeave: () => void;
  requestSave: () => void;
}

/**
 * O Javas fica no mesmo mundo da loja, longe dela (a câmera nunca mostra os
 * dois juntos). Entrar = teleporte com fade; sair = encerrar a noite.
 */
export class Javas {
  readonly widthPx: number;
  readonly heightPx: number;
  private active = false;
  private npcs = new Map<CharacterId, NPC>();
  private colliders: Phaser.Physics.Arcade.Collider[] = [];
  private closing = false;

  constructor(private readonly d: JavasDeps) {
    const { scene, originX: ox, originY: oy } = d;
    this.widthPx = (JAVAS_COLS + JAVAS_MARGIN * 2) * TILE;
    this.heightPx = (JAVAS_ROWS + JAVAS_MARGIN * 2 + 1) * TILE;

    scene.add.image(ox, oy, 'javas_bg').setOrigin(0).setDepth(-1000);
    // noite: escurece tudo (inclusive as pessoas) e soma a luz quente das lâmpadas
    scene.add
      .rectangle(ox, oy, this.widthPx, this.heightPx, 0x8080a8, 1)
      .setOrigin(0)
      .setDepth(90000)
      .setBlendMode(Phaser.BlendModes.MULTIPLY);
    scene.add.image(ox, oy, 'javas_glow').setOrigin(0).setDepth(90001).setBlendMode(Phaser.BlendModes.ADD);
    scene.add.image(ox, oy, 'javas_lights').setOrigin(0).setDepth(90002);

    // paredes, adega e móveis
    const solids = scene.physics.add.staticGroup();
    const wall = (x: number, y: number, w: number, h: number) => {
      const z = scene.add.zone(x + w / 2, y + h / 2, w, h);
      solids.add(z);
    };
    const tx = (c: number) => ox + (c + JAVAS_MARGIN) * TILE;
    const ty = (r: number) => oy + (r + JAVAS_MARGIN) * TILE;
    const T = TILE;
    wall(tx(-1), ty(-2), T, ty(18) - ty(-2)); // lado esquerdo
    wall(tx(27), ty(-2), T, ty(18) - ty(-2)); // lado direito
    wall(tx(0), ty(-1), 9 * T, T + 4); // muro preto da esquerda
    wall(tx(17), ty(-2), 10 * T, 2 * T + 4); // muro preto da direita
    wall(tx(9), ty(-2), 8 * T, ty(11) - ty(-2) - 2); // a adega (balcão incluso)
    wall(tx(-1), ty(17), 29 * T, T); // calçada: sai pelo aviso, não andando
    for (const [x, y, w, h] of JAVAS_SOLIDS) wall(tx(x), ty(y), w * T, h * T);
    this.colliders.push(scene.physics.add.collider(d.player, solids));

    this.registerSpots(tx, ty);
  }

  get isActive(): boolean {
    return this.active;
  }

  /** Limites (px do mundo) para câmera. */
  get bounds(): Phaser.Geom.Rectangle {
    return new Phaser.Geom.Rectangle(this.d.originX, this.d.originY, this.widthPx, this.heightPx);
  }

  npc(id: CharacterId): NPC | undefined {
    return this.npcs.get(id);
  }

  private tilePos(x: number, y: number): { x: number; y: number } {
    return {
      x: this.d.originX + (x + JAVAS_MARGIN) * TILE + TILE / 2,
      y: this.d.originY + (y + JAVAS_MARGIN + 1) * TILE - 2,
    };
  }

  /** Teleporta o jogador para o Javas e chama a galera. */
  enter(): void {
    const { scene, player } = this.d;
    this.active = true;
    this.closing = false;
    const me = protagonist();
    for (const g of JAVAS_GUESTS) {
      // quem joga não aparece como NPC; o Dorval jogador vê a Vivi no lugar dele
      const id = g.id;
      if (id === me) continue;
      const p = this.tilePos(g.x, g.y);
      const n = new NPC(scene, p.x, p.y, id);
      if (id === 'fantasias') n.setSkin(applyCostume(this.d.ctx.time.day).key);
      n.face(g.face);
      this.colliders.push(scene.physics.add.collider(player, n.collider));
      this.npcs.set(id, n);
      this.registerTalk(n);
    }
    if (me === 'dorval') {
      const p = this.tilePos(19, 10);
      const n = new NPC(scene, p.x, p.y, 'vivi');
      n.face('right');
      this.colliders.push(scene.physics.add.collider(player, n.collider));
      this.npcs.set('vivi', n);
      this.registerTalk(n);
    }
    const a = this.tilePos(JAVAS_ARRIVE.x, JAVAS_ARRIVE.y);
    player.setPosition(a.x, a.y);
    player.body.reset(a.x, a.y);
    player.face('up');
    const cam = scene.cameras.main;
    const b = this.bounds;
    cam.setBounds(b.x, b.y, b.width, b.height);
    this.d.ctx.world.flags.javasNights = Number(this.d.ctx.world.flags.javasNights ?? 0) + 1;
    this.d.ctx.world.flags.javasDay = this.d.ctx.time.day;
  }

  /** Tira a galera do Javas (a noite acabou). */
  leave(): void {
    if (!this.active) return;
    this.active = false;
    for (const [id, n] of this.npcs) {
      this.d.interactions.unregister(`javas_${id}`);
      n.collider.destroy();
      n.destroy();
    }
    this.npcs.clear();
    // os colisores de NPC saem junto; o das paredes fica (índice 0)
    this.colliders.splice(1).forEach((c) => c.destroy());
  }

  /** 23:00: o bar fecha e a noite acaba. */
  update(blocked: boolean): void {
    if (!this.active || this.closing || blocked) return;
    if (this.d.ctx.time.minutes >= JAVAS_CLOSE) {
      this.closing = true;
      void this.d.ctx.dialogue.play(JAVAS_LINES.closing).then(() => this.d.onLeave());
    }
  }

  private registerTalk(n: NPC): void {
    const { interactions } = this.d;
    const id = n.characterId;
    interactions.register({
      id: `javas_${id}`,
      area: n.area,
      label: () => `Conversar com ${CHARACTERS[id].name}`,
      anchor: () => ({ x: n.x, y: talkerTop(n) - 1 }),
      enabled: () => this.active,
      priority: 1,
      onInteract: () => void this.talk(n),
    });
  }

  private async talk(n: NPC): Promise<void> {
    const { ctx, player } = this.d;
    const id = n.characterId;
    n.startTalk(player);
    player.faceTowards(n.x, n.y);
    const all = JAVAS_TALK[id] ?? [[{ speaker: id, text: 'Sexta no Javas é outra coisa, né?', expression: 'happy' }]];
    const key = `javasTalk_${id}`;
    const i = Number(ctx.world.flags[key] ?? 0);
    ctx.world.flags[key] = (i + 1) % all.length;
    await ctx.dialogue.play(all[i % all.length]);
    n.endTalk();
    // primeira conversa da noite com cada um rende amizade
    const night = `javasMet_${id}`;
    if (FriendshipSystem.isFriend(id) && ctx.world.flags[night] !== ctx.time.day) {
      ctx.world.flags[night] = ctx.time.day;
      ctx.friendship.add(id, JAVAS_TALK_POINTS);
    }
    this.d.requestSave();
  }

  private registerSpots(tx: (c: number) => number, ty: (r: number) => number): void {
    const { interactions } = this.d;
    const on = () => this.active;
    const T = TILE;
    const spot = (id: string, x: number, y: number, w: number, h: number, label: () => string, fn: () => Promise<void>, ax?: number, ay?: number) =>
      interactions.register({
        id,
        area: new Phaser.Geom.Rectangle(x, y, w, h),
        label,
        anchor: () => ({ x: ax ?? x + w / 2, y: ay ?? y - 6 }),
        enabled: on,
        onInteract: () => void fn(),
      });
    // balcão: metade esquerda chope, metade direita porção
    const counterY = ty(11) - 6;
    spot('javas_chope', tx(9) + 14, counterY, 4 * T - 14, 6, () => `Pedir um chope (${formatMoney(CHOPE_PRICE)})`, () => this.buy('chope'), undefined, ty(11) - 30);
    spot('javas_fritas', tx(13), counterY, 4 * T - 14, 6, () => `Pedir porção de fritas (${formatMoney(FRITAS_PRICE)})`, () => this.buy('fritas'), undefined, ty(11) - 30);
    // sinucas
    const pools: [number, number][] = [
      [4.75, 0],
      [9.1, 1],
    ];
    for (const [row, i] of pools) {
      spot(`javas_sinuca_${i}`, tx(22.1), ty(row), 3.85 * T, 2.05 * T, () => 'Jogar sinuca', () => this.pool(i));
    }
    // rodas de cadeiras de praia
    for (const row of [3.2, 10.2]) {
      spot(`javas_cadeira_${row}`, tx(2.3), ty(row), 3.4 * T, 2.9 * T, () => 'Sentar na cadeira de praia', () => this.sit());
    }
    // sair pela calçada
    spot('javas_sair', tx(9), ty(17) - 4, 8 * T, 4, () => 'Ir pra casa (encerrar a noite)', () => this.goHome(), undefined, ty(17) - 26);
  }

  private async buy(what: 'chope' | 'fritas'): Promise<void> {
    const { ctx, player, fx } = this.d;
    const price = what === 'chope' ? CHOPE_PRICE : FRITAS_PRICE;
    if (!ctx.stats.trySpend(price)) {
      await ctx.dialogue.play(JAVAS_LINES.noMoney);
      return;
    }
    const gain = what === 'chope' ? CHOPE_ENERGY : FRITAS_ENERGY;
    ctx.stats.changeEnergy(gain);
    sfx(what === 'chope' ? 'slurp' : 'munch');
    fx.floatText(player.x, player.y - 46, `+${gain} energia`, '#c6f28a');
    if (what === 'fritas') {
      await ctx.dialogue.play(JAVAS_LINES.fritas);
    } else {
      const key = `javasChopes_${ctx.time.day}`;
      const n = Number(ctx.world.flags[key] ?? 0) + 1;
      ctx.world.flags[key] = n;
      if (n >= 4) {
        fx.floatText(player.x, player.y - 58, 'hic!', '#ffd8a0');
        await ctx.dialogue.play(JAVAS_LINES.chopeTipsy);
      } else await ctx.dialogue.play(JAVAS_LINES.chope[(n - 1) % JAVAS_LINES.chope.length]);
    }
    this.d.requestSave();
  }

  private async sit(): Promise<void> {
    const { ctx, player, fx } = this.d;
    ctx.stats.changeEnergy(CHAIR_ENERGY);
    fx.floatText(player.x, player.y - 46, `+${CHAIR_ENERGY} energia`, '#c6f28a');
    const key = 'javasSit';
    const i = Number(ctx.world.flags[key] ?? 0);
    ctx.world.flags[key] = (i + 1) % JAVAS_LINES.chair.length;
    await ctx.dialogue.play(JAVAS_LINES.chair[i % JAVAS_LINES.chair.length]);
  }

  /** Uma partida por mesa, por noite: valendo R$ 5 contra quem estiver ali. */
  private async pool(table: number): Promise<void> {
    const { ctx, player, fx } = this.d;
    const key = `javasPool${table}`;
    if (ctx.world.flags[key] === ctx.time.day) {
      await ctx.dialogue.play(JAVAS_LINES.poolDone);
      return;
    }
    ctx.world.flags[key] = ctx.time.day;
    const oppId = POOL_OPPONENT[table];
    const opp = this.npcs.get(oppId);
    const name = CHARACTERS[oppId].name;
    const canBet = ctx.stats.moneyCents >= POOL_BET;
    opp?.startTalk(player);
    const intro: DialogueLine[] = opp
      ? [{ speaker: oppId, text: canBet ? 'Valendo cinco conto? Arruma o triângulo aí.' : 'Sem aposta? Tá bom, vale a honra.', expression: 'happy' }]
      : [];
    if (!canBet) intro.push(...JAVAS_LINES.poolFree);
    await ctx.dialogue.play(intro);
    const won = Math.random() < 0.5;
    if (canBet) {
      if (won) ctx.stats.addMoney(POOL_BET);
      else ctx.stats.trySpend(POOL_BET);
      sfx('coin');
      fx.floatText(player.x, player.y - 46, `${won ? '+' : '-'}${formatMoney(POOL_BET)}`, won ? '#c6f28a' : '#ff9a8a');
    }
    await ctx.dialogue.play(won ? JAVAS_LINES.poolWin(name) : JAVAS_LINES.poolLose(name));
    opp?.endTalk();
    if (opp && FriendshipSystem.isFriend(oppId)) ctx.friendship.add(oppId, 6);
    if (won) toast('Ganhou na sinuca!');
    this.d.requestSave();
  }

  private async goHome(): Promise<void> {
    await this.d.ctx.dialogue.play(JAVAS_LINES.leave);
    sfx('door');
    this.d.onLeave();
  }
}
