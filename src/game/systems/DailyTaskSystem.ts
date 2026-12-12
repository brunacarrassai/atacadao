import { seededRandom } from '../art/Painter';
import { DAILY_TASKS, SHIFTS, type DailyTaskDef, type DailyTaskId } from '../data/dailyTasks';
import { EventBus, GameEvents } from '../events';

export interface DailyTaskState {
  id: DailyTaskId;
  progress: number;
  /** Alvos sorteados (tiles das poças "tx,ty" ou ids das prateleiras). */
  targets: string[];
  /** Alvos já resolvidos. */
  doneTargets: string[];
  /** Prateleiras em que a Vivi acha um vencido. */
  bad?: string[];
  rewarded: boolean;
}

export interface DailySave {
  day: number;
  tasks: DailyTaskState[];
  bonusPaid: boolean;
}

export interface DailyTargets {
  /** Tiles livres de chão onde pode surgir poça. */
  floorTiles: string[];
  /** Prateleiras comuns (fora da missão). */
  shelves: string[];
  /** Estantes da padaria. */
  breadRacks: string[];
  /** Tiles livres do estoque (caixas vazias). */
  stockTiles: string[];
}

/** Sorteia e acompanha as tarefas diárias (a partir do dia 2). */
export class DailyTaskSystem {
  private state: DailySave | null;

  constructor(save?: DailySave) {
    this.state = save ? structuredClone(save) : null;
  }

  get day(): number {
    return this.state?.day ?? 0;
  }

  get tasks(): readonly DailyTaskState[] {
    return this.state?.tasks ?? [];
  }

  get allDone(): boolean {
    return this.tasks.length > 0 && this.tasks.every((t) => t.progress >= DAILY_TASKS[t.id].required);
  }

  get bonusPaid(): boolean {
    return this.state?.bonusPaid ?? false;
  }

  markBonusPaid(): void {
    if (this.state) this.state.bonusPaid = true;
  }

  task(id: DailyTaskId): DailyTaskState | undefined {
    return this.tasks.find((t) => t.id === id);
  }

  def(id: DailyTaskId): DailyTaskDef {
    return DAILY_TASKS[id];
  }

  isDone(id: DailyTaskId): boolean {
    const t = this.task(id);
    return !!t && t.progress >= DAILY_TASKS[id].required;
  }

  /** Tarefa sorteada hoje e ainda não terminada. */
  isOpen(id: DailyTaskId): boolean {
    return !!this.task(id) && !this.isDone(id);
  }

  /** Gera as tarefas do dia (sorteio estável por dia). */
  generate(day: number, pool: DailyTargets): void {
    const rnd = seededRandom(day * 7919 + 13);
    const pick = <T,>(list: T[], n: number): T[] => {
      const copy = [...list];
      const out: T[] = [];
      while (out.length < n && copy.length) out.push(copy.splice(Math.floor(rnd() * copy.length), 1)[0]);
      return out;
    };
    // cada turno sorteia as suas tarefas (manhã, almoço, tarde)
    const all = Object.values(DAILY_TASKS);
    const ids = SHIFTS.flatMap((s) => pick(all.filter((t) => t.shift === s.id).map((t) => t.id), s.count));
    const shelves = [...pool.shelves];
    const floor = [...pool.floorTiles];
    const tasks: DailyTaskState[] = ids.map((id) => {
      const st: DailyTaskState = { id, progress: 0, targets: [], doneTargets: [], rewarded: false };
      const n = DAILY_TASKS[id].required;
      if (id === 'chao_molhado' || id === 'carrinhos') {
        // poças e carrinhos largados ficam nos corredores, sem cair no mesmo lugar
        st.targets = pick(floor, n);
        for (const t of st.targets) floor.splice(floor.indexOf(t), 1);
      }
      if (id === 'caixas_vazias') st.targets = pick(pool.stockTiles, n);
      if (id === 'padaria') st.targets = pick(pool.breadRacks, n);
      if (id === 'validade' || id === 'etiquetas') {
        st.targets = pick(shelves, n);
        // validade e etiquetas não marcam a mesma prateleira
        for (const t of st.targets) shelves.splice(shelves.indexOf(t), 1);
      }
      if (id === 'validade') st.bad = pick(st.targets, 1 + Math.floor(rnd() * 2));
      return st;
    });
    // ordem fixa no painel
    const order = Object.keys(DAILY_TASKS);
    tasks.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    this.state = { day, tasks, bonusPaid: false };
    EventBus.emit(GameEvents.DailyUpdated);
  }

  /** Avança a tarefa. Retorna true se ela acabou de ser concluída. */
  advance(id: DailyTaskId, target?: string): boolean {
    const t = this.task(id);
    if (!t || this.isDone(id)) return false;
    if (target) {
      if (t.doneTargets.includes(target)) return false;
      t.doneTargets.push(target);
    }
    t.progress += 1;
    EventBus.emit(GameEvents.DailyUpdated);
    return t.progress >= DAILY_TASKS[id].required;
  }

  markRewarded(id: DailyTaskId): void {
    const t = this.task(id);
    if (t) t.rewarded = true;
  }

  serialize(): DailySave | undefined {
    return this.state ? structuredClone(this.state) : undefined;
  }
}
