import React, { useRef } from 'react';
import { ArrangeMenu } from '@/components/ArrangeMenu';
import { ToolBoxes } from '@/components/ToolBoxes';
import type { WorkspaceNav } from '../shellTypes';
import { zoneOf } from './catalogue';
import styles from './Floating.module.scss';
import { FnButton } from './FnButton';
import { Separator } from './FnGroups';
import { OrcaToolIcon } from './OrcaToolIcon';
import { orcaIconSrc } from '@/lib/icons/orca/orcaIcons';

const ZONES = ['t.ajout', 't.place', 't.transfo', 't.pieces', 't.peindre'] as const;

const PrepareTools: React.FC<Pick<WorkspaceNav, 'tools'>> = ({ tools }) =>
  ZONES.map((zone, index) => (
    <React.Fragment key={zone}>
      {index > 0 && <Separator />}
      {zoneOf(zone).map((id) =>
        id === 't.disposer' ? (
          <span key={id} className={styles.arrange}>
            <ArrangeMenu open={tools.arrangeOpen} onOpenChange={tools.setArrangeOpen} art={<OrcaToolIcon id={id} />} />
          </span>
        ) : (
          <FnButton key={id} id={id} look="tool" iconSize={24} art={orcaIconSrc(id, false) ? <OrcaToolIcon id={id} /> : undefined} />
        ),
      )}
    </React.Fragment>
  ));

/**
 * Barre d'outils posée en haut de la vue 3D : outils du plateau en Préparation, outils CAD en Modélisation (apportés par
 * ModelingSidebar dans l'emplacement, qui reste donc monté). La boîte de l'outil actif s'accroche dessous.
 */
export const ToolStrip: React.FC<{ nav: WorkspaceNav; modelingOnly?: boolean }> = ({ nav, modelingOnly = false }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { tools, current } = nav;
  // `modelingOnly` : les outils du plateau sont ailleurs (touches du thème « Apex Printbed »).
  const isPrep = current === 'box' && !modelingOnly;
  const isModeling = current === 'settings';
  return (
    <div className={styles.stripRow}>
      <div
        ref={ref}
        className={styles.strip}
        hidden={!isPrep && !isModeling}
        data-apex-chrome-panel
        data-apex-toolbar
        data-apex-tooltip="Barre d'outils de l'espace courant."
      >
        {isPrep && <PrepareTools tools={tools} />}
        <div id="apex-modeling-toolbar-slot" className={styles.modelingSlot} hidden={!isModeling} />
      </div>
      {isPrep && <ToolBoxes tool={tools.activeTool} anchorRef={ref} />}
    </div>
  );
};
