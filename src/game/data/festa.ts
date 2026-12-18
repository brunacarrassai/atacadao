import type { CharacterId, Expression } from './characters';
import type { DialogueLine } from './dialogues';
import type { ItemId } from './items';

/**
 * Festa na casa da Anna: amigo secreto + Resenha Awards.
 * Acontece no primeiro sábado (dia 6) e depois a cada 14 dias, depois do expediente.
 */
export const isPartyDay = (day: number): boolean => day >= 6 && (day - 6) % 14 === 0;
export const partyEdition = (day: number): number => Math.floor((day - 6) / 14) + 1;

/* ------------------------------------------------------------ casa */

/** Desenho original (1448x1086) reduzido a 0.6 → 869x652 px no mundo. */
export const CASA_SCALE = 0.6;
export const CASA_W = 869;
export const CASA_H = 652;

type R = [number, number, number, number]; // x1, y1, x2, y2 (px do desenho original)

/** Onde dá pra andar. */
export const CASA_FLOORS: R[] = [
  [335, 232, 708, 458], // quarto da esquerda
  [862, 232, 1232, 458], // quarto da direita
  [742, 140, 830, 540], // corredor
  [758, 62, 832, 150], // banheiro
  [700, 398, 745, 452], // porta quarto esquerdo
  [826, 398, 866, 452], // porta quarto direito
  [235, 515, 738, 768], // sala
  [735, 528, 1232, 778], // cozinha e jantar
  [92, 518, 212, 872], // deck lateral
  [200, 572, 240, 692], // porta de vidro da sala
  [210, 772, 686, 872], // deck de baixo
  [300, 752, 590, 790], // saída da sala pro deck
  [732, 770, 780, 905], // degraus da frente
  [690, 800, 1000, 905], // grama
  [360, 896, 942, 1064], // em volta da piscina
];

/** Móveis e coisas que bloqueiam. */
export const CASA_BLOCKS: R[] = [
  // quarto da esquerda
  [335, 232, 418, 400],
  [458, 245, 514, 318],
  [505, 232, 642, 394],
  [335, 400, 450, 458],
  // quarto da direita
  [862, 232, 1012, 298],
  [1015, 232, 1142, 410],
  [1158, 232, 1232, 372],
  [1058, 416, 1232, 458],
  [1180, 372, 1232, 420],
  // banheiro e corredor
  [700, 20, 760, 132],
  [822, 20, 870, 80],
  [832, 88, 870, 142],
  [795, 408, 838, 452],
  // sala
  [235, 515, 335, 612],
  [356, 528, 412, 592],
  [490, 560, 522, 598],
  [403, 568, 492, 750],
  [543, 620, 614, 702],
  [653, 586, 710, 752],
  [540, 515, 690, 578],
  [235, 682, 292, 760],
  // cozinha
  [780, 594, 902, 752],
  [912, 518, 992, 650],
  [985, 518, 1152, 612],
  [1146, 552, 1222, 680],
  [872, 518, 922, 578],
  [1158, 696, 1232, 778],
  [1082, 738, 1180, 778],
  // deck
  [104, 612, 188, 732],
  [92, 518, 205, 592],
  [92, 798, 150, 872],
  [186, 772, 214, 808],
  [628, 788, 686, 872],
  // piscina e jardim
  [403, 924, 714, 1052],
  [790, 900, 908, 1040],
  [350, 896, 384, 934],
  [930, 896, 962, 934],
];

/** Em px do mundo (já reduzido), a partir de px do desenho original. */
export const casaPx = (x: number, y: number): { x: number; y: number } => ({ x: x * CASA_SCALE, y: y * CASA_SCALE });

