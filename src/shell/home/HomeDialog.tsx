import React, { useEffect, useId } from 'react';
import { ApexDialogBackdrop } from '@/components/apex-ui';
import { HomeButton } from './HomeButton';
import styles from './HomeDialog.module.scss';

interface HomeDialogProps {
  title: string;
  open: boolean;
  onClose: () => void;
  touch: boolean;
  children: React.ReactNode;
}

/** Échap referme ; aucune autre touche n'atteint l'application derrière la boîte. */
function useDialogKeys(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      e.stopPropagation();
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);
}

/** Boîte de lecture ouverte depuis l'Accueil : un titre, un contenu qui défile, « Fermer ». */
export const HomeDialog: React.FC<HomeDialogProps> = ({ title, open, onClose, touch, children }) => {
  const titleId = useId();
  useDialogKeys(open, onClose);
  return (
    <ApexDialogBackdrop open={open} aria-labelledby={titleId}>
      <div className={styles.card}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {children}
        <div className={styles.actions}>
          <HomeButton above autoFocus name="Fermer" help="Revient à l'Accueil." touch={touch} onClick={onClose} />
        </div>
      </div>
    </ApexDialogBackdrop>
  );
};
