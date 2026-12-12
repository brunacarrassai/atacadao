/** Produtos vendidos no Atacadão (usados nas prateleiras e nas caixas). */
export type ProductId =
  | 'arroz'
  | 'feijao'
  | 'oleo'
  | 'macarrao'
  | 'refri'
  | 'sabao'
  | 'papel'
  | 'cafe'
  | 'biscoito'
  | 'enlatado';

export interface ProductDef {
  id: ProductId;
  name: string;
  /** Cor principal do rótulo (usada em caixas e ícones). */
  color: string;
  /** Falas da Vivi ao examinar a prateleira desse produto. */
  flavor: string[];
}

export const PRODUCTS: Record<ProductId, ProductDef> = {
  arroz: {
    id: 'arroz',
    name: 'Arroz',
    color: '#2f6fb5',
    flavor: ['Arroz tipo 1, pacote de 5 kg. Meu braço já sente o peso só de olhar.'],
  },
  feijao: {
    id: 'feijao',
    name: 'Feijão',
    color: '#6b3a26',
    flavor: ['Feijão carioca. Alguém sempre pergunta se tem o preto. Nunca tem o preto.'],
  },
  oleo: {
    id: 'oleo',
    name: 'Óleo',
    color: '#e0a91a',
    flavor: ['Óleo de soja. O preço muda mais que o humor do gerente.'],
  },
  macarrao: {
    id: 'macarrao',
    name: 'Macarrão',
    color: '#2d5fa8',
    flavor: ['Macarrão parafuso. Por que parafuso? Ninguém sabe. Só aceita.'],
  },
  refri: {
    id: 'refri',
    name: 'Refrigerante',
    color: '#c8372d',
    flavor: ['Refri de 2 litros. Domingo de churrasco começa exatamente aqui.'],
  },
  sabao: {
    id: 'sabao',
    name: 'Sabão em pó',
    color: '#2f7fd0',
    flavor: ['Sabão em pó "Brilho Total". O brilho é parcial. Já testei.'],
  },
  papel: {
    id: 'papel',
    name: 'Papel higiênico',
    color: '#e88aa8',
    flavor: ['Fardo com 12 rolos. Folha dupla, porque a vida já é difícil.'],
  },
  cafe: {
    id: 'cafe',
    name: 'Café',
    color: '#b8322a',
    flavor: ['Café extraforte. Combustível oficial do expediente.'],
  },
  biscoito: {
    id: 'biscoito',
    name: 'Biscoito',
    color: '#d45a9a',
    flavor: ['Biscoito recheado sabor "morango". A cor diz uma coisa, o gosto diz outra.'],
  },
  enlatado: {
    id: 'enlatado',
    name: 'Enlatados',
    color: '#8a939c',
    flavor: ['Milho, ervilha e seleta de legumes. A seleta ninguém escolhe de propósito.'],
  },
};

export type ItemId = 'lista' | 'caixa_arroz' | 'caixa_feijao' | 'caixa_oleo' | 'cafe_viagem' | 'ossinho' | 'cigarro' | 'sapo_pelucia' | 'maconha' | 'sketchbook' | 'guitarra' | 'kiwi' | 'caneca_snoopy' | 'buque';

export interface ItemDef {
  id: ItemId;
  name: string;
  description: string;
  /** Chave da textura do ícone (16x16). */
  icon: string;
  kind: 'document' | 'box' | 'gift';
  product?: ProductId;
}

export const ITEMS: Record<ItemId, ItemDef> = {
  lista: {
    id: 'lista',
    name: 'Lista de produtos',
    description: 'Arroz (corredor 1), feijão (corredor 2) e óleo (corredor 3). Letra do gerente: quase legível.',
    icon: 'icon_lista',
    kind: 'document',
  },
  caixa_arroz: {
    id: 'caixa_arroz',
    name: 'Caixa de arroz',
    description: 'Fardo de arroz para repor no corredor 1.',
    icon: 'icon_caixa_arroz',
    kind: 'box',
    product: 'arroz',
  },
  caixa_feijao: {
    id: 'caixa_feijao',
    name: 'Caixa de feijão',
    description: 'Fardo de feijão para repor no corredor 2.',
    icon: 'icon_caixa_feijao',
    kind: 'box',
    product: 'feijao',
  },
  caixa_oleo: {
    id: 'caixa_oleo',
    name: 'Caixa de óleo',
    description: 'Caixa de óleo para repor no corredor 3.',
    icon: 'icon_caixa_oleo',
    kind: 'box',
    product: 'oleo',
  },
  cafe_viagem: {
    id: 'cafe_viagem',
    name: 'Café para viagem',
    description: 'Copo de café da garrafa térmica da copa. Um ótimo presente para um colega (fale com alguém para entregar).',
    icon: 'icon_cafe',
    kind: 'gift',
  },
  ossinho: {
    id: 'ossinho',
    name: 'Ossinho',
    description: 'Do açougue. O presente favorito do Calebe (café ele não aceita).',
    icon: 'icon_osso',
    kind: 'gift',
  },
  cigarro: {
    id: 'cigarro',
    name: 'Maço de cigarro',
    description: 'Comprado no caixa 1. O presente favorito da Anna.',
    icon: 'icon_cigarro',
    kind: 'gift',
  },
  sapo_pelucia: {
    id: 'sapo_pelucia',
    name: 'Sapinho de pelúcia',
    description: 'Do cesto de pelúcias da entrada. O presente favorito da Bruna.',
    icon: 'icon_sapo',
    kind: 'gift',
  },
  maconha: {
    id: 'maconha',
    name: 'Maconha',
    description: 'Apareceu no achados e perdidos do estoque. Ninguém sabe de quem é. Dá pro Dorval (ele ama) ou usa com F.',
    icon: 'icon_maconha',
    kind: 'gift',
  },
  sketchbook: {
    id: 'sketchbook',
    name: 'Sketchbook',
    description: 'Da prateleira de papelaria. O presente favorito da Ruiva.',
    icon: 'icon_sketchbook',
    kind: 'gift',
  },
  guitarra: {
    id: 'guitarra',
    name: 'Guitarra preta',
    description: 'Guitarra elétrica preta, corpo single-cut, ferragens cromadas. O presente favorito da Ana.',
    icon: 'icon_guitarra',
    kind: 'gift',
  },
  kiwi: {
    id: 'kiwi',
    name: 'Kiwi',
    description: 'Da banca de frutas perto do açougue. O presente favorito da Keila.',
    icon: 'icon_kiwi',
    kind: 'gift',
  },
  buque: {
    id: 'buque',
    name: 'Buquê de flores',
    description: 'Da banca da Lui. Com 5 corações, entregar pra Bruna pode mudar tudo.',
    icon: 'icon_buque',
    kind: 'gift',
  },
  caneca_snoopy: {
    id: 'caneca_snoopy',
    name: 'Caneca do Snoopy',
    description: 'Da prateleira de canecas perto dos carrinhos. O presente favorito da Babi.',
    icon: 'icon_caneca',
    kind: 'gift',
  },
};

export function boxItemFor(product: ProductId): ItemId | null {
  const found = Object.values(ITEMS).find((i) => i.kind === 'box' && i.product === product);
  return found ? found.id : null;
}

/** Quantas caixas a Vivi consegue carregar ao mesmo tempo. */
export const MAX_BOXES_CARRIED = 2;
