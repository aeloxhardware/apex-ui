import { NewProjectButton } from './NewProjectButton';
import React, { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { FolderOpen } from '@/lib/icons';
import { openProjectBytes, pickAndOpenProject, projectGuard as guard } from '@/utils/openProjectFile';
import { CustomTooltip } from './CustomTooltip';
import { ExternalScrollArea } from './ExternalScrollArea';
import { ProjectCard } from './ProjectCard';
import { homePanelMotion } from './homePanelMotion';
import { ProjectBulkActions } from './ProjectBulkActions';
import { ProjectContextMenu } from './ProjectContextMenu';
import { useRecentProjects, type RecentProject } from './useRecentProjects';
import styles from './HomeProjects.module.scss';

interface HomeProjectsProps {
  /** Le panneau (verre dessiné dessous par GlassPanelBackdrop) et sa classe, communs aux panneaux de l'Accueil. */
  panelRef: React.RefObject<HTMLDivElement | null>;
  panelClassName: string;
  /** Faux pendant l'intro : monté, mais invisible. */
  shown: boolean;
}

export const openRecent = (project: RecentProject) =>
  void guard(async () => {
    let bytes: Uint8Array | undefined;
    try {
      bytes = await window.apexDesktop?.readProject?.(project.path);
    } catch {
      console.error('Projet introuvable.');
      return;
    }
    if (bytes) await openProjectBytes(bytes, project.name, project.path);
  });

/** Boutons « Nouveau projet » / « Importer un projet » et miniatures des projets récents de l'Accueil. */
export const HomeProjects: React.FC<HomeProjectsProps> = ({ panelRef, panelClassName, shown }) => {
  const { projects, reload, remove } = useRecentProjects();
  const [menu, setMenu] = useState<{ project: RecentProject; x: number; y: number } | null>(null);
  const closeMenu = useCallback(() => setMenu(null), []);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  // Seuls les projets encore listés comptent (supprimés ou renommés : ils quittent la sélection).
  const selected = projects.filter((p) => checked.has(p.path));
  const toggle = (project: RecentProject) =>
    setChecked((all) => {
      const next = new Set(all);
      if (!next.delete(project.path)) next.add(project.path);
      return next;
    });

  return (
    <motion.div
      ref={panelRef}
      className={`${panelClassName} ${styles.panel}`}
      data-scroll-edge
      {...homePanelMotion(shown)}
      transition={{ duration: 0.45, delay: 0.03, ease: [0.16, 1, 0.3, 1] }}
    >
      <h3 className={styles.heading}>Projets récents</h3>
      {selected.length > 0 ? (
        <ProjectBulkActions
          selected={selected}
          onClear={() => setChecked(new Set())}
          onChanged={reload}
          onRemoved={(paths) => paths.forEach(remove)}
        />
      ) : (
        <div className={styles.actions}>
          <NewProjectButton className={styles.action} />
          <CustomTooltip
            inline
            content="Importer un projet"
            description="Charge un projet au format 3MF : ses modèles sont posés sur le plateau et son G-code est relu en Prévisualisation."
          >
            <button type="button" className={styles.action} onClick={pickAndOpenProject}>
              <FolderOpen size={16} /> Importer un projet
            </button>
          </CustomTooltip>
        </div>
      )}
      {projects.length === 0 ? (
        <p className={styles.empty}>Aucun projet récent.</p>
      ) : (
        <ExternalScrollArea className={styles.scrollArea} contentClassName={styles.grid}>
          {projects.map((p) => (
            <ProjectCard
              key={p.path}
              project={p}
              onOpen={openRecent}
              onMenu={(project, x, y) => setMenu({ project, x, y })}
              selected={checked.has(p.path)}
              onToggle={toggle}
            />
          ))}
        </ExternalScrollArea>
      )}
      {menu ? (
        <ProjectContextMenu
          {...menu}
          onClose={closeMenu}
          onRemoved={(project) => remove(project.path)}
          onOpen={(project) => {
            closeMenu();
            openRecent(project);
          }}
          onChanged={() => {
            closeMenu();
            reload();
          }}
        />
      ) : null}
    </motion.div>
  );
};
