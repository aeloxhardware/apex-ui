import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { amsOrder, updateAmsEntries } from './amsStore';
import { bringSpoolBack, clearSpoolTrips, endSpoolTrip, getSpoolTrips, takeSpoolOut, updateSpoolTrip } from './spoolTrips';

const box = { left: 0, top: 0, width: 52, height: 94 };
const take = (id: string, home: string[]) =>
  takeSpoolOut({ id, home, box, size: { width: 52, height: 94 }, labelPx: 12, pointer: { id: 1, x: 0, y: 0 } });
const order = (...ids: string[]) => updateAmsEntries(() => ids.map((id) => ({ id, key: `V|${id}`, color: '#ffffff' })));

describe('bobines sorties de l’AMS', () => {
  beforeEach(() => {
    vi.stubGlobal('window', new EventTarget());
    vi.useFakeTimers();
    clearSpoolTrips();
    order('a', 'b', 'c');
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('la bobine sortie reste dans les données, à sa place d’origine', () => {
    order('b', 'c', 'a'); // déjà déplacée dans le boîtier avant d'en sortir
    take('a', ['a', 'b', 'c']);
    expect(amsOrder()).toEqual(['a', 'b', 'c']);
    expect(getSpoolTrips()).toMatchObject([{ id: 'a', phase: 'held', over: 'out' }]);
  });

  it('ressortir du boîtier annule le déplacement de l’emplacement vide', () => {
    take('a', ['a', 'b', 'c']);
    updateSpoolTrip('a', { over: 'ams' });
    order('b', 'a', 'c');
    updateSpoolTrip('a', { over: 'out' });
    expect(amsOrder()).toEqual(['a', 'b', 'c']);
  });

  it('reposée dans le boîtier, elle garde la place choisie', () => {
    take('a', ['a', 'b', 'c']);
    updateSpoolTrip('a', { over: 'ams' });
    order('b', 'a', 'c');
    updateSpoolTrip('a', { phase: 'docking' });
    endSpoolTrip('a');
    expect(amsOrder()).toEqual(['b', 'a', 'c']);
    expect(getSpoolTrips()).toEqual([]);
  });

  it('plusieurs bobines peuvent être dehors, et la même peut être reprise', () => {
    take('a', ['a', 'b', 'c']);
    updateSpoolTrip('a', { phase: 'away' });
    take('b', ['a', 'b', 'c']);
    take('a', ['a', 'b', 'c']);
    expect(getSpoolTrips().map((t) => [t.id, t.phase])).toEqual([
      ['b', 'held'],
      ['a', 'held'],
    ]);
  });

  it('partie, elle reparaît dans l’AMS après le délai, puis le trajet se termine', () => {
    take('a', ['a', 'b', 'c']);
    updateSpoolTrip('a', { phase: 'away' });
    bringSpoolBack('a', 500);
    vi.advanceTimersByTime(499);
    expect(getSpoolTrips()[0]?.phase).toBe('away');
    vi.advanceTimersByTime(1);
    expect(getSpoolTrips()[0]?.phase).toBe('returning');
    vi.advanceTimersByTime(1000);
    expect(getSpoolTrips()).toEqual([]);
  });

  it('reprise en main entre-temps, elle n’est pas rangée de force', () => {
    take('a', ['a', 'b', 'c']);
    updateSpoolTrip('a', { phase: 'away' });
    bringSpoolBack('a', 500);
    take('a', ['a', 'b', 'c']);
    vi.advanceTimersByTime(2000);
    expect(getSpoolTrips()[0]?.phase).toBe('held');
  });

  it('un changement sans effet ne redessine rien', () => {
    take('a', ['a', 'b', 'c']);
    const before = getSpoolTrips();
    updateSpoolTrip('a', { over: 'out' });
    updateSpoolTrip('inconnue', { over: 'ams' });
    endSpoolTrip('inconnue');
    expect(getSpoolTrips()).toBe(before);
  });
});
