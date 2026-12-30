'use strict';
// Le rideau d'attente, dans un PROCESSUS ELECTRON À PART (lancé avec `--apex-curtain`), avec son propre processus GPU :
// aucun calcul de l'interface ne peut figer son animation. Piloté par curtain.cjs (ADR 0016).
//
// Entrée (tube nommé) : play { label, bounds, textDelay } ; out ; bounds { bounds } ; visible { value } ; ping { n } ;
// stats ; quit. Sortie (stdout) : « ready », « pong n », « stats {json} ». Tube fermé : le processus s'arrête.
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const net = require('node:net');
const readline = require('node:readline');
const { app, BrowserWindow } = require('electron');
const { LIMITS } = require('./curtain-limits.cjs');

/** Durée du retrait : dernier délai de tuile + durée d'une tuile. */
const OUT_MS = 575;

const profileDir = path.join(os.tmpdir(), `apex-curtain-${process.pid}`);
app.setPath('userData', profileDir);
app.setAppUserModelId('com.aeloxhardware.apexslicer');
app.commandLine.appendSwitch('js-flags', `--max-old-space-size=${LIMITS.jsHeapMb}`);
// Une fenêtre recouverte ou sans focus ne doit pas ralentir son animation.
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.on('will-quit', () => {
  try {
    fs.rmSync(profileDir, { recursive: true, force: true });
  } catch {
    /* verrou résiduel : sans conséquence */
  }
});

const send = (line) => {
  try {
    process.stdout.write(`${line}\n`);
  } catch {
    /* parent parti */
  }
};

/** Attend la police du titre et prépare la mesure de fluidité. */
const SETUP = `(async () => {
  await document.fonts.load("400 160px Ethnocentric").catch(() => undefined);
  window.apexStats = { frames: 0, maxGapMs: 0, last: 0 };
})()`;

/** Témoin de fluidité : ne cadence rien, il mesure seulement, pendant que le rideau est levé. */
const MEASURE = `(() => {
  const s = window.apexStats; s.frames = 0; s.maxGapMs = 0; s.last = performance.now();
  const tick = (now) => {
    if (!document.body.className) return;
    s.frames += 1; s.maxGapMs = Math.max(s.maxGapMs, now - s.last); s.last = now;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})()`;

/** Mémoire (Mo) de tous les processus du rideau, lue ici : Apex ne voit pas ceux d'une autre instance d'Electron. */
const usedMemoryMb = () =>
  Math.round(app.getAppMetrics().reduce((sum, m) => sum + (m.memory?.privateBytes ?? m.memory?.workingSetSize ?? 0), 0) / 1024);

/** Priorité au-dessus de la normale pour le moteur de rendu et le processus GPU du rideau aussi. */
function raisePriorities() {
  for (const { pid } of app.getAppMetrics()) {
    try {
      os.setPriority(pid, os.constants.priority.PRIORITY_ABOVE_NORMAL);
    } catch {
      /* refusé par le système : sans conséquence */
    }
  }
}

function createController(win) {
  const run = (script) => win.webContents.executeJavaScript(script).catch(() => undefined);
  let hideTimer = null;
  let raised = false;
  let visible = true;

  const show = () => {
    if (!raised || !visible || win.isDestroyed()) return;
    win.setAlwaysOnTop(true, 'pop-up-menu');
    win.showInactive();
  };
  const lower = () => {
    raised = false;
    clearTimeout(hideTimer);
    if (win.isDestroyed()) return;
    win.hide();
    void run('window.apexCurtain.clear()');
  };

  return {
    play({ bounds, zoom, ...request }) {
      clearTimeout(hideTimer);
      raised = true;
      // Mêmes pixels CSS que la page d'Apex.
      win.webContents.setZoomFactor(zoom || 1);
      win.setBounds(bounds);
      void run(`window.apexCurtain.play(${JSON.stringify(request)})`).then(() => run(MEASURE));
      show();
      hideTimer = setTimeout(lower, LIMITS.maxShownMs);
    },
    out() {
      if (!raised) return;
      clearTimeout(hideTimer);
      void run('window.apexCurtain.out()');
      hideTimer = setTimeout(lower, OUT_MS);
    },
    bounds({ bounds }) {
      if (!win.isDestroyed()) win.setBounds(bounds);
    },
    visible({ value }) {
      visible = !!value;
      if (visible) show();
      else if (!win.isDestroyed()) win.hide();
    },
    ping({ n }) {
      // La réponse passe par la page : un moteur de rendu bloqué ne répond pas.
      void run('1').then((ok) => ok === 1 && send(`pong ${n} ${usedMemoryMb()}`));
    },
    stats() {
      void run('JSON.stringify(window.apexStats)').then((json) => send(`stats ${json}`));
    },
    quit: () => app.quit(),
  };
}

function listen(controller) {
  const pipePath = process.argv
    .find((a) => a.startsWith('--apex-curtain-pipe='))
    ?.split('=')
    .slice(1)
    .join('=');
  if (!pipePath) {
    app.quit();
    return;
  }
  const socket = net.connect(pipePath);
  socket.on('error', () => app.quit());
  const lines = readline.createInterface({ input: socket });
  lines.on('line', (line) => {
    try {
      const message = JSON.parse(line);
      if (Object.hasOwn(controller, message.t)) controller[message.t](message);
    } catch {
      /* ligne illisible : ignorée */
    }
  });
  lines.on('close', () => app.quit());
}

void app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    show: false,
    frame: false,
    transparent: true,
    hasShadow: false,
    focusable: false,
    skipTaskbar: true,
    resizable: false,
    movable: false,
    enableLargerThanScreen: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false },
  });
  // Comme le rideau de la page : il ne capte pas la souris.
  win.setIgnoreMouseEvents(true);
  await win.loadFile(path.join(__dirname, 'curtain.html'));
  await win.webContents.executeJavaScript(SETUP);
  raisePriorities();
  listen(createController(win));
  send('ready');
});
