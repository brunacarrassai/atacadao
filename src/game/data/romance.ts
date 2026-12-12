import type { CharacterId, Expression } from './characters';
import type { DialogueLine } from './dialogues';

/**
 * "Oferta do dia": a história do Dorval e da Bruna. Os dois gostam um do
 * outro e nenhum tem coragem de falar. A Vivi assiste (e ajuda) em cinco
 * cenas, uma por dia, a partir do dia 2.
 */

const L = (speaker: CharacterId, text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker, text, expression });
const N = (text: string): DialogueLine => ({ speaker: 'narrador', text });

export type Tile = { x: number; y: number };

export interface SceneMove {
  who: 'dorval' | 'bruna';
  /** Destino (tile). */
  to: Tile;
  /** Para onde olhar ao chegar. */
  face: 'up' | 'down' | 'left' | 'right';
}

export interface RomanceScene {
  id: string;
  title: string;
  minDay: number;
  /** Janela de horário (minutos do dia). */
  window: { from: number; to: number };
  /** Quem ganha o balão de coração (a Vivi precisa chegar perto). */
  anchor: 'dorval' | 'bruna';
  /** Fala antes de alguém começar a andar (opcional). */
  before?: DialogueLine[];
  /** Quem anda até onde, antes da conversa. */
  moves: SceneMove[];
  lines: DialogueLine[];
  /** Depois de qual fala (índice em lines) os dois se dão um beijinho (opcional). */
  kissAfter?: number;
  /** Fala depois que quem andou voltou pro lugar (opcional). */
  after?: DialogueLine[];
}

/** Lugares de sempre (iguais aos SPAWNS). */
export const SPOTS = {
  bruna: { x: 14, y: 21 },
  dorval: { x: 20, y: 5 },
};

