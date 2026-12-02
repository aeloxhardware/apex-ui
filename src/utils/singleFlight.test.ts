import { describe, expect, it } from 'vitest';
import { singleFlight } from './singleFlight';

describe('singleFlight', () => {
  it('ignore les appels pendant une exécution en cours', async () => {
    let calls = 0;
    let release: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const run = singleFlight(async () => {
      calls += 1;
      await gate;
      return 'ok';
    });
    const first = run();
    const second = run();
    const third = run();
    release();
    expect(await first).toBe('ok');
    expect(await second).toBeUndefined();
    expect(await third).toBeUndefined();
    expect(calls).toBe(1);
  });

  it('se libère après la fin, même en cas d’erreur', async () => {
    let calls = 0;
    const run = singleFlight(async () => {
      calls += 1;
      if (calls === 1) throw new Error('boom');
      return calls;
    });
    await expect(run()).rejects.toThrow('boom');
    expect(await run()).toBe(2);
  });
});
