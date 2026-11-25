import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import styles from './ApexDialogBackdrop.module.scss';

/** Durée de la résorption du flou : égale à celle de `fadeOutBlur` (ApexDialogBackdrop.module.scss). */
const EXIT_MS = 400;

interface ApexDialogBackdropProps {
  open: boolean;
  children: React.ReactNode;
  'aria-labelledby'?: string;
}

/**
 * Fond standard des boîtes de dialogue (ADR 0006) : flou de toute l'interface, monté sur <body> (le conteneur d'un
 * panneau en verre crée son propre contexte d'empilement et laisserait d'autres panneaux nets). À la fermeture le
 * contenu reste monté le temps que le flou se résorbe, comme il est apparu.
 */
export const ApexDialogBackdrop: React.FC<ApexDialogBackdropProps> = ({ open, children, 'aria-labelledby': labelledBy }) => {
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) {
      setMounted(true);
      return undefined;
    }
    const timer = window.setTimeout(() => setMounted(false), EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  if (!open && !mounted) return null;
  return createPortal(
    <div className={clsx(styles.backdrop, !open && styles.closing)} role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
      {children}
    </div>,
    document.body,
  );
};
