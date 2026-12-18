import type { CharacterId, Expression } from './characters';
import type { DialogueLine } from './dialogues';

/**
 * "Cochilo do coração": o Tito gosta da Vivi. Ele é tímido, mas nem tanto:
 * dá umas indiretas, foge quando fica sem graça e volta no dia seguinte.
 * As cenas aparecem conversando com ele, conforme a amizade sobe (uma por dia).
 * Só quando a Vivi é a protagonista, e só se ela não estiver com a Bruna.
 */
const T = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'tito', text, expression });
const V = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'vivi', text, expression });
const N = (text: string): DialogueLine => ({ speaker: 'narrador', text });

export interface TitoStep {
  id: string;
  title: string;
  /** Corações com o Tito necessários. */
  hearts: number;
  /** A partir de que horário (minutos do dia). */
  from?: number;
  lines: DialogueLine[];
}

export const TITO_STEPS: TitoStep[] = [
  {
    id: 'cochilo',
    title: 'Conferindo as caixas por dentro',
    hearts: 1,
    lines: [
      N('O Tito está encostado numa pilha de caixas, de olhos fechados. Ele abre um olho quando a Vivi chega.'),
      T('Não tô dormindo. Tô conferindo as caixas... por dentro.', 'happy'),
      V('De olho fechado?', 'happy'),
      T('É uma técnica avançada. Poucos dominam.'),
      T('...Mas se for você chegando, eu acordo rapidinho.', 'love'),
      T('Quer dizer. Pra qualquer pessoa. Eu sou muito profissional.', 'surprised'),
      V('Tá bom, Tito.', 'happy'),
    ],
  },
  {
    id: 'cafe',
    title: 'Café do jeito certo',
    hearts: 2,
    lines: [
      T('Toma. Café com leite, pouco açúcar. É assim, né?'),
      V('Como você sabe?', 'surprised'),
      T('Eu presto atenção nas coisas. Nas caixas... nas pessoas. Em algumas pessoas.', 'love'),
      T('Bebe antes que esfrie. Senão eu vou ter que fingir que não fui eu.', 'happy'),
      N('O café está exatamente do jeito que a Vivi gosta. (+15 energia)'),
    ],
  },
  {
    id: 'grenal',
    title: 'Hipoteticamente',
    hearts: 3,
    lines: [
      T('Vivi. Pergunta séria.'),
      T('Uma gremista assistiria um Gre-Nal do lado de um colorado? Hipoteticamente.', 'surprised'),
    ],
  },
  {
    id: 'declaracao',
    title: 'Ensaiado no cochilo',
    hearts: 4,
    from: 15 * 60,
    lines: [
      N('No fim da tarde, o Tito espera a Vivi perto do estoque. Ele está com as mãos nos bolsos e não para quieto.'),
      T('Vivi. Eu ensaiei isso o dia inteiro. No cochilo também.'),
      T('Eu gosto de você. Não do jeito colega de firma. Do outro jeito.', 'love'),
      T('Pronto, falei. Agora você pode rir. Mas ri baixinho.', 'surprised'),
    ],
  },
  {
    id: 'encontro',
    title: 'Território neutro',
    hearts: 4,
    from: 12 * 60,
    lines: [
      N('No intervalo do almoço, o Tito leva a Vivi pra tomar sorvete na praça em frente ao Atacadão.'),
      T('Escolhi chocolate porque não é vermelho nem azul. Território neutro.', 'happy'),
      V('Você pensou nisso?', 'happy'),
      T('Pensei em tudo. Menos no que eu ia falar agora.', 'surprised'),
      N('Os dois ficam em silêncio olhando o movimento da rua. Não é um silêncio ruim.'),
      T('Vivi... posso?', 'love'),
      N('Ele se inclina e dá um beijo rápido nela. Depois fica vermelho até a orelha.'),
      T('Sou colorado. Vermelho é minha cor natural.', 'love'),
      V('Bobo.', 'love'),
    ],
  },
];

export const TITO_LINES = {
  grenalChoice: ['Só se o colorado aguentar perder', 'Depende de quem é o colorado'],
  grenalA: [T('Aguento. Por você eu aguento até isso.', 'love'), T('...Era hipotético. Tchau.', 'surprised'), N('Ele sai andando rápido e tropeça numa caixa vazia.')],
  grenalB: [T('Ele é legal. Meio dorminhoco. Mas legal.', 'happy'), T('...Era hipotético. Tchau.', 'surprised'), N('Ele sai andando rápido e tropeça numa caixa vazia.')],
  confessChoice: ['Eu também gosto de você, Tito', 'Me dá um tempinho pra pensar'],
  accept: [
    V('Eu também gosto de você, Tito.', 'love'),
    T('...Sério? Tipo, sério sério?', 'surprised'),
    V('Sério sério.', 'happy'),
    T('Então amanhã, no almoço, sorvete na praça? Eu pago. Eu acho. Vou ver o saldo.', 'happy'),
  ],
  wait: [V('Me dá um tempinho pra pensar?'), T('Claro. Eu sou bom em esperar. Eu cochilo enquanto isso.', 'happy')],
  /** Quando a Vivi já está com a Bruna. */
  taken: [T('A Bruna é uma sortuda, sabia? ...Esquece que eu falei.', 'surprised')],
  dating: [
    [T('Guardei o melhor canto do sofá da copa pra você. Tive que lutar com o Thiago.', 'happy')],
    [T('Sonhei com você no cochilo do almoço. Melhor cochilo da semana.', 'love')],
    [T('Se a Anna perguntar, eu tô conferindo caixa perto de você por motivos profissionais.', 'happy')],
    [T('No Gre-Nal a gente fica de bem até o apito inicial. Depois é guerra.', 'happy')],
    [T('Tô aprendendo a fazer café do teu jeito. Ainda erro o açúcar.', 'neutral')],
    [T('O Matheus perguntou se a gente tá namorando. Eu fingi que dormi.', 'surprised')],
  ] as DialogueLine[][],
  javas: [T('Sexta no Javas com a namorada. Nunca achei que ia falar essa frase.', 'love')],
  grenalPre: [T('Hoje a gente é rival. Mas só até as cinco. Depois eu te pago um sorvete, ganhe quem ganhar.', 'love')],
  bouquetBlocked: [{ speaker: 'narrador', text: 'A Vivi lembra do Tito e guarda o buquê de volta.' } as DialogueLine],
  role: 'Conferente de mercadoria · namorado da Vivi',
};

export const TITO_ID: CharacterId = 'tito';
