import React, { useEffect } from 'react';
import { TriangleAlert } from '@/lib/icons';
import { ApexDialogBackdrop } from '@/components/apex-ui';
import styles from '../SliceModal.module.scss';

interface DiscardChangesDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Confirmation avant d'abandonner les modifications de la fiche filament (« Annuler » avec des modifications).
 * Même rendu que les autres confirmations (SliceModal). Échap = Non, Entrée = Oui. Les touches sont prises en phase de
 * capture et arrêtées : sinon Échap fermerait aussi la fiche (AmsBackdrop écoute la même touche).
 */
export const DiscardChangesDialog: React.FC<DiscardChangesDialogProps> = ({ open, onConfirm, onCancel }) => {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' && e.key !== 'Enter') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.key === 'Escape') onCancel();
      else onConfirm();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onConfirm, onCancel]);

  return (
    <ApexDialogBackdrop open={open} aria-labelledby="discard-changes-title">
      <div className={styles.modalCard} style={{ width: '380px' }}>
        <div className={styles.header}>
          <div className={styles.title} id="discard-changes-title">
            <TriangleAlert size={16} />
            <span>Annuler les modifications</span>
          </div>
        </div>
        <div className={styles.body}>
          <p>Souhaitez-vous vraiment annuler toutes vos modifications ?</p>
        </div>
      </div>
      <div className={styles.externalButtonsContainer} style={{ width: '380px' }}>
        <button type="button" className={styles.cancelBtn} onClick={onCancel} autoFocus>
          Non
        </button>
        <button type="button" className={styles.confirmBtn} onClick={onConfirm}>
          Oui
        </button>
      </div>
    </ApexDialogBackdrop>
  );
};
