import Phaser from 'phaser';
import { TILE } from '../constants';
import { DIALOGUES, type DialogueLine } from '../data/dialogues';
import { boxItemFor, ITEMS, MAX_BOXES_CARRIED, PRODUCTS, type ProductId } from '../data/items';
import { STORE_AISLE_ROWS } from '../data/map';
import type { NPC } from '../entities/NPC';
import type { Player } from '../entities/Player';
import { toast } from '../events';
import type { GameContext } from '../GameContext';
import type { InteractionSystem } from '../systems/InteractionSystem';
import type { World, WorldObject } from '../world/WorldBuilder';
import type { WorldFx } from '../world/WorldFx';
import { socialTalk, talkLabel } from '../world/SocialTalk';
import { FRIENDSHIP_GAIN } from '../data/friendship';

const QUEST = 'primeiro_dia' as const;

export interface QuestDeps {
  scene: Phaser.Scene;
  ctx: GameContext;
  world: World;
  player: Player;
  anna: NPC;
  interactions: InteractionSystem;
  fx: WorldFx;
  requestSave: () => void;
}

const ENERGY_PICK_BOX = -3;
const ENERGY_STOCK_SHELF = -5;
const REWARD_CENTS = 5000;

/**
 * Lógica da missão "Primeiro dia de trabalho": conversa com a Anna,
 * caixas do estoque, prateleiras vazias e marcadores de objetivo.
 */
export class FirstDayController {
  private arrows: Phaser.GameObjects.Image[] = [];
  private t = 0;

  constructor(private readonly d: QuestDeps) {
    this.registerAnna();
    for (const obj of d.world.objects.values()) {
      if (obj.def.type === 'questBox') this.registerBox(obj);
      if (obj.def.type === 'shelf' && obj.def.questTarget) this.registerTargetShelf(obj);
    }
  }

  // ------------------------------------------------------------ Anna

  private registerAnna(): void {
    const { anna, interactions } = this.d;
    interactions.register({
      id: 'anna',
      area: anna.area,
      label: () => (this.hasPriorityTalk() ? 'Conversar com Anna' : talkLabel(this.d.ctx, 'anna', 'Conversar com Anna')),
      anchor: () => ({ x: anna.x, y: anna.y - anna.displayHeight - 1 }),
      onInteract: () =>
        void socialTalk({ ctx: this.d.ctx, npc: anna, player: this.d.player }, () => this.talkToAnna(), this.hasPriorityTalk()),
    });
  }

  /** A conversa com a Anna tem algo da missão que não pode esperar. */
  private hasPriorityTalk(): boolean {
    const q = this.d.ctx.quests;
    return (q.status(QUEST) === 'active' && !q.isDone(QUEST, 'falar_anna')) || q.isAvailable(QUEST, 'voltar_anna');
  }

  private async talkToAnna(): Promise<void> {
    const { ctx, anna, player, fx } = this.d;
    const q = ctx.quests;
    anna.startTalk(player);
    player.faceTowards(anna.x, anna.y);

    if (q.status(QUEST) === 'active' && !q.isDone(QUEST, 'falar_anna')) {
      await ctx.dialogue.play(DIALOGUES.annaIntro);
      q.progress(QUEST, 'falar_anna');
      if (!ctx.inventory.has('lista')) ctx.inventory.add('lista');
      q.progress(QUEST, 'receber_lista');
      toast('Recebeu: Lista de produtos', 'icon_lista');
    } else if (q.isAvailable(QUEST, 'voltar_anna')) {
      await ctx.dialogue.play(DIALOGUES.annaComplete);
      q.progress(QUEST, 'voltar_anna');
      q.complete(QUEST);
      ctx.inventory.remove('lista');
      // ajudar na missão aproxima a Vivi da Anna e do Dorval (que separou as caixas)
      ctx.friendship.add('anna', FRIENDSHIP_GAIN.questHelp);
      ctx.friendship.add('dorval', FRIENDSHIP_GAIN.questHelp / 2);
      ctx.stats.addMoney(REWARD_CENTS);
      fx.sparkles(player.x, player.y - 30, 12);
      fx.floatText(player.x, player.y - 46, '+R$ 50,00');
      await ctx.dialogue.play([
        { speaker: 'anna', text: 'Ah, e aproveita pra dar um oi pro pessoal. Tem um monte de gente aqui que você nem conheceu ainda.', expression: 'happy' },
      ]);
    } else if (q.status(QUEST) === 'active') {
      await ctx.dialogue.play(this.annaHint());
    } else {
      const idle = DIALOGUES.annaIdle;
      const i = Number(ctx.world.flags.annaIdle ?? 0);
      ctx.world.flags.annaIdle = (i + 1) % idle.length;
      await ctx.dialogue.play(idle[i % idle.length]);
    }
    anna.endTalk();
    this.d.requestSave();
  }

