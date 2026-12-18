import Phaser from 'phaser';
import { TILE } from '../constants';
import { PRODUCTS, type ProductId } from '../data/items';
import { makeTexture, Painter, seededRandom } from './Painter';
import { PAL } from './palette';

/**
 * Gera todas as texturas do cenário em pixel art via código.
 *
 * São artes provisórias, mas com a mesma chave/tamanho que as definitivas
 * terão: para trocar, basta carregar um PNG com a mesma chave no BootScene
 * (makeTexture ignora chaves que já existem).
 */
export class TextureFactory {
  constructor(private readonly scene: Phaser.Scene) {}

  generateAll(): void {
    this.tileset();
    this.floorPattern();
    (Object.keys(PRODUCTS) as ProductId[]).forEach((p) => {
      this.shelf(p);
      this.questBox(p);
      this.boxIcon(p);
    });
    this.emptyShelf();
    this.rack();
    this.pallet();
    this.cart();
    this.checkout('1');
    this.checkout('2');
    this.coffee();
    this.thermos();
    this.micStand();
    this.cardBooth();
    this.banner('PADARIA', '#c98a3a', '#fff2cf');
    this.banner('DESCANSO', '#3f7a5a', '#f4ecd0');
    this.hangSign('AÇOUGUE');
    this.breadRack();
    this.bakeryCase();
    this.cakeCase();
    this.meatFridge();
    this.butcherCase('butcherCase', 1);
    this.butcherCase('butcherCase_2', 2);
    this.ticketMachine();
    this.boneIcon();
    this.toyBin();
    this.lostFound();
    this.cigarIcon();
    this.frogIcon();
    this.weedIcon();
    this.stationeryRack();
    this.guitarStand();
    this.sketchIcon();
    this.guitarIcon();
    this.fruitStand();
    this.guitarStandEmpty();
    this.frogPlush();
    this.mugShelf();
    this.breakRoom();
    this.mugIcon();
    this.kiwiIcon();
    this.bouquetArt();
    this.titoNapArt();
    this.cafeIcon();
    this.heartIcons();
    this.wetSign();
    this.canPyramid();
    this.promo();
    this.managerDoor();
    this.noticeBoard();
    this.timeClock();
    this.wallClock();
    this.banner('ATACADÃO', PAL.brandRed, PAL.brandYellow);
    this.banner('OFERTAS', PAL.brandYellow, PAL.brandRedDark);
    this.stockSign();
    this.shadow();
    this.interactKey();
    this.questArrow();
    this.listIcon();
    this.coinIcon();
    this.phoneIcon();
    this.boltIcon();
    this.sparkle();
  }

  // ------------------------------------------------------------------ tiles

  private tileset(): void {
    const n = 9;
    makeTexture(this.scene, 'tiles', TILE * n, TILE, (p) => {
      this.floorTile(p, 0, PAL.floorA, 11);
      this.floorTile(p, TILE, PAL.floorB, 23);
      this.concreteTile(p, TILE * 2, 5);
      this.wallTopTile(p, TILE * 3);
      this.wallFaceTile(p, TILE * 4);
      this.doorwayTile(p, TILE * 5);
      this.matTile(p, TILE * 6);
      this.glassDoorTile(p, TILE * 7);
      this.woodFloorTile(p, TILE * 8);
    });
  }

  /** Padrão xadrez 2x2 do piso (usado no fundo do menu). */
  private floorPattern(): void {
    makeTexture(this.scene, 'floor_pattern', TILE * 2, TILE * 2, (p) => {
      this.floorTile(p, 0, PAL.floorA, 11);
      this.floorTile(p, TILE, PAL.floorB, 23);
      p.ctx.save();
      p.ctx.translate(0, TILE);
      this.floorTile(p, 0, PAL.floorB, 23);
      this.floorTile(p, TILE, PAL.floorA, 11);
      p.ctx.restore();
    });
  }

  private floorTile(p: Painter, ox: number, base: string, seed: number): void {
    const r = seededRandom(seed);
    p.rect(ox, 0, TILE, TILE, base);
    p.hline(ox, 0, TILE, PAL.floorShine);
    p.vline(ox, 0, TILE, PAL.floorShine);
    p.hline(ox, TILE - 1, TILE, PAL.floorGrout);
    p.vline(ox + TILE - 1, 0, TILE, PAL.floorGrout);
    for (let i = 0; i < 6; i++) {
      p.px(ox + 2 + Math.floor(r() * (TILE - 4)), 2 + Math.floor(r() * (TILE - 4)), PAL.floorGrout);
    }
    p.px(ox + 4, 4, PAL.floorShine);
    p.px(ox + 5, 4, PAL.floorShine);
    p.px(ox + 4, 5, PAL.floorShine);
  }

  private concreteTile(p: Painter, ox: number, seed: number): void {
    const r = seededRandom(seed);
    p.rect(ox, 0, TILE, TILE, PAL.concrete);
    for (let i = 0; i < 26; i++) {
      p.px(ox + Math.floor(r() * TILE), Math.floor(r() * TILE), r() > 0.5 ? PAL.concreteDark : PAL.concreteLight);
    }
    p.px(ox + 15, 9, PAL.concreteDark);
    p.px(ox + 16, 10, PAL.concreteDark);
    p.px(ox + 17, 10, PAL.concreteDark);
    p.px(ox + 18, 11, PAL.concreteDark);
  }

  private wallTopTile(p: Painter, ox: number): void {
    p.rect(ox, 0, TILE, TILE, PAL.wallTop);
    p.rect(ox + 2, 2, TILE - 4, TILE - 4, PAL.wallTopEdge);
    p.rect(ox + 3, 3, TILE - 6, TILE - 6, PAL.wallTop);
    p.hline(ox, TILE - 1, TILE, PAL.wallTopDark);
  }

  private wallFaceTile(p: Painter, ox: number): void {
    p.rect(ox, 0, TILE, 3, PAL.wallTrim);
    p.hline(ox, 0, TILE, PAL.wallTopDark);
    p.rect(ox, 3, TILE, 10, PAL.wallCream);
    p.hline(ox, 3, TILE, '#f7eed8');
    p.rect(ox, 13, TILE, 3, PAL.brandRed);
    p.hline(ox, 15, TILE, PAL.brandRedDark);
    p.rect(ox, 16, TILE, 2, PAL.brandYellow);
    p.rect(ox, 18, TILE, 3, PAL.wallCreamShade);
    p.rect(ox, 21, TILE, 3, PAL.baseboard);
    p.hline(ox, 21, TILE, PAL.wallTrim);
  }

  private doorwayTile(p: Painter, ox: number): void {
    this.concreteTile(p, ox, 9);
    // faixa de segurança zebrada nas laterais
    for (let y = 0; y < TILE; y += 4) {
      p.rect(ox, y, 2, 2, PAL.brandYellow);
      p.rect(ox, y + 2, 2, 2, PAL.outline);
      p.rect(ox + TILE - 2, y, 2, 2, PAL.brandYellow);
      p.rect(ox + TILE - 2, y + 2, 2, 2, PAL.outline);
    }
  }

  private matTile(p: Painter, ox: number): void {
    p.rect(ox, 0, TILE, TILE, '#3d4a44');
    for (let y = 2; y < TILE; y += 3) p.hline(ox, y, TILE, '#33403a');
    p.rect(ox, 0, TILE, 2, PAL.brandRed);
    p.rect(ox, TILE - 2, TILE, 2, PAL.brandRed);
  }

  private glassDoorTile(p: Painter, ox: number): void {
    p.rect(ox, 0, TILE, TILE, PAL.glassFrame);
    p.rect(ox + 2, 2, TILE - 4, TILE - 4, PAL.glass);
    for (let i = 0; i < 8; i++) p.px(ox + 5 + i, 15 - i, PAL.glassLight);
    for (let i = 0; i < 4; i++) p.px(ox + 12 + i, 19 - i, PAL.glassLight);
    p.vline(ox + TILE - 1, 0, TILE, PAL.outline);
    p.hline(ox, TILE - 1, TILE, PAL.outline);
  }

  // --------------------------------------------------------------- produtos

