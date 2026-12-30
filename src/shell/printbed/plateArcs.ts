import React from 'react';
import { RibbonIcon } from '@/lib/icons/ribbonIcons';
import { RIBBON_ART, type RibbonIconName } from '@/lib/icons/ribbonArt';
import { orcaIconSrc } from '@/lib/icons/orca/orcaIcons';
import { rimOf } from '@/components/viewport/plateGeometry';
import type { FlatPlateLook, PlateArc, PlateKey } from '@/utils/plateLook';
import type { Actions } from '../fidele/actions';
import { fnOf, zoneOf } from '../fidele/catalogue';
import { METRICS } from '../fidele/metrics';
import { plateKey } from '../fidele/plateKeys';
import { OrcaKeyArt } from './OrcaKeyArt';
import type { WorkspaceTab } from '../shellTypes';

/** Rangs de touches (mm) : larges, pour être touchées au doigt ; le second rang s'écarte du premier. */
const INNER = { offset: 0, depth: 26 };
const OUTER = { offset: 30, depth: 22 };

const isRibbon = (name: string): name is RibbonIconName => name in RIBBON_ART;

/** Dessin d'Orca quand la commande en a un (les mêmes repères que la barre d'outils). */
const withOrcaArt = (key: PlateKey): PlateKey =>
  orcaIconSrc(key.id, false) ? { ...key, art: React.createElement(OrcaKeyArt, { id: key.id }) } : key;

/** Touche d'un outil : son dessin (Orca, sinon Apex) et son état allumé. */
function toolKey(id: string, actions: Actions): PlateKey {
  const ribbon = fnOf(id).icon?.replace(/^r:/, '') ?? '';
  const art = fnOf(id).icon?.startsWith('r:') && isRibbon(ribbon) ? React.createElement(RibbonIcon, { name: ribbon, size: 24 }) : null;
  return withOrcaArt({ ...plateKey(id, actions), art, active: actions[id]?.active });
}

const arc = (side: PlateArc['side'], band: typeof INNER, zones: readonly string[], actions: Actions): PlateArc => ({
  side,
  ...band,
  keys: zones.flatMap(zoneOf).map((id) => toolKey(id, actions)),
});

/**
 * Plateau d'« Apex Printbed » : les outils sont posés autour de lui. À gauche, placement puis ajout et pièces ; à droite,
 * la plaque puis la peinture. En Prévisualisation, les outils de préparation s'effacent.
 */
export function printbedPlate(look: FlatPlateLook, tab: WorkspaceTab, actions: Actions): FlatPlateLook {
  const preview = tab === 'layers';
  const plate = arc('side', INNER, ['p.plaque'], actions);
  const tools = [
    arc('left', INNER, ['t.transfo', 't.place'], actions),
    arc('left', OUTER, ['t.ajout', 't.pieces'], actions),
    arc('side', OUTER, ['t.peindre'], actions),
  ];
  const rim = rimOf(OUTER.offset + OUTER.depth);
  return {
    ...look,
    front: look.front.map(withOrcaArt),
    side: [],
    arcs: preview ? [plate] : [plate, ...tools],
    margins: {
      left: 8,
      top: 8,
      right: preview ? METRICS.sheetWidth + METRICS.sheetGap + 14 : 8,
      bottom: 6,
      rim: preview ? { left: rimOf(0), right: rimOf(INNER.depth) } : { left: rim, right: rim },
    },
  };
}
