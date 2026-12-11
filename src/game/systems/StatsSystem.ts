import { EventBus, GameEvents } from '../events';
import { sfx } from '../audio/AudioEngine';

export const MAX_ENERGY = 100;
export const LOW_ENERGY = 20;

/** Energia e dinheiro da Vivi. Dinheiro guardado em centavos para evitar erro de ponto flutuante. */
export class StatsSystem {
  energy: number;
  moneyCents: number;

  constructor(energy = MAX_ENERGY, moneyCents = 1250) {
    this.energy = energy;
    this.moneyCents = moneyCents;
  }

  changeEnergy(delta: number): void {
    const before = this.energy;
    this.energy = Math.max(0, Math.min(MAX_ENERGY, this.energy + delta));
    if (before !== this.energy) this.emit();
  }

  addMoney(cents: number): void {
    this.moneyCents += cents;
    EventBus.emit(GameEvents.MoneyChanged, cents);
    this.emit();
  }

  trySpend(cents: number): boolean {
    if (this.moneyCents < cents) return false;
    this.moneyCents -= cents;
    EventBus.emit(GameEvents.MoneyChanged, -cents);
    this.emit();
    sfx('beep');
    return true;
  }

  get isTired(): boolean {
    return this.energy <= LOW_ENERGY;
  }

  get moneyLabel(): string {
    return formatMoney(this.moneyCents);
  }

  private emit(): void {
    EventBus.emit(GameEvents.StatsChanged, this);
  }
}

export function formatMoney(cents: number): string {
  const reais = Math.floor(cents / 100);
  const c = String(cents % 100).padStart(2, '0');
  return `R$ ${reais.toLocaleString('pt-BR')},${c}`;
}
