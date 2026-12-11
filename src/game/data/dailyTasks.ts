import type { DialogueLine } from './dialogues';

/** Tarefas que podem ser sorteadas a partir do dia 2. */
export type DailyTaskId = 'chao_molhado' | 'senhas_acougue' | 'validade' | 'caixa_pico';

export interface DailyTaskDef {
  id: DailyTaskId;
  /** Texto curto no painel de tarefas. */
  text: string;
  required: number;
  /** Recompensa em centavos ao concluir. */
  reward: number;
  /** Minutos do relógio gastos em cada ação. */
  minutes: number;
  /** Janela de horário (minutos do dia) em que a tarefa pode ser feita. */
  window?: { from: number; to: number };
}

export const DAILY_TASKS: Record<DailyTaskId, DailyTaskDef> = {
  chao_molhado: { id: 'chao_molhado', text: 'Secar as poças nos corredores', required: 3, reward: 500, minutes: 5 },
  senhas_acougue: { id: 'senhas_acougue', text: 'Chamar senhas no açougue', required: 5, reward: 500, minutes: 3 },
  validade: { id: 'validade', text: 'Conferir validade nas prateleiras marcadas', required: 4, reward: 500, minutes: 4 },
  caixa_pico: {
    id: 'caixa_pico',
    text: 'Ajudar no caixa 2 na hora do pico (12:00-14:00)',
    required: 3,
    reward: 700,
    minutes: 8,
    window: { from: 12 * 60, to: 14 * 60 },
  },
};

export const DAILY_TASK_COUNT = 3;
/** Bônus por concluir todas as tarefas do dia. */
export const DAILY_ALL_BONUS = 1000;

const vivi = (text: string, expression: DialogueLine['expression'] = 'neutral'): DialogueLine => ({ speaker: 'vivi', text, expression });
const narr = (text: string): DialogueLine => ({ speaker: 'narrador', text });

export const DAILY_LINES = {
  intro: (tasks: string[]): DialogueLine[] => [
    narr(`Tarefas do dia no quadro: ${tasks.join(', ')}.`),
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
  tooEarly: [vivi('O pico do caixa é só a partir do meio-dia. Agora tá tranquilo.')],
  tooLate: [vivi('O pico já passou. A Babi deu conta sozinha... de novo.')],
};
