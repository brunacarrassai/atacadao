import type { ProductId } from './items';

/**
 * Mapa do Atacadão (protótipo).
 *
 * Legenda do grid:
 *   T  topo de parede (colide)        #  face de parede (colide)
 *   .  piso da loja                   ,  piso do estoque
 *   _  passagem do estoque            m  tapete da entrada
 *   D  porta automática (colide)   ;  piso de madeira (sala de descanso)
 *
 * A estrutura (grid + lista de objetos) é equivalente a uma camada de tiles
 * e uma camada de objetos do Tiled, para facilitar a migração futura.
 */
/** 36 colunas originais + 10 da área de perecíveis (padaria e açougue) à direita. */
export const MAP_COLS = 46;
export const MAP_ROWS = 26;

/** Sala de descanso dos funcionários (canto direito do estoque). */
export const BREAK_ROOM = { wallX: 34, from: 35, to: 44 };

function row(fill: string, edge = 'T'): string {
  return edge + fill.repeat(MAP_COLS - 2) + edge;
}

function withSegment(base: string, start: number, segment: string): string {
  return base.slice(0, start) + segment + base.slice(start + segment.length);
}

function buildGrid(): string[] {
  const g: string[] = [];
  g.push('T'.repeat(MAP_COLS)); // 0
  g.push(row('#')); // 1 face da parede do estoque
  for (let y = 2; y <= 7; y++) {
    // 2-7 estoque; à direita, a sala de descanso (parede na coluna 34, porta nas linhas 5-6)
    const wall = y === 5 || y === 6 ? ',' : 'T';
    g.push(withSegment(row(','), BREAK_ROOM.wallX, wall + ';'.repeat(MAP_COLS - BREAK_ROOM.wallX - 2)));
  }
  g.push(withSegment('T'.repeat(MAP_COLS), 16, '___')); // 8 divisória
  g.push(withSegment(row('#'), 16, '___')); // 9 face da divisória
  for (let y = 10; y <= 23; y++) g.push(row('.')); // 10-23 loja
  g.push(withSegment(row('.'), 16, 'mmmm')); // 24 entrada
  g.push(withSegment('T'.repeat(MAP_COLS), 16, 'DDDD')); // 25 parede da frente
  return g;
}

export const MAP_GRID: string[] = buildGrid();

export const TILE_INDEX: Record<string, number> = {
  '.': 0, // piso loja (alterna 0/1 em xadrez)
  ',': 2,
  T: 3,
  '#': 4,
  _: 5,
  m: 6,
  D: 7,
  ';': 8,
};

export const SOLID_TILES = [3, 4, 7];

export type MapObjectType =
  | 'shelf'
  | 'rack'
  | 'pallet'
  | 'questBox'
  | 'cart'
  | 'checkout'
  | 'coffee'
  | 'thermos'
  | 'micStand'
  | 'cardBooth'
  | 'breadRack'
  | 'bakeryCase'
  | 'cakeCase'
  | 'meatFridge'
  | 'butcherCase'
  | 'ticketMachine'
  | 'hangSign'
  | 'toyBin'
  | 'lostFound'
  | 'stationeryRack'
  | 'guitarStand'
  | 'fruitStand'
  | 'mugShelf'
  | 'wetSign'
  | 'canPyramid'
  | 'promo'
  | 'managerDoor'
  | 'noticeBoard'
  | 'timeClock'
  | 'wallClock'
  | 'banner'
  | 'stockSign'
  | 'entrance'
  | 'pokerTable'
  | 'sofa'
  | 'lockers'
  | 'plant'
  | 'waterCooler'
  | 'flowerBucket'
  | 'stockFridge'
  | 'cardboard';

export interface MapObject {
  id: string;
  type: MapObjectType;
  /** Tile do canto superior esquerdo da área ocupada. */
  tx: number;
  ty: number;
  /** Área ocupada em tiles (colisão / interação). */
  w?: number;
  h?: number;
  product?: ProductId;
  /** Prateleira que faz parte da missão (começa vazia). */
  questTarget?: boolean;
  text?: string;
  /** Objetos de parede não ganham colisão própria. */
  noCollision?: boolean;
}

/** Linhas de gôndolas (cada linha = um corredor numerado). */
const SHELF_ROWS: { ty: number; left: (ProductId | '*')[]; right: (ProductId | '*')[]; target: ProductId }[] = [
  {
    ty: 12,
    left: ['arroz', '*', 'macarrao', 'macarrao', 'cafe', 'cafe'],
    right: ['biscoito', 'biscoito', 'enlatado', 'enlatado', 'cafe', 'biscoito'],
    target: 'arroz',
  },
  {
    ty: 15,
    left: ['oleo', 'refri', 'refri', 'enlatado', 'enlatado', 'papel'],
    right: ['feijao', '*', 'arroz', 'macarrao', 'oleo', 'oleo'],
    target: 'feijao',
  },
  {
    ty: 18,
    left: ['sabao', 'sabao', 'papel', '*', 'oleo', 'refri'],
    right: ['papel', 'papel', 'sabao', 'refri', 'refri', 'biscoito'],
    target: 'oleo',
  },
];

