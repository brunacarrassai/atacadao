import type { CharacterId, Expression } from './characters';
import type { DialogueLine } from './dialogues';

/**
 * Javas: o barzinho/adega da galera. Abre toda sexta depois do expediente.
 * Layout em U (desenho da Bruna): cadeiras de praia à esquerda, a adega no
 * meio e mesas + sinuca à direita. Coordenadas em tiles do próprio Javas.
 */

export const JAVAS_COLS = 27;
export const JAVAS_ROWS = 17;
/** Margem (tiles) da imagem de fundo em volta do layout. */
export const JAVAS_MARGIN = 2;
/** Fecha às 23:00 e a noite acaba. */
export const JAVAS_CLOSE = 23 * 60;

export const CHOPE_PRICE = 800;
export const CHOPE_ENERGY = 12;
export const FRITAS_PRICE = 1500;
export const FRITAS_ENERGY = 25;
export const CHAIR_ENERGY = 8;
export const POOL_BET = 500;
/** Conversa no Javas rende pontos extras de amizade (uma vez por noite). */
export const JAVAS_TALK_POINTS = 12;

export const isFriday = (day: number): boolean => (day - 1) % 7 === 4;

/** Quem está no Javas e onde (tile dos pés). */
export interface JavasGuest {
  id: CharacterId;
  x: number;
  y: number;
  face: 'down' | 'up' | 'left' | 'right';
}

export const JAVAS_GUESTS: JavasGuest[] = [
  { id: 'fulber', x: 6, y: 6, face: 'left' },
  { id: 'lui', x: 2, y: 7, face: 'right' },
  { id: 'tito', x: 1, y: 13, face: 'right' },
  { id: 'thiago', x: 7, y: 12, face: 'left' },
  { id: 'fantasias', x: 7, y: 16, face: 'up' },
  { id: 'evelyn', x: 12, y: 14, face: 'left' },
  { id: 'alano', x: 15, y: 15, face: 'right' },
  { id: 'alana', x: 16, y: 15, face: 'left' },
  { id: 'dorval', x: 19, y: 10, face: 'right' },
  { id: 'bruna', x: 20, y: 10, face: 'left' },
  { id: 'keila', x: 21, y: 5, face: 'right' },
  { id: 'ana', x: 26, y: 7, face: 'left' },
  { id: 'luiz', x: 24, y: 12, face: 'up' },
  { id: 'brayan', x: 14, y: 13, face: 'left' },
];

/** Onde o jogador aparece ao chegar (vindo da calçada). */
export const JAVAS_ARRIVE = { x: 13, y: 16 };

/** Áreas sólidas em tiles (x, y, w, h); frações valem. */
export const JAVAS_SOLIDS: [number, number, number, number][] = [
  // rodas de cadeiras de praia em volta do isopor
  [2.3, 3.2, 3.4, 2.9],
  [2.3, 10.2, 3.4, 2.9],
  // mesas de bar com cadeiras
  [18.6, 1.9, 1.9, 1.6],
  [18.6, 6.9, 1.9, 1.6],
  [18.6, 11.9, 1.9, 1.6],
  // sinucas
  [22.1, 4.75, 3.85, 2.05],
  [22.1, 9.1, 3.85, 2.05],
  // cantinho do karaokê (TV, caixa de som e microfone)
  [9.05, 13.95, 2.45, 0.55],
  // suporte de tacos
  [26.1, 13.8, 0.8, 0.7],
  // vasos
  [0.2, 1.5, 0.7, 0.5],
  [26.2, 0.5, 0.7, 0.5],
  [8.2, 16.5, 0.7, 0.5],
  [18.2, 16.5, 0.7, 0.5],
];

const L = (speaker: CharacterId, text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker, text, expression });
const V = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'vivi', text, expression });

