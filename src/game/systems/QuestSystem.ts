import { QUESTS, type ObjectiveDef, type QuestDef, type QuestId } from '../data/quests';
import { EventBus, GameEvents } from '../events';

export type QuestStatus = 'inactive' | 'active' | 'completed';

export interface QuestState {
  status: QuestStatus;
  progress: Record<string, number>;
}

export type QuestSave = Partial<Record<QuestId, QuestState>>;

export interface ObjectiveView {
  def: ObjectiveDef;
  progress: number;
  required: number;
  done: boolean;
  available: boolean;
}

/** Controla estado e progresso das missões, de forma orientada a dados. */
export class QuestSystem {
  private state: QuestSave;

  constructor(save: QuestSave = {}) {
    this.state = structuredClone(save);
  }

  def(id: QuestId): QuestDef {
    return QUESTS[id];
  }

  status(id: QuestId): QuestStatus {
    return this.state[id]?.status ?? 'inactive';
  }

  start(id: QuestId): void {
    if (this.status(id) !== 'inactive') return;
    this.state[id] = { status: 'active', progress: {} };
    EventBus.emit(GameEvents.QuestUpdated, id);
  }

  /** Quests ativas (para o painel). */
  activeQuests(): QuestDef[] {
    return (Object.keys(this.state) as QuestId[]).filter((q) => this.status(q) === 'active').map((q) => QUESTS[q]);
  }

  objectives(id: QuestId): ObjectiveView[] {
    const quest = QUESTS[id];
    return quest.objectives.map((o) => this.view(id, o));
  }

  isDone(id: QuestId, objectiveId: string): boolean {
    const o = QUESTS[id].objectives.find((x) => x.id === objectiveId);
    return o ? this.view(id, o).done : false;
  }

  isAvailable(id: QuestId, objectiveId: string): boolean {
    if (this.status(id) !== 'active') return false;
    const o = QUESTS[id].objectives.find((x) => x.id === objectiveId);
    if (!o) return false;
    const v = this.view(id, o);
    return v.available && !v.done;
  }

  progressOf(id: QuestId, objectiveId: string): number {
    return this.state[id]?.progress[objectiveId] ?? 0;
  }

  /** Avança um objetivo (ignorado se a missão não está ativa ou o objetivo está bloqueado). */
  progress(id: QuestId, objectiveId: string, amount = 1): boolean {
    if (!this.isAvailable(id, objectiveId)) return false;
    const st = this.state[id]!;
    const o = QUESTS[id].objectives.find((x) => x.id === objectiveId)!;
    const required = o.required ?? 1;
    st.progress[objectiveId] = Math.min(required, (st.progress[objectiveId] ?? 0) + amount);
    if (st.progress[objectiveId] >= required) EventBus.emit(GameEvents.ObjectiveCompleted, id, o);
    EventBus.emit(GameEvents.QuestUpdated, id);
    return true;
  }

  allObjectivesDone(id: QuestId): boolean {
    return this.objectives(id).every((o) => o.done);
  }

  complete(id: QuestId): void {
    const st = this.state[id];
    if (!st || st.status !== 'active') return;
    st.status = 'completed';
    EventBus.emit(GameEvents.QuestUpdated, id);
    EventBus.emit(GameEvents.QuestCompleted, id);
  }

  serialize(): QuestSave {
    return structuredClone(this.state);
  }

  private view(id: QuestId, o: ObjectiveDef): ObjectiveView {
    const required = o.required ?? 1;
    const progress = this.state[id]?.progress[o.id] ?? 0;
    const completedQuest = this.status(id) === 'completed';
    const available = (o.requires ?? []).every((r) => {
      const dep = QUESTS[id].objectives.find((x) => x.id === r);
      return dep ? (this.state[id]?.progress[r] ?? 0) >= (dep.required ?? 1) : true;
    });
    return { def: o, progress, required, done: completedQuest || progress >= required, available };
  }
}
