import type { CharacterId, Expression } from './characters';
import type { DialogueLine } from './dialogues';

/**
 * Briga da firma: de tempos em tempos dois colegas amanhecem brigados por
 * alguma bobagem. A Vivi ouve os dois lados e escolhe: dar razão a um,
 * fazer as pazes (só depois de ouvir os dois) ou não se meter.
 */
export interface Fight {
  id: string;
  a: CharacterId;
  b: CharacterId;
  /** "por causa ..." (já com a preposição: "do", "da"...) */
  topic: string;
  sideA: DialogueLine[];
  sideB: DialogueLine[];
  /** Quando a Vivi dá razão a A (fala de A, depois de B). */
  winA: DialogueLine[];
  winB: DialogueLine[];
  peace: DialogueLine[];
  /** Balão de quem está brigado. */
  sulk: Partial<Record<CharacterId, string[]>>;
}

const L = (speaker: CharacterId | 'narrador', text: string, expression: Expression = 'neutral'): DialogueLine =>
  speaker === 'narrador' ? { speaker, text } : { speaker, text, expression };

export const FIGHTS: Fight[] = [
  {
    id: 'paodequeijo',
    a: 'thiago',
    b: 'fulber',
    topic: 'do último pão de queijo da copa',
    sideA: [
      L('thiago', 'O pão de queijo era MEU. Eu deixei separado, com um guardanapo em cima.', 'surprised'),
      L('thiago', 'Guardanapo em cima é reserva. Todo mundo sabe disso. É lei da copa.'),
    ],
    sideB: [
      L('fulber', 'Tava sozinho na bandeja, sem nome nenhum. Pão de queijo sem nome é patrimônio da copa.'),
      L('fulber', 'Guardanapo? Achei que era pra eu limpar a mão depois. Faz sentido, vai.', 'happy'),
    ],
    winA: [
      L('thiago', 'Viu, Fulber? Até a Vivi concorda. Guardanapo é reserva!', 'happy'),
      L('fulber', 'Tá bom, tá bom... Traidora.', 'surprised'),
    ],
    winB: [
      L('fulber', 'Patrimônio da copa! Obrigado, Vivi. Justiça no Atacadão.', 'happy'),
      L('thiago', 'Inacreditável. Vou começar a escrever meu nome no pão.', 'surprised'),
    ],
    peace: [
      L('narrador', 'A Vivi chama os dois pra copa.'),
      L('fulber', '...Tá. Amanhã eu trago um saco de pão de queijo pra você.'),
      L('thiago', 'Congelado não vale.', 'neutral'),
      L('fulber', 'Da padaria, então. Quentinho.', 'happy'),
      L('thiago', 'Aí sim. Paz na copa.', 'happy'),
      L('narrador', 'Os dois apertam as mãos. O guardanapo continua sendo um mistério.'),
    ],
    sulk: { thiago: ['Hmpf.', 'Guardanapo é reserva...'], fulber: ['Patrimônio da copa.', 'Hmpf.'] },
  },
  {
    id: 'planilha',
    a: 'keila',
    b: 'matheus',
    topic: 'da planilha de etiquetas',
    sideA: [
      L('keila', 'O Matheus mexeu na MINHA planilha de etiquetas. Mudou a cor das colunas. Sem avisar.', 'surprised'),
      L('keila', 'Eu levei três dias pra deixar aquelas cores combinando.'),
    ],
    sideB: [
      L('matheus', 'Eu só deixei as perdas em vermelho. Prevenção de perdas, né? É literalmente o meu trabalho.'),
      L('matheus', 'E o verde dela era feio. Pronto, falei.', 'surprised'),
    ],
    winA: [
      L('keila', 'Obrigada! Planilha minha, cores minhas. Simples.', 'happy'),
      L('matheus', 'Tá. Vou fazer a minha planilha. Com as cores que EU quiser.', 'surprised'),
    ],
    winB: [
      L('matheus', 'Vermelho pra perda é padrão mundial. Valeu, Vivi.', 'happy'),
      L('keila', 'Vou bloquear a planilha com senha. Sério.', 'surprised'),
    ],
    peace: [
      L('narrador', 'A Vivi junta os dois na frente do computador.'),
      L('keila', 'Tá. As perdas podem ficar em vermelho.'),
      L('matheus', 'E o resto volta pro teu verde. ...Que nem é tão feio assim.', 'happy'),
      L('keila', 'Vou fazer uma aba nova só pra você. Com legenda.', 'happy'),
      L('narrador', 'A planilha agora tem 14 abas. Todo mundo está feliz.'),
    ],
    sulk: { keila: ['Minha planilha...', 'Hmpf.'], matheus: ['Vermelho é padrão.', 'Hmpf.'] },
  },
  {
    id: 'carona',
    a: 'ana',
    b: 'alano',
    topic: 'do banco da frente na carona',
    sideA: [
      L('ana', 'Eu pedi o banco da frente primeiro. Mandei "frente" no grupo às 6:40 da manhã.', 'surprised'),
      L('ana', 'Tem print. Quer ver o print?'),
    ],
    sideB: [
      L('alano', 'Ela mandou "frente", mas eu já tava sentado no carro. Posse é posse.'),
      L('alano', 'Ninguém lê o grupo às 6:40. Nem o motorista.', 'surprised'),
    ],
    winA: [
      L('ana', 'O print não mente! Amanhã o banco é meu.', 'happy'),
      L('alano', 'Tá, eu vou atrás. Com o joelho no queixo.', 'surprised'),
    ],
    winB: [
      L('alano', 'Posse é posse. Obrigado pela justiça.', 'happy'),
      L('ana', 'Nunca mais te dou carona no MEU dia de carro.', 'surprised'),
    ],
    peace: [
      L('narrador', 'A Vivi propõe um revezamento.'),
      L('ana', 'Segunda, quarta e sexta eu vou na frente.'),
      L('alano', 'Terça e quinta sou eu. E sábado quem chegar primeiro.', 'happy'),
      L('ana', 'Fechado. Vou fazer uma tabela.', 'happy'),
      L('narrador', 'Ninguém pediu tabela. A Keila já ofereceu ajuda.'),
    ],
    sulk: { ana: ['Tem print.', 'Hmpf.'], alano: ['Posse é posse.', 'Hmpf.'] },
  },
];

/** Primeira briga no dia 4, depois a cada 9 dias, em rodízio. */
export function fightForDay(day: number): Fight | null {
  if (day < 4 || (day - 4) % 9 !== 0) return null;
  return FIGHTS[((day - 4) / 9) % FIGHTS.length];
}

export const fightIntro = (f: Fight, nameA: string, nameB: string): DialogueLine[] => [
  L('narrador', `Clima tenso na loja: ${nameA} e ${nameB} não estão se falando por causa ${f.topic}.`),
  L('vivi', 'Ai, ai. Será que eu me meto?', 'surprised'),
];
