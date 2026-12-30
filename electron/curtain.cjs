'use strict';
// Côté processus principal : lance le processus du rideau, le surveille, le tue et le relance quand il dépasse ses
// limites (curtain-limits.cjs), et le colle à la fenêtre d'Apex. `play` renvoie faux quand il n'est pas en état de
// servir : la page dessine alors son propre rideau.
const os = require('node:os');
const { spawn } = require('node:child_process');
const { openChildPipe } = require('./child-pipe.cjs');
const { LIMITS, deathReason, restartBudget, coverBounds, clipLabel } = require('./curtain-limits.cjs');

/** Priorité au-dessus de la normale : le rideau doit rester servi quand un calcul occupe le processeur. */
function raisePriority(pid) {
  try {
    os.setPriority(pid, os.constants.priority.PRIORITY_ABOVE_NORMAL);
  } catch {
    /* refusé par le système : sans conséquence */
  }
}

/** Lance un processus de rideau ; `onDeath` est appelé à sa fin, `onStats` à chaque mesure reçue. */
function launch({ execPath, baseArgs }, onDeath, onStats) {
  const pipe = openChildPipe('curtain');
  const env = { ...process.env };
  delete env.ELECTRON_RUN_AS_NODE;
  const spawned = spawn(execPath, [...baseArgs, '--apex-curtain', `--apex-curtain-pipe=${pipe.path}`], {
    env,
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  const current = { process: spawned, pipe, ready: false, startedAt: Date.now(), pongAt: Date.now(), memoryMb: 0 };
  const onLine = (line) => {
    if (line === 'ready') current.ready = true;
    if (line === 'ready') current.pongAt = Date.now();
    if (line.startsWith('pong ')) {
      current.pongAt = Date.now();
      current.memoryMb = Number(line.split(' ')[2]) || 0;
    }
    if (line.startsWith('stats ')) onStats(JSON.parse(line.slice(6)));
  };
  let buffer = '';
  spawned.stdout.on('data', (chunk) => {
    const lines = (buffer + chunk).split('\n');
    buffer = lines.pop();
    lines.forEach((line) => onLine(line.trim()));
  });
  spawned.on('error', () => onDeath(current));
  spawned.on('exit', () => onDeath(current));
  raisePriority(spawned.pid);
  return current;
}

/** Garde un processus en vie : battement de cœur, limites, relances comptées. */
function createSupervisor(options, onStats) {
  let child = null;
  let restarts = [];
  let timer = null;
  let stopped = true;
  let watchedAt = Date.now();

  const start = () => {
    child = launch(options, died, onStats);
  };

  function died(current) {
    current.pipe.dispose();
    if (child !== current) return;
    child = null;
    if (stopped) return;
    const budget = restartBudget(restarts, Date.now());
    restarts = budget.restarts;
    if (budget.allowed) start();
    else console.warn('[apex] rideau à part abandonné : trop de relances, la page reprend la main.');
  }

  function watch() {
    const current = child;
    if (!current) return;
    const now = Date.now();
    // Ce processus était bloqué : les réponses du rideau attendent d'être lues, son silence n'en est pas un.
    if (now - watchedAt > 2 * LIMITS.pingMs) current.pongAt = now;
    watchedAt = now;
    current.pipe.send({ t: 'ping', n: now });
    const reason = deathReason({ now, ...current });
    if (!reason) return;
    console.warn(`[apex] rideau à part relancé : ${reason}.`);
    current.process.kill();
    died(current);
  }

  return {
    start() {
      stopped = false;
      start();
      timer = setInterval(watch, LIMITS.pingMs);
      timer.unref?.();
    },
    stop() {
      stopped = true;
      clearInterval(timer);
      child?.pipe.send({ t: 'quit' });
      child?.pipe.dispose();
    },
    ready: () => !!child?.ready,
    pid: () => child?.process.pid ?? null,
    memoryMb: () => child?.memoryMb ?? 0,
    post: (message) => child?.pipe.send(message),
  };
}

function createCurtain(options) {
  let win = null;
  let insets = { top: 0, bottom: 0 };
  let statsWaiter = null;
  const supervisor = createSupervisor(options, (stats) => statsWaiter?.(stats));
  const { post } = supervisor;

  const alive = () => win && !win.isDestroyed();
  const bounds = () => coverBounds(win.getContentBounds(), insets.top, win.webContents.getZoomFactor(), insets.bottom);
  const follow = () => alive() && post({ t: 'bounds', bounds: bounds() });
  const visibility = () => alive() && post({ t: 'visible', value: win.isFocused() && !win.isMinimized() });

  return {
    start: supervisor.start,
    stop: supervisor.stop,
    pid: supervisor.pid,
    memoryMb: supervisor.memoryMb,
    /** Colle le rideau à `window` : il la suit, et s'efface quand elle perd le premier plan. */
    attach(window) {
      win = window;
      ['move', 'resize', 'maximize', 'unmaximize', 'enter-full-screen', 'leave-full-screen'].forEach((e) => win.on(e, follow));
      ['focus', 'blur', 'minimize', 'restore'].forEach((e) => win.on(e, visibility));
      win.webContents.on('render-process-gone', () => post({ t: 'out' }));
      win.webContents.on('did-start-loading', () => post({ t: 'out' }));
    },
    play({ label, textDelay, top, bottom, offset } = {}) {
      if (!supervisor.ready() || !alive()) return false;
      insets = { top, bottom };
      visibility();
      const zoom = win.webContents.getZoomFactor();
      // Hauteur de la page d'Apex que le rideau ne couvre pas (px CSS), aux mêmes arrondis que la fenêtre.
      const extra = (win.getContentBounds().height - bounds().height) / zoom;
      post({ t: 'play', label: clipLabel(label), textDelay, offset, extra, zoom, bounds: bounds() });
      return true;
    },
    out: () => post({ t: 'out' }),
    /** Mesure de fluidité de la dernière levée (vérification). */
    stats: () =>
      new Promise((resolve) => {
        statsWaiter = resolve;
        post({ t: 'stats' });
      }),
  };
}

module.exports = { createCurtain };
