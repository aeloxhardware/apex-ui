import { createElement, useLayoutEffect, useMemo } from 'react';
import { Dot } from '@/lib/icons';
import { orcaIconSrc } from '@/lib/icons/orca/orcaIcons';
import { usePlates, type PlatesState } from '@/utils/plates';
import { setPlateLook, type FlatPlateLook, type PlateKey } from '@/utils/plateLook';
import type { WorkspaceTab } from '../shellTypes';
import type { Actions } from './actions';
import { fnOf, zoneOf } from './catalogue';
import { iconOf } from './FnIcon';
import { plateMargins } from './metrics';
import { OrcaKeyArt } from './OrcaKeyArt';

/** Noms courts des touches de l'avant, quand le plateau est petit à l'écran. */
const SHORT_NAMES: Record<string, string> = {
  'pa.importer': 'Importer',
  'pa.tout': 'Sélectionner',
  'pa.disposer': 'Disposer',
  'pa.suppr': 'Vider',
};

/** Nom plus court que celui de la commande, comme sur l'aperçu. */
const KEY_NAMES: Record<string, string> = { 'pa.disposer': 'Disposer' };

/** Étiquettes : numéro de la plaque active, et son rang parmi les plaques. */
function tagLabels({ slots, active }: PlatesState): Record<string, string> {
  const rank = slots.indexOf(active) + 1;
  return { 'pn.nom': `Plaque ${rank}`, 'pn.liste': `${rank} / ${slots.length}` };
}

/** Dessin d'Orca quand la commande en a un (les mêmes repères que la barre d'outils). */
export const withOrcaArt = (key: PlateKey, on = false): PlateKey =>
  orcaIconSrc(key.id, false) ? { ...key, art: createElement(OrcaKeyArt, { id: key.id, on }) } : key;

export function plateKey(id: string, actions: Actions): PlateKey {
  const fn = fnOf(id);
  const action = actions[id];
  return {
    id,
    label: KEY_NAMES[id] ?? action?.label ?? fn.name,
    short: SHORT_NAMES[id],
    help: action?.off || fn.help,
    icon: iconOf(fn.icon) ?? Dot,
    run: action?.off ? undefined : action?.run,
  };
}

/** Plateau du thème : sa place dans la vue et ses touches (ajouter, sélectionner, disposer, vider ; réglages de plaque). */
function flatPlateLook(tab: WorkspaceTab, actions: Actions, plates: PlatesState): FlatPlateLook {
  const labels = tagLabels(plates);
  return {
    kind: 'flat',
    margins: plateMargins(tab),
    front: zoneOf('p.arc').map((id) => withOrcaArt(plateKey(id, actions))),
    side: zoneOf('p.plaque').map((id) => withOrcaArt(plateKey(id, actions), actions[id]?.active)),
    tags: zoneOf('p.nom').map((id) => ({
      id,
      label: labels[id] ?? fnOf(id).name,
      help: fnOf(id).help,
      run: actions[id]?.off ? undefined : actions[id]?.run,
    })),
  };
}

/** Ce qu'un autre thème change au plateau : ses marges, ses rangs en plus. */
export type PlateExtras = (look: FlatPlateLook, tab: WorkspaceTab, actions: Actions) => FlatPlateLook;

/** Pose le plateau du thème dans la vue 3D, et le retire avec le thème. */
export function usePlateKeys(tab: WorkspaceTab, actions: Actions, extras?: PlateExtras) {
  const plates = usePlates();
  const active = Object.keys(actions)
    .filter((id) => actions[id]?.active)
    .join();
  // Les effets sont recréés à chaque rendu mais ne dépendent que de l'espace et de ce qui est allumé.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- actions : mêmes effets tant que l'espace ne change pas
  const look = useMemo(() => {
    const base = flatPlateLook(tab, actions, plates);
    return extras ? extras(base, tab, actions) : base;
  }, [tab, plates, active]);
  useLayoutEffect(() => setPlateLook(look), [look]);
  useLayoutEffect(() => () => setPlateLook(), []);
}
