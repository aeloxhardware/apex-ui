'use strict';
// Éclairs de l'explosion d'une bobine : le vrai moteur (src/components/ams/explosion) est assemblé, puis joué dans une
// fenêtre de 1920 × 1080, à la densité 1, sur plusieurs fonds et depuis chaque bord. Utilisé par scripts/check-photosensitivity.cjs.
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '..', '..');
/** Points d'impact possibles : chaque bord, un coin, et la pleine fenêtre quand l'Assistant abat une bobine. */
const SPOTS = {
  bas: { x: 1000, y: 1080 },
  gauche: { x: 0, y: 560 },
  droite: { x: 1920, y: 500 },
  haut: { x: 1100, y: 0 },
  coin: { x: 1920, y: 1080 },
  'pleine fenêtre': { x: 960, y: 520 },
};

/** Assemble un module du dépôt en un script qui pose ses exports dans la variable globale `name`. */
async function bundle(entry, name) {
  const vite = await import(pathToFileURL(require.resolve('vite')).href);
  const result = await vite.build({
    configFile: false,
    logLevel: 'error',
    root: ROOT,
    publicDir: false,
    resolve: { alias: { '@': path.join(ROOT, 'src') } },
    build: { write: false, minify: false, lib: { entry: path.join(ROOT, entry), formats: ['iife'], name, fileName: name } },
  });
  const [{ output }] = [result].flat();
  return `${output[0].code}\nwindow.${name} = ${name};\n`;
}

function cases(interfaceImage) {
  const { bas, gauche, haut, 'pleine fenêtre': air } = SPOTS;
  const plain = [
    { label: "bas, gris de l'interface", ground: '#33373f', spots: [bas], seed: 1 },
    { label: 'gauche, fond noir', ground: '#000000', spots: [gauche], seed: 2 },
  ];
  const real = Object.entries(SPOTS).flatMap(([name, spot], i) => [
    { label: `${name}, interface réelle`, ground: interfaceImage, spots: [spot], seed: 10 + i },
    { label: `${name}, mire de texte`, ground: 'text', spots: [spot], seed: 20 + i },
  ]);
  // Jamais deux allumages à moins d'IGNITION_GAP_S l'un de l'autre (explosionStage.ts) : c'est ce rythme qui est mesuré.
  const series = [
    { label: 'trois à la suite au plus vite, interface réelle', ground: interfaceImage, spots: [bas, gauche, haut], seed: 31 },
    { label: 'trois à la suite au plus vite, même endroit', ground: interfaceImage, spots: [bas, { ...bas, x: 1150 }, bas], seed: 32 },
    { label: 'trois à la suite au plus vite, pleine fenêtre', ground: interfaceImage, spots: [air, { ...air, x: 1150 }, air], seed: 35 },
    { label: 'pleine fenêtre, fumée traversée', ground: interfaceImage, spots: [air], seed: 36, crossed: true },
    { label: 'gauche, image en retard, mire de texte', ground: 'text', spots: [gauche], seed: 34, late: 0.14 },
    { label: 'bas, gris, sans déformation', ground: '#33373f', spots: [bas], seed: 33, still: true },
  ];
  return [...plain, ...real, ...series];
}

/** Mesure chaque cas dans la fenêtre `win` (page vide) ; rend un bilan par cas. */
async function measureExplosions(win, only) {
  for (const [entry, name] of [
    ['scripts/photosensitivity/explosion-engine.ts', 'ApexExplosion'],
    ['src/utils/photosensitivity.ts', 'ApexPhoto'],
  ]) {
    await win.webContents.executeJavaScript(`${await bundle(entry, name)};0`);
  }
  await win.webContents.executeJavaScript(`${fs.readFileSync(path.join(__dirname, 'explosion-page.js'), 'utf8')};0`);
  const picture = `data:image/png;base64,${fs.readFileSync(path.join(__dirname, 'interface.png')).toString('base64')}`;
  const reports = [];
  for (const { label, ...input } of cases(picture)) {
    if (only && !label.includes(only)) continue;
    reports.push({
      name: `Explosion d’une bobine (${label})`,
      ...(await win.webContents.executeJavaScript(`measureExplosion(${JSON.stringify(input)})`)),
    });
  }
  return reports;
}

module.exports = { measureExplosions };
