import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { onApex } from '@/events/apexEvents';
import { prepareExplorer } from './explorerGl';
import type { ExplorerHandle } from './ExplorerLayer';
import { useOrbEscape, type EscapePoint } from './useOrbEscape';

interface OutingOptions {
  glass: RefObject<HTMLElement | null>;
  orb: RefObject<HTMLElement | null>;
  /** La sphère ne sort que d'une bulle fermée. */
  enabled: boolean;
  toggle: () => void;
}

const WELCOME = [{ transform: 'scale(1)' }, { transform: 'scale(1.035)' }, { transform: 'scale(1)' }];

/** Sortie de l'Assistant vue de sa bulle : la sphère s'échappe (`from`), se promène, revient (`end`). */
export function useOuting({ glass, orb, enabled, toggle }: OutingOptions) {
  const [from, setFrom] = useState<EscapePoint | null>(null);
  const layer = useRef<ExplorerHandle>(null);
  const { onPointerDown, wasDragged } = useOrbEscape({ glass, orb, enabled: enabled && from === null, onEscape: setFrom });
  const home = useCallback(() => {
    const box = orb.current?.parentElement?.getBoundingClientRect();
    return box && box.width > 0 ? { x: box.x + box.width / 2, y: box.y + box.height / 2 } : null;
  }, [orb]);
  // Panne demandée par le panneau de développeur alors qu'il est dans sa bulle : il en sort seul.
  useEffect(() => {
    if (from || !enabled) return undefined;
    return onApex('apex-explorer-break', ({ dead, human, rebuild, accept }) => {
      const at = home();
      if (!at) return;
      accept();
      setFrom({ ...at, pointerId: -1, orb: at, dead, human, rebuild });
    });
  }, [from, enabled, home]);
  /** Clic sur la bulle : l'ouvre, ou rappelle la sphère si elle est dehors. */
  const press = () => {
    if (from) layer.current?.recall();
    else toggle();
  };
  /** Au relâchement d'un glissement, le navigateur envoie aussi un clic : il ne compte pas. */
  const click = () => {
    if (!wasDragged()) press();
  };
  const merge = useCallback((k: number) => orb.current?.style.setProperty('opacity', String(k)), [orb]);
  const end = useCallback(() => {
    setFrom(null);
    // La bulle l'accueille : elle se gonfle à peine.
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      glass.current?.animate(WELCOME, { duration: 520, easing: 'ease-in-out' });
  }, [glass]);
  /** Au survol de la bulle fermée, pour que la sphère sorte sans attendre. */
  const ready = () => {
    if (enabled && !from) prepareExplorer();
  };
  return { from, layer, home, press, click, ready, onPointerDown, merge, end };
}