  /** Desenha uma fileira de produtos apoiada em yBottom, entre x0 e x0+w. */
  private productRow(p: Painter, product: ProductId, x0: number, yBottom: number, w: number, seed: number): void {
    const r = seededRandom(seed);
    let x = x0;
    const o = PAL.outline;
    const draw: Record<ProductId, () => number> = {
      arroz: () => {
        p.box(x, yBottom - 9, 6, 9, '#f6f3ea', '#7f7a70');
        p.rect(x + 1, yBottom - 5, 4, 2, '#2f6fb5');
        p.px(x + 2, yBottom - 7, PAL.brandRed);
        return 7;
      },
      feijao: () => {
        p.box(x, yBottom - 8, 6, 8, '#4a2f25', o);
        p.rect(x + 1, yBottom - 5, 4, 2, '#e8d6a8');
        p.px(x + 3, yBottom - 7, PAL.brandRed);
        return 7;
      },
      oleo: () => {
        p.rect(x + 1, yBottom - 11, 2, 2, '#d94a3a');
        p.box(x, yBottom - 9, 4, 9, '#f2c230', '#a8800f');
        p.rect(x + 1, yBottom - 5, 2, 2, '#3a8a4a');
        p.px(x + 1, yBottom - 8, '#fff2b0');
        return 5;
      },
      macarrao: () => {
        p.box(x, yBottom - 7, 7, 7, '#2d5fa8', o);
        p.rect(x + 2, yBottom - 5, 3, 3, '#f6d36b');
        return 8;
      },
      refri: () => {
        const colors = ['#5a2a1e', '#3f9a4a', '#e8822a', '#c8372d'];
        const c = colors[Math.floor(r() * colors.length)];
        p.rect(x + 1, yBottom - 12, 2, 2, '#e8e8e8');
        p.box(x, yBottom - 10, 4, 10, c, o);
        p.rect(x + 1, yBottom - 6, 2, 2, '#f4f4f4');
        return 5;
      },
      sabao: () => {
        const c = r() > 0.35 ? '#2f7fd0' : '#e8822a';
        p.box(x, yBottom - 9, 7, 9, c, o);
        p.rect(x + 2, yBottom - 6, 3, 3, '#f4f4f4');
        p.px(x + 3, yBottom - 5, c);
        return 8;
      },
      papel: () => {
        p.box(x, yBottom - 8, 9, 8, '#f8f6f0', '#8f8a80');
        p.rect(x + 1, yBottom - 4, 7, 2, '#e88aa8');
        p.px(x + 3, yBottom - 7, '#d8d4ca');
        p.px(x + 6, yBottom - 7, '#d8d4ca');
        return 10;
      },
      cafe: () => {
        const c = r() > 0.4 ? '#b8322a' : '#3a2418';
        p.box(x, yBottom - 8, 6, 8, c, o);
        p.rect(x + 1, yBottom - 5, 4, 1, '#1a1a1a');
        p.px(x + 2, yBottom - 7, PAL.brandYellow);
        return 7;
      },
      biscoito: () => {
        const colors = ['#d45a9a', '#f0c43a', '#7a4ab0', '#6b3a20'];
        p.box(x, yBottom - 5, 8, 5, colors[Math.floor(r() * 4)], o);
        p.box(x, yBottom - 10, 8, 5, colors[Math.floor(r() * 4)], o);
        return 9;
      },
      enlatado: () => {
        const labels = ['#c8372d', '#3f9a4a', '#f0c43a'];
        p.box(x, yBottom - 7, 5, 7, '#a9b0b8', '#5c636b');
        p.rect(x + 1, yBottom - 5, 3, 3, labels[Math.floor(r() * 3)]);
        return 6;
      },
    };
    while (x < x0 + w - 4) {
      const step = draw[product]();
      x += step;
      if (x + step > x0 + w) break;
    }
  }

  private shelfFrame(p: Painter): void {
    const W = 48;
    const H = 44;
    p.rect(0, 0, W, H, PAL.outline);
    p.rect(1, 1, W - 2, H - 2, PAL.metal);
    p.rect(2, 3, W - 4, 35, '#a9b2bd');
    p.rect(1, 1, W - 2, 2, PAL.metalLight);
    // prateleiras
    for (const y of [13, 25, 37]) {
      p.rect(1, y, W - 2, 2, PAL.metalLight);
      p.hline(1, y + 2, W - 2, PAL.metalDark);
      p.hline(2, y + 1, W - 4, PAL.priceStrip);
      for (let x = 5; x < W - 4; x += 10) p.rect(x, y + 1, 3, 1, '#ffffff');
    }
    // rodapé
    p.rect(1, 40, W - 2, 3, '#6f7a87');
    p.vline(1, 3, 37, PAL.metalDark);
    p.vline(W - 2, 3, 37, PAL.metalDark);
  }

  private shelf(product: ProductId): void {
    makeTexture(this.scene, `shelf_${product}`, 48, 44, (p) => {
      this.shelfFrame(p);
      const seed = product.length * 97;
      this.productRow(p, product, 3, 13, 42, seed);
      this.productRow(p, product, 3, 25, 42, seed + 1);
      this.productRow(p, product, 3, 37, 42, seed + 2);
    });
  }

  private emptyShelf(): void {
    makeTexture(this.scene, 'shelf_empty', 48, 44, (p) => {
      this.shelfFrame(p);
      // poeira e etiqueta de "falta"
      p.px(10, 12, '#9aa3ad');
      p.px(30, 24, '#9aa3ad');
      p.px(31, 24, '#9aa3ad');
      p.px(18, 36, '#9aa3ad');
      p.rect(20, 26, 9, 5, PAL.brandRed);
      p.rect(21, 27, 7, 3, '#f4f4f4');
      p.hline(22, 28, 5, PAL.brandRed);
    });
  }

  // ---------------------------------------------------------------- caixas

  private cardboard(p: Painter, x: number, y: number, w: number, h: number): void {
    p.box(x, y, w, h, PAL.card, '#5c3d22');
    p.rect(x + 1, y + 1, w - 2, 2, PAL.cardLight);
    p.vline(x + Math.floor(w / 2), y + 1, h - 2, PAL.cardTape);
    p.vline(x + w - 2, y + 3, h - 4, PAL.cardDark);
  }

  private questBox(product: ProductId): void {
    const color = PRODUCTS[product].color;
    makeTexture(this.scene, `box_${product}`, 24, 30, (p) => {
      p.ellipse(12, 27, 11, 2, 'rgba(0,0,0,0.25)');
      this.cardboard(p, 1, 15, 22, 13);
      this.cardboard(p, 2, 3, 20, 13);
      // etiqueta colorida com o produto desenhado
      for (const [ly, lh] of [
        [6, 8],
        [18, 8],
      ] as const) {
        p.box(4, ly, 9, lh, '#f8f4e8', PAL.outline);
        p.rect(5, ly + 1, 7, 2, color);
      }
      this.productRow(p, product, 14, 13, 7, 3);
    });
  }

  private rack(): void {
    makeTexture(this.scene, 'rack', 48, 56, (p) => {
      const r = seededRandom(77);
      // caixas nas prateleiras
      for (const shelfY of [17, 35, 53]) {
        let x = 4;
        while (x < 42) {
          const w = 9 + Math.floor(r() * 6);
          const h = 9 + Math.floor(r() * 6);
          if (x + w > 44) break;
          this.cardboard(p, x, shelfY - h, w, h);
          x += w + 1;
        }
      }
      // estrutura azul/laranja
      p.rect(0, 0, 3, 56, PAL.rackBlueDark);
      p.rect(1, 0, 1, 56, PAL.rackBlue);
      p.rect(45, 0, 3, 56, PAL.rackBlueDark);
      p.rect(46, 0, 1, 56, PAL.rackBlue);
      for (const y of [17, 35, 53]) {
        p.rect(0, y, 48, 3, PAL.rackOrangeDark);
        p.hline(0, y, 48, PAL.rackOrange);
      }
    });
  }