/** Convidados: posição dos pés (px do desenho original). */
export const PARTY_GUESTS: { id: CharacterId; x: number; y: number; face: 'up' | 'down' | 'left' | 'right' }[] = [
  { id: 'anna', x: 560, y: 760, face: 'up' },
  { id: 'matheus', x: 724, y: 700, face: 'left' },
  { id: 'calebe', x: 640, y: 735, face: 'left' },
  { id: 'fulber', x: 1010, y: 690, face: 'left' },
  { id: 'thiago', x: 930, y: 720, face: 'right' },
  { id: 'keila', x: 1100, y: 660, face: 'left' },
  { id: 'babi', x: 1060, y: 740, face: 'up' },
  { id: 'emi', x: 760, y: 600, face: 'right' },
  { id: 'lui', x: 930, y: 590, face: 'left' },
  { id: 'luiz', x: 160, y: 790, face: 'right' },
  { id: 'ruiva', x: 160, y: 610, face: 'down' },
  { id: 'brayan', x: 380, y: 840, face: 'right' },
  { id: 'alano', x: 480, y: 840, face: 'right' },
  { id: 'alana', x: 530, y: 840, face: 'left' },
  { id: 'tito', x: 735, y: 990, face: 'left' },
  { id: 'evelyn', x: 560, y: 915, face: 'down' },
  { id: 'dorval', x: 650, y: 915, face: 'down' },
  { id: 'bruna', x: 930, y: 370, face: 'down' },
  { id: 'ana', x: 460, y: 410, face: 'down' },
  { id: 'gio', x: 785, y: 300, face: 'down' },
  { id: 'fantasias', x: 300, y: 690, face: 'right' },
];

export const PARTY_ARRIVE = { x: 752, y: 880 };

/* ------------------------------------------------------- amigo secreto */

/** Quem a Vivi pode tirar (todo mundo aqui tem um presente favorito à venda). */
export const SECRET_TARGETS: { id: CharacterId; hint: string; item: ItemId }[] = [
  { id: 'ana', hint: 'vive falando de rock', item: 'guitarra' },
  { id: 'bruna', hint: 'ama bichinho de pelúcia', item: 'sapo_pelucia' },
  { id: 'keila', hint: 'só come fruta no intervalo', item: 'kiwi' },
  { id: 'ruiva', hint: 'desenha em qualquer papel', item: 'sketchbook' },
  { id: 'babi', hint: 'é fã do Snoopy', item: 'caneca_snoopy' },
];

const L = (speaker: CharacterId, text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker, text, expression });
const N = (text: string): DialogueLine => ({ speaker: 'narrador', text });
const V = (text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker: 'vivi', text, expression });

