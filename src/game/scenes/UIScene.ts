import Phaser from 'phaser';
import type { Gossip } from '../data/gossip';
import { NoticePanel } from '../ui/NoticePanel';
import { SCENES } from '../constants';
import { EventBus, GameEvents, type DialogOpenPayload } from '../events';
import { CONTEXT_KEY, type GameContext } from '../GameContext';
import { DialogBox } from '../ui/DialogBox';
import { HUD } from '../ui/HUD';
import { InventoryBar } from '../ui/InventoryBar';
import { QuestPanel } from '../ui/QuestPanel';
import { Toasts } from '../ui/Toasts';
import { FriendsPanel } from '../ui/FriendsPanel';
import { CHARACTERS } from '../data/characters';
import type { FriendshipChange } from '../systems/FriendshipSystem';
import { toast } from '../events';
import type { Listen } from '../ui/types';
import { SoundEngine } from '../audio/AudioEngine';
import { SettingsMenu, type MenuKey } from '../ui/SettingsMenu';
import { EndOfDayPanel } from '../ui/EndOfDayPanel';
import type { DayReportData } from '../systems/DayReport';
import { adaptText } from '../protagonist';


/** Interface sobreposta ao mundo (câmera própria, sem zoom). */
export class UIScene extends Phaser.Scene {
  private ctx!: GameContext;
  private hud!: HUD;
  private questPanel!: QuestPanel;
  private inventory!: InventoryBar;
  private dialog!: DialogBox;
  private friends!: FriendsPanel;
  private notice!: NoticePanel;
  private menu!: SettingsMenu;
  private endPanel!: EndOfDayPanel;
  private friendsOpenedAt = 0;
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
    this.questPanel = new QuestPanel(this, this.ctx, listen, {
      onFriends: () => !this.menu.isOpen && this.toggleFriends(),
      onMenu: () => {
        if (this.friends.isOpen) this.toggleFriends();
        this.togglePause();
      },
    });
    this.inventory = new InventoryBar(this, this.ctx, listen);
    new Toasts(this, listen);
    this.dialog = new DialogBox(this);
    this.friends = new FriendsPanel(this, this.ctx);
    this.notice = new NoticePanel(this);
    this.endPanel = new EndOfDayPanel(this);
    this.menu = new SettingsMenu(this, {
      title: 'PAUSADO',
      subtitle: adaptText('Vivi está fingindo que arruma uma etiqueta. O progresso é salvo sozinho.'),
      before: [{ label: 'Retomar', action: () => this.menu.close() }],
      after: [{ label: 'Salvar e voltar ao menu', action: () => EventBus.emit(GameEvents.BackToMenu), danger: true }],
      onClose: () => this.closePause(),
    });

    listen(GameEvents.DialogOpen, (p: DialogOpenPayload) => this.openDialog(p));
    listen(GameEvents.OpenNotice, (p: { notes: Gossip[]; day: number }) => {
      this.notice.open(p.notes, p.day);
      this.ctx.boardOpen = true;
    });
    listen(GameEvents.EndOfDay, (p: DayReportData) => this.showEndOfDay(p));
    listen(GameEvents.FriendshipChanged, (c: FriendshipChange) => this.onFriendship(c));

    const kb = this.input.keyboard!;
    const routed = (key: MenuKey) => this.menu.isOpen && this.menu.handle(key);
    const closeNotice = () => {
      if (!this.notice.isOpen || this.notice.justOpened) return false;
      this.notice.close();
      this.ctx.boardOpen = false;
      // a mesma tecla não deve virar interação logo em seguida
      this.ctx.dialogue.lockedUntil = performance.now() + 250;
      return true;
    };
    const advance = () => {
      if (routed('confirm')) return;
      if (this.notice.isOpen) return void closeNotice();
      if (this.overlayMode === 'end') {
        this.endPanel.hide();
        this.overlayMode = null;
        SoundEngine.setDuck(1);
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
      if (this.menu.isOpen) return;
      if (this.notice.isOpen) return void closeNotice();
      // celular: tocar em qualquer lugar fecha o painel de colegas
      if (this.friends.isOpen && document.body.classList.contains('touch') && performance.now() - this.friendsOpenedAt > 250) {
        this.toggleFriends();
        return;
      }
      if (this.dialog.isOpen) this.dialog.advance();
    });
    kb.addCapture('TAB');
    kb.on('keydown-TAB', () => !this.menu.isOpen && this.questPanel.toggle());
    for (const [k, m] of [
      ['UP', 'up'],
      ['W', 'up'],
      ['DOWN', 'down'],
      ['S', 'down'],
      ['LEFT', 'left'],
      ['A', 'left'],
      ['RIGHT', 'right'],
      ['D', 'right'],
    ] as const) kb.on(`keydown-${k}`, () => routed(m));
    kb.on('keydown-ESC', () => {
      if (routed('back')) return;
      if (this.notice.isOpen) return void closeNotice();
      if (this.overlayMode === 'end') return void EventBus.emit(GameEvents.BackToMenu);
      if (this.friends.isOpen) this.toggleFriends();
      else this.togglePause();
    });
    kb.on('keydown-C', () => !this.menu.isOpen && !this.notice.isOpen && this.toggleFriends());
    kb.on('keydown-N', () => toast(SoundEngine.toggleMute() ? 'Som desligado (N)' : 'Som ligado (N)'));
    // seleção de item: 1-6 e rodinha do mouse
    ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX'].forEach((k, i) => kb.on(`keydown-${k}`, () => !this.menu.isOpen && this.ctx.inventory.select(i)));
    this.input.on('wheel', (_p: unknown, _o: unknown, _dx: number, dy: number) => {
      if (this.dialog.isOpen || this.overlayMode || this.friends.isOpen || this.menu.isOpen) return;
      this.ctx.inventory.select(this.ctx.inventory.selected + (dy > 0 ? 1 : -1));
    });
    kb.on('keydown-M', () => {
      if (this.overlayMode === 'end') EventBus.emit(GameEvents.BackToMenu);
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
    this.hud.setDialogMode(open);
    if (open) this.hud.setPrompt(null);
  }

  private toggleFriends(): void {
    if (this.friends.isOpen) {
      this.friends.close();
      this.ctx.friendsOpen = false;
      return;
    }
    if (this.overlayMode || this.dialog.isOpen) return;
    try {
      this.friends.open();
    } catch (err) {
      // se o painel falhar ao montar, não deixa o jogo travado achando que ele está aberto
      console.error('[Colegas] falha ao abrir o painel', err);
      this.friends.close();
      this.ctx.friendsOpen = false;
      return;
    }
    this.ctx.friendsOpen = true;
    this.friendsOpenedAt = performance.now();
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
      this.menu.close();
      return;
    }
    this.ctx.paused = true;
    this.overlayMode = 'pause';
    SoundEngine.setDuck(0.4);
    this.menu.open();
  }

  /** Fecha o menu de pausa e volta ao jogo. */
  private closePause(): void {
    // o mesmo E/Enter que fechou o menu não deve fazer a Vivi interagir
    this.ctx.dialogue.lockedUntil = performance.now() + 250;
    this.overlayMode = null;
    this.ctx.paused = false;
    SoundEngine.setDuck(1);
  }

  private showEndOfDay(p: DayReportData): void {
    this.overlayMode = 'end';
    SoundEngine.setDuck(0.4);
    this.inventory.setVisible(false);
    this.endPanel.show(p, document.body.classList.contains('touch'));
  }

}
