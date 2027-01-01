// Processus de l'écran de démarrage (relancé par createSplash ci-dessous) : il n'exécute que son propre script.
if (process.argv.includes('--apex-splash')) {
  require('./splash-process.cjs');
  return;
}
// Processus du rideau d'attente (curtain.cjs) : de même.
if (process.argv.includes('--apex-curtain')) {
  require('./curtain-process.cjs');
  return;
}

const { app, BrowserWindow, ipcMain, dialog, shell, utilityProcess, MessageChannelMain, nativeImage, session } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const prefsStore = require('./prefs-store.cjs');
const { openChildPipe } = require('./child-pipe.cjs');

const isDev = process.env.ELECTRON_START_URL !== undefined;

// Écran de démarrage : fenêtre sans bordure affichée tout de suite, fermée quand l'interface annonce
// (`apex:app-ready`, premier rendu du viewport 3D) qu'elle est prête — la fenêtre principale reste
// cachée pendant tout le chargement au lieu de s'afficher à moitié construite.
// Lancé dès les toutes premières lignes de ce fichier (cf. `pendingSplash` plus bas), avant les autres modules, avant
// `app.whenReady()`, la mise à jour automatique et la détection du GPU : l'utilisateur voit tout de suite qu'Apex démarre.
const SPLASH_MIN_MS = 1200;
const SPLASH_TIMEOUT_MS = isDev ? 180000 : 30000;  // en développement, Vite peut mettre longtemps à démarrer à froid
const SPLASH_SHOWN_WAIT_MS = 6000;  // au plus tard : le splash est annoncé affiché (processus lent à démarrer ou absent)

/**
 * Écran de démarrage : un PROCESSUS ELECTRON À PART (electron/splash-process.cjs, relancé avec `--apex-splash`), avec son
 * propre processus principal et son propre processus GPU. Le chargement de l'interface (ce processus et son GPU) ne peut
 * donc plus le figer. Pilotage par un tube nommé (une ligne JSON par message), retour par stdout (`shown`, `closed`).
 * Renvoie une poignée : `setStatus(text)`, `close()` (le son joue jusqu'au bout avant l'arrêt du processus),
 * `isDestroyed()`, `whenShown()` (résolue à l'affichage, au plus tard après un délai) et `shownAt`.
 */
function createSplash() {
  const pipe = openChildPipe('splash');
  const args = app.isPackaged ? [] : [app.getAppPath()];
  args.push('--apex-splash', `--apex-splash-pipe=${pipe.path}`, `--apex-splash-version=${encodeURIComponent(require('../package.json').apexVersion || `v${app.getVersion()}`)}`);
  const env = { ...process.env };
  delete env.ELECTRON_RUN_AS_NODE;  // sinon le binaire démarre en pur Node.js (cf. scripts/run-electron.cjs)
  const child = spawn(process.execPath, args, { env, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: false });
  const handle = { shownAt: 0, startedAt: Date.now(), exited: false };
  let onShown;
  const shown = new Promise((resolve) => { onShown = resolve; });
  child.on('error', () => { handle.exited = true; pipe.dispose(); onShown(); });
  child.on('exit', () => { handle.exited = true; pipe.dispose(); onShown(); });
  let buffer = '';
  child.stdout.on('data', (chunk) => {
    buffer += chunk;
    const lines = buffer.split(String.fromCharCode(10));
    buffer = lines.pop();
    if (lines.includes('shown')) { handle.shownAt = Date.now(); onShown(); }
  });
  const post = (message) => { if (!handle.exited) pipe.send(message); };
  handle.setStatus = (text) => post({ t: 'status', text });
  handle.close = () => post({ t: 'close' });
  handle.isDestroyed = () => handle.exited;
  handle.whenShown = () => Promise.race([shown, new Promise((r) => setTimeout(r, SPLASH_SHOWN_WAIT_MS))]);
  // L'application quitte : le splash n'attend plus rien (il finit son son puis s'arrête de lui-même).
  app.once('before-quit', () => handle.close());
  return handle;
}

// Splash lancé AVANT tout le reste (modules lourds ci-dessous, `app.whenReady()`, mise à jour, détection du GPU) : son
// processus démarre en parallèle pendant qu'Apex se charge. `createWindow` le reprend ; sans lui (réactivation macOS), il en crée un.
let pendingSplash = createSplash();

