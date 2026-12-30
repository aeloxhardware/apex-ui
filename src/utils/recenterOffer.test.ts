import { describe, expect, it, vi } from 'vitest';
import { recenterOfferStore } from './recenterOffer';

describe('proposition de recentrage', () => {
  it('se range en carte puis se ferme', () => {
    const listener = vi.fn();
    const off = recenterOfferStore.subscribe(listener);
    recenterOfferStore.show({ message: 'm', docked: false, accept: () => undefined });
    recenterOfferStore.dock();
    expect(recenterOfferStore.get()?.docked).toBe(true);
    recenterOfferStore.close();
    recenterOfferStore.dock();
    expect(recenterOfferStore.get()).toBeNull();
    expect(listener).toHaveBeenCalledTimes(3);
    off();
  });
});
