import Phaser from 'phaser';
import { Painter } from './Painter';

/**
 * Clientes genéricos do Atacadão, desenhados por código (não são personagens
 * de referência). Cada variação gera um spritesheet 4x4 de 24x48 no mesmo
 * layout dos personagens: linhas baixo, esquerda, direita, cima; colunas
 * parado, passo A, parado, passo B.
 */

export const CUSTOMER_FRAME_W = 24;
export const CUSTOMER_FRAME_H = 48;
export const CUSTOMER_VARIANTS = 10;

type HairStyle = 'short' | 'long' | 'bun' | 'cap' | 'curly';

interface Look {
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  shoes: string;
  style: HairStyle;
  cap?: string;
}

const O = '#2a1a12';
const SKINS = ['#f6d5bd', '#f1c7a3', '#d9a47c', '#b97a52', '#8a5636'];
const HAIRS = ['#2b1a12', '#5a3a22', '#8a5a2e', '#c9a25a', '#9a9a9a', '#1a1a1a', '#a0402a'];
const SHIRTS = ['#3f7fbf', '#c8372d', '#3f9a4a', '#e0a33a', '#7a4a9a', '#e8e2d6', '#3b3b4a', '#d86a8a', '#3aa0a0'];
const PANTS = ['#2f3e5c', '#3b3b3b', '#6b5a44', '#4a5a7a', '#2a2420', '#8a7a5a'];
const SHOES = ['#e8e2d6', '#2a2420', '#6b3a22'];
const STYLES: HairStyle[] = ['short', 'long', 'bun', 'cap', 'curly'];
const CAPS = ['#c8372d', '#2f3e5c', '#3f9a4a', '#e0a33a'];

export function customerKey(i: number): string {
  return `customer_${i}`;
}

/** Gera todos os spritesheets de clientes (uma vez por jogo). */
export function makeCustomerTextures(scene: Phaser.Scene): void {
  const rnd = mulberry(424242);
  const pick = <T,>(l: T[]): T => l[Math.floor(rnd() * l.length)];
  for (let i = 0; i < CUSTOMER_VARIANTS; i++) {
    const key = customerKey(i);
    if (scene.textures.exists(key)) continue;
    const look: Look = {
      skin: SKINS[i % SKINS.length],
      hair: pick(HAIRS),
      shirt: SHIRTS[(i * 4) % SHIRTS.length],
      pants: pick(PANTS),
      shoes: pick(SHOES),
      style: STYLES[i % STYLES.length],
      cap: pick(CAPS),
    };
    const W = CUSTOMER_FRAME_W;
    const H = CUSTOMER_FRAME_H;
    const tex = scene.textures.createCanvas(key, W * 4, H * 4);
    if (!tex) continue;
    const ctx = tex.getContext();
    const p = new Painter(ctx);
    const steps = [0, 1, 0, 2];
    steps.forEach((s, c) => {
      drawFront(p, c * W, 0, s, look);
      drawSide(p, c * W, H * 2, s, look); // direita
      drawBack(p, c * W, H * 3, s, look);
    });
    // esquerda = direita espelhada (desenha de novo trocando x dentro do quadro)
    for (let c = 0; c < 4; c++) {
      const ox = c * W;
      const mirror = { rect: (x: number, y: number, w: number, h: number, color: string) => p.rect(ox + (W - (x - ox) - w), y, w, h, color) } as unknown as Painter;
      drawSide(mirror, ox, H, steps[c], look);
    }
    tex.refresh();
    for (let f = 0; f < 16; f++) tex.add(f, 0, (f % 4) * W, Math.floor(f / 4) * H, W, H);
  }
}

// ----------------------------------------------------------------- partes

function legs(p: Painter, x: number, y: number, step: number, L: Look, side: boolean): void {
  if (!side) {
    const lenL = step === 1 ? 10 : step === 2 ? 8 : 9;
    const lenR = step === 2 ? 10 : step === 1 ? 8 : 9;
    for (const [lx, len] of [
      [x + 7, lenL],
      [x + 12, lenR],
    ] as const) {
      p.rect(lx, y + 35, 5, len + 1, O);
      p.rect(lx + 1, y + 35, 3, len - 1, L.pants);
      p.rect(lx, y + 35 + len - 1, 5, 2, O);
      p.rect(lx + 1, y + 35 + len - 1, 3, 1, L.shoes);
    }
    return;
  }
  // de lado: pernas abrem no passo
  const pos = step === 0 ? [[x + 9, 0]] : [
    [x + 6, -1],
    [x + 12, 1],
  ];
  for (const [lx] of pos) {
    p.rect(lx, y + 35, 5, 10, O);
    p.rect(lx + 1, y + 35, 3, 8, L.pants);
    p.rect(lx, y + 44, 6, 2, O);
    p.rect(lx + 1, y + 44, 4, 1, L.shoes);
  }
}

function torso(p: Painter, x: number, y: number, L: Look, side: boolean): void {
  if (side) {
    p.rect(x + 7, y + 23, 10, 14, O);
    p.rect(x + 8, y + 24, 8, 12, L.shirt);
    p.rect(x + 8, y + 33, 8, 1, shade(L.shirt));
  } else {
    p.rect(x + 5, y + 23, 14, 14, O);
    p.rect(x + 6, y + 24, 12, 12, L.shirt);
    p.rect(x + 6, y + 33, 12, 1, shade(L.shirt));
  }
}

