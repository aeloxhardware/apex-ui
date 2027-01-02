/**
 * Disponibilité d'un élément de l'interface (ADR 0026). Chaque élément peut déclarer trois propriétés : `finalTooltip` (son
 * infobulle définitive), `unavailableTooltip` (celle qui annonce qu'il n'est pas encore disponible) et `unavailable`.
 *
 * `unavailable` ne se voit que dans les versions publiques (variable dev désactivée) : hachures et `unavailableTooltip`. En
 * développement, l'élément a son apparence et son infobulle définitives.
 */
import { DEV_MODE } from './devModePrefs';

export interface Tip {
  title: string;
  desc: string;
}

export interface Availability {
  finalTooltip: Tip;
  /** Absente : la définitive, suivie de « Arrive bientôt ». */
  unavailableTooltip?: Tip | undefined;
  unavailable?: boolean | undefined;
}

export const SOON = 'Arrive bientôt';

/** L'indisponibilité est-elle montrée ? Oui dans une version publique, non en développement. */
export const showsUnavailable = (unavailable: boolean | undefined, dev = DEV_MODE): boolean => Boolean(unavailable) && !dev;

/** Valeur de `data-apex-soon` (hachures, `globals.css`) ; « motion » : élément animé, dont l'opacité n'est pas imposée. */
export const unavailableMark = (unavailable: boolean | undefined, mark: true | 'motion' = true, dev = DEV_MODE) =>
  showsUnavailable(unavailable, dev) ? mark : undefined;

const withSoon = ({ title, desc }: Tip): Tip => ({ title, desc: [desc, SOON].filter(Boolean).join(' · ') });

/** Infobulle à afficher : définitive, ou d'indisponibilité dans une version publique. */
export function shownTooltip({ finalTooltip, unavailableTooltip, unavailable }: Availability, dev = DEV_MODE): Tip {
  return showsUnavailable(unavailable, dev) ? (unavailableTooltip ?? withSoon(finalTooltip)) : finalTooltip;
}
