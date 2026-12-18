import { ALL_FRIENDS, FRIENDS, MAX_POINTS, POINTS_PER_HEART, FRIEND_DEFS, type FriendId, type HeartEvent } from '../data/friendship';
import { EventBus, GameEvents } from '../events';

export interface FriendState {
  points: number;
  lastTalkDay: number;
  lastGiftDay: number;
  /** Dia do último presente favorito (limite separado do café). */
  lastFavoriteDay: number;
  seenEvents: string[];
}

export type FriendshipSave = Partial<Record<FriendId, FriendState>>;

export interface FriendshipChange {
  id: FriendId;
  gained: number;
  points: number;
  hearts: number;
  heartUp: boolean;
}

/** Pontos de amizade, corações e histórias desbloqueadas de cada colega. */
export class FriendshipSystem {
  private state: Record<FriendId, FriendState>;

  constructor(save: FriendshipSave = {}) {
    this.state = Object.fromEntries(
      ALL_FRIENDS.map((id) => [id, { points: 0, lastTalkDay: 0, lastGiftDay: 0, lastFavoriteDay: 0, seenEvents: [], ...save[id] }]),
    ) as Record<FriendId, FriendState>;
  }

  static isFriend(id: string): id is FriendId {
    return (FRIENDS as string[]).includes(id);
  }

  get(id: FriendId): FriendState {
    return this.state[id];
  }

  hearts(id: FriendId): number {
    return Math.floor(this.state[id].points / POINTS_PER_HEART);
  }

  /** 0..1 do coração atual em andamento. */
  heartProgress(id: FriendId): number {
    const p = this.state[id].points;
    if (p >= MAX_POINTS) return 1;
    return (p % POINTS_PER_HEART) / POINTS_PER_HEART;
  }

  add(id: FriendId, amount: number): void {
    const st = this.state[id];
    const before = this.hearts(id);
    st.points = Math.max(0, Math.min(MAX_POINTS, st.points + amount));
    const change: FriendshipChange = {
      id,
      gained: amount,
      points: st.points,
      hearts: this.hearts(id),
      heartUp: this.hearts(id) > before,
    };
    EventBus.emit(GameEvents.FriendshipChanged, change);
  }

  /** Conversa do dia: só conta uma vez por dia. Retorna true se rendeu pontos. */
  registerDailyTalk(id: FriendId, day: number, amount: number): boolean {
    const st = this.state[id];
    if (st.lastTalkDay === day) return false;
    st.lastTalkDay = day;
    this.add(id, amount);
    return true;
  }

  canGift(id: FriendId, day: number): boolean {
    return this.state[id].lastGiftDay !== day;
  }

  canGiftFavorite(id: FriendId, day: number): boolean {
    return this.state[id].lastFavoriteDay !== day;
  }

  registerFavorite(id: FriendId, day: number, amount: number): void {
    this.state[id].lastFavoriteDay = day;
    this.add(id, amount);
  }

  registerGift(id: FriendId, day: number, amount: number): void {
    this.state[id].lastGiftDay = day;
    this.add(id, amount);
  }

  /** Próxima história liberada e ainda não vista. */
  pendingEvent(id: FriendId): HeartEvent | null {
    const st = this.state[id];
    const hearts = this.hearts(id);
    return FRIEND_DEFS[id].events.find((e) => e.hearts <= hearts && !st.seenEvents.includes(e.id)) ?? null;
  }

  /** Próxima história ainda bloqueada (para o painel). */
  nextLockedEvent(id: FriendId): HeartEvent | null {
    const st = this.state[id];
    return FRIEND_DEFS[id].events.find((e) => !st.seenEvents.includes(e.id)) ?? null;
  }

  markSeen(id: FriendId, eventId: string): void {
    const st = this.state[id];
    if (!st.seenEvents.includes(eventId)) st.seenEvents.push(eventId);
    EventBus.emit(GameEvents.FriendshipChanged, {
      id,
      gained: 0,
      points: st.points,
      hearts: this.hearts(id),
      heartUp: false,
    } satisfies FriendshipChange);
  }

  serialize(): FriendshipSave {
    return structuredClone(this.state);
  }
}
