import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import { ApexButton, ApexSelect, ApexTextField } from './apex-ui';
import { Plus, Trash2 } from '@/lib/icons';
import { emitApex } from '@/events/apexEvents';
import {
  PROJECT_LICENSES,
  addProjectFiles,
  formatFileSize,
  getProjectInfo,
  removeProjectFile,
  setProjectLicense,
  setProjectText,
  subscribeProjectInfo,
  type ProjectFile,
  type ProjectFileKind,
} from '@/utils/projectInfo';
import styles from './ProjectSettingsPanel.module.scss';

type TabId = 'basic' | ProjectFileKind;

interface TabDef {
  id: TabId;
  label: string;
  desc: string;
  /** Types acceptés par le sélecteur de fichiers (rubriques de fichiers seulement). */
  accept?: string;
}

const TABS: readonly TabDef[] = [
  { id: 'basic', label: 'Informations de base', desc: 'Auteur, nom du modèle, licence et description du projet.' },
  { id: 'photos', label: 'Photos', desc: 'Images du projet, par exemple le modèle imprimé.', accept: 'image/*' },
  {
    id: 'bom',
    label: 'Nomenclature',
    desc: "Liste des pièces et du matériel nécessaires à l'assemblage.",
    accept: '.csv,.xls,.xlsx,.txt,.pdf,.md',
  },
  {
    id: 'assembly',
    label: "Guide d'assemblage",
    desc: 'Instructions pour assembler les pièces imprimées.',
    accept: '.pdf,.txt,.md,image/*',
  },
  { id: 'other', label: 'Autres fichiers', desc: 'Tout autre fichier à joindre au projet.' },
];

const FILE_KINDS: readonly ProjectFileKind[] = ['photos', 'bom', 'assembly', 'other'];
const isFileKind = (id: TabId): id is ProjectFileKind => (FILE_KINDS as readonly string[]).includes(id);

const hoverTip = (title: string, desc: string) => ({
  onMouseEnter: () => emitApex('apex-set-tooltip', { title, desc }),
  onMouseLeave: () => emitApex('apex-reset-tooltip'),
});

const useProjectInfo = () => useSyncExternalStore(subscribeProjectInfo, getProjectInfo);

const Field: React.FC<{ label: string; tip: string; children: React.ReactNode }> = ({ label, tip, children }) => (
  <div className={styles.field} {...hoverTip(label, tip)}>
    <span className={styles.fieldLabel}>{label}</span>
    {children}
  </div>
);

const BasicInfoTab: React.FC = () => {
  const info = useProjectInfo();
  return (
    <div className={styles.form}>
      <Field label="Auteur" tip="Nom de la personne qui a conçu le modèle.">
        <ApexTextField value={info.author} onChange={(e) => setProjectText('author', e.target.value)} />
      </Field>
      <Field label="Nom du modèle" tip="Nom sous lequel le modèle est présenté.">
        <ApexTextField value={info.modelName} onChange={(e) => setProjectText('modelName', e.target.value)} />
      </Field>
      <Field label="Licence" tip="Conditions dans lesquelles le modèle peut être utilisé, modifié et partagé.">
        <ApexSelect block value={info.license} options={PROJECT_LICENSES} onChange={setProjectLicense} ariaLabel="Licence" />
      </Field>
      <Field label="Description" tip="Texte libre : à quoi sert le modèle, conseils d'impression.">
        <ApexTextField multiline rows={10} value={info.description} onChange={(e) => setProjectText('description', e.target.value)} />
      </Field>
    </div>
  );
};

/** Vignette d'une photo : l'URL est créée à l'affichage et libérée au démontage. */
function useObjectUrl(file: File | null): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!file) return undefined;
    const created = URL.createObjectURL(file);
    setUrl(created);
    return () => URL.revokeObjectURL(created);
  }, [file]);
  return url;
}

const FileRow: React.FC<{ kind: ProjectFileKind; item: ProjectFile }> = ({ kind, item }) => {
  const url = useObjectUrl(kind === 'photos' ? item.file : null);
  return (
    <li className={styles.fileRow} {...hoverTip(item.name, `${formatFileSize(item.size)} — joint au projet.`)}>
      {url && <img className={styles.thumb} src={url} alt="" />}
      <span className={styles.fileName}>{item.name}</span>
      <span className={styles.fileSize}>{formatFileSize(item.size)}</span>
      <ApexButton icon size="sm" aria-label={`Retirer ${item.name}`} onClick={() => removeProjectFile(kind, item.id)}>
        <Trash2 width={14} height={14} />
      </ApexButton>
    </li>
  );
};

const FilesTab: React.FC<{ kind: ProjectFileKind; tab: TabDef }> = ({ kind, tab }) => {
  const items = useProjectInfo().files[kind];
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className={styles.files}>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        {...(tab.accept ? { accept: tab.accept } : {})}
        onChange={(e) => {
          addProjectFiles(kind, Array.from(e.target.files ?? []));
          e.target.value = '';
        }}
      />
      <button type="button" className={styles.addTile} onClick={() => input.current?.click()} {...hoverTip('Ajouter un fichier', tab.desc)}>
        <Plus width={36} height={36} />
        <span>Ajouter un fichier</span>
      </button>
      {items.length > 0 && (
        <ul className={styles.fileList}>
          {items.map((item) => (
            <FileRow key={item.id} kind={kind} item={item} />
          ))}
        </ul>
      )}
    </div>
  );
};

/** Panneau « Paramètres du projet » : à côté de « Paramètres » dans l'espace du même nom, une rubrique par onglet. */
export const ProjectSettingsPanel: React.FC = () => {
  const [tabId, setTabId] = useState<TabId>('basic');
  const tab = TABS.find((t) => t.id === tabId) ?? TABS[0];
  return (
    <motion.div
      className={styles.panel}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      data-apex-tooltip="Paramètres du projet : informations, photos et fichiers joints."
    >
      <h2 className={styles.title}>Paramètres du projet</h2>
      <p className={styles.subtitle}>Informations et fichiers joints du projet en cours.</p>
      <div className={styles.body}>
        <nav className={styles.tabs} aria-label="Rubriques du projet">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={clsx(styles.tab, { [styles.active]: t.id === tabId })}
              aria-current={t.id === tabId}
              onClick={() => setTabId(t.id)}
              {...hoverTip(t.label, t.desc)}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <div className={styles.content}>
          {tab && isFileKind(tab.id) ? <FilesTab key={tab.id} kind={tab.id} tab={tab} /> : <BasicInfoTab />}
        </div>
      </div>
    </motion.div>
  );
};