  private pallet(): void {
    makeTexture(this.scene, 'pallet', 48, 36, (p) => {
      p.ellipse(24, 33, 23, 3, 'rgba(0,0,0,0.25)');
      p.rect(1, 30, 46, 5, PAL.woodDark);
      for (let x = 2; x < 46; x += 6) p.rect(x, 30, 4, 2, PAL.woodLight);
      p.rect(3, 32, 4, 3, PAL.outline);
      p.rect(22, 32, 4, 3, PAL.outline);
      p.rect(41, 32, 4, 3, PAL.outline);
      this.cardboard(p, 2, 17, 22, 13);
      this.cardboard(p, 24, 17, 22, 13);
      this.cardboard(p, 4, 4, 20, 13);
      this.cardboard(p, 24, 4, 20, 13);
      // filme plástico
      for (let y = 6; y < 30; y += 5) p.hline(2, y, 44, 'rgba(255,255,255,0.35)');
      p.vline(2, 4, 26, 'rgba(255,255,255,0.4)');
    });
  }

  // ------------------------------------------------------------ loja/decor

  private cart(): void {
    makeTexture(this.scene, 'cart', 24, 24, (p) => {
      const o = PAL.outline;
      p.ellipse(12, 22, 10, 2, 'rgba(0,0,0,0.22)');
      // cesto
      p.rect(3, 6, 18, 11, o);
      p.rect(4, 7, 16, 9, '#b8c0c8');
      for (let x = 6; x < 20; x += 3) p.vline(x, 7, 9, '#8d96a3');
      for (let y = 9; y < 16; y += 3) p.hline(4, y, 16, '#8d96a3');
      // alça vermelha
      p.rect(1, 3, 22, 3, o);
      p.rect(2, 4, 20, 1, PAL.brandRed);
      // rodas
      p.rect(5, 17, 1, 3, '#5c636b');
      p.rect(18, 17, 1, 3, '#5c636b');
      p.rect(4, 20, 3, 2, o);
      p.rect(17, 20, 3, 2, o);
    });
  }

  private checkout(n: string): void {
    makeTexture(this.scene, `checkout_${n}`, 72, 52, (p) => {
      const o = PAL.outline;
      p.ellipse(36, 50, 34, 2, 'rgba(0,0,0,0.25)');
      // poste com número do caixa
      p.rect(3, 2, 2, 30, '#5c636b');
      p.box(0, 0, 14, 11, PAL.brandRed, o);
      p.text(n, 5, 3, '#ffffff');
      // balcão
      p.rect(0, 26, 72, 24, o);
      p.rect(1, 27, 70, 22, '#d8cdb8');
      p.rect(1, 27, 70, 3, '#efe6d4');
      p.rect(1, 40, 70, 9, '#b9ab90');
      p.hline(1, 40, 70, '#a39478');
      // esteira
      p.rect(4, 30, 38, 7, '#2a2a2e');
      for (let x = 6; x < 42; x += 5) p.vline(x, 31, 5, '#3a3a40');
      // registradora
      p.box(48, 14, 20, 16, '#e6dcc6', o);
      p.box(51, 16, 14, 7, '#2e5a3a', o);
      p.rect(53, 18, 6, 1, '#8fe07a');
      p.rect(53, 20, 9, 1, '#8fe07a');
      p.rect(50, 25, 16, 3, '#c9bea6');
      for (let x = 51; x < 65; x += 3) p.px(x, 26, '#7d735f');
      // sacolas
      p.box(44, 33, 8, 6, '#f4f4f4', '#9a9a9a');
      p.box(56, 33, 8, 6, '#f4f4f4', '#9a9a9a');
    });
  }

  private coffee(): void {
    makeTexture(this.scene, 'coffee', 24, 42, (p) => {
      const o = PAL.outline;
      p.ellipse(12, 40, 11, 2, 'rgba(0,0,0,0.25)');
      // armário
      p.box(0, 22, 24, 18, PAL.wood, o);
      p.rect(1, 23, 22, 2, PAL.woodLight);
      p.vline(12, 25, 14, PAL.woodDark);
      p.px(10, 31, PAL.outline);
      p.px(14, 31, PAL.outline);
      // máquina
      p.box(4, 2, 16, 21, '#2e2a2a', o);
      p.rect(5, 3, 14, 3, PAL.brandRed);
      p.rect(7, 8, 10, 4, '#1a1a1a');
      p.px(8, 9, '#8fe07a');
      p.px(10, 9, '#8fe07a');
      p.rect(9, 14, 6, 6, '#141414');
      p.box(10, 16, 4, 4, '#f4f4f4', '#9a9a9a');
      // vapor
      p.px(11, 1, '#d8d8d8');
      p.px(13, 0, '#d8d8d8');
    });
  }

  /** Mesinha com garrafa térmica e copos para viagem. */
  private thermos(): void {
    makeTexture(this.scene, 'thermos', 24, 34, (p) => {
      const o = PAL.outline;
      p.ellipse(12, 32, 11, 2, 'rgba(0,0,0,0.25)');
      p.box(0, 18, 24, 14, PAL.wood, o);
      p.rect(1, 19, 22, 2, PAL.woodLight);
      p.vline(12, 21, 10, PAL.woodDark);
      // garrafa térmica
      p.box(3, 3, 8, 16, '#c8372d', o);
      p.rect(4, 4, 6, 2, '#e8e8e8');
      p.rect(5, 1, 4, 3, o);
      p.vline(5, 7, 10, '#e05a4e');
      // pilha de copos
      p.box(14, 11, 6, 8, '#f4f4f4', '#9a9a9a');
      p.hline(15, 14, 4, '#d8d8d8');
      p.box(15, 7, 4, 5, '#f4f4f4', '#9a9a9a');
    });
  }

  /** Pedestal com microfone do alto-falante da loja. */
  private micStand(): void {
    makeTexture(this.scene, 'micStand', 14, 34, (p) => {
      const o = PAL.outline;
      p.ellipse(7, 32, 6, 2, 'rgba(0,0,0,0.25)');
      p.rect(2, 30, 10, 2, o);
      p.rect(6, 9, 2, 22, '#5c636b');
      p.px(6, 9, '#8d96a3');
      // microfone
      p.box(4, 1, 6, 8, '#2b2b2e', o);
      p.rect(5, 2, 4, 3, '#6b6b72');
      p.px(5, 2, '#a9a9b0');
      p.px(7, 3, '#a9a9b0');
      // luz "no ar"
      p.rect(8, 12, 4, 3, o);
      p.rect(9, 13, 2, 1, PAL.brandRed);
    });
  }

  /** Estande do cartão da loja: mesa com toalha, cartões em leque e microfone de haste. */
  private cardBooth(): void {
    makeTexture(this.scene, 'cardBooth', 48, 46, (p) => {
      const o = PAL.outline;
      p.ellipse(24, 44, 23, 2, 'rgba(0,0,0,0.25)');
      // banner em pé atrás da mesa
      p.rect(38, 2, 2, 26, '#5c636b');
      p.box(30, 0, 18, 14, PAL.brandRed, o);
      p.text('SEM', 33, 2, PAL.brandYellow);
      p.text('ANUID', 30 + 1, 8, '#ffffff');
      // mesa com toalha
      p.box(0, 22, 48, 20, PAL.brandRed, o);
      p.rect(1, 23, 46, 3, '#e05a4e');
      p.rect(1, 34, 46, 2, PAL.brandYellow);
      p.text('CARTÃO', 12, 28, '#ffffff');
      // cartões em leque
      p.box(4, 17, 9, 6, '#2f6fb5', o);
      p.box(8, 16, 9, 6, PAL.brandYellow, o);
      p.box(12, 17, 9, 6, '#3a3a40', o);
      p.rect(13, 19, 3, 1, PAL.brandYellow);
      // panfletos
      p.box(24, 18, 7, 5, '#f4f4f4', '#9a9a9a');
      p.hline(25, 20, 5, '#c8c8c8');
      // microfone de haste
      p.rect(36, 16, 6, 2, '#5c636b');
      p.vline(41, 10, 7, '#5c636b');
      p.box(39, 6, 5, 5, '#2b2b2e', o);
      p.px(40, 7, '#a9a9b0');
    });
  }

