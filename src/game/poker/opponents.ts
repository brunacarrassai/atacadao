import type { CharacterId } from '../data/characters';
import { equity } from './cards';
import type { ActionKind, PokerGame } from './PokerGame';

/**
 * Colegas que jogam pôquer na copa: jeito de jogar (personalidade) e
 * frases curtas que aparecem em balões durante a partida.
 */

export interface Personality {
  /** 0..1: quanto mais alto, mais desiste de mão fraca. */
  tight: number;
  /** 0..1: vontade de apostar/aumentar com mão boa. */
  aggro: number;
  /** 0..1: chance de blefe. */
  bluff: number;
}

export interface PokerFriend {
  id: CharacterId;
  style: Personality;
  lines: Partial<Record<'raise' | 'call' | 'fold' | 'check' | 'win' | 'lose' | 'bust', string[]>>;
}

const GENERIC: PokerFriend['lines'] = {
  raise: ['Aumento.', 'Vamos deixar isso interessante.', 'Sobe!'],
  call: ['Pago.', 'Tô dentro.', 'Vou ver.'],
  fold: ['Tô fora.', 'Essa não é minha.', 'Passo a vez... e as cartas.'],
  check: ['Mesa.', 'Passo.'],
  win: ['Hoje o intervalo é meu!', 'Obrigada, obrigado, aceito fichas.'],
  lose: ['Na próxima eu pego.', 'Tava blefando... de verdade.'],
  bust: ['Acabaram minhas fichas. Volto pro trabalho.'],
};