export const PARTY_LINES = {
  intro: (edition: number): DialogueLine[] => [
    N(edition === 1 ? 'Sábado! Hoje depois do expediente tem festa na casa da Anna: amigo secreto e a primeira edição do Resenha Awards.' : `Sábado de festa na casa da Anna: amigo secreto e Resenha Awards, edição ${edition}.`),
  ],
  draw: (name: string, hint: string): DialogueLine[] => [
    L('anna', `Sorteio do amigo secreto feito! Você tirou... ${name}. Segredo, hein.`, 'happy'),
    L('anna', `Dica: ${hint}. O resto é com você.`),
  ],
  arrive: [
    N('A casa da Anna. Luzinha no deck, piscina acesa e a galera espalhada pela casa.'),
    L('anna', 'Entra! Sapato fica onde quiser, educação fica na porta.', 'happy'),
  ],
  startAsk: 'Começar o amigo secreto e o Resenha Awards?',
  startOpts: ['Bora começar!', 'Daqui a pouco'],
  autoStart: [L('anna', 'Gente, já são nove horas. Todo mundo na sala que vai começar!', 'surprised')],
  secretOpen: [
    L('anna', 'Atenção! Amigo secreto! Ninguém pode chorar, nem de emoção.', 'happy'),
    L('fulber', 'Eu vou chorar se ganhar meia de novo.', 'surprised'),
  ],
  secretOthers: [
    L('thiago', 'Meu amigo secreto é uma pessoa que some do setor sem avisar...', 'happy'),
    L('tito', 'Eu tava pensando.', 'neutral'),
    L('thiago', 'Tito! Toma, um travesseiro de viagem.', 'happy'),
    L('tito', 'Finalmente alguém me entende.', 'love'),
  ],
  myTurn: (name: string): DialogueLine[] => [L('anna', `Sua vez! Quem você tirou?`, 'happy'), V(`Eu tirei... ${name}!`, 'happy')],
  pickPrompt: 'Qual presente você vai dar?',
  noGift: 'Não trouxe presente...',
  giftNone: (id: CharacterId): DialogueLine[] => [
    V('Então... o presente tá chegando. Pelo correio. Ano que vem.', 'surprised'),
    L(id, 'Tá bom. Eu finjo que acredito.', 'neutral'),
  ],
  giftFav: (id: CharacterId, item: string): DialogueLine[] => [
    L(id, `${item}?! Como você sabia?!`, 'love'),
    L('anna', 'Acertou em cheio! Alguém estudou.', 'happy'),
  ],
  giftOk: (id: CharacterId, item: string): DialogueLine[] => [
    L(id, `${item}! Hm. Diferente. Gostei, gostei.`, 'happy'),
  ],
  myGiver: (giver: CharacterId): DialogueLine[] => [
    L(giver, 'E quem me tirou fui eu! Quer dizer, eu tirei você, Vivi.', 'happy'),
    L(giver, 'Toma: vinte reais e um vale-abraço sem validade.', 'love'),
    V('Melhor presente. O vale-abraço é retroativo?', 'love'),
  ],
  awardsOpen: [
    L('matheus', 'Senhoras, senhores e Calebe: começa agora o RESENHA AWARDS!', 'happy'),
    L('matheus', 'A premiação mais séria e imparcial da história do Atacadão.', 'neutral'),
    L('fulber', 'Imparcial? Você é o apresentador e o júri.', 'surprised'),
    L('matheus', 'Exatamente. Sem conflito nenhum.', 'happy'),
  ],
  suspense: (title: string): DialogueLine[] => [L('matheus', `Troféu ${title}... e o prêmio vai para...`, 'surprised')],
  photo: [
    L('matheus', 'Acabou! Agora foto coletiva. Todo mundo junto!', 'happy'),
    L('anna', 'Calebe, olha pra câmera. Calebe. CALEBE.', 'surprised'),
  ],
  photoAfter: [
    N('Click! A foto vai direto pro grupo do zap.'),
    L('anna', 'Melhor festa do ano. Agora todo mundo pra casa, que amanhã tem expediente!', 'happy'),
  ],
  leaveEarly: [V('Ainda tem amigo secreto e premiação. Não vou embora agora!', 'surprised')],
  leave: [V('Que noite. Vou guardar essa foto pra sempre.', 'love')],
  snack: [V('Coxinha, pão de queijo e brigadeiro. A Anna não brinca em serviço.', 'happy')],
  fridge: [V('Um refri gelado da geladeira da Anna. Ela disse que podia. Eu acho.', 'happy')],
  pool: [V('Pés na piscina. Isso sim é benefício de funcionário.', 'love')],
  sofa: [V('Esse sofá é mais confortável que o meu colchão.', 'happy')],
};

/** Falas soltas de cada um na festa. */
export const PARTY_TALK: Partial<Record<CharacterId, DialogueLine[][]>> = {
  anna: [[L('anna', 'Fica à vontade! Só não deixa o Calebe pegar coxinha.', 'happy')]],
  matheus: [[L('matheus', 'Tô revisando os envelopes. Tudo sigiloso. Ninguém sabe nada. Só eu.', 'happy')]],
  calebe: [[{ speaker: 'calebe', text: 'Au! (o Calebe está de gravatinha)', expression: 'happy' }]],
  fulber: [[L('fulber', 'Se eu ganhar Funcionário Enrolado, eu recorro.', 'surprised')]],
  thiago: [[L('thiago', 'Trouxe o pão de queijo. Contei: são quarenta. Ninguém pega dois.', 'neutral')]],
  keila: [[L('keila', 'Fiz uma planilha com os votos. Não me pergunta como eu consegui.', 'happy')]],
  babi: [[L('babi', 'Essa piscina tá me chamando. Mas eu tô de calça jeans.', 'surprised')]],
  emi: [[L('emi', 'A comida tá incrível. Alguém sabe se tem sorvete?', 'happy')]],
  lui: [[L('lui', 'eu só tenho inimigos nessa festa. mentira. talvez.', 'happy')]],
  luiz: [[L('luiz', 'Esse deck tem aura. A casa inteira tem aura.', 'happy')]],
  ruiva: [[L('ruiva', 'como ta a fila do banheiro? pergunto por um amigo', 'surprised')]],
  brayan: [[L('brayan', 'Seria tri se o prêmio fosse em dinheiro.', 'happy')]],
  alano: [[L('alano', 'Cara, que casa. Já trago feedback pra Anna.', 'happy')]],
  alana: [[L('alana', 'Se tiver Casal do Ano e não for a gente, eu faço um escândalo.', 'love')]],
  tito: [[L('tito', 'Achei a espreguiçadeira. Se eu sumir, tô aqui.', 'neutral')]],
  evelyn: [[L('evelyn', 'Quem trouxe caixa de som? Eu canto. Não é pergunta.', 'happy')]],
  dorval: [[L('dorval', 'Vim de Astra. Estacionei com classe.', 'happy')]],
  bruna: [[L('bruna', 'esse quarto é muito lindo, quero morar aqui', 'love')]],
  ana: [[L('ana', 'eu tô escondida aqui pra ninguém ver que eu já comi seis brigadeiros', 'surprised')]],
  gio: [[L('gio', 'Atenção, senhores convidados: o banheiro é no fim do corredor.', 'happy')]],
  fantasias: [[L('fantasias', 'Hoje eu vim de convidado. A fantasia é de pessoa normal.', 'happy')]],
  vivi: [[L('vivi', 'Dorval! Que bom que você veio. Bora ver a premiação?', 'happy')]],
};