  /** Placa pendurada no teto (fica por cima de tudo). */
  private hangSign(text: string): void {
    makeTexture(this.scene, `hang_${text}`, 72, 26, (p) => {
      p.vline(12, 0, 6, '#5c636b');
      p.vline(59, 0, 6, '#5c636b');
      p.box(0, 6, 72, 20, '#8a1e1e', PAL.outline);
      p.hline(1, 7, 70, 'rgba(255,255,255,0.3)');
      const w = p.textWidth(text, 2);
      p.text(text, Math.floor((72 - w) / 2), 10, '#ffffff', 2);
    });
  }

  /** Estante de pães encostada na parede da padaria. */
  private breadRack(): void {
    makeTexture(this.scene, 'breadRack', 48, 30, (p) => {
      const o = PAL.outline;
      p.box(0, 0, 48, 30, PAL.woodDark, o);
      p.rect(2, 2, 44, 26, '#5a3a22');
      for (const y of [12, 26]) {
        p.rect(1, y, 46, 2, PAL.woodLight);
        let x = 3;
        while (x < 42) {
          // pão francês: oval dourado com o corte no meio
          p.ellipse(x + 3, y - 3, 3, 2, '#d89a48');
          p.px(x + 2, y - 4, '#f2c27a');
          p.px(x + 3, y - 3, '#a8692a');
          x += 7;
        }
      }
    });
  }

  private glassCase(p: Painter, w: number): void {
    const o = PAL.outline;
    p.ellipse(w / 2, 42, w / 2 - 1, 2, 'rgba(0,0,0,0.25)');
    p.box(0, 24, w, 18, '#d8cdb8', o);
    p.rect(1, 25, w - 2, 2, '#efe6d4');
    p.rect(1, 36, w - 2, 5, '#b9ab90');
    // vidro
    p.box(0, 6, w, 20, 'rgba(190,225,235,0.55)', o);
    p.hline(1, 7, w - 2, 'rgba(255,255,255,0.7)');
    p.rect(1, 18, w - 2, 1, '#9aa4b0');
  }

  private bakeryCase(): void {
    makeTexture(this.scene, 'bakeryCase', 72, 44, (p) => {
      this.glassCase(p, 72);
      // pão de queijo e pão francês
      for (let x = 4; x < 66; x += 6) p.ellipse(x + 2, 15, 2, 2, x % 12 === 4 ? '#f0c060' : '#d89a48');
      for (let x = 5; x < 66; x += 7) p.ellipse(x + 2, 23, 3, 2, '#c98a3a');
      p.box(4, 28, 22, 7, '#fff8e6', PAL.outline);
      p.text('PAO', 6, 29, '#8a2a1e');
    });
  }

  private cakeCase(): void {
    makeTexture(this.scene, 'cakeCase', 72, 44, (p) => {
      this.glassCase(p, 72);
      const cake = (x: number, base: string, top: string) => {
        p.box(x, 10, 14, 8, base, PAL.outline);
        p.rect(x + 1, 11, 12, 2, top);
      };
      cake(4, '#f2b45a', '#6b3a20');
      cake(22, '#f4f1ea', '#d45a9a');
      cake(40, '#6b3a20', '#3a2418');
      for (let x = 58; x < 68; x += 5) p.ellipse(x, 22, 2, 2, '#f2c27a');
      p.box(4, 28, 26, 7, '#fff8e6', PAL.outline);
      p.text('BOLO', 6, 29, '#8a2a1e');
    });
  }

  /** Geladeira do açougue (atrás do balcão). */
  private meatFridge(): void {
    makeTexture(this.scene, 'meatFridge', 48, 40, (p) => {
      const o = PAL.outline;
      p.box(0, 0, 48, 40, '#dfe5ea', o);
      p.box(3, 3, 20, 32, '#b9d6e2', o);
      p.box(25, 3, 20, 32, '#b9d6e2', o);
      for (const x of [6, 28]) {
        p.rect(x, 8, 14, 5, '#c8504a');
        p.rect(x, 17, 14, 5, '#d8746a');
        p.rect(x, 26, 14, 5, '#b8403a');
      }
      p.vline(21, 14, 8, '#5c636b');
      p.vline(26, 14, 8, '#5c636b');
    });
  }

  private butcherCase(key: string, variant: number): void {
    makeTexture(this.scene, key, 72, 44, (p) => {
      this.glassCase(p, 72);
      const colors = variant === 1 ? ['#c8504a', '#d8746a', '#b8403a', '#e09088'] : ['#a83a34', '#d06a50', '#c8504a', '#e8a0a0'];
      for (let i = 0; i < 6; i++) {
        const x = 3 + i * 11;
        p.box(x, 11, 10, 6, '#f4f4f4', '#9a9a9a');
        p.rect(x + 1, 12, 8, 4, colors[i % 4]);
        p.px(x + 2, 13, '#f4e0d0');
      }
      p.box(4, 28, 34, 7, '#fff8e6', PAL.outline);
      p.text(variant === 1 ? 'OSSO' : 'CARNE', 6, 29, '#8a2a1e');
    });
  }

  /** Máquina de senha do açougue. */
  private ticketMachine(): void {
    makeTexture(this.scene, 'ticketMachine', 14, 32, (p) => {
      const o = PAL.outline;
      p.ellipse(7, 30, 6, 2, 'rgba(0,0,0,0.25)');
      p.rect(6, 12, 2, 18, '#5c636b');
      p.box(1, 0, 12, 13, PAL.brandRed, o);
      p.box(3, 2, 8, 5, '#1d2b22', o);
      p.rect(4, 4, 6, 1, '#f04a3a');
      p.rect(4, 9, 6, 3, '#f4f4f4');
    });
  }

  private boneIcon(): void {
    makeTexture(this.scene, 'icon_osso', 16, 16, (p) => {
      const o = PAL.outline;
      const draw = (c: string, d: number) => {
        p.rect(4 - d, 7 - d, 8 + d * 2, 2 + d * 2, c);
        p.rect(2 - d, 5 - d, 3 + d * 2, 3 + d * 2, c);
        p.rect(2 - d, 8 - d, 3 + d * 2, 3 + d * 2, c);
        p.rect(11 - d, 5 - d, 3 + d * 2, 3 + d * 2, c);
        p.rect(11 - d, 8 - d, 3 + d * 2, 3 + d * 2, c);
      };
      draw(o, 1);
      draw('#f4ecd8', 0);
      p.hline(5, 7, 6, '#ffffff');
    });
  }

  /** Cesto aramado de pelúcias (com um sapinho bem à vista). */
  private toyBin(): void {
    makeTexture(this.scene, 'toyBin', 24, 30, (p) => {
      const o = PAL.outline;
      p.ellipse(12, 28, 11, 2, 'rgba(0,0,0,0.25)');
      // pelúcias saindo do cesto
      p.ellipse(7, 11, 5, 4, '#c98a5a');
      p.px(5, 10, o);
      p.px(8, 10, o);
      p.ellipse(16, 10, 5, 4, '#6ab04c');
      p.rect(13, 7, 2, 2, '#f4f4f4');
      p.rect(17, 7, 2, 2, '#f4f4f4');
      p.px(13, 7, o);
      p.px(18, 7, o);
      p.hline(14, 12, 4, '#3a7a2a');
      p.ellipse(11, 14, 4, 3, '#e88aa8');
      // cesto aramado
      p.box(1, 13, 22, 14, '#b8c0c8', o);
      for (let x = 4; x < 22; x += 3) p.vline(x, 14, 12, '#8d96a3');
      for (let y = 16; y < 26; y += 3) p.hline(2, y, 20, '#8d96a3');
      p.box(3, 18, 18, 6, PAL.brandYellow, o);
      p.text('R$3', 6, 19, PAL.brandRedDark);
    });
  }

  /** Caixa de achados e perdidos do estoque. */
  private lostFound(): void {
    makeTexture(this.scene, 'lostFound', 24, 30, (p) => {
      p.ellipse(12, 28, 11, 2, 'rgba(0,0,0,0.25)');
      this.cardboard(p, 1, 8, 22, 19);
      // abas abertas
      p.rect(0, 5, 8, 4, PAL.cardLight);
      p.rect(16, 5, 8, 4, PAL.cardLight);
      p.vline(1, 6, 3, PAL.cardDark);
      // guarda-chuva saindo
      p.vline(8, 1, 8, '#2b2b2e');
      p.rect(5, 1, 7, 2, '#2f6fb5');
      p.box(3, 14, 18, 8, '#f8f4e8', PAL.outline);
      p.text('ACHAD', 4, 16, PAL.brandRedDark);
    });
  }

