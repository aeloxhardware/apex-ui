import React, { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { FolderOpen, Plus } from '@/lib/icons';
import { emitApex } from '@/events/apexEvents';
import { openProjectOnPlate, PROJECT_FILE_EXT } from '@/utils/projectOpen';
import { setCurrentProjectPath } from '@/utils/projectSave';
import { singleFlight } from '@/utils/singleFlight';
import { CustomTooltip } from './CustomTooltip';
import { ExternalScrollArea } from './ExternalScrollArea';
import { ProjectCard } from './ProjectCard';
import { ProjectBulkActions } from './ProjectBulkActions';
import { ProjectContextMenu } from './ProjectContextMenu';
import { useRecentProjects, type RecentProject } from './useRecentProjects';
import styles from './HomeProjects.module.scss';

interface HomeProjectsProps {
  /** Le panneau (verre dessiné dessous par GlassPanelBackdrop) et sa classe, communs aux panneaux de l'Accueil. */
  panelRef: React.RefObject<HTMLDivElement | null>;
  panelClassName: string;
}

async function open(bytes: Uint8Array, fileName: string, filePath: string | null) {
  try {
    const count = await openProjectOnPlate(bytes, fileName, filePath);
    if (count === 0) console.warn(`Aucun modèle dans « ${fileName} ».`);
  } catch (error) {
    console.error('Ouverture du projet impossible :', error);
    console.error(`Le projet « ${fileName} » n'a pas pu être ouvert.`);
  }
}

/** Verrou unique : dès qu'un projet est en cours d'ouverture, tous les autres clics (carte, menu, import) sont ignorés. */
const guard = singleFlight((job: () => Promise<void>) => job());

const openRecent = (project: RecentProject) =>
  void guard(async () => {
    let bytes: Uint8Array | undefined;
    try {
      bytes = await window.apexDesktop?.readProject?.(project.path);
    } catch {
      console.error('Projet introuvable.');
      return;
    }
    if (bytes) await open(bytes, project.name, project.path);
  });

/** Boutons « Nouveau projet » / « Importer un projet » et miniatures des projets récents de l'Accueil. */
export const HomeProjects: React.FC<HomeProjectsProps> = ({ panelRef, panelClassName }) => {
  const input = useRef<HTMLInputElement>(null);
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

  const onPicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!PROJECT_FILE_EXT.test(file.name)) return console.warn('Choisissez un fichier .3mf.');
    await guard(async () =>
      open(new Uint8Array(await file.arrayBuffer()), file.name, window.apexDesktop?.pathForFile?.(file) ?? null),
    );
  };

  return (
    <motion.div
      ref={panelRef}
      className={`${panelClassName} ${styles.panel}`}
      data-scroll-edge
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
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
        <CustomTooltip
          inline
          content="Nouveau projet"
          description="Ouvre l'espace Préparation sur un plateau vide, prêt à recevoir un modèle."
        >
          <button type="button" className={styles.action} onClick={() => {
              setCurrentProjectPath(null);
              emitApex('apex-go-prepare');
            }}>
            <Plus size={16} /> Nouveau projet
          </button>
        </CustomTooltip>
        <CustomTooltip
          inline
          content="Importer un projet"
          description="Charge un projet au format 3MF : ses modèles sont posés sur le plateau."
        >
          <button type="button" className={styles.action} onClick={() => input.current?.click()}>
            <FolderOpen size={16} /> Importer un projet
          </button>
        </CustomTooltip>
        <input ref={input} type="file" accept=".3mf" hidden onChange={(e) => void onPicked(e)} />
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
