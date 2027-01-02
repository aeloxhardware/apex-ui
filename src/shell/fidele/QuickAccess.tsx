import React, { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { ApexButton, ApexDialogBackdrop, ApexTextField } from '@/components/apex-ui';
import { bottomTip, hideBottomTip } from '@/components/edit-node/bottomTooltip';
import type { Actions } from './actions';
import { fnOf, SETTINGS_PAGES } from './catalogue';
import { FnIcon } from './FnIcon';
import { iconNameOf, settingsIconOf } from './iconNames';
import { quickSearch, type QuickEntry, type QuickScope } from './quickSearch';
import styles from './QuickAccess.module.scss';

/** Icône d'une réponse : celle de la commande, ou du groupe qui porte le réglage. */
function entryIcon(entry: QuickEntry): string | undefined {
  if (entry.kind === 'command') return iconNameOf(entry.id);
  const group = SETTINGS_PAGES[entry.page]?.groups.find((g) => g.settings.includes(entry.id));
  return group && settingsIconOf(group.title);
}

interface QuickAccessProps {
  scope: QuickScope;
  actions: Actions;
  onSetting: (entry: Extract<QuickEntry, { kind: 'setting' }>) => void;
  onClose: () => void;
}

/** Accès rapide : un champ, la liste de ce qui répond ; flèches, Entrée, Échap. */
export const QuickAccess: React.FC<QuickAccessProps> = ({ scope, actions, onSetting, onClose }) => {
  const [text, setText] = useState('');
  const [current, setCurrent] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const results = quickSearch(text, actions, scope);
  const title = fnOf(scope === 'settings' ? 's.cherche' : 'g.acces');

  useEffect(() => {
    listRef.current?.children[current]?.scrollIntoView({ block: 'nearest' });
  }, [current]);

  // Une entrée survolée disparaît avec la boîte sans que le pointeur la quitte : son texte resterait en bas de l'écran.
  useEffect(() => hideBottomTip, []);

  const choose = (entry: QuickEntry | undefined) => {
    if (!entry) return;
    onClose();
    if (entry.kind === 'setting') onSetting(entry);
    else actions[entry.id]?.run?.();
  };
  const keys: Record<string, () => void> = {
    Escape: onClose,
    Enter: () => choose(results[current]),
    ArrowDown: () => setCurrent((i) => Math.min(i + 1, results.length - 1)),
    ArrowUp: () => setCurrent((i) => Math.max(i - 1, 0)),
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation();
    const act = keys[e.key];
    if (!act) return;
    e.preventDefault();
    act();
  };

  return (
    <ApexDialogBackdrop open aria-labelledby="apex-quick-title">
      <div className={styles.away} onClick={onClose} aria-hidden />
      <div className={styles.card} onKeyDown={onKeyDown} data-apex-tooltip={title.help}>
        <h2 id="apex-quick-title" className={styles.title}>
          {title.name}
        </h2>
        <ApexTextField
          autoFocus
          value={text}
          placeholder={title.name}
          aria-label={title.name}
          onChange={(e) => {
            setText(e.target.value);
            setCurrent(0);
          }}
        />
        <div ref={listRef} className={styles.list} role="listbox" aria-label={title.name}>
          {results.map((entry, index) => (
            <ApexButton
              key={entry.id}
              role="option"
              aria-selected={index === current}
              className={clsx(styles.entry, index === current && styles.current)}
              onClick={() => choose(entry)}
              {...bottomTip(entry.name, entry.detail)}
            >
              <span className={styles.icon}>
                <FnIcon name={entryIcon(entry)} size={18} />
              </span>
              <span>{entry.name}</span>
              <small>{entry.detail}</small>
            </ApexButton>
          ))}
          {results.length === 0 && <p className={styles.empty}>Aucun résultat.</p>}
        </div>
      </div>
    </ApexDialogBackdrop>
  );
};