  private annaHint(): DialogueLine[] {
    const { ctx } = this.d;
    if (this.carriedBoxes() > 0) return DIALOGUES.annaHintCarrying;
    if (ctx.quests.progressOf(QUEST, 'pegar_caixas') === 0) return DIALOGUES.annaHintNoBoxes;
    return DIALOGUES.annaHintAlmost;
  }

  // ----------------------------------------------------------- caixas

  private registerBox(obj: WorldObject): void {
    const product = obj.def.product as ProductId;
    this.d.interactions.register({
      id: obj.def.id,
      area: obj.area,
      label: () => `Pegar caixa de ${PRODUCTS[product].name.toLowerCase()}`,
      anchor: () => ({ x: obj.sprite.x, y: obj.sprite.y - obj.sprite.height }),
      onInteract: () => void this.takeBox(obj, product),
    });
  }

  private async takeBox(obj: WorldObject, product: ProductId): Promise<void> {
    const { ctx, world, interactions, fx } = this.d;
    if (!ctx.quests.isAvailable(QUEST, 'pegar_caixas')) {
      await ctx.dialogue.play(DIALOGUES.boxBeforeList);
      return;
    }
    if (this.carriedBoxes() >= MAX_BOXES_CARRIED) {
      await ctx.dialogue.play(DIALOGUES.boxHandsFull);
      return;
    }
    const item = boxItemFor(product);
    if (!item || !ctx.inventory.add(item)) {
      toast('Inventário cheio!');
      return;
    }
    // remove a caixa do mundo
    fx.sparkles(obj.sprite.x, obj.sprite.y - 12, 6);
    obj.sprite.destroy();
    if (obj.collider) {
      world.solids.remove(obj.collider, true, true);
    }
    world.objects.delete(obj.def.id);
    interactions.unregister(obj.def.id);
    ctx.world.takenBoxes.push(obj.def.id);

    ctx.stats.changeEnergy(ENERGY_PICK_BOX);
    ctx.quests.progress(QUEST, 'pegar_caixas');
    toast(`Pegou: ${ITEMS[item].name}`, ITEMS[item].icon);
    this.d.requestSave();
  }

  // ------------------------------------------------------- prateleiras

  private registerTargetShelf(obj: WorldObject): void {
    const product = obj.def.product as ProductId;
    const name = PRODUCTS[product].name.toLowerCase();
    this.d.interactions.register({
      id: obj.def.id,
      area: obj.area,
      label: () => {
        if (this.isStocked(obj)) return 'Examinar prateleira';
        const item = boxItemFor(product);
        if (item && this.d.ctx.inventory.has(item)) return `Abastecer prateleira de ${name}`;
        return `Prateleira vazia (${name})`;
      },
      anchor: () => ({ x: obj.sprite.x, y: obj.sprite.y - obj.sprite.height }),
      onInteract: () => void this.useShelf(obj, product),
    });
  }

  private isStocked(obj: WorldObject): boolean {
    return this.d.ctx.world.stockedShelves.includes(obj.def.id);
  }