function buildShelves(): MapObject[] {
  const out: MapObject[] = [];
  SHELF_ROWS.forEach((r, aisle) => {
    const place = (list: (ProductId | '*')[], startX: number, side: string) => {
      list.forEach((p, i) => {
        const isTarget = p === '*';
        out.push({
          id: `shelf_${aisle + 1}_${side}_${i}`,
          type: 'shelf',
          tx: startX + i * 2,
          ty: r.ty,
          w: 2,
          h: 1,
          product: isTarget ? r.target : p,
          questTarget: isTarget,
        });
      });
    };
    place(r.left, 4, 'e');
    place(r.right, 20, 'd');
  });
  return out;
}

export const MAP_OBJECTS: MapObject[] = [
  // ---------- Estoque ----------
  { id: 'rack_1', type: 'rack', tx: 2, ty: 2, w: 2 },
  { id: 'rack_2', type: 'rack', tx: 4, ty: 2, w: 2 },
  { id: 'rack_3', type: 'rack', tx: 6, ty: 2, w: 2 },
  { id: 'rack_4', type: 'rack', tx: 8, ty: 2, w: 2 },
  { id: 'rack_5', type: 'rack', tx: 25, ty: 2, w: 2 },
  { id: 'rack_6', type: 'rack', tx: 27, ty: 2, w: 2 },
  { id: 'rack_7', type: 'rack', tx: 29, ty: 2, w: 2 },
  { id: 'pallet_1', type: 'pallet', tx: 3, ty: 5, w: 2 },
  { id: 'pallet_2', type: 'pallet', tx: 6, ty: 6, w: 2 },
  { id: 'pallet_3', type: 'pallet', tx: 27, ty: 5, w: 2 },
  { id: 'pallet_4', type: 'pallet', tx: 30, ty: 6, w: 2 },
  { id: 'box_arroz', type: 'questBox', tx: 11, ty: 4, product: 'arroz' },
  { id: 'box_feijao', type: 'questBox', tx: 13, ty: 5, product: 'feijao' },
  { id: 'box_oleo', type: 'questBox', tx: 23, ty: 4, product: 'oleo' },
  // sala de descanso
  { id: 'coffee', type: 'coffee', tx: 36, ty: 2 },
  { id: 'thermos', type: 'thermos', tx: 37, ty: 2 },
  { id: 'water_cooler', type: 'waterCooler', tx: 35, ty: 2 },
  { id: 'lockers', type: 'lockers', tx: 41, ty: 2, w: 3 },
  { id: 'banner_descanso', type: 'banner', tx: 38, ty: 1, w: 3, text: 'DESCANSO', noCollision: true },
  { id: 'poker_table', type: 'pokerTable', tx: 39, ty: 4, w: 3, h: 2 },
  { id: 'sofa', type: 'sofa', tx: 36, ty: 7, w: 3 },
  { id: 'plant_1', type: 'plant', tx: 44, ty: 7 },
  { id: 'plant_2', type: 'plant', tx: 44, ty: 2 },
  { id: 'notice', type: 'noticeBoard', tx: 13, ty: 1, noCollision: true },
  { id: 'manager_door', type: 'managerDoor', tx: 19, ty: 1, noCollision: true },
  { id: 'time_clock', type: 'timeClock', tx: 21, ty: 1, noCollision: true },
  { id: 'stock_sign', type: 'stockSign', tx: 16, ty: 9, w: 3, noCollision: true },

  // ---------- Loja ----------
  ...buildShelves(),
  { id: 'banner_1', type: 'banner', tx: 4, ty: 9, w: 3, text: 'ATACADÃO', noCollision: true },
  { id: 'banner_2', type: 'banner', tx: 28, ty: 9, w: 3, text: 'OFERTAS', noCollision: true },
  { id: 'mic_stand', type: 'micStand', tx: 33, ty: 11 },
  { id: 'card_booth', type: 'cardBooth', tx: 25, ty: 23, w: 2 },
  { id: 'mug_shelf', type: 'mugShelf', tx: 32, ty: 22, w: 2 },
  { id: 'toy_bin', type: 'toyBin', tx: 11, ty: 24 },
  { id: 'stationery', type: 'stationeryRack', tx: 2, ty: 23, w: 2 },
  { id: 'guitar_stand', type: 'guitarStand', tx: 5, ty: 23 },
  { id: 'lost_found', type: 'lostFound', tx: 15, ty: 2 },

  // ---------- Perecíveis: padaria (fundo) e açougue (ilha) ----------
  { id: 'banner_padaria', type: 'banner', tx: 38, ty: 9, w: 3, text: 'PADARIA', noCollision: true },
  { id: 'bread_rack_1', type: 'breadRack', tx: 36, ty: 10, w: 2 },
  { id: 'bread_rack_2', type: 'breadRack', tx: 38, ty: 10, w: 2 },
  { id: 'bread_rack_3', type: 'breadRack', tx: 40, ty: 10, w: 2 },
  { id: 'bread_rack_4', type: 'breadRack', tx: 42, ty: 10, w: 2 },
  { id: 'bakery_case', type: 'bakeryCase', tx: 36, ty: 11, w: 3 },
  { id: 'cake_case', type: 'cakeCase', tx: 40, ty: 11, w: 3 },
  { id: 'sign_acougue', type: 'hangSign', tx: 38, ty: 13, w: 3, text: 'AÇOUGUE', noCollision: true },
  { id: 'meat_fridge_1', type: 'meatFridge', tx: 37, ty: 14, w: 2 },
  { id: 'meat_fridge_2', type: 'meatFridge', tx: 39, ty: 14, w: 2 },
  { id: 'meat_fridge_3', type: 'meatFridge', tx: 41, ty: 14, w: 2 },
  { id: 'butcher_case_1', type: 'butcherCase', tx: 37, ty: 16, w: 3 },
  { id: 'butcher_case_2', type: 'butcherCase', tx: 40, ty: 16, w: 3, text: 'carnes' },
  { id: 'ticket_machine', type: 'ticketMachine', tx: 43, ty: 16 },
  { id: 'flower_bucket', type: 'flowerBucket', tx: 36, ty: 20 },
  { id: 'fruit_stand', type: 'fruitStand', tx: 37, ty: 20, w: 2 },
  // estoque também ficou maior: mais paletes
  { id: 'pallet_5', type: 'pallet', tx: 31, ty: 4, w: 2 },
  // geladeira do estoque e o papelão escondido atrás dela (soneca do Tito no almoço)
  { id: 'cardboard', type: 'cardboard', tx: 10, ty: 2, w: 3, noCollision: true },
  { id: 'stock_fridge', type: 'stockFridge', tx: 10, ty: 3 },
  { id: 'wall_clock', type: 'wallClock', tx: 11, ty: 9, noCollision: true },
  { id: 'wet_sign', type: 'wetSign', tx: 17, ty: 16 },
  { id: 'checkout_1', type: 'checkout', tx: 3, ty: 21, w: 3, text: '1' },
  { id: 'checkout_2', type: 'checkout', tx: 8, ty: 21, w: 3, text: '2' },
  { id: 'promo', type: 'promo', tx: 13, ty: 22 },
  { id: 'pyramid', type: 'canPyramid', tx: 22, ty: 21, w: 2 },
  { id: 'cart_1', type: 'cart', tx: 27, ty: 22 },
  { id: 'cart_2', type: 'cart', tx: 28, ty: 22 },
  { id: 'cart_3', type: 'cart', tx: 29, ty: 22 },
  { id: 'cart_4', type: 'cart', tx: 31, ty: 20 },
  { id: 'entrance', type: 'entrance', tx: 16, ty: 25, w: 4, noCollision: true },
];

