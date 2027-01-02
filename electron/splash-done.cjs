'use strict';
// Annonce à l'interface que l'écran de démarrage est fini : l'intro de l'Accueil peut se jouer (src/hooks/useIntroReady.ts).
// Une page actualisée repart de zéro et perd ce repère, alors que l'écran de démarrage, lui, ne repasse pas : on le redit à
// chaque chargement, sinon l'Accueil attend l'intro sans fin et reste vide.
const ANNOUNCE = "window.__apexSplashDone = true; window.dispatchEvent(new CustomEvent('apex-splash-done'))";

/** À appeler une fois, quand l'écran de démarrage est fermé. */
function announceSplashDone(webContents) {
  const announce = () => void webContents.executeJavaScript(ANNOUNCE).catch(() => undefined);
  webContents.on('dom-ready', announce);
  announce();
}

module.exports = { announceSplashDone };
