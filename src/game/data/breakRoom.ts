import type { DialogueLine } from './dialogues';

const V = (text: string, expression: DialogueLine['expression'] = 'neutral'): DialogueLine => ({ speaker: 'vivi', text, expression });
const N = (text: string): DialogueLine => ({ speaker: 'narrador', text });

/** Falas da sala de descanso dos funcionários. */
export const BREAK_LINES = {
  sofaRest: [
    N('Vivi afunda no sofá. Ele faz um barulho que ninguém vai comentar.'),
    V('Só cinco minutinhos... que viraram meia hora.', 'happy'),
  ],
  sofaRested: [V('Já descansei hoje. Se eu deitar de novo, só acordo no sábado.')],
  sofaFull: [V('Tô inteira. Sentar agora seria só preguiça. ...Que é diferente de descanso.')],
  lockers: [
    [V('Meu armário: um casaco, um carregador e um pacote de bolacha de emergência.')],
    [V('O armário da Ana tem um adesivo da Keila. O do Dorval tem um adesivo da Cláudia. Que é uma caixa.', 'happy')],
    [V('Alguém colou um aviso: "QUEM PEGAR MEU IOGURTE SERÁ ENCONTRADO". Assinado: prevenção de perdas.', 'surprised')],
  ] as DialogueLine[][],
  plant: [
    [V('A planta da copa. Todo mundo rega, então ela tá sempre afogada. Mas firme.')],
    [V('Alguém colocou um crachá na planta: "Samambaia · Estagiária". Promovida em breve.', 'happy')],
  ] as DialogueLine[][],
  water: [N('Glub glub. Água gelada.'), V('Hidratada pra mais um expediente.', 'happy')],
  pokerIntro: [
    N('Na mesa de pôquer da copa, uma partida de intervalo tá rolando. As fichas valem centavos, o orgulho vale tudo.'),
  ],
};
