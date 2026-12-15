import type { CharacterId, Expression } from './characters';
import type { DialogueLine } from './dialogues';
import type { FriendDef, HeartEvent } from './friendship';

/**
 * Conteúdo que depende de quem é o protagonista:
 * - a Vivi como colega (quando o jogador escolhe o Dorval);
 * - as histórias da Bruna com o Dorval jogador;
 * - o namoro com a Bruna (para qualquer protagonista), pelo buquê com 5 corações.
 *
 * Falas da Vivi NPC usam `keep: true` para não virarem falas do protagonista.
 */

const L = (speaker: CharacterId, text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker, text, expression });
const N = (text: string): DialogueLine => ({ speaker: 'narrador', text });
/** Fala da Vivi quando ela é NPC. */
const VV = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'vivi', text, expression, keep: true });
/** Fala do Dorval quando ele é o protagonista. */
const D = (text: string, expression: Expression = 'neutral'): DialogueLine => L('dorval', text, expression);

// ------------------------------------------------------------------ Vivi NPC

export const VIVI_NPC = {
  intro: [
    VV('Oi! Você é o novo repositor? Eu sou a Vivi, cuido dos corredores.', 'happy'),
    D('Dorval. Muito prazer. Esse corredor tem uma energia ótima.', 'happy'),
    VV('...Energia?', 'surprised'),
    D('Aura. As prateleiras têm aura. Que aura da porra, inclusive.', 'love'),
    VV('Tá. Ok. Vou fingir que entendi. Se precisar de ajuda com a lista da Anna, me chama.', 'happy'),
  ],
  hint: [VV('Três prateleiras vazias, caixas no estoque. Pega no estoque, traz pra cá, repõe. Eu fico de olho pra ninguém mexer na ordem.')],
  congrats: [VV('Corredores cheios no seu primeiro dia! Já tô te chamando de colega oficial.', 'love')],
  idle: [
    [VV('Eu organizo os produtos com o rótulo pra frente. Sempre. Se você ver um virado, é sabotagem.', 'surprised')],
    [VV('A Anna me deu o mesmo crachá de "novata" que te deu. Eu ainda uso. Dá sorte.', 'happy')],
    [VV('Você sabia que as caixas do estoque têm nome agora? Foi você, né? A Cláudia ficou famosa.', 'happy')],
    [VV('O Calebe passa por esse corredor umas vinte vezes por dia. Ele confere o meu trabalho. É exigente.')],
    [VV('Quando a loja tá vazia, dá pra ouvir a música do alto-falante direitinho. É o melhor momento do dia.', 'love')],
    // falas novas inspiradas no grupo "Qual próxima resenha"
    [VV('Mano, tu é de escorpião? Dá pra ver pelo jeito que tu empilha as caixas.', 'surprised')],
    [VV('Eba! Chegou sorvete no freezer. Rumo a todo sorvete do mundo.', 'happy')],
    [VV('No fim, todos seremos eternas crianças repondo prateleira. Mds, que filosofia.', 'love')],
    [VV('Uou. Acabou tudo do corredor 2. Tudo. Bah.', 'surprised')],
    // mais falas do grupo "Qual próxima resenha"
    [VV('Fazia tempo que não tinha uma resenha em casa normal tão divertida.', 'love')],
    [VV('Por que todo mundo quer correr agora? Eu corro, vocês jogam, e depois eu ganho.', 'surprised')],
    [VV('Sei todas as músicas do alto-falante. Sempre.', 'happy')],
    [VV('Que horas começa esse rolê? Ninguém responde o grupo.', 'surprised')],
    [VV('Eu sou extremamente poser de PC. Mas abasteço prateleira como ninguém.', 'happy')],
  ] as DialogueLine[][],
};

