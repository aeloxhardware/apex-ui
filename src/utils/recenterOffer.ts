/** Proposition de recentrage en attente : boîte au centre, puis carte rangée en bas à droite de la vue 3D. */
export interface RecenterOffer {
  message: string;
  /** « Peut-être plus tard » : la boîte est réduite à la carte. */
  docked: boolean;
  accept: () => void;
}

let current: RecenterOffer | null = null;
const listeners = new Set<() => void>();

function set(next: RecenterOffer | null) {
  current = next;
  listeners.forEach((listener) => listener());
}

export const recenterOfferStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  get: () => current,
  show: (offer: RecenterOffer) => set(offer),
  dock() {
    if (current) set({ ...current, docked: true });
  },
  close: () => set(null),
};
