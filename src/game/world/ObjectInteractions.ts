import { isPartyDay } from '../data/festa';
import { isFriday, JAVAS_LINES } from '../data/javas';
import { gossipFor } from '../data/gossip';
import { makeTexture } from '../art/Painter';
import { EventBus, GameEvents } from '../events';
import Phaser from 'phaser';
import { DIALOGUES, type DialogueLine } from '../data/dialogues';
import { ITEMS, PRODUCTS, type ItemId, type ProductId } from '../data/items';
import type { MapObjectType } from '../data/map';
import type { Player } from '../entities/Player';
import type { GameContext } from '../GameContext';
import { toast } from '../events';
import type { InteractionSystem } from '../systems/InteractionSystem';
import { formatMoney, MAX_ENERGY } from '../systems/StatsSystem';
import type { World, WorldObject } from './WorldBuilder';
import type { WorldFx } from './WorldFx';
import type { GiftEffects } from './GiftEffects';
import { sfx } from '../audio/AudioEngine';
import { BREAK_LINES } from '../data/breakRoom';
import { BOUQUET_PRICE } from '../data/dating';

const COFFEE_PRICE = 250;
const COFFEE_ENERGY = 35;
const THERMOS_PRICE = 150;
const BREAD_PRICE = 200;
const BREAD_ENERGY = 15;
const BONE_PRICE = 100;
const CIGAR_PRICE = 500;
const TOY_PRICE = 300;
const SKETCH_PRICE = 400;
const GUITAR_PRICE = 4000;
const KIWI_PRICE = 200;
const MUG_PRICE = 600;

interface FlavorDef {
  label: string;
  lines: () => readonly DialogueLine[];
}

let cartIndex = 0;

/** Objetos que só rendem um comentário da Vivi. */
const FLAVOR: Partial<Record<MapObjectType, FlavorDef>> = {
  rack: { label: 'Examinar estante', lines: () => DIALOGUES.rackFlavor },
  pallet: { label: 'Examinar palete', lines: () => DIALOGUES.palletFlavor },
  cart: {
    label: 'Examinar carrinho',
    lines: () => DIALOGUES.cartFlavor[cartIndex++ % DIALOGUES.cartFlavor.length],
  },
  checkout: { label: 'Examinar caixa registradora', lines: () => DIALOGUES.checkoutFlavor },
  wetSign: { label: 'Ler placa', lines: () => DIALOGUES.wetSignFlavor },
  canPyramid: { label: 'Examinar pirâmide de latas', lines: () => DIALOGUES.pyramidFlavor },
  promo: { label: 'Ler placa de oferta', lines: () => DIALOGUES.promoFlavor },
  micStand: { label: 'Examinar microfone', lines: () => DIALOGUES.micFlavor },
  cardBooth: { label: 'Ler o estande do cartão', lines: () => DIALOGUES.cardBoothFlavor },
  breadRack: { label: 'Olhar os pães', lines: () => DIALOGUES.breadFlavor },
  cakeCase: { label: 'Olhar os bolos', lines: () => DIALOGUES.cakeFlavor },
  meatFridge: { label: 'Olhar a geladeira', lines: () => DIALOGUES.fridgeFlavor },
  managerDoor: { label: 'Porta da gerência', lines: () => DIALOGUES.managerDoor },
  noticeBoard: { label: 'Ler mural de avisos', lines: () => DIALOGUES.noticeBoard },
  timeClock: { label: 'Relógio de ponto', lines: () => DIALOGUES.timeClock },
  wallClock: { label: 'Olhar o relógio', lines: () => DIALOGUES.wallClock },
};

export interface WorldInteractionDeps {
  ctx: GameContext;
  world: World;
  player: Player;
  interactions: InteractionSystem;
  fx: WorldFx;
  onEndDay: () => void;
  /** Armário: trocar o visual da Vivi (só quando ela é a protagonista). */
  onLocker?: () => Promise<boolean>;
  /** Sexta depois das 17h: vai pro Javas em vez de ir pra casa. */
  onJavas?: () => void;
  onParty?: () => void;
  gifts: GiftEffects;
  /** Sentar na mesa de pôquer da sala de descanso. */
  onPoker: () => void;
}

