import Phaser from 'phaser';
import { EventBus, GameEvents } from '../events';

export interface Interactable {
  id: string;
  /** Área (em px do mundo) que conta como "perto". */
  area: Phaser.Geom.Rectangle;
  /** Texto do aviso: "Conversar com Anna", "Pegar caixa"... */
  label: () => string;
  /** Objeto visual usado para posicionar o indicador (topo do sprite). */
  anchor: () => { x: number; y: number };
  enabled?: () => boolean;
  /** Prioridade sobre objetos na mesma área (tarefas diárias por cima do comentário padrão). */
  priority?: number;
  onInteract: () => void;
}

/** Alcance máximo (px) entre o ponto de interação da Vivi e a área do objeto. */
const RANGE = 10;

/**
 * Descobre qual objeto está na frente da Vivi, mostra o indicador visual
 * ("E" flutuante) e dispara a interação.
 */
export class InteractionSystem {
  private items: Interactable[] = [];
  private focused: Interactable | null = null;
  private indicator: Phaser.GameObjects.Image;
  private bobTime = 0;
  private lastLabel: string | null = null;

  constructor(scene: Phaser.Scene) {
    this.indicator = scene.add.image(0, 0, 'ui_key_e').setOrigin(0.5, 1).setDepth(100000).setVisible(false);
  }

  register(item: Interactable): void {
    this.items.push(item);
  }

  unregister(id: string): void {
    this.items = this.items.filter((i) => i.id !== id);
    if (this.focused?.id === id) this.setFocus(null);
  }

  get current(): Interactable | null {
    return this.focused;
  }

  /** probe = ponto logo à frente dos pés da Vivi. */
  update(probe: Phaser.Math.Vector2, feet: Phaser.Math.Vector2, delta: number, blocked: boolean): void {
    let best: Interactable | null = null;
    let bestScore = Infinity;
    if (!blocked) {
      for (const item of this.items) {
        if (item.enabled && !item.enabled()) continue;
        const dProbe = distanceToRect(probe, item.area);
        if (dProbe > RANGE) continue;
        // desempate: o que estiver mais perto dos pés
        const score = dProbe * 2 + distanceToRect(feet, item.area) - (item.priority ?? 0) * 1000;
        if (score < bestScore) {
          bestScore = score;
          best = item;
        }
      }
    }
    if (best !== this.focused) this.setFocus(best);

    if (this.focused) {
      const label = this.focused.label();
      if (label !== this.lastLabel) this.refreshLabel();
      this.bobTime += delta;
      const a = this.focused.anchor();
      this.indicator.setPosition(Math.round(a.x), Math.round(a.y - 2 + Math.sin(this.bobTime / 180) * 1.5));
    }
  }

  /** Dispara a interação focada. Retorna true se algo aconteceu. */
  interact(): boolean {
    if (!this.focused) return false;
    this.focused.onInteract();
    return true;
  }

  /** Atualiza o texto do aviso (ex.: depois que o estado mudou). */
  refreshLabel(): void {
    this.lastLabel = this.focused ? this.focused.label() : null;
    EventBus.emit(GameEvents.InteractionFocus, { label: this.lastLabel });
  }

  private setFocus(item: Interactable | null): void {
    this.focused = item;
    this.indicator.setVisible(item !== null);
    this.refreshLabel();
  }
}

function distanceToRect(p: Phaser.Math.Vector2, r: Phaser.Geom.Rectangle): number {
  const dx = Math.max(r.left - p.x, 0, p.x - r.right);
  const dy = Math.max(r.top - p.y, 0, p.y - r.bottom);
  return Math.hypot(dx, dy);
}
