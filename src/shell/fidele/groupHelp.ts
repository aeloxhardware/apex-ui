import { groupKey } from './foldedGroups';
import raw from './groupHelp.json';

const HELP: Record<string, string> = raw;

/** À quoi sert une catégorie de réglages : texte du bas de l'écran. */
export const groupHelpOf = (page: string, group: string) => HELP[groupKey(page, group)] ?? '';