/** Registra as interações genéricas (comentários, café, porta de saída). */
export function registerWorldInteractions(d: WorldInteractionDeps): void {
  for (const obj of d.world.objects.values()) {
    const def = obj.def;
    const anchor = () => anchorOf(obj);

    // mural de fofocas: bilhetes novos todo dia, com "!" enquanto não for lido
    if (def.type === 'noticeBoard') {
      const scene = obj.sprite.scene;
      makeTexture(scene, 'notice_new', 14, 12, (p) => {
        // balãozinho de fofoca com "..."
        p.rect(0, 0, 14, 9, '#2a1a12');
        p.rect(1, 1, 12, 7, '#ffd6e8');
        p.rect(3, 4, 2, 2, '#8a2a1e');
        p.rect(6, 4, 2, 2, '#8a2a1e');
        p.rect(9, 4, 2, 2, '#8a2a1e');
        p.rect(3, 9, 3, 1, '#2a1a12');
        p.rect(3, 10, 2, 1, '#2a1a12');
        p.rect(3, 11, 1, 1, '#2a1a12');
        p.rect(4, 9, 1, 1, '#ffd6e8');
      });
      const top = obj.sprite.y - obj.sprite.displayHeight;
      const badge = scene.add.image(obj.sprite.x, top + 2, 'notice_new').setOrigin(0.5, 1).setDepth(49000);
      scene.tweens.add({ targets: badge, y: top - 1, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      const sync = () => badge.setVisible(d.ctx.world.flags.gossipReadDay !== d.ctx.time.day);
      sync();
      scene.events.on(Phaser.Scenes.Events.UPDATE, sync);
      scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, sync));
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () => (d.ctx.world.flags.gossipReadDay === d.ctx.time.day ? 'Ler mural de avisos' : 'Ler mural de avisos (novo!)'),
        anchor,
        onInteract: () => {
          d.ctx.world.flags.gossipReadDay = d.ctx.time.day;
          sfx('paper');
          EventBus.emit(GameEvents.OpenNotice, { notes: gossipFor(d.ctx), day: d.ctx.time.day });
        },
      });
      continue;
    }

    if (def.type === 'shelf' && !def.questTarget) {
      const product = def.product as ProductId;
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () => `Examinar ${PRODUCTS[product].name.toLowerCase()}`,
        anchor,
        onInteract: () => void d.ctx.dialogue.play(PRODUCTS[product].flavor.map((text) => ({ speaker: 'vivi', text }))),
      });
      continue;
    }

    if (def.type === 'coffee') {
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () => `Tomar um café (${formatMoney(COFFEE_PRICE)})`,
        anchor,
        onInteract: () => void drinkCoffee(d),
      });
      continue;
    }

    if (def.type === 'checkout' && def.text === '1') {
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () => `Comprar maço de cigarro (${formatMoney(CIGAR_PRICE)})`,
        anchor,
        onInteract: () => void buyGift(d, 'cigarro', CIGAR_PRICE, DIALOGUES.cigarBuy, DIALOGUES.cigarHas, DIALOGUES.cigarNoMoney),
      });
      continue;
    }

    if (def.type === 'toyBin') {
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () => `Pegar sapinho de pelúcia (${formatMoney(TOY_PRICE)})`,
        anchor,
        onInteract: () => void buyGift(d, 'sapo_pelucia', TOY_PRICE, DIALOGUES.toyFlavorBuy, DIALOGUES.toyHas, DIALOGUES.toyNoMoney),
      });
      continue;
    }

    if (def.type === 'stationeryRack') {
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () => `Pegar sketchbook (${formatMoney(SKETCH_PRICE)})`,
        anchor,
        onInteract: () => void buyGift(d, 'sketchbook', SKETCH_PRICE, DIALOGUES.sketchBuy, DIALOGUES.sketchHas, DIALOGUES.sketchNoMoney),
      });
      continue;
    }

    if (def.type === 'guitarStand') {
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () => {
          if (d.gifts.guitarAvailable()) return `Comprar a guitarra preta (${formatMoney(GUITAR_PRICE)})`;
          if (d.ctx.inventory.has('guitarra')) return 'Expositor vazio (a guitarra tá com você)';
          const n = d.gifts.guitarDaysLeft();
          return `Expositor vazio · volta em ${n} ${n === 1 ? 'dia' : 'dias'}`;
        },
        anchor,
        onInteract: () => {
          if (!d.gifts.guitarAvailable()) {
            void d.ctx.dialogue.play(
              d.ctx.inventory.has('guitarra') ? DIALOGUES.guitarHas : DIALOGUES.guitarSoldOut(d.gifts.guitarDaysLeft()),
            );
            return;
          }
          void buyGift(d, 'guitarra', GUITAR_PRICE, DIALOGUES.guitarBuy, DIALOGUES.guitarHas, DIALOGUES.guitarNoMoney);
        },
      });
      continue;
    }

    if (def.type === 'pokerTable') {
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () => 'Jogar pôquer',
        anchor,
        onInteract: () => d.onPoker(),
      });
      continue;
    }

    if (def.type === 'sofa') {
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () => 'Descansar no sofá (30 min)',
        anchor,
        onInteract: () => void restOnSofa(d),
      });
      continue;
    }

    if (def.type === 'lockers' || def.type === 'plant' || def.type === 'waterCooler') {
      let n = 0;
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () => (def.type === 'lockers' ? 'Abrir seu armário' : def.type === 'plant' ? 'Olhar a planta' : 'Beber água'),
        anchor,
        onInteract: () => {
          if (def.type === 'waterCooler') {
            sfx('slurp');
            void d.ctx.dialogue.play(BREAK_LINES.water);
            return;
          }
          if (def.type === 'lockers' && d.onLocker) {
            void d.onLocker().then((used) => {
              if (!used) void d.ctx.dialogue.play(BREAK_LINES.lockers[n++ % BREAK_LINES.lockers.length]);
            });
            return;
          }
          const pool = def.type === 'lockers' ? BREAK_LINES.lockers : BREAK_LINES.plant;
          void d.ctx.dialogue.play(pool[n++ % pool.length]);
        },
      });
      continue;
    }

    if (def.type === 'mugShelf') {
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () => `Pegar caneca do Snoopy (${formatMoney(MUG_PRICE)})`,
        anchor,
        onInteract: () => void buyGift(d, 'caneca_snoopy', MUG_PRICE, DIALOGUES.mugBuy, DIALOGUES.mugHas, DIALOGUES.mugNoMoney),
      });
      continue;
    }

    if (def.type === 'flowerBucket') {
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () => `Comprar um buquê (${formatMoney(BOUQUET_PRICE)})`,
        anchor,
        onInteract: () =>
          void buyGift(
            d,
            'buque',
            BOUQUET_PRICE,
            [
              { speaker: 'lui', text: 'Buquê? Hum. Escolhi as mais bonitas. Boa sorte com quem for.', expression: 'happy' },
              { speaker: 'narrador', text: 'Vivi pegou: Buquê de flores.' },
            ],
            [{ speaker: 'vivi', text: 'Já tô com um buquê. Dois seria exagero. Ou não?' }],
            [{ speaker: 'vivi', text: 'O buquê custa ' + formatMoney(BOUQUET_PRICE) + '. Minha carteira disse não.', expression: 'surprised' }],
          ),
      });
      continue;
    }

    if (def.type === 'fruitStand') {
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () => `Pegar um kiwi (${formatMoney(KIWI_PRICE)})`,
        anchor,
        onInteract: () => void buyGift(d, 'kiwi', KIWI_PRICE, DIALOGUES.kiwiBuy, DIALOGUES.kiwiHas, DIALOGUES.kiwiNoMoney),
      });
      continue;
    }

    if (def.type === 'lostFound') {
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () => 'Mexer no achados e perdidos',
        anchor,
        onInteract: () => void searchLostFound(d),
      });
      continue;
    }

    if (def.type === 'bakeryCase') {
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () => `Comer um pão de queijo (${formatMoney(BREAD_PRICE)})`,
        anchor,
        onInteract: () => void eatBread(d),
      });
      continue;
    }

    if (def.type === 'butcherCase') {
      const bones = def.text !== 'carnes';
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () => (bones ? `Pedir um ossinho pro Calebe (${formatMoney(BONE_PRICE)})` : 'Olhar as carnes'),
        anchor,
        onInteract: () => void (bones ? takeBone(d) : d.ctx.dialogue.play(DIALOGUES.meatFlavor)),
      });
      continue;
    }

    if (def.type === 'ticketMachine') {
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () => 'Tirar senha do açougue',
        anchor,
        onInteract: () => {
          const f = d.ctx.world.flags;
          const n = Number(f.ticket ?? 47) + 1;
          f.ticket = n;
          const current = 12 + Math.floor(Math.random() * 30);
          sfx('ticket');
          void d.ctx.dialogue.play(DIALOGUES.ticket(n, current));
        },
      });
      continue;
    }

    if (def.type === 'thermos') {
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () => `Pegar café para viagem (${formatMoney(THERMOS_PRICE)})`,
        anchor,
        onInteract: () => void takeCoffeeToGo(d),
      });
      continue;
    }

    if (def.type === 'entrance') {
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () =>
          d.ctx.quests.status('primeiro_dia') !== 'completed'
            ? 'Porta de entrada'
            : isFriday(d.ctx.time.day) && d.ctx.time.minutes >= 17 * 60
              ? 'Ir pro Javas'
              : isPartyDay(d.ctx.time.day) && d.ctx.time.minutes >= 17 * 60
                ? 'Ir pra festa na casa da Anna'
              : 'Ir para casa',
        anchor: () => ({ x: obj.area.centerX, y: obj.area.top - 26 }),
        onInteract: () => void useEntrance(d),
      });
      continue;
    }

    const flavor = FLAVOR[def.type];
    if (flavor) {
      d.interactions.register({
        id: def.id,
        area: obj.area,
        label: () => flavor.label,
        anchor,
        onInteract: () => void d.ctx.dialogue.play(flavor.lines()),
      });
    }
  }
}

