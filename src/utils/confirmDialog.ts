// Demande de confirmation dans la boîte de dialogue d'Apex, à la place de `window.confirm` (boîte du système).
// Sans composants : le viewport demande ici, `ConfirmDialog` affiche et répond.

export interface ConfirmRequest {
  title: string;
  message: string;
  confirmLabel: string;
}

let pending: (ConfirmRequest & { resolve: (ok: boolean) => void }) | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

export const confirmStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getPending: () => pending,
  answer(ok: boolean) {
    const current = pending;
    pending = null;
    notify();
    current?.resolve(ok);
  },
};

/** Phrase de confirmation d'une suppression (texte de l'utilisateur) ; `what` dit ce qui va partir. */
export const deletionMessage = (what: string) =>
  `Vous êtes sur le point de supprimer ${what}. Êtes-vous sûr de vouloir achever cette opération ?`;

/** « le modèle présent … » ou « les 3 modèles présents … ». */
export const modelsOnPlate = (count: number, where = 'sur le plateau') =>
  count === 1 ? `le modèle présent ${where}` : `les ${count} modèles présents ${where}`;

/** `true` si l'utilisateur confirme. Une seule question à la fois : la suivante est refusée tant qu'une attend. */
export function askConfirm(request: ConfirmRequest): Promise<boolean> {
  if (pending) return Promise.resolve(false);
  return new Promise((resolve) => {
    pending = { ...request, resolve };
    notify();
  });
}
