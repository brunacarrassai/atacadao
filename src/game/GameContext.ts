import { COFFEE_BOOST_MS } from './constants';
import { toast } from './events';
import { DailyTaskSystem } from './systems/DailyTaskSystem';
import { setProtagonist, type ProtagonistId } from './protagonist';
import { DialogueSystem } from './systems/DialogueSystem';
import { FriendshipSystem } from './systems/FriendshipSystem';
import { InventorySystem } from './systems/InventorySystem';
import { QuestSystem } from './systems/QuestSystem';
import type { SaveData } from './systems/SaveSystem';
import { StatsSystem } from './systems/StatsSystem';
import { TimeSystem } from './systems/TimeSystem';

export const CONTEXT_KEY = 'ctx';

/**
 * Estado compartilhado de uma partida. Criado pela GameScene e lido pela
 * UIScene via registry, para que interface e lógica fiquem separadas.
 */
export class GameContext {
  readonly time: TimeSystem;
  readonly stats: StatsSystem;
  readonly inventory: InventorySystem;
  readonly quests: QuestSystem;
  readonly friendship: FriendshipSystem;
  readonly daily: DailyTaskSystem;
  readonly dialogue = new DialogueSystem();
  readonly world: SaveData['world'];
  /** Menu de pausa aberto. */
  paused = false;
  /** Mural de fofocas aberto. */
  boardOpen = false;
  /** Tempo (ms) que ainda falta do embalo do café (anda mais rápido). */
  coffeeBoostMs = 0;

  /** Tomou café: 3 minutos andando mais rápido (renova se tomar outro). */
  coffeeBoost(): void {
    const fresh = this.coffeeBoostMs <= 0;
    this.coffeeBoostMs = COFFEE_BOOST_MS;
    toast(fresh ? 'Cafeína! Andando mais rápido por 3 minutos' : 'Mais café! Embalo renovado por 3 minutos', 'icon_cafe');
  }
  /** Painel de colegas aberto. */
  friendsOpen = false;
  /** Celular (grupo do zap) aberto. */
  phoneOpen = false;
  /** Cena entre colegas rodando (a Vivi não anda). */
  cutscene = false;
  /** Dia encerrado (tela de resumo). */
  ended = false;

  constructor(save: SaveData | null, chosen?: ProtagonistId) {
    // o protagonista vem do save (ou da seleção, num jogo novo) antes de tudo
    setProtagonist(save?.protagonist ?? chosen ?? 'vivi');
    this.time = new TimeSystem(save?.minutes, save?.day);
    this.stats = new StatsSystem(save?.energy, save?.moneyCents);
    this.inventory = new InventorySystem(save?.inventory);
    this.quests = new QuestSystem(save?.quests);
    this.friendship = new FriendshipSystem(save?.friendship);
    this.daily = new DailyTaskSystem(save?.daily);
    this.world = save?.world
      ? structuredClone(save.world)
      : { takenBoxes: [], stockedShelves: [], flags: {} };
  }
}
