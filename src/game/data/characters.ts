export type CharacterId = 'vivi' | 'anna' | 'dorval' | 'ana' | 'bruna' | 'keila' | 'gio' | 'matheus' | 'tito' | 'calebe' | 'alana' | 'ruiva' | 'babi' | 'fulber' | 'lui' | 'thiago' | 'emi' | 'alano' | 'evelyn' | 'luiz' | 'fantasias' | 'brayan';
export type Direction = 'down' | 'left' | 'right' | 'up';
export type Expression = 'neutral' | 'happy' | 'surprised' | 'love';

export interface CharacterDef {
  id: CharacterId;
  name: string;
  /** Spritesheet de caminhada: 4 colunas x 4 linhas (baixo, esquerda, direita, cima). */
  walkSheet: {
    key: string;
    url: string;
    frameWidth: number;
    frameHeight: number;
    /** Colunas por linha (padrão 4). */
    columns?: number;
    /** Primeira coluna da caminhada (padrão 0). A coluna 0 é sempre a pose parada. */
    walkStart?: number;
  };
  /** Tira de retratos: neutro, feliz, surpresa, carinho. */
  portraits: { key: string; url: string; frameWidth: number; frameHeight: number };
  /** Arte de corpo inteiro (menu). */
  fullArt: { key: string; url: string };
  nameColor: string;
  bio: string;
}

/**
 * Os arquivos em public/assets/sprites foram gerados a partir das imagens de
 * referência oficiais (scripts/extract_sprites.py). Para trocar pelas artes
 * definitivas, substitua os PNGs mantendo o mesmo layout de quadros.
 */