/* ------------------------------------------------------- Resenha Awards */

/** Quem é mulher (pra trocar o título e a etiqueta "vencedora"). */
const FEM = new Set<CharacterId>(['vivi', 'anna', 'ana', 'bruna', 'keila', 'alana', 'ruiva', 'babi', 'emi', 'lui', 'evelyn']);
export const isFem = (id: CharacterId): boolean => FEM.has(id);

export type Tone = 'good' | 'bad' | 'mixed';

export interface AwardCategory {
  id: string;
  title: [string, string]; // masculino, feminino
  desc: string;
  tone: Tone;
  /** Quem pode ganhar (combina com o jeito de cada um). */
  pool: CharacterId[];
  quote: (name: string) => string;
  couple?: boolean;
}

export const AWARDS: AwardCategory[] = [
  {
    id: 'fofoqueiro',
    title: ['Fofoqueiro do Ano', 'Fofoqueira do Ano'],
    desc: 'Quem sabe de tudo antes de todo mundo',
    tone: 'mixed',
    pool: ['vivi', 'keila', 'lui', 'ruiva', 'emi', 'evelyn', 'gio', 'ana'],
    quote: () => 'Sabe das coisas antes delas acontecerem.',
  },
  {
    id: 'enrolado',
    title: ['Funcionário Enrolado', 'Funcionária Enrolada'],
    desc: 'Quem menos trabalha',
    tone: 'bad',
    pool: ['tito', 'fulber', 'dorval', 'brayan', 'alano', 'thiago', 'vivi'],
    quote: () => 'Trabalha muito... pra parecer que trabalha.',
  },
  {
    id: 'rei',
    title: ['Rei do Expediente', 'Rainha do Expediente'],
    desc: 'Quem mais trabalha',
    tone: 'good',
    pool: ['keila', 'anna', 'ana', 'thiago', 'luiz', 'emi', 'vivi'],
    quote: () => 'Bate o ponto antes do ponto existir.',
  },
  {
    id: 'casal',
    title: ['Casal do Ano', 'Casal do Ano'],
    desc: 'Dois funcionários sorteados',
    tone: 'mixed',
    pool: ['vivi', 'tito', 'alano', 'alana', 'keila', 'dorval', 'bruna', 'fulber', 'lui', 'emi', 'thiago', 'babi', 'luiz', 'evelyn', 'ruiva', 'brayan', 'ana'],
    quote: () => 'O júri não explica. O júri só sente.',
    couple: true,
  },
  {
    id: 'pefrio',
    title: ['Maior Pé Frio', 'Maior Pé Frio'],
    desc: 'Quem tem mais azar',
    tone: 'bad',
    pool: ['fulber', 'thiago', 'babi', 'luiz', 'dorval', 'alano', 'vivi'],
    quote: () => 'Apostou no bolão. O bolão perdeu.',
  },
  {
    id: 'rh',
    title: ['Inimigo do RH', 'Inimiga do RH'],
    desc: 'Quem mais causa problemas',
    tone: 'bad',
    pool: ['fulber', 'brayan', 'luiz', 'tito', 'ruiva', 'vivi', 'thiago'],
    quote: () => 'O RH tem uma pasta só com o nome dessa pessoa.',
  },
  {
    id: 'sumido',
    title: ['Sumido do Ano', 'Sumida do Ano'],
    desc: 'Quem desaparece durante o expediente',
    tone: 'bad',
    pool: ['tito', 'calebe', 'dorval', 'brayan', 'alano', 'lui', 'vivi'],
    quote: () => 'Foi buscar uma caixa em março. Voltou em maio.',
  },
  {
    id: 'resenha',
    title: ['Resenha do Ano', 'Resenha do Ano'],
    desc: 'Quem mais anima o pessoal',
    tone: 'good',
    pool: ['fulber', 'evelyn', 'luiz', 'brayan', 'alana', 'ruiva', 'vivi', 'bruna'],
    quote: () => 'Sem essa pessoa, o Javas seria só um bar.',
  },
  {
    id: 'caos',
    title: ['Patrão do Caos', 'Patroa do Caos'],
    desc: 'Quem mais causa confusão',
    tone: 'mixed',
    pool: ['anna', 'gio', 'luiz', 'fulber', 'ruiva', 'vivi', 'keila'],
    quote: () => 'Onde essa pessoa passa, alguma coisa cai.',
  },
  {
    id: 'npc',
    title: ['NPC do Ano', 'NPC do Ano'],
    desc: 'Quem parece viver em outro mundo',
    tone: 'mixed',
    pool: ['calebe', 'fantasias', 'tito', 'alano', 'babi', 'dorval', 'vivi'],
    quote: () => 'Repete a mesma fala desde o primeiro dia.',
  },
  {
    id: 'grenal',
    title: ['Craque do Gre-Nal', 'Craque do Gre-Nal'],
    desc: 'Melhor torcedor ou jogador',
    tone: 'good',
    pool: ['luiz', 'babi', 'anna', 'emi', 'keila', 'tito', 'vivi'],
    quote: () => 'Canta o hino até no corredor de enlatados.',
  },
  {
    id: 'flertador',
    title: ['Maior Flertador', 'Maior Flertadora'],
    desc: 'Quem mais dá em cima dos outros',
    tone: 'mixed',
    pool: ['brayan', 'luiz', 'fulber', 'alana', 'dorval', 'evelyn', 'vivi'],
    quote: () => 'Elogiou o crachá de alguém. Funcionou.',
  },
];

