import Phaser from 'phaser';
import { hexToNumber, PAL } from '../art/palette';
import { FONT } from '../constants';

const C = {
  frameDark: hexToNumber(PAL.ui.frameDark),
  frame: hexToNumber(PAL.ui.frame),
  frameLight: hexToNumber(PAL.ui.frameLight),
  paper: hexToNumber(PAL.ui.paper),
  paperDark: hexToNumber(PAL.ui.paperDark),
};

export const UI_COLORS = C;

/**
 * Painel no estilo moldura de madeira + papel, com cantos "pixelados".
 * Todas as telas da interface usam esta função para manter a identidade.
 */
export function drawPanel(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: { fill?: number; thin?: boolean } = {},
): void {
  const b = opts.thin ? 2 : 4;
  // contorno com cantos recortados
  g.fillStyle(C.frameDark, 1);
  g.fillRect(x + 2, y, w - 4, h);
  g.fillRect(x, y + 2, w, h - 4);
  // madeira
  g.fillStyle(C.frame, 1);
  g.fillRect(x + 2, y + 2, w - 4, h - 4);
  g.fillStyle(C.frameLight, 1);
  g.fillRect(x + 4, y + 2, w - 8, 2);
  // borda interna e papel
  g.fillStyle(C.frameDark, 1);
  g.fillRect(x + b + 1, y + b + 1, w - (b + 1) * 2, h - (b + 1) * 2);
  g.fillStyle(opts.fill ?? C.paper, 1);
  g.fillRect(x + b + 2, y + b + 2, w - (b + 2) * 2, h - (b + 2) * 2);
  g.fillStyle(C.paperDark, 1);
  g.fillRect(x + b + 2, y + h - b - 4, w - (b + 2) * 2, 2);
}

export interface TextOpts {
  size?: number;
  color?: string;
  bold?: boolean;
  wrap?: number;
  stroke?: boolean;
  align?: 'left' | 'center' | 'right';
}

export function uiText(scene: Phaser.Scene, x: number, y: number, text: string, o: TextOpts = {}): Phaser.GameObjects.Text {
  const style: Phaser.Types.GameObjects.Text.TextStyle = {
    fontFamily: FONT,
    fontSize: `${o.size ?? 16}px`,
    fontStyle: o.bold ? 'bold' : 'normal',
    color: o.color ?? PAL.ui.ink,
    align: o.align ?? 'left',
  };
  if (o.wrap) style.wordWrap = { width: o.wrap, useAdvancedWrap: true };
  if (o.stroke) {
    style.stroke = PAL.ui.frameDark;
    style.strokeThickness = 4;
  }
  return scene.add.text(x, y, text, style);
}
