import { uiText } from '../ui/uiKit';
import { GAME_WIDTH } from '../constants';
import { ChoicePanel, type ChoicePayload } from '../ui/ChoicePanel';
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
import { PhonePanel } from '../ui/PhonePanel';
import { onNumpadDigit } from '../ui/numpad';
import { RidePicker, RideView, type RidePick } from '../ui/RidePanel';
import { AwardsView, PhotoView, type AwardsReveal } from '../ui/AwardsView';
import { CHARACTERS, type CharacterId } from '../data/characters';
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
  private choice!: ChoicePanel;
  private friends!: FriendsPanel;
  private phone!: PhonePanel;
  private ridePicker!: RidePicker;
  private ride!: RideView;
  private awards!: AwardsView;
  private photo!: PhotoView;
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
      onPhone: () => !this.menu.isOpen && this.togglePhone(),
      onMenu: () => {
        if (this.friends.isOpen) this.toggleFriends();
        this.togglePause();
      },
    });
    this.inventory = new InventoryBar(this, this.ctx, listen);
    new Toasts(this, listen);
    this.dialog = new DialogBox(this);
    this.choice = new ChoicePanel(this);
    this.friends = new FriendsPanel(this, this.ctx);
    this.phone = new PhonePanel(this, this.ctx, () => this.togglePhone());
    listen(GameEvents.TogglePhone, () => !this.menu.isOpen && this.togglePhone());
    listen(GameEvents.ZapUpdated, () => this.phone.refresh());
    this.ridePicker = new RidePicker(this);
    this.ride = new RideView(this);
    this.awards = new AwardsView(this);
    this.photo = new PhotoView(this);
    listen(GameEvents.AwardsShow, (p: { cat: number; edition: number; title: string }) => this.awards.show(p.cat, p.edition, p.title));
    listen(GameEvents.AwardsReveal, (r: AwardsReveal) => this.awards.showWinners(r));
    listen(GameEvents.AwardsHide, () => this.awards.hide());
    listen(GameEvents.PhotoShow, (ids: CharacterId[]) => this.photo.show(ids, this.ctx.time.day));
    listen(GameEvents.PhotoHide, () => this.photo.hide());
    listen(GameEvents.RidePick, (dest?: 'javas' | 'anna') => {
      this.hud.setPrompt(null);
      this.inventory.setVisible(false);
      this.ridePicker.open((i: RidePick) => {
        this.inventory.setVisible(true);
        this.ctx.dialogue.lockedUntil = performance.now() + 250;
        EventBus.emit(GameEvents.RidePicked, i);
      }, dest);
    });
    listen(GameEvents.RideShow, (i: number) => this.ride.open(i));
    listen(GameEvents.RideHide, () => this.ride.close());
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
    // faixa de aviso no topo (ex.: "Pega o Calebe! 0:45")
    const banner = uiText(this, GAME_WIDTH / 2, 64, '', { size: 18, bold: true, color: '#fff2cf', stroke: true }).setOrigin(0.5, 0).setDepth(400).setVisible(false);
    listen(GameEvents.Banner, (text: string | null) => {
      banner.setVisible(!!text).setText(text ?? '');
    });
    listen(GameEvents.ChoiceOpen, (p: ChoicePayload) => {
      this.setHudForDialog(true);
      this.choice.open(p, (i) => {
        this.setHudForDialog(false);
        EventBus.emit(GameEvents.ChoiceClosed, i);
      });
    });
    listen(GameEvents.OpenNotice, (p: { notes: Gossip[]; day: number }) => {
      this.notice.open(p.notes, p.day);
      this.ctx.boardOpen = true;
    });
    listen(GameEvents.EndOfDay, (p: DayReportData) => this.showEndOfDay(p));
    listen(GameEvents.FriendshipChanged, (c: FriendshipChange) => this.onFriendship(c));

    const kb = this.input.keyboard!;
    const routed = (key: MenuKey) => {
      if (this.ridePicker.isOpen) return this.ridePicker.handle(key);
      if (this.choice.isOpen) {
        const map = { up: 'up', down: 'down', confirm: 'confirm', back: 'back', left: 'up', right: 'down' } as const;
        return this.choice.handle(map[key as keyof typeof map] ?? 'confirm');
      }
      if (this.phone.isOpen && (key === 'up' || key === 'down')) {
        this.phone.scrollBy(key === 'up' ? -40 : 40);
        return true;
      }
      return this.menu.isOpen && this.menu.handle(key);
    };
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
      if (this.menu.isOpen || this.choice.isOpen) return;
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
      if (this.phone.isOpen) return void this.togglePhone();
      if (this.friends.isOpen) this.toggleFriends();
      else this.togglePause();
    });
    kb.on('keydown-C', () => !this.menu.isOpen && !this.notice.isOpen && !this.phone.isOpen && this.toggleFriends());
    kb.on('keydown-Z', () => !this.menu.isOpen && !this.notice.isOpen && this.togglePhone());
    kb.on('keydown-N', () => toast(SoundEngine.toggleMute() ? 'Som desligado (N)' : 'Som ligado (N)'));
    // seleção de item: 1-6 e rodinha do mouse
    // números de cima do teclado e do teclado numérico
    const digit = (i: number) => (this.ridePicker.isOpen ? this.ridePicker.handle(i) : this.choice.isOpen ? this.choice.handle(i) : !this.menu.isOpen && this.ctx.inventory.select(i));
    ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX'].forEach((k, i) => kb.on(`keydown-${k}`, () => digit(i)));
    onNumpadDigit(this, (n) => n <= 6 && digit(n - 1));
    this.input.on('wheel', (_p: unknown, _o: unknown, _dx: number, dy: number) => {
      if (this.phone.isOpen) return void this.phone.scrollBy(dy > 0 ? 40 : -40);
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
    this.ride.update(delta);
    this.awards.update(delta);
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

  /** Celular com o grupo do zap. O tempo continua passando. */
  private togglePhone(): void {
    if (this.phone.isOpen) {
      this.phone.close();
      this.ctx.phoneOpen = false;
      this.inventory.setVisible(true);
      this.ctx.dialogue.lockedUntil = performance.now() + 250;
      EventBus.emit(GameEvents.ZapUpdated);
      return;
    }
    if (this.overlayMode || this.dialog.isOpen || this.choice.isOpen || this.friends.isOpen || this.ridePicker.isOpen || this.ride.isOpen) return;
    this.ctx.phoneOpen = true;
    this.phone.open();
    this.inventory.setVisible(false);
    this.hud.setPrompt(null);
    EventBus.emit(GameEvents.ZapUpdated);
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
