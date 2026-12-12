import type { Direction } from '../data/characters';
import type { ItemId } from '../data/items';
import type { FriendshipSave } from './FriendshipSystem';
import type { QuestSave } from './QuestSystem';
import type { DailySave } from './DailyTaskSystem';
import type { ProtagonistId } from '../protagonist';

// v2: nomes Anna/Vivi trocados (saves antigos não são compatíveis)
const KEY = 'atacadao-save-v2';

export interface SaveData {
  version: 1;
  savedAt: string;
  day: number;
  minutes: number;
  energy: number;
  moneyCents: number;
  inventory: ItemId[];
  quests: QuestSave;
  /** Opcional: saves anteriores ao sistema de amizade não têm este campo. */
  friendship?: FriendshipSave;
  /** Opcional: tarefas diárias sorteadas (a partir do dia 2). */
  daily?: DailySave;
  /** Opcional: quem o jogador escolheu (saves antigos = Vivi). */
  protagonist?: ProtagonistId;
  world: {
    takenBoxes: string[];
    stockedShelves: string[];
    flags: Record<string, boolean | number>;
  };
  player: { x: number; y: number; facing: Direction };
}

/** Persistência simples em LocalStorage. */
export const SaveSystem = {
  save(data: SaveData): void {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* armazenamento indisponível (modo privado etc.) */
    }
  },

  load(): SaveData | null {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const data = JSON.parse(raw) as SaveData;
      return data.version === 1 ? data : null;
    } catch {
      return null;
    }
  },

  hasSave(): boolean {
    return this.load() !== null;
  },

  clear(): void {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  },
};