function anchorOf(obj: WorldObject): { x: number; y: number } {
  const s = obj.sprite;
  return { x: s.x, y: s.y - s.displayHeight };
}

/** Sofá da sala de descanso: +25 de energia, gasta 30 minutos, uma vez por dia. */
const SOFA_ENERGY = 25;
const SOFA_MINUTES = 30;
async function restOnSofa(d: WorldInteractionDeps): Promise<void> {
  const { ctx, player, fx } = d;
  if (ctx.world.flags.sofaDay === ctx.time.day) {
    await ctx.dialogue.play(BREAK_LINES.sofaRested);
    return;
  }
  if (ctx.stats.energy >= MAX_ENERGY - 5) {
    await ctx.dialogue.play(BREAK_LINES.sofaFull);
    return;
  }
  await ctx.dialogue.play(BREAK_LINES.sofaRest);
  ctx.world.flags.sofaDay = ctx.time.day;
  ctx.time.advance(SOFA_MINUTES);
  ctx.stats.changeEnergy(SOFA_ENERGY);
  fx.floatText(player.x, player.y - 46, `+${SOFA_ENERGY} energia`, '#c6f28a');
  toast('Descansou no sofá (+30 min)');
}

async function drinkCoffee(d: WorldInteractionDeps): Promise<void> {
  const { ctx, player, fx } = d;
  if (!ctx.stats.trySpend(COFFEE_PRICE)) {
    await ctx.dialogue.play(DIALOGUES.coffeeNoMoney);
    return;
  }
  // com energia cheia ainda vale a pena: o café dá o embalo de velocidade
  const full = ctx.stats.energy >= MAX_ENERGY - 5;
  ctx.stats.changeEnergy(COFFEE_ENERGY);
  sfx('slurp');
  fx.floatText(player.x, player.y - 46, full ? '+velocidade!' : `+${COFFEE_ENERGY} energia`, '#c6f28a');
  await ctx.dialogue.play(full ? DIALOGUES.coffeeFull : DIALOGUES.coffeeDrink);
  ctx.coffeeBoost();
}