/** Reação de cada um ao ganhar (good = comemorou, bad = reclamou / ficou sem graça). */
export const AWARD_REACT: Partial<Record<CharacterId, { good: DialogueLine; bad: DialogueLine }>> = {
  vivi: { good: V('EU?! Alguém segura meu crachá que eu vou chorar!', 'love'), bad: V('Isso é perseguição. Eu quero recontagem.', 'surprised') },
  anna: { good: L('anna', 'Merecido. Eu sei. Obrigada, obrigada.', 'happy'), bad: L('anna', 'Na minha casa? Ousadia.', 'surprised') },
  ana: { good: L('ana', 'gente para que eu fico vermelha', 'love'), bad: L('ana', 'eu exijo um advogado', 'surprised') },
  bruna: { good: L('bruna', 'AAAA vou botar na estante', 'love'), bad: L('bruna', 'ok mas e as provas???', 'surprised') },
  keila: { good: L('keila', 'Vou colocar na planilha de conquistas.', 'happy'), bad: L('keila', 'Isso não estava na planilha.', 'surprised') },
  alana: { good: L('alana', 'Eu sabia! Amor, tira foto!', 'love'), bad: L('alana', 'Eu vou falar com o RH. Ah, espera.', 'surprised') },
  ruiva: { good: L('ruiva', 'MEU DEUS tô famosa', 'love'), bad: L('ruiva', 'foi armação certeza', 'surprised') },
  babi: { good: L('babi', 'Ai que delícia, nunca ganhei nada!', 'love'), bad: L('babi', 'Juro, tá me estressando.', 'surprised') },
  emi: { good: L('emi', 'Vou guardar do lado das conchas.', 'love'), bad: L('emi', 'Eu? Logo eu? Tá bom.', 'surprised') },
  lui: { good: L('lui', 'agradeço aos meus 4 amigos desse grupo', 'happy'), bad: L('lui', 'eu só tenho inimigos mesmo', 'surprised') },
  evelyn: { good: L('evelyn', 'Discurso? Não. Música? Talvez.', 'happy'), bad: L('evelyn', 'N.', 'neutral') },
  dorval: { good: L('dorval', 'Que aura! O Astra vai levar o troféu no banco da frente.', 'happy'), bad: L('dorval', 'Isso é inveja do Astra.', 'surprised') },
  gio: { good: L('gio', 'Atenção, senhores clientes: eu ganhei.', 'happy'), bad: L('gio', 'Atenção: protesto registrado.', 'surprised') },
  matheus: { good: L('matheus', 'Eu me premiei. Sem conflito nenhum.', 'happy'), bad: L('matheus', 'Quem escreveu esse envelope?', 'surprised') },
  tito: { good: L('tito', 'Não esperava. Vou pensar sobre isso. De olho fechado.', 'happy'), bad: L('tito', 'Eu tava pensando, não dormindo.', 'neutral') },
  calebe: { good: { speaker: 'calebe', text: 'Au! Au! (o Calebe morde o troféu)', expression: 'happy' }, bad: { speaker: 'calebe', text: 'Au... (o Calebe esconde o troféu debaixo do sofá)', expression: 'surprised' } },
  fulber: { good: L('fulber', 'Ba, tô mt feliz. Dedico ao açougue.', 'love'), bad: L('fulber', 'Eu recorro. Eu SEMPRE recorro.', 'surprised') },
  thiago: { good: L('thiago', 'Vou guardar com um guardanapo em cima. É reserva.', 'happy'), bad: L('thiago', 'Ninguém vai explicar nada?', 'surprised') },
  alano: { good: L('alano', 'Já trago feedback sobre o troféu. É lindo.', 'happy'), bad: L('alano', 'Preferia não ter ouvido.', 'surprised') },
  luiz: { good: L('luiz', 'Esse troféu tem aura. Eu tenho aura.', 'happy'), bad: L('luiz', 'Aura -1000. Mas aceito.', 'surprised') },
  brayan: { good: L('brayan', 'Seria tri... e foi tri!', 'happy'), bad: L('brayan', 'Damn...', 'surprised') },
  fantasias: { good: L('fantasias', 'Hoje é a fantasia de vencedor!', 'happy'), bad: L('fantasias', 'Amanhã eu venho fantasiado de recurso.', 'surprised') },
};

