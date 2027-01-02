import React, { useEffect, useRef } from 'react';
import { TriangleAlert } from '@/lib/icons';
import styles from './SliceModal.module.scss';
import { ApexDialogBackdrop } from './apex-ui';

interface AxisChangeConfirmDialogProps {
  /** Format d'export de départ et d'arrivée. */
  from: '3-axes' | '5-axes';
  /** Format demandé ; null = boîte fermée (le dernier texte reste affiché le temps que le flou se résorbe). */
  to: '3-axes' | '5-axes' | null;
  onConfirm: () => void;
  onCancel: () => void;
}

const LABEL = { '3-axes': '3 axes', '5-axes': '5 axes' } as const;

/**
 * Confirmation avant de changer le FORMAT D'EXPORT du fichier de coordonnées (3 axes ↔ 5 axes).
 * Même rendu que la confirmation de découpe (SliceModal). Échap annule, Entrée confirme.
 */
export const AxisChangeConfirmDialog: React.FC<AxisChangeConfirmDialogProps> = ({ from, to, onConfirm, onCancel }) => {
  const open = to !== null;
  // Le texte reste celui de la demande pendant la fermeture (le mode a déjà changé à la confirmation).
  const shown = useRef({ from, to });
  if (to) shown.current = { from, to };
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onConfirm();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onConfirm, onCancel]);

  return (
    <ApexDialogBackdrop open={open} aria-labelledby="axis-change-title">
      <div className={styles.modalCard} style={{ width: '420px' }}>
        <div className={styles.header}>
          <div className={styles.title} id="axis-change-title">
            <TriangleAlert size={16} />
            <span>Attention</span>
          </div>
        </div>
        <div className={styles.body}>
          <p>
            Vous êtes sur le point de modifier le FORMAT D&apos;EXPORT du fichier de coordonnées {LABEL[shown.current.from]} à coordonnées{' '}
            {LABEL[shown.current.to ?? from]}. Si vous souhaitez modifier le mode de génération de G-Code, cherchez le sélecteur « Mode de
            tranchage » dans le panneau « Réglages Apex » de l&apos;espace « Prévisualisation ».
          </p>
          <p>Ceci peut avoir des effets inattendus sur le comportement de votre imprimante.</p>
          <p>Êtes-vous sûr.e de vouloir continuer ?</p>
        </div>
      </div>
      <div className={styles.externalButtonsContainer} style={{ width: '420px' }}>
        <button type="button" className={styles.cancelBtn} onClick={onCancel}>
          Annuler
        </button>
        <button type="button" className={styles.confirmBtn} onClick={onConfirm} autoFocus>
          Continuer
        </button>
      </div>
    </ApexDialogBackdrop>
  );
};