export const VIVI_FRIEND: FriendDef = {
  role: 'Repositora dos corredores',
  gift: [VV('Café! Você é um anjo. Vou tomar no intervalo, sentada no sofá da copa, igual gente civilizada.', 'happy')],
  giftRepeat: [VV('Já tomei o seu hoje! Mais um e eu reponho o corredor inteiro em cinco minutos. Tremendo.', 'happy')],
  events: [
    {
      id: 'vivi_npc_rotulo',
      hearts: 2,
      title: 'O rótulo virado',
      lines: [
        VV('Dorval. Preciso confessar uma coisa.'),
        VV('Lembra que eu disse que rótulo virado é sabotagem? Fui eu. No meu primeiro dia. Virei uns trinta.', 'surprised'),
        D('Trinta?!', 'surprised'),
        VV('Eu tava nervosa. A Anna arrumou todos sem falar nada. Desde então eu arrumo os dos outros. É minha forma de agradecer.', 'love'),
        D('Que aura da porra, Vivi.', 'love'),
      ],
    },
    {
      id: 'vivi_npc_lista',
      hearts: 4,
      title: 'A lista da Vivi',
      lines: [
        VV('Toma. É a minha lista. De quando eu cheguei.'),
        N('Uma folha amassada: "1) Não chorar no estoque. 2) Aprender o nome de todo mundo. 3) Ter um amigo aqui dentro."'),
        VV('Os itens um e dois eu cumpri rápido. O três demorou.', 'happy'),
        VV('Agora tá riscado.', 'love'),
        D('...Vou colocar essa folha do lado da Cláudia. Ela merece.', 'love'),
      ],
    },
  ],
};

// ------------------------------------------------------------------ Bruna e o Dorval jogador

export const BRUNA_EVENTS_FOR_DORVAL: HeartEvent[] = [
  {
    id: 'bruna_dorval_copinho',
    hearts: 2,
    title: 'O copinho guardado',
    lines: [
      L('bruna', 'Dorval. Esse copinho é seu.'),
      D('É igual aos outros.', 'surprised'),
      L('bruna', 'Não é. Tem menos amassado. Eu separo toda manhã.', 'love'),
      L('bruna', 'Pra fins de... controle de qualidade.'),
      D('Bruna, isso é o controle de qualidade mais bonito que eu já vi.', 'love'),
    ],
  },
  {
    id: 'bruna_dorval_horario',
    hearts: 4,
    title: 'Horário da degustação',
    lines: [
      L('bruna', 'Posso te contar uma coisa? A placa já sabe.'),
      L('bruna', 'Eu mudei o horário da degustação. Pra coincidir com os seus intervalos.', 'love'),
      D('Você... mudou o expediente por mim?', 'surprised'),
      L('bruna', 'Mudei. E troquei o café extraforte por um fraco com açúcar. Do jeito que você gosta.', 'love'),
      L('bruna', 'Agora a gente só precisa de um motivo pra deixar de fingir que é coincidência.', 'happy'),
      N('Ela olha de canto para a banca da Lui, onde ficam os buquês de flores.'),
    ],
  },
];

// ------------------------------------------------------------------ namoro com a Bruna

export const BOUQUET_PRICE = 800;

