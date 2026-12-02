import React from 'react';
import { CustomTooltip } from '@/components/CustomTooltip';
import { ApexToggle } from '@/components/apex-ui';
import { useBooleanPref } from '@/hooks/useBooleanPref';
import { confirmUnloadPref, unloadOnClosePref } from '@/utils/assistantPrefs';
import { ASSISTANT_CONFIRM_SETTING_TIP, ASSISTANT_UNLOAD_SETTING_TIP, type AssistantTip } from '@/utils/assistantTooltips';
import styles from './AssistantSettings.module.scss';

interface SettingProps {
  label: string;
  tip: AssistantTip;
  checked: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
}

const Setting: React.FC<SettingProps> = ({ label, tip, checked, disabled, onChange }) => (
  <CustomTooltip content={tip.title} description={tip.desc}>
    <div className={styles.row}>
      <span className={styles.label}>{label}</span>
      <ApexToggle checked={checked} disabled={disabled} aria-label={label} onChange={onChange} />
    </div>
  </CustomTooltip>
);

/**
 * Réglages de l'Assistant (Paramètres › Assistant). Les modèles ne se chargent qu'au clic sur l'Assistant ; à sa
 * fermeture ils sont déchargés (activé par défaut), avec ou sans confirmation (désactivée par défaut). La confirmation
 * n'a de sens que si le déchargement est activé : elle est grisée sinon.
 */
export const AssistantSettings: React.FC = () => {
  const [unload, setUnload] = useBooleanPref(unloadOnClosePref);
  const [confirm, setConfirm] = useBooleanPref(confirmUnloadPref);
  return (
    <section className={styles.section}>
      <h3 className={styles.title}>Assistant</h3>
      <Setting label="Décharger l’Assistant à sa fermeture" tip={ASSISTANT_UNLOAD_SETTING_TIP} checked={unload} onChange={setUnload} />
      <Setting
        label="Demander confirmation avant de décharger"
        tip={ASSISTANT_CONFIRM_SETTING_TIP}
        checked={confirm}
        disabled={!unload}
        onChange={setConfirm}
      />
    </section>
  );
};
