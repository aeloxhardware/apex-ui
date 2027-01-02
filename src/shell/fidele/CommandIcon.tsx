import React from 'react';
import { orcaIconSrc } from '@/lib/icons/orca/orcaIcons';
import { useCommands } from './actions';
import { FnIcon } from './FnIcon';
import { iconNameOf, PLACED_ICONS } from './iconNames';
import { iconStateOf } from './iconStates';

/** Icône d'une commande dans un menu. Les outils de la barre et les touches de la plaque ont la leur dans `orcaIcons.ts`. */
export const CommandIcon: React.FC<{ id: string; size?: number }> = ({ id, size = 16 }) => {
  const { actions } = useCommands();
  const tool = PLACED_ICONS.commands[id] ? null : orcaIconSrc(id, false);
  if (tool) return <img src={tool} alt="" width={size} height={size} draggable={false} data-apex-orca="" />;
  return <FnIcon name={iconNameOf(id)} size={size} state={iconStateOf(id, actions[id])} />;
};