/** Posições iniciais (em tiles; pés do personagem no centro do tile). */
export const SPAWNS = {
  vivi: { tx: 17.5, ty: 23 },
  anna: { tx: 19, ty: 20 },
  dorval: { tx: 20, ty: 5 },
  ana: { tx: 6, ty: 21 },
  bruna: { tx: 14, ty: 21 },
  keila: { tx: 27, ty: 19 },
  gio: { tx: 32, ty: 11 },
  matheus: { tx: 20, ty: 22 },
  tito: { tx: 9, ty: 5 },
  calebe: { tx: 11, ty: 20 },
  alana: { tx: 24, ty: 23 },
  ruiva: { tx: 24, ty: 10 },
  babi: { tx: 11, ty: 21 },
  fulber: { tx: 41, ty: 17 },
  lui: { tx: 40, ty: 20 },
  thiago: { tx: 39, ty: 12 },
  emi: { tx: 38, ty: 15 },
  alano: { tx: 30, ty: 21 },
  evelyn: { tx: 7, ty: 20 },
  luiz: { tx: 25, ty: 6 },
  brayan: { tx: 10, ty: 16 },
};

/** Lugar da Vivi quando ela é NPC (corredor do meio, entre as prateleiras). */
export const VIVI_NPC_SPOT = { tx: 18, ty: 13 };

/** Faixa de linhas (tiles) que conta como "corredores" da loja. */
export const STORE_AISLE_ROWS = { from: 10, to: 20 };
