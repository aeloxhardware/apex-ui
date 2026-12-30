import raw from './catalogue.json';

/** P : agit. I : prévu ici. U : interface à créer. M : le moteur doit apprendre à le faire. S : sans objet pour la machine. */
type FnState = 'P' | 'I' | 'U' | 'M' | 'S';

/** Commande de l'interface. */
export interface Fn {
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
export interface Setting {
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

const DATA = raw as unknown as {
  functions: Record<string, Fn>;
  zones: Record<string, string[]>;
  settings: Record<string, Setting>;
  process: SettingsPage[];
};

export const SETTINGS_PAGES = DATA.process;
export const FUNCTIONS = DATA.functions;

const STATE_NOTES: Record<FnState, string> = {
  P: '',
  I: 'Arrive bientôt',
  U: 'Arrive bientôt : interface à créer',
  M: 'Arrive bientôt : moteur à compléter',
  S: 'Sans objet pour cette machine',
};

/** Pourquoi une commande ou un réglage n'agit pas ; chaîne vide : il agit. */
export const stateNote = (item: { state: FnState }) => STATE_NOTES[item.state];

const UNKNOWN: Fn = { name: '', state: 'U', help: '' };
export const fnOf = (id: string): Fn => DATA.functions[id] ?? UNKNOWN;
/** Pas encore disponible (hachuré) ; « sans objet » ne le sera jamais. */
export const isSoon = (item: { state: FnState }) => item.state !== 'P' && item.state !== 'S';
/** Commandes d'une zone, dans l'ordre ; « - » : séparateur. */
export const zoneOf = (id: string): string[] => DATA.zones[id] ?? [];
export const settingOf = (id: string): Setting | undefined => DATA.settings[id];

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
