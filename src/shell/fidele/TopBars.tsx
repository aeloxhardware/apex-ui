import React from 'react';
import { TABS } from '@/components/SidebarParts';
import { useProjectDirty, useProjectPath } from '@/components/useProjectPath';
import { projectTitle } from '@/utils/projectTitle';
import { useCommands } from './actions';
import { FnButton } from './FnButton';
import { Duo, Separator } from './FnGroups';
import styles from './TopBars.module.scss';

export const MENUS = ['b.fichier', 'b.edition', 'b.affichage', 'b.calib', 'b.plus', 'b.aide'] as const;

/** Rangée des menus : menus, actions rapides, nom du projet, sons. */
export const MenuRow: React.FC = () => {
  const { actions } = useCommands();
  const project = projectTitle(useProjectPath(), useProjectDirty());
  const muted = !actions['b.sons']?.active;
  return (
    <div className={styles.menuRow} data-apex-chrome-panel data-apex-tooltip="Menus d'Apex, actions rapides et nom du projet.">
      {MENUS.map((id) => (
        <FnButton key={id} id={id} text icon={false} look="menu" unmarked />
      ))}
      <Separator />
      <FnButton id="b.enreg" icon="save" />
      <FnButton id="b.annuler" />
      <FnButton id="b.retablir" />
      <div className={styles.projectTitle} data-apex-tooltip={project.tooltip}>
        <bdi>{project.label}</bdi>
      </div>
      <FnButton id="b.sons" icon={muted ? 'r:mute' : 'r:sound'} className={styles.sound} />
    </div>
  );
};

/** Onglets du catalogue et leur espace ; un espace masqué (préversion) n'a pas d'onglet. */
export const TAB_GROUPS: readonly (readonly [id: string, space: string | null][])[] = [
  [
    ['o.prep', 'box'],
    ['o.previ', 'layers'],
    ['o.model', 'settings'],
  ],
  [
    ['o.appareil', null],
    ['o.projet', null],
    ['o.calib', null],
  ],
  [
    ['o.params', null],
    ['o.dev', 'developer'],
  ],
];
export const offered = (space: string | null) => space === null || TABS.some((tab) => tab.key === space);

/** Rangée des espaces, Accueil (le logo) en tête, avec les actions principales à droite : celle de l'espace courant est mise en valeur. */
export const TabsRow: React.FC<{ inPreview: boolean }> = ({ inPreview }) => (
  <div
    className={styles.tabsRow}
    data-apex-chrome-panel
    data-apex-tooltip="Barre d'onglets des espaces de travail d'Apex : cliquez un onglet pour changer d'espace."
  >
    <FnButton id="o.accueil" iconSize={18} look="tab" />
    {TAB_GROUPS.map((group, index) => (
      <React.Fragment key={index}>
        {index > 0 && <Separator />}
        {group
          .filter(([, space]) => offered(space))
          .map(([id]) => (
            <FnButton key={id} id={id} text icon={false} look="tab" />
          ))}
      </React.Fragment>
    ))}
    <span className={styles.push} />
    <Duo action="a.trancher" choice="a.choixtr" look={inPreview ? 'second' : 'main'} />
    <Duo action="a.export" choice="a.choixexp" look={inPreview ? 'main' : 'second'} />
  </div>
);