export const ROMANCE_SCENES: RomanceScene[] = [
  {
    id: 'oferta_1',
    title: 'O terceiro copinho',
    minDay: 2,
    window: { from: 9 * 60, to: 16 * 60 + 30 },
    anchor: 'bruna',
    before: [N('Lá do estoque, o Dorval aparece andando na direção da degustação. De novo.')],
    moves: [{ who: 'dorval', to: { x: 15, y: 21 }, face: 'left' }],
    lines: [
      L('dorval', 'Opa. Bruna. Passando aqui por acaso.', 'happy'),
      L('bruna', 'É a terceira vez hoje que você passa por acaso.'),
      L('dorval', 'O estoque é... grande. A gente se perde.', 'surprised'),
      L('bruna', 'Café?'),
      L('dorval', 'Por favor.', 'love'),
      N('Dorval vira o copinho de uma vez e faz uma careta enorme.'),
      L('dorval', 'Maravilhoso. Forte. Que nem... a pessoa que serve.', 'love'),
      L('bruna', '...', 'surprised'),
      L('dorval', 'Bom. A Cláudia me espera. A caixa. Tchau.', 'surprised'),
    ],
    after: [
      L('bruna', 'Vivi. Ele faz careta toda vez. Três vezes por dia.', 'surprised'),
      L('bruna', 'Você acha que ele odeia meu café?'),
      L('vivi', 'Bruna... acho que ele não vem pelo café.', 'happy'),
      L('bruna', 'Então ele vem por quê?'),
      L('bruna', '...', 'love'),
      L('bruna', 'Esquece que eu perguntei. A placa tá ouvindo.', 'love'),
    ],
  },
  {
    id: 'oferta_2',
    title: 'A caixa mais bonita do estoque',
    minDay: 3,
    window: { from: 9 * 60, to: 16 * 60 + 30 },
    anchor: 'dorval',
    before: [
      L('dorval', 'Vivi! Fica aqui. Ela tá vindo buscar copinho. Age natural.', 'surprised'),
      L('vivi', 'Eu tô agindo natural. Você que tá suando.', 'happy'),
    ],
    moves: [{ who: 'bruna', to: { x: 19, y: 5 }, face: 'right' }],
    lines: [
      L('bruna', 'Dorval. Vim buscar copinho. Acabou lá na frente.'),
      L('dorval', 'Claro! Separei. Quer dizer, tava aqui. Por acaso.', 'happy'),
      N('Dorval entrega uma caixa. Na lateral, escrito à mão com caneta permanente: "BRUNA".'),
      L('bruna', 'Você deu meu nome pra uma caixa.', 'surprised'),
      L('dorval', 'É a caixa mais bonita do estoque. Achei que combinava.', 'love'),
      L('bruna', '...Ela é bonita mesmo.', 'love'),
      L('bruna', 'A caixa. Tô falando da caixa.', 'surprised'),
      L('dorval', 'Claro. A caixa.', 'love'),
    ],
    after: [
      L('dorval', 'Vivi. Ela disse que é bonita.', 'love'),
      L('dorval', 'A caixa? Ou ela? Ou EU? O que isso significa?', 'surprised'),
      L('vivi', 'Significa que você deu o nome dela pra uma caixa, Dorval.', 'happy'),
      L('dorval', 'Que aura da porra.', 'love'),
    ],
  },
  {
    id: 'oferta_3',
    title: 'Uma hipótese',
    minDay: 4,
    window: { from: 9 * 60, to: 16 * 60 + 30 },
    anchor: 'bruna',
    moves: [],
    lines: [
      L('bruna', 'Vivi. Preciso de uma informação. Pra fins de pesquisa de mercado.'),
      L('bruna', 'O que o Dorval gosta? De bebida. Por exemplo.'),
      L('vivi', 'Ah, o Dorval odeia café forte. Ele mesmo me contou.', 'happy'),
      L('bruna', '...', 'surprised'),
      L('bruna', 'Ele toma três copinhos do meu café extraforte. Por dia. Há três meses.', 'surprised'),
      L('vivi', 'Pois é.', 'happy'),
      L('bruna', 'Então ele vem aqui... por mim.', 'love'),
      L('bruna', 'Amanhã eu vou trazer café fraco. Com açúcar. Só pra testar uma hipótese.', 'love'),
      L('bruna', 'E Vivi: a placa não pode saber disso.'),
    ],
  },
  {
    id: 'oferta_4',
    title: 'Café fraco, com açúcar',
    minDay: 5,
    window: { from: 9 * 60, to: 16 * 60 + 30 },
    anchor: 'bruna',
    before: [N('O Dorval vem do estoque. A Bruna esconde uma garrafa térmica nova atrás da placa.')],
    moves: [{ who: 'dorval', to: { x: 15, y: 21 }, face: 'left' }],
    lines: [
      L('dorval', 'Bruna. Passando por acaso. De novo.', 'happy'),
      L('bruna', 'Hoje é outro café. Experimenta.'),
      N('Dorval se prepara pra careta. Ela não vem.'),
      L('dorval', 'Isso é... fraco. Com açúcar. É exatamente como eu gosto.', 'surprised'),
      L('dorval', 'Como você sabia?', 'surprised'),
      L('bruna', 'Três meses de careta, Dorval.', 'happy'),
      L('dorval', '...', 'love'),
      L('dorval', 'Que aura da porra.', 'love'),
      N('A Bruna ri. Alto. A Vivi nunca tinha ouvido a Bruna rir.'),
      L('dorval', 'Bruna... sábado tem o churrasco do Fulber. Você quer ir? Comigo?', 'love'),
      L('bruna', 'Vou pensar.'),
      L('dorval', 'Claro! Pensa! Tem tempo! Tchau!', 'surprised'),
    ],
    after: [
      L('vivi', 'Bruna! "Vou pensar"?!', 'surprised'),
      L('bruna', 'Já pensei. É sim.', 'love'),
      L('bruna', 'Mas ele não precisa saber ainda. Mistério é estratégia de marketing.', 'happy'),
    ],
  },
  {
    id: 'oferta_5',
    title: 'Oferta: sem limite por CPF',
    minDay: 6,
    window: { from: 15 * 60 + 30, to: 17 * 60 },
    anchor: 'bruna',
    before: [N('Fim de tarde. O sol entra pela porta. A Bruna chama o Dorval pelo rádio do estoque.')],
    moves: [
      { who: 'bruna', to: { x: 16, y: 23 }, face: 'right' },
      { who: 'dorval', to: { x: 17, y: 23 }, face: 'left' },
    ],
    lines: [
      L('dorval', 'Você me chamou? Aconteceu alguma coisa? Derrubaram a pirâmide de milho?', 'surprised'),
      L('bruna', 'Não. Eu queria te dar uma coisa.'),
      N('A Bruna entrega uma plaquinha escrita à mão, no mesmo estilo da placa de OFERTA.'),
      N('Nela está escrito: "OFERTA: EU. No sábado. Sem limite por CPF."'),
      L('dorval', '...', 'surprised'),
      L('bruna', 'É um sim. Pro churrasco. E pro resto também, se você quiser.', 'love'),
      L('dorval', 'Bruna, eu tomei café extraforte por três meses por você.', 'love'),
      L('bruna', 'Eu sei. Eu contei os copinhos.', 'love'),
      N('A Bruna fica na ponta dos pés e dá um beijinho rápido no Dorval.'),
      L('dorval', '...a aura... da porra...', 'love'),
      N('O Dorval trava. Completamente. Nem pisca.'),
      L('vivi', 'Finalmente! A loja inteira tava torcendo!', 'love'),
      L('dorval', 'A loja inteira SABIA?', 'surprised'),
      L('bruna', 'A placa sabia. Eu contei pra ela.', 'happy'),
    ],
    kissAfter: 8,
    after: [N('Dorval e Bruna agora estão namorando. A placa de OFERTA parece mais orgulhosa que nunca.')],
  },
];

