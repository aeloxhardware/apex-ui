import React, { useState } from 'react';
import { ApexButton, ApexDialogBackdrop, ApexSelect, ApexTextField } from '@/components/apex-ui';
import confirm from '@/components/ConfirmDialog.module.scss';
import { CustomTooltip } from '@/components/CustomTooltip';
import { askConfirm, deletionMessage } from '@/utils/confirmDialog';
import { useEngineSettings } from '@/utils/engineSettings';
import { nextCopyName } from '@/utils/userFilaments';
import {
  deleteProcessPreset,
  FACTORY_PRESET,
  isProcessPresetModified,
  listProcessPresets,
  processPresetNameError,
  saveProcessPreset,
  selectedProcessPreset,
  selectProcessPreset,
  useProcessPresets,
} from '@/utils/processPresets';
import { CommandsContext, useCommands, type Actions } from './actions';
import { fnOf } from './catalogue';
import { FnButton } from './FnButton';
import styles from './SettingsDock.module.scss';

const SaveDialog: React.FC<{ initial: string; onClose: () => void }> = ({ initial, onClose }) => {
  const [name, setName] = useState(initial);
  const fn = fnOf('s.preregsv');
  const error = processPresetNameError(name);
  const save = () => {
    if (saveProcessPreset(name)) onClose();
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === 'Escape') onClose();
    if (e.key === 'Enter' && e.target instanceof HTMLInputElement) save();
  };
  return (
    <ApexDialogBackdrop open aria-labelledby="apex-preset-title">
      <div className={confirm.card} onKeyDown={onKeyDown}>
        <h2 id="apex-preset-title" className={confirm.title}>
          Enregistrer le préréglage
        </h2>
        <CustomTooltip content="Nom du préréglage" description={fn.help}>
          <div className={confirm.message}>
            <ApexTextField value={name} onChange={(e) => setName(e.target.value)} autoFocus aria-label="Nom du préréglage" />
            {error && <p role="alert">{error}</p>}
          </div>
        </CustomTooltip>
        <div className={confirm.actions}>
          <CustomTooltip inline content="Annuler" description="Ferme la boîte sans rien enregistrer.">
            <ApexButton variant="field" onClick={onClose}>
              Annuler
            </ApexButton>
          </CustomTooltip>
          <CustomTooltip inline content="Enregistrer" description={fn.help}>
            <ApexButton variant="accent" disabled={error !== null} onClick={save}>
              Enregistrer
            </ApexButton>
          </CustomTooltip>
        </div>
      </div>
    </ApexDialogBackdrop>
  );
};

/** Choisir un autre préréglage ou rétablir celui-ci : demande d'abord si des réglages non enregistrés seraient perdus. */
async function applyPreset(name: string, modified: boolean) {
  const ok =
    !modified ||
    (await askConfirm({
      title: 'Réglages non enregistrés',
      message: 'Les réglages modifiés seront remplacés par ceux du préréglage.',
      confirmLabel: 'Remplacer',
    }));
  if (ok) selectProcessPreset(name);
}

async function removePreset(name: string) {
  const ok = await askConfirm({
    title: 'Supprimer le préréglage',
    message: deletionMessage(`le préréglage « ${name} »`),
    confirmLabel: 'Supprimer',
  });
  if (ok) deleteProcessPreset(name);
}

/** Ligne des préréglages de Traitement : choisir, enregistrer, rétablir, supprimer. */
export const ProcessPresetBar: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  useEngineSettings();
  useProcessPresets();
  const presets = listProcessPresets();
  const selected = selectedProcessPreset();
  const modified = isProcessPresetModified();
  const commands = useCommands();
  const [saving, setSaving] = useState(false);
  const factory = selected.name === FACTORY_PRESET.name;
  const names = presets.map((p) => p.name);
  const local: Actions = {
    's.preregsv': { run: () => setSaving(true) },
    's.preregeff': { run: () => selectProcessPreset(selected.name), off: modified ? null : 'Aucun réglage modifié.' },
    's.prsup': { run: () => void removePreset(selected.name), off: factory ? "Le préréglage d'usine ne se supprime pas." : null },
  };
  const options = names.map((name) => ({ value: name, label: name === selected.name && modified ? `${name} (modifié)` : name }));
  const fn = fnOf('s.prereg');
  return (
    <CommandsContext.Provider value={{ ...commands, actions: { ...commands.actions, ...local } }}>
      <div className={styles.line}>
        <CustomTooltip content={fn.name} description={fn.help} inline wrapperStyle={{ flex: 1, minWidth: 0 }}>
          <ApexSelect
            className={styles.preset}
            value={selected.name}
            options={options}
            onChange={(name) => {
              if (name !== selected.name) void applyPreset(name, modified);
            }}
            ariaLabel={fn.name}
          />
        </CustomTooltip>
        <FnButton id="s.preregsv" />
        <FnButton id="s.preregeff" />
        <FnButton id="s.prsup" />
        {children}
      </div>
      {saving && <SaveDialog initial={factory ? nextCopyName(selected.name, names) : selected.name} onClose={() => setSaving(false)} />}
    </CommandsContext.Provider>
  );
};
