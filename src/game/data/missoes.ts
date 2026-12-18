import type { CharacterId, Expression } from './characters';
import type { DialogueLine } from './dialogues';
import type { ItemId } from './items';

/**
 * Missões dos colegas: favores que cada um pede. Uma missão por vez.
 * Quem tem missão pra oferecer ganha um "!" amarelo na cabeça; quando a
 * missão está ativa, quem precisa receber a Vivi ganha um "?".
 */
export type Objective =
  /** Conversar com alguém e voltar. */
  | { kind: 'talk'; target: CharacterId; reply: DialogueLine[] }
  /** Levar um item pra quem pediu. */
  | { kind: 'bring'; item: ItemId }
  /** Entregar um item pra outra pessoa e voltar. */
  | { kind: 'deliver'; item: ItemId; target: CharacterId; reply: DialogueLine[] }
  /** Ganhar uma partida de sinuca no Javas. */
  | { kind: 'sinuca' }
  /** Cantar bem no karaokê do Javas. */
  | { kind: 'karaoke' }
  /** Ganhar um bolão. */
  | { kind: 'bolao' };

export interface Mission {
  id: string;
  giver: CharacterId;
  title: string;
  /** Resumo curto (aviso e lista). */
  goal: string;
  minDay: number;
  offer: DialogueLine[];
  objective: Objective;
  /** Fala quando a Vivi volta sem ter feito. */
  waiting: DialogueLine[];
  done: DialogueLine[];
  money: number;
  points: number;
}

const L = (speaker: CharacterId, text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker, text, expression });