  private async useShelf(obj: WorldObject, product: ProductId): Promise<void> {
    const { ctx, fx, player } = this.d;
    const name = PRODUCTS[product].name.toLowerCase();
    if (this.isStocked(obj)) {
      await ctx.dialogue.play(DIALOGUES.shelfDone);
      return;
    }
    if (!ctx.quests.isAvailable(QUEST, 'abastecer')) {
      await ctx.dialogue.play(DIALOGUES.shelfBeforeList);
      return;
    }
    const item = boxItemFor(product);
    if (item && ctx.inventory.has(item)) {
      ctx.inventory.remove(item);
      ctx.world.stockedShelves.push(obj.def.id);
      obj.sprite.setTexture(`shelf_${product}`);
      fx.bump(obj.sprite);
      fx.sparkles(obj.sprite.x, obj.sprite.y - 22, 10);
      fx.floatText(player.x, player.y - 46, `${PRODUCTS[product].name} reposto!`);
      ctx.stats.changeEnergy(ENERGY_STOCK_SHELF);
      // garante o objetivo de "levar" mesmo se o jogador for muito rápido
      ctx.quests.progress(QUEST, 'levar_produtos');
      ctx.quests.progress(QUEST, 'abastecer');
      if (ctx.quests.isAvailable(QUEST, 'voltar_anna')) {
        toast('Todas as prateleiras abastecidas! Volte até a Anna.');
      }
      this.d.requestSave();
      return;
    }
    const carried = ctx.inventory.items().find((i) => i.kind === 'box');
    if (carried?.product) {
      await ctx.dialogue.play(DIALOGUES.wrongProduct(PRODUCTS[carried.product].name.toLowerCase(), name));
    } else {
      await ctx.dialogue.play(DIALOGUES.needProduct(name));
    }
  }

  // ---------------------------------------------------------- update

  private carriedBoxes(): number {
    return this.d.ctx.inventory.count((i) => i.kind === 'box');
  }

  update(delta: number): void {
    const { ctx, player } = this.d;
    this.t += delta;

    // Objetivo "levar os produtos": entrar nos corredores carregando caixa.
    if (ctx.quests.isAvailable(QUEST, 'levar_produtos') && this.carriedBoxes() > 0) {
      const row = Math.floor(player.feet.y / TILE);
      if (row >= STORE_AISLE_ROWS.from && row <= STORE_AISLE_ROWS.to) {
        ctx.quests.progress(QUEST, 'levar_produtos');
        this.d.requestSave();
      }
    }

    this.updateMarkers();
  }

  /** Setas amarelas sobre os alvos do objetivo atual. */
  private updateMarkers(): void {
    const targets = this.markerTargets();
    while (this.arrows.length < targets.length) {
      this.arrows.push(this.d.scene.add.image(0, 0, 'ui_arrow').setOrigin(0.5, 1).setDepth(99000));
    }
    const bob = Math.round(Math.sin(this.t / 220) * 2);
    this.arrows.forEach((a, i) => {
      const tgt = targets[i];
      a.setVisible(!!tgt && !this.d.ctx.dialogue.isOpen);
      if (tgt) a.setPosition(Math.round(tgt.x), Math.round(tgt.y - 14 + bob));
    });
  }

  private markerTargets(): { x: number; y: number }[] {
    const { ctx, anna, world } = this.d;
    const q = ctx.quests;
    if (q.status(QUEST) !== 'active') return [];
    const annaTop = { x: anna.x, y: anna.y - anna.displayHeight };
    if (!q.isDone(QUEST, 'falar_anna') || q.isAvailable(QUEST, 'voltar_anna')) return [annaTop];

    const out: { x: number; y: number }[] = [];
    const carried = ctx.inventory.items().filter((i) => i.kind === 'box').map((i) => i.product);
    for (const obj of world.objects.values()) {
      const top = { x: obj.sprite.x, y: obj.sprite.y - obj.sprite.height };
      if (obj.def.type === 'shelf' && obj.def.questTarget && !this.isStocked(obj) && carried.includes(obj.def.product)) {
        out.push(top);
      }
      if (obj.def.type === 'questBox' && carried.length < MAX_BOXES_CARRIED && carried.length === 0) {
        out.push(top);
      }
    }
    return out;
  }
}
