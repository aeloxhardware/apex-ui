import React, { useEffect, useState } from 'react';
import clsx from 'clsx';
import { ApexButton, ApexCheckbox, ApexTextField } from '@/components/apex-ui';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import { emitApex, onApex } from '@/events/apexEvents';
import { Box, LayoutGrid } from '@/lib/icons';
import { shownTooltip, SOON } from '@/utils/availability';
import { fnOf } from './catalogue';
import styles from './SettingsDock.module.scss';
import { usePlates } from '@/utils/plates';
import { useUnprintable } from './useModelState';

/** Modèles du plateau et sélection, tenus à jour par la vue 3D. */
export function usePlateObjects() {
  const [names, setNames] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  useEffect(() => {
    const offSelected = onApex('apex-mesh-selected', ({ name, names: all }) => {
      setSelected(all ?? (name ? [name] : []));
      if (name) setNames((list) => (list.includes(name) ? list : [...list, name]));
    });
    const offDeleted = onApex('apex-mesh-deleted', ({ name }) => setNames((list) => (name ? list.filter((n) => n !== name) : [])));
    const offAll = onApex('apex-delete-all-models', () => setNames([]));
    emitApex('apex-request-mesh-list');
    return () => {
      offSelected();
      offDeleted();
      offAll();
    };
  }, []);
  return { names, selected };
}

const search = fnOf('l.cherche');
const printableFn = fnOf('l.imprimable');

const ObjectRow: React.FC<{ name: string; selected: boolean; printable: boolean }> = ({ name, selected, printable }) => (
  <div className={styles.line}>
    <ApexButton
      className={clsx(styles.object, !printable && styles.excluded)}
      aria-pressed={selected}
      onClick={(e) => emitApex('apex-select-model', { name, additive: e.ctrlKey })}
      {...bottomTip(name, 'Sélectionne l’objet ; avec Ctrl, l’ajoute à la sélection ou l’en retire.')}
    >
      <Box size={16} aria-hidden />
      <span>{name}</span>
    </ApexButton>
    <span className={styles.printable} {...bottomTip(printableFn.name, printableFn.help)}>
      <ApexCheckbox
        checked={printable}
        aria-label={`${printableFn.name} : ${name}`}
        onChange={(e) => emitApex('apex-set-printable', { name, printable: e.target.checked })}
      />
    </span>
  </div>
);

const FOLLOW = 'Les objets suivent les réglages globaux.';
/** Réglages propres à un objet : le moteur ne les prend pas encore. */
const OWN_SETTINGS = {
  unavailable: true,
  finalTooltip: { title: 'Par objet', desc: FOLLOW },
  unavailableTooltip: { title: 'Par objet', desc: `${FOLLOW} ${SOON}.` },
};

/** Réglages « Par objet » : liste des objets du plateau ; leurs réglages propres attendent le moteur. */
export const ObjectList: React.FC<ReturnType<typeof usePlateObjects>> = ({ names, selected }) => {
  const plates = usePlates();
  const unprintable = useUnprintable();
  const [query, setQuery] = useState('');
  const wanted = query.trim().toLocaleLowerCase('fr');
  const shown = names.filter((name) => name.toLocaleLowerCase('fr').includes(wanted));
  const note = names.length === 0 ? 'Aucun objet sur le plateau.' : shownTooltip(OWN_SETTINGS).desc;
  return (
    <>
      <div className={styles.line}>
        <span className={styles.treeRoot}>
          <LayoutGrid size={16} aria-hidden /> Plaque {plates.slots.indexOf(plates.active) + 1}
        </span>
      </div>
      <ApexTextField
        className={styles.search}
        value={query}
        placeholder={search.name}
        aria-label={search.name}
        onChange={(e) => setQuery(e.target.value)}
        {...bottomTip(search.name, search.help)}
      />
      {shown.map((name) => (
        <ObjectRow key={name} name={name} selected={selected.includes(name)} printable={!unprintable.includes(name)} />
      ))}
      <p className={styles.note}>{names.length > 0 && shown.length === 0 ? 'Aucun objet de ce nom.' : note}</p>
    </>
  );
};