  private cigarIcon(): void {
    makeTexture(this.scene, 'icon_cigarro', 16, 16, (p) => {
      const o = PAL.outline;
      p.box(3, 3, 10, 12, '#f4f4f4', o);
      p.rect(4, 4, 8, 4, PAL.brandRed);
      p.rect(4, 11, 8, 1, '#c8c8c8');
      // cigarros saindo do maço
      p.rect(5, 1, 2, 3, '#f8f4e8');
      p.rect(5, 1, 2, 1, '#e08a3a');
      p.rect(8, 0, 2, 4, '#f8f4e8');
      p.rect(8, 0, 2, 1, '#e08a3a');
    });
  }

  private frogIcon(): void {
    makeTexture(this.scene, 'icon_sapo', 16, 16, (p) => {
      const o = PAL.outline;
      p.ellipse(8, 10, 6, 4, o);
      p.ellipse(8, 10, 5, 3, '#6ab04c');
      p.ellipse(4, 5, 2, 2, o);
      p.ellipse(12, 5, 2, 2, o);
      p.rect(3, 4, 2, 2, '#f4f4f4');
      p.rect(11, 4, 2, 2, '#f4f4f4');
      p.px(4, 5, o);
      p.px(11, 5, o);
      p.hline(6, 11, 4, '#3a7a2a');
      p.rect(3, 13, 3, 1, '#3a7a2a');
      p.rect(10, 13, 3, 1, '#3a7a2a');
    });
  }

  private weedIcon(): void {
    makeTexture(this.scene, 'icon_maconha', 16, 16, (p) => {
      const o = PAL.outline;
      // saquinho com folhinha
      p.box(2, 5, 12, 10, 'rgba(230,240,230,0.9)', o);
      p.hline(2, 7, 12, '#9a9a9a');
      const leaf = '#4a9a3a';
      p.vline(8, 8, 6, '#2f6a24');
      p.rect(7, 9, 3, 2, leaf);
      p.rect(5, 10, 2, 2, leaf);
      p.rect(10, 10, 2, 2, leaf);
      p.rect(4, 12, 2, 1, leaf);
      p.rect(11, 12, 2, 1, leaf);
      p.px(8, 8, leaf);
    });
  }

  /** Prateleira de papelaria (cadernos, sketchbooks, lápis). */
  private stationeryRack(): void {
    makeTexture(this.scene, 'stationeryRack', 48, 40, (p) => {
      const o = PAL.outline;
      p.ellipse(24, 38, 23, 2, 'rgba(0,0,0,0.25)');
      p.box(0, 4, 48, 34, PAL.metal, o);
      p.rect(2, 6, 44, 30, '#a9b2bd');
      for (const y of [18, 33]) p.rect(1, y, 46, 2, PAL.metalLight);
      // cadernos coloridos
      const colors = ['#2f6fb5', '#c8372d', '#3f9a4a', '#f0c43a', '#7a4ab0'];
      for (let i = 0; i < 6; i++) p.box(3 + i * 7, 8, 6, 10, colors[i % colors.length], o);
      // sketchbooks pretos + lápis
      for (let i = 0; i < 3; i++) p.box(3 + i * 9, 23, 8, 10, '#2b2b2e', o);
      p.rect(31, 24, 2, 9, '#f0c43a');
      p.rect(34, 24, 2, 9, '#c8372d');
      p.rect(37, 24, 2, 9, '#2f6fb5');
      p.rect(40, 24, 2, 9, '#3f9a4a');
      p.box(0, 0, 30, 7, PAL.brandYellow, o);
      p.text('PAPEL', 3, 1, PAL.brandRedDark);
    });
  }

  /** Expositor com a guitarra preta (corpo single-cut, ferragens cromadas). */
  private guitarStand(): void {
    makeTexture(this.scene, 'guitarStand', 24, 42, (p) => {
      const o = PAL.outline;
      p.ellipse(12, 40, 9, 2, 'rgba(0,0,0,0.25)');
      // suporte
      p.rect(11, 30, 2, 9, '#5c636b');
      p.rect(6, 38, 12, 2, o);
      // braço e mão
      p.rect(11, 3, 3, 16, '#3a2418');
      p.box(10, 0, 5, 5, '#1a1a1a', o);
      p.px(9, 1, '#d8d8d8');
      p.px(15, 1, '#d8d8d8');
      p.px(9, 3, '#d8d8d8');
      p.px(15, 3, '#d8d8d8');
      for (let y = 6; y < 18; y += 3) p.px(12, y, '#c8c8c8');
      // corpo preto single-cut
      p.ellipse(12, 26, 7, 8, o);
      p.ellipse(12, 26, 6, 7, '#1a1a1e');
      p.rect(14, 18, 4, 4, '#1a1a1e');
      p.px(17, 18, o);
      p.ellipse(10, 24, 2, 2, '#2e2e34');
      // captadores e ponte cromados
      p.rect(10, 22, 5, 2, '#2b2b2b');
      p.rect(10, 26, 5, 2, '#2b2b2b');
      p.rect(10, 29, 5, 1, '#d8d8d8');
      p.px(15, 31, '#d8c070');
      p.px(16, 29, '#d8c070');
      // etiqueta de preço
      p.box(15, 33, 9, 5, PAL.brandYellow, o);
    });
  }

  private sketchIcon(): void {
    makeTexture(this.scene, 'icon_sketchbook', 16, 16, (p) => {
      const o = PAL.outline;
      p.box(2, 2, 12, 13, '#2b2b2e', o);
      for (let y = 3; y < 15; y += 2) p.px(2, y, '#d8d8d8');
      p.rect(5, 5, 7, 6, '#f8f4e8');
      p.hline(6, 7, 4, '#c8504a');
      p.hline(6, 9, 3, '#2f6fb5');
      p.rect(12, 9, 1, 6, '#f0c43a');
    });
  }

  private guitarIcon(): void {
    makeTexture(this.scene, 'icon_guitarra', 16, 16, (p) => {
      const o = PAL.outline;
      // braço na diagonal
      for (let i = 0; i < 7; i++) p.rect(8 + i, 7 - i, 2, 2, '#3a2418');
      p.box(13, 0, 3, 3, '#1a1a1a', o);
      // corpo
      p.ellipse(6, 11, 5, 4, o);
      p.ellipse(6, 11, 4, 3, '#1a1a1e');
      p.rect(5, 10, 3, 1, '#d8d8d8');
      p.rect(4, 12, 3, 1, '#d8d8d8');
      p.px(9, 13, '#d8c070');
    });
  }

  /** Banca de frutas com caixotes (kiwi em destaque). */
  private fruitStand(): void {
    makeTexture(this.scene, 'fruitStand', 48, 34, (p) => {
      const o = PAL.outline;
      p.ellipse(24, 32, 23, 2, 'rgba(0,0,0,0.25)');
      p.box(0, 12, 48, 19, PAL.wood, o);
      p.rect(1, 13, 46, 2, PAL.woodLight);
      for (let x = 1; x < 47; x += 16) p.vline(x + 15, 13, 17, PAL.woodDark);
      // kiwis
      for (let i = 0; i < 6; i++) p.ellipse(4 + (i % 3) * 4, 9 + Math.floor(i / 3) * 3, 2, 2, '#7a5a2a');
      p.ellipse(9, 8, 2, 2, '#6ab04c');
      p.px(9, 8, '#f4f0c0');
      // laranjas
      for (let i = 0; i < 6; i++) p.ellipse(20 + (i % 3) * 4, 9 + Math.floor(i / 3) * 3, 2, 2, '#f08a2a');
      // maçãs
      for (let i = 0; i < 6; i++) p.ellipse(36 + (i % 3) * 4, 9 + Math.floor(i / 3) * 3, 2, 2, '#c8372d');
      p.box(3, 19, 13, 7, '#fff8e6', o);
      p.text('KIWI', 4, 20, '#3a7a2a');
    });
  }

