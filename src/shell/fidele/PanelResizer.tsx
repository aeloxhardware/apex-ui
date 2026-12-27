import React, { useRef } from 'react';
import type { PanelId } from './panelSizes';
import styles from './PanelResizer.module.scss';

const KEY_STEP = 16;

/** Sens qui agrandit le panneau : vers la droite pour le panneau latéral, vers le haut pour la bande. */
const PANELS = {
  dock: {
    coordinate: (e: React.PointerEvent) => e.clientX,
    sign: 1,
    orientation: 'vertical',
    grow: 'ArrowRight',
    shrink: 'ArrowLeft',
    label: 'Largeur du panneau latéral',
    help: 'Largeur du panneau : glissez pour la régler, double-clic pour revenir à la largeur d’origine.',
  },
  band: {
    coordinate: (e: React.PointerEvent) => e.clientY,
    sign: -1,
    orientation: 'horizontal',
    grow: 'ArrowUp',
    shrink: 'ArrowDown',
    label: 'Hauteur du panneau du bas',
    help: 'Hauteur du panneau : glissez pour la régler, double-clic pour revenir à la hauteur d’origine.',
  },
} as const;

interface PanelResizerProps {
  panel: PanelId;
  size: number;
  /** `null` : revenir à la taille d'origine. */
  onResize: (size: number | null) => void;
}

/** Poignée invisible sur le bord d'un panneau : curseur à deux flèches, glissement, clavier. */
export const PanelResizer: React.FC<PanelResizerProps> = ({ panel, size, onResize }) => {
  const start = useRef<{ at: number; size: number } | null>(null);
  const spec = PANELS[panel];

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { at: spec.coordinate(e), size };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (start.current) onResize(start.current.size + spec.sign * (spec.coordinate(e) - start.current.at));
  };
  const stop = () => {
    start.current = null;
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== spec.grow && e.key !== spec.shrink) return;
    e.preventDefault();
    e.stopPropagation();
    onResize(size + (e.key === spec.grow ? KEY_STEP : -KEY_STEP));
  };

  return (
    <div
      className={styles[panel]}
      role="separator"
      tabIndex={0}
      aria-label={spec.label}
      aria-orientation={spec.orientation}
      aria-valuenow={size}
      data-apex-tooltip={spec.help}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stop}
      onLostPointerCapture={stop}
      onDoubleClick={() => onResize(null)}
      onKeyDown={onKeyDown}
    />
  );
};
