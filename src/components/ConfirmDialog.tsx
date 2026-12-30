// Boîte de confirmation d'Apex (voir `utils/confirmDialog`). Entrée confirme (bouton visé), Échap annule. Textes à valider.
import React, { useEffect, useRef, useSyncExternalStore } from 'react';
import { ApexButton, ApexDialogBackdrop } from '@/components/apex-ui';
import { CustomTooltip } from '@/components/CustomTooltip';
import { confirmStore, type ConfirmRequest } from '@/utils/confirmDialog';
import styles from './ConfirmDialog.module.scss';

/** La boîte bloque les raccourcis de l'application (Suppr, Ctrl+Z…), comme celle du système qu'elle remplace. */
function holdKeys(event: KeyboardEvent) {
  event.stopPropagation();
  if (event.key === 'Escape') confirmStore.answer(false);
}

export const ConfirmDialog: React.FC = () => {
  const pending = useSyncExternalStore(confirmStore.subscribe, confirmStore.getPending);
  // Le texte reste affiché pendant que la boîte se referme.
  const last = useRef<ConfirmRequest | null>(null);
  if (pending) last.current = pending;
  const open = pending !== null;
  useEffect(() => {
    if (!open) return undefined;
    window.addEventListener('keydown', holdKeys, true);
    return () => window.removeEventListener('keydown', holdKeys, true);
  }, [open]);

  return (
    <ApexDialogBackdrop open={open} aria-labelledby="apex-confirm-title">
      <div className={styles.card}>
        <h2 id="apex-confirm-title" className={styles.title}>
          {last.current?.title}
        </h2>
        <p className={styles.message}>{last.current?.message}</p>
        <div className={styles.actions}>
          <CustomTooltip inline content="Annuler" description="Ferme la boîte sans rien supprimer.">
            <ApexButton variant="field" onClick={() => confirmStore.answer(false)}>
              Annuler
            </ApexButton>
          </CustomTooltip>
          <CustomTooltip inline content={last.current?.confirmLabel ?? ''} description={last.current?.message ?? ''}>
            <ApexButton variant="accent" autoFocus onClick={() => confirmStore.answer(true)}>
              {last.current?.confirmLabel}
            </ApexButton>
          </CustomTooltip>
        </div>
      </div>
    </ApexDialogBackdrop>
  );
};
