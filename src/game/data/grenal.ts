import type { CharacterId, Expression } from './characters';
import type { DialogueLine } from './dialogues';

/**
 * Dia de Gre-Nal: metade da loja de azul, metade de vermelho. O resultado
 * sai às 17:00 pelo rádio e muda o humor da galera até o fim do dia seguinte.
 */
export type Team = 'gremio' | 'inter';

/** Times de cada um (passados pela Bruna). Quem não está aqui é neutro. */
export const TEAMS: Partial<Record<CharacterId, Team>> = {
  anna: 'inter',
  tito: 'inter',
  matheus: 'inter',
  emi: 'inter',
  keila: 'inter',
  vivi: 'gremio',
  dorval: 'gremio',
  ana: 'gremio',
  bruna: 'gremio',
  gio: 'gremio',
  alana: 'gremio',
  ruiva: 'gremio',
  babi: 'gremio',
  fulber: 'gremio',
  lui: 'gremio',
  thiago: 'gremio',
  alano: 'gremio',
  evelyn: 'gremio',
  luiz: 'gremio',
  brayan: 'gremio',
};

/** Folhas de caminhada com camisa do Grêmio, usadas só no dia do jogo. */
export const GRENAL_SKIN: Partial<Record<CharacterId, string>> = Object.fromEntries(
  (['vivi', 'dorval', 'alana', 'anna', 'babi', 'brayan', 'bruna', 'emi', 'evelyn', 'luiz', 'matheus', 'tito'] as CharacterId[]).map((id) => [id, `${id}_grenal`]),
);
export const GRENAL_SKINS = Object.values(GRENAL_SKIN) as string[];
/** Retratos com camisa do Grêmio no dia do jogo. */
export const GRENAL_PORTRAITS: Partial<Record<CharacterId, string>> = Object.fromEntries(
  (['dorval', 'vivi', 'alana', 'anna', 'babi', 'brayan', 'bruna', 'emi', 'evelyn', 'luiz', 'matheus'] as CharacterId[]).map((id) => [id, `${id}_grenal_portraits`]),
);

export const TEAM_NAME: Record<Team, string> = { gremio: 'Grêmio', inter: 'Inter' };

/** Primeiro Gre-Nal na quarta da primeira semana (dia 3), depois a cada 14 dias. */
export const isGrenalDay = (day: number): boolean => day >= 3 && (day - 3) % 14 === 0;

/** Placar do dia (sempre o mesmo para o mesmo dia). */
export function grenalScore(day: number): { gremio: number; inter: number } {
  let s = (day * 2654435761) >>> 0;
  const rnd = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const goals = () => [0, 0, 1, 1, 1, 2, 2, 3][Math.floor(rnd() * 8)];
  return { gremio: goals(), inter: goals() };
}

export type GrenalOutcome = Team | 'empate';

export function grenalWinner(day: number): GrenalOutcome {
  const s = grenalScore(day);
  return s.gremio > s.inter ? 'gremio' : s.inter > s.gremio ? 'inter' : 'empate';
}

export const scoreLabel = (day: number): string => {
  const s = grenalScore(day);
  return `Grêmio ${s.gremio} x ${s.inter} Inter`;
};

type Line = [string, Expression?];

/** Antes do jogo: falando com alguém do mesmo time que a Vivi... */
const PRE_ALLY: Record<Team, Line[]> = {
  gremio: [
    ['Hoje é Grêmio, Vivi! Vim de meia azul e tudo.', 'happy'],
    ['Já combinei: se o Grêmio ganhar, eu pago o café da copa. Se perder, eu sumo.', 'happy'],
    ['Repara que eu tô repondo tudo na prateleira azul hoje. Não é coincidência.', 'happy'],
    ['Tô sentindo que hoje sai gol nos acréscimos. Confia.', 'love'],
  ],
  inter: [
    ['Vamo, Inter! Hoje eu trabalho com o coração vermelho.', 'happy'],
    ['Colorada de fé até no crachá. Hoje é nosso.', 'happy'],
  ],
};

/** ...e com alguém do time rival (provocação). */
const PRE_RIVAL: Record<Team, Line[]> = {
  // quem fala é colorado, provocando a Vivi gremista
  inter: [
    ['Bom dia, gremista. Aproveita o dia, que de noite tu chora.', 'happy'],
    ['Azul, é? Combina com a cara que tu vai fazer às cinco.', 'happy'],
    ['Já separei um lencinho pra ti. Lencinho vermelho, claro.', 'happy'],
    ['Hoje eu nem discuto. Deixo o placar falar.', 'neutral'],
  ],
  // quem fala é gremista, provocando a Vivi colorada (se um dia a Vivi for colorada)
  gremio: [
    ['Vermelho hoje? Corajosa. Gosto disso.', 'happy'],
    ['Pode torcer, colorada. É de graça.', 'happy'],
  ],
};

