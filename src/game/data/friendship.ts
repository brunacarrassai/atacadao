import type { CharacterId } from './characters';
import type { DialogueLine } from './dialogues';
import type { ItemId } from './items';
import { onProtagonistChange } from '../protagonist';
import { BRUNA_EVENTS_FOR_DORVAL, VIVI_FRIEND } from './dating';

/** Personagens com quem dá pra fazer amizade (todos; o protagonista sai da lista). */
export type FriendId = CharacterId;
export const ALL_FRIENDS: FriendId[] = ['anna', 'vivi', 'dorval', 'ana', 'bruna', 'keila', 'gio', 'matheus', 'tito', 'calebe', 'alana', 'ruiva', 'babi', 'fulber', 'lui', 'thiago', 'emi', 'alano', 'evelyn', 'luiz', 'fantasias', 'brayan'];
/** Colegas do protagonista atual (muda com a seleção de personagem). */
export const FRIENDS: FriendId[] = ALL_FRIENDS.filter((id) => id !== 'vivi');

export const POINTS_PER_HEART = 20;
export const MAX_HEARTS = 5;
export const MAX_POINTS = POINTS_PER_HEART * MAX_HEARTS;

/** Pontos ganhos por ação. */
export const FRIENDSHIP_GAIN = {
  dailyTalk: 8,
  gift: 15,
  /** Presente favorito vale bem mais. */
  favorite: 30,
  questHelp: 20,
} as const;

export interface HeartEvent {
  id: string;
  hearts: number;
  title: string;
  lines: DialogueLine[];
}

export interface FriendDef {
  role: string;
  gift: DialogueLine[];
  giftRepeat: DialogueLine[];
  /** O que esse colega mais ama: entregar rende muito mais amizade. */
  favorite?: { item: ItemId; lines: DialogueLine[] };
  /** Se definido, o colega recusa café (ex.: o Calebe) com estas falas. */
  noCoffee?: DialogueLine[];
  events: HeartEvent[];
}

const L = (speaker: DialogueLine['speaker'], text: string, expression: DialogueLine['expression'] = 'neutral'): DialogueLine => ({
  speaker,
  text,
  expression,
});

