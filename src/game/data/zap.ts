import { CHARACTERS, type CharacterId } from './characters';
import { fightForDay } from './briga';
import { grenalWinner, isGrenalDay, scoreLabel } from './grenal';
import { isFriday } from './javas';
import { isPartyDay } from './festa';

/**
 * Grupo do zap "Qual proxima resneja": a galera manda mensagem durante
 * o expediente. Falas novas no clima do grupo de verdade (nada copiado
 * de conversa privada). Algumas conversas são do dia a dia (sorteadas),
 * outras aparecem em dias especiais ou quando algo acontece no jogo.
 */
export const ZAP_GROUP = 'Qual proxima resneja';

export type ZapFrom = CharacterId | 'sistema';
export type ZapMsg = [ZapFrom, string];

export interface ZapEntry {
  from: ZapFrom;
  text: string;
  /** Minuto do dia em que chegou. */
  at: number;
}

/** Conversas do dia a dia (3 por dia, sem repetir até acabar a lista). */
const DAILY: ZapMsg[][] = [
  [
    ['thiago', 'Mais um dia absurdamente quente'],
    ['babi', 'Tô de cara no ventilador da padaria'],
    ['fulber', 'No açougue tá ótimo, câmara fria é vida'],
    ['anna', 'Fulber não é pra deitar na câmara fria dnv'],
  ],
  [
    ['ana', 'alguém sabe arrumar a impressora de etiqueta'],
    ['ana', 'ela tá imprimindo tudo em chinês'],
    ['keila', 'Não mexe que eu arrumo'],
    ['matheus', 'eu não mexi em nada, só olhei'],
    ['keila', 'Matheus.'],
  ],
  [
    ['luiz', 'As prateleiras tem aura'],
    ['lui', 'a do arroz tá torta, zero aura'],
    ['vivi', 'fui eu ontem, desculpa'],
    ['luiz', 'Aura -1000'],
  ],
  [
    ['bruna', 'gente to fazendo um jogo'],
    ['emi', 'De quê?'],
    ['bruna', 'da firma kkkkkk'],
    ['tito', 'Eu apareço?'],
    ['bruna', 'tu aparece dormindo'],
    ['tito', 'justo'],
  ],
  [
    ['alano', 'Cara eu olhei AGORA a minha fatura'],
    ['alana', 'eu avisei'],
    ['alano', 'Parem de falar comigo por 2 semanas'],
    ['fulber', 'Passou de 300 pila eu entro em modo falido'],
  ],
  [
    ['emi', 'E o que vamos jantar'],
    ['keila', 'Vai ser salchipão'],
    ['ruiva', 'depende do q tiver no açougue'],
    ['emi', 'salchipão é sempre a resposta'],
  ],
  [
    ['matheus', 'bem que falaram que eu ia perder meu emprego pra IA'],
    ['gio', 'Atenção, senhores clientes: o Matheus continua empregado.'],
    ['matheus', 'por enquanto'],
  ],
  [
    ['tito', 'Quem tem sal'],
    ['anna', 'Eu tenho sal rosa'],
    ['tito', 'sal normal Anna'],
    ['lui', 'pega no corredor 4 e paga depois'],
    ['keila', 'NÃO'],
  ],
  [
    ['keila', 'Que tal vcs me chamarem de Keila'],
    ['matheus', 'ok Keilinha'],
    ['keila', '...'],
  ],
  [
    ['evelyn', 'minha palavra mais dita do ano foi N'],
    ['vivi', 'a minha foi KKKKKKKK'],
    ['anna', 'A minha foi Calebe'],
  ],
  [
    ['babi', 'Será q tem caneca do Snoopy na copa'],
    ['vivi', 'tem na prateleira das canecas'],
    ['babi', 'Vou comprar uma dessa'],
    ['alana', 'eu vi primeiro'],
  ],
  [
    ['fulber', 'vamo pra praia'],
    ['ana', 'dai podemos ir de ônibus'],
    ['thiago', 'As praia boa fica a umas 6h de viagem'],
    ['fulber', 'então vamo pro Javas'],
  ],
  [
    ['brayan', 'Vcs realmente usam a academia?'],
    ['fulber', 'vamo na academia dorval'],
    ['dorval', 'Amanhã'],
    ['brayan', 'Ele falou amanhã ontem também kkkkkk'],
  ],
  [
    ['lui', 'teve algum momento q teve louça na copa e ninguém lavou'],
    ['matheus', 'ninguém gosta, a gente lava pq precisa'],
    ['lui', 'então lava'],
    ['sistema', 'Matheus saiu do assunto.'],
  ],
  [
    ['alano', 'Vamos sair todos juntos hoje?'],
    ['alana', 'selecionem seus carros'],
    ['tito', 'Saiam do meu carro'],
    ['brayan', 'Tem espaço no teu carro Dorval? Eu te pago kkkkkk'],
  ],
  [
    ['luiz', 'Vamos fazer um grupo'],
    ['emi', 'A gente tá num grupo'],
    ['luiz', 'Um grupo dentro do grupo'],
    ['tito', 'Cria um grupo dos motoristas...'],
  ],
  [
    ['ruiva', 'como ta o banheiro da loja hj?'],
    ['anna', 'Não pergunta'],
    ['alano', 'Preferia não ter lido'],
  ],
  [
    ['ana', 'eu gosto de fazer vocês passarem vontade'],
    ['ana', '[foto de um pastel]'],
    ['fulber', 'Sabia do pastel'],
    ['vivi', 'ONDE'],
  ],
  [
    ['emi', 'Vou sair do caixa e me enfiar num balde de sorvete'],
    ['keila', 'corredor 9, freezer da direita'],
    ['emi', 'vcs me conhecem tão bem'],
  ],
  [
    ['thiago', 'Oq rolou aqui? 87 mensagens'],
    ['evelyn', 'nada só marquei aleatoriamente'],
    ['thiago', 'Ninguém vai explicar nada'],
  ],
  [
    ['vivi', 'alguém vai conseguir ir no mercado hj??'],
    ['luiz', 'Vivi tu TRABALHA no mercado'],
    ['vivi', 'eu sei mas é diferente'],
  ],
  [
    ['babi', 'Com os barulho q ta dando acho q vai chover'],
    ['babi', 'Queria tomar banho de chuva'],
    ['gio', 'Atenção: o estacionamento é coberto, Babi.'],
  ],
  [
    ['alano', 'Já trago feedback'],
    ['alana', 'do quê?'],
    ['alano', 'De nada, só queria falar isso'],
    ['luiz', 'Bem observado'],
  ],
  [
    ['matheus', 'vamos fazer a noite do powerpoint'],
    ['ana', 'eu to dentro'],
    ['keila', 'Acho uma ideia interessante'],
    ['thiago', 'O meu vai ser sobre o pão de queijo da copa'],
  ],
  [
    ['evelyn', 'vamo pra argentina'],
    ['fulber', 'com que dinheiro'],
    ['evelyn', 'compra o país e recebe umas cenoura de troco'],
  ],
  [
    ['tito', 'estou vivo apesar de td'],
    ['anna', 'Acorda Tito'],
    ['tito', 'eu tava de olho fechado pensando'],
  ],
  [
    ['brayan', 'Recebi um lote novo de amostra'],
    ['fulber', 'de quê'],
    ['brayan', 'Não posso falar. Só sei que é tri'],
    ['thiago', 'Guarda dois copinhos'],
  ],
  [
    ['vivi', 'to com um preguiçao'],
    ['lui', 'recém acordei mano'],
    ['anna', 'São dez da manhã e vocês estão no trabalho'],
  ],
];