  /** Expositor sem a guitarra (com papel de "vendida"). */
  private guitarStandEmpty(): void {
    makeTexture(this.scene, 'guitarStand_empty', 24, 42, (p) => {
      const o = PAL.outline;
      p.ellipse(12, 40, 9, 2, 'rgba(0,0,0,0.25)');
      p.rect(11, 20, 2, 19, '#5c636b');
      p.rect(6, 38, 12, 2, o);
      // garfo vazio do suporte
      p.rect(8, 27, 8, 2, '#5c636b');
      p.rect(8, 23, 2, 5, '#5c636b');
      p.rect(14, 23, 2, 5, '#5c636b');
      p.rect(11, 12, 2, 9, '#5c636b');
      p.rect(9, 11, 6, 2, '#5c636b');
      // plaquinha de vendida
      p.box(3, 30, 18, 7, '#f8f4e8', o);
      p.text('VEND', 4, 31, PAL.brandRed);
    });
  }

  /** Sapinho de pelúcia "Oferta" (fica ao lado da placa da Bruna). */
  private frogPlush(): void {
    makeTexture(this.scene, 'frogPlush', 14, 12, (p) => {
      const o = PAL.outline;
      p.ellipse(7, 10, 6, 2, 'rgba(0,0,0,0.25)');
      p.ellipse(7, 7, 6, 4, o);
      p.ellipse(7, 7, 5, 3, '#6ab04c');
      p.ellipse(3, 3, 2, 2, o);
      p.ellipse(11, 3, 2, 2, o);
      p.rect(2, 2, 2, 2, '#f4f4f4');
      p.rect(10, 2, 2, 2, '#f4f4f4');
      p.px(3, 3, o);
      p.px(10, 3, o);
      p.hline(5, 8, 4, '#3a7a2a');
      p.px(4, 9, '#e88aa8');
      p.px(10, 9, '#e88aa8');
    });
  }

  /** Piso de tábuas da sala de descanso. */
  private woodFloorTile(p: Painter, ox: number): void {
    const boards = ['#b07a4a', '#a8723f', '#b8834f'];
    for (let i = 0; i < 4; i++) {
      p.rect(ox, i * 6, TILE, 6, boards[i % 3]);
      p.hline(ox, i * 6 + 5, TILE, '#8a5a30');
      p.hline(ox, i * 6, TILE, '#c99560');
      const seam = (i * 9) % TILE;
      p.vline(ox + seam, i * 6, 5, '#8a5a30');
      p.px(ox + ((seam + 11) % TILE), i * 6 + 2, '#9a6838');
    }
  }

  /** Móveis da sala de descanso. */
  private breakRoom(): void {
    const o = PAL.outline;
    // mesa de pôquer redonda com feltro verde e quatro cadeiras
    makeTexture(this.scene, 'pokerTable', 80, 62, (p) => {
      const chair = (x: number, y: number) => {
        p.box(x, y, 14, 12, '#7a3a2a', o);
        p.rect(x + 2, y + 2, 10, 3, '#9a4a36');
      };
      chair(33, 0); // fundo
      chair(0, 22); // esquerda
      chair(66, 22); // direita
      p.ellipse(40, 58, 34, 4, 'rgba(0,0,0,0.25)');
      p.ellipse(40, 32, 34, 22, o);
      p.ellipse(40, 31, 33, 21, '#7a4a2a');
      p.ellipse(40, 30, 29, 17, '#2f7a4a');
      p.ellipse(40, 29, 25, 13, '#3a8a56');
      // fichas e cartas sobre a mesa
      for (const [x, y, c] of [
        [24, 26, '#c8372d'],
        [26, 24, '#f4f4f4'],
        [54, 30, '#2f6fb5'],
        [56, 28, '#f0c43a'],
      ] as const) {
        p.box(x, y, 5, 3, c, o);
      }
      p.box(35, 24, 6, 8, '#f4f4f4', o);
      p.box(41, 25, 6, 8, '#f4f4f4', o);
      p.px(37, 27, '#c8372d');
      p.px(43, 28, '#2a1a12');
      chair(33, 48); // frente
    });
    // sofá de três lugares
    makeTexture(this.scene, 'sofa', 72, 30, (p) => {
      p.ellipse(36, 28, 34, 2, 'rgba(0,0,0,0.25)');
      p.box(0, 0, 72, 16, '#5a6f8a', o);
      p.rect(2, 2, 68, 4, '#6a82a0');
      p.box(0, 10, 72, 18, '#4a5d78', o);
      for (const x of [4, 26, 48]) {
        p.box(x, 12, 20, 10, '#5a6f8a', o);
        p.hline(x + 1, 13, 18, '#6a82a0');
      }
      p.box(0, 8, 6, 20, '#4a5d78', o);
      p.box(66, 8, 6, 20, '#4a5d78', o);
      // almofada com coração
      p.box(52, 4, 12, 10, '#e8b0c0', o);
      p.px(56, 7, '#c8375a');
      p.px(59, 7, '#c8375a');
      p.rect(56, 8, 4, 1, '#c8375a');
      p.rect(57, 9, 2, 1, '#c8375a');
    });
    // armários dos funcionários
    makeTexture(this.scene, 'lockers', 72, 44, (p) => {
      p.ellipse(36, 42, 34, 2, 'rgba(0,0,0,0.25)');
      const colors = ['#8a9aa8', '#7a8a98', '#8a9aa8'];
      colors.forEach((c, i) => {
        const x = i * 24;
        p.box(x, 0, 24, 42, c, o);
        p.rect(x + 2, 2, 20, 2, '#a8b8c4');
        for (let y = 6; y < 14; y += 2) p.hline(x + 6, y, 12, '#5a6a78');
        p.box(x + 17, 20, 3, 6, '#d8d0b0', o);
        p.box(x + 6, 30, 12, 6, '#f4ecd0', o);
      });
      // armário da Vivi
      p.text('VIVI', 7, 31, '#3b2416');
      p.text('ANA', 31, 31, '#3b2416');
      p.text('DOR', 55, 31, '#3b2416');
    });
    makeTexture(this.scene, 'plant', 20, 32, (p) => {
      p.ellipse(10, 30, 8, 2, 'rgba(0,0,0,0.25)');
      p.box(4, 20, 12, 10, '#b5653a', o);
      p.rect(5, 21, 10, 2, '#c97a4a');
      const leaf = '#3f8a4a';
      p.ellipse(10, 12, 7, 8, o);
      p.ellipse(10, 12, 6, 7, leaf);
      p.ellipse(5, 16, 4, 4, o);
      p.ellipse(5, 16, 3, 3, '#4fa05a');
      p.ellipse(15, 15, 4, 4, o);
      p.ellipse(15, 15, 3, 3, '#4fa05a');
      p.px(9, 8, '#6ab86a');
      p.px(11, 10, '#6ab86a');
    });
    makeTexture(this.scene, 'waterCooler', 20, 40, (p) => {
      p.ellipse(10, 38, 8, 2, 'rgba(0,0,0,0.25)');
      p.box(3, 18, 14, 20, '#e8e8e8', o);
      p.rect(4, 19, 12, 2, '#ffffff');
      p.box(5, 24, 4, 3, '#2f6fb5', o);
      p.box(11, 24, 4, 3, '#c8372d', o);
      p.box(4, 0, 12, 18, '#9ac8e8', o);
      p.rect(6, 2, 3, 12, '#c8e4f4');
      p.rect(8, 16, 4, 2, '#5a8ab0');
    });
  }