const { convertGCode } = require('./python-runner.cjs');
const engineRunner = require('./engine-runner.cjs');
const { detectLowGpuPower } = require('./gpu-tier.cjs');
const shutdown = require('./shutdown.cjs');
const stash = require('./stash.cjs');
const { scanProfiles, readProfile } = require('./profiles.cjs');
const { askSavePath, warmUpSaveDialog } = require('./file-dialog.cjs');
const { isBrowserShortcut } = require('./browser-shortcuts.cjs');
const { createAssistantProcess } = require('./assistant-process.cjs');
const { captureUiPixels } = require('./ui-pixels.cjs');
const { allowLiveUi } = require('./live-ui.cjs');
const { createCurtain } = require('./curtain.cjs');
// Rideau d'attente dans son propre processus (ADR 0016) : lancé à l'avance, caché tant qu'on ne lui demande rien.
const curtain = createCurtain({ execPath: process.execPath, baseArgs: app.isPackaged ? [] : [app.getAppPath()] });
ipcMain.handle('apex:curtain-play', (event, request) => (BrowserWindow.fromWebContents(event.sender) ? curtain.play(request ?? {}) : false));
ipcMain.on('apex:curtain-out', () => curtain.out());
app.on('will-quit', () => curtain.stop());
const assistantProcess = createAssistantProcess({ resourcesPath: process.resourcesPath, appRoot: path.join(__dirname, '..') });

// Icône d'Apex (fenêtres et barre des tâches) : sans elle, Electron affiche la sienne en développement.
const APP_ICON = nativeImage.createFromPath(path.join(__dirname, 'icon-256.png'));

// Raccourcis du navigateur (rechargement, outils de développement, zoom, impression…) : sans effet dans
// l'application livrée, actifs en développement. Indépendant de la variable « dev » de l'interface.
const devMode = isDev;
// Desinstallation depuis Paramètres : uninstall.ps1 est posé a cote de l'exe par l'installateur ; absent (développement,
// copie portable) le bouton n'est pas propose. Le script demande confirmation puis l'UAC, et ferme l'application.
function uninstallScriptPath() {
  if (process.platform !== 'win32' || !app.isPackaged) return null;
  const script = path.join(path.dirname(process.execPath), 'uninstall.ps1');
  return fs.existsSync(script) ? script : null;
}
ipcMain.handle('apex:can-uninstall', () => uninstallScriptPath() !== null);
ipcMain.handle('apex:uninstall', () => {
  const script = uninstallScriptPath();
  if (!script) return false;
  spawn(
    path.join(process.env.SystemRoot || 'C:\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'),
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-File', script],
    { detached: true, stdio: 'ignore', windowsHide: true },
  ).unref();
  return true;
});

/** Fenêtre principale, cachée tant que le splash est à l'écran. */
function newMainWindow() {
  return new BrowserWindow({
    show: false,
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 640,
    backgroundColor: '#0a0f1a',
    autoHideMenuBar: true,
    // Sans cadre système, plein écran : le bandeau flottant d'Apex (TitleBar.tsx) remplace la barre de fenêtre.
    // Barre de titre native masquée (animations, ancrage et dispositions Windows conservés) : le bandeau Apex est dessiné
    // par la page (TitleBar.tsx) et seuls les boutons natifs réduire / agrandir / fermer restent, aux couleurs d'Apex.
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#0a0f1a', symbolColor: '#e6f6fa', height: 32 },
    icon: APP_ICON,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.cjs'),
      additionalArguments: [
        ...(process.env.low_gpu_pwr === '1' ? ['--apex-low-gpu=1'] : []),
        `--apex-os=${shutdown.osDisplayName()}`,
      ],
    },
  });
}

