import { useLayoutEffect } from 'react';

export interface ShellInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

const SIDES = ['top', 'right', 'bottom', 'left'] as const;

/**
 * Place que les panneaux fixes d'un thème prennent à la vue 3D (px) : `Index.tsx` la lit dans `--shell-top`…
 * `--shell-left`. Sans thème qui en déclare, la vue occupe toute la fenêtre.
 */
export function useShellInsets({ top, right, bottom, left }: ShellInsets) {
  useLayoutEffect(() => {
    const { style, dataset } = document.documentElement;
    dataset.shellDocked = '';
    const values = { top, right, bottom, left };
    SIDES.forEach((side) => style.setProperty(`--shell-${side}`, `${values[side]}px`));
    return () => {
      delete dataset.shellDocked;
      SIDES.forEach((side) => style.removeProperty(`--shell-${side}`));
    };
  }, [top, right, bottom, left]);
}