  /** Prateleira de canecas (utilidades). */
  private mugShelf(): void {
    makeTexture(this.scene, 'mugShelf', 48, 36, (p) => {
      const o = PAL.outline;
      p.ellipse(24, 34, 23, 2, 'rgba(0,0,0,0.25)');
      p.box(0, 4, 48, 30, PAL.wood, o);
      p.rect(2, 6, 44, 26, PAL.woodDark);
      for (const y of [18, 31]) p.rect(1, y, 46, 2, PAL.woodLight);
      const mug = (x: number, y: number, c: string) => {
        p.box(x, y - 8, 7, 8, c, o);
        p.rect(x + 7, y - 6, 2, 4, o);
        p.px(x + 7, y - 5, c);
        p.hline(x + 1, y - 7, 5, 'rgba(255,255,255,0.5)');
      };
      const colors = ['#f4f4f4', '#c8372d', '#f4f4f4', '#2f6fb5', '#f4f4f4'];
      colors.forEach((c, i) => mug(3 + i * 9, 18, c));
      colors.reverse().forEach((c, i) => mug(3 + i * 9, 31, c));
      p.box(0, 0, 32, 7, PAL.brandYellow, o);
      p.text('CANECA', 3, 1, PAL.brandRedDark);
    });
  }

  private mugIcon(): void {
    makeTexture(this.scene, 'icon_caneca', 16, 16, (p) => {
      const o = PAL.outline;
      p.box(2, 3, 10, 12, '#f4f4f4', o);
      p.rect(12, 5, 3, 7, o);
      p.rect(12, 7, 2, 3, '#f4f4f4');
      p.rect(3, 4, 8, 1, '#ffffff');
      p.rect(3, 11, 8, 2, '#c8372d');
      p.px(6, 7, o);
      p.px(8, 7, o);
    });
  }

  /** Geladeira do estoque e o papelão da soneca do Tito. */
  private titoNapArt(): void {
    const o = PAL.outline;
    makeTexture(this.scene, 'stockFridge', 24, 50, (p) => {
      p.ellipse(12, 48, 11, 2, 'rgba(0,0,0,0.25)');
      p.box(1, 0, 22, 48, '#e8eef2', o);
      p.rect(2, 1, 20, 2, '#ffffff');
      p.hline(2, 17, 20, o);
      p.rect(18, 6, 2, 8, '#9aa8b4');
      p.rect(18, 21, 2, 14, '#9aa8b4');
      // ímãs e um bilhete
      p.rect(5, 22, 7, 8, '#fff2a0');
      p.hline(6, 24, 5, '#b08a3a');
      p.hline(6, 26, 4, '#b08a3a');
      p.rect(8, 21, 2, 2, '#c8372d');
      p.rect(5, 6, 3, 3, '#3f7fbf');
      p.rect(10, 8, 3, 3, '#3f9a4a');
      p.rect(2, 46, 20, 2, '#9aa8b4');
    });
    makeTexture(this.scene, 'cardboard', 72, 22, (p) => {
      p.box(2, 3, 68, 17, '#c49a5a', o);
      p.rect(3, 4, 66, 3, '#d8b070');
      p.vline(24, 4, 15, '#a07a40');
      p.vline(48, 4, 15, '#a07a40');
      p.rect(52, 9, 12, 6, '#a07a40');
      p.text('FRAGIL', 8, 11, '#8a5a2a');
    });
  }

  /** Buquê (ícone) e balde de flores da banca. */
  private bouquetArt(): void {
    const o = PAL.outline;
    const flowers = ['#e8436a', '#f0c43a', '#f4f0e8', '#c86ad8', '#ff8a5a'];
    makeTexture(this.scene, 'icon_buque', 16, 16, (p) => {
      p.rect(6, 9, 4, 6, o);
      p.rect(7, 9, 2, 6, '#3f8a4a');
      p.rect(4, 11, 8, 3, o);
      p.rect(5, 11, 6, 2, '#f4dfb0');
      p.rect(7, 12, 2, 1, '#e8436a');
      [
        [5, 4],
        [9, 3],
        [11, 6],
        [3, 7],
        [7, 7],
      ].forEach(([x, y], i) => {
        p.rect(x - 1, y - 1, 4, 4, o);
        p.rect(x, y, 2, 2, flowers[i]);
      });
    });
    makeTexture(this.scene, 'flowerBucket', 22, 34, (p) => {
      p.ellipse(11, 32, 9, 2, 'rgba(0,0,0,0.25)');
      p.box(4, 18, 14, 13, '#8a9aa8', o);
      p.rect(5, 19, 12, 2, '#a8b8c4');
      p.box(6, 24, 10, 5, '#fff8e6', o);
      // coraçãozinho na etiqueta
      p.rect(9, 25, 1, 1, '#c8372d');
      p.rect(12, 25, 1, 1, '#c8372d');
      p.rect(9, 26, 4, 1, '#c8372d');
      p.rect(10, 27, 2, 1, '#c8372d');
      for (let i = 0; i < 7; i++) {
        const x = 3 + i * 2.6;
        const y = 4 + ((i * 5) % 7);
        p.rect(Math.round(x) + 1, y + 3, 1, 18 - y, '#3f8a4a');
        p.rect(Math.round(x) - 1, y - 1, 5, 5, o);
        p.rect(Math.round(x), y, 3, 3, flowers[i % flowers.length]);
      }
    });
  }

  private kiwiIcon(): void {
    makeTexture(this.scene, 'icon_kiwi', 16, 16, (p) => {
      const o = PAL.outline;
      p.ellipse(6, 9, 5, 5, o);
      p.ellipse(6, 9, 4, 4, '#7a5a2a');
      p.ellipse(10, 8, 5, 5, o);
      p.ellipse(10, 8, 4, 4, '#6ab04c');
      p.ellipse(10, 8, 2, 2, '#b8e07a');
      p.rect(10, 8, 1, 1, '#f4f0c0');
      p.px(8, 7, o);
      p.px(12, 9, o);
      p.px(9, 10, o);
      p.px(11, 6, o);
    });
  }

  private cafeIcon(): void {
    makeTexture(this.scene, 'icon_cafe', 16, 16, (p) => {
      const o = PAL.outline;
      p.rect(3, 4, 10, 11, o);
      p.rect(4, 5, 8, 9, '#f4f4f4');
      p.rect(4, 8, 8, 3, '#b8322a');
      p.rect(2, 2, 12, 3, o);
      p.rect(3, 3, 10, 1, '#5a3a22');
      p.px(6, 0, '#d8d8d8');
      p.px(9, 1, '#d8d8d8');
    });
  }