/** Primeiro dia: a Vivi entra no grupo. */
const WELCOME: ZapMsg[] = [
  ['sistema', 'Thiago adicionou você'],
  ['tito', 'Qual o propósito desse'],
  ['thiago', 'Grupo pra marcar a próxima resenha'],
  ['anna', 'Bem-vinda, novata. Aqui é só bobagem'],
  ['vivi', 'cheguei'],
];

const PARTY: ZapMsg[] = [
  ['anna', 'HOJE TEM FESTA AQUI EM CASA'],
  ['anna', 'Amigo secreto + Resenha Awards. Depois do expediente!'],
  ['matheus', 'eu apresento. os envelopes já estão lacrados'],
  ['keila', 'Já comprei o presente. Não vou contar pra quem.'],
  ['fulber', 'se for meia de novo eu vou embora'],
];

const FRIDAY: ZapMsg[] = [
  ['keila', 'Hoje tem Javas né'],
  ['fulber', 'quero beber e não quero sair'],
  ['evelyn', 'Karaokê. Sem desculpa.'],
  ['luiz', 'Sobreviva ao Javas'],
  ['brayan', 'Seria tri'],
];

const GRENAL_MORNING: ZapMsg[] = [
  ['luiz', 'HOJE TEM GRE-NAL'],
  ['fulber', 'por todos os anos vão lembrar desse grenal'],
  ['matheus', 'hoje é vermelho'],
  ['babi', 'Não fala assim do Grêmio'],
  ['luiz', 'O GRÊMIO TEM TODOS OS GATINHOS'],
];

