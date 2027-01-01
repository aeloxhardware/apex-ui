import React, { useState } from 'react';
import { ApexButton, ApexDialogBackdrop, ApexNumberField } from '@/components/apex-ui';
import confirm from '@/components/ConfirmDialog.module.scss';
import { CustomTooltip } from '@/components/CustomTooltip';
import { emitApex } from '@/events/apexEvents';
import { fnOf } from './catalogue';

const MAX_COPIES = 100;

/** « Cloner la sélection… » : nombre de copies de chaque modèle sélectionné. */
export const CloneDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [count, setCount] = useState(1);
  const fn = fnOf('ed.cloner');
  const clone = () => {
    onClose();
    emitApex('apex-clone-models', { count });
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === 'Escape') onClose();
    if (e.key === 'Enter' && e.target instanceof HTMLInputElement) clone();
  };
  return (
    <ApexDialogBackdrop open aria-labelledby="apex-clone-title">
      <div className={confirm.card} onKeyDown={onKeyDown}>
        <h2 id="apex-clone-title" className={confirm.title}>
          Cloner la sélection
        </h2>
        <CustomTooltip content="Nombre de copies" description={fn.help}>
          <div className={confirm.message}>
            Nombre de copies
            <ApexNumberField
              value={count}
              onChange={(v) => setCount(v ?? 1)}
              min={1}
              max={MAX_COPIES}
              step={1}
              ariaLabel="Nombre de copies"
            />
          </div>
        </CustomTooltip>
        <div className={confirm.actions}>
          <CustomTooltip inline content="Annuler" description="Ferme la boîte sans rien copier.">
            <ApexButton variant="field" onClick={onClose}>
              Annuler
            </ApexButton>
          </CustomTooltip>
          <CustomTooltip inline content="Cloner" description={fn.help}>
            <ApexButton variant="accent" autoFocus onClick={clone}>
              Cloner
            </ApexButton>
          </CustomTooltip>
        </div>
      </div>
    </ApexDialogBackdrop>
  );
};