export const CHARACTERS: Record<CharacterId, CharacterDef> = {
  vivi: {
    id: 'vivi',
    name: 'Vivi',
    walkSheet: { key: 'vivi', url: 'assets/sprites/vivi_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'vivi_portraits', url: 'assets/sprites/vivi_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'vivi_full', url: 'assets/sprites/vivi_full.png' },
    nameColor: '#7a3b1c',
    bio: 'Primeiro dia no Atacadão. Determinada, um pouco ansiosa e sempre com o coque desmontando.',
  },
  anna: {
    id: 'anna',
    name: 'Anna',
    walkSheet: { key: 'anna', url: 'assets/sprites/anna_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'anna_portraits', url: 'assets/sprites/anna_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'anna_full', url: 'assets/sprites/anna_full.png' },
    nameColor: '#3a2a3a',
    bio: 'Veterana do Atacadão. Sarcástica, tranquila e sabe de todas as fofocas do estoque.',
  },
  dorval: {
    id: 'dorval',
    name: 'Dorval',
    walkSheet: { key: 'dorval', url: 'assets/sprites/dorval_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'dorval_portraits', url: 'assets/sprites/dorval_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'dorval_full', url: 'assets/sprites/dorval_full.png' },
    nameColor: '#2a2420',
    bio: 'Responsável pelo estoque. Calmo, filosófico e conhece cada caixa pelo nome.',
  },
  ana: {
    id: 'ana',
    name: 'Ana',
    walkSheet: { key: 'ana', url: 'assets/sprites/ana_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'ana_portraits', url: 'assets/sprites/ana_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'ana_full', url: 'assets/sprites/ana_full.png' },
    nameColor: '#5a3a22',
    bio: 'Operadora do caixa 1. Gentil, irônica na medida e cansada de ser confundida com a Anna. Namorada da Keila.',
  },
  bruna: {
    id: 'bruna',
    name: 'Bruna',
    walkSheet: { key: 'bruna', url: 'assets/sprites/bruna_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'bruna_portraits', url: 'assets/sprites/bruna_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'bruna_full', url: 'assets/sprites/bruna_full.png' },
    nameColor: '#3a2228',
    bio: 'Promotora da degustação de café. Fala pouco, observa tudo e leva a promoção muito a sério.',
  },
  keila: {
    id: 'keila',
    name: 'Keila',
    walkSheet: { key: 'keila', url: 'assets/sprites/keila_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'keila_portraits', url: 'assets/sprites/keila_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'keila_full', url: 'assets/sprites/keila_full.png' },
    nameColor: '#4a5a22',
    bio: 'Etiquetadora oficial. Acelerada, organizada e incapaz de ignorar uma etiqueta torta. Namorada da Ana.',
  },
  gio: {
    id: 'gio',
    name: 'Gio',
    walkSheet: { key: 'gio', url: 'assets/sprites/gio_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'gio_portraits', url: 'assets/sprites/gio_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'gio_full', url: 'assets/sprites/gio_full.png' },
    nameColor: '#8a4a1a',
    bio: 'Locutor do alto-falante. Carismático, dramático e inventor de promoções que não existem.',
  },
  matheus: {
    id: 'matheus',
    name: 'Matheus',
    walkSheet: { key: 'matheus', url: 'assets/sprites/matheus_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'matheus_portraits', url: 'assets/sprites/matheus_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'matheus_full', url: 'assets/sprites/matheus_full.png' },
    nameColor: '#2b2224',
    bio: 'Fiscal de prevenção de perdas. Cara de sério, coração mole e uma playlist pra cada situação.',
  },
  tito: {
    id: 'tito',
    name: 'Tito',
    walkSheet: { key: 'tito', url: 'assets/sprites/tito_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'tito_portraits', url: 'assets/sprites/tito_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'tito_full', url: 'assets/sprites/tito_full.png' },
    nameColor: '#3a2a20',
    bio: 'Conferente de mercadoria. Fala pouco, empilha palete como ninguém e é mais sensível do que parece.',
  },
  calebe: {
    id: 'calebe',
    name: 'Calebe',
    walkSheet: { key: 'calebe', url: 'assets/sprites/calebe_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'calebe_portraits', url: 'assets/sprites/calebe_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'calebe_full', url: 'assets/sprites/calebe_full.png' },
    nameColor: '#5a3a22',
    bio: 'Mascote do Atacadão. Perambula pela loja o dia inteiro, cumprimenta todo mundo e aceita carinho a qualquer hora.',
  },
  alana: {
    id: 'alana',
    name: 'Alana',
    walkSheet: { key: 'alana', url: 'assets/sprites/alana_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'alana_portraits', url: 'assets/sprites/alana_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'alana_full', url: 'assets/sprites/alana_full.png' },
    nameColor: '#8a2a1e',
    bio: 'Promotora do cartão da loja. Oferece o cartão no microfone pra todo mundo, inclusive pra quem trabalha aqui.',
  },
  ruiva: {
    id: 'ruiva',
    name: 'Ruiva',
    walkSheet: { key: 'ruiva', url: 'assets/sprites/ruiva_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'ruiva_portraits', url: 'assets/sprites/ruiva_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'ruiva_full', url: 'assets/sprites/ruiva_full.png' },
    nameColor: '#9a3a1a',
    bio: 'Cartazista gerente: comanda e desenha à mão os cartazes de oferta da loja. Anda sempre com um sketchbook.',
  },
  babi: {
    id: 'babi',
    name: 'Babi',
    walkSheet: { key: 'babi', url: 'assets/sprites/babi_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'babi_portraits', url: 'assets/sprites/babi_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'babi_full', url: 'assets/sprites/babi_full.png' },
    nameColor: '#8a1e2a',
    bio: 'Operadora do caixa 2. Rápida, tranquila e apaixonada pelo Snoopy.',
  },
  fulber: {
    id: 'fulber',
    name: 'Fulber',
    walkSheet: { key: 'fulber', url: 'assets/sprites/fulber_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'fulber_portraits', url: 'assets/sprites/fulber_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'fulber_full', url: 'assets/sprites/fulber_full.png' },
    nameColor: '#3a2a22',
    bio: 'Açougueiro. Calmo, de poucas palavras, chama a senha com a voz mais grave da loja. Não tira o boné nem no balcão.',
  },
  emi: {
    id: 'emi',
    name: 'Emi',
    walkSheet: { key: 'emi', url: 'assets/sprites/emi_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'emi_portraits', url: 'assets/sprites/emi_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'emi_full', url: 'assets/sprites/emi_full.png' },
    nameColor: '#4a2a22',
    bio: 'Açougueira. Trabalha atrás do balcão com o Fulber, organiza as bandejas por cor e tem um caderninho pra tudo.',
  },
  lui: {
    id: 'lui',
    name: 'Lui',
    walkSheet: { key: 'lui', url: 'assets/sprites/lui_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'lui_portraits', url: 'assets/sprites/lui_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'lui_full', url: 'assets/sprites/lui_full.png' },
    nameColor: '#4a2a3a',
    bio: 'Repositora do hortifrúti. Conhece cada fruta da banca pelo nome e escolhe a melhor sem olhar.',
  },
  thiago: {
    id: 'thiago',
    name: 'Thiago',
    walkSheet: { key: 'thiago', url: 'assets/sprites/thiago_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'thiago_portraits', url: 'assets/sprites/thiago_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'thiago_full', url: 'assets/sprites/thiago_full.png' },
    nameColor: '#5a3424',
    bio: 'Padeiro. Chega antes de todo mundo para pôr o pão no forno e é o primeiro a sentir o cheiro de pão saindo.',
  },
  alano: {
    id: 'alano',
    name: 'Alano',
    walkSheet: { key: 'alano', url: 'assets/sprites/alano_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'alano_portraits', url: 'assets/sprites/alano_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'alano_full', url: 'assets/sprites/alano_full.png' },
    nameColor: '#3a2620',
    bio: 'Cuida dos carrinhos na entrada. Tranquilo, de mão no bolso, sempre de preto. Sabe onde cada carrinho foi parar.',
  },
  evelyn: {
    id: 'evelyn',
    name: 'Evelyn',
    walkSheet: { key: 'evelyn', url: 'assets/sprites/evelyn_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'evelyn_portraits', url: 'assets/sprites/evelyn_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'evelyn_full', url: 'assets/sprites/evelyn_full.png' },
    nameColor: '#5a3424',
    bio: 'Fiscal de caixa. Resolve troco, cancelamento e cupom travado. Quando alguém grita "chama a fiscal!", é ela que aparece.',
  },
  brayan: {
    id: 'brayan',
    name: 'Brayan',
    walkSheet: { key: 'brayan', url: 'assets/sprites/brayan_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'brayan_portraits', url: 'assets/sprites/brayan_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'brayan_full', url: 'assets/sprites/brayan_full.png' },
    nameColor: '#3a2418',
    bio: 'Promotor da Nestlé. Não é funcionário do Atacadão, mas passa o dia na loja arrumando a gôndola da marca e oferecendo degustação.',
  },
  fantasias: {
    id: 'fantasias',
    name: 'Matheus Fantasias',
    // as chaves trocam todo dia conforme a fantasia (src/game/data/costumes.ts)
    walkSheet: { key: 'fantasias_palhaco', url: 'assets/sprites/fantasias_palhaco_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'fantasias_palhaco_portraits', url: 'assets/sprites/fantasias_palhaco_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'fantasias_palhaco_full', url: 'assets/sprites/fantasias_palhaco_full.png' },
    nameColor: '#9a1e2e',
    bio: 'Ninguém sabe se ele trabalha aqui. Aparece todo dia às 17h, cada dia com uma fantasia, e segue quem estiver na loja.',
  },
  luiz: {
    id: 'luiz',
    name: 'Luiz',
    walkSheet: { key: 'luiz', url: 'assets/sprites/luiz_walk.png', frameWidth: 24, frameHeight: 48 },
    portraits: { key: 'luiz_portraits', url: 'assets/sprites/luiz_portraits.png', frameWidth: 39, frameHeight: 42 },
    fullArt: { key: 'luiz_full', url: 'assets/sprites/luiz_full.png' },
    nameColor: '#6a3a1e',
    bio: 'Operador de paleteira no estoque. Cara séria, coração mole. Leva palete pra loja inteira e nunca bateu em nada. Quase nunca.',
  },
};

export const DIRECTION_ROW: Record<Direction, number> = { down: 0, left: 1, right: 2, up: 3 };

export const EXPRESSION_FRAME: Record<Expression, number> = {
  neutral: 0,
  happy: 1,
  surprised: 2,
  love: 3,
};

export const WALK_FRAMES_PER_ROW = 4;

export function walkAnimKey(id: CharacterId, dir: Direction): string {
  return `${id}-walk-${dir}`;
}

/** Layout do spritesheet de caminhada de um personagem. */
export function walkLayout(id: CharacterId): { columns: number; start: number; count: number } {
  const ws = CHARACTERS[id].walkSheet;
  const columns = ws.columns ?? WALK_FRAMES_PER_ROW;
  const start = ws.walkStart ?? 0;
  return { columns, start, count: columns - start };
}

export function idleFrame(id: CharacterId, dir: Direction): number {
  return DIRECTION_ROW[dir] * walkLayout(id).columns;
}
