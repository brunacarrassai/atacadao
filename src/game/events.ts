import Phaser from 'phaser';
import type { DialogueLine } from './data/dialogues';

/**
 * Barramento de eventos global: a cena do mundo (GameScene) e a cena da
 * interface (UIScene) conversam só por aqui, sem se conhecerem diretamente.
 */
export const EventBus = new Phaser.Events.EventEmitter();

export const GameEvents = {
  TimeChanged: 'time:changed',
  WorkdayOver: 'time:workday-over',
  MoneyChanged: 'stats:money-changed',
  StatsChanged: 'stats:changed',
  InventoryChanged: 'inventory:changed',
  InventorySelected: 'inventory:selected',
  UseItem: 'inventory:use-item',
  QuestUpdated: 'quest:updated',
  DailyUpdated: 'daily:updated',
  PokerClosed: 'poker:closed',
  /** Abrir o mural de fofocas (payload: { notes, day }). */
  OpenNotice: 'notice:open',
  /** Minijogo do caixa fechou (payload: CheckoutResult). */
  CheckoutClosed: 'checkout:closed',
  PoolClosed: 'pool:closed',
  KaraokeClosed: 'karaoke:closed',
  QuestCompleted: 'quest:completed',
  ObjectiveCompleted: 'quest:objective-completed',
  InteractionFocus: 'interaction:focus',
  DialogOpen: 'dialog:open',
  ChoiceOpen: 'choice:open',
  /** Faixa de aviso no topo da tela (texto ou null para esconder). */
  Banner: 'ui:banner',
  MissionSignal: 'mission:signal',
  MissionUpdated: 'mission:updated',
  ZapUpdated: 'zap:updated',
  TogglePhone: 'zap:toggle',
  RidePick: 'ride:pick',
  RidePicked: 'ride:picked',
  RideShow: 'ride:show',
  RideHide: 'ride:hide',
  AwardsShow: 'awards:show',
  AwardsReveal: 'awards:reveal',
  AwardsHide: 'awards:hide',
  PhotoShow: 'photo:show',
  PhotoHide: 'photo:hide',
  ChoiceClosed: 'choice:closed',
  DialogClosed: 'dialog:closed',
  Toast: 'ui:toast',
  PauseToggle: 'ui:pause-toggle',
  EndOfDay: 'ui:end-of-day',
  BackToMenu: 'ui:back-to-menu',
  NextDay: 'ui:next-day',
  FriendshipChanged: 'friendship:changed',
  ToggleFriends: 'ui:toggle-friends',
  GiftGiven: 'friendship:gift-given',
} as const;

export interface DialogOpenPayload {
  lines: DialogueLine[];
}

export interface InteractionFocusPayload {
  label: string | null;
}

export interface ToastPayload {
  text: string;
  icon?: string;
}

/** Mostra um aviso rápido no topo da tela. */
export function toast(text: string, icon?: string): void {
  const payload: ToastPayload = { text, icon };
  EventBus.emit(GameEvents.Toast, payload);
}
