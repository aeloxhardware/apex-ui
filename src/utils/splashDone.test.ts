import { EventEmitter } from 'node:events';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

type Page = EventEmitter & { executeJavaScript: (code: string) => Promise<void> };
const { announceSplashDone } = createRequire(import.meta.url)('../../electron/splash-done.cjs') as {
  announceSplashDone: (page: Page) => void;
};

/** Fenêtre factice : chaque chargement donne une page neuve, sans le repère de la précédente. */
function fakeWindow() {
  let page: EventTarget & { __apexSplashDone?: boolean } = new EventTarget();
  const contents = Object.assign(new EventEmitter(), {
    executeJavaScript: (code: string) => {
      new Function('window', code)(page);
      return Promise.resolve();
    },
  });
  const reload = () => {
    page = new EventTarget();
    contents.emit('dom-ready');
  };
  return { contents, reload, splashDone: () => page.__apexSplashDone === true };
}

describe("fin de l'écran de démarrage annoncée à l'interface", () => {
  it("l'annonce tout de suite, puis de nouveau après chaque actualisation de la page", () => {
    const win = fakeWindow();
    announceSplashDone(win.contents);
    expect(win.splashDone()).toBe(true);
    win.reload();
    expect(win.splashDone()).toBe(true);
    win.reload();
    expect(win.splashDone()).toBe(true);
  });
});
