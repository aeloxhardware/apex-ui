import { shownTooltip, type Availability } from '@/utils/availability';
import raw from './catalogue.json';

/** P : agit. I : prévu ici. U : interface à créer. M : le moteur doit apprendre à le faire. S : sans objet pour la machine. */
type FnState = 'P' | 'I' | 'U' | 'M' | 'S';

/** Commande de l'interface. */
export interface Fn extends Availability {
  name: string;
  state: FnState;
  /** Place ou existence à confirmer par l'utilisateur. */
  question?: boolean;
  shortcut?: string;
  icon?: string;
  /** Zone ouverte en menu. */
  menu?: string;
  help: string;
}

/** Réglage de tranchage. `engine` : chemin du réglage du moteur ; sans lui, la ligne n'agit pas. */
export interface Setting extends Availability {
  name: string;
  state: FnState;
  level: Level;
  kind: 'check' | 'choice' | 'number' | 'text' | 'block';
  value: string;
  unit?: string;
  engine?: string;
  help: string;
}

export type Level = 'simple' | 'advanced' | 'expert';

export interface SettingsPage {
  title: string;
  groups: { title: string; settings: string[] }[];
}

type Raw<T> = Omit<T, keyof Availability>;

const DATA = raw as unknown as {
  functions: Record<string, Raw<Fn>>;
  zones: Record<string, string[]>;
  settings: Record<string, Raw<Setting>>;
  process: SettingsPage[];
};

export const SETTINGS_PAGES = DATA.process;
/** Multi-axes, dernière page : la seule qui porte le mode de tranchage et son propre niveau de détail. */
export const MULTI_AXIS_PAGE = SETTINGS_PAGES.length - 1;

const STATE_NOTES: Record<FnState, string> = {
  P: '',
  I: 'Arrive bientôt',
  U: 'Arrive bientôt : interface à créer',
  M: 'Arrive bientôt : moteur à compléter',
  S: 'Sans objet pour cette machine',
};

const noted = (...parts: string[]) => parts.filter(Boolean).join(' · ');

/** Donne à un élément du catalogue ses infobulles et sa disponibilité ; « sans objet » n'est pas « pas encore disponible ». */
function withAvailability<T extends { name: string; help: string; state: FnState }>(item: T): T & Availability {
  const { name: title, help, state } = item;
  const unavailable = state !== 'P' && state !== 'S';
  return {
    ...item,
    unavailable,
    finalTooltip: { title, desc: unavailable ? help : noted(help, STATE_NOTES[state]) },
    unavailableTooltip: { title, desc: noted(help, STATE_NOTES[state]) },
  };
}

const withAvailabilities = <T extends { name: string; help: string; state: FnState }>(items: Record<string, T>) =>
  Object.fromEntries(Object.entries(items).map(([id, item]) => [id, withAvailability(item)]));

export const FUNCTIONS: Record<string, Fn> = withAvailabilities(DATA.functions);
const SETTINGS: Record<string, Setting> = withAvailabilities(DATA.settings);

const UNKNOWN: Fn = withAvailability({ name: '', state: 'U', help: '' });
export const fnOf = (id: string): Fn => FUNCTIONS[id] ?? UNKNOWN;
/** Aide affichée ; `off` : pourquoi la commande est inactive en ce moment. */
export const helpOf = (item: Availability, off?: string | null) => off || shownTooltip(item).desc;
/** Commandes d'une zone, dans l'ordre ; « - » : séparateur. */
export const zoneOf = (id: string): string[] => DATA.zones[id] ?? [];
export const settingOf = (id: string): Setting | undefined => SETTINGS[id];

const LEVEL_RANK: Record<Level, number> = { simple: 0, advanced: 1, expert: 2 };

/** Page réduite aux réglages du niveau choisi ; un groupe vidé disparaît. */
export function pageAtLevel(page: SettingsPage, level: Level): SettingsPage {
  const shown = (id: string) => LEVEL_RANK[settingOf(id)?.level ?? 'simple'] <= LEVEL_RANK[level];
  const groups = page.groups.map((group) => ({ ...group, settings: group.settings.filter(shown) }));
  return { ...page, groups: groups.filter((group) => group.settings.length > 0) };
}

/** « 1 réglage sur 40 agit aujourd'hui. », tous niveaux confondus. */
export function activeCountText(page: SettingsPage): string {
  const ids = page.groups.flatMap((group) => group.settings);
  const count = ids.filter((id) => settingOf(id)?.state === 'P').length;
  const many = count > 1;
  return `${count} réglage${many ? 's' : ''} sur ${ids.length} agi${many ? 'ssent' : 't'} aujourd'hui.`;
}
