import type { DialogueLine } from './dialogues';

/** Tarefas que podem ser sorteadas a partir do dia 2. */
export type DailyTaskId =
  | 'chao_molhado'
  | 'validade'
  | 'padaria'
  | 'carrinhos'
  | 'caixa_pico'
  | 'senhas_acougue'
  | 'etiquetas'
  | 'hortifruti'
  | 'caixas_vazias';

/**
 * Turnos do expediente. Cada tarefa pertence a um turno e só pode ser feita
 * nele; quando o turno acaba, o que ficou para trás é "perdida".
 */
export type ShiftId = 'manha' | 'almoco' | 'tarde';

export interface ShiftDef {
  id: ShiftId;
  label: string;
  from: number;
  to: number;
  /** Quantas tarefas desse turno são sorteadas por dia. */
  count: number;
}

export const SHIFTS: ShiftDef[] = [
  { id: 'manha', label: 'Manhã', from: 8 * 60, to: 12 * 60, count: 2 },
  { id: 'almoco', label: 'Almoço', from: 12 * 60, to: 14 * 60, count: 2 },
  { id: 'tarde', label: 'Tarde', from: 14 * 60, to: 17 * 60, count: 2 },
];

export interface DailyTaskDef {
  id: DailyTaskId;
  /** Texto curto no painel de tarefas. */
  text: string;
  required: number;
  /** Recompensa em centavos ao concluir. */
  reward: number;
  /** Minutos do relógio gastos em cada ação. */
  minutes: number;
  shift: ShiftId;
  /** Janela de horário (minutos do dia), igual à do turno. */
  window: { from: number; to: number };
}

const shiftWindow = (id: ShiftId) => {
  const s = SHIFTS.find((x) => x.id === id)!;
  return { from: s.from, to: s.to };
};

const task = (d: Omit<DailyTaskDef, 'window'>): DailyTaskDef => ({ ...d, window: shiftWindow(d.shift) });

export const DAILY_TASKS: Record<DailyTaskId, DailyTaskDef> = {
  // manhã (08:00-12:00): sorteia 2
  chao_molhado: task({ id: 'chao_molhado', text: 'Secar as poças nos corredores', required: 3, reward: 500, minutes: 5, shift: 'manha' }),
  validade: task({ id: 'validade', text: 'Conferir validade nas prateleiras marcadas', required: 4, reward: 500, minutes: 4, shift: 'manha' }),
  padaria: task({ id: 'padaria', text: 'Repor pão nas estantes da padaria', required: 3, reward: 500, minutes: 4, shift: 'manha' }),
  carrinhos: task({ id: 'carrinhos', text: 'Recolher carrinhos largados nos corredores', required: 4, reward: 500, minutes: 3, shift: 'manha' }),
  // almoço (12:00-14:00): as duas, todo dia
  caixa_pico: task({ id: 'caixa_pico', text: 'Ajudar no caixa 2 na hora do pico', required: 3, reward: 700, minutes: 8, shift: 'almoco' }),
  senhas_acougue: task({ id: 'senhas_acougue', text: 'Chamar senhas no açougue', required: 5, reward: 500, minutes: 3, shift: 'almoco' }),
  // tarde (14:00-17:00): sorteia 2
  etiquetas: task({ id: 'etiquetas', text: 'Trocar etiquetas das ofertas da tarde', required: 4, reward: 500, minutes: 4, shift: 'tarde' }),
  hortifruti: task({ id: 'hortifruti', text: 'Separar frutas machucadas na banca da Lui', required: 3, reward: 500, minutes: 5, shift: 'tarde' }),
  caixas_vazias: task({ id: 'caixas_vazias', text: 'Desmontar caixas vazias no estoque', required: 3, reward: 500, minutes: 4, shift: 'tarde' }),
};

export const DAILY_TASK_COUNT = SHIFTS.reduce((n, s) => n + s.count, 0);
/** Bônus por concluir todas as tarefas do dia. */
export const DAILY_ALL_BONUS = 1500;

/** "da manhã", "do almoço", "da tarde". */
export const SHIFT_OF: Record<ShiftId, string> = { manha: 'da manhã', almoco: 'do almoço', tarde: 'da tarde' };