export const JAVAS_LINES = {
  arrive: [
    { speaker: 'narrador', text: 'Sexta-feira, depois do expediente. A galera atravessa a rua e chega no Javas.' },
    V('Chope gelado, sinuca e ninguém pedindo pra repor arroz. Isso é o paraíso.', 'happy'),
  ] as DialogueLine[],
  fridayDoorEarly: [
    V('É sexta! Dia de Javas... mas só depois das 17:00. Bora terminar o expediente primeiro.', 'happy'),
  ] as DialogueLine[],
  fridayDoorGo: [
    { speaker: 'narrador', text: 'Sexta, fim do expediente. Em vez de ir pra casa, Vivi segue a galera pro Javas.' },
  ] as DialogueLine[],
  fridayIntro: [{ speaker: 'narrador', text: 'Hoje é sexta: depois das 17:00, a saída da loja leva pro Javas.' }] as DialogueLine[],
  leave: [V('Bom, deu por hoje. Fui, galera!', 'happy')] as DialogueLine[],
  closing: [
    { speaker: 'narrador', text: '23:00. O Javas começa a empilhar as cadeiras.' },
    V('Já? Passou rápido demais. Até sexta que vem, Javas.', 'love'),
  ] as DialogueLine[],
  chope: [
    [V('Um chope, por favor! ...Ahhh. Isso cura qualquer fila de caixa.', 'happy')],
    [V('Mais um! O primeiro foi só pra lavar o crachá.', 'happy')],
    [V('Esse aqui é em homenagem às poças do corredor 3.', 'love')],
  ] as DialogueLine[][],
  chopeTipsy: [V('Hic! Moço... esse chope é de qual corredor? Tá na validade?', 'surprised')] as DialogueLine[],
  fritas: [V('Uma porção de fritas pra mesa! Hoje eu tô rica. Por uns cinco minutos.', 'happy')] as DialogueLine[],
  noMoney: [V('Minha carteira olhou pro cardápio e desmaiou.', 'surprised')] as DialogueLine[],
  chair: [
    [V('Cadeira de praia sem praia. Mas o chope compensa.', 'happy')],
    [V('Só cinco minutinhos sentada... os pés agradecem.', 'love')],
  ] as DialogueLine[][],
  poolWin: (who: string) => [V(`Ganhei! Desculpa, ${who}. Mentira, não desculpa.`, 'happy')] as DialogueLine[],
  poolLose: (who: string) => [V(`Perdi pra ${who}... Revanche na sexta que vem.`, 'surprised')] as DialogueLine[],
  poolFree: [V('Sem grana pra apostar. Vai valendo só a honra mesmo.', 'neutral')] as DialogueLine[],
  karaokeIntro: [
    { speaker: 'evelyn', text: 'Karaokê?! Bora! Eu canto as minhas partes, você canta as suas, e o refrão é junto.', expression: 'happy' },
  ] as DialogueLine[],
  karaokeQuit: [{ speaker: 'evelyn', text: 'Ué, parou no meio? Tudo bem, a gente ensaia mais.', expression: 'surprised' }] as DialogueLine[],
  karaokeStar: [
    { speaker: 'evelyn', text: 'SOCORRO, que dupla! O Javas inteiro tá aplaudindo!', expression: 'love' },
    { speaker: 'narrador', text: 'Alguém do balcão grita "mais um!". A Evelyn faz uma reverência.' },
  ] as DialogueLine[],
  karaokeGood: [{ speaker: 'evelyn', text: 'Mandou bem! Mais uns ensaios e a gente faz turnê pelos bares de Gravataí.', expression: 'happy' }] as DialogueLine[],
  karaokeBad: [{ speaker: 'evelyn', text: 'Desafinou bonito. Mas com confiança. É o que importa.', expression: 'happy' }] as DialogueLine[],
  poolDone: [V('Já joguei nessa mesa hoje. Deixa o povo jogar também.', 'neutral')] as DialogueLine[],
};

