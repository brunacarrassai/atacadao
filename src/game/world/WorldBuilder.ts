import Phaser from 'phaser';
import { TILE } from '../constants';
import { MAP_COLS, MAP_GRID, MAP_OBJECTS, MAP_ROWS, SOLID_TILES, TILE_INDEX, type MapObject, type MapObjectType } from '../data/map';

export interface WorldObject {
  def: MapObject;
  sprite: Phaser.GameObjects.Image;
  /** Área ocupada (px do mundo), usada para interação. */
  area: Phaser.Geom.Rectangle;
  collider: Phaser.GameObjects.Zone | null;
}

export interface World {
  layer: Phaser.Tilemaps.TilemapLayer;
  solids: Phaser.Physics.Arcade.StaticGroup;
  objects: Map<string, WorldObject>;
  widthPx: number;
  heightPx: number;
}

/** Altura (px) da colisão a partir da base do objeto. Largura recebe o recuo indicado. */
const COLLISION: Partial<Record<MapObjectType, { h: number; inset: number }>> = {
  shelf: { h: 22, inset: 0 },
  rack: { h: 24, inset: 0 },
  pallet: { h: 20, inset: 1 },
  questBox: { h: 14, inset: 2 },
  cart: { h: 10, inset: 3 },
  checkout: { h: 20, inset: 0 },
  coffee: { h: 18, inset: 1 },
  thermos: { h: 16, inset: 1 },
  micStand: { h: 6, inset: 7 },
  cardBooth: { h: 16, inset: 2 },
  breadRack: { h: 20, inset: 0 },
  bakeryCase: { h: 20, inset: 0 },
  cakeCase: { h: 20, inset: 0 },
  meatFridge: { h: 22, inset: 0 },
  butcherCase: { h: 20, inset: 0 },
  ticketMachine: { h: 8, inset: 7 },
  toyBin: { h: 12, inset: 2 },
  stationeryRack: { h: 16, inset: 1 },
  guitarStand: { h: 8, inset: 6 },
  fruitStand: { h: 16, inset: 1 },
  mugShelf: { h: 16, inset: 1 },
  lostFound: { h: 14, inset: 1 },
  wetSign: { h: 8, inset: 6 },
  canPyramid: { h: 16, inset: 2 },
  promo: { h: 8, inset: 8 },
  pokerTable: { h: 34, inset: 6 },
  sofa: { h: 14, inset: 1 },
  lockers: { h: 18, inset: 0 },
  plant: { h: 10, inset: 5 },
  waterCooler: { h: 12, inset: 5 },
  flowerBucket: { h: 10, inset: 5 },
  stockFridge: { h: 14, inset: 1 },
};

/** Ajuste vertical (px) de objetos presos à parede, a partir do topo do tile. */
const WALL_OFFSET: Partial<Record<MapObjectType, number>> = {
  managerDoor: 24,
  noticeBoard: 19,
  timeClock: 19,
  wallClock: 13,
  banner: 21,
  stockSign: 2,
  hangSign: 4,
};

export function textureFor(def: MapObject): string {
  switch (def.type) {
    case 'shelf':
      return def.questTarget ? 'shelf_empty' : `shelf_${def.product}`;
    case 'questBox':
      return `box_${def.product}`;
    case 'checkout':
      return `checkout_${def.text ?? '1'}`;
    case 'banner':
      return `banner_${def.text}`;
    case 'hangSign':
      return `hang_${def.text}`;
    case 'butcherCase':
      return def.text === 'carnes' ? 'butcherCase_2' : 'butcherCase';
    case 'entrance':
      return '__DEFAULT';
    default:
      return def.type;
  }
}

/** Monta tilemap, objetos e colisões do Atacadão. */
export function buildWorld(scene: Phaser.Scene, opts: { stockedShelves: string[]; takenBoxes: string[] }): World {
  const data = MAP_GRID.map((line, y) =>
    [...line].map((ch, x) => {
      if (ch === '.') return (x + y) % 2 === 0 ? 0 : 1;
      return TILE_INDEX[ch] ?? 0;
    }),
  );

  const map = scene.make.tilemap({ data, tileWidth: TILE, tileHeight: TILE });
  const tileset = map.addTilesetImage('tiles', 'tiles', TILE, TILE, 0, 0);
  if (!tileset) throw new Error('Tileset "tiles" não encontrado');
  const layer = map.createLayer(0, tileset, 0, 0);
  if (!layer) throw new Error('Falha ao criar a camada do mapa');
  layer.setDepth(-1000);
  layer.setCollision(SOLID_TILES);

  const solids = scene.physics.add.staticGroup();
  const objects = new Map<string, WorldObject>();

  for (const def of MAP_OBJECTS) {
    if (def.type === 'questBox' && opts.takenBoxes.includes(def.id)) continue;

    const w = (def.w ?? 1) * TILE;
    const h = (def.h ?? 1) * TILE;
    const fx = def.tx * TILE;
    const fy = def.ty * TILE;
    const area = new Phaser.Geom.Rectangle(fx, fy, w, h);

    const isWall = def.noCollision === true;
    const baseY = isWall ? fy + (WALL_OFFSET[def.type] ?? h) : fy + h;
    const key = def.type === 'shelf' && opts.stockedShelves.includes(def.id) ? `shelf_${def.product}` : textureFor(def);
    const sprite = scene.add.image(fx + w / 2, baseY, key).setOrigin(0.5, 1);
    if (def.type === 'entrance') sprite.setVisible(false);
    if (def.type === 'stockSign' || def.type === 'hangSign') sprite.setDepth(50000);
    else sprite.setDepth(isWall ? -500 : baseY);

    let collider: Phaser.GameObjects.Zone | null = null;
    const c = COLLISION[def.type];
    if (!isWall && c) {
      collider = scene.add.zone(fx + w / 2, fy + h - c.h / 2, w - c.inset * 2, c.h);
      solids.add(collider);
    }
    objects.set(def.id, { def, sprite, area, collider });
  }
  solids.refresh();

  return { layer, solids, objects, widthPx: MAP_COLS * TILE, heightPx: MAP_ROWS * TILE };
}