/** Compra genérica de um item de presente (um de cada por vez). */
async function buyGift(
  d: WorldInteractionDeps,
  item: ItemId,
  price: number,
  ok: readonly DialogueLine[],
  hasOne: readonly DialogueLine[],
  noMoney: readonly DialogueLine[],
): Promise<void> {
  const { ctx } = d;
  if (ctx.inventory.has(item)) {
    await ctx.dialogue.play(hasOne);
    return;
  }
  if (ctx.inventory.isFull) {
    toast('Inventário cheio!');
    return;
  }
  if (!ctx.stats.trySpend(price)) {
    await ctx.dialogue.play(noMoney);
    return;
  }
  ctx.inventory.add(item);
  await ctx.dialogue.play(ok);
  toast(`Pegou: ${ITEMS[item].name}`, ITEMS[item].icon);
}

/** Uma vez por dia aparece "algo" no achados e perdidos. */
async function searchLostFound(d: WorldInteractionDeps): Promise<void> {
  const { ctx } = d;
  if (ctx.inventory.has('maconha')) {
    await ctx.dialogue.play(DIALOGUES.lostFoundHas);
    return;
  }
  if (ctx.world.flags.lostFoundDay === ctx.time.day) {
    await ctx.dialogue.play(DIALOGUES.lostFoundEmpty);
    return;
  }
  if (ctx.inventory.isFull) {
    toast('Inventário cheio!');
    return;
  }
  ctx.world.flags.lostFoundDay = ctx.time.day;
  ctx.inventory.add('maconha');
  await ctx.dialogue.play(DIALOGUES.lostFoundFind);
  toast(`Pegou: ${ITEMS.maconha.name} · aperte F para usar (ou dê pro Dorval)`, ITEMS.maconha.icon);
}

