import { fightForDay } from './briga';
import { grenalWinner, isGrenalDay, scoreLabel } from './grenal';
import type { GameContext } from '../GameContext';

/**
 * Mural de fofocas do estoque. Todo dia mostra 4 bilhetes: primeiro os que
 * dependem do que aconteceu no jogo (namoro, flagra, palhaço depois das 17h...),
 * depois os do dia a dia, sorteados pelo número do dia.
 */
export interface Gossip {
  text: string;
  /** Quem assinou o bilhete. */
  by: string;
}

type Flags = Record<string, unknown>;

interface Conditional extends Gossip {
  when: (f: Flags, day: number) => boolean;
}

/** Bilhetes que só aparecem depois de certas coisas acontecerem. */
const CONDITIONAL: Conditional[] = [
  {
    when: (f) => Number(f.titoStep ?? 0) >= 2 && !f.titoDating && !f.brunaDating,
    text: 'Alguém mais reparou que o Tito acorda RAPIDINHO quando a Vivi passa pelo estoque?',
    by: 'Fofoca anônima',
  },
  {
    when: (f) => !!f.titoDating,
    text: 'CONFIRMADO: Tito e Vivi! Ele jura que tá "conferindo caixa" perto dela. Sei.',
    by: 'Matheus',
  },
  {
    when: (_f, day) => !!fightForDay(day),
    text: 'BRIGA NA FIRMA! Fontes dizem que é por causa ASSUNTO. Escolham um lado (ou não).',
    by: 'Fofoca anônima',
  },
  {
    when: (_f, day) => isGrenalDay(day),
    text: 'HOJE TEM GRE-NAL. Apostas no caixa 1 (não oficial). Quem perder paga o café da copa.',
    by: 'Gio',
  },
  {
    when: (_f, day) => isGrenalDay(day - 1) && grenalWinner(day - 1) !== 'empate',
    text: 'Resultado de ontem: PLACAR. Os perdedores pedem respeito. Os vencedores não vão dar.',
    by: 'Fofoca anônima',
  },
  {
    when: (_f, day) => isGrenalDay(day - 1) && grenalWinner(day - 1) === 'empate',
    text: 'Gre-Nal de ontem: PLACAR. Empate. Ninguém pode provocar ninguém. Que tristeza.',
    by: 'Gio',
  },
  {
    when: (f) => !!f.coupleSceneSeen,
    text: 'Alguém viu o Dorval e a Bruna no estoque? "Conferindo a validade da Cláudia". Sei.',
    by: 'Fofoca anônima',
  },
  {
    when: (f) => !!f.dorvalBrunaCouple && !f.coupleSceneSeen,
    text: 'CONFIRMADO: Dorval e Bruna estão namorando. A placa de OFERTA sabia desde o começo.',
    by: 'Fofoca anônima',
  },
  {
    when: (f) => Number(f.romanceStep ?? 0) >= 2 && !f.dorvalBrunaCouple && !f.brunaDating,
    text: 'O Dorval já tomou 3 cafés da degustação hoje. Ele ODEIA café fraco. Façam as contas.',
    by: 'Anônimo',
  },
  {
    when: (f) => !!f.brunaDating,
    text: 'Viram o buquê no balcão da degustação? A Bruna disse que "não é nada". É alguma coisa.',
    by: 'Fofoca anônima',
  },
  {
    when: (f) => !!f.fantasiasMet,
    text: 'Alguém viu um sujeito fantasiado na loja depois das 17h? A gerência diz que "não sabe de nada".',
    by: 'Assustado',
  },
  {
    when: (f, day) => Number(f.smokedDay ?? -9) >= day - 1,
    text: 'Quem sentiu um cheiro estranho atrás da prateleira? A Vivi jura que foi o queijo.',
    by: 'Anônimo',
  },
  {
    when: (f, day) => Number(f.guitarGiftDay ?? -9) >= day - 3,
    text: 'A guitarra do expositor sumiu. A Ana está tocando no caixa 1. Coincidência? Acho que não.',
    by: 'Gio',
  },
  {
    when: (f, day) => Number(f.frogGiftDay ?? -9) >= day - 2,
    text: 'Tem um sapo de pelúcia sentado do lado da placa de OFERTA. Ele não está à venda. Perguntem pra Bruna.',
    by: 'Ruiva',
  },
  {
    when: (f) => !!f.checkoutPerfect,
    text: 'Caixa 2 fechou o pico sem nenhum erro de troco. Alguém chama a imprensa.',
    by: 'Evelyn (fiscal)',
  },
];

