import React, { useEffect, useState } from 'react';
import { ApexButton } from './apex-ui';
import { CustomTooltip } from './CustomTooltip';
import styles from './UninstallPanel.module.scss';

const UNAVAILABLE =
  'Ce bouton agit dans Apex Studio installé sous Windows par son installateur. Sur macOS, glissez Apex Studio dans la Corbeille.';

/** Vrai quand un désinstalleur est posé à côté de l'application (`electron/main.cjs`). */
function useCanUninstall(): boolean {
  const [canUninstall, setCanUninstall] = useState(false);
  useEffect(() => {
    void window.apexDesktop
      ?.canUninstall?.()
      .then(setCanUninstall)
      .catch(() => setCanUninstall(false));
  }, []);
  return canUninstall;
}

/** Panneau « Désinstaller Apex Studio » de l'espace Paramètres (texte de l'utilisateur). */
export const UninstallPanel: React.FC = () => {
  const canUninstall = useCanUninstall();
  return (
    <section className={styles.panel} data-apex-tooltip="Désinstallation d'Apex Studio : vos données restent sur votre ordinateur.">
      <h2 className={styles.title}>Désinstaller Apex Studio</h2>
      <p className={styles.text}>
        Plus besoin de nous ? Pas de souci ni de questionnaire à rallonge, il suffit de cliquer sur le bouton ci-dessous et Apex part en
        laissant vos données sur votre ordinateur. Vous pourrez toujours réinstaller Apex plus tard.
      </p>
      <CustomTooltip
        content="Désinstaller Apex Studio"
        description="Demande confirmation puis l'autorisation administrateur, ferme Apex Studio et le supprime de cet ordinateur."
        inline
      >
        <ApexButton variant="danger" size="lg" disabled={!canUninstall} onClick={() => void window.apexDesktop?.uninstall?.()}>
          Désinstaller Apex Studio
        </ApexButton>
      </CustomTooltip>
      {!canUninstall && <p className={styles.text}>{UNAVAILABLE}</p>}
    </section>
  );
};
