/**
 * Controles de toque para celular e tablet.
 *
 * Desenha um direcional (joystick) à esquerda e botões à direita por cima do
 * jogo. Cada toque vira o mesmo "aperto de tecla" do teclado (setas, E, F,
 * Tab, C, Esc), então menus, diálogos e tarefas funcionam sem mudança.
 */

type KeyDef = { key: string; code: string; keyCode: number };

const KEYS = {
  up: { key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 },
  down: { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40 },
  left: { key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37 },
  right: { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 },
  e: { key: 'e', code: 'KeyE', keyCode: 69 },
  f: { key: 'f', code: 'KeyF', keyCode: 70 },
  tab: { key: 'Tab', code: 'Tab', keyCode: 9 },
  c: { key: 'c', code: 'KeyC', keyCode: 67 },
  esc: { key: 'Escape', code: 'Escape', keyCode: 27 },
} satisfies Record<string, KeyDef>;

function send(type: 'keydown' | 'keyup', k: KeyDef): void {
  const ev = new KeyboardEvent(type, { key: k.key, code: k.code, bubbles: true, cancelable: true });
  // o Phaser lê keyCode, que não pode ser passado no construtor
  Object.defineProperty(ev, 'keyCode', { get: () => k.keyCode });
  Object.defineProperty(ev, 'which', { get: () => k.keyCode });
  window.dispatchEvent(ev);
}