/** Falas de cada colega no Javas (ciclam). */
export const JAVAS_TALK: Partial<Record<CharacterId, DialogueLine[][]>> = {
  dorval: [
    [L('dorval', 'Sexta no Javas, chope na mão. Que aura da porra.', 'happy')],
    [L('dorval', 'Nem me fala de caixa hoje. Hoje eu só carrego copo.', 'happy')],
  ],
  vivi: [
    [{ ...L('vivi', 'Dorval! Bora uma sinuca? Prometo que não choro se perder.', 'happy'), keep: true }],
    [{ ...L('vivi', 'Mais uma semana sobrevivida. Merece pelo menos três chopes.', 'love'), keep: true }],
  ],
  bruna: [
    [L('bruna', 'Achei que você ia fugir pra casa. Senta aí, o chope tá estupidamente gelado.', 'happy')],
    [L('bruna', 'Se alguém falar de trabalho hoje paga a próxima rodada.', 'happy')],
  ],
  keila: [
    [L('keila', 'Joga comigo? Valendo cinco conto. Sem chorar depois.', 'happy')],
    [L('keila', 'Alguém convence minha mulher que não temos 35 mil pra dar num Civic.', 'surprised')],
  ],
  ana: [
    [L('ana', 'Tô só olhando a sinuca. Se pagarem minha ficha eu jogo.', 'happy')],
    [L('ana', 'Me empresta 30 mil? ...Tá, me paga um chope então.', 'happy')],
  ],
  fulber: [
    [L('fulber', 'Domingo tem jogo do Grêmio. Hoje eu só aqueço a garganta.', 'happy')],
    [L('fulber', 'Cadeira de praia, isopor e camisa do Grêmio. Tô em casa.', 'happy')],
  ],
  lui: [
    [L('lui', 'Trouxe as frutas machucadas? Brincadeira. Hoje eu não sou do hortifruti.', 'happy')],
    [L('lui', 'Esse varal de luzinha deixa tudo bonito. Até o Tito.', 'happy')],
  ],
  tito: [
    [L('tito', 'Se eu dormir nessa cadeira, ninguém me acorda. Combinado?', 'neutral')],
    [L('tito', 'Cochilo de sexta é diferente. É cochilo premium.', 'happy')],
  ],
  thiago: [
    [L('thiago', 'Bora pedir uma porção? A gente divide... você paga.', 'happy')],
    [L('thiago', 'Sexta no Javas é sagrado. Igual o almoço.', 'happy')],
  ],
  evelyn: [
    [L('evelyn', 'Escolhe a música aí que eu canto junto. O microfone tá do lado da TV.', 'happy')],
    [L('evelyn', 'Finalmente sentei. Meus pés estavam pedindo demissão.', 'happy')],
  ],
  alano: [
    [L('alano', 'O chope daqui é bom, mas o balcão é melhor: ninguém me chama no rádio.', 'happy')],
    [L('alano', 'Vim com a Alana. Ela escolheu a mesa, eu escolhi o chope. Divisão justa.', 'happy')],
  ],
  alana: [
    [L('alana', 'Sexta no Javas com o Alano. Ele já pediu duas porções e disse que uma é minha.', 'love')],
    [L('alana', 'Nem aqui eu paro: já ofereci o cartão da loja pro moço do balcão.', 'happy')],
  ],
  luiz: [
    [L('luiz', 'Já dei aula de sinuca pra metade do Atacadão. A outra metade me deve dinheiro.', 'happy')],
    [L('luiz', 'Pede o próximo que eu escolho o taco.', 'happy')],
  ],
  brayan: [
    [L('brayan', 'Fui eu que mandei "Javas hj?" com @all no grupo. Metade nem respondeu, mas veio todo mundo.', 'happy')],
    [L('brayan', 'Que resenha, mn. Amanhã cedo tem academia... ou não.', 'happy')],
    [L('brayan', 'Sexta eu não sou promotor. Hoje eu sou cliente. Mas se o balcão tiver bagunçado, eu arrumo.', 'happy')],
  ],
  fantasias: [
    [L('fantasias', '...eu também vim. Eu sempre venho.', 'happy')],
    [L('fantasias', 'Fica tranquila. Hoje eu só observo. Daqui. De pertinho.', 'happy')],
  ],
};

/** Quem joga sinuca em cada mesa (se estiver no Javas). */
export const POOL_OPPONENT: CharacterId[] = ['keila', 'luiz'];
