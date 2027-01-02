import clsx from 'clsx';
import React from 'react';
import { PracticalModelsGrid } from '@/components/PracticalModelsGrid';
import { addPracticalModel } from '@/utils/practicalModels';
import { useCommands } from '../fidele/actions';
import { MenuItem } from '../fidele/MenuItem';
import { MODELS_ITEM, type MenuGroup } from './dictionary';
import { modelFinder } from './layouts';
import styles from './ContextMenu.module.scss';

interface MenuGroupsProps {
  groups: readonly MenuGroup[];
  /** Recherche en cours : elle filtre aussi les images des modèles pratiques. */
  query?: string;
}

const Models: React.FC<{ query: string }> = ({ query }) => {
  const { closeMenu } = useCommands();
  const found = modelFinder(query);
  return (
    <PracticalModelsGrid
      shows={(model) => found(model.title)}
      onPick={(model) => {
        closeMenu();
        void addPracticalModel(model);
      }}
    />
  );
};

const Group: React.FC<{ group: MenuGroup; query: string }> = ({ group, query }) => (
  <div className={styles.group} role="group" aria-label={group.title}>
    {group.title && <div className={styles.groupTitle}>{group.title}</div>}
    <div className={clsx(group.tiles && styles.tiles)}>
      {group.items.map((id) => (id === MODELS_ITEM ? <Models key={id} query={query} /> : <MenuItem key={id} id={id} tile={group.tiles} />))}
    </div>
  </div>
);

/** Commandes d'une famille ou d'un sous-menu, groupe par groupe : le même rendu dans les quatre menus. */
export const MenuGroups: React.FC<MenuGroupsProps> = ({ groups, query = '' }) =>
  groups.map((group, index) => <Group key={`${group.title ?? ''}-${index}`} group={group} query={query} />);
