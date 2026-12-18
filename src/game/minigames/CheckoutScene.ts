import { onNumpadDigit } from '../ui/numpad';
import Phaser from 'phaser';
import { hexToNumber, PAL } from '../art/palette';
import { makeTexture } from '../art/Painter';
import { CUSTOMER_VARIANTS, customerKey, makeCustomerTextures } from '../art/CustomerArt';
import { sfx } from '../audio/AudioEngine';
import { BASE_WIDTH, GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { EventBus, GameEvents } from '../events';
import { adaptText } from '../protagonist';
import { formatMoney } from '../systems/StatsSystem';
import { drawPanel, uiText } from '../ui/uiKit';

/**
 * Minijogo do caixa 2 (tarefa "Ajudar no caixa 2 na hora do pico").
 *
 * Cada cliente passa pelas etapas:
 *  1. Bipar os produtos: o visor mostra o preço da etiqueta e o preço que o
 *     sistema bipou. Se for igual, "Passar"; se não, "Preço errado" (corrige).
 *  2. Troco: o cliente paga em dinheiro e você escolhe o troco certo.
 * Clientes difíceis: a das moedinhas de 10 centavos (contar se deu o valor)
 * e o do cupom vencido de 2018 (aceitar ou recusar).
 */

/** A tela foi desenhada para 960 de largura; em tela mais larga fica centralizada. */
const DX = (GAME_WIDTH - BASE_WIDTH) / 2;

type Shape = 'bag' | 'can' | 'bottle' | 'box' | 'pack';

interface Product {
  name: string;
  price: number;
  shape: Shape;
  color: number;
}

const PRODUCTS: Product[] = [
  { name: 'Arroz 5 kg', price: 2490, shape: 'bag', color: 0xf2ead8 },
  { name: 'Feijão 1 kg', price: 749, shape: 'bag', color: 0xa0603a },
  { name: 'Óleo de soja', price: 699, shape: 'bottle', color: 0xf2c230 },
  { name: 'Café 500 g', price: 1690, shape: 'pack', color: 0x6a3a22 },
  { name: 'Macarrão', price: 429, shape: 'pack', color: 0xe8b040 },
  { name: 'Leite 1 L', price: 479, shape: 'box', color: 0xe8f0f8 },
  { name: 'Miojo', price: 199, shape: 'pack', color: 0xd8402a },
  { name: 'Milho em lata', price: 349, shape: 'can', color: 0x3aa04a },
  { name: 'Biscoito recheado', price: 399, shape: 'pack', color: 0x7a4ab0 },
  { name: 'Sabão em pó', price: 990, shape: 'box', color: 0x2a7ad8 },
  { name: 'Extrato de tomate', price: 289, shape: 'can', color: 0xc8302a },
  { name: 'Refrigerante 2 L', price: 899, shape: 'bottle', color: 0x2a2a2a },
];

type Step =
  | { kind: 'scan'; item: Product; scanned: number }
  | { kind: 'coupon'; item: Product }
  | { kind: 'coins'; total: number; coins: number }
  | { kind: 'change'; total: number; paid: number; options: number[]; correct: number };

type CustomerKind = 'normal' | 'coins' | 'coupon';

interface Customer {
  kind: CustomerKind;
  look: number;
  greeting: string;
  steps: Step[];
}

export interface CheckoutSceneData {
  /** Quantos clientes faltam para a tarefa. */
  customers: number;
}

export interface CheckoutResult {
  served: number;
  mistakes: number;
  tips: number;
}

interface Button {
  zone: Phaser.GameObjects.Zone;
  g: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  x: number;
  y: number;
  w: number;
  h: number;
  action: () => void;
}

const GREETINGS = [
  'Boa tarde! Só isso mesmo, moça.',
  'Oi, tudo bem? Tô com pressa, viu.',
  'Passa aí que eu tô atrasado pro almoço.',
  'Esse caixa é o rápido, né? Ótimo.',
  'Boa tarde. Vocês aceitam cartão da loja? Brincadeira, é dinheiro.',
];

const HAPPY = ['Obrigada, querida!', 'Valeu! Atendimento nota dez.', 'Rapidinho, hein! Gostei.', 'Brigado, bom trabalho!'];
const GRUMPY = ['Hmm. Na próxima confere direito, tá?', 'Ô moça, presta atenção!', 'Vou falar com a fiscal...', 'Tá bom, tá bom...'];

const fmt = (c: number) => formatMoney(c);

export class CheckoutScene extends Phaser.Scene {
  private queue: Customer[] = [];
  private current!: Customer;
  private stepIdx = 0;
  private served = 0;
  private mistakes = 0;
  private custMistakes = 0;
  private tips = 0;
  private total = 0;
  private busy = false;
  private buttons: Button[] = [];
  private focus = 0;

  // pedaços da tela
  private header!: Phaser.GameObjects.Text;
  private bubble!: Phaser.GameObjects.Text;
  private bubbleBg!: Phaser.GameObjects.Graphics;
  private person!: Phaser.GameObjects.Image;
  private screenLines!: Phaser.GameObjects.Text;
  private screenTotal!: Phaser.GameObjects.Text;
  private prompt!: Phaser.GameObjects.Text;
  private stage: Phaser.GameObjects.GameObject[] = [];
  private belt!: Phaser.GameObjects.TileSprite;

  constructor() {
    super('CheckoutScene');
  }

  create(data: CheckoutSceneData): void {
    makeCustomerTextures(this);
    this.makeTextures();
    this.queue = [];
    this.served = 0;
    this.mistakes = 0;
    this.tips = 0;
    this.busy = false;
    this.finished = false;
    this.buttons = [];
    const n = Math.max(1, data.customers);
    // um cliente difícil por sessão (o segundo, se tiver mais de um)
    const specialAt = n >= 2 ? 1 : Math.random() < 0.5 ? 0 : -1;
    const special: CustomerKind = Math.random() < 0.5 ? 'coins' : 'coupon';
    for (let i = 0; i < n; i++) this.queue.push(this.makeCustomer(i === specialAt ? special : 'normal'));

    this.drawStatic();
    this.setupKeys();
    this.cameras.main.fadeIn(200, 20, 12, 8);
    this.nextCustomer();
  }

  // ------------------------------------------------------------ clientes

  private makeCustomer(kind: CustomerKind): Customer {
    const look = Math.floor(Math.random() * CUSTOMER_VARIANTS);
    const steps: Step[] = [];
    if (kind === 'coins') {
      // compra pequena (até R$ 6,00 = 60 moedas), pra dar pra contar
      const cheap = Phaser.Utils.Array.Shuffle(PRODUCTS.filter((p) => p.price < 450));
      const items = [cheap[0]];
      const second = cheap.slice(1).find((p) => cheap[0].price + p.price <= 600);
      if (second) items.push(second);
      let total = 0;
      for (const it of items) {
        steps.push({ kind: 'scan', item: it, scanned: it.price });
        total += it.price;
      }
      // às vezes faltam algumas moedinhas
      const short = Math.random() < 0.5 ? 10 * Phaser.Math.Between(1, 3) : 0;
      // arredonda o total para múltiplo de 10 centavos (só moedas de 10)
      total = Math.ceil(total / 10) * 10;
      steps.push({ kind: 'coins', total, coins: (total - short) / 10 });
      return { kind, look, greeting: 'Oi! Vou pagar trocadinho, tá? Juntei a semana toda.', steps };
    }
    const count = Phaser.Math.Between(3, 4);
    const items = Phaser.Utils.Array.Shuffle([...PRODUCTS]).slice(0, count);
    // um produto com o preço do sistema diferente da etiqueta (na maioria dos clientes)
    const wrongIdx = Math.random() < 0.75 ? Phaser.Math.Between(0, count - 1) : -1;
    items.forEach((it, i) => {
      const off = i === wrongIdx ? Phaser.Utils.Array.GetRandom([200, 100, 50, -100, 300, 1000]) : 0;
      steps.push({ kind: 'scan', item: it, scanned: Math.max(99, it.price + off) });
    });
    if (kind === 'coupon') {
      const at = Phaser.Math.Between(1, steps.length - 1);
      steps.splice(at, 0, { kind: 'coupon', item: items[Math.min(at, items.length - 1)] });
    }
    // o troco é montado quando a etapa chega (depende do total corrigido)
    steps.push({ kind: 'change', total: 0, paid: 0, options: [], correct: 0 });
    return {
      kind,
      look,
      greeting: kind === 'coupon' ? 'Boa tarde! Tenho um cupom de desconto aqui, ó.' : Phaser.Utils.Array.GetRandom(GREETINGS),
      steps,
    };
  }

  private nextCustomer(): void {
    const c = this.queue.shift();
    if (!c) {
      this.finish();
      return;
    }
    this.current = c;
    this.stepIdx = 0;
    this.total = 0;
    this.custMistakes = 0;
    this.person.setTexture(customerKey(c.look), 0).setAlpha(0).setX(DX + 150 - 40);
    this.tweens.add({ targets: this.person, x: DX + 150, alpha: 1, duration: 300, ease: 'Sine.easeOut' });
    this.refreshHeader();
    this.say(c.greeting);
    this.time.delayedCall(450, () => this.showStep());
  }

  private refreshHeader(): void {
    const n = this.served + 1;
    const all = this.served + this.queue.length + 1;
    this.header.setText(`CAIXA 2 · HORA DO PICO · cliente ${Math.min(n, all)} de ${all}`);
  }

  // ------------------------------------------------------------ etapas

  private showStep(): void {
    this.clearStage();
    const step = this.current.steps[this.stepIdx];
    this.updateScreen();
    switch (step.kind) {
      case 'scan':
        this.slideItem(step.item);
        this.prompt.setText(`A etiqueta da prateleira diz ${fmt(step.item.price)}. O sistema bipou ${fmt(step.scanned)}. Confere?`);
        this.setButtons([
          { label: 'Passar (bate)', action: () => this.answerScan(true) },
          { label: 'Preço errado!', action: () => this.answerScan(false) },
        ]);
        break;
      case 'coupon':
        this.showCoupon(step.item);
        this.say('Esse cupom dá 50% no produto, olha aqui!');
        this.prompt.setText('O cupom diz "Válido até 12/2018". Aceita?');
        this.setButtons([
          { label: 'Aceitar cupom', action: () => this.answerCoupon(true) },
          { label: 'Recusar (vencido)', action: () => this.answerCoupon(false) },
        ]);
        break;
      case 'coins': {
        this.showCoins(step.coins);
        this.say(`Tá tudo aí, ${fmt(step.total)} certinho! Pode contar.`);
        this.prompt.setText(`Total: ${fmt(step.total)}. Despejaram um monte de moedas de 10 centavos no balcão. Deu o valor certo?`);
        const short = step.total - step.coins * 10;
        const wrongShort = short > 0 ? short : 10 * Phaser.Math.Between(1, 3);
        const opts = Phaser.Utils.Array.Shuffle([
          { label: 'Deu certinho', ok: short === 0 },
          { label: `Faltou ${fmt(wrongShort)}`, ok: short > 0 },
        ]);
        this.setButtons(opts.map((o) => ({ label: o.label, action: () => this.answerCoins(o.ok, short) })));
        break;
      }
      case 'change': {
        const total = this.total;
        const bills = [500, 1000, 2000, 5000, 10000];
        const paid = bills.find((b) => b > total) ?? Math.ceil(total / 10000) * 10000 + 10000;
        const correct = paid - total;
        const set = new Set<number>([correct]);
        const tries = [correct + 100, correct - 100, correct + 1000, correct - 50, correct + 50, correct + 200];
        for (const t of Phaser.Utils.Array.Shuffle(tries)) if (t > 0 && set.size < 3) set.add(t);
        const options = Phaser.Utils.Array.Shuffle([...set]);
        step.total = total;
        step.paid = paid;
        step.options = options;
        step.correct = correct;
        this.showBill(paid);
        this.say(`Toma aqui, ${fmt(paid)}.`);
        this.prompt.setText(`Total: ${fmt(total)}. O cliente pagou ${fmt(paid)}. Qual é o troco?`);
        this.setButtons(options.map((o) => ({ label: fmt(o), action: () => this.answerChange(o === correct, correct) })));
        break;
      }
    }
  }

  private answerScan(passes: boolean): void {
    const step = this.current.steps[this.stepIdx] as Extract<Step, { kind: 'scan' }>;
    const ok = step.scanned === step.item.price;
    if (passes === ok) {
      sfx('beep3');
      this.total += step.item.price;
      this.flash(ok ? 'BIP!' : 'Preço corrigido!', '#3f8a33');
      if (!ok) this.say(Phaser.Utils.Array.GetRandom(['Ainda bem que você viu!', 'Eu ia reclamar, hein!', 'Olha só, atenta!']));
    } else {
      sfx('error');
      this.miss();
      if (ok) {
        // chamou de errado um preço que estava certo: atrasa a fila
        this.total += step.item.price;
        this.flash('Estava certo...', '#a0432f');
        this.say('Moça, tá certo o preço, pode passar...');
      } else {
        // passou o preço errado: o cliente reclama e você corrige
        this.total += step.item.price;
        this.flash('Cobrou errado!', '#a0432f');
        this.say(`Ô! Na prateleira tava ${fmt(step.item.price)}!`);
      }
    }
    this.advance();
  }

  private answerCoupon(accept: boolean): void {
    const step = this.current.steps[this.stepIdx] as Extract<Step, { kind: 'coupon' }>;
    if (!accept) {
      sfx('blip');
      this.flash('Cupom recusado', '#3f8a33');
      this.say('Ah, mas em 2018 ele valia... tá bom, tá bom.');
    } else {
      sfx('error');
      this.miss();
      this.total -= Math.round(step.item.price / 2);
      this.flash('Cupom de 2018 aceito...', '#a0432f');
      this.say('Eba! Tenho mais 40 desses em casa.');
    }
    this.advance();
  }

  private answerCoins(ok: boolean, short: number): void {
    if (ok) {
      sfx('coin');
      this.flash(short ? 'Bem contado!' : 'Conta certa!', '#3f8a33');
      this.say(short ? `Ai, é verdade, faltou ${fmt(short)}. Toma aqui.` : 'Eu falei que tava certinho!');
    } else {
      sfx('error');
      this.miss();
      this.flash(short ? 'Faltaram moedinhas...' : 'Estava certo...', '#a0432f');
      this.say(short ? 'Hehe. Ninguém nunca conta.' : 'Eu CONTEI, moça. Três vezes.');
    }
    this.advance(true);
  }

  private answerChange(ok: boolean, correct: number): void {
    if (ok) {
      sfx('coin');
      this.flash(`Troco certo: ${fmt(correct)}`, '#3f8a33');
    } else {
      sfx('error');
      this.miss();
      this.flash(`O troco era ${fmt(correct)}`, '#a0432f');
      this.say('Opa, peraí, o troco tá errado!');
    }
    this.advance(true);
  }

  private miss(): void {
    this.mistakes++;
    this.custMistakes++;
    this.cameras.main.shake(120, 0.004);
  }

  /** Próxima etapa; se acabou o cliente, despede e chama o próximo. */
  private advance(last = false): void {
    this.busy = true;
    this.setButtons([]);
    this.stepIdx++;
    const done = last || this.stepIdx >= this.current.steps.length;
    this.time.delayedCall(done ? 1100 : 800, () => {
      this.busy = false;
      if (!done) {
        this.showStep();
        return;
      }
      this.served++;
      const perfect = this.custMistakes === 0;
      if (perfect) {
        this.tips += 100;
        this.say(`${Phaser.Utils.Array.GetRandom(HAPPY)} Deixa R$ 1,00 pra caixinha.`);
        sfx('coin');
      } else this.say(Phaser.Utils.Array.GetRandom(GRUMPY));
      this.clearStage();
      this.prompt.setText(perfect ? 'Cliente atendido sem nenhum erro!' : 'Cliente atendido.');
      this.time.delayedCall(1200, () => {
        this.tweens.add({ targets: this.person, x: DX + 150 + 60, alpha: 0, duration: 260 });
        this.time.delayedCall(320, () => this.nextCustomer());
      });
    });
  }

  private finished = false;

  private finish(): void {
    if (this.finished) return;
    this.finished = true;
    const res: CheckoutResult = { served: this.served, mistakes: this.mistakes, tips: this.tips };
    this.cameras.main.fadeOut(180, 20, 12, 8);
    this.time.delayedCall(200, () => {
      EventBus.emit(GameEvents.CheckoutClosed, res);
      this.scene.stop();
    });
  }

  // ------------------------------------------------------------ tela

  private drawStatic(): void {
    const g = this.add.graphics();
    g.fillStyle(0x2a1a12, 1).fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    // piso da loja
    for (let y = 0; y < GAME_HEIGHT; y += 24) {
      for (let x = 0; x < GAME_WIDTH; x += 24) {
        g.fillStyle((x / 24 + y / 24) % 2 ? 0xd8ccb4 : 0xcfc2a8, 1).fillRect(x, y, 23, 23);
      }
    }
    g.fillStyle(0x000000, 0.25).fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    // balcão do caixa
    g.fillStyle(0x5a3420, 1).fillRect(DX + 260, 196, 700, 150);
    g.fillStyle(0xe8dcc0, 1).fillRect(DX + 264, 200, 692, 142);
    g.fillStyle(0xcfc0a0, 1).fillRect(DX + 264, 330, 692, 12);
    // esteira
    this.belt = this.add.tileSprite(DX + 290, 236, 300, 64, 'co_belt').setOrigin(0);
    g.fillStyle(0x2a1a12, 1).fillRect(DX + 286, 232, 308, 4).fillRect(DX + 286, 300, 308, 4);
    // leitor (vidro com laser)
    g.fillStyle(0x2a1a12, 1).fillRect(DX + 600, 228, 96, 80);
    g.fillStyle(0x3a4a5a, 1).fillRect(DX + 604, 232, 88, 72);
    g.fillStyle(0x5a7a9a, 1).fillRect(DX + 610, 238, 76, 60);
    g.fillStyle(0xd8402a, 0.8).fillRect(DX + 612, 266, 72, 2);
    // visor
    drawPanel(g, DX + 712, 40, 228, 170);
    g.fillStyle(0x1a2a1a, 1).fillRect(DX + 724, 54, 204, 120);
    this.add.existing(g);
    this.header = uiText(this, DX + 20, 14, '', { size: 18, bold: true, color: '#fff2cf', stroke: true });
    const quit = uiText(this, GAME_WIDTH - 16, 14, document.body.classList.contains('touch') ? '[ Sair ]' : 'Esc: sair', { size: 16, bold: true, color: '#f0dcb0', stroke: true })
      .setOrigin(1, 0)
      .setInteractive({ useHandCursor: true });
    quit.on('pointerdown', () => this.finish());
    uiText(this, DX + 826, 182, 'VISOR', { size: 12, bold: true, color: PAL.ui.inkSoft }).setOrigin(0.5);
    this.screenLines = uiText(this, DX + 732, 60, '', { size: 14, color: '#9af27a', wrap: 190 });
    this.screenTotal = uiText(this, DX + 732, 150, '', { size: 16, bold: true, color: '#d8ff9a' });

    // cliente
    this.person = this.add.image(DX + 150, 330, customerKey(0), 0).setOrigin(0.5, 1).setScale(4);
    this.bubbleBg = this.add.graphics();
    this.bubble = uiText(this, DX + 40, 50, '', { size: 16, color: PAL.ui.ink, wrap: 320 });

    // pergunta + botões
    const pg = this.add.graphics();
    drawPanel(pg, DX + 20, 360, 920, 164);
    this.prompt = uiText(this, DX + 44, 378, '', { size: 18, color: PAL.ui.ink, wrap: 872 });
  }

  private say(text: string): void {
    this.bubble.setText(adaptText(text));
    const w = Math.min(340, this.bubble.width + 24);
    const h = this.bubble.height + 18;
    const x = DX + 28;
    const y = 40;
    this.bubbleBg.clear();
    this.bubbleBg.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(x - 2, y - 2, w + 4, h + 4);
    this.bubbleBg.fillStyle(hexToNumber(PAL.ui.paper), 1).fillRect(x, y, w, h);
    this.bubbleBg.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(x + 100, y + h + 2, 8, 6);
    this.bubbleBg.fillStyle(hexToNumber(PAL.ui.paper), 1).fillRect(x + 102, y + h, 4, 5);
    this.bubble.setPosition(x + 12, y + 9);
  }

  private updateScreen(): void {
    const step = this.current.steps[this.stepIdx];
    let lines = '';
    if (step.kind === 'scan') lines = `${step.item.name}\nBIP: ${fmt(step.scanned)}`;
    else if (step.kind === 'coupon') lines = `CUPOM\n${step.item.name} -50%`;
    else if (step.kind === 'coins') lines = 'PAGAMENTO EM MOEDAS\ncada uma = R$ 0,10\n10 por fileira';
    else lines = 'PAGAMENTO\nDINHEIRO';
    this.screenLines.setText(lines);
    const total = step.kind === 'coins' ? step.total : this.total;
    this.screenTotal.setText(`TOTAL ${fmt(total)}`);
  }

  private flash(text: string, color: string): void {
    const t = uiText(this, DX + 648, 214, text, { size: 16, bold: true, color, stroke: true }).setOrigin(0.5, 1);
    this.tweens.add({ targets: t, y: 190, alpha: 0, delay: 500, duration: 500, onComplete: () => t.destroy() });
    this.updateScreen();
  }

  private clearStage(): void {
    this.stage.forEach((o) => o.destroy());
    this.stage = [];
  }

  /** Produto entra pela esteira até o leitor, com a etiqueta de preço. */
  private slideItem(p: Product): void {
    const img = this.add.image(DX + 300, 268, `co_${p.shape}`).setScale(3).setTint(p.color);
    const label = uiText(this, DX + 300, 312, p.name, { size: 12, bold: true, color: PAL.ui.ink }).setOrigin(0.5, 0);
    const tagG = this.add.graphics();
    const tag = uiText(this, 0, 0, fmt(p.price), { size: 14, bold: true, color: '#8a2a1e' }).setOrigin(0.5);
    const tagBox = this.add.container(DX + 300, 214, [tagG, tag]);
    tagG.fillStyle(0x2a1a12, 1).fillRect(-tag.width / 2 - 7, -13, tag.width + 14, 26);
    tagG.fillStyle(0xf2c230, 1).fillRect(-tag.width / 2 - 5, -11, tag.width + 10, 22);
    this.stage.push(img, label, tagBox);
    this.tweens.add({ targets: [img, label, tagBox], x: DX + 648, duration: 520, ease: 'Sine.easeOut' });
    this.tweens.add({ targets: this.belt, tilePositionX: this.belt.tilePositionX - 120, duration: 520 });
  }

  private showCoupon(p: Product): void {
    const g = this.add.graphics();
    const x = DX + 340;
    const y = 214;
    g.fillStyle(0x2a1a12, 1).fillRect(x - 2, y - 2, 224, 104);
    g.fillStyle(0xfff6dc, 1).fillRect(x, y, 220, 100);
    for (let i = 0; i < 220; i += 10) g.fillStyle(0xd8402a, 1).fillRect(x + i, y, 5, 4);
    const t = uiText(this, x + 110, y + 14, `CUPOM 50% OFF\n${p.name}\nVálido até 12/2018`, { size: 15, bold: true, color: '#8a2a1e', align: 'center' }).setOrigin(0.5, 0);
    this.stage.push(g, t);
  }

  private showCoins(n: number): void {
    const g = this.add.graphics();
    const x0 = DX + 318;
    const y0 = 214;
    // em fileiras de 10, pra dar pra contar
    for (let i = 0; i < n; i++) {
      const cx = x0 + (i % 10) * 22;
      const cy = y0 + Math.floor(i / 10) * 20;
      g.fillStyle(0x5a4a20, 1).fillCircle(cx + 1, cy + 2, 8);
      g.fillStyle(0xd8b040, 1).fillCircle(cx, cy, 8);
      g.fillStyle(0xf2d870, 1).fillCircle(cx - 2, cy - 2, 4);
    }
    this.stage.push(g);
  }

  private showBill(cents: number): void {
    const g = this.add.graphics();
    const x = DX + 360;
    const y = 222;
    const color = cents >= 10000 ? 0x4a8ad8 : cents >= 5000 ? 0xe8a040 : cents >= 2000 ? 0xe8d040 : cents >= 1000 ? 0xd85a6a : 0x7aa0d8;
    g.fillStyle(0x2a1a12, 1).fillRect(x - 2, y - 2, 164, 84);
    g.fillStyle(color, 1).fillRect(x, y, 160, 80);
    g.fillStyle(0xffffff, 0.35).fillCircle(x + 40, y + 40, 24);
    const t = uiText(this, x + 104, y + 40, fmt(cents), { size: 20, bold: true, color: '#2a1a12' }).setOrigin(0.5);
    this.stage.push(g, t);
  }

  // ------------------------------------------------------------ botões e teclas

  private setButtons(list: { label: string; action: () => void }[]): void {
    this.buttons.forEach((b) => {
      b.zone.destroy();
      b.g.destroy();
      b.label.destroy();
    });
    this.buttons = [];
    if (!list.length) return;
    const w = list.length === 3 ? 260 : 340;
    const gap = 24;
    const totalW = list.length * w + (list.length - 1) * gap;
    const x0 = DX + 480 - totalW / 2;
    const y = 446;
    list.forEach((b, i) => {
      const x = x0 + i * (w + gap);
      const g = this.add.graphics();
      const label = uiText(this, x + w / 2, y + 28, b.label, { size: 18, bold: true, color: PAL.ui.ink }).setOrigin(0.5);
      const zone = this.add.zone(x, y, w, 56).setOrigin(0).setInteractive({ useHandCursor: true });
      const btn: Button = { zone, g, label, x, y, w, h: 56, action: b.action };
      zone.on('pointerdown', () => {
        if (this.busy) return;
        this.focus = i;
        this.drawButtons();
        b.action();
      });
      this.buttons.push(btn);
    });
    this.focus = 0;
    this.drawButtons();
  }

  private drawButtons(): void {
    this.buttons.forEach((b, i) => {
      const on = i === this.focus;
      b.g.clear();
      b.g.fillStyle(hexToNumber(PAL.ui.frameDark), 1).fillRect(b.x, b.y, b.w, b.h);
      b.g.fillStyle(on ? 0xf0c43a : 0xfff2cf, 1).fillRect(b.x + 3, b.y + 3, b.w - 6, b.h - 6);
      b.label.setColor(on ? '#2a1a12' : PAL.ui.ink);
    });
  }

  private setupKeys(): void {
    const kb = this.input.keyboard!;
    const move = (d: number) => {
      if (!this.buttons.length || this.busy) return;
      this.focus = (this.focus + d + this.buttons.length) % this.buttons.length;
      sfx('blip');
      this.drawButtons();
    };
    const press = () => {
      if (this.busy || !this.buttons.length) return;
      this.buttons[this.focus].action();
    };
    for (const k of ['LEFT', 'A', 'UP', 'W']) kb.on(`keydown-${k}`, () => move(-1));
    for (const k of ['RIGHT', 'D', 'DOWN', 'S']) kb.on(`keydown-${k}`, () => move(1));
    kb.on('keydown-E', press);
    kb.on('keydown-ENTER', press);
    kb.on('keydown-SPACE', press);
    const pick = (i: number) => {
      if (this.busy || i >= this.buttons.length) return;
      this.focus = i;
      this.drawButtons();
      this.buttons[i].action();
    };
    ['ONE', 'TWO', 'THREE'].forEach((k, i) => kb.on(`keydown-${k}`, () => pick(i)));
    onNumpadDigit(this, (n) => n <= 3 && pick(n - 1));
    // sair no meio: os clientes já atendidos contam
    kb.on('keydown-ESC', () => this.finish());
    kb.on('keydown-M', () => this.finish());
  }

  // ------------------------------------------------------------ texturas

  private makeTextures(): void {
    const o = '#2a1a12';
    makeTexture(this, 'co_belt', 24, 64, (p) => {
      p.rect(0, 0, 24, 64, '#3a3a3e');
      p.rect(0, 0, 3, 64, '#2a2a2e');
      p.rect(12, 0, 1, 64, '#4a4a50');
    });
    // formas em tons claros: a cor do produto vem do tint
    makeTexture(this, 'co_bag', 16, 18, (p) => {
      p.rect(2, 1, 12, 17, o);
      p.rect(3, 2, 10, 15, '#ffffff');
      p.rect(3, 2, 10, 2, '#d8d8d8');
      p.rect(5, 8, 6, 4, '#bdbdbd');
    });
    makeTexture(this, 'co_can', 12, 14, (p) => {
      p.rect(1, 0, 10, 14, o);
      p.rect(2, 1, 8, 12, '#ffffff');
      p.rect(2, 1, 8, 1, '#c8c8c8');
      p.rect(2, 12, 8, 1, '#c8c8c8');
      p.rect(3, 5, 6, 3, '#d8d8d8');
    });
    makeTexture(this, 'co_bottle', 10, 20, (p) => {
      p.rect(3, 0, 4, 4, o);
      p.rect(4, 0, 2, 3, '#e8e8e8');
      p.rect(1, 4, 8, 16, o);
      p.rect(2, 5, 6, 14, '#ffffff');
      p.rect(2, 10, 6, 4, '#d0d0d0');
    });
    makeTexture(this, 'co_box', 14, 18, (p) => {
      p.rect(0, 0, 14, 18, o);
      p.rect(1, 1, 12, 16, '#ffffff');
      p.rect(1, 1, 12, 3, '#d8d8d8');
      p.rect(3, 7, 8, 5, '#c8c8c8');
    });
    makeTexture(this, 'co_pack', 18, 12, (p) => {
      p.rect(0, 1, 18, 11, o);
      p.rect(1, 2, 16, 9, '#ffffff');
      p.rect(1, 2, 2, 9, '#d8d8d8');
      p.rect(15, 2, 2, 9, '#d8d8d8');
      p.rect(6, 4, 6, 5, '#c8c8c8');
    });
  }
}