/** Falas próprias de alguns (entram no lugar da genérica, antes do jogo). */
const PRE_PERSONAL: Partial<Record<CharacterId, Line>> = {
  fulber: ['Olha a camisa, Vivi. Eu nasci com ela. Hoje é dia de Gre-Nal e o açougue é tricolor.', 'happy'],
  luiz: ['O Grêmio tem todos os gatinhos. E hoje vai ter os três pontos também.', 'happy'],
  anna: ['Se o Inter ganhar, eu levo todo mundo pra comer sushi. Os gremistas também. Pra verem a gente feliz.', 'happy'],
  keila: ['Etiqueta vermelha em tudo hoje. Não reclama, é estratégia.', 'happy'],
  matheus: ['Prevenção de perdas avisando: a maior perda de hoje vai ser a de vocês, gremistas.', 'happy'],
  tito: ['...Inter.', 'neutral'],
  emi: ['Até a carne do açougue tá vermelha hoje. Sinal.', 'happy'],
  gio: ['Atenção, senhores clientes: hoje é dia de Gre-Nal. A locução é imparcial. Grêmio.', 'happy'],
};

/** Depois do jogo, conforme o resultado (de quem fala). */
const POST: Record<'win' | 'lose' | 'draw', Line[]> = {
  win: [
    ['VIU? Eu falei! Hoje eu reponho a loja inteira sorrindo.', 'love'],
    ['Que jogo! Vou pedir pro Gio tocar o hino no alto-falante.', 'happy'],
    ['Não vou provocar ninguém. ...Tá, vou provocar só um pouquinho.', 'happy'],
  ],
  lose: [
    ['Não quero falar sobre isso. Me pergunta amanhã. Ou ano que vem.', 'surprised'],
    ['Juiz ladrão. Escreve isso no mural.', 'surprised'],
    ['Hoje eu só abasteço e vou pra casa. Sem conversa.', 'neutral'],
  ],
  draw: [
    ['Empate. Ninguém pode provocar ninguém. O pior resultado.', 'neutral'],
    ['Empatou, mas a gente jogou melhor. Escreve isso.', 'neutral'],
  ],
};

const line = (speaker: CharacterId, [text, expression]: Line): DialogueLine => ({ speaker, text, expression: expression ?? 'neutral' });

const pick = <T,>(list: T[], seed: number): T => list[Math.abs(seed) % list.length];

const seedOf = (id: string, day: number) => [...id].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261 ^ day) >>> 3;

/** Fala de antes do jogo, de quem tem time. */
export function grenalPreLine(id: CharacterId, playerTeam: Team | undefined, day: number): DialogueLine[] | null {
  const team = TEAMS[id];
  if (!team) return null;
  const personal = PRE_PERSONAL[id];
  if (personal) return [line(id, personal)];
  const ally = !playerTeam || playerTeam === team;
  const pool = ally ? PRE_ALLY[team] : PRE_RIVAL[team];
  return [line(id, pick(pool, seedOf(id, day)))];
}

/** Reação depois do resultado. */
export function grenalPostLine(id: CharacterId, gameDay: number, today: number): DialogueLine[] | null {
  const team = TEAMS[id];
  if (!team) return null;
  const w = grenalWinner(gameDay);
  const mood = w === 'empate' ? 'draw' : w === team ? 'win' : 'lose';
  const first: DialogueLine = {
    speaker: 'narrador',
    text: `(${scoreLabel(gameDay)})`,
  };
  return [first, line(id, pick(POST[mood], seedOf(id, today)))];
}

/** Gritos de torcida no balão (no lugar do bordão, no dia do jogo). */
export const CHANTS: Record<Team, string[]> = {
  gremio: ['Hoje é Grêmio!', 'Dá-lhe, tricolor!', 'Azul, preto e branco!'],
  inter: ['Vamo, Inter!', 'Hoje é colorado!', 'Vermelho de fé!'],
};

export const GRENAL_LINES = {
  intro: (day: number): DialogueLine[] => [
    { speaker: 'narrador', text: `Hoje é dia de Gre-Nal! Metade da loja veio de azul, metade de vermelho. O resultado sai às 17:00 no rádio.` },
    { speaker: 'vivi', text: day > 3 ? 'De novo? Bora, Grêmio!' : 'Bora, Grêmio! Hoje eu vou ouvir provocação o dia inteiro, né?', expression: 'happy' },
  ],
};