/** Splash : étapes affichées, révélation de la fenêtre quand l'interface est prête, fermeture jamais directe. */
function wireSplash(win, splash, splashShownAt) {
  // Étape affichée sur la carte de démarrage.
  const setStatus = (text) => splash.setStatus(text);
  win.webContents.once('dom-ready', () => setStatus("Chargement de l'interface…"));
  win.webContents.once('did-finish-load', () => setStatus("Préparation de l'interface. Ceci peut prendre plusieurs minutes."));
  // Étapes annoncées par l'interface elle-même (ex. ouverture du viewport 3D quand on démarre en Préparation).
  const onStatus = (event, text) => { if (event.sender === win.webContents && typeof text === 'string') setStatus(text.slice(0, 80)); };
  ipcMain.on('apex:app-status', onStatus);

  let revealed = false;
  const reveal = () => {
    if (revealed) return;
    revealed = true;
    clearTimeout(failsafe);
    ipcMain.removeListener('apex:app-ready', onReady);
    ipcMain.removeListener('apex:app-status', onStatus);
    if (win.isDestroyed()) { splash.close(); return; }
    // Une fenêtre cachée ne présente aucune image : la montrer d'un coup en fermant le splash laisse un
    // écran noir le temps du premier affichage. On la montre donc invisible (opacité 0), on attend que le
    // compositeur ait présenté des images, puis on l'opacifie et on ferme le splash dans la foulée.
    win.setOpacity(0);
    win.maximize();
    win.show();
    const present = () => {
      if (!win.isDestroyed()) win.setOpacity(1);
      splash.close();
      // L'interface sait que le splash est fini et que la fenêtre est devant : l'intro d'Accueil peut se jouer (HomeLogoIntro).
      if (!win.isDestroyed()) {
        // Windows refuse souvent de donner le premier plan à une fenêtre qui n'a pas le focus : on l'arrache (steal), puis on
        // la monte au-dessus des autres le temps d'un instant (alwaysOnTop) sans la laisser épinglée.
        if (win.isMinimized()) win.restore();
        app.focus({ steal: true });
        win.setAlwaysOnTop(true);
        win.show();
        win.focus();
        win.moveTop();
        win.setAlwaysOnTop(false);
        win.webContents.executeJavaScript("window.__apexSplashDone = true; window.dispatchEvent(new CustomEvent('apex-splash-done'))").catch(() => undefined);
      }
    };
    win.webContents
      .executeJavaScript('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 250))))')
      .then(present, present);
  };
  const onReady = (event) => {
    if (event.sender !== win.webContents) return;
    setStatus('Prêt');
    // Durée minimale comptée depuis l'affichage réel du splash (le processus à part met un instant à démarrer).
    void splash.whenShown().then(() => setTimeout(reveal, Math.max(0, SPLASH_MIN_MS - (Date.now() - (splash.shownAt || splashShownAt)))));
  };
  ipcMain.on('apex:app-ready', onReady);
  // Garde-fou : un chargement qui n'annoncerait jamais sa fin ne doit pas laisser l'écran de démarrage
  // à l'écran pour toujours.
  const failsafe = setTimeout(reveal, SPLASH_TIMEOUT_MS);
  win.webContents.on('did-fail-load', reveal);
  // Fermeture : jamais directe, le rideau de fermeture joue d'abord (electron/shutdown.cjs).
  win.on('close', (event) => shutdown.onWindowClose(event, win));
  win.webContents.on('before-input-event', shutdown.onInput);
  win.on('closed', () => {
    clearTimeout(failsafe);
    ipcMain.removeListener('apex:app-ready', onReady);
    ipcMain.removeListener('apex:app-status', onStatus);
    splash.close();
  });
}

/** Attend que le serveur de développement réponde (au plus 3 min) ; ne rejette jamais. */
function waitForDevServer(url) {
  const deadline = Date.now() + 180000;
  return new Promise((resolve) => {
    const attempt = () => {
      const req = require('node:http').get(url, (res) => { res.resume(); resolve(); });
      req.on('error', () => { if (Date.now() > deadline) resolve(); else setTimeout(attempt, 300); });
      req.setTimeout(2000, () => req.destroy());
    };
    attempt();
  });
}