/** Comentário da plateia (alguém aleatório). */
export const CROWD: Record<Tone, string[]> = {
  good: ['Merecido!', 'Discurso! Discurso!', 'Aplausos pra essa pessoa!'],
  bad: ['KKKKKKKKKK', 'Justíssimo.', 'O júri não erra.'],
  mixed: ['Eu sabia!', 'Faz sentido.', 'Ninguém tá surpreso.'],
};

/** Sorteio dos vencedores: aleatório, mas cada um só ganha uma vez por cerimônia
 * e o jogador ganha pelo menos uma categoria. */
export function drawAwards(player: CharacterId, present: CharacterId[], rand: () => number = Math.random): CharacterId[][] {
  const pick = <T,>(a: T[]): T => a[Math.floor(rand() * a.length)];
  const can = (id: CharacterId) => present.includes(id) || id === player;
  const used = new Set<CharacterId>();
  // a categoria do jogador
  const mine = pick(AWARDS.map((_, i) => i).filter((i) => AWARDS[i].pool.includes('vivi')));
  const result: CharacterId[][] = [];
  AWARDS.forEach((cat, i) => {
    const pool = cat.pool.map((id) => (id === 'vivi' ? player : id === player ? 'vivi' : id)).filter(can).filter((id) => id !== 'matheus');
    if (i === mine) {
      used.add(player);
      if (cat.couple) {
        const other = pick(pool.filter((id) => id !== player && !used.has(id)));
        used.add(other);
        result.push([player, other]);
      } else result.push([player]);
      return;
    }
    const free = pool.filter((id) => id !== player && !used.has(id));
    const list = free.length ? free : pool.filter((id) => id !== player);
    const a = pick(list);
    used.add(a);
    if (cat.couple) {
      const rest = list.filter((id) => id !== a);
      const b = pick(rest.length ? rest : pool.filter((id) => id !== a && id !== player));
      used.add(b);
      result.push([a, b]);
    } else result.push([a]);
  });
  return result;
}
