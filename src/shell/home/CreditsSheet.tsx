import React, { useState } from 'react';
import clsx from 'clsx';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import { CREDITS, CREDITS_NOTE } from '@/utils/credits';
import { FoldButton } from '../fidele/band/FoldButton';
import styles from './CreditsSheet.module.scss';
import { flagInfo } from './flagInfo';
import { SoundLibrary } from './SoundLibrary';
import { TextLink } from './TextLink';

type Entry = (typeof CREDITS)[number]['entries'][number];

const FOLD_HELP = { fold: 'Laisse plus de place au projet choisi.', unfold: "Affiche les remerciements et les licences d'Apex." };

const Flag: React.FC<{ entry: Entry }> = ({ entry }) => {
  if (!entry.flag) return null;
  const { name, url } = flagInfo(entry.flag);
  return (
    <>
      <a
        className={styles.flag}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={name}
        {...bottomTip(name, 'Cliquez pour ouvrir ce pays dans Google Earth.')}
      >
        {entry.flag}
      </a>
      {entry.flagGuess && '(?) '}
    </>
  );
};

const Credit: React.FC<{ entry: Entry; touch: boolean; onLibrary: () => void }> = ({ entry, touch, onLibrary }) => (
  <div className={styles.entry}>
    <h5 className={styles.name}>{entry.name}</h5>
    <p className={styles.note}>
      <Flag entry={entry} />
      {entry.by} <span className={styles.license}>{entry.license}</span>
    </p>
    {entry.licenseNote && <p className={styles.note}>{entry.licenseNote}</p>}
    <p className={styles.note}>{entry.use}</p>
    {entry.citation && (
      <blockquote className={styles.note}>
        <em>{entry.citation}</em>
      </blockquote>
    )}
    {entry.obligation && <p className={styles.note}>{entry.obligation}</p>}
    {entry.url && (
      <div className={styles.link}>
        <TextLink touch={touch} href={entry.url} tip={[entry.name, 'Ouvre cette page dans le navigateur.']}>
          {entry.url.replace(/^https:\/\//, '')}
        </TextLink>
      </div>
    )}
    {entry.link?.opens === 'sound-library' && (
      <div className={styles.link}>
        <TextLink touch={touch} onClick={onLibrary} tip={['Bibliothèque de sons', "Liste les sons d'Apex, à écouter ou à télécharger."]}>
          {entry.link.label}
        </TextLink>
      </div>
    )}
  </div>
);

interface CreditsSheetProps {
  className?: string | undefined;
  open: boolean;
  onToggle: () => void;
  touch: boolean;
}

/** Feuille « Merci à eux », à droite ; repliée, il n'en reste que le titre et le bouton qui la rouvre. */
export const CreditsSheet: React.FC<CreditsSheetProps> = ({ className, open, onToggle, touch }) => {
  const [libraryOpen, setLibraryOpen] = useState(false);
  return (
    <aside className={clsx(styles.sheet, touch && styles.touch, className)} aria-label="Merci à eux" data-apex-chrome-panel>
      <header className={styles.head}>
        <h3 className={styles.title}>Merci à eux</h3>
        <FoldButton downward folded={!open} onToggle={onToggle} what="« Merci à eux »" help={FOLD_HELP} size={touch ? 'lg' : 'sm'} />
      </header>
      {open && (
        <>
          <p className={styles.note}>La réalisation d&apos;Apex aurait été vouée à l&apos;échec sans le merveilleux travail de :</p>
          {CREDITS.map((group) => (
            <section key={group.title}>
              <h4 className={styles.group}>{group.title}</h4>
              {group.subtitle && <p className={styles.note}>{group.subtitle}</p>}
              {group.entries.map((entry) => (
                <Credit key={entry.name} entry={entry} touch={touch} onLibrary={() => setLibraryOpen(true)} />
              ))}
            </section>
          ))}
          <p className={clsx(styles.note, styles.last)}>{CREDITS_NOTE}</p>
        </>
      )}
      <SoundLibrary open={libraryOpen} onClose={() => setLibraryOpen(false)} touch={touch} />
    </aside>
  );
};