/**
 * Cena depois que os dois começam a namorar: a Vivi flagra um selinho
 * escondido no estoque. A Bruna vai até o Dorval antes (dá pra ver os dois
 * juntinhos de longe, com corações); quando a Vivi chega perto, a cena começa.
 */
export const COUPLE_SCENE = {
  id: 'flagra_estoque',
  title: 'Conferindo mercadoria',
  /** Dias depois do começo do namoro. */
  daysAfter: 1,
  window: { from: 13 * 60, to: 16 * 60 + 30 },
  /** Onde a Bruna se esconde (ao lado do Dorval, atrás das caixas). Tenta na ordem. */
  hideouts: [
    { x: 21, y: 5 },
    { x: 19, y: 5 },
    { x: 20, y: 6 },
  ] as Tile[],
  lines: [
    N('Atrás das caixas do estoque, a Vivi pega o Dorval e a Bruna no meio de um selinho.'),
    L('dorval', 'VIVI! A gente tava... conferindo mercadoria.', 'surprised'),
    L('bruna', 'Isso. Conferindo. A validade.', 'surprised'),
    L('vivi', 'A validade de quê, exatamente?', 'happy'),
    L('dorval', 'Da... Cláudia.', 'surprised'),
    L('bruna', 'Ela vence em 2027. Tá ótima. Super dentro do prazo.', 'happy'),
    L('vivi', 'Uhum. Continuem conferindo. Eu não vi nada.', 'happy'),
    L('dorval', 'Que aura da porra... de vergonha.', 'love'),
    L('bruna', 'Volto pra degustação. Agora. Normalmente. Tchau, Cláudia.', 'love'),
  ] as DialogueLine[],
};

/** Novos papéis depois do fim da história. */
export const COUPLE_ROLES = {
  dorval: 'Guardião do estoque · namorado da Bruna',
  bruna: 'Promotora · namorada do Dorval',
};

/** Falas soltas da Bruna antes do namoro (ela gosta dele também). */
export const BRUNA_CRUSH_IDLE: DialogueLine[][] = [
  [L('bruna', 'O Dorval já passou aqui hoje? Pergunto pela estatística da degustação. Só isso.')],
  [L('bruna', 'Eu guardo o copinho mais bonito pra quando o Dorval vem. Os outros são todos iguais. Esse tem menos amassado.', 'love')],
  [L('bruna', 'O Dorval chama todas as caixas pelo nome. Isso é estranho. E fofo. Estranhamente fofo.', 'love')],
];

/** Falas soltas depois do namoro. */
export const COUPLE_IDLE: Record<'dorval' | 'bruna', DialogueLine[][]> = {
  dorval: [
    [L('dorval', 'A Bruna trouxe café fraco pra mim hoje de novo. Numa garrafa só minha. Vivi, eu tô vivendo um sonho.', 'love')],
    [L('dorval', 'Coloquei a plaquinha "OFERTA: EU" do lado da Cláudia. As duas se dão bem.', 'love')],
    [L('dorval', 'A gente vai no churrasco do Fulber juntos. Eu vou de camisa social. Será que é demais?', 'surprised')],
  ],
  bruna: [
    [L('bruna', 'Agora a degustação tem dois cafés: o extraforte, pra clientes, e o fraco com açúcar. Esse não é pra clientes.', 'love')],
    [L('bruna', 'O Dorval passa aqui quatro vezes por dia agora. Eu não reclamo. A placa também não.', 'happy')],
    [L('bruna', 'Obrigada, Vivi. Sem você eu ainda tava contando copinhos.', 'love')],
  ],
};
