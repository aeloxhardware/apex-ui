import React, { useEffect, useState } from 'react';
import { FunctionF, NodeEdit, Palette } from '@/lib/icons';
import styles from './PreviewUpperTabs.module.scss';
import { ApexCheckbox } from './ApexCheckbox';
import { ApexSlider } from './ApexSlider';
import { EditionPanel } from './edit-node/EditionPanel';
import { HeadAxisValues } from './edit-node/HeadAxisValues';
import {
  PREVIEW_ZOOM_SPEED_MAX,
  PREVIEW_ZOOM_SPEED_MIN,
  getPreviewZoomPrefs,
  setPreviewZoomPrefs,
  subscribePreviewZoomPrefs,
} from '@/utils/previewZoomPrefs';

import { emitApex } from '@/events/apexEvents';
export type PreviewTabId = 'coloration' | 'edition' | 'fonction';

export const PREVIEW_TABS: { id: PreviewTabId; label: string; description: string; icon: React.ReactNode }[] = [
  { id: 'coloration', label: 'Coloration', description: 'Critère de coloration du tracé et visibilité des types de ligne.', icon: <Palette size={16} /> },
  { id: 'edition', label: 'Édition', description: 'Outils de retouche du G-code affiché.', icon: <NodeEdit size={16} /> },
  { id: 'fonction', label: 'Fonction', description: 'Fonctions avancées appliquées au tracé.', icon: <FunctionF size={16} /> },
];


// Onglet courant partagé entre la colonne d'icônes (Sidebar) et le panneau (ce composant), par
// l'événement `apex-preview-tab-changed` ; la variable de module survit au démontage du panneau.
let currentTab: PreviewTabId = 'coloration';
export const getPreviewTab = () => currentTab;
export const setPreviewTab = (tab: PreviewTabId) => {
  currentTab = tab;
  emitApex('apex-preview-tab-changed', { tab });
};

/** Onglet courant de Prévisualisation, tenu à jour par l'événement. */
export const usePreviewTab = () => {
  const [tab, setTab] = useState<PreviewTabId>(currentTab);
  useEffect(() => {
    const onChanged = (e: Event) => setTab((e as CustomEvent<{ tab: PreviewTabId }>).detail.tab);
    window.addEventListener('apex-preview-tab-changed', onChanged);
    return () => window.removeEventListener('apex-preview-tab-changed', onChanged);
  }, []);
  return tab;
};

const ZOOM_TOOLTIP = {
  title: 'Zoom de la molette',
  desc: "Automatique : le pas de zoom s'ajuste à la distance du point visé sous le curseur, en douceur (il diminue en approchant, mais moins vite que la distance, sans jamais ralentir d'un coup). Le curseur règle la vitesse dans tous les cas ; sans l'automatisme, le pas est fixe.",
};

const ZoomPanel: React.FC = () => {
  const [prefs, setPrefs] = useState(getPreviewZoomPrefs);
  useEffect(() => subscribePreviewZoomPrefs(setPrefs), []);
  return (
    <div
      className={styles.zoomPanel}
      onMouseEnter={() => emitApex('apex-set-tooltip', ZOOM_TOOLTIP)}
      onMouseLeave={() => emitApex('apex-reset-tooltip')}
    >
      <div className={styles.zoomTitle}>Zoom de la molette</div>
      <label className={styles.zoomRow}>
        <ApexCheckbox checked={prefs.auto} onChange={(e) => setPreviewZoomPrefs({ auto: e.target.checked })} />
        <span>Ajustement automatique au curseur</span>
      </label>
      <ApexSlider
        label="Vitesse"
        value={prefs.speed}
        onChange={(speed) => setPreviewZoomPrefs({ speed })}
        min={PREVIEW_ZOOM_SPEED_MIN}
        max={PREVIEW_ZOOM_SPEED_MAX}
        scale="log"
        defaultValue={1}
        format={(v) => `×${v.toFixed(2)}`}
      />
    </div>
  );
};

/**
 * Contenu du panneau du haut de Prévisualisation, selon l'icône choisie dans la colonne de droite
 * (Sidebar). « Coloration » est la légende actuelle ; les deux autres sont provisoires.
 */
export const PreviewUpperTabs: React.FC<{ coloration: React.ReactNode; showAxes?: boolean }> = ({ coloration, showAxes = true }) => {
  const tab = usePreviewTab();
  if (tab === 'edition') return <EditionPanel />;
  if (tab === 'fonction') return <ZoomPanel />;
  return (
    <div className={styles.colorationRoot}>
      {showAxes && <div className={styles.headBand}><HeadAxisValues /></div>}
      <div className={styles.legendSlot}>{coloration}</div>
    </div>
  );
};