function grenalResult(day: number): ZapMsg[] {
  const w = grenalWinner(day);
  const score = scoreLabel(day);
  if (w === 'gremio')
    return [
      ['sistema', `Fim de jogo: ${score}`],
      ['luiz', 'GRÊMIOOOO'],
      ['babi', 'Eu falei'],
      ['matheus', 'não quero falar sobre isso'],
    ];
  if (w === 'inter')
    return [
      ['sistema', `Fim de jogo: ${score}`],
      ['matheus', 'INTEEEER'],
      ['anna', 'Amanhã todo mundo de vermelho'],
      ['fulber', 'Time entrou desligado'],
    ];
  return [
    ['sistema', `Fim de jogo: ${score}`],
    ['thiago', 'Empate é ruim pra todo mundo'],
    ['keila', 'Pelo menos ninguém vai incomodar amanhã'],
  ];
}

function fightTalk(day: number): ZapMsg[] | null {
  const f = fightForDay(day);
  if (!f) return null;
  const a = CHARACTERS[f.a].name;
  const b = CHARACTERS[f.b].name;
  return [
    ['ruiva', `oq aconteceu com ${a} e ${b}?`],
    ['lui', `brigaram por causa ${f.topic}`],
    ['evelyn', 'inimigos do fim'],
    ['ruiva', 'alguém resolve isso'],
  ];
}

/** Conversas que só aparecem quando algo acontece no jogo. */
export const ZAP_EVENTS = {
  calebe_fugiu: [
    ['lui', 'CALEBE SOLTO NA LOJA'],
    ['fulber', 'Passou pelo açougue a 60 por hora'],
    ['gio', 'Atenção, senhores clientes: cachorro em fuga no corredor.'],
  ],
  calebe_pego: [
    ['vivi', 'peguei ele'],
    ['thiago', 'Heroína'],
    ['calebe', 'au'],
  ],
  calebe_perdido: [
    ['anna', 'Quem deixou o Calebe solto'],
    ['keila', 'Ninguém viu nada'],
    ['lui', 'ninguém'],
  ],
  torneio_campea: [
    ['luiz', 'Temos uma campeã de sinuca no grupo'],
    ['keila', 'Foi sorte'],
    ['brayan', 'Damn...'],
  ],
  karaoke_estrela: [
    ['evelyn', 'A dupla do ano'],
    ['vivi', 'próxima sexta tem bis'],
    ['ruiva', 'alguém gravou??'],
  ],
  bolao_ganhou: [
    ['gio', 'Atenção: pagamento do bolão feito.'],
    ['fulber', 'Esse bolão tá armado'],
  ],
  festa_anna: [
    ['sistema', 'Anna enviou uma foto: "Resenha Awards 2026"'],
    ['anna', 'Melhor festa do ano!! Obrigada por virem'],
    ['fulber', 'Eu ainda vou recorrer do meu troféu'],
    ['matheus', 'o júri não aceita recurso'],
    ['lui', 'a foto ficou linda gente'],
  ],
  missao_feita: [
    ['vivi', 'mais um favor feito'],
    ['emi', 'A Vivi resolve tudo'],
  ],
} satisfies Record<string, ZapMsg[]>;