export const DATING = {
  /** Dica quando a Bruna chega a 5 corações. */
  hintToast: 'A Bruna está apaixonada! Compre um buquê na banca da Lui e entregue pra ela.',
  bouquetTooEarly: [
    L('bruna', 'Flores? Pra mim?', 'surprised'),
    L('bruna', 'São lindas. Mas... acho que a gente ainda tá se conhecendo. Guarda pra outro dia?'),
  ],
  bouquetTaken: [
    L('bruna', 'Que flores lindas. Mas eu tô com o Dorval agora, você sabe.', 'happy'),
    L('bruna', 'Você é uma pessoa incrível. Guarda pra alguém que vai te olhar do jeito que ele me olha.', 'love'),
  ],
  bouquetOther: (name: string): DialogueLine[] => [N(`${name} olha o buquê, sorri e devolve.`), N('Acho que essas flores são pra outra pessoa.')],
  /** Começo do namoro (a fala muda com o protagonista). */
  accept: {
    vivi: [
      N('A Vivi estende o buquê. A Bruna fica um tempão olhando, sem falar nada.'),
      L('bruna', 'Isso é... um buquê. Pra mim. De você.', 'surprised'),
      L('vivi', 'Eu sei que você é de poucas palavras. Então eu trouxe flores no lugar.', 'love'),
      L('bruna', 'Vivi. Desde o seu primeiro dia, eu guardo o copinho menos amassado pra você.', 'love'),
      L('bruna', 'Achei que ninguém tinha percebido.'),
      L('vivi', 'Eu percebi. Eu sempre percebi.', 'love'),
      L('bruna', 'Então é um sim. Sem limite por CPF.', 'love'),
    ],
    dorval: [
      N('O Dorval estende o buquê com as duas mãos, como se fosse a caixa mais importante do estoque.'),
      D('Bruna. Eu ensaiei isso com a Cláudia a semana inteira.', 'surprised'),
      D('Você é a oferta mais bonita desse mercado. E eu quero levar sem limite por CPF.', 'love'),
      L('bruna', '...Você ensaiou com uma caixa.', 'surprised'),
      D('Ela é uma ótima ouvinte.'),
      N('A Bruna ri. Alto. A placa de OFERTA quase cai.'),
      L('bruna', 'É um sim, Dorval. Desde o primeiro copinho.', 'love'),
      D('Que aura da porra.', 'love'),
    ],
  } as Record<'vivi' | 'dorval', DialogueLine[]>,
  /** Cena do dia seguinte: primeiro encontro no intervalo. */
  date: {
    vivi: [
      L('bruna', 'Vivi. No intervalo, na copa. Trouxe uma coisa.'),
      N('Na mesa da copa, dois copinhos: um extraforte e um fraco com açúcar, e um pão de queijo do Thiago dividido ao meio.'),
      L('bruna', 'Primeiro encontro oficial. Não é restaurante, mas a vista pro bebedouro é linda.', 'happy'),
      L('vivi', 'É o melhor encontro da minha vida.', 'love'),
      L('bruna', 'Vou anotar isso no caderninho da Emi. Ela me emprestou uma página.', 'love'),
    ],
    dorval: [
      L('bruna', 'Dorval. No intervalo, na copa. Traz a Cláudia se quiser.'),
      N('Na mesa da copa, dois copinhos de café fraco com açúcar e um pão de queijo do Thiago dividido ao meio. A Cláudia ganhou uma cadeira só pra ela.'),
      D('Você reservou um lugar pra Cláudia.', 'surprised'),
      L('bruna', 'Ela faz parte do pacote. Promoção leve dois.', 'happy'),
      D('Bruna, eu nunca fui tão feliz num intervalo.', 'love'),
    ],
  } as Record<'vivi' | 'dorval', DialogueLine[]>,
  idle: {
    vivi: [
      [L('bruna', 'Guardei o copinho menos amassado pra você. Como sempre. Agora sem disfarçar.', 'love')],
      [L('bruna', 'A placa perguntou de você hoje. Eu disse que a gente tá bem. Ela ficou feliz.', 'happy')],
      [L('bruna', 'Se alguém perguntar, a degustação de hoje é "especial da namorada". Só pra você.', 'love')],
    ],
    dorval: [
      [L('bruna', 'Café fraco, com açúcar, no copinho menos amassado. Já tá separado.', 'love')],
      [L('bruna', 'A Cláudia mandou um oi. Eu falei com ela. Acho que tô ficando igual a você.', 'happy')],
      [L('bruna', 'O Gio anunciou nosso namoro no alto-falante. Eu fingi que fiquei brava. Não fiquei.', 'love')],
    ],
  } as Record<'vivi' | 'dorval', DialogueLine[][]>,
  roles: {
    vivi: 'Promotora · namorada da Vivi',
    dorval: 'Promotora · namorada do Dorval',
  },
  /** O Dorval (NPC) fica sabendo que a Vivi namora a Bruna. */
  dorvalHeartbreak: [
    L('dorval', 'Você e a Bruna, hein.', 'surprised'),
    L('dorval', '...', 'neutral'),
    L('dorval', 'Que aura da porra. Sério. Tô feliz por vocês. A Cláudia também.', 'happy'),
    L('dorval', 'Vou só ali reorganizar umas caixas. Por nenhum motivo.', 'surprised'),
  ],
};
