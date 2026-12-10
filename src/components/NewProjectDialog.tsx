import React, { useEffect } from 'react';
import { ApexButton, ApexDialogBackdrop } from './apex-ui';
import { CustomTooltip } from './CustomTooltip';
import styles from './SliceModal.module.scss';

interface NewProjectDialogProps {
  open: boolean;
  onSave: () => void;
  onDiscard: () => void;
  onCancel: () => void;
}

const WIDTH = { width: '460px' };

/** Question posée par « Nouveau projet » quand le projet en cours a des modifications non enregistrées. Échap annule. */
export const NewProjectDialog: React.FC<NewProjectDialogProps> = ({ open, onSave, onDiscard, onCancel }) => {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  return (
    <ApexDialogBackdrop open={open} aria-labelledby="new-project-title">
      <div className={styles.modalCard} style={WIDTH}>
        <div className={styles.header}>
          <div className={styles.title} id="new-project-title">
            <span>Modifications non enregistrées</span>
          </div>
        </div>
        <div className={styles.body}>
          <p>Le projet en cours a des modifications non enregistrées. Voulez-vous l&apos;enregistrer avant d&apos;en créer un nouveau ?</p>
        </div>
      </div>
      <div className={styles.externalButtonsContainer} style={WIDTH}>
        <CustomTooltip inline content="Annuler" description="Reste sur le projet en cours, sans rien changer.">
          <ApexButton variant="glass" size="lg" onClick={onCancel}>
            Annuler
          </ApexButton>
        </CustomTooltip>
        <CustomTooltip
          inline
          content="Ne pas enregistrer"
          description="Crée le nouveau projet ; les modifications non enregistrées sont perdues."
        >
          <ApexButton variant="glass" size="lg" onClick={onDiscard}>
            Ne pas enregistrer
          </ApexButton>
        </CustomTooltip>
        <CustomTooltip inline content="Enregistrer" description="Enregistre le projet en cours, puis crée le nouveau.">
          <ApexButton variant="accent" size="lg" onClick={onSave} autoFocus>
            Enregistrer
          </ApexButton>
        </CustomTooltip>
      </div>
    </ApexDialogBackdrop>
  );
};