/** É um aparelho de toque (celular/tablet)? */
export function isTouchDevice(): boolean {
  return (
    window.matchMedia?.('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0
  );
}

/** O navegador deixa pôr a página em tela cheia? (no iPhone, não) */
export function canFullscreen(): boolean {
  return !!document.documentElement.requestFullscreen && document.fullscreenEnabled !== false;
}

/** iPhone/iPad no Safari, fora do modo "Tela de Início". */
export function isIosBrowser(): boolean {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = (navigator as Navigator & { standalone?: boolean }).standalone === true || window.matchMedia?.('(display-mode: standalone)').matches;
  return ios && !standalone;
}

/**
 * Liga/desliga a tela cheia. O navegador só aceita isso logo depois de um
 * toque, então o pedido é feito quando o dedo sai da tela.
 */
export function toggleFullscreen(): void {
  if (!canFullscreen()) return;
  const run = () => {
    window.removeEventListener('pointerup', run, true);
    window.removeEventListener('touchend', run, true);
    if (document.fullscreenElement) void document.exitFullscreen();
    else
      void document.documentElement
        .requestFullscreen({ navigationUI: 'hide' })
        .then(() => (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape'))
        .catch(() => undefined);
  };
  window.addEventListener('pointerup', run, true);
  window.addEventListener('touchend', run, true);
}

export function setupTouchControls(): void {
  if (!isTouchDevice()) return;
  document.body.classList.add('touch');

  const root = document.createElement('div');
  root.className = 'touch-ui';
  root.innerHTML = `
    <div class="stick-zone"></div>
    <div class="stick" aria-label="Direcional"><div class="stick-knob"></div></div>
    <div class="buttons">
      <button class="btn btn-e" data-k="e" aria-label="Interagir">E</button>
      <button class="btn btn-f" data-k="f" aria-label="Usar item">F</button>
    </div>
    <div class="rotate">
      <div class="rotate-phone"></div>
      <p>Gire o celular para a horizontal</p>
    </div>
  `;
  document.body.appendChild(root);

  // ---- botões
  root.querySelectorAll<HTMLButtonElement>('button[data-k]').forEach((b) => {
    const k = KEYS[b.dataset.k as keyof typeof KEYS];
    let held = false;
    let downAt = 0;
    const down = (e: PointerEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (held) return;
      held = true;
      downAt = performance.now();
      b.classList.add('on');
      b.setPointerCapture?.(e.pointerId);
      send('keydown', k);
    };
    // toque muito rápido: segura a tecla por pelo menos 80 ms para o jogo enxergar
    const up = (e: PointerEvent) => {
      e.preventDefault();
      if (!held) return;
      held = false;
      b.classList.remove('on');
      const wait = Math.max(0, 80 - (performance.now() - downAt));
      window.setTimeout(() => send('keyup', k), wait);
    };
    b.addEventListener('pointerdown', down);
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    // o navegador "perdeu" o dedo (acontece no iPhone): solta a tecla mesmo assim
    b.addEventListener('lostpointercapture', up);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  // ---- direcional
  const stick = root.querySelector<HTMLDivElement>('.stick')!;
  const knob = root.querySelector<HTMLDivElement>('.stick-knob')!;
  const pressed = { up: false, down: false, left: false, right: false };
  let pointer: number | null = null;
  let cx = 0;
  let cy = 0;

  const setDir = (dir: keyof typeof pressed, on: boolean) => {
    if (pressed[dir] === on) return;
    pressed[dir] = on;
    send(on ? 'keydown' : 'keyup', KEYS[dir]);
  };
  const release = () => {
    pointer = null;
    knob.style.transform = 'translate(-50%, -50%)';
    stick.classList.remove('on');
    // volta pro lugar de sempre
    stick.style.left = '';
    stick.style.top = '';
    stick.style.bottom = '';
    (Object.keys(pressed) as (keyof typeof pressed)[]).forEach((d) => setDir(d, false));
  };
  const move = (x: number, y: number) => {
    const r = stick.clientWidth / 2;
    let dx = x - cx;
    let dy = y - cy;
    const len = Math.hypot(dx, dy);
    if (len > r) {
      dx = (dx / len) * r;
      dy = (dy / len) * r;
    }
    knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    const dead = r * 0.25;
    if (len < dead) {
      (Object.keys(pressed) as (keyof typeof pressed)[]).forEach((d) => setDir(d, false));
      return;
    }
    // 8 direções: cada eixo liga quando passa de ~40% do ângulo
    const nx = dx / Math.max(len, 1);
    const ny = dy / Math.max(len, 1);
    setDir('right', nx > 0.38);
    setDir('left', nx < -0.38);
    setDir('down', ny > 0.38);
    setDir('up', ny < -0.38);
  };

  // O direcional "flutua": encostar em qualquer lugar do canto de baixo à
  // esquerda (a zona) põe o direcional embaixo do dedo. Solto, ele volta pro lugar.
  const zone = root.querySelector<HTMLDivElement>('.stick-zone')!;
  const start = (e: PointerEvent, el: HTMLElement) => {
    e.preventDefault();
    e.stopPropagation();
    if (pointer !== null) release();
    pointer = e.pointerId;
    el.setPointerCapture?.(e.pointerId);
    const size = stick.offsetWidth || 132;
    const half = size / 2;
    if (el === zone) {
      // centraliza embaixo do dedo, sem sair da tela
      const x = Math.min(Math.max(e.clientX, half + 4), window.innerWidth - half - 4);
      const y = Math.min(Math.max(e.clientY, half + 4), window.innerHeight - half - 4);
      stick.style.left = `${x - half}px`;
      stick.style.top = `${y - half}px`;
      stick.style.bottom = 'auto';
      cx = x;
      cy = y;
    } else {
      const rect = stick.getBoundingClientRect();
      cx = rect.left + rect.width / 2;
      cy = rect.top + rect.height / 2;
    }
    stick.classList.add('on');
    move(e.clientX, e.clientY);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerId !== pointer) return;
    e.preventDefault();
    move(e.clientX, e.clientY);
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerId === pointer) release();
  };
  for (const el of [stick, zone]) {
    el.addEventListener('pointerdown', (e) => start(e, el));
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('lostpointercapture', onUp);
  }
  // rede de segurança: qualquer dedo que saia da tela em qualquer lugar solta o direcional
  window.addEventListener('pointerup', onUp, true);
  window.addEventListener('pointercancel', onUp, true);
  window.addEventListener('touchend', (e) => {
    if (pointer !== null && e.touches.length === 0) release();
  }, true);

  // se a aba perder o foco no meio do movimento, solta tudo
  window.addEventListener('blur', release);
  document.addEventListener('visibilitychange', () => document.hidden && release());

  // sem zoom de pinça / duplo toque e sem "puxar para atualizar"
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault());
}
