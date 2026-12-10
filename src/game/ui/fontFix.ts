import Phaser from 'phaser';

/**
 * A fonte Pixelify Sans tem ligaduras ("fi", "fl") que o canvas aplica
 * automaticamente e ficam ilegíveis no tamanho pixelado. Um caractere
 * invisível (ZWNJ) entre as letras impede a ligadura.
 */
const LIGATURE = /f(?=[fijlt])/g;

export function breakLigatures(text: string): string {
  return text.replace(LIGATURE, 'f‌');
}

type SetText = (value: string | string[]) => Phaser.GameObjects.Text;
const proto = Phaser.GameObjects.Text.prototype as unknown as { setText: SetText };
const original = proto.setText;
proto.setText = function (this: Phaser.GameObjects.Text, value: string | string[]) {
  const fixed = Array.isArray(value) ? value.map(breakLigatures) : typeof value === 'string' ? breakLigatures(value) : value;
  return original.call(this, fixed);
};
