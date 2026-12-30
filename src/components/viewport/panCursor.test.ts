import * as BABYLON from 'babylonjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setupPanCursor } from './panCursor';

const press = (button: number) => Object.assign(new Event('pointerdown'), { button });

function setup(sketchRectActive = false) {
  const canvas = Object.assign(new EventTarget(), { dataset: {} as DOMStringMap }) as unknown as HTMLCanvasElement;
  const scene = new BABYLON.Scene(new BABYLON.NullEngine());
  setupPanCursor({ canvas, scene, sketchRectActive });
  return { canvas, scene, panning: () => 'apexPanning' in canvas.dataset };
}

describe('setupPanCursor', () => {
  beforeEach(() => {
    vi.stubGlobal('window', new EventTarget());
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each(['pointerup', 'pointercancel', 'blur'])('montre « Déplacer » du bouton du milieu jusqu’à %s', (end) => {
    const { canvas, panning } = setup();
    canvas.dispatchEvent(press(1));
    expect(panning()).toBe(true);
    window.dispatchEvent(new Event(end));
    expect(panning()).toBe(false);
  });

  it('laisse la flèche pour la sélection et l’orbite', () => {
    const { canvas, panning } = setup();
    [0, 2].forEach((button) => canvas.dispatchEvent(press(button)));
    expect(panning()).toBe(false);
  });

  it('laisse le viseur d’esquisse en place', () => {
    const { canvas, panning } = setup(true);
    canvas.dispatchEvent(press(1));
    expect(panning()).toBe(false);
  });

  it('ne réagit plus une fois la scène détruite', () => {
    const { canvas, scene, panning } = setup();
    scene.onDisposeObservable.notifyObservers(scene);
    canvas.dispatchEvent(press(1));
    expect(panning()).toBe(false);
  });
});