function arms(p: Painter, x: number, y: number, step: number, L: Look, side: boolean): void {
  if (side) {
    const dx = step === 1 ? 2 : step === 2 ? -2 : 0;
    p.rect(x + 10 + dx, y + 24, 4, 11, O);
    p.rect(x + 11 + dx, y + 25, 2, 5, L.shirt);
    p.rect(x + 11 + dx, y + 30, 2, 4, L.skin);
    return;
  }
  const dl = step === 1 ? 1 : step === 2 ? -1 : 0;
  for (const [ax, d] of [
    [x + 2, dl],
    [x + 18, -dl],
  ] as const) {
    p.rect(ax, y + 24 + d, 4, 11, O);
    p.rect(ax + 1, y + 25 + d, 2, 5, L.shirt);
    p.rect(ax + 1, y + 30 + d, 2, 4, L.skin);
  }
}

function head(p: Painter, x: number, y: number, L: Look): void {
  p.rect(x + 4, y + 8, 16, 16, O);
  p.rect(x + 5, y + 9, 14, 14, L.skin);
}

function drawFront(p: Painter, x: number, y: number, step: number, L: Look): void {
  const bob = step === 0 ? 0 : 1;
  legs(p, x, y, step, L, false);
  torso(p, x, y + bob, L, false);
  arms(p, x, y + bob, step, L, false);
  if (L.style === 'long') {
    p.rect(x + 3, y + 10 + bob, 18, 19, O);
    p.rect(x + 4, y + 11 + bob, 16, 17, L.hair);
  }
  head(p, x, y + bob, L);
  const hy = y + bob;
  // cabelo
  switch (L.style) {
    case 'cap':
      p.rect(x + 4, hy + 5, 16, 7, O);
      p.rect(x + 5, hy + 6, 14, 5, L.cap!);
      p.rect(x + 3, hy + 11, 18, 2, O);
      p.rect(x + 5, hy + 12, 3, 2, L.hair);
      p.rect(x + 16, hy + 12, 3, 2, L.hair);
      break;
    case 'curly':
      p.rect(x + 3, hy + 4, 18, 10, O);
      for (let i = 0; i < 8; i++) p.rect(x + 4 + i * 2, hy + 5 + (i % 2), 2, 8, L.hair);
      p.rect(x + 4, hy + 12, 2, 4, L.hair);
      p.rect(x + 18, hy + 12, 2, 4, L.hair);
      break;
    default:
      if (L.style === 'bun') {
        p.rect(x + 8, hy + 1, 8, 6, O);
        p.rect(x + 9, hy + 2, 6, 4, L.hair);
      }
      p.rect(x + 4, hy + 6, 16, 7, O);
      p.rect(x + 5, hy + 7, 14, 5, L.hair);
      p.rect(x + 5, hy + 12, 3, 2, L.hair);
      p.rect(x + 16, hy + 12, 3, 2, L.hair);
      if (L.style === 'long') {
        p.rect(x + 5, hy + 12, 2, 10, L.hair);
        p.rect(x + 17, hy + 12, 2, 10, L.hair);
      }
  }
  // rosto
  p.rect(x + 8, hy + 16, 2, 3, O);
  p.rect(x + 14, hy + 16, 2, 3, O);
  p.rect(x + 11, hy + 20, 2, 1, '#8a4a3a');
}

function drawBack(p: Painter, x: number, y: number, step: number, L: Look): void {
  const bob = step === 0 ? 0 : 1;
  legs(p, x, y, step, L, false);
  torso(p, x, y + bob, L, false);
  arms(p, x, y + bob, step, L, false);
  head(p, x, y + bob, L);
  const hy = y + bob;
  const long = L.style === 'long';
  p.rect(x + 4, hy + 5, 16, long ? 24 : 15, O);
  p.rect(x + 5, hy + 6, 14, long ? 22 : 13, L.style === 'cap' ? L.cap! : L.hair);
  if (L.style === 'cap') p.rect(x + 5, hy + 13, 14, 6, L.hair);
  if (L.style === 'bun') {
    p.rect(x + 8, hy + 1, 8, 6, O);
    p.rect(x + 9, hy + 2, 6, 4, L.hair);
  }
}

function drawSide(p: Painter, x: number, y: number, step: number, L: Look): void {
  const bob = step === 0 ? 0 : 1;
  legs(p, x, y, step, L, true);
  if (L.style === 'long') {
    p.rect(x + 4, y + 10 + bob, 9, 19, O);
    p.rect(x + 5, y + 11 + bob, 7, 17, L.hair);
  }
  torso(p, x, y + bob, L, true);
  head(p, x, y + bob, L);
  const hy = y + bob;
  // cabelo cobre a nuca (lado esquerdo do desenho = costas)
  if (L.style === 'cap') {
    p.rect(x + 4, hy + 5, 16, 7, O);
    p.rect(x + 5, hy + 6, 14, 5, L.cap!);
    p.rect(x + 14, hy + 11, 8, 2, O);
    p.rect(x + 5, hy + 11, 5, 5, L.hair);
  } else {
    p.rect(x + 4, hy + 5, 16, 7, O);
    p.rect(x + 5, hy + 6, 14, 5, L.hair);
    p.rect(x + 5, hy + 11, 6, L.style === 'long' ? 11 : 6, L.hair);
    if (L.style === 'bun') {
      p.rect(x + 2, hy + 6, 5, 6, O);
      p.rect(x + 3, hy + 7, 3, 4, L.hair);
    }
    if (L.style === 'curly') for (let i = 0; i < 6; i++) p.rect(x + 4 + i * 2, hy + 4 + (i % 2), 2, 3, L.hair);
  }
  // olho e boca virados para a direita
  p.rect(x + 15, hy + 16, 2, 3, O);
  p.rect(x + 16, hy + 20, 2, 1, '#8a4a3a');
  arms(p, x, y + bob, step, L, true);
}

function shade(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * 0.78);
  const g = Math.round(((n >> 8) & 255) * 0.78);
  const b = Math.round((n & 255) * 0.78);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

function mulberry(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
