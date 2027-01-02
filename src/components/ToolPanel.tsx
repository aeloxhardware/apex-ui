import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import { usePortalRoot } from '@/components/GpuWarningFrame';
import type { CutTip } from '@/utils/cutTooltips';
import { bottomTip } from './edit-node/bottomTooltip';
import styles from './ToolPanel.module.scss';
import type { ToolState } from './useToolState';

const BOX_GAP = 8;

/** Recale la boîte sur le bas de la barre d'outils à chaque image (même placement que TransformBox). */
function useAnchoredBox(anchorRef: React.RefObject<HTMLElement | null>, portalRoot: HTMLElement) {
  const boxRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const place = () => {
      const box = boxRef.current;
      const bar = anchorRef.current?.getBoundingClientRect();
      if (box && bar) {
        const root = portalRoot.getBoundingClientRect();
        box.style.top = `${bar.bottom - root.top + BOX_GAP}px`;
        box.style.left = `${bar.left + bar.width / 2 - root.left}px`;
      }
      frame = requestAnimationFrame(place);
    };
    place();
    return () => cancelAnimationFrame(frame);
  }, [anchorRef, portalRoot]);
  return boxRef;
}

export interface ToolPanelProps {
  anchorRef: React.RefObject<HTMLElement | null>;
  tip: CutTip;
  /** Aucun modèle à traiter : le contenu s'estompe et ne répond plus. */
  disabled?: boolean;
  children: React.ReactNode;
}

/** Panneau d'un outil de Préparation, accroché sous la barre d'outils. */
export const ToolPanel: React.FC<ToolPanelProps> = ({ anchorRef, tip, disabled = false, children }) => {
  const portalRoot = usePortalRoot();
  const boxRef = useAnchoredBox(anchorRef, portalRoot);
  return createPortal(
    <div ref={boxRef} className={clsx(styles.box, disabled && styles.disabled)} {...bottomTip(tip.title, tip.desc)}>
      {children}
    </div>,
    portalRoot,
  );
};

/** Ligne d'état d'un panneau : calcul en cours, échec, ou ce qu'il reste à faire. */
export const ToolStatus: React.FC<{ status: ToolState; hint?: string | null }> = ({ status, hint = null }) => {
  const text = status.busy ? 'Calcul en cours…' : (status.error ?? hint);
  return text === null ? null : (
    <p className={styles.note} role="status">
      {text}
    </p>
  );
};
