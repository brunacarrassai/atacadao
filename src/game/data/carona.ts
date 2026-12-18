import type { CharacterId, Expression } from './characters';
import type { DialogueLine } from './dialogues';

/** Carona pro Javas na sexta: cada carro tem motorista, passageiros e conversa. */
export type CarShape = 'sedan' | 'sedanOld' | 'hatch' | 'astra';

export interface Car {
  id: string;
  driver: CharacterId;
  driverName: string;
  model: string;
  color: string;
  colorName: string;
  year?: number;
  shape: CarShape;
  /** Cor da carroceria (desenho). */
  paint: string;
  shade: string;
  passengers: CharacterId[];
  /** Foto do carro (desenho mandado pela Bruna) em public/assets/cars. */
  photo?: string;
}

export const CARS: Car[] = [
  { id: 'tito', driver: 'tito', driverName: 'Tito', model: 'VW Virtus TSI', color: 'preto', colorName: 'preto', year: 2018, shape: 'sedan', paint: '#22232a', shade: '#121318', passengers: ['matheus', 'emi'], photo: 'tito_virtus' },
  { id: 'alano', driver: 'alano', driverName: 'Alano', model: 'Chevrolet Onix Sedan 1.0', color: 'cinza', colorName: 'cinza', year: 2020, shape: 'sedan', paint: '#8d939b', shade: '#646a72', passengers: ['alana', 'fulber', 'lui'], photo: 'alano_onix' },
  { id: 'ana', driver: 'ana', driverName: 'Ana', model: 'Chevrolet Classic', color: 'branco', colorName: 'branco', year: 2012, shape: 'sedanOld', paint: '#eeeee8', shade: '#b8b8b0', passengers: ['keila', 'ruiva'], photo: 'ana_classic' },
  { id: 'thiago', driver: 'thiago', driverName: 'Thiago', model: 'Fiat Uno 4 portas', color: 'cinza', colorName: 'cinza', shape: 'hatch', paint: '#a3a6aa', shade: '#74777c', passengers: ['babi', 'brayan'], photo: 'thiago_uno' },
  { id: 'dorval', driver: 'dorval', driverName: 'Dorval', model: 'Chevrolet Astra 4 portas', color: 'preto', colorName: 'preto', year: 2007, shape: 'astra', paint: '#1d1d22', shade: '#0e0e12', passengers: ['bruna', 'evelyn'], photo: 'dorval_astra' },
];

const L = (speaker: CharacterId, text: string, expression: Expression = 'neutral'): DialogueLine => ({ speaker, text, expression });
const N = (text: string): DialogueLine => ({ speaker: 'narrador', text });

/** Conversa no caminho. `dating` = a Vivi namora o Tito. */
export function rideTalk(car: Car, dating: boolean): DialogueLine[] {
  switch (car.id) {
    case 'tito':
      return [
        N('Virtus preto, banco de couro e um cheirinho de carro limpo.'),
        L('tito', 'Regra do carro: ninguém come aqui dentro.'),
        L('matheus', 'Nem bala?', 'surprised'),
        L('tito', 'Principalmente bala.'),
        L('emi', 'Posso escolher a música pelo menos?', 'happy'),
        L('tito', 'Pode. Desde que seja a minha playlist.', 'happy'),
        ...(dating
          ? [L('tito', 'Vivi, guardei o banco da frente pra você.', 'love'), L('matheus', 'Ah, então é assim que funciona agora.', 'surprised'), L('vivi', 'Ciúme não, Matheus.', 'love')]
          : [L('vivi', 'Tito, esse carro anda mais macio que o carrinho da reposição.', 'happy'), L('tito', 'Elogio aceito.', 'happy')]),
      ];
    case 'alano':
      return [
        N('Onix Sedan cinza, rádio baixinho e GPS ligado pra um trajeto que todo mundo conhece.'),
        L('alano', 'Cinto, pessoal. Todo mundo.'),
        L('alana', 'Já coloquei o meu, amor.', 'love'),
        L('fulber', 'Alano, o Javas é logo ali, não precisa de GPS.', 'happy'),
        L('alano', 'GPS é segurança, Fulber. Já trago feedback do trajeto.'),
        L('lui', 'Ele tá certo. Uma vez eu me perdi indo pra minha própria casa.', 'surprised'),
        L('vivi', 'Como assim, Lui?', 'surprised'),
        L('lui', 'Não quero falar sobre isso.'),
        L('alana', 'Escolhi a playlist do casal. Ninguém reclama.', 'happy'),
        L('alano', 'Chegamos. Três minutos antes do previsto. Boa observação, GPS.', 'happy'),
      ];
    case 'ana':
      return [
        N('Classic branco 2012. Ele range, ele treme, ele chega.'),
        L('ana', 'Ele é 2012, mas tem alma de carro novo.', 'happy'),
        L('keila', 'Ana, o vidro de trás desce?', 'surprised'),
        L('ana', 'Descer desce. Subir é outra história.'),
        L('ruiva', 'tá entrando um vento gostoso pelo menos', 'happy'),
        L('vivi', 'Esse barulho no porta-malas é normal?', 'surprised'),
        L('ana', 'É o macaco. Ele mora ali, deixa ele.', 'happy'),
        L('keila', 'Esse carro tem mais personalidade que muita gente que eu conheço.'),
      ];
    case 'thiago':
      return [
        N('Uno cinza de quatro portas, com todo mundo meio apertado.'),
        L('thiago', 'Cabem cinco tranquilo. É só ninguém respirar fundo.', 'happy'),
        L('babi', 'Thiago, meu joelho tá no porta-luvas.', 'surprised'),
        L('brayan', 'Seria tri um Uno com teto solar.', 'happy'),
        L('thiago', 'Tem. Só abrir a janela e olhar pra cima.'),
        L('vivi', 'Uno é o carro mais confiável do mundo, eu defendo.', 'happy'),
        L('thiago', 'Obrigado, Vivi. Ele também te agradece.', 'love'),
        L('brayan', 'Damn...'),
      ];
    case 'dorval':
    default:
      return [
        N('Astra preto de quatro portas. Clássico, grandão e com um porta-malas que cabe uma resenha inteira.'),
        L('dorval', 'Astra não é carro, é patrimônio.', 'happy'),
        L('evelyn', 'Dorval, posso mexer no rádio?'),
        L('dorval', 'Pode olhar. Mexer não.'),
        L('evelyn', 'Então eu canto. Ensaio pro karaokê.', 'happy'),
        L('bruna', 'gente, se tiver uma resenha depois do Javas, o Astra leva todo mundo', 'happy'),
        L('dorval', 'O Astra leva. O Dorval vai querer dormir.', 'surprised'),
      ];
  }
}

/** Chegada no Javas depois da carona. */
export const RIDE_ARRIVE: DialogueLine[] = [
  N('O carro estaciona na frente do Javas. A noite tá só começando.'),
];

export const RIDE_PROMPT = 'Como você vai pro Javas?';
export const RIDE_WALK = 'Ir a pé';
export const RIDE_POINTS = 6;
