import Phaser from 'phaser';
import { TILE } from '../constants';
import { DIALOGUES } from '../data/dialogues';
import type { ItemId } from '../data/items';
import { EventBus, GameEvents } from '../events';
import type { GameContext } from '../GameContext';
import type { InteractionSystem } from '../systems/InteractionSystem';
import type { World } from './WorldBuilder';

/** Dias que o expositor fica vazio depois que a Ana recebe a guitarra. */
export const GUITAR_RESTOCK_DAYS = 4;
/** Dias que o sapinho "Oferta" fica ao lado da placa depois que a Bruna recebe. */
export const FROG_DISPLAY_DAYS = 3;

export interface GiftGivenPayload {
  id: string;
  item: ItemId;
  day: number;
}

/**
 * Presentes que mudam o mercado:
 *  - guitarra: o expositor fica vazio enquanto a Vivi carrega a guitarra
 *    e por mais GUITAR_RESTOCK_DAYS dias depois que a Ana recebe;
 *  - sapinho: o "Oferta" fica ao lado da placa da Bruna por FROG_DISPLAY_DAYS dias.
 */
export class GiftEffects {
  private frog: Phaser.GameObjects.Image;
  private guitarSprite: Phaser.GameObjects.Image | null;

  constructor(
    scene: Phaser.Scene,
    private readonly ctx: GameContext,
    world: World,
    interactions: InteractionSystem,
    listen: (event: string, fn: (...args: never[]) => void) => void,
  ) {
    this.guitarSprite = world.objects.get('guitar_stand')?.sprite ?? null;

    // sapinho ao lado da placa de OFERTA (tile 13,22)
    const fx = 14 * TILE + 2;
    const fy = 23 * TILE - 2;
    this.frog = scene.add.image(fx, fy, 'frogPlush').setOrigin(0.5, 1).setDepth(fy).setVisible(false);
    interactions.register({
      id: 'frog_oferta',
      area: new Phaser.Geom.Rectangle(fx - 8, fy - 12, 16, 12),
      label: () => 'Olhar o sapinho Oferta',
      anchor: () => ({ x: fx, y: fy - 14 }),
      enabled: () => this.frog.visible,
      onInteract: () => void ctx.dialogue.play(DIALOGUES.frogOferta(this.frogDaysLeft())),
    });

    listen(GameEvents.GiftGiven, (p: GiftGivenPayload) => this.onGift(p));
    this.refresh();
  }

  /** O expositor tem guitarra pra vender? */
  guitarAvailable(): boolean {
    if (this.ctx.inventory.has('guitarra')) return false;
    return this.guitarDaysLeft() <= 0;
  }

  /** Dias que faltam para a guitarra voltar ao expositor (0 = já voltou). */
  guitarDaysLeft(): number {
    const given = Number(this.ctx.world.flags.guitarGiftDay ?? 0);
    if (!given) return 0;
    return Math.max(0, given + GUITAR_RESTOCK_DAYS - this.ctx.time.day);
  }

  frogDaysLeft(): number {
    const given = Number(this.ctx.world.flags.frogGiftDay ?? 0);
    if (!given) return 0;
    return Math.max(0, given + FROG_DISPLAY_DAYS - this.ctx.time.day);
  }

  private onGift(p: GiftGivenPayload): void {
    if (p.item === 'guitarra') this.ctx.world.flags.guitarGiftDay = p.day;
    if (p.item === 'sapo_pelucia') this.ctx.world.flags.frogGiftDay = p.day;
    this.refresh();
  }

  /** Atualiza o visual (chamado a cada quadro; é barato). */
  refresh(): void {
    const key = this.guitarAvailable() ? 'guitarStand' : 'guitarStand_empty';
    if (this.guitarSprite && this.guitarSprite.texture.key !== key) this.guitarSprite.setTexture(key);
    const showFrog = this.frogDaysLeft() > 0;
    if (this.frog.visible !== showFrog) this.frog.setVisible(showFrog);
  }
}

export function emitGiftGiven(id: string, item: ItemId, day: number): void {
  const payload: GiftGivenPayload = { id, item, day };
  EventBus.emit(GameEvents.GiftGiven, payload);
}
