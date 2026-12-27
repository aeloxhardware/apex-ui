import React, { useEffect, useState } from 'react';
import { ApexButton } from '@/components/apex-ui';
import { emitApex, onApex } from '@/events/apexEvents';
import { LayoutGrid, SpaceModel } from '@/lib/icons';
import { FnButton } from './FnButton';
import { stateNote } from './catalogue';
import styles from './SettingsDock.module.scss';
import { usePlates } from '@/utils/plates';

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

/** Réglages « Par objet » : liste des objets du plateau ; leurs réglages propres attendent le moteur. */
export const ObjectList: React.FC<ReturnType<typeof usePlateObjects>> = ({ names, selected }) => {
  const plates = usePlates();
  return (
    <>
      <div className={styles.line}>
        <span className={styles.treeRoot}>
          <LayoutGrid size={16} aria-hidden /> Plaque {plates.slots.indexOf(plates.active) + 1}
        </span>
        <FnButton id="l.cherche" />
      </div>
      {names.map((name) => (
        <ApexButton
          key={name}
          className={styles.object}
          aria-pressed={selected.includes(name)}
          onClick={(e) => emitApex('apex-select-model', { name, additive: e.ctrlKey })}
        >
          <SpaceModel size={16} aria-hidden />
          <span>{name}</span>
        </ApexButton>
      ))}
      <p className={styles.note}>
        {names.length === 0 ? 'Aucun objet sur le plateau.' : `Les objets suivent les réglages globaux. ${stateNote({ state: 'I' })}.`}
      </p>
    </>
  );
};
