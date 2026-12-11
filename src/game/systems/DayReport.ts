import { CHARACTERS } from '../data/characters';
import { DAILY_TASKS } from '../data/dailyTasks';
import { FRIENDS, type FriendId } from '../data/friendship';
import type { DialogueLine } from '../data/dialogues';
import type { GameContext } from '../GameContext';
import type { FriendshipChange } from './FriendshipSystem';
import { TimeSystem } from './TimeSystem';

/**
 * Anota o que aconteceu no expediente (dinheiro, corações, conversas) e,
 * no fim do dia, monta o resumo com a nota de 1 a 5 estrelas da Anna.
 * Os números ficam em world.flags, então sobrevivem a fechar e abrir o jogo.
 */

export interface DayTask {
  text: string;
  done: boolean;
}

export interface DayFriend {
  id: FriendId;
  name: string;
  gained: number;
  hearts: number;
  heartUp: boolean;
}

export interface DayReportData {
  day: number;
  weekday: string;
  clock: string;
  minutes: number;
  energy: number;
  earned: number;
  spent: number;
  wallet: string;
  tasks: DayTask[];
  talked: number;
  friends: DayFriend[];
  romance: boolean;
  stars: number;
  /** Comentário da Anna (várias falas curtas). */
  comment: string[];
  /** Expressão do retrato da Anna. */
  mood: DialogueLine['expression'];
}

const K = {
  day: 'reportDay',
  earned: 'dayEarned',
  spent: 'daySpent',
  pts: (id: string) => `dayPts_${id}`,
  heart: (id: string) => `dayHeart_${id}`,
};

export class DayReport {
  constructor(private readonly ctx: GameContext) {
    this.ensureDay();
  }

  /** Zera o caderninho quando o dia mudou. */
  ensureDay(): void {
    const f = this.ctx.world.flags;
    if (f[K.day] === this.ctx.time.day) return;
    for (const key of Object.keys(f)) {
      if (key.startsWith('dayPts_') || key.startsWith('dayHeart_')) delete f[key];
    }
    f[K.earned] = 0;
    f[K.spent] = 0;
    f[K.day] = this.ctx.time.day;
  }

  onMoney(delta: number): void {
    this.ensureDay();
    const f = this.ctx.world.flags;
    if (delta > 0) f[K.earned] = Number(f[K.earned] ?? 0) + delta;
    else f[K.spent] = Number(f[K.spent] ?? 0) - delta;
  }

  onFriendship(c: FriendshipChange): void {
    if (c.gained <= 0) return;
    this.ensureDay();
    const f = this.ctx.world.flags;
    f[K.pts(c.id)] = Number(f[K.pts(c.id)] ?? 0) + c.gained;
    if (c.heartUp) f[K.heart(c.id)] = true;
  }

  build(): DayReportData {
    this.ensureDay();
    const { ctx } = this;
    const f = ctx.world.flags;
    const day = ctx.time.day;

    // tarefas: dia 1 é a missão do primeiro dia; depois, as sorteadas
    let tasks: DayTask[];
    if (day === 1 || ctx.daily.day !== day || !ctx.daily.tasks.length) {
      tasks = [{ text: 'Primeiro dia de trabalho', done: ctx.quests.status('primeiro_dia') === 'completed' }];
    } else {
      tasks = ctx.daily.tasks.map((t) => ({ text: DAILY_TASKS[t.id].text.replace(/ \(.*\)$/, ''), done: ctx.daily.isDone(t.id) }));
    }

    const talked = FRIENDS.filter((id) => ctx.friendship.get(id).lastTalkDay === day).length;
    const friends: DayFriend[] = FRIENDS.filter((id) => Number(f[K.pts(id)] ?? 0) > 0)
      .map((id) => ({
        id,
        name: CHARACTERS[id].name,
        gained: Number(f[K.pts(id)]),
        hearts: ctx.friendship.hearts(id),
        heartUp: !!f[K.heart(id)],
      }))
      .sort((a, b) => Number(b.heartUp) - Number(a.heartUp) || b.gained - a.gained);

    const minutes = ctx.time.minutes;
    const energy = ctx.stats.energy;
    const rating = rate(tasks, minutes, talked, energy, day);

    return {
      day,
      weekday: ctx.time.weekday,
      clock: ctx.time.clock,
      minutes,
      energy,
      earned: Number(f[K.earned] ?? 0),
      spent: Number(f[K.spent] ?? 0),
      wallet: ctx.stats.moneyLabel,
      tasks,
      talked,
      friends,
      romance: f.romanceDay === day,
      ...rating,
    };
  }
}

// ------------------------------------------------------------------ nota

/** Horário "de verdade" de ir embora: a partir das 16:30 conta como dia cheio. */
const FULL_DAY = 16 * 60 + 30;
const HALF_DAY = 15 * 60;

function rate(
  tasks: DayTask[],
  minutes: number,
  talked: number,
  energy: number,
  day: number,
): { stars: number; comment: string[]; mood: DialogueLine['expression'] } {
  const done = tasks.filter((t) => t.done).length;
  const frac = tasks.length ? done / tasks.length : 1;

  // 1 estrela de base, até +2 pelas tarefas, +1 pelo horário, +1 pelos colegas
  let score = 1 + 2 * frac;
  // no primeiro dia ninguém espera expediente completo
  const timeScore = day === 1 ? 1 : minutes >= FULL_DAY ? 1 : minutes >= HALF_DAY ? 0.5 : 0;
  score += timeScore;
  const talkScore = talked >= 5 ? 1 : talked >= 2 ? 0.5 : 0;
  score += talkScore;
  if (energy <= 0) score -= 0.5;
  const stars = Math.max(1, Math.min(5, Math.round(score)));

  const opening = [
    'Vivi... a gente precisa conversar sobre hoje.',
    'Foi um dia meio fraco, hein.',
    'Deu pro gasto. Dá pra melhorar.',
    'Bom trabalho hoje, Vivi.',
    'Vivi, que dia! Expediente impecável.',
  ][stars - 1];

  // um conselho sobre o ponto mais fraco (ou elogio, se foi tudo bem)
  let advice: string;
  if (frac < 1) {
    advice = done === 0 ? 'Nenhuma tarefa do quadro foi feita. O quadro existe por um motivo.' : `Ficou faltando tarefa no quadro: ${done} de ${tasks.length}.`;
  } else if (timeScore < 1) {
    advice = 'As tarefas ficaram prontas, mas você saiu bem cedo. O expediente vai até as 17:00.';
  } else if (talkScore < 1) {
    advice = talked === 0 ? 'Você não conversou com ninguém hoje. A equipe também é parte do trabalho.' : 'Conversa mais com o pessoal. A loja funciona melhor quando a equipe se conhece.';
  } else {
    advice = 'Tarefas feitas, horário cumprido e a equipe toda falando bem de você.';
  }
  const extra: string[] = [];
  if (energy <= 0) extra.push('E vai descansar. Você chegou na porta se arrastando.');
  else if (minutes > TimeSystem.SHIFT_END + 20) extra.push('Ah, e não precisa fazer hora extra. Ninguém paga.');

  const mood: DialogueLine['expression'] = stars >= 5 ? 'love' : stars >= 4 ? 'happy' : stars >= 3 ? 'neutral' : 'surprised';
  return { stars, comment: [opening, advice, ...extra], mood };
}