export const FRIEND_DEFS: Record<FriendId, FriendDef> = {
  anna: {
    role: 'Veterana da entrada',
    favorite: {
      item: 'cigarro',
      lines: [
        L('anna', 'Vivi... um maço? Você me conhece melhor do que o seu Arlindo, e ele me conhece há três anos.', 'surprised'),
        L('anna', 'Pausa de cinco minutos lá fora. Se perguntarem, eu fui olhar a porta automática por fora.', 'happy'),
        L('anna', 'Obrigada, amiga. De verdade.', 'love'),
      ],
    },
    gift: [
      L('anna', 'Café pra mim? Vivi, você entendeu como funciona amizade no varejo.', 'love'),
      L('anna', 'Primeiro gole do dia que eu não paguei. Vou lembrar disso.', 'happy'),
    ],
    giftRepeat: [L('anna', 'Já tomei o que você trouxe hoje. Se eu tomar mais um, começo a atender a porta automática.', 'happy')],
    events: [
      {
        id: 'anna_leite',
        hearts: 2,
        title: 'A promoção de leite condensado',
        lines: [
          L('anna', 'Senta aqui. Lembra que eu falei da promoção de leite condensado?'),
          L('vivi', 'Você disse que eu não ia querer saber.', 'surprised'),
          L('anna', 'Agora você é de confiança. Era R$ 1,99 a lata, limite de três por CPF.'),
          L('anna', 'Às 7h tinha gente com o CPF da avó, do tio e do cachorro. Um senhor montou barraca no corredor 2.', 'surprised'),
          L('anna', 'Às 9h acabou o estoque. Às 9h05 eu negociei a paz distribuindo brigadeiro que a Ana fez em casa.'),
          L('vivi', 'Você salvou o Atacadão com brigadeiro?', 'surprised'),
          L('anna', 'Salvei. Mas oficialmente, isso nunca aconteceu.', 'love'),
        ],
      },
      {
        id: 'anna_porta',
        hearts: 4,
        title: 'Por que a Anna olha a porta',
        lines: [
          L('vivi', 'Anna... por que você fica olhando a porta automática abrir pro nada?'),
          L('anna', 'No meu primeiro dia, eu quase fui embora na hora do almoço. Tava tudo errado, eu tava com medo.', 'surprised'),
          L('anna', 'Fiquei parada aqui, decidindo. Aí a porta abriu sozinha. Sem ninguém. Só abriu.'),
          L('anna', 'Pensei: se até a porta tá me dando uma chance, eu posso ficar mais um pouco.'),
          L('anna', 'Três anos depois, cá estou. Eu olho ela pra lembrar.', 'happy'),
          L('vivi', 'Que bom que você ficou.', 'love'),
          L('anna', 'Que bom que você também tá ficando.', 'love'),
        ],
      },
    ],
  },
  dorval: {
    role: 'Responsável pelo estoque',
    favorite: {
      item: 'maconha',
      lines: [
        L('dorval', 'Vivi... de onde veio isso?', 'surprised'),
        L('vivi', 'Achados e perdidos do estoque.'),
        L('dorval', 'O estoque provê. Eu sempre disse.', 'happy'),
        L('dorval', 'Vou guardar pra depois do expediente. Depois, entendeu? Responsabilidade acima de tudo.'),
        L('dorval', 'Você é das minhas, novata.', 'love'),
      ],
    },
    gift: [
      L('dorval', 'Café de presente... Não é o da Bruna, mas vale. Vou guardar o copo de lembrança.', 'surprised'),
      L('dorval', 'Brincadeira. Ou não. O estoque tem espaço pra tudo.', 'happy'),
    ],
    giftRepeat: [L('dorval', 'Já tô com cafeína suficiente pra organizar o estoque em ordem alfabética. De novo.')],
    events: [
      {
        id: 'dorval_claudia1',
        hearts: 2,
        title: 'Quem é a Cláudia',
        lines: [
          L('vivi', 'Dorval, por que a caixa se chama Cláudia?'),
          L('dorval', 'Chegou em 2021, sem nota fiscal, sem remetente. Ninguém reclamou, ninguém veio buscar.'),
          L('dorval', 'Dei o nome da minha avó. Ninguém também sabia o que ela carregava na bolsa.', 'happy'),
          L('dorval', 'Um dia, quando a gente for amigo de verdade, eu te chamo pra abrir.'),
          L('vivi', 'Isso é uma promessa?', 'surprised'),
          L('dorval', 'É uma promessa de estoquista. Vale mais que nota fiscal.', 'love'),
          L('dorval', 'E não conta pra Bruna que eu tenho uma caixa com nome de avó. Ela pode achar que eu sou... sentimental.', 'surprised'),
        ],
      },
      {
        id: 'dorval_claudia2',
        hearts: 4,
        title: 'O que tem dentro da Cláudia',
        lines: [
          L('dorval', 'Vivi. Chegou a hora. Pega o estilete.', 'surprised'),
          {
            speaker: 'narrador',
            text: 'Dorval corta a fita da Cláudia com toda a cerimônia possível. A caixa range.',
          },
          {
            speaker: 'narrador',
            text: 'Dentro: um Papai Noel de plástico que canta, 40 metros de pisca-pisca e um bilhete dobrado.',
          },
          L('vivi', '"Quem abrir esta caixa fica responsável pela decoração de Natal do Atacadão. Boa sorte." Assinado: estoquista de 2021.', 'surprised'),
          L('dorval', '...A gente tá em dezembro, né?', 'surprised'),
          L('vivi', 'A gente fecha a caixa e finge que não viu?'),
          L('dorval', 'Tarde demais. O Papai Noel já começou a cantar.', 'happy'),
          L('dorval', 'Sabe, eu tinha medo de abrir sozinho. Foi bom abrir com uma amiga.', 'love'),
          L('dorval', '...Você acha que a Bruna gosta de pisca-pisca? Pergunto por nada.', 'love'),
        ],
      },
    ],
  },
  ana: {
    role: 'Operadora do caixa 1 · namorada da Keila',
    favorite: {
      item: 'guitarra',
      lines: [
        L('ana', 'Vivi... isso é uma guitarra preta. Igualzinha àquela que eu namoro na vitrine faz anos.', 'surprised'),
        L('ana', 'Corpo preto, ferragem cromada... é ela. É ELA.', 'surprised'),
        L('ana', 'A Keila vai dizer que a gente não tem espaço em casa. A Keila vai ter que aceitar.', 'happy'),
        L('ana', 'Vou aprender uma música só pra tocar pra vocês duas. Obrigada, de verdade.', 'love'),
      ],
    },
    gift: [
      L('ana', 'Ai, que fofa! Tô no turno desde as seis, isso é praticamente um resgate.', 'love'),
    ],
    giftRepeat: [L('ana', 'Mais um café e eu passo 60 itens por minuto. Melhor não testar os limites da física.', 'happy')],
    events: [
      {
        id: 'ana_recorde',
        hearts: 2,
        title: 'O recorde dos 47 itens',
        lines: [
          L('ana', 'Lembra do meu recorde de 47 itens por minuto? Ninguém acredita.'),
          L('ana', 'Foi no dia que o sistema caiu. Eu passei tudo de cabeça. Sabia o preço de cada coisa da loja.', 'surprised'),
          L('ana', 'Quando o sistema voltou, bateu centavo por centavo. O seu Arlindo disse que foi "sorte".'),
          L('vivi', 'Eu acredito em você.', 'happy'),
          L('ana', 'Sério? Você é a primeira pessoa que fala isso sem rir.', 'love'),
        ],
      },
      {
        id: 'ana_nome',
        hearts: 4,
        title: 'Ana com um N',
        lines: [
          L('ana', 'Confissão: quando eu era criança, queria trocar meu nome pra Anna, com dois N. Achava mais chique.', 'happy'),
          L('vivi', 'E agora?'),
          L('ana', 'Agora acho que um N só é mais rápido de assinar no caderno de ponto. Prioridades mudam.'),
          L('ana', 'Mas, sério: fazia tempo que eu não tinha alguém pra conversar no intervalo.', 'love'),
          L('ana', 'Amanhã almoça com a gente? Eu e a Keila. Eu trago a marmita, você traz a fofoca, e a Keila traz etiqueta pra tudo.', 'happy'),
          L('vivi', 'Fechado. Eu tenho muita fofoca do estoque.', 'love'),
          L('ana', 'Ela vai ficar feliz. A Keila já disse que você é a única novata que alinha rótulo sem ninguém mandar.', 'love'),
        ],
      },
    ],
  },
  bruna: {
    role: 'Promotora da degustação',
    favorite: {
      item: 'sapo_pelucia',
      lines: [
        L('bruna', '...Um sapo.', 'surprised'),
        L('bruna', 'Você me deu um sapo.'),
        L('bruna', 'Ninguém nunca me deu um sapo. Como você sabia que eu amo sapos?', 'surprised'),
        L('vivi', 'Você tem cara de quem ama sapos.', 'happy'),
        L('bruna', 'Vou chamar ele de Oferta. Ele vai ficar do lado da placa.', 'love'),
      ],
    },
    gift: [
      L('bruna', 'Café... que não é da minha degustação. Isso é quase uma traição.', 'surprised'),
      L('bruna', 'Aceito. Mas a placa não pode saber.', 'love'),
    ],
    giftRepeat: [L('bruna', 'Já bebi o seu hoje. Se eu exagerar, começo a oferecer café pra pirâmide de milho.')],
    events: [
      {
        id: 'bruna_placa',
        hearts: 2,
        title: 'A placa sem oferta',
        lines: [
          L('bruna', 'Quer saber um segredo da placa de OFERTA?'),
          L('bruna', 'Eu fui contratada pra uma promoção de café que foi cancelada. Ninguém me avisou.'),
          L('vivi', 'Espera... então esse café é...', 'surprised'),
          L('bruna', 'Meu. Eu trago de casa faz três meses. A garrafa térmica é da minha mãe.'),
          L('vivi', 'Bruna! Por que você não falou nada?', 'surprised'),
          L('bruna', 'Ninguém perguntou. E eu gosto de ver as pessoas felizes com um copinho.', 'happy'),
        ],
      },
      {
        id: 'bruna_amizade',
        hearts: 4,
        title: 'Oferta especial',
        lines: [
          L('bruna', 'Eu mandei fazer uma placa nova. Fecha os olhos.'),
          { speaker: 'narrador', text: 'Bruna vira uma plaquinha escrita à mão: "OFERTA: AMIZADE. Sem limite por CPF."' },
          L('vivi', 'Bruna... isso é a coisa mais fofa que já aconteceu nesse mercado.', 'love'),
          L('bruna', 'Não espalha. Eu tenho uma reputação de pessoa misteriosa.', 'happy'),
          L('bruna', 'Mas é sério. Obrigada por sempre parar pra conversar.', 'love'),
        ],
      },
    ],
  },
  keila: {
    role: 'Etiquetadora oficial · namorada da Ana',
    favorite: {
      item: 'kiwi',
      lines: [
        L('keila', 'KIWI?! Vivi, você sabia que kiwi é a fruta mais bem etiquetada do mundo? Cada um vem com um adesivinho!', 'surprised'),
        L('keila', 'Olha esse adesivo. Reto. Centralizado. Perfeito.', 'love'),
        L('keila', 'A Ana não gosta de kiwi. Ou seja: é todo meu. Obrigada!', 'happy'),
      ],
    },
    gift: [
      L('keila', 'Café?! Pra mim?! Isso vai me dar energia pra etiquetar o corredor 3 inteiro antes do almoço.', 'surprised'),
      L('keila', 'Obrigada, Vivi. De verdade.', 'love'),
    ],
    giftRepeat: [L('keila', 'Já tomei o seu hoje! Mais um e eu começo a etiquetar os clientes.', 'happy')],
    events: [
      {
        id: 'keila_guerra',
        hearts: 2,
        title: 'A guerra das etiquetas',
        lines: [
          L('keila', 'Vivi, preciso te contar da Grande Guerra das Etiquetas.', 'surprised'),
          L('keila', 'Um dia eu cheguei e todas as etiquetas do corredor 2 estavam trocadas. Feijão a R$ 89. Papel higiênico a R$ 0,50.'),
          L('keila', 'Investiguei por uma semana. Câmera, digital, interrogatório no estoque.'),
          L('vivi', 'E quem foi?', 'surprised'),
          L('keila', 'O seu Arlindo. Disse que era um "teste de atenção da equipe".'),
          L('keila', 'Eu passei no teste. Ele ganhou um mês de etiqueta torta na porta da sala dele.', 'happy'),
        ],
      },
      {
        id: 'keila_sonho',
        hearts: 4,
        title: 'O Mercadinho da Keila',
        lines: [
          L('keila', 'Posso te mostrar uma coisa? Não ri.'),
          { speaker: 'narrador', text: 'Keila tira do bolso um caderninho cheio de desenhos de prateleiras e etiquetas escritas à mão.' },
          L('keila', 'É o Mercadinho da Keila. Um dia eu vou ter o meu. Pequeno, com tudo alinhado e etiqueta escrita à mão.', 'love'),
          L('vivi', 'Keila, isso é lindo. Por que eu riria?', 'surprised'),
          L('keila', 'Porque todo mundo acha que é só mania de etiqueta. Mas é sonho mesmo.'),
          L('keila', 'A Ana vai cuidar do caixa, óbvio. A gente já escolheu até a cor do toldo. Verde. Foi briga, mas foi verde.', 'love'),
          L('keila', 'E a primeira contratada vai ser você. Já tem até etiqueta com seu nome.', 'happy'),
        ],
      },
    ],
  },
  gio: {
    role: 'Locutor do alto-falante',
    gift: [
      L('gio', 'ATENÇÃO, SENHORES CLIENTES: o Gio acaba de ganhar um café!', 'surprised'),
      L('gio', '...Tá, não anunciei de verdade. Mas no meu coração anunciei. Valeu, Vivi!', 'love'),
    ],
    giftRepeat: [L('gio', 'Mais um café e minha voz fica uma oitava acima. O alto-falante não aguenta.', 'happy')],
    events: [
      {
        id: 'gio_anuncios',
        hearts: 2,
        title: 'Os anúncios proibidos',
        lines: [
          L('gio', 'Vivi, posso confessar? Tem dias que eu invento anúncio só pra animar a loja.', 'happy'),
          L('gio', '"Atenção: promoção de abraço no corredor 2." Duas senhoras se abraçaram. Uma chorou. Foi lindo.', 'love'),
          L('gio', '"Atenção: quem estiver de meia diferente ganha um sorriso no caixa 1." A Ana sorriu pra 14 pessoas.'),
          L('vivi', 'E o seu Arlindo?', 'surprised'),
          L('gio', 'Me deu advertência. Mas pediu pra eu anunciar o aniversário dele no mês que vem. Ou seja: venci.', 'happy'),
        ],
      },
      {
        id: 'gio_radio',
        hearts: 4,
        title: 'Rádio Atacadão',
        lines: [
          L('gio', 'Tenho um projeto secreto. À noite, em casa, eu gravo um programa. Chama "Rádio Atacadão".'),
          L('gio', 'Histórias do mercado: a Cláudia do Dorval, a placa da Bruna, o recorde da Ana, as etiquetas da Keila...'),
          L('vivi', 'Gio, isso é incrível! Alguém ouve?', 'surprised'),
          L('gio', 'Por enquanto, minha mãe e meu gato. Mas o gato fica até o final.', 'happy'),
          L('gio', 'O próximo episódio é sobre a novata que chegou e fez todo mundo conversar mais. Topa ser a convidada?', 'love'),
          L('vivi', 'Topo! Mas só se tiver jingle.', 'love'),
          L('gio', '"Vivi, Vivi, o Atacadão sorri..." Viu? Tá ficando bom.', 'happy'),
        ],
      },
    ],
  },
  matheus: {
    role: 'Fiscal de prevenção de perdas',
    gift: [
      L('matheus', 'Café? Pra mim? ...Valeu. Sério.', 'surprised'),
      L('matheus', 'Vou fingir que tô vigiando a porta e tomar devagar.', 'happy'),
    ],
    giftRepeat: [L('matheus', 'Já tomei o seu hoje. Mais um e eu começo a ver ladrão até na pirâmide de milho.')],
    events: [
      {
        id: 'matheus_chocolate',
        hearts: 2,
        title: 'O único flagrante',
        lines: [
          L('matheus', 'Sabe quantos furtos eu peguei em dois anos? Um.'),
          L('matheus', 'Um menino, uns dez anos, com uma barra de chocolate no bolso. Tremendo.'),
          L('matheus', 'Perguntei por quê. Era aniversário da mãe dele e ele não tinha dinheiro.', 'surprised'),
          L('vivi', 'E o que você fez?', 'surprised'),
          L('matheus', 'Paguei o chocolate e uma vela. Falei que era promoção de aniversário. O Gio anunciou junto, sem saber de nada.', 'happy'),
          L('matheus', 'Não conta pra ninguém. Tenho uma reputação de cara mau pra manter.', 'love'),
        ],
      },
      {
        id: 'matheus_banda',
        hearts: 4,
        title: 'A banda do Matheus',
        lines: [
          L('matheus', 'No ensino médio eu tinha uma banda. Chamava "Promoção Relâmpago".'),
          L('vivi', 'Você tá brincando.', 'surprised'),
          L('matheus', 'Juro. A gente tocou duas vezes. Uma num aniversário, outra no estacionamento daqui, sem autorização.', 'happy'),
          L('matheus', 'Sabe a caixa Cláudia do Dorval? Ele me mostrou o Papai Noel que canta. Tive uma ideia.'),
          L('matheus', 'Show de Natal no Atacadão. Eu na guitarra, o Gio no microfone, o Papai Noel no backing vocal.', 'love'),
          L('matheus', 'Falta alguém no pandeiro. Topa?', 'happy'),
          L('vivi', 'Eu nunca toquei pandeiro na vida.', 'surprised'),
          L('matheus', 'Perfeito. A banda sempre foi sobre coragem, não sobre talento.', 'love'),
        ],
      },
    ],
  },
  tito: {
    role: 'Conferente de mercadoria',
    gift: [L('tito', '...Café.', 'surprised'), L('tito', 'Obrigado, Vivi. De verdade.', 'love')],
    giftRepeat: [L('tito', 'Já tomei o seu hoje. Fiquei feliz o dia todo.', 'happy')],
    events: [
      {
        id: 'tito_tetris',
        hearts: 2,
        title: 'O recorde do palete',
        lines: [
          L('tito', 'Quer ver uma coisa?'),
          { speaker: 'narrador', text: 'Tito aponta para um canto do estoque onde, impossivelmente, cabem quatro paletes inteiros.' },
          L('vivi', 'Como isso cabe aí?! Esse canto é minúsculo!', 'surprised'),
          L('tito', 'Um caminhão inteiro. Dia de Black Friday. Vinte minutos.', 'happy'),
          L('tito', 'O Dorval chorou. Disse que foi a coisa mais bonita que ele já viu no estoque.'),
          L('vivi', 'Tito, você é um gênio.', 'love'),
          L('tito', 'Só gosto quando as coisas cabem.', 'happy'),
        ],
      },
      {
        id: 'tito_bilhetes',
        hearts: 4,
        title: 'Os bilhetes nas caixas',
        lines: [
          L('vivi', 'Tito... no meu primeiro dia, dentro da caixa de arroz, tinha um papelzinho escrito "Você consegue." Foi você?', 'surprised'),
          L('tito', '...'),
          L('tito', 'Foi.'),
          L('tito', 'Quando eu entrei aqui, ninguém falava comigo. Eu sou quieto. Ficava difícil.'),
          L('tito', 'Agora eu escrevo bilhete nas caixas da reposição. Pra quem tá começando não se sentir sozinho.', 'love'),
          L('vivi', 'Funcionou. Eu guardei o bilhete.', 'love'),
          L('tito', 'Então eu vou escrever mais um.', 'happy'),
          { speaker: 'narrador', text: 'Tito escreve num pedaço de nota fiscal e entrega: "Você já é da casa."' },
        ],
      },
    ],
  },
  calebe: {
    role: 'Mascote do Atacadão',
    favorite: { item: 'ossinho', lines: [
      { speaker: 'narrador', text: 'Calebe vê o ossinho e o rabo vira uma hélice.' },
      L('calebe', 'Au! Au! Au!', 'happy'),
      { speaker: 'narrador', text: 'Ele pega o ossinho com todo cuidado e deita no pé da Vivi pra roer.' },
      L('calebe', '...', 'love'),
    ] },
    gift: [],
    giftRepeat: [{ speaker: 'narrador', text: 'Calebe cheira o ossinho, olha pro ossinho de hoje que já está escondido em algum lugar, e decide guardar pra amanhã.' }],
    noCoffee: [
      { speaker: 'narrador', text: 'Calebe cheira o copo de café, espirra e olha para a Vivi, ofendido.' },
      L('vivi', 'Desculpa, Calebe! Café não é coisa de cachorro. Toma um carinho no lugar.', 'surprised'),
      L('calebe', 'Au!', 'love'),
    ],
    events: [
      {
        id: 'calebe_cracha',
        hearts: 2,
        title: 'O funcionário honorário',
        lines: [
          { speaker: 'narrador', text: 'Calebe senta na frente da Vivi e levanta a pata, todo sério.' },
          L('vivi', 'Que foi, amigão? ...Ué, tem um crachá na sua coleira.', 'surprised'),
          { speaker: 'narrador', text: 'O crachá diz: "CALEBE - FUNCIONÁRIO HONORÁRIO - SETOR: ALEGRIA".' },
          { speaker: 'narrador', text: 'No verso, com letra de várias pessoas: "Achado no estacionamento num dia de chuva. Ficou. Ass.: Equipe Atacadão".' },
          L('vivi', 'Então você também foi novato um dia, né?', 'love'),
          L('calebe', 'Au! Au!', 'happy'),
        ],
      },
      {
        id: 'calebe_tesouro',
        hearts: 4,
        title: 'O tesouro do Calebe',
        lines: [
          { speaker: 'narrador', text: 'Calebe puxa a Vivi pela barra da roupa até atrás de uma gôndola. Lá tem um montinho escondido.' },
          { speaker: 'narrador', text: 'Uma etiquetadora (a que a Keila procura há meses), a espuma do microfone do Gio e uma pilha de copinhos da Bruna.' },
          L('vivi', 'Calebe! Você é o ladrão mais fofo desse mercado!', 'surprised'),
          { speaker: 'narrador', text: 'Ele escolhe o item mais precioso do montinho, um brinquedo de borracha em forma de carrinho com o número 7, e larga no pé da Vivi.' },
          L('calebe', 'Au.', 'love'),
          L('vivi', 'Pra mim? ...Vou guardar com a minha vida.', 'love'),
          { speaker: 'narrador', text: 'O Matheus, pelas câmeras, decide que não viu nada.' },
        ],
      },
    ],
  },
  alana: {
    role: 'Promotora do cartão da loja · namorada do Alano',
    gift: [
      L('alana', 'Café? Pra mim? Vivi, você acabou de salvar a minha voz. Microfone o dia inteiro resseca tudo.', 'love'),
      L('alana', 'Em agradecimento: já pensou em ter o cartão da loja?', 'happy'),
    ],
    giftRepeat: [L('alana', 'Já tomei o seu hoje! Mais um e eu ofereço cartão em velocidade dobrada.', 'happy')],
    events: [
      {
        id: 'alana_recorde',
        hearts: 2,
        title: 'O recorde de "nãos"',
        lines: [
          L('alana', 'Quer saber meu recorde? 347 "nãos" num único sábado.', 'happy'),
          L('vivi', 'E quantos "sins"?', 'surprised'),
          L('alana', 'Um. A mãe do seu Arlindo. Ela disse que só aceitou porque eu "parecia cansada".'),
          L('alana', 'Sabe o que é engraçado? Eu não fico triste com os "nãos". Cada pessoa que para pra me ouvir já é uma conversa.'),
          L('alana', 'Você, por exemplo. Nunca disse sim, mas sempre para pra conversar.', 'love'),
        ],
      },
      {
        id: 'alana_show',
        hearts: 4,
        title: 'O show da Alana',
        lines: [
          L('alana', 'Vivi, posso te contar um segredo? O microfone é treino.'),
          L('alana', 'Meu sonho é fazer stand-up. Eu ofereço cartão o dia inteiro pra perder o medo de falar com gente.', 'surprised'),
          L('alana', 'Posso testar uma piada com você?'),
          L('vivi', 'Claro!', 'happy'),
          L('alana', '"Sabe por que o cartão da loja não tem anuidade? Porque ninguém aguenta ficar um ano comigo oferecendo."', 'happy'),
          { speaker: 'narrador', text: 'Vivi ri tanto que o Matheus olha pelas câmeras pra ver se está tudo bem.' },
          L('alana', 'Funcionou! Você vai ser a primeira da fila no meu primeiro show. Ingresso grátis.', 'love'),
          L('alana', '...Mas aceita cartão.', 'happy'),
        ],
      },
    ],
  },
  ruiva: {
    role: 'Cartazista gerente',
    favorite: {
      item: 'sketchbook',
      lines: [
        L('ruiva', 'Um sketchbook novo... capa preta, folha grossa.', 'surprised'),
        L('ruiva', 'O meu já tava no fim. Eu tava desenhando no verso de nota fiscal do Tito.'),
        L('ruiva', 'A primeira página vai ser você. Pode deixar.', 'love'),
      ],
    },
    gift: [L('ruiva', 'Café! Combustível de artista. Valeu, Vivi.', 'happy')],
    giftRepeat: [L('ruiva', 'Já tomei o seu hoje! Mais um e minhas linhas ficam tremidas.', 'happy')],
    events: [
      {
        id: 'ruiva_cartaz',
        hearts: 2,
        title: 'O primeiro cartaz',
        lines: [
          L('ruiva', 'Sabe a placa da Bruna, escrita só "OFERTA"? Fui eu que fiz. Foi meu primeiro cartaz aqui.'),
          L('ruiva', 'Me pediram "oferta" e eu era tão nervosa que não perguntei de quê. Desenhei só a palavra.', 'surprised'),
          L('ruiva', 'Achei que ia ser demitida. Mas a Bruna adotou a placa. Agora é patrimônio.', 'happy'),
          L('vivi', 'Então a placa misteriosa é obra sua?', 'surprised'),
          L('ruiva', 'Obra de arte. Abstrata. Por favor.', 'love'),
        ],
      },
      {
        id: 'ruiva_retratos',
        hearts: 4,
        title: 'O sketchbook da Ruiva',
        lines: [
          L('ruiva', 'Quer ver? Não costumo mostrar pra ninguém.'),
          { speaker: 'narrador', text: 'Página a página: a Anna olhando a porta, o Dorval e a Cláudia, a Ana e a Keila de mãos dadas no intervalo, o Calebe dormindo no tapete.' },
          { speaker: 'narrador', text: 'Na última página, a Vivi, abraçada a uma caixa de arroz, no primeiro dia.' },
          L('vivi', 'Ruiva... eu tô aqui.', 'surprised'),
          L('ruiva', 'Você tá aqui desde o primeiro dia. Só que agora faz parte do livro.', 'love'),
          { speaker: 'narrador', text: 'Ruiva arranca a página com cuidado e entrega para a Vivi.' },
        ],
      },
    ],
  },
  babi: {
    role: 'Operadora do caixa 2',
    favorite: {
      item: 'caneca_snoopy',
      lines: [
        L('babi', 'NÃO. Uma caneca do Snoopy?!', 'surprised'),
        L('babi', 'Essa eu não tinha! Vivi, você acabou de entrar pra minha lista de pessoas favoritas. Fica logo abaixo do Snoopy.', 'love'),
        L('babi', 'Vou tomar o café da Bruna nela. A Bruna vai ficar com ciúmes.', 'happy'),
      ],
    },
    gift: [L('babi', 'Café! Agora eu passo 60 itens por minuto. A Ana que lute.', 'happy')],
    giftRepeat: [L('babi', 'Já tomei o seu hoje! Mais um e eu passo as compras antes do cliente chegar.', 'happy')],
    events: [
      {
        id: 'babi_rivalidade',
        hearts: 2,
        title: 'A rivalidade dos caixas',
        lines: [
          L('babi', 'Posso te contar um segredo sobre a "rivalidade" com a Ana?'),
          L('babi', 'Lembra do recorde dos 47 itens dela, no dia que o sistema caiu? Ninguém acredita.'),
          L('babi', 'Eu acredito. Eu tava do lado, anotando os preços que ela falava de cabeça. Fui eu que conferi tudo depois.', 'love'),
          L('vivi', 'Então vocês são parceiras, não rivais!', 'surprised'),
          L('babi', 'As duas coisas. Mas na frente dela é rivalidade, tá? Tenho uma reputação.', 'happy'),
        ],
      },
      {
        id: 'babi_colecao',
        hearts: 4,
        title: 'A coleção da Babi',
        lines: [
          L('babi', 'Vivi, eu tenho 112 coisas do Snoopy em casa. Sabe qual foi a primeira?'),
          L('babi', 'Um chaveiro que minha avó me deu quando eu tinha seis anos. Ela dizia que ele era tranquilo igual a mim.', 'love'),
          L('babi', 'Eu ando com ele até hoje. Tá aqui na bolsa.'),
          { speaker: 'narrador', text: 'Babi mostra o chaveiro, gasto de tanto uso, preso na alça da bolsa.' },
          L('vivi', 'Babi... isso é muito especial.', 'love'),
          L('babi', 'Por isso eu coleciono. Cada coisa lembra alguém. A caneca que você me deu agora lembra você.', 'love'),
        ],
      },
    ],
  },
  evelyn: {
    role: 'Fiscal de caixa',
    gift: [L('evelyn', 'Café! Você acabou de salvar umas quarenta chamadas de "chama a fiscal". Valeu!', 'happy')],
    giftRepeat: [L('evelyn', 'Já tomei o seu hoje! Mais um e eu começo a conferir troco antes do cliente pagar.', 'happy')],
    events: [
      {
        id: 'evelyn_moeda',
        hearts: 2,
        title: 'A moedinha da sorte',
        lines: [
          L('evelyn', 'Vivi, abre a mão.'),
          L('vivi', 'Uma moeda de um centavo?', 'surprised'),
          L('evelyn', 'Achei duas no chão do caixa no mesmo dia. Uma ficou comigo, a outra é sua.', 'happy'),
          L('evelyn', 'Não vale nada no troco. Mas desde que eu achei, nunca mais fechei caixa com diferença.'),
          L('evelyn', 'Guarda no bolso do uniforme. Dia ruim passa mais rápido.', 'love'),
        ],
      },
      {
        id: 'evelyn_fechamento',
        hearts: 4,
        title: 'Fechamento de caixa',
        lines: [
          L('narrador', 'No fim do dia, a Evelyn conta as gavetas em silêncio. A Vivi fica por perto.'),
          L('evelyn', 'Todo mundo acha que essa é a parte chata.'),
          L('evelyn', 'Pra mim é a melhor. Loja quieta, tudo batendo, ninguém gritando meu nome.', 'happy'),
          L('vivi', 'Quer ajuda pra contar?', 'happy'),
          L('evelyn', 'Quero companhia. Contar eu conto sozinha. Mas companhia é bom.', 'love'),
        ],
      },
    ],
  },
  brayan: {
    role: 'Promotor da Nestlé',
    gift: [L('brayan', 'Café? Valeu! Promotor vive de café e de amostra grátis.', 'happy')],
    giftRepeat: [L('brayan', 'Já tomei um hoje! Mais um e eu realinho a loja inteira, não só a minha gôndola.', 'happy')],
    events: [
      {
        id: 'brayan_degustacao',
        hearts: 2,
        title: 'A última amostra',
        lines: [
          L('narrador', 'O Brayan está terminando a degustação. Sobrou um copinho na bandeja.'),
          L('brayan', 'Guardei esse pra você. O último é sempre o melhor.', 'happy'),
          L('vivi', 'Você não pode distribuir só pra quem você gosta!', 'surprised'),
          L('brayan', 'Não tô distribuindo. Tô fazendo pesquisa de satisfação. Com você.', 'love'),
        ],
      },
      {
        id: 'brayan_gondola',
        hearts: 4,
        title: 'A gôndola perfeita',
        lines: [
          L('narrador', 'Antes de a loja abrir, o Brayan alinha a gôndola produto por produto.'),
          L('brayan', 'Todo mundo passa reto por aqui. Ninguém repara que tá tudo alinhado.'),
          L('vivi', 'Eu reparo. Tá bonito, sério.', 'happy'),
          L('brayan', 'Pô... é a primeira vez que alguém fala isso. Vou mandar foto pro meu supervisor.', 'love'),
        ],
      },
    ],
  },
  fantasias: {
    role: 'Aparece às 17h · fantasia nova todo dia',
    gift: [
      L('fantasias', 'Café?! Pra mim? Ninguém nunca me dá nada.', 'surprised'),
      L('fantasias', 'Vou guardar o copinho pra sempre. Pra SEMPRE. Hehehe.', 'love'),
    ],
    giftRepeat: [L('fantasias', 'Já tomei o seu hoje! Mais um e eu fico três dias sem piscar. De novo.', 'happy')],
    events: [
      {
        id: 'fantasias_armario',
        hearts: 2,
        title: 'O armário 13',
        lines: [
          L('fantasias', 'Psiu. Vem cá. Quero te mostrar meu armário. O número 13.'),
          L('vivi', 'Não existe armário 13 na sala de descanso.', 'surprised'),
          L('fantasias', 'Exato. Hehehe.', 'happy'),
          L('fantasias', 'Brincadeira. Eu guardo as fantasias numa caixa atrás do estoque. Tem uma pra cada dia do ano.'),
          L('fantasias', 'Tem uma com o seu nome. Ainda não tá pronta. Falta medir você. Enquanto você dorme.', 'love'),
          L('vivi', '...Isso foi fofo ou assustador?', 'surprised'),
          L('fantasias', 'Sim.', 'happy'),
        ],
      },
      {
        id: 'fantasias_cinco',
        hearts: 4,
        title: 'Depois das cinco',
        lines: [
          L('narrador', 'O Matheus Fantasias para do lado da Vivi e fica quieto. Muito quieto. Quieto demais.'),
          L('fantasias', 'Sabe por que eu só apareço depois das cinco?'),
          L('fantasias', 'De dia todo mundo tá correndo. Ninguém olha pra ninguém.'),
          L('fantasias', 'Depois das cinco, quando eu passo, todo mundo olha. Grita, sai correndo, derruba a cesta. Mas olha.', 'happy'),
          L('vivi', 'Eu olho. E já não grito mais.', 'love'),
          L('fantasias', 'Eu sei. Eu anotei. Tenho um caderno só de você. Hehehe.', 'love'),
          L('fantasias', 'Brincadeira. São dois cadernos.', 'happy'),
        ],
      },
    ],
  },
  luiz: {
    role: 'Operador de paleteira',
    gift: [L('luiz', 'Café? Valeu. Essa é minha cara de agradecido, juro.', 'happy')],
    giftRepeat: [L('luiz', 'Já tomei o seu hoje! Mais um e eu faço a curva do corredor 3 sem frear.', 'happy')],
    events: [
      {
        id: 'luiz_volante',
        hearts: 2,
        title: 'Aula de paleteira',
        lines: [
          L('luiz', 'Vivi, segura aqui. Devagar.'),
          L('vivi', 'Eu? Pilotar a paleteira?', 'surprised'),
          L('luiz', 'Vazia, só pra sentir. Puxa, vira pela traseira, nunca pela frente.'),
          L('vivi', 'Ela foi pro lado errado!', 'surprised'),
          L('luiz', 'Foi perfeito. Primeira vez que eu vi alguém errar igualzinho eu errei.', 'love'),
        ],
      },
      {
        id: 'luiz_cara_seria',
        hearts: 4,
        title: 'A cara séria',
        lines: [
          L('luiz', 'Sabe por que eu tenho essa cara séria?'),
          L('luiz', 'No primeiro emprego eu ri numa reunião e o chefe achou que eu tava debochando. Desde então eu seguro.'),
          L('vivi', 'Aqui ninguém liga. Pode rir.', 'happy'),
          L('luiz', 'É. Aqui eu tenho rido mais.', 'happy'),
          L('luiz', 'Principalmente perto de você.', 'love'),
        ],
      },
    ],
  },
  alano: {
    role: 'Carrinheiro da entrada · namorado da Alana',
    gift: [L('alano', 'Café? Valeu. Vou tomar encostado no carrinho 7. A gente se entende.', 'happy')],
    giftRepeat: [L('alano', 'Já tomei o seu hoje! Mais um e eu começo a empurrar fila de vinte carrinhos de uma vez.', 'happy')],
    events: [
      {
        id: 'alano_carrinho',
        hearts: 2,
        title: 'O carrinho 7',
        lines: [
          L('alano', 'Vivi, vem cá. Quero te apresentar alguém.'),
          L('vivi', 'É... um carrinho?', 'surprised'),
          L('alano', 'O carrinho 7. Puxa pra esquerda, a roda chia e todo cliente devolve ele em dois minutos.'),
          L('alano', 'Eu já podia ter mandado pro conserto. Mas ele tá aqui desde antes de mim.', 'happy'),
          L('alano', 'Agora você sabe o segredo. Se ver ele largado por aí, traz pra mim.', 'love'),
        ],
      },
      {
        id: 'alano_estacionamento',
        hearts: 4,
        title: 'Fim de tarde no estacionamento',
        lines: [
          L('narrador', 'No fim do expediente, o Alano chama a Vivi até a porta da entrada.'),
          L('alano', 'Essa é a melhor hora. O sol bate de lado e os carrinhos fazem uma sombra comprida.'),
          L('alano', 'Ninguém repara. Todo mundo tá correndo pra ir embora.'),
          L('vivi', 'É bonito mesmo.', 'love'),
          L('alano', 'Agora tem mais uma pessoa que repara. Já é alguma coisa.', 'love'),
        ],
      },
    ],
  },
  thiago: {
    role: 'Padeiro',
    gift: [L('thiago', 'Café! Combina com pão na chapa. Vou tirar um pra você agora.', 'happy')],
    giftRepeat: [L('thiago', 'Já tomei o seu hoje! Mais café e eu começo a sovar a massa no ritmo do Gio no alto-falante.', 'happy')],
    events: [
      {
        id: 'thiago_receita',
        hearts: 2,
        title: 'A receita do Thiago',
        lines: [
          L('thiago', 'Vivi, chega aqui. Prova esse.'),
          L('vivi', 'Que pão é esse? Nunca vi na vitrine.', 'surprised'),
          L('thiago', 'É a receita que eu tô testando. Ainda não tá pronta. Você é a primeira que prova.', 'happy'),
          L('vivi', 'Thiago, isso tá incrível.', 'love'),
          L('thiago', 'Sério? Então semana que vem vai pra vitrine. E vai ter seu nome na plaquinha. Pequenininho, mas vai.', 'love'),
        ],
      },
      {
        id: 'thiago_madrugada',
        hearts: 4,
        title: 'Cinco da manhã',
        lines: [
          L('thiago', 'Sabe por que eu gosto de chegar às cinco?'),
          L('thiago', 'A loja fica quieta. Só eu, o forno e o barulho do Dorval abrindo o estoque.'),
          L('thiago', 'Aí o cheiro de pão vai espalhando, e quando o pessoal chega, a loja já parece casa.', 'love'),
          L('vivi', 'Então é por isso que todo mundo chega de bom humor.', 'happy'),
          L('thiago', 'Amanhã chega às cinco comigo. O primeiro pão da fornada é seu.', 'love'),
        ],
      },
    ],
  },
  lui: {
    role: 'Repositora do hortifrúti',
    gift: [L('lui', 'Café pra mim? Vivi, você é melhor que manga no ponto.', 'happy')],
    giftRepeat: [L('lui', 'Já tomei o seu hoje! Se eu tomar mais, vou arrumar as laranjas por cor, tamanho E humor.', 'happy')],
    events: [
      {
        id: 'lui_banca',
        hearts: 2,
        title: 'A banca da Lui',
        lines: [
          L('lui', 'Vivi, me ajuda num segredo?'),
          L('lui', 'Toda manhã eu escondo a fruta mais bonita no fundo da banca.'),
          L('vivi', 'Por quê? Ninguém vai achar!', 'surprised'),
          L('lui', 'Justamente. Quem procura com carinho, acha. E aí eu sei que é alguém que merece.', 'happy'),
          L('lui', 'Hoje foi você. Toma, é sua.', 'love'),
        ],
      },
      {
        id: 'lui_feira',
        hearts: 4,
        title: 'A feira de domingo',
        lines: [
          L('lui', 'Antes de vir pra cá, eu ajudava na barraca de feira da minha família.'),
          L('lui', 'Gritava preço o dia inteiro. Por isso que eu falo alto, desculpa.', 'happy'),
          L('vivi', 'Você sente falta?'),
          L('lui', 'Às vezes. Mas aqui tem gente que eu gosto também. Tipo você.', 'love'),
          L('lui', 'Domingo vou na feira com a minha tia. Bora? Te ensino a escolher melancia.', 'love'),
        ],
      },
    ],
  },
  fulber: {
    role: 'Açougueiro',
    gift: [L('fulber', 'Café. Valeu, Vivi. De verdade.', 'happy')],
    giftRepeat: [L('fulber', 'Já tomei o seu hoje. Mais um e eu chamo a senha 200 de uma vez.', 'happy')],
    events: [
      {
        id: 'fulber_calebe',
        hearts: 2,
        title: 'O segredo do Fulber',
        lines: [
          L('fulber', 'Vivi. Promete que não conta pra ninguém?'),
          L('vivi', 'Prometo!', 'surprised'),
          L('fulber', 'Sou eu que dou ossinho pro Calebe toda tarde. Escondido.'),
          L('fulber', 'Todo mundo acha que ele vem aqui por causa do cheiro. Ele vem por minha causa.', 'love'),
          L('vivi', 'Fulber, você é um molenga!', 'happy'),
          L('fulber', 'Fala baixo.', 'surprised'),
        ],
      },
      {
        id: 'fulber_churrasco',
        hearts: 4,
        title: 'O churrasco de sábado',
        lines: [
          L('fulber', 'Sábado é o churrasco da equipe. Eu que asso.'),
          L('fulber', 'Faz anos que eu organizo. Ninguém nunca perguntou se eu queria só sentar e comer.'),
          L('vivi', 'Então esse sábado eu fico na churrasqueira com você. Você me ensina e depois senta.', 'happy'),
          L('fulber', '...', 'surprised'),
          L('fulber', 'Fechado. Mas a picanha eu corto. Isso não é negociável.', 'love'),
        ],
      },
    ],
  },
  emi: {
    role: 'Açougueira',
    gift: [L('emi', 'Café pra mim? Vou tomar numa caneca de verdade. Da prateleira. Depois eu lavo e devolvo na ordem.', 'happy')],
    giftRepeat: [L('emi', 'Já tomei o seu hoje! Mais um e eu começo a organizar as bandejas por tamanho E por humor.', 'happy')],
    events: [
      {
        id: 'emi_caderninho',
        hearts: 2,
        title: 'O caderninho da Emi',
        lines: [
          L('emi', 'Vivi, posso te mostrar uma coisa? Ninguém nunca viu.'),
          { speaker: 'narrador', text: 'A Emi abre um caderninho cheio de listas: "Senhas chamadas", "Clientes que agradeceram", "Dias bons".' },
          L('vivi', 'Emi... você anota os dias bons?', 'surprised'),
          L('emi', 'Anoto. Quando tem dia ruim, eu leio. Aí lembro que passa.', 'happy'),
          L('emi', 'Olha a última página.', 'love'),
          { speaker: 'narrador', text: 'Na última linha, com letra caprichada: "Dia em que a Vivi chegou".' },
        ],
      },
      {
        id: 'emi_caneca',
        hearts: 4,
        title: 'Uma caneca fora da ordem',
        lines: [
          L('emi', 'Separei uma caneca pra você. Pra ficar na copa, com seu nome.'),
          L('vivi', 'Ela é... de uma cor diferente de todas as outras.', 'surprised'),
          L('emi', 'É. Não tem lugar pra ela na ordem do clarinho pro escurinho.', 'happy'),
          L('emi', 'Aí eu percebi que algumas coisas não precisam caber na ordem. Elas só precisam ficar.', 'love'),
          L('vivi', 'Emi, isso foi a coisa mais bonita que alguém já me disse numa sala de utilidades.', 'love'),
          L('emi', 'Vai pro caderninho também.', 'love'),
        ],
      },
    ],
  },
  vivi: VIVI_FRIEND,
};

/** Histórias originais da Bruna (com a Vivi protagonista). */
const BRUNA_BASE_EVENTS = FRIEND_DEFS.bruna.events;

// quando o protagonista muda: ele sai da lista de colegas e a Bruna ganha as histórias certas
onProtagonistChange((p) => {
  FRIENDS.splice(0, FRIENDS.length, ...ALL_FRIENDS.filter((id) => id !== p));
  FRIEND_DEFS.bruna.events = p === 'dorval' ? BRUNA_EVENTS_FOR_DORVAL : BRUNA_BASE_EVENTS;
});
