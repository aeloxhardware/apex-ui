import React, { useState } from 'react';
import { ApexButton } from '@/components/apex-ui';
import { ArrangeMenu } from '@/components/ArrangeMenu';
import { CustomTooltip } from '@/components/CustomTooltip';
import { useProjectDirty, useProjectPath } from '@/components/useProjectPath';
import { MoreHorizontal } from '@/lib/icons';
import { projectTitle } from '@/utils/projectTitle';
import { useCommands } from '../fidele/actions';
import { FnButton } from '../fidele/FnButton';
import { Duo, Separator } from '../fidele/FnGroups';
import { MENUS, offered, TAB_GROUPS } from '../fidele/TopBars';
import type { WorkspaceNav } from '../shellTypes';
import styles from './Printbed.module.scss';

// Texte à valider par l'utilisateur.
const MENUS_TIP = { title: 'Menus', desc: 'Affiche ou cache les menus Fichier, Édition, Affichage et les autres.' };

/** Rangée des menus, repliée : ouverte par le bouton « Menus ». */
const MenuFlyout: React.FC = () => {
  const { actions } = useCommands();
  const project = projectTitle(useProjectPath(), useProjectDirty());
  return (
    <div className={styles.menus} data-apex-chrome-panel data-apex-tooltip="Menus d'Apex et nom du projet.">
      {MENUS.map((id) => (
        <FnButton key={id} id={id} text icon={false} look="menu" unmarked />
      ))}
      <Separator />
      <FnButton id="b.sons" icon={actions['b.sons']?.active ? 'r:sound' : 'r:mute'} className={styles.sound} />
      <div className={styles.projectTitle} data-apex-tooltip={project.tooltip}>
        <bdi>{project.label}</bdi>
      </div>
    </div>
  );
};

const Tabs: React.FC = () => (
  <>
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
  </>
);

/** Une seule barre en haut : logo, menus, actions rapides, espaces, puis découpe et export. */
export const TopBar: React.FC<{ nav: WorkspaceNav }> = ({ nav }) => {
  const [open, setOpen] = useState(false);
  const inPreview = nav.current === 'layers';
  return (
    <>
      <div className={styles.topBar} data-apex-chrome-panel data-apex-tooltip="Menus, actions rapides et espaces de travail d'Apex.">
        <FnButton id="o.accueil" iconSize={22} />
        <CustomTooltip content={MENUS_TIP.title} description={MENUS_TIP.desc} inline>
          <ApexButton className={styles.icon} aria-label={MENUS_TIP.title} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            <MoreHorizontal size={20} aria-hidden />
          </ApexButton>
        </CustomTooltip>
        <FnButton id="b.enreg" icon="save" iconSize={20} />
        <FnButton id="b.annuler" iconSize={20} />
        <FnButton id="b.retablir" iconSize={20} />
        {nav.current === 'box' && (
          <span className={styles.arrange}>
            <ArrangeMenu open={nav.tools.arrangeOpen} onOpenChange={nav.tools.setArrangeOpen} />
          </span>
        )}
        <Separator />
        <Tabs />
        <span className={styles.push} />
        <Duo action="a.trancher" choice="a.choixtr" look={inPreview ? 'second' : 'main'} />
        <Duo action="a.export" choice="a.choixexp" look={inPreview ? 'main' : 'second'} />
      </div>
      {open && <MenuFlyout />}
    </>
  );
};
