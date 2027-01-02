import React, { useEffect, useState } from 'react';
import { infillSheet } from '@/utils/infillSheets';
import type { InfillSheet } from '@/utils/infillGuide';
import { ApexButton, ApexDialogBackdrop } from './apex-ui';
import { CustomTooltip } from './CustomTooltip';
import { InfillPatternIcon } from './InfillPatternIcon';
import { InfillViews } from './InfillViews';
import styles from './InfillGuideDialog.module.scss';

export interface GuidedPattern {
  key: string;
  label: string;
  /** Clé du dessin d'icône. */
  icon: string;
  /** Le moteur ne le réalise pas encore. */
  waiting: boolean;
}

const SECTIONS: readonly [string, keyof Omit<InfillSheet, 'moteur' | 'deduit'>][] = [
  ['Le motif', 'motif'],
  ['À quoi il sert', 'usage'],
  ['Quand l’utiliser', 'quand'],
  ['D’une couche à l’autre', 'couches'],
  ['Points forts', 'atouts'],
  ['Limites', 'limites'],
];

const sourceOf = ({ moteur, deduit }: InfillSheet): string => {
  if (moteur) return 'Description tirée du moteur d’Apex.';
  if (deduit) return 'Motif non décrit par la documentation consultée : fiche déduite de son dessin.';
  return 'D’après la documentation d’OrcaSlicer ; non mesuré par Apex.';
};

/** Échap ferme la fiche seule : la touche est arrêtée avant qu'elle ne referme aussi le menu des motifs. */
function useEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);
}

const Card: React.FC<{ pattern: GuidedPattern; sheet: InfillSheet; onClose: () => void }> = ({ pattern, sheet, onClose }) => (
  <div className={styles.card} data-apex-tooltip={`Fiche du motif ${pattern.label} : ${sheet.usage} Échap pour fermer.`}>
    <header className={styles.header}>
      <InfillPatternIcon pattern={pattern.icon} size={44} />
      <h3 id="infill-guide-title">{pattern.label}</h3>
      {pattern.waiting && <span className={styles.waiting}>Pas encore réalisé par le moteur d’Apex</span>}
      <CustomTooltip inline content="Fermer la fiche" description="Revenir au choix du motif (Échap).">
        <ApexButton variant="field" onClick={onClose}>
          Fermer
        </ApexButton>
      </CustomTooltip>
    </header>
    <div className={styles.body}>
      <InfillViews pattern={pattern.key} />
      <dl className={styles.text}>
        {SECTIONS.map(([title, field]) => (
          <div key={field}>
            <dt>{title}</dt>
            <dd>{sheet[field]}</dd>
          </div>
        ))}
      </dl>
    </div>
    <footer className={styles.source}>Schémas de principe, pas les trajectoires calculées. {sourceOf(sheet)}</footer>
  </div>
);

/** Fiche d'un motif de remplissage, ouverte par un clic droit sur sa tuile. */
export const InfillGuideDialog: React.FC<{ pattern: GuidedPattern | undefined; onClose: () => void }> = ({ pattern, onClose }) => {
  // La dernière fiche reste affichée pendant la fermeture : le flou se résorbe et la carte s'efface avec son contenu.
  const [shown, setShown] = useState(pattern);
  if (pattern && pattern !== shown) setShown(pattern);
  const sheet = shown && infillSheet(shown.key);
  useEscape(Boolean(pattern), onClose);
  if (!shown || !sheet) return null;
  return (
    <ApexDialogBackdrop open={Boolean(pattern)} aria-labelledby="infill-guide-title">
      <Card pattern={shown} sheet={sheet} onClose={onClose} />
    </ApexDialogBackdrop>
  );
};
