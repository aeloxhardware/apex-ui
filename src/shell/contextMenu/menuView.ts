import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { menuStyle } from '../fidele/menuDom';
import { placeBeside, type Box, type Fitted, type Size } from '../fidele/menuPlace';
import type { MenuFamily } from './dictionary';

/** Zone où le menu s'ouvre : sa taille, et sa place dans la fenêtre (sous la barre de titre de l'application). */
export interface Frame extends Size {
  left: number;
  top: number;
}

/** Ce que reçoit chaque présentation du menu. */
export interface MenuViewProps {
  families: readonly MenuFamily[];
  /** Sur quoi le menu agit : nom du modèle, de la plaque. */
  title: string;
  /** Point cliqué, dans le repère de la zone. */
  at: Box;
  view: Frame;
  /** Famille ouverte ; elle survit au changement d'apparence. */
  opened: string | null;
  open: (family: string | null) => void;
  /** Contenu d'« Apparence du menu ». */
  appearance: ReactNode;
  /** Doigt encore posé, qui a ouvert le menu. */
  pointerId: number | null;
  /** Menu du doigt : pas de clavier à l'écran d'office. */
  touch: boolean;
}

/** Mesure le panneau, puis le pose à côté du point cliqué, ou de l'entrée qui ouvre un sous-menu ; il remonte pour tenir en entier. */
export function useMenuPlace(at: Box, view: Size) {
  const ref = useRef<HTMLDivElement>(null);
  const [fitted, setFitted] = useState<Fitted | null>(null);
  useLayoutEffect(() => {
    const size = ref.current?.getBoundingClientRect();
    if (size) setFitted(placeBeside(at, size, view));
  }, [at, view]);
  return { ref, style: menuStyle(fitted), placed: fitted !== null };
}

/** Le survol n'agit qu'après un court arrêt : traverser une entrée pour aller au panneau d'à côté ne change rien. */
export function useHoverIntent(delay: number) {
  const timer = useRef<number | undefined>(undefined);
  const cancel = () => window.clearTimeout(timer.current);
  useEffect(() => cancel, []);
  const later = (action: () => void) => {
    cancel();
    timer.current = window.setTimeout(action, delay);
  };
  return { later, cancel };
}
