import { ITEMS, type ItemDef, type ItemId } from '../data/items';
import { EventBus, GameEvents } from '../events';

export const INVENTORY_SLOTS = 6;

/** Inventário simples por slots (um item por slot). */
export class InventorySystem {
  readonly slots: (ItemId | null)[];

  constructor(items: ItemId[] = []) {
    this.slots = Array.from({ length: INVENTORY_SLOTS }, (_, i) => items[i] ?? null);
  }

  get isFull(): boolean {
    return this.slots.every((s) => s !== null);
  }

  add(id: ItemId): boolean {
    const free = this.slots.indexOf(null);
    if (free === -1) return false;
    this.slots[free] = id;
    this.emit();
    return true;
  }

  remove(id: ItemId): boolean {
    const idx = this.slots.indexOf(id);
    if (idx === -1) return false;
    this.slots[idx] = null;
    this.emit();
    return true;
  }

  has(id: ItemId): boolean {
    return this.slots.includes(id);
  }

  items(): ItemDef[] {
    return this.slots.filter((s): s is ItemId => s !== null).map((id) => ITEMS[id]);
  }

  count(predicate: (item: ItemDef) => boolean): number {
    return this.items().filter(predicate).length;
  }

  serialize(): ItemId[] {
    return this.slots.filter((s): s is ItemId => s !== null);
  }

  private emit(): void {
    EventBus.emit(GameEvents.InventoryChanged, this);
  }
}