function createWindow() {
  const splash = pendingSplash ?? createSplash();
  pendingSplash = null;
  const splashShownAt = splash.startedAt;
  const win = newMainWindow();
  win.setIcon(APP_ICON);  // explicite : le bouton de la barre des tâches reprend l'icône d'Apex, pas celle d'Electron

  // Lancement agrandi (animations natives de Windows pour agrandir / restaurer ensuite) : la maximisation est faite
  // à la révélation (cf. wireSplash). `maximize()` AFFICHE la fenêtre sous Windows, même créée avec `show: false` :
  // appelée ici, elle apparaissait pendant le chargement, à côté du splash.
  wireSplash(win, splash, splashShownAt);
  curtain.attach(win);

  // Alt sert de modificateur (poignées du nœud d'édition : Alt + glisser) : relâcher Alt ne doit
  // pas faire surgir la barre de menu masquée (autoHideMenuBar).
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyUp' && input.key === 'Alt') event.preventDefault();
    if (!devMode && input.type === 'keyDown' && isBrowserShortcut(input)) event.preventDefault();
  });

  // Liens externes (Accueil : remerciements) : ouverts dans le navigateur du système, jamais dans l'application.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) void shell.openExternal(url);
    return { action: 'deny' };
  });

  if (isDev) {
    // Vite n'est pas forcément prêt (démarrage à froid, après un redémarrage de l'ordinateur) : le splash est déjà à
    // l'écran, on attend le serveur ici plutôt que de retarder le lancement d'Electron (cf. script electron:dev).
    splash.setStatus('Démarrage du serveur de développement…');
    void waitForDevServer(process.env.ELECTRON_START_URL).then(() => { if (!win.isDestroyed()) void win.loadURL(process.env.ELECTRON_START_URL); });
    // Pas d'ouverture automatique des outils de développement (fenêtre détachée encombrante) : F12 / Ctrl+Maj+I en dev.
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

// Conversion polaire : script et Python embarqué copiés hors de l'archive asar à l'empaquetage
// (extraResources) ; en dev, ceux du dépôt (Python embarqué seulement après `pnpm python:fetch`).
ipcMain.handle('apex:convert-gcode', (event, request) =>
  convertGCode(request, {
    script: app.isPackaged
      ? path.join(process.resourcesPath, 'python-scripts', 'gcode_to_polar.py')
      : path.join(__dirname, '..', 'python', 'gcode_to_polar.py'),
    nativeExe: app.isPackaged
      ? path.join(process.resourcesPath, 'native', `apex_gcode_to_polar${process.platform === 'win32' ? '.exe' : ''}`)
      : path.join(__dirname, '..', 'native', 'build', `apex_gcode_to_polar${process.platform === 'win32' ? '.exe' : ''}`),
    headSamples: app.isPackaged
      ? path.join(process.resourcesPath, 'native', 'head-samples.bin')
      : path.join(__dirname, '..', 'native', 'data', 'head-samples.bin'),
    embeddedPython: app.isPackaged
      ? path.join(process.resourcesPath, 'python', 'python.exe')
      : path.join(__dirname, '..', 'build', 'python-embed', 'python.exe'),
    onProgress: (percent) => {
      if (!event.sender.isDestroyed()) event.sender.send('apex:convert-progress', percent);
    },
  }));

// Tranchage par le moteur (contrat C2/C3) : sous-processus, voir electron/engine-runner.cjs. L'exécutable
// natif du moteur sera livré dans les ressources (resources/engine/apex-engine.exe) ; en développement,
// `python main.py` du dépôt voisin `apex-engine`.
const packagedEngineExe = () =>
  app.isPackaged ? path.join(process.resourcesPath, 'engine', `apex-engine${process.platform === 'win32' ? '.exe' : ''}`) : null;
ipcMain.handle('apex:slice-steps', (_event, algorithm) => engineRunner.listSteps(packagedEngineExe(), algorithm));
ipcMain.handle('apex:slice', (event, request) => {
  // La page qui a demandé le tranchage se recharge ou se ferme : personne ne l'attend plus, on l'arrête
  // (sinon il bloque le suivant : un seul tranchage à la fois).
  const stop = (details) => { if (!details || (details.isMainFrame && !details.isSameDocument)) engineRunner.cancelSlice(); };
  event.sender.on('did-start-navigation', stop);
  event.sender.once('destroyed', () => stop());
  return engineRunner.runSlice(request, {
    packagedExe: packagedEngineExe(),
    logRoot: path.join(app.getPath('userData'), 'journaux-tranchage'),
    onEvent: (engineEvent) => {
      if (!event.sender.isDestroyed()) event.sender.send('apex:slice-progress', engineEvent);
    },
  }).finally(() => { if (!event.sender.isDestroyed()) event.sender.removeListener('did-start-navigation', stop); });
});
ipcMain.handle('apex:slice-cancel', () => engineRunner.cancelSlice());
app.on('before-quit', () => { engineRunner.cancelSlice(); assistantProcess.stop(); });

// Assistant : le service Python (modèles d'écoute, de texte et de voix) ne se lance qu'au clic sur l'Assistant
// et s'arrête à sa fermeture (réglage) ou à la fermeture d'Apex. Voir electron/assistant-process.cjs.
ipcMain.handle('apex:assistant-start', () => assistantProcess.start());
// Un sélecteur de fichiers exige un geste de l'utilisateur, qu'un ordre vocal n'a pas : le main le fournit.
ipcMain.handle('apex:assistant-model-picker', (event) =>
  event.sender.executeJavaScript("window.dispatchEvent(new CustomEvent('apex-pick-models'))", true),
);
ipcMain.handle('apex:assistant-stop', () => assistantProcess.stop());
app.on('will-quit', () => { stash.purge(); });

// Projet (3MF : modèles + G-code) : répertoire dédié Documents/Apex/Projets, un fichier horodaté par enregistrement.
ipcMain.handle('apex:save-project', async (_event, request) => {
  const { name, bytes } = request ?? {};
  if (!(bytes instanceof Uint8Array) || bytes.length === 0) throw new Error("Requête d'enregistrement de projet invalide.");
  const dir = path.join(app.getPath('documents'), 'Apex', 'Projets');
  await fs.promises.mkdir(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
  const base = (typeof name === 'string' ? name : 'Projet').replace(/[^\p{L}\p{N} _.-]/gu, '_').slice(0, 80) || 'Projet';
  const target = path.join(dir, `${base}_${stamp}.3mf`);
  await fs.promises.writeFile(target, bytes);
  return { path: target };
});

// Enregistrement dans un projet existant (Ctrl+S sur un projet ouvert) : écriture atomique (fichier voisin puis
// renommage) à son chemin, .3mf seulement ; le fichier doit déjà exister, ce n'est jamais une création.
ipcMain.handle('apex:save-project-to', async (_event, request) => {
  const { path: target, bytes } = request ?? {};
  if (typeof target !== 'string' || !path.isAbsolute(target) || !/.3mf$/i.test(target)) throw new Error('Chemin de projet invalide.');
  if (!(bytes instanceof Uint8Array) || bytes.length === 0) throw new Error("Requête d'enregistrement de projet invalide.");
  await fs.promises.access(target);
  const temp = `${target}.apex-tmp`;
  try {
    await fs.promises.writeFile(temp, bytes);
    await fs.promises.rename(temp, target);
  } catch (error) {
    await fs.promises.rm(temp, { force: true }).catch(() => undefined);
    throw error;
  }
  return { path: target };
});

// Projets récents : les .3mf du répertoire dédié, du plus récent au plus ancien. La lecture est bornée à ce répertoire.
const projectsDir = () => path.join(app.getPath('documents'), 'Apex', 'Projets');
ipcMain.handle('apex:projects-list', async (_event, limit) => {
  const dir = projectsDir();
  const count = Math.min(Math.max(Number(limit) || 12, 1), 50);
  let names;
  try {
    names = (await fs.promises.readdir(dir)).filter((n) => n.toLowerCase().endsWith('.3mf'));
  } catch {
    return [];
  }
  const stats = await Promise.all(
    names.map(async (name) => ({ name, path: path.join(dir, name), modified: (await fs.promises.stat(path.join(dir, name))).mtimeMs })),
  );
  return stats.sort((a, b) => b.modified - a.modified).slice(0, count);
});
ipcMain.handle('apex:projects-read', async (_event, file) => {
  const target = path.resolve(String(file ?? ''));
  const inside = path.relative(projectsDir(), target);
  if (inside.startsWith('..') || path.isAbsolute(inside) || !target.toLowerCase().endsWith('.3mf')) {
    throw new Error('Projet hors du répertoire dédié.');
  }
  return new Uint8Array(await fs.promises.readFile(target));
});

// Actions du menu contextuel d'un projet récent. Toutes refusent un chemin hors du répertoire dédié.
const projectFile = (file) => {
  const target = path.resolve(String(file ?? ''));
  const inside = path.relative(projectsDir(), target);
  if (inside.startsWith('..') || path.isAbsolute(inside) || !target.toLowerCase().endsWith('.3mf')) {
    throw new Error('Projet hors du répertoire dédié.');
  }
  return target;
};
const STAMPED = /^(.*?)(_\d{4}-\d{2}-\d{2}-\d{2}-\d{2}-\d{2})?\.3mf$/i;
const safeBase = (name) => String(name ?? '').replace(/[^\p{L}\p{N} _.-]/gu, '_').trim().slice(0, 80);
const nowStamp = () => new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
ipcMain.handle('apex:project-reveal', (_event, file) => shell.showItemInFolder(projectFile(file)));
// « Afficher le dossier de configuration » : celui d'apex-settings.json.
ipcMain.handle('apex:config-folder', () => shell.openPath(app.getPath('userData')));
// Corbeille du système (récupérable) ; si elle est indisponible, suppression directe : le projet doit disparaître.
ipcMain.handle('apex:project-trash', async (_event, file) => {
  const target = projectFile(file);
  try {
    await shell.trashItem(target);
  } catch (error) {
    console.warn('Corbeille indisponible, suppression directe :', error);
    await fs.promises.rm(target, { force: true });
  }
});
ipcMain.handle('apex:project-duplicate', async (_event, file) => {
  const source = projectFile(file);
  const base = path.basename(source).match(STAMPED)?.[1] || 'Projet';
  const target = path.join(projectsDir(), `${base}_${nowStamp()}.3mf`);
  await fs.promises.copyFile(source, target, fs.constants.COPYFILE_EXCL);
  return { path: target };
});
ipcMain.handle('apex:project-rename', async (_event, file, name) => {
  const source = projectFile(file);
  const base = safeBase(name);
  if (!base) throw new Error('Nom de projet vide.');
  const stamp = path.basename(source).match(STAMPED)?.[2] ?? '';
  const target = path.join(projectsDir(), `${base}${stamp}.3mf`);
  if (target !== source && fs.existsSync(target)) throw new Error('Un projet porte déjà ce nom.');
  await fs.promises.rename(source, target);
  return { path: target };
});

// Réserve temporaire des espaces quittés (cf. stash.cjs, src/utils/spaceStash.ts).
ipcMain.handle('apex:stash-write', (_event, key, bytes) => stash.write(key, bytes));
ipcMain.handle('apex:stash-read', (_event, key) => stash.read(key));
ipcMain.handle('apex:stash-drop', (_event, key) => stash.drop(key));

// Profils d'imprimantes : dossier `profiles/` du dépôt, copié dans les ressources à l'empaquetage.
const profilesRoot = () =>
  app.isPackaged ? path.join(process.resourcesPath, 'profiles') : path.join(__dirname, '..', 'profiles');
ipcMain.handle('apex:profiles-scan', () => scanProfiles(profilesRoot()));
ipcMain.handle('apex:profiles-read', (_event, rel) => readProfile(profilesRoot(), rel));

// Export du G-code en deux temps : la boîte native (avec la case « Chiffrage multiniveau des headers », cf.
// file-dialog.cjs) AVANT la fabrication du texte, puisque la case en change le contenu ; puis l'écriture, qui ne
// va QUE au chemin choisi par l'utilisateur (le renderer ne peut pas désigner un autre fichier).
let approvedGCodePath = null;
ipcMain.handle('apex:save-gcode-begin', async (event, request) => {
  const { name } = request ?? {};
  approvedGCodePath = null;
  const answer = await askSavePath(BrowserWindow.fromWebContents(event.sender), {
    title: 'Exporter le G-code',
    defaultPath: typeof name === 'string' && name ? path.basename(name) : 'apex.gcode',
    filters: [{ name: 'G-code', extensions: ['gcode', 'gco', 'g'] }],
    checkboxes: [{ id: 'encryptHeader', label: 'Chiffrage multiniveau des headers', checked: true }],
  });
  if (answer.canceled) return { canceled: true };
  approvedGCodePath = answer.path;
  return { canceled: false, path: answer.path, encryptHeader: answer.checks.encryptHeader !== false };
});
ipcMain.handle('apex:save-gcode-commit', async (_event, request) => {
  const { text } = request ?? {};
  const target = approvedGCodePath;
  approvedGCodePath = null;
  if (!target || typeof text !== 'string') throw new Error("Aucun export de G-code en attente.");
  await fs.promises.writeFile(target, text, 'utf8');
  return { saved: true, path: target };
});

// Projet enregistré par l'utilisateur (Ctrl+S) : boîte native de base (nom, dossier), un seul type de fichier (.3mf),
// aucune option ; le dossier proposé est celui des projets d'Apex.
// En deux temps, comme le G-code : la boîte s'ouvre AU RACCOURCI (begin), pendant que l'interface construit le 3MF
// (plusieurs centaines de ms), puis le fichier est écrit au chemin choisi (commit). Rien n'est écrit sans choix préalable.
let approvedProjectPath = null;
let projectDialogOpen = null;
// Une seule boîte à la fois : une seconde demande pendant que la première est affichée reçoit la même réponse.
ipcMain.handle('apex:save-project-begin', (event, request) => {
  projectDialogOpen ??= askProjectPath(event, request).finally(() => {
    projectDialogOpen = null;
  });
  return projectDialogOpen;
});
async function askProjectPath(event, request) {
  const { name } = request ?? {};
  approvedProjectPath = null;
  const dir = projectsDir();
  await fs.promises.mkdir(dir, { recursive: true });
  const base = safeBase(name) || 'Projet';
  const answer = await askSavePath(BrowserWindow.fromWebContents(event.sender), {
    title: 'Enregistrer le projet',
    defaultPath: path.join(dir, `${base}.3mf`),
    filters: [{ name: 'Projet Apex (3MF)', extensions: ['3mf'] }],
  });
  if (answer.canceled) return { canceled: true };
  approvedProjectPath = answer.path;
  return { canceled: false, path: answer.path };
}
ipcMain.handle('apex:save-project-commit', async (_event, request) => {
  const { bytes } = request ?? {};
  const target = approvedProjectPath;
  approvedProjectPath = null;
  if (!target || !(bytes instanceof Uint8Array) || bytes.length === 0) throw new Error('Aucun enregistrement de projet en attente.');
  await fs.promises.writeFile(target, bytes);
  return { saved: true, path: target };
});

// Export d'une image (rendu 4K) : boîte « Enregistrer sous » native, PNG ou WebP au choix ; le format suit
// l'extension choisie. L'interface fournit les deux encodages (base64), seul celui retenu est écrit.
ipcMain.handle('apex:save-image', async (event, request) => {
  const { name, png, webp } = request ?? {};
  if (typeof png !== 'string' || typeof webp !== 'string') throw new Error("Requête d'enregistrement invalide.");
  const base = typeof name === 'string' && name ? path.basename(name).replace(/\.(png|webp)$/i, '') : 'apex-rendu';
  const { canceled, filePath } = await dialog.showSaveDialog(BrowserWindow.fromWebContents(event.sender), {
    title: 'Exporter le rendu',
    defaultPath: `${base}.png`,
    filters: [
      { name: 'PNG', extensions: ['png'] },
      { name: 'WebP', extensions: ['webp'] },
    ],
  });
  if (canceled || !filePath) return { saved: false };
  const isWebp = path.extname(filePath).toLowerCase() === '.webp';
  await fs.promises.writeFile(filePath, Buffer.from(isWebp ? webp : png, 'base64'));
  return { saved: true, path: filePath };
});

// Capture de l'interface (export du rendu 4K) : zone de la fenêtre, en pixels CSS, renvoyée en PNG base64.
ipcMain.handle('apex:capture-ui', async (event, rect) => {
  const { x, y, width, height } = rect ?? {};
  if (![x, y, width, height].every((n) => Number.isFinite(n)) || width < 1 || height < 1) throw new Error('Zone de capture invalide.');
  const image = await event.sender.capturePage({ x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) });
  return image.toPNG().toString('base64');
});

// La même en points bruts (explosion d'une bobine, ADR 0013) : zone en points de l'écran, ou toute la fenêtre.
ipcMain.handle('apex:capture-ui-pixels', (event, box) => captureUiPixels(event.sender, box ?? null));

// Modification en place d'un G-code édité (onglet Édition) : écriture atomique, fichier temporaire
// voisin puis renommage, pour ne jamais laisser un fichier à moitié écrit. Seules les extensions
// G-code sont acceptées.
ipcMain.handle('apex:write-gcode', async (_event, request) => {
  const { path: target, text } = request ?? {};
  if (typeof target !== 'string' || !path.isAbsolute(target) || typeof text !== 'string') {
    throw new Error("Requête d'écriture invalide.");
  }
  if (!/\.(gcode|gco|g|ngc)$/i.test(target)) throw new Error("Ce n'est pas un fichier G-code.");
  const temp = `${target}.apex-tmp`;
  try {
    await fs.promises.writeFile(temp, text, 'utf8');
    await fs.promises.rename(temp, target);
  } catch (error) {
    await fs.promises.rm(temp, { force: true }).catch(() => undefined);
    throw error;
  }
  return { saved: true, path: target };
});

// Édition du G-code : le noyau C++ (addon N-API, native/) tourne dans un processus utilitaire,
// jamais dans l'interface (preload sandboxé) ni ici (un calcul long figerait les fenêtres).
// L'interface reçoit un MessagePort qui la relie directement à ce processus.
let editProcess = null;

function ensureEditProcess() {
  if (editProcess) return editProcess;
  const addonPath = app.isPackaged
    ? path.join(process.resourcesPath, 'native', 'apex_edit.node')
    : path.join(__dirname, '..', 'native', 'build', 'apex_edit.node');
  editProcess = utilityProcess.fork(path.join(__dirname, 'edit-process.cjs'), [addonPath], {
    serviceName: 'Apex - edition G-code',
  });
  editProcess.on('exit', () => {
    editProcess = null;
  });
  return editProcess;
}

ipcMain.on('apex:edit-open', (event) => {
  const { port1, port2 } = new MessageChannelMain();
  ensureEditProcess().postMessage({ type: 'port' }, [port1]);
  event.sender.postMessage('apex:edit-port', null, [port2]);
});

// Identifiant stable du bouton de barre des taches : requis pour que la liste de raccourcis (clic droit sur le bouton) soit retenue.
app.setAppUserModelId('com.aeloxhardware.apexslicer');

// Application installee par l'installateur (uninstall.ps1 a cote de l'exe) : « Désinstaller Apex Slicer » dans la liste de
// raccourcis de la barre des taches (clic droit sur le bouton), sans passer par « Ajouter ou supprimer des programmes ».
function registerUninstallTask() {
  if (process.platform !== 'win32' || !app.isPackaged) return;
  const script = path.join(path.dirname(process.execPath), 'uninstall.ps1');
  if (!fs.existsSync(script)) return;
  app.setUserTasks([
    {
      program: path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'),
      arguments: `-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "${script}"`,
      iconPath: process.execPath,
      iconIndex: 0,
      title: 'Désinstaller Apex Slicer',
      description: 'Désinstalle Apex Slicer de cet ordinateur',
    },
  ]);
}

app.whenReady().then(async () => {
  warmUpSaveDialog(); // addon de la boîte « Enregistrer sous » chargé d'avance : Ctrl+S l'ouvre sans délai
  pendingSplash?.setStatus('Lancement des dépendances logicielles…');
  prefsStore.register();
  allowLiveUi(session.defaultSession, (frame) => BrowserWindow.getAllWindows().some((win) => win.webContents.mainFrame === frame));
  shutdown.register({ stopEditProcess: () => { try { editProcess?.kill(); } catch { /* déjà arrêté */ } editProcess = null; } });
  registerUninstallTask();
  // Mise à jour automatique à chaque lancement (installation seulement) : si elle s'applique, l'application relance.
  if (await require('./update-flow.cjs').runStartupUpdate()) { pendingSplash?.close(); return; }
  await detectLowGpuPower();  // renseigne low_gpu_pwr avant le splash (verre liquide désactivé si GPU < RTX 3080)
  curtain.start();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
