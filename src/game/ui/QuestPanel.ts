import { COLLEAGUES_TO_MEET } from '../data/quests';
import { isPartyDay, SECRET_TARGETS } from '../data/festa';
import { CHARACTERS } from '../data/characters';
import { MISSIONS } from '../data/missoes';
import Phaser from 'phaser';
import { canFullscreen, toggleFullscreen } from '../../touch/TouchControls';
import { clockLabel, SHIFTS } from '../data/dailyTasks';
import { hexToNumber, PAL } from '../art/palette';
import { GameEvents } from '../events';
import type { GameContext } from '../GameContext';
import type { Listen } from './types';
import { drawPanel, uiText } from './uiKit';

const X = 12;
const Y = 12;
const W = 320;
const isTouch = () => typeof document !== 'undefined' && document.body.classList.contains('touch');
const hintText = (collapsed: boolean) =>
  isTouch() ? (collapsed ? 'toque: abrir' : 'toque: fechar') : collapsed ? '[Tab] abrir' : '[Tab] fechar';

export interface QuestPanelButtons {
  /** Botões que aparecem embaixo do painel no celular. */
  onFriends: () => void;
  onPhone: () => void;
  onMenu: () => void;
}

/** Lista de tarefas da missão ativa, com caixas de seleção e progresso. */
export class QuestPanel {
  readonly root: Phaser.GameObjects.Container;
  private collapsed = false;
  private renderedDay = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly ctx: GameContext,
    listen: Listen,
    private readonly buttons?: QuestPanelButtons,
  ) {
    this.root = scene.add.container(0, 0);
    listen(GameEvents.QuestUpdated, () => this.render());
    listen(GameEvents.DailyUpdated, () => this.render());
    listen(GameEvents.MissionUpdated, () => this.render());
    listen(GameEvents.TimeChanged, () => {
      const m = this.ctx.time.minutes;
      if (this.ctx.time.day !== this.renderedDay || SHIFTS.some((sh) => sh.from === m || sh.to === m)) this.render();
    });
    this.render();
  }

  toggle(): void {
    this.collapsed = !this.collapsed;
    this.render();
  }

  render(): void {
    this.root.removeAll(true);
    this.renderedDay = this.ctx.time.day;
    const quests = this.ctx.quests.activeQuests();
    // "Conheça seus colegas" não esconde as tarefas do dia: aparece embaixo delas
    const main = quests.filter((q) => q.id !== 'conhecer_colegas');
    const g = this.scene.add.graphics();
    this.root.add(g);

    if (main.length === 0 && this.ctx.daily.tasks.length > 0 && this.ctx.daily.day === this.ctx.time.day) {
      this.renderDaily(g);
      this.finish(g);
      return;
    }

    if (quests.length === 0) {
      const done = this.ctx.quests.status('primeiro_dia') === 'completed';
      const day = this.ctx.time.day;
      let msg = 'Sem tarefas no momento.';
      if (done && day === 1) msg = 'Missão concluída! Saia pela porta da frente.';
      else if (done) msg = 'Dia livre: converse com os colegas e leve um café pra alguém. [C] colegas';
      const t = uiText(this.scene, X + 16, Y + 14, msg, { size: 15, wrap: W - 32 });
      drawPanel(g, X, Y, W, t.height + 30);
      this.bottom = Y + t.height + 30;
      this.root.add(t);
      this.finish(g, false);
      return;
    }

    const quest = main[0] ?? quests[0];
    let y = Y + 14;
    const header = uiText(this.scene, X + 16, y, 'TAREFAS', { size: 12, color: PAL.ui.inkSoft, bold: true });
    const hint = uiText(this.scene, X + W - 16, y, hintText(this.collapsed), {
      size: 12,
      color: PAL.ui.inkSoft,
    }).setOrigin(1, 0);
    y += 16;
    const title = uiText(this.scene, X + 16, y, quest.title.toUpperCase(), { size: 18, bold: true, color: '#8a2a1e' });
    y += title.height + 6;
    const items: Phaser.GameObjects.GameObject[] = [header, hint, title];

    if (!this.collapsed) {
      const objectives = this.ctx.quests.objectives(quest.id);
      const checks = this.scene.add.graphics();
      items.push(checks);
      for (const o of objectives) {
        if (!o.available && !o.done) continue; // objetivos futuros ficam ocultos
        const counter = o.required > 1 ? ` (${o.progress}/${o.required})` : '';
        const color = o.done ? '#8a7356' : PAL.ui.ink;
        const t = uiText(this.scene, X + 42, y, o.def.text + counter, { size: 16, color, wrap: W - 62 });
        // caixa de seleção
        checks.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(X + 18, y + 2, 16, 16);
        checks.fillStyle(hexToNumber(o.done ? '#cfe8b0' : '#fff8e6'), 1).fillRect(X + 20, y + 4, 12, 12);
        if (o.done) {
          checks.fillStyle(hexToNumber('#3f8a33'), 1);
          checks.fillRect(X + 22, y + 9, 2, 2);
          checks.fillRect(X + 24, y + 11, 2, 2);
          checks.fillRect(X + 26, y + 9, 2, 2);
          checks.fillRect(X + 28, y + 7, 2, 2);
          checks.fillRect(X + 30, y + 5, 2, 2);
          // risco no texto concluído
          checks.fillStyle(hexToNumber('#8a7356'), 1).fillRect(X + 42, y + t.height / 2 + 1, t.width, 2);
        }
        items.push(t);
        y += t.height + 6;
      }
    }

    y = this.missionBlock(items, y, true);
    drawPanel(g, X, Y, W, y - Y + 12);
    this.bottom = y + 12;
    this.root.add(items);
    this.finish(g);
  }

  /** Base do painel (para pôr os botões do celular logo abaixo). */
  private bottom = Y;

  /** Clique/toque no painel abre e fecha; no celular, botões Colegas e Menu embaixo. */
  private finish(_g: Phaser.GameObjects.Graphics, toggleable = true): void {
    const s = this.scene;
    if (toggleable) {
      const hit = s.add.zone(X, Y, W, this.bottom - Y).setOrigin(0).setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => this.toggle());
      this.root.add(hit);
    }
    if (!this.buttons || !isTouch()) return;
    const by = this.bottom + 8;
    const pill = (x: number, label: string, fn: () => void) => {
      const w = 104;
      const h = 34;
      const bg = s.add.graphics();
      drawPanel(bg, x, by, w, h, { thin: true });
      const t = uiText(s, x + w / 2, by + h / 2, label, { size: 16, bold: true }).setOrigin(0.5);
      const z = s.add.zone(x, by, w, h).setOrigin(0).setInteractive();
      z.on('pointerdown', () => {
        bg.setAlpha(0.7);
        s.time.delayedCall(120, () => bg.setAlpha(1));
        fn();
      });
      this.root.add([bg, t, z]);
    };
    pill(X, 'Colegas', this.buttons.onFriends);
    pill(X + 112, 'Zap', this.buttons.onPhone);
    pill(X + 224, 'Menu', this.buttons.onMenu);
    if (canFullscreen()) pill(X + 336, 'Tela cheia', () => toggleFullscreen());
  }

  /** Lista das tarefas sorteadas do dia. */
  private renderDaily(g: Phaser.GameObjects.Graphics): void {
    const daily = this.ctx.daily;
    let y = Y + 14;
    const header = uiText(this.scene, X + 16, y, 'TAREFAS DO DIA', { size: 12, color: PAL.ui.inkSoft, bold: true });
    const hint = uiText(this.scene, X + W - 16, y, hintText(this.collapsed), {
      size: 12,
      color: PAL.ui.inkSoft,
    }).setOrigin(1, 0);
    y += 18;
    const items: Phaser.GameObjects.GameObject[] = [header, hint];
    const doneCount = daily.tasks.filter((t) => daily.isDone(t.id)).length;
    const title = uiText(
      this.scene,
      X + 16,
      y,
      daily.allDone ? 'TUDO FEITO! BÔNUS RECEBIDO' : `${doneCount} DE ${daily.tasks.length} FEITAS`,
      { size: 18, bold: true, color: daily.allDone ? '#3f8a33' : '#8a2a1e' },
    );
    items.push(title);
    y += title.height + 6;
    if (!this.collapsed) {
      const checks = this.scene.add.graphics();
      items.push(checks);
      const m = this.ctx.time.minutes;
      // agrupado por turno: o turno de agora aparece inteiro, os outros numa linha só
      for (const shift of SHIFTS) {
        const list = daily.tasks.filter((t) => daily.def(t.id).shift === shift.id);
        if (!list.length) continue;
        const done = list.filter((t) => daily.isDone(t.id)).length;
        if (m < shift.from) {
          const line = uiText(this.scene, X + 18, y, `${shift.label} (${clockLabel(shift.from)}): ${list.length} tarefa${list.length > 1 ? 's' : ''}`, {
            size: 14,
            color: PAL.ui.inkSoft,
          });
          items.push(line);
          y += line.height + 4;
          continue;
        }
        if (m >= shift.to) {
          const missed = list.length - done;
          const parts = [`${done}/${list.length} feita${done === 1 ? '' : 's'}`];
          if (missed) parts.push(`${missed} perdida${missed > 1 ? 's' : ''}`);
          const line = uiText(this.scene, X + 18, y, `${shift.label}: ${parts.join(', ')}`, {
            size: 14,
            color: missed ? '#a0432f' : '#3f8a33',
          });
          items.push(line);
          y += line.height + 4;
          continue;
        }
        const head = uiText(this.scene, X + 18, y, `${shift.label.toUpperCase()} · até ${clockLabel(shift.to)}`, {
          size: 12,
          bold: true,
          color: '#8a2a1e',
        });
        items.push(head);
        y += head.height + 4;
        for (const t of list) {
          const def = daily.def(t.id);
          const isDone = daily.isDone(t.id);
          const counter = def.required > 1 ? ` (${Math.min(t.progress, def.required)}/${def.required})` : '';
          const color = isDone ? '#8a7356' : PAL.ui.ink;
          const txt = uiText(this.scene, X + 42, y, def.text + counter, { size: 16, color, wrap: W - 62 });
          checks.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(X + 18, y + 2, 16, 16);
          checks.fillStyle(hexToNumber(isDone ? '#cfe8b0' : '#fff8e6'), 1).fillRect(X + 20, y + 4, 12, 12);
          if (isDone) {
            checks.fillStyle(hexToNumber('#3f8a33'), 1);
            checks.fillRect(X + 22, y + 9, 2, 2);
            checks.fillRect(X + 24, y + 11, 2, 2);
            checks.fillRect(X + 26, y + 9, 2, 2);
            checks.fillRect(X + 28, y + 7, 2, 2);
            checks.fillRect(X + 30, y + 5, 2, 2);
          }
          items.push(txt);
          y += txt.height + 6;
        }
      }
    }
    y = this.missionBlock(items, y);
    drawPanel(g, X, Y, W, y - Y + 12);
    this.bottom = y + 12;
    this.root.add(items);
    this.finish(g);
  }

  /** Missão de colega em andamento (embaixo das tarefas). */
  private missionBlock(items: Phaser.GameObjects.GameObject[], y: number, inQuest = false): number {
    // conhecer os colegas (quando o painel mostra as tarefas do dia)
    const qs = this.ctx.quests;
    if (!inQuest && qs.status('conhecer_colegas') === 'active' && !this.collapsed) {
      const n = qs.progressOf('conhecer_colegas', 'conhecer');
      const head = uiText(this.scene, X + 18, y, 'MISSÃO', { size: 12, bold: true, color: '#2a6a9a' });
      const txt = uiText(this.scene, X + 18, y + head.height + 4, `Conheça seus colegas (${n}/${COLLEAGUES_TO_MEET})`, { size: 15, wrap: W - 36 });
      items.push(head, txt);
      y += head.height + txt.height + 10;
    }
    if (inQuest && this.ctx.time.day === 1 && qs.status('primeiro_dia') === 'completed' && !this.collapsed) {
      const t = uiText(this.scene, X + 18, y, 'Quando quiser, saia pela porta da frente pra encerrar o dia.', { size: 13, color: PAL.ui.inkSoft, wrap: W - 36 });
      items.push(t);
      y += t.height + 6;
    }
    // amigo secreto (dia da festa na casa da Anna)
    const f = this.ctx.world.flags;
    const day = this.ctx.time.day;
    if (isPartyDay(day) && f.amigoDia === day && f.festaFeita !== day && !this.collapsed) {
      const t = SECRET_TARGETS[Number(f.amigoAlvo) - 1];
      if (t) {
        const head = uiText(this.scene, X + 18, y, 'AMIGO SECRETO · FESTA 17:00', { size: 12, bold: true, color: '#a0306a' });
        const txt = uiText(this.scene, X + 18, y + head.height + 4, `Presente pra ${CHARACTERS[t.id].name} (${t.hint})`, { size: 15, wrap: W - 36 });
        items.push(head, txt);
        y += head.height + txt.height + 10;
      }
    }
    const mi = Number(this.ctx.world.flags.missao ?? 0);
    const mission = mi > 0 ? MISSIONS[mi - 1] : null;
    if (mission && !this.collapsed) {
      const back = Number(this.ctx.world.flags.missaoEtapa ?? 0) === 1 && mission.objective.kind !== 'bring';
      const head = uiText(this.scene, X + 18, y, `MISSÃO · ${CHARACTERS[mission.giver].name.toUpperCase()}`, { size: 12, bold: true, color: '#2a6a9a' });
      const txt = uiText(this.scene, X + 18, y + head.height + 4, back ? `Volte e fale com ${CHARACTERS[mission.giver].name}` : mission.goal, {
        size: 15,
        wrap: W - 36,
      });
      items.push(head, txt);
      y += head.height + txt.height + 10;
    }
    return y;
  }

  setVisible(v: boolean): void {
    this.root.setVisible(v);
  }
}
