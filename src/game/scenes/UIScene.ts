import Phaser from 'phaser';
import { SCENES } from '../constants';
import { EventBus, GameEvents, type DialogOpenPayload } from '../events';
import { CONTEXT_KEY, type GameContext } from '../GameContext';
import { DialogBox } from '../ui/DialogBox';
import { HUD } from '../ui/HUD';
import { InventoryBar } from '../ui/InventoryBar';
import { CenterOverlay } from '../ui/Overlays';
import { QuestPanel } from '../ui/QuestPanel';
import { Toasts } from '../ui/Toasts';
import { FriendsPanel } from '../ui/FriendsPanel';
import { CHARACTERS } from '../data/characters';
import { FRIENDS } from '../data/friendship';
import type { FriendshipChange } from '../systems/FriendshipSystem';
import { toast } from '../events';
import type { Listen } from '../ui/types';

interface EndOfDayPayload {
  day: number;
  money: string;
  clock: string;
  energy: number;
}

/** Interface sobreposta ao mundo (câmera própria, sem zoom). */
export class UIScene extends Phaser.Scene {
  private ctx!: GameContext;
  private hud!: HUD;
  private questPanel!: QuestPanel;
  private inventory!: InventoryBar;
  private dialog!: DialogBox;
  private overlay!: CenterOverlay;
  private friends!: FriendsPanel;
  private overlayMode: 'pause' | 'end' | null = null;
  private unsubscribers: (() => void)[] = [];

  constructor() {
    super(SCENES.ui);
  }

  create(): void {
    this.ctx = this.registry.get(CONTEXT_KEY) as GameContext;

    const listen: Listen = (event, fn) => {
      EventBus.on(event, fn, this);
      this.unsubscribers.push(() => EventBus.off(event, fn, this));
    };

    this.hud = new HUD(this, this.ctx, listen);
    this.questPanel = new QuestPanel(this, this.ctx, listen);
    this.inventory = new InventoryBar(this, this.ctx, listen);
    new Toasts(this, listen);
    this.dialog = new DialogBox(this);
    this.overlay = new CenterOverlay(this);
    this.friends = new FriendsPanel(this, this.ctx);

    listen(GameEvents.DialogOpen, (p: DialogOpenPayload) => this.openDialog(p));
    listen(GameEvents.EndOfDay, (p: EndOfDayPayload) => this.showEndOfDay(p));
    listen(GameEvents.FriendshipChanged, (c: FriendshipChange) => this.onFriendship(c));

    const kb = this.input.keyboard!;
    const advance = () => {
      if (this.overlayMode === 'end') {
        this.overlay.hide();
        this.overlayMode = null;
        this.inventory.setVisible(true);
        EventBus.emit(GameEvents.NextDay);
        return;
      }
      if (this.dialog.isOpen) this.dialog.advance();
    };
    kb.on('keydown-E', advance);
    kb.on('keydown-SPACE', advance);
    kb.on('keydown-ENTER', advance);
    this.input.on('pointerdown', () => {
      if (this.dialog.isOpen) this.dialog.advance();
    });
    kb.addCapture('TAB');
    kb.on('keydown-TAB', () => this.questPanel.toggle());
    kb.on('keydown-ESC', () => {
      if (this.friends.isOpen) this.toggleFriends();
      else this.togglePause();
    });
    kb.on('keydown-C', () => this.toggleFriends());
    kb.on('keydown-M', () => {
      if (this.overlayMode === 'pause' || this.overlayMode === 'end') EventBus.emit(GameEvents.BackToMenu);
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubscribers.forEach((u) => u());
      this.unsubscribers = [];
    });
  }

  update(_time: number, delta: number): void {
    this.dialog.update(delta);
  }

  private openDialog(p: DialogOpenPayload): void {
    this.setHudForDialog(true);
    this.dialog.open(p.lines, () => {
      this.setHudForDialog(false);
      EventBus.emit(GameEvents.DialogClosed);
    });
  }

  private setHudForDialog(open: boolean): void {
    this.inventory.setVisible(!open);
    if (open) this.hud.setPrompt(null);
  }

  private toggleFriends(): void {
    if (this.friends.isOpen) {
      this.friends.close();
      this.ctx.friendsOpen = false;
      return;
    }
    if (this.overlayMode || this.dialog.isOpen) return;
    this.ctx.friendsOpen = true;
    this.friends.open();
  }

  private onFriendship(c: FriendshipChange): void {
    if (!c.heartUp) return;
    const name = CHARACTERS[c.id].name;
    const plural = c.hearts === 1 ? 'coração' : 'corações';
    toast(`${name}: ${c.hearts} ${plural}!`, 'icon_heart');
    if (this.ctx.friendship.pendingEvent(c.id)) {
      toast(`Nova história com ${name}! Converse de novo.`, 'icon_heart');
    }
  }

  private togglePause(): void {
    if (this.overlayMode === 'end' || this.dialog.isOpen) return;
    if (this.overlayMode === 'pause') {
      this.overlay.hide();
      this.overlayMode = null;
      this.ctx.paused = false;
      return;
    }
    this.ctx.paused = true;
    this.overlayMode = 'pause';
    this.overlay.show(
      'PAUSADO',
      'Vivi está fingindo que arruma uma etiqueta.\nO progresso é salvo automaticamente.',
      'Esc: continuar     M: salvar e voltar ao menu',
    );
  }

  private showEndOfDay(p: EndOfDayPayload): void {
    this.overlayMode = 'end';
    this.inventory.setVisible(false);
    const fr = this.ctx.friendship;
    const hearts = FRIENDS.map((id) => `${CHARACTERS[id].name}: ${fr.hearts(id)}`).join('   ');
    const extra =
      p.day === 1 ? '\n\nPrimeiro dia de trabalho: concluído!' : '\n\nMais um expediente sobrevivido.';
    this.overlay.show(
      `FIM DO DIA ${p.day}`,
      `Saída às ${p.clock}\nDinheiro: ${p.money}\nEnergia restante: ${p.energy}%${extra}\n\nCorações\n${hearts}`,
      'E / Enter: dormir e ir para o próximo dia     M: menu',
    );
  }
}