async function eatBread(d: WorldInteractionDeps): Promise<void> {
  const { ctx, player, fx } = d;
  if (ctx.stats.energy >= MAX_ENERGY - 5) {
    await ctx.dialogue.play(DIALOGUES.breadFull);
    return;
  }
  if (!ctx.stats.trySpend(BREAD_PRICE)) {
    await ctx.dialogue.play(DIALOGUES.breadNoMoney);
    return;
  }
  ctx.stats.changeEnergy(BREAD_ENERGY);
  sfx('munch');
  fx.floatText(player.x, player.y - 46, `+${BREAD_ENERGY} energia`, '#c6f28a');
  await ctx.dialogue.play(DIALOGUES.breadEat);
}

async function takeBone(d: WorldInteractionDeps): Promise<void> {
  const { ctx } = d;
  if (ctx.inventory.has('ossinho')) {
    await ctx.dialogue.play(DIALOGUES.boneHasOne);
    return;
  }
  if (ctx.inventory.isFull) {
    toast('Inventário cheio!');
    return;
  }
  if (!ctx.stats.trySpend(BONE_PRICE)) {
    await ctx.dialogue.play(DIALOGUES.boneNoMoney);
    return;
  }
  ctx.inventory.add('ossinho');
  await ctx.dialogue.play(DIALOGUES.boneTake);
  toast('Pegou: Ossinho', 'icon_osso');
}

async function takeCoffeeToGo(d: WorldInteractionDeps): Promise<void> {
  const { ctx } = d;
  if (ctx.inventory.has('cafe_viagem')) {
    await ctx.dialogue.play(DIALOGUES.thermosHasCup);
    return;
  }
  if (ctx.inventory.isFull) {
    toast('Inventário cheio!');
    return;
  }
  if (!ctx.stats.trySpend(THERMOS_PRICE)) {
    await ctx.dialogue.play(DIALOGUES.thermosNoMoney);
    return;
  }
  ctx.inventory.add('cafe_viagem');
  toast('Pegou: Café para viagem · selecione e aperte F para tomar', 'icon_cafe');
}

async function useEntrance(d: WorldInteractionDeps): Promise<void> {
  const { ctx } = d;
  if (ctx.quests.status('primeiro_dia') !== 'completed') {
    await ctx.dialogue.play(DIALOGUES.entranceEarly);
    return;
  }
  if (isPartyDay(ctx.time.day) && d.onParty && ctx.time.minutes >= 17 * 60) {
    sfx('door');
    d.onParty();
    return;
  }
  if (isFriday(ctx.time.day) && d.onJavas) {
    if (ctx.time.minutes < 17 * 60) {
      await ctx.dialogue.play(JAVAS_LINES.fridayDoorEarly);
      return;
    }
    await ctx.dialogue.play(JAVAS_LINES.fridayDoorGo);
    sfx('door');
    d.onJavas();
    return;
  }
  await ctx.dialogue.play(DIALOGUES.entranceDone);
  sfx('door');
  d.onEndDay();
}
