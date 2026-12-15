import type { Direction } from '../data/characters';
import type { ItemId } from '../data/items';
import type { FriendshipSave } from './FriendshipSystem';
import type { QuestSave } from './QuestSystem';
import type { DailySave } from './DailyTaskSystem';
import type { ProtagonistId } from '../protagonist';

// v2: nomes Anna/Vivi trocados (saves antigos não são compatíveis)
const KEY = 'atacadao-save-v2';
const CODE_PREFIX = 'ATACADAO1:';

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

  /** Código de texto do save (pra guardar no WhatsApp ou passar pra outro aparelho). */
  exportCode(): string | null {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      return CODE_PREFIX + btoa(unescape(encodeURIComponent(raw)));
    } catch {
      return null;
    }
  },

  /** Restaura um save a partir do código. Retorna false se o código não vale. */
  importCode(code: string): boolean {
    try {
      const clean = code.trim().replace(/\s+/g, '');
      if (!clean.startsWith(CODE_PREFIX)) return false;
      const raw = decodeURIComponent(escape(atob(clean.slice(CODE_PREFIX.length))));
      const data = JSON.parse(raw) as SaveData;
      if (data.version !== 1 || typeof data.day !== 'number') return false;
      localStorage.setItem(KEY, raw);
      return true;
    } catch {
      return false;
    }
  },

  clear(): void {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  },
};