export const POKER_FRIENDS: PokerFriend[] = [
  {
    id: 'dorval',
    style: { tight: 0.3, aggro: 0.7, bluff: 0.35 },
    lines: {
      raise: ['Aumento. A Cláudia tá do meu lado.', 'Sobe! Que aura da porra.'],
      call: ['Pago. Mas só porque a Bruna tá olhando.', 'Vou ver isso aí.'],
      fold: ['Tô fora. A Cláudia não aprovou.'],
      win: ['Que aura da porra!', 'Vou comprar um café fraco pra Bruna com isso.'],
      lose: ['A Cláudia me enganou.'],
      bust: ['Fichas acabaram. Vou conversar com as caixas do estoque.'],
    },
  },
  {
    id: 'bruna',
    style: { tight: 0.6, aggro: 0.4, bluff: 0.25 },
    lines: {
      raise: ['Aumento. Oferta por tempo limitado.', 'Sobe. A placa confia em mim.'],
      call: ['Pago. Um copinho por vez.'],
      fold: ['Desisto. Estratégia de marketing.'],
      check: ['Mesa. Misteriosa.'],
      win: ['Isso foi degustação. Grátis porque é pequeno.', 'A placa vai ficar orgulhosa.'],
      lose: ['Ninguém viu isso. Nem a placa.'],
      bust: ['Acabaram minhas fichas. Vou voltar pra degustação.'],
    },
  },
  {
    id: 'tito',
    style: { tight: 0.75, aggro: 0.3, bluff: 0.05 },
    lines: {
      raise: ['Conferi as cartas três vezes. Aumento.'],
      call: ['Pago. Valor conferido.'],
      fold: ['Não bate com a nota. Desisto.'],
      win: ['Conferido e aprovado.'],
      lose: ['Vou recontar essas fichas.'],
      bust: ['Estoque de fichas: zerado. Vou dar baixa.'],
    },
  },
  {
    id: 'matheus',
    style: { tight: 0.55, aggro: 0.5, bluff: 0.15 },
    lines: {
      raise: ['Aumento. E tô de olho em todo mundo.'],
      call: ['Pago. Mas vou revisar as câmeras depois.'],
      fold: ['Desisto. Isso foi suspeito.'],
      win: ['Prevenção de perdas: as minhas, no caso.'],
      lose: ['Vou abrir uma investigação interna.'],
      bust: ['Perdi tudo. Isso vai pro relatório.'],
    },
  },
  {
    id: 'gio',
    style: { tight: 0.35, aggro: 0.65, bluff: 0.3 },
    lines: {
      raise: ['ATENÇÃO, SENHORES JOGADORES: AUMENTOOOU!', 'Promoção relâmpago na mesa: aumento!'],
      call: ['Gio paga e segue no ar!'],
      fold: ['O locutor sai da mão... mas não do microfone.'],
      win: ['E O POTE VAI PARAAA... MIM!'],
      lose: ['Encerramos a transmissão por hoje.'],
      bust: ['Fim do programa. Obrigado, ouvintes.'],
    },
  },
  {
    id: 'keila',
    style: { tight: 0.45, aggro: 0.55, bluff: 0.2 },
    lines: {
      raise: ['Etiquetei: aumento.', 'Sobe. Preço novo na etiqueta.'],
      call: ['Pago. A Ana disse que eu ia pagar.'],
      fold: ['Desisto. Vou comer um kiwi.'],
      win: ['Vou dividir com a Ana. Talvez.'],
      lose: ['Essa etiqueta tava errada.'],
      bust: ['Sem fichas. Vou etiquetar alguma coisa.'],
    },
  },
  {
    id: 'fulber',
    style: { tight: 0.6, aggro: 0.6, bluff: 0.1 },
    lines: {
      raise: ['Aumento. Isso não é negociável.'],
      call: ['Pago.'],
      fold: ['Corta. Tô fora.'],
      win: ['Picanha garantida no sábado.'],
      lose: ['...'],
      bust: ['Acabou. Vou afiar a faca. Pra carne.'],
    },
  },
  {
    id: 'babi',
    style: { tight: 0.5, aggro: 0.45, bluff: 0.2 },
    lines: {
      raise: ['Aumento mais rápido que passo compra.'],
      call: ['Pago. Débito ou crédito?'],
      fold: ['Desisto. Próximo da fila!'],
      win: ['Vou comprar uma caneca nova.'],
      lose: ['O Snoopy nunca perderia assim.'],
      bust: ['Fichas zeradas. Caixa fechado.'],
    },
  },
  {
    id: 'thiago',
    style: { tight: 0.5, aggro: 0.4, bluff: 0.2 },
    lines: {
      raise: ['Aumento. Fornada nova.'],
      call: ['Pago. Tá quentinho.'],
      win: ['Pão de alho pra todo mundo. Menos pro Fulber.'],
      bust: ['Acabou. O forno me chama.'],
    },
  },
  {
    id: 'vivi',
    style: { tight: 0.55, aggro: 0.45, bluff: 0.2 },
    lines: {
      raise: ['Aumento. Com o rótulo pra frente.'],
      call: ['Pago. Organizadinho.'],
      fold: ['Desisto. Essa mão tá fora da ordem.'],
      win: ['Primeiro pote da novata!'],
      lose: ['Tudo bem, eu repunho.'],
      bust: ['Acabaram as fichas. Volto pros corredores.'],
    },
  },
  {
    id: 'evelyn',
    style: { tight: 0.6, aggro: 0.45, bluff: 0.15 },
    lines: {
      raise: ['Aumento. Conferido.'],
      call: ['Pago. Troco certinho.'],
      fold: ['Desisto. Essa mão deu diferença.'],
      win: ['Caixa fechado sem diferença!'],
      lose: ['Chama a fiscal... ah, sou eu.'],
      bust: ['Sem fichas. Vou contar gaveta.'],
    },
  },
  {
    id: 'brayan',
    style: { tight: 0.5, aggro: 0.45, bluff: 0.3 },
    lines: {
      raise: ['Aumento. Patrocínio Nestlé.'],
      call: ['Pago. Tá na promoção.'],
      fold: ['Desisto. Essa mão não tá alinhada.'],
      win: ['Pote alinhado na gôndola!'],
      lose: ['Vocês são péssimos.'],
      bust: ['Sem fichas. Volto pra degustação.'],
    },
  },
  {
    id: 'luiz',
    style: { tight: 0.5, aggro: 0.55, bluff: 0.4 },
    lines: {
      raise: ['Aumento. Cara séria.'],
      call: ['Pago.'],
      fold: ['Desisto. Dando ré.'],
      win: ['Essa é minha cara de feliz.'],
      lose: ['Bip bip bip.'],
      bust: ['Acabou. Volto pra paleteira.'],
    },
  },
  {
    id: 'alano',
    style: { tight: 0.45, aggro: 0.35, bluff: 0.3 },
    lines: {
      raise: ['Aumento. Na calma.'],
      call: ['Pago. Tranquilo.'],
      fold: ['Desisto. Essa puxa pra esquerda.'],
      win: ['Esse pote vai pro conserto do carrinho 7.'],
      lose: ['Faz parte.'],
      bust: ['Sem fichas. Vou alinhar os carrinhos.'],
    },
  },
  {
    id: 'emi',
    style: { tight: 0.65, aggro: 0.35, bluff: 0.1 },
    lines: {
      raise: ['Aumento. Já anotei no caderninho.'],
      call: ['Pago. Com organização.'],
      fold: ['Desisto. Essa mão tá fora da ordem.'],
      win: ['Isso vai pro caderninho dos dias bons.'],
      lose: ['Tudo bem. Anoto e passa.'],
      bust: ['Acabaram as fichas. Vou organizar as bandejas.'],
    },
  },
  {
    id: 'ruiva',
    style: { tight: 0.4, aggro: 0.5, bluff: 0.35 },
    lines: {
      raise: ['Aumento. Já fiz a placa da minha vitória.'],
      fold: ['Desisto. Essa mão não tem design.'],
      win: ['Vou desenhar esse pote no sketchbook.'],
      bust: ['Sem fichas. Vou fazer cartaz.'],
    },
  },
];

export function friendLine(f: PokerFriend, kind: keyof PokerFriend['lines']): string | null {
  const pool = f.lines[kind] ?? GENERIC[kind];
  if (!pool?.length) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

/** Decide a jogada de um colega. */
export function decide(game: PokerGame, seat: number, f: PokerFriend): ActionKind {
  const s = game.seats[seat];
  const l = game.legal(seat);
  const opponents = game.live().length - 1;
  const eq = equity(s.hole, game.board, opponents, game.board.length ? 200 : 160);
  const pot = game.pot;
  const potOdds = l.toCall > 0 ? l.toCall / (pot + l.toCall) : 0;
  const { tight, aggro, bluff } = f.style;
  // com mais gente na mão, a mesma chance vale mais
  const fair = 1 / (opponents + 1);
  const strength = eq / fair; // 1 = média da mesa
  const r = Math.random();

  if (l.canCheck) {
    if (l.canBet && (strength > 1.55 - aggro * 0.45 || r < bluff * 0.25)) return 'bet';
    return 'check';
  }
  if (l.canBet && strength > 1.8 - aggro * 0.5 && r < 0.4 + aggro * 0.5) return 'raise';
  if (eq >= potOdds * (0.8 + tight * 0.6) || strength > 0.95 + tight * 0.25) return 'call';
  if (r < bluff * 0.15) return l.canBet ? 'raise' : 'call';
  return 'fold';
}