/** Bilhetes do dia a dia (sorteados por dia). */
const EVERYDAY: Gossip[] = [
  { text: 'Alano e Alana dividiram a marmita de novo. A comida é dela, a fome é dele.', by: 'Fofoca anônima' },
  { text: 'O Civic da Ana: atualizações. Ela já escolheu a cor. A Keila já escolheu não pagar.', by: 'Fofoca anônima' },
  { text: 'Quem deixou um carrinho com UM miojo dentro no corredor 2: a gente sabe quem você é.', by: 'Alano' },
  { text: 'Achados e perdidos: 1 guarda-chuva, 3 crachás e 1 dignidade. Procurar o Tito.', by: 'Tito' },
  { text: 'Proibido esconder o último pacote de café no estoque.', by: 'Gerência' },
  { text: 'Quem pegou meu iogurte da geladeira: eu sei quem você é. Eu sou da prevenção de perdas.', by: 'Matheus' },
  { text: 'Promoção de hoje: nenhuma. Mas eu vou anunciar mesmo assim.', by: 'Gio' },
  { text: 'A etiqueta do corredor 3 estava 2 mm torta. Já resolvi. Não precisa agradecer.', by: 'Keila' },
  { text: 'O Calebe comeu uma etiqueta de preço. Estamos monitorando a situação.', by: 'Prevenção de perdas' },
  { text: 'Já ofereceu o cartão da loja hoje? Eu já. 47 vezes. Pra mesma pessoa.', by: 'Alana' },
  { text: 'Sapateado no corredor 3 depois das 17h NÃO é permitido. PS: quem é?', by: 'Gerência' },
  { text: 'Quem escreveu "Leve 3, pague 3" na placa: precisamos conversar.', by: 'Ruiva' },
  { text: 'O pão de queijo acabou às 9h de novo. Eu faço 300. Vocês comem 300.', by: 'Thiago' },
  { text: 'O carrinho 7 continua puxando pra esquerda. Ele não vai mudar. Aceitem.', by: 'Alano' },
  { text: 'O Tito some todo dia das 12h às 13h. Ele chama de "conferência térmica".', by: 'Fofoca anônima' },
  { text: 'Moedinhas de 10 centavos NÃO são forma de pagamento rápida. Repito: NÃO.', by: 'Babi' },
  { text: 'Fila do açougue: pegue a senha. A senha. Não o rolo inteiro.', by: 'Fulber' },
  { text: 'A paleteira não tem freio de mão. Quer dizer, tem. Mas não confiem.', by: 'Luiz' },
  { text: 'Quem trocou a música do alto-falante por pagode às 7h: obrigado.', by: 'Emi' },
  { text: 'A banca de frutas não é lugar de testar se o kiwi tá maduro apertando TODOS.', by: 'Lui' },
];

/** Bilhetes do mural para hoje (até 4). */
export function gossipFor(ctx: GameContext): Gossip[] {
  const f = ctx.world.flags as Flags;
  const day = ctx.time.day;
  const special = CONDITIONAL.filter((g) => g.when(f, day)).slice(0, 2);
  const out: Gossip[] = special.map(({ text, by }) => ({ text: text.replace('PLACAR', scoreLabel(day - 1)).replace('ASSUNTO', fightForDay(day)?.topic ?? ''), by }));
  // sorteio fixo por dia: sempre os mesmos bilhetes no mesmo dia
  let seed = Math.imul(day + 7, 0x9e3779b1);
  const rnd = () => {
    seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d);
    seed ^= seed >>> 12;
    return ((seed >>> 0) % 10000) / 10000;
  };
  const pool = [...EVERYDAY];
  while (out.length < 4 && pool.length) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  return out;
}