  private heartIcons(): void {
    const shape = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
    const draw = (p: Painter, fill: string, shine: boolean) => {
      shape.forEach((row, y) => {
        [...row].forEach((c, x) => {
          if (c === '1') p.px(x + 1, y + 1, fill);
        });
      });
      // contorno
      const solid = (x: number, y: number) => shape[y - 1]?.[x - 1] === '1';
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 9; x++) {
          if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) {
            p.px(x, y, PAL.outline);
          }
        }
      }
      if (shine) {
        p.px(2, 2, '#ffd0dc');
        p.px(3, 2, '#ffd0dc');
      }
    };
    makeTexture(this.scene, 'icon_heart', 9, 8, (p) => draw(p, '#e8436a', true));
    makeTexture(this.scene, 'icon_heart_empty', 9, 8, (p) => draw(p, '#c9b08a', false));
  }

  private wetSign(): void {
    makeTexture(this.scene, 'wetSign', 16, 24, (p) => {
      const o = PAL.outline;
      p.ellipse(8, 22, 7, 2, 'rgba(0,0,0,0.25)');
      p.rect(3, 2, 10, 20, o);
      p.rect(4, 3, 8, 18, PAL.brandYellow);
      p.rect(7, 6, 2, 7, o);
      p.rect(7, 15, 2, 2, o);
      p.rect(2, 21, 2, 2, o);
      p.rect(12, 21, 2, 2, o);
    });
  }

  private canPyramid(): void {
    makeTexture(this.scene, 'canPyramid', 48, 44, (p) => {
      p.ellipse(24, 41, 23, 2, 'rgba(0,0,0,0.25)');
      const can = (x: number, y: number) => {
        p.box(x, y, 7, 8, '#cfd5db', '#5c636b');
        p.rect(x + 1, y + 2, 5, 4, '#f0c43a');
        p.rect(x + 2, y + 3, 3, 2, '#3f9a4a');
      };
      const rows = [5, 4, 3, 2, 1];
      rows.forEach((count, i) => {
        const y = 33 - i * 8;
        const startX = 24 - (count * 8) / 2;
        for (let c = 0; c < count; c++) can(startX + c * 8, y);
      });
      p.box(14, 41 - 4, 20, 6, PAL.brandRed, PAL.outline);
      p.text('MILHO', 15, 37, '#ffffff');
    });
  }

  private promo(): void {
    makeTexture(this.scene, 'promo', 28, 44, (p) => {
      const o = PAL.outline;
      p.ellipse(14, 42, 9, 2, 'rgba(0,0,0,0.25)');
      p.rect(13, 14, 2, 27, '#5c636b');
      p.rect(9, 40, 10, 2, o);
      p.box(0, 0, 28, 16, PAL.brandYellow, o);
      p.rect(1, 1, 26, 3, PAL.brandRed);
      p.text('OFERTA', 3, 6, PAL.brandRedDark);
      p.text('!!!', 9, 11 - 0, PAL.brandRedDark);
    });
  }

  private managerDoor(): void {
    makeTexture(this.scene, 'managerDoor', 24, 24, (p) => {
      const o = PAL.outline;
      p.rect(2, 0, 20, 24, o);
      p.rect(3, 1, 18, 23, PAL.woodDark);
      p.rect(5, 3, 14, 8, PAL.wood);
      p.rect(5, 13, 14, 9, PAL.wood);
      p.rect(17, 13, 2, 2, PAL.brandYellow);
      p.box(6, 4, 12, 6, '#f4f4f4', o);
      p.text('GER', 7, 5, PAL.outline);
    });
  }

  private noticeBoard(): void {
    makeTexture(this.scene, 'noticeBoard', 24, 18, (p) => {
      p.box(0, 0, 24, 16, '#c49a6c', PAL.outline);
      p.rect(2, 2, 6, 7, '#f4f4f4');
      p.rect(10, 3, 6, 5, '#f7e27a');
      p.rect(17, 2, 5, 8, '#f4f4f4');
      p.rect(4, 10, 8, 4, '#a7d8f0');
      p.px(5, 2, PAL.brandRed);
      p.px(13, 3, PAL.brandRed);
      p.px(19, 2, '#2f6fb5');
      p.hline(3, 4, 4, '#9a9a9a');
      p.hline(3, 6, 3, '#9a9a9a');
    });
  }

  private timeClock(): void {
    makeTexture(this.scene, 'timeClock', 14, 18, (p) => {
      p.box(0, 0, 14, 18, '#8d96a3', PAL.outline);
      p.rect(2, 2, 10, 5, '#1d2b22');
      p.rect(3, 4, 6, 1, '#8fe07a');
      p.rect(4, 10, 6, 5, '#5c636b');
      p.hline(5, 12, 4, '#2b2b2b');
    });
  }

  private wallClock(): void {
    makeTexture(this.scene, 'wallClock', 14, 14, (p) => {
      p.ellipse(7, 7, 6, 6, PAL.outline);
      p.ellipse(7, 7, 5, 5, '#f4f4f4');
      p.vline(7, 3, 4, PAL.outline);
      p.hline(7, 7, 3, PAL.brandRed);
    });
  }

  private banner(text: string, bg: string, fg: string): void {
    const key = `banner_${text}`;
    makeTexture(this.scene, key, 72, 18, (p) => {
      p.box(0, 0, 72, 18, bg, PAL.outline);
      p.hline(1, 1, 70, 'rgba(255,255,255,0.35)');
      const w = p.textWidth(text, 2);
      p.text(text, Math.floor((72 - w) / 2), 5, fg, 2);
    });
  }

  private stockSign(): void {
    makeTexture(this.scene, 'stockSign', 40, 11, (p) => {
      p.box(0, 0, 40, 11, '#2f5d8a', PAL.outline);
      const w = p.textWidth('ESTOQUE');
      p.text('ESTOQUE', Math.floor((40 - w) / 2), 3, '#ffffff');
    });
  }

  // ------------------------------------------------------------- efeitos/UI

  private shadow(): void {
    makeTexture(this.scene, 'shadow', 18, 6, (p) => {
      p.ellipse(9, 3, 8, 2, 'rgba(0,0,0,0.28)');
    });
  }

  private interactKey(): void {
    makeTexture(this.scene, 'ui_key_e', 13, 15, (p) => {
      p.rect(1, 0, 11, 12, PAL.ui.frameDark);
      p.rect(0, 1, 13, 10, PAL.ui.frameDark);
      p.rect(1, 1, 11, 10, PAL.ui.paper);
      p.hline(1, 10, 11, PAL.ui.paperDark);
      p.text('E', 5, 3, PAL.ui.frameDark);
      p.rect(5, 12, 3, 1, PAL.ui.frameDark);
      p.px(6, 13, PAL.ui.frameDark);
    });
  }

  private questArrow(): void {
    makeTexture(this.scene, 'ui_arrow', 11, 9, (p) => {
      const o = PAL.outline;
      for (let y = 0; y < 6; y++) {
        const half = 5 - y;
        p.rect(5 - half - 1 < 0 ? 0 : 5 - half - 1, y, half * 2 + 3 > 11 ? 11 : half * 2 + 3, 1, o);
      }
      for (let y = 1; y < 5; y++) {
        const half = 4 - y;
        p.rect(5 - half, y, half * 2 + 1, 1, PAL.ui.yellow);
      }
      p.rect(4, 6, 3, 1, o);
      p.px(5, 7, o);
    });
  }

  private sparkle(): void {
    makeTexture(this.scene, 'sparkle', 5, 5, (p) => {
      p.px(2, 0, '#fff7c2');
      p.rect(0, 2, 5, 1, '#fff7c2');
      p.px(2, 4, '#fff7c2');
      p.px(2, 1, '#ffffff');
      p.px(2, 3, '#ffffff');
      p.px(2, 2, '#ffffff');
    });
  }

  private listIcon(): void {
    makeTexture(this.scene, 'icon_lista', 16, 16, (p) => {
      p.box(2, 1, 12, 14, '#f8f4e8', PAL.outline);
      p.rect(3, 2, 10, 2, PAL.brandRed);
      for (const y of [6, 8, 10, 12]) {
        p.px(4, y, PAL.outline);
        p.hline(6, y, 6, '#7a7a8a');
      }
    });
  }

  private boxIcon(product: ProductId): void {
    makeTexture(this.scene, `icon_caixa_${product}`, 16, 16, (p) => {
      this.cardboard(p, 1, 3, 14, 12);
      p.box(3, 7, 7, 6, '#f8f4e8', PAL.outline);
      p.rect(4, 8, 5, 2, PRODUCTS[product].color);
    });
  }

  private phoneIcon(): void {
    makeTexture(this.scene, 'icon_phone', 10, 14, (p) => {
      p.rect(0, 0, 10, 14, PAL.outline);
      p.rect(1, 1, 8, 12, '#2a2a30');
      p.rect(2, 2, 6, 8, '#7ad08a');
      p.rect(3, 3, 4, 1, '#f8f4e8');
      p.rect(3, 5, 3, 1, '#f8f4e8');
      p.rect(4, 11, 2, 1, '#8a8a92');
    });
  }

  private coinIcon(): void {
    makeTexture(this.scene, 'icon_coin', 12, 12, (p) => {
      p.ellipse(6, 6, 5, 5, PAL.outline);
      p.ellipse(6, 6, 4, 4, '#f0c43a');
      p.ellipse(5, 5, 2, 2, '#fbe48a');
      p.text('$', 5, 4, '#a8761a');
    });
  }

  private boltIcon(): void {
    makeTexture(this.scene, 'icon_bolt', 10, 14, (p) => {
      const o = PAL.outline;
      const pts = [
        [5, 0, 4],
        [4, 1, 4],
        [3, 2, 4],
        [2, 3, 4],
        [1, 4, 4],
        [1, 5, 7],
        [4, 6, 4],
        [4, 7, 3],
        [3, 8, 3],
        [3, 9, 2],
        [2, 10, 2],
        [2, 11, 1],
      ];
      pts.forEach(([x, y, w]) => p.rect(x - 1, y, w + 2, 1, o));
      pts.forEach(([x, y, w]) => p.rect(x, y, w, 1, '#f0c43a'));
    });
  }
}
