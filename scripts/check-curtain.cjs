'use strict';
// Vérifie le rideau à part (ADR 0016) : `pnpm check:curtain`. Pendant que le processus principal ET la page sont bloqués
// 3 s, le rideau doit continuer à s'animer ; tué, il doit être relancé.
if (process.argv.includes('--apex-curtain')) {
  require('../electron/curtain-process.cjs');
  return;
}
const { app, BrowserWindow } = require('electron');
const { createCurtain } = require('../electron/curtain.cjs');

const BLOCK_MS = 3000;
/** Trou maximal toléré entre deux images pendant le blocage (ms). */
const MAX_GAP_MS = 150;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const block = (ms) => {
  const end = Date.now() + ms;
  while (Date.now() < end);
};

async function until(test, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (test()) return true;
    await sleep(100);
  }
  return false;
}

async function measure(win, curtain) {
  win.focus();
  if (!curtain.play({ label: 'Vérification', textDelay: 700, top: 0 })) throw new Error('le rideau refuse de se lever');
  await sleep(300);
  void win.webContents.executeJavaScript(`{ const end = Date.now() + ${BLOCK_MS}; while (Date.now() < end); }`);
  block(BLOCK_MS);
  const stats = await curtain.stats();
  curtain.out();
  await sleep(900);
  return stats;
}

app.on('window-all-closed', () => undefined);
void app.whenReady().then(async () => {
  let failed = false;
  const curtain = createCurtain({ execPath: process.execPath, baseArgs: [__filename] });
  try {
    const win = new BrowserWindow({ width: 900, height: 600 });
    await win.loadURL('data:text/html,<body style="background:%23234">');
    curtain.attach(win);
    curtain.start();
    const ready = () => curtain.play({ label: 'x', textDelay: 0, top: 0 });
    if (!(await until(ready, 20000))) throw new Error('le rideau ne démarre pas');
    curtain.out();
    await sleep(900);
    const pid = curtain.pid();
    const stats = await measure(win, curtain);
    console.log(`Blocage de ${BLOCK_MS} ms : ${stats.frames} images, plus long trou ${Math.round(stats.maxGapMs)} ms.`);
    if (stats.maxGapMs > MAX_GAP_MS || stats.frames < BLOCK_MS / 100) throw new Error('le rideau a figé');
    if (curtain.pid() !== pid) throw new Error('un rideau sain a été tué après le blocage');
    console.log(`Mémoire du rideau : ${curtain.memoryMb()} Mo.`);
    if (!curtain.memoryMb()) throw new Error('mémoire non mesurée : la limite ne s’appliquerait pas');
    process.kill(curtain.pid());
    await sleep(500);
    if (!(await until(ready, 20000))) throw new Error('le rideau tué n’est pas relancé');
    console.log('Processus tué : relancé.');
    console.log('OK    rideau à part');
  } catch (error) {
    console.error(`ÉCHEC rideau à part : ${error.message}`);
    failed = true;
  }
  curtain.stop();
  await sleep(500);
  app.exit(failed ? 1 : 0);
});