export type ZapEvent = keyof typeof ZAP_EVENTS;

/** Embaralhamento fixo das conversas do dia a dia. */
const ORDER = (() => {
  const idx = DAILY.map((_, i) => i);
  let s = 7;
  for (let i = idx.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const j = s % (i + 1);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
})();

/** Onde cada conversa começa (minuto do dia), com um "jitter" fixo por dia. */
const SLOTS = [8 * 60 + 40, 12 * 60 + 15, 14 * 60 + 40];

function jitter(day: number, k: number): number {
  const x = Math.sin(day * 12.9898 + k * 78.233) * 43758.5453;
  return Math.floor((x - Math.floor(x)) * 90);
}

function spread(msgs: ZapMsg[], start: number, out: ZapEntry[]): void {
  let t = start;
  for (const [from, text] of msgs) {
    out.push({ from, text, at: t });
    t += 1 + (text.length > 30 ? 2 : 1);
  }
}

/** Tudo o que o grupo manda num dia (com horário). Eventos entram à parte. */
export function zapSchedule(day: number): ZapEntry[] {
  const out: ZapEntry[] = [];
  if (day === 1) spread(WELCOME, 8 * 60 + 10, out);
  else {
    for (let k = 0; k < SLOTS.length; k++) {
      const thread = DAILY[ORDER[((day - 2) * SLOTS.length + k) % DAILY.length]];
      spread(thread, SLOTS[k] + jitter(day, k), out);
    }
  }
  const fight = fightTalk(day);
  if (fight) spread(fight, 9 * 60 + 5, out);
  if (isGrenalDay(day)) {
    spread(GRENAL_MORNING, 8 * 60 + 20, out);
    spread(grenalResult(day), 17 * 60 + 1, out);
  }
  if (isFriday(day)) spread(FRIDAY, 15 * 60 + 30, out);
  if (isPartyDay(day)) spread(PARTY, 8 * 60 + 25, out);
  return out.sort((a, b) => a.at - b.at);
}

type Flags = Record<string, number | boolean>;

/** Guarda que um evento aconteceu hoje (o grupo comenta na hora). */
export function postZapEvent(flags: Flags, key: ZapEvent, day: number, minute: number): void {
  const k = `zapEv_${key}`;
  const prev = Number(flags[k] ?? 0);
  if (Math.floor(prev / 2000) === day) return; // uma vez por dia
  flags[k] = day * 2000 + minute;
}

/** Mensagens que já chegaram hoje até agora, em ordem. */
export function zapLog(flags: Flags, day: number, minutes: number): ZapEntry[] {
  const out = zapSchedule(day).filter((m) => m.at <= minutes);
  for (const key of Object.keys(ZAP_EVENTS) as ZapEvent[]) {
    const v = Number(flags[`zapEv_${key}`] ?? 0);
    if (Math.floor(v / 2000) !== day) continue;
    const start = v % 2000;
    const tmp: ZapEntry[] = [];
    spread(ZAP_EVENTS[key] as ZapMsg[], start, tmp);
    // evento acabou de acontecer: chega tudo de uma vez, uma atrás da outra
    tmp.forEach((m, i) => (m.at = start + i * 0.01));
    out.push(...tmp);
  }
  return out.sort((a, b) => a.at - b.at);
}

/** Quantas mensagens a Vivi já leu hoje. */
export function zapRead(flags: Flags, day: number): number {
  return Number(flags.zapLidasDia ?? 0) === day ? Number(flags.zapLidas ?? 0) : 0;
}
