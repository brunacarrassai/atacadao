import type Phaser from 'phaser';
import { makeTexture, type Painter } from '../art/Painter';
import { isRed, rankLabel, type Suit } from './cards';

export const CARD_W = 30;
export const CARD_H = 42;

const SUITS: Record<Suit, string[]> = {
  0: ['00100', '01110', '11111', '00100', '01110'], // espadas
  1: ['01010', '11111', '11111', '01110', '00100'], // copas
  2: ['00100', '01110', '11111', '01110', '00100'], // ouros
  3: ['01110', '01110', '11111', '11111', '00100'], // paus
};

function suit(p: Painter, s: Suit, x: number, y: number, scale: number, color: string): void {
  SUITS[s].forEach((row, gy) => {
    for (let gx = 0; gx < 5; gx++) if (row[gx] === '1') p.rect(x + gx * scale, y + gy * scale, scale, scale, color);
  });
}

/** Gera as 52 cartas e o verso (uma vez por jogo). */
export function makeCardTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists('card_back')) return;
  const o = '#2a1a12';
  const frame = (p: Painter, fill: string) => {
    p.rect(1, 0, CARD_W - 2, CARD_H, o);
    p.rect(0, 1, CARD_W, CARD_H - 2, o);
    p.rect(1, 1, CARD_W - 2, CARD_H - 2, fill);
  };
  for (let s = 0; s < 4; s++) {
    for (let r = 2; r <= 14; r++) {
      const color = isRed(s as Suit) ? '#c8372d' : '#2a1a12';
      makeTexture(scene, `card_${r}_${s}`, CARD_W, CARD_H, (p) => {
        frame(p, '#fbf6ea');
        const label = rankLabel(r);
        p.text(label, 3, 3, color);
        suit(p, s as Suit, 3, 10, 1, color);
        // naipe grande no meio
        suit(p, s as Suit, 8, 15, 3, color);
        const w = p.textWidth(label);
        p.text(label, CARD_W - 3 - w, CARD_H - 8, color);
      });
    }
  }
  makeTexture(scene, 'card_back', CARD_W, CARD_H, (p) => {
    frame(p, '#c8372d');
    p.rect(3, 3, CARD_W - 6, CARD_H - 6, '#a82a22');
    for (let y = 4; y < CARD_H - 4; y += 4)
      for (let x = 4 + ((y / 4) % 2) * 2; x < CARD_W - 4; x += 4) p.rect(x, y, 2, 2, '#e05a48');
    p.rect(9, 15, 12, 12, '#f0c43a');
    p.rect(10, 16, 10, 10, '#c8372d');
    p.text('A', 13, 18, '#f0c43a');
  });
  makeTexture(scene, 'card_slot', CARD_W, CARD_H, (p) => {
    p.rect(1, 0, CARD_W - 2, CARD_H, 'rgba(0,0,0,0.18)');
    p.rect(0, 1, CARD_W, CARD_H - 2, 'rgba(0,0,0,0.18)');
  });
  makeTexture(scene, 'chip_dealer', 14, 14, (p) => {
    p.ellipse(7, 7, 7, 7, o);
    p.ellipse(7, 7, 6, 6, '#fbf6ea');
    p.text('D', 6, 5, '#2a1a12');
  });
}