export function shiftAt(minutes: number): ShiftDef | undefined {
  return SHIFTS.find((s) => minutes >= s.from && minutes < s.to);
}

export function shiftDef(id: ShiftId): ShiftDef {
  return SHIFTS.find((s) => s.id === id)!;
}

export const clockLabel = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

const vivi = (text: string, expression: DialogueLine['expression'] = 'neutral'): DialogueLine => ({ speaker: 'vivi', text, expression });
const narr = (text: string): DialogueLine => ({ speaker: 'narrador', text });

export const DAILY_LINES = {
  intro: (morning: string[], total: number): DialogueLine[] => [
    narr(`Quadro de tarefas: ${total} tarefas hoje, divididas em manhã, almoço e tarde. Pra agora: ${morning.join(' e ')}.`),
    vivi('Bora. [Tab] mostra a lista.', 'happy'),
  ],
  puddle: [
    [narr('Vivi passa o rodo. A poça some.'), vivi('Alguém derrubou refrigerante aqui. De novo.')],
    [narr('Rodo, pano, pronto.'), vivi('Chão seco. A placa de "piso molhado" finalmente tem razão de existir... só que ao contrário.', 'happy')],
    [narr('Vivi seca a poça.'), vivi('Isso é água ou é o gelo do açougue derretendo? Melhor não saber.')],
    [narr('Mais uma poça a menos.'), vivi('Se o Calebe passar aqui agora, deixa pegada até a padaria.', 'surprised')],
  ] as DialogueLine[][],
  ticket: (n: number): DialogueLine[][] => [
    [vivi(`Senha ${n}!`), narr('Uma senhora levanta a mão e pede meio quilo de patinho.')],
    [vivi(`Senha ${n}!`), narr('Ninguém responde. Do fundo, alguém grita: "é a minha, tava no corredor do café!"')],
    [vivi(`SENHA ${n}!`), narr('O Fulber, do balcão, faz um joinha.')],
    [vivi(`Senha ${n}!`), narr('Um senhor chega com três senhas na mão. Ninguém questiona.')],
    [vivi(`Senha ${n}...`), narr('O cliente pede "aquele corte que meu pai comprava em 1998". O Fulber sabe qual é.')],
  ],
  expiryOk: [
    [vivi('Tudo dentro da validade. Pode passar.')],
    [vivi('Validade em ordem. Até o que tá no fundo.', 'happy')],
    [vivi('Conferido. Ninguém vai passar mal hoje.')],
  ] as DialogueLine[][],
  expiryBad: [
    [vivi('Achei! Um vencido escondido lá atrás.', 'surprised'), narr('Vivi tira o produto da prateleira e separa pra baixa.')],
    [vivi('Esse aqui venceu semana passada. Como ele chegou na frente?', 'surprised'), narr('Produto separado.')],
  ] as DialogueLine[][],
  checkout: [
    [narr('Um cliente com 47 itens na fila de "até 15 volumes".'), vivi('...Vou passar. Mas eu vi.')],
    [narr('Uma moça paga tudo em moedas de 10 centavos.'), vivi('Uma... duas... trinta e uma...')],
    [narr('A Alana aparece do nada e oferece o cartão pro cliente.'), vivi('Alana, ele já tem o cartão. Ele tá usando o cartão.', 'surprised')],
    [narr('O código de barras do melão não passa.'), vivi('Melão, R$ 6,99. Eu digito. Eu sempre digito.')],
    [narr('Um senhor pergunta se o pão do Thiago é de hoje.'), vivi('É de hoje às cinco da manhã. Mais fresco impossível.', 'happy')],
    [narr('A Babi, do lado, passa 3 clientes enquanto a Vivi passa 1.'), vivi('Ela nem olha pro teclado!', 'surprised')],
  ] as DialogueLine[][],
  bread: [
    [narr('Vivi enche a estante com pão francês quentinho.'), vivi('O cheiro disso devia ser proibido antes do almoço.', 'happy')],
    [narr('Bisnaguinha, pão de forma, pão de leite. Tudo alinhado.'), vivi('O Thiago vai ficar orgulhoso. Ou nem vai perceber. Os dois.')],
    [narr('Vivi repõe a estante.'), vivi('Um pãozinho caiu. Regra dos cinco segundos não vale no trabalho. Infelizmente.')],
    [narr('A estante volta a ficar cheia.'), vivi('Três clientes já tão olhando. Eles sentem o cheiro de longe.', 'surprised')],
  ] as DialogueLine[][],
  cart: [
    [narr('Vivi empurra o carrinho de volta pra entrada.'), vivi('Um carrinho com um único pacote de miojo dentro. De novo.', 'surprised')],
    [narr('Carrinho recolhido.'), vivi('Esse puxa pra esquerda. Deve ser o famoso carrinho 7.')],
    [narr('Vivi encaixa o carrinho na fila.'), vivi('O Alano vai aprovar esse alinhamento.', 'happy')],
    [narr('Mais um carrinho de volta.'), vivi('Tinha uma lista de compras esquecida aqui. "Ovo, leite, coragem."')],
  ] as DialogueLine[][],
  price: [
    [narr('Vivi troca a etiqueta: OFERTA DA TARDE.'), vivi('Ficou reto. Primeira vez que fica reto.', 'happy')],
    [narr('Etiqueta nova no lugar.'), vivi('Desconto de 10 centavos. O povo vai enlouquecer.')],
    [narr('Vivi cola a etiqueta amarela.'), vivi('A Ruiva vai dizer que a fonte tá errada. A fonte sempre tá errada.')],
    [narr('Preço trocado.'), vivi('Leve 3, pague 3. Quem escreveu isso?', 'surprised')],
  ] as DialogueLine[][],
  fruit: [
    [narr('Vivi separa as bananas mais pretinhas.'), vivi('Essas vão virar bolo. Na minha cabeça, pelo menos.')],
    [narr('Três maçãs amassadas vão pra caixa de baixa.'), vivi('A Lui olhou de longe como se eu tivesse machucado um filho dela.', 'surprised')],
    [narr('Vivi tira os tomates moles do fundo.'), vivi('Por que sempre fica o mole no fundo? É uma lei da natureza?')],
    [narr('A banca fica bonita de novo.'), vivi('Kiwi tá perfeito. A Keila vai passar aqui daqui a pouco, certeza.', 'happy')],
  ] as DialogueLine[][],
  boxes: [
    [narr('Vivi desmonta a caixa e empilha o papelão.'), vivi('O Tito vai querer esse pra soneca. Vou deixar separado.', 'happy')],
    [narr('Fita, estilete, papelão achatado.'), vivi('Desmontar caixa é estranhamente satisfatório.')],
    [narr('Mais uma caixa vazia a menos.'), vivi('Quem guarda caixa vazia de volta na prateleira? Quem?!', 'surprised')],
    [narr('Papelão empilhado no canto.'), vivi('O Luiz passou com a paleteira e fez joinha. Acho que foi joinha.')],
  ] as DialogueLine[][],
  checkoutResult: (served: number, mistakes: number, tips: number): DialogueLine[] => {
    const caixinha = tips > 0 ? ` A caixinha rendeu R$ ${(tips / 100).toFixed(2).replace('.', ',')}.` : '';
    if (mistakes === 0)
      return [vivi(`${served === 1 ? 'Um cliente' : `${served} clientes`} sem nenhum erro de troco. A Babi olhou pra mim com respeito.${caixinha}`, 'happy')];
    if (mistakes <= 2)
      return [vivi(`${served === 1 ? 'Um cliente atendido' : `${served} clientes atendidos`}. Errei ${mistakes === 1 ? 'uma coisinha' : 'duas coisinhas'}, mas ninguém chamou a fiscal.${caixinha}`)];
    return [vivi(`${served === 1 ? 'Um cliente' : `${served} clientes`}... e ${mistakes} erros. A Evelyn veio três vezes. Caixa não é pra qualquer um.`, 'surprised')];
  },
  shiftStart: {
    almoco: 'Hora do almoço: o pico começou! Caixa 2 e senhas do açougue.',
    tarde: 'Tarefas da tarde liberadas!',
  } as Partial<Record<ShiftId, string>>,
  tooEarly: (shift: ShiftId, at: string): DialogueLine[] => [vivi(`Isso é tarefa ${SHIFT_OF[shift]}. Só a partir das ${at}.`)],
  tooLate: [vivi('Essa já passou da hora. Fica pra amanhã.')],
};
