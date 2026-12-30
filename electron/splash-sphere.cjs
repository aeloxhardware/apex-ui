'use strict';
// Sphère de l'Assistant sur l'écran de démarrage : une fenêtre transparente, sans souris, posée par-dessus le splash
// (splash-orb.html) pour qu'elle déborde entière de la carte, qui la couperait.
// Elle suit le splash (glisser), n'apparaît qu'avec lui et se ferme avec lui.
const path = require('path');
const { BrowserWindow } = require('electron');

const SIZE = 300;                 // côté de la fenêtre (px) ; la sphère mesure 250 de large
const CENTER = { x: 435, y: 236 }; // centre de la sphère, dans le repère de la carte (520 x 300) : en bas à droite, déborde

/** Crée la fenêtre de la sphère pour `splash` ; renvoie `{ show }` (à appeler quand le splash devient visible). */
function createSphere(splash, { protect = true } = {}) {
  const place = () => {
    const b = splash.getBounds();
    return { x: b.x + CENTER.x - SIZE / 2, y: b.y + CENTER.y - SIZE / 2, width: SIZE, height: SIZE };
  };
  const win = new BrowserWindow({
    ...place(),
    parent: splash,   // une fenêtre fille reste toujours au-dessus de sa mère (Windows)
    frame: false,
    transparent: true,
    hasShadow: false,
    resizable: false,
    focusable: false,
    skipTaskbar: true,
    show: false,
    alwaysOnTop: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  win.setIgnoreMouseEvents(true);
  // Exclue de la capture du bureau, comme le splash : sinon le verre réfracterait la sphère par-dessus lui.
  if (protect) win.setContentProtection(true);
  win.loadFile(path.join(__dirname, 'splash-orb.html'));
  const follow = () => { if (!win.isDestroyed()) win.setBounds(place()); };
  splash.on('move', follow);
  splash.once('closed', () => { if (!win.isDestroyed()) win.close(); });
  // Le splash se cache (fin du démarrage) : la sphère se cache avec lui, même si sa page finit de charger après coup.
  splash.on('hide', () => { if (!win.isDestroyed()) win.hide(); });
  // Créée APRÈS l'affichage de la carte (cf. splash-process.cjs). Préparée à opacité 0 ; `ready` se résout (à `true`) quand
  // la page a dessiné sa première image, puis `show()` la fait apparaître en fondu. Bornée dans le temps : une sphère qui ne
  // répond pas se résout à `false` et n'est jamais montrée.
  const PREPARE_MAX_MS = 15000;
  const POLL_MS = 40;
  const FADE_MS = 450;
  const prepared = new Promise((resolve) => {
    const deadline = Date.now() + PREPARE_MAX_MS;
    win.setOpacity(0);
    const poll = () => {
      if (win.isDestroyed() || !splash.isVisible() || Date.now() > deadline) { resolve(false); return; }
      win.webContents.executeJavaScript('window.__sphereDrawn === true')
        .then((drawn) => { if (drawn) resolve(true); else setTimeout(poll, POLL_MS); }, () => setTimeout(poll, POLL_MS));
    };
    win.webContents.once('did-finish-load', () => {
      if (win.isDestroyed() || !splash.isVisible()) { resolve(false); return; }  // splash déjà caché : jamais de sphère seule
      win.showInactive();
      poll();
    });
    win.once('closed', () => resolve(false));
  });
  return {
    ready: prepared,
    /** Fait apparaître la sphère ; renvoie faux si le splash est déjà caché (rien n'est montré). */
    show: () => {
      if (win.isDestroyed() || !splash.isVisible()) return false;
      win.showInactive();
      const start = Date.now();
      const step = setInterval(() => {
        if (win.isDestroyed() || !splash.isVisible()) { clearInterval(step); return; }
        const k = Math.min(1, (Date.now() - start) / FADE_MS);
        win.setOpacity(k);
        if (k >= 1) clearInterval(step);
      }, 30);
      return true;
    },
  };
}

module.exports = { createSphere };