export const MISSIONS: Mission[] = [
  {
    id: 'keila_planilha',
    giver: 'keila',
    title: 'Investigação da planilha',
    goal: 'Perguntar pro Matheus se ele mexeu na planilha da Keila',
    minDay: 2,
    offer: [L('keila', 'Vivi, missão secreta: pergunta pro Matheus se ele mexeu na minha planilha de novo. Discretamente.', 'neutral')],
    objective: {
      kind: 'talk',
      target: 'matheus',
      reply: [L('matheus', 'Mexi não. Só olhei. Com carinho.', 'happy'), L('matheus', 'Fala pra ela que a aba 7 tá linda.', 'love')],
    },
    waiting: [L('keila', 'E aí? O Matheus confessou?', 'surprised')],
    done: [L('keila', 'Olhou COM CARINHO? ...Tá. Aceito. A aba 7 é linda mesmo.', 'happy')],
    money: 1000,
    points: 12,
  },
  {
    id: 'fulber_cafe',
    giver: 'fulber',
    title: 'Café pro açougue',
    goal: 'Levar um café da copa pro Fulber',
    minDay: 2,
    offer: [L('fulber', 'Vivi, me salva? Não posso largar o açougue e tô morrendo de sono. Me traz um café da copa?', 'surprised')],
    objective: { kind: 'bring', item: 'cafe_viagem' },
    waiting: [L('fulber', 'O café... ainda tá vindo? Tô cortando carne de olho fechado.', 'surprised')],
    done: [L('fulber', 'Salvou minha vida. Te devo uma. Um espeto, talvez.', 'love')],
    money: 500,
    points: 10,
  },
  {
    id: 'brayan_degustacao',
    giver: 'brayan',
    title: 'Recado da degustação',
    goal: 'Avisar o Thiago da degustação das três',
    minDay: 2,
    offer: [L('brayan', 'Avisa o Thiago que hoje tem degustação às três? Ele fica chateado se não chamar.', 'happy')],
    objective: {
      kind: 'talk',
      target: 'thiago',
      reply: [L('thiago', 'Degustação? Já tô sabendo desde ontem. Mas obrigado pelo carinho.', 'happy'), L('thiago', 'Fala pro Brayan guardar dois copinhos.', 'happy')],
    },
    waiting: [L('brayan', 'Avisou o Thiago? Se ele não vier, sobra pra mim. Não que eu reclame.', 'neutral')],
    done: [L('brayan', 'Dois copinhos? Clássico. Valeu, Vivi. Toma uma amostra grátis.', 'happy')],
    money: 500,
    points: 10,
  },
  {
    id: 'lui_conchas',
    giver: 'lui',
    title: 'As conchas',
    goal: 'Perguntar pra Emi se ela ainda tem as conchas da Lui',
    minDay: 3,
    offer: [L('lui', 'Vivi, pergunta pra Emi se ela ainda tem as conchas que eu dei? Fiquei com vergonha de perguntar.', 'surprised')],
    objective: {
      kind: 'talk',
      target: 'emi',
      reply: [L('emi', 'Tenho! Tão na minha gaveta, do lado do crachá.', 'love'), L('emi', 'Fala pra Lui que eu cuido bem delas.', 'happy')],
    },
    waiting: [L('lui', 'Já falou com a Emi? Ai, que vergonha.', 'surprised')],
    done: [L('lui', 'Do lado do crachá?! Ai, Vivi. Meu dia ficou lindo.', 'love')],
    money: 0,
    points: 15,
  },
  {
    id: 'alana_caneca',
    giver: 'alana',
    title: 'Surpresa pro Alano',
    goal: 'Comprar uma caneca do Snoopy e entregar pro Alano',
    minDay: 3,
    offer: [
      L('alana', 'Vivi, me ajuda numa surpresa? Compra uma caneca do Snoopy na copa e entrega pro Alano. Diz que é de uma admiradora.', 'love'),
      L('alana', 'Eu te devolvo o dinheiro, claro. Com juros de amizade.', 'happy'),
    ],
    objective: {
      kind: 'deliver',
      item: 'caneca_snoopy',
      target: 'alano',
      reply: [L('alano', 'De uma admiradora? ...A Alana desenhou um coração no fundo. Eu sei que foi ela.', 'love')],
    },
    waiting: [L('alana', 'Entregou? Ele gostou? Fala baixo, ele tá ali.', 'surprised')],
    done: [L('alana', 'Ele descobriu pelo coração? Eu sabia que não devia ter desenhado. Mas valeu!', 'love')],
    money: 2500,
    points: 12,
  },
  {
    id: 'calebe_ossinho',
    giver: 'thiago',
    title: 'Lanche do Calebe',
    goal: 'Levar um ossinho do açougue pro Calebe',
    minDay: 3,
    offer: [L('thiago', 'O Calebe tá me olhando com cara de fome faz uma hora. Leva um ossinho do açougue pra ele?', 'neutral')],
    objective: { kind: 'deliver', item: 'ossinho', target: 'calebe', reply: [{ speaker: 'calebe', text: 'Au! Au!', expression: 'happy' }] },
    waiting: [L('thiago', 'O Calebe continua me olhando. Eu não aguento esse olhar.', 'surprised')],
    done: [L('thiago', 'Agora ele tá roendo feliz. Paz restaurada.', 'happy')],
    money: 500,
    points: 10,
  },
  {
    id: 'luiz_sinuca',
    giver: 'luiz',
    title: 'Aluna do Luiz',
    goal: 'Ganhar uma partida de sinuca no Javas (sexta)',
    minDay: 2,
    offer: [L('luiz', 'Vivi, minhas aulas de sinuca funcionam? Prova: ganha uma partida no Javas na sexta. Pode ser de mim.', 'happy')],
    objective: { kind: 'sinuca' },
    waiting: [L('luiz', 'E a vitória na sinuca? Sexta tem Javas, hein.', 'neutral')],
    done: [L('luiz', 'Eu sabia! Minha melhor aluna. Vou cobrar mais caro dos outros agora.', 'happy')],
    money: 1500,
    points: 15,
  },
  {
    id: 'evelyn_karaoke',
    giver: 'evelyn',
    title: 'Dupla do karaokê',
    goal: 'Mandar bem no karaokê do Javas com a Evelyn (sexta)',
    minDay: 2,
    offer: [L('evelyn', 'Sexta no Javas a gente canta junto. Mas tem que mandar bem, hein? Quero aplauso.', 'happy')],
    objective: { kind: 'karaoke' },
    waiting: [L('evelyn', 'Tô ensaiando no caixa. Sexta é nosso show!', 'happy')],
    done: [L('evelyn', 'Que dupla! A gente devia fazer turnê. Pelo menos até o Javas da esquina.', 'love')],
    money: 0,
    points: 18,
  },
  {
    id: 'gio_bolao',
    giver: 'gio',
    title: 'Pé-quente',
    goal: 'Ganhar um bolão da firma',
    minDay: 2,
    offer: [L('gio', 'Vivi, eu organizo o bolão mas nunca ganho. Ganha um pra mim ver como é?', 'surprised')],
    objective: { kind: 'bolao' },
    waiting: [L('gio', 'E o bolão? Atenção, senhores clientes: a Vivi ainda não ganhou nada.', 'happy')],
    done: [L('gio', 'Pé-quente confirmado! Atenção, senhores clientes: temos uma vencedora.', 'happy')],
    money: 1000,
    points: 12,
  },
];

export const MISSION_UI = {
  accept: ['Aceitar', 'Agora não'],
  giveUp: ['Continuar a missão', 'Desistir da missão'],
};
