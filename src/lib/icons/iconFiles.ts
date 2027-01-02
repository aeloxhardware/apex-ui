import { ACCENT_ZONES } from './accentZones';

/**
 * Tous les dessins d'icônes, en fichiers SVG : ceux d'Orca Slicer (`orca/`, AGPL-3.0, voir son NOTICE.md) par leur nom, ceux
 * d'Apex dans la même charte sous `apex/nom`, et ceux qui montrent un état sous `etats/nom`. Les uns comme les autres portent les couleurs d'Orca : gris du trait,
 * vert de l'accent ; chaque usage les remplace par les siennes.
 */
const ORCA = import.meta.glob<string>('./orca/*.svg', { query: '?raw', import: 'default', eager: true });
const APEX = import.meta.glob<string>(['./apex/*.svg', './etats/*.svg'], { query: '?raw', import: 'default', eager: true });

/** L'accent des fichiers (vert d'Orca). */
export const FILE_ACCENT = /#009688/gi;
const ANY_GREY =
  /#(?:b6b6b6|b3b3b3|c4c4c4|cecece|949494|6b6b6b|acacac|262e30|2b3436|ebebeb|fefefe|ffffff|fff)\b|\b(?:gray|black|white)\b/gi;

/** Traits et remplissages posés sur la balise `<svg>` elle-même. */
const inheritedOf = (root: string) => (root.match(/\b(?:fill|stroke[a-z-]*)="[^"]*"/g) ?? []).join(' ');

/** Une icône grise d'Orca reçoit son accent : même dessin, repeint dans la zone que donne `ACCENT_ZONES`. */
function accented(file: string, svg: string): string {
  const zone = ACCENT_ZONES[file];
  if (!zone) return svg;
  const start = svg.indexOf('>', svg.indexOf('<svg')) + 1;
  const body = svg.slice(start, svg.lastIndexOf('</svg>'));
  const paint = `<g ${inheritedOf(svg.slice(0, start))}>${body}</g>`.replace(ANY_GREY, '#009688');
  return `${svg.slice(0, start)}${body}<clipPath id="zone-${file}"><path d="${zone}"/></clipPath><g clip-path="url(#zone-${file})">${paint}</g></svg>`;
}

/** Dessin d'un fichier, aux couleurs d'Orca ; `undefined` s'il n'existe pas. */
export function iconSvg(file: string): string | undefined {
  const svg = file.includes('/') ? APEX[`./${file}.svg`] : ORCA[`./orca/${file}.svg`];
  return svg && accented(file, svg);
}

/** Dessin découpé pour être posé dans un `<svg>` de la page : le gris suit le texte, l'accent est l'orange d'Apex. */
export function inlineIcon(file: string): { viewBox: string; body: string } {
  const svg = iconSvg(file) ?? '<svg viewBox="0 0 24 24"></svg>';
  const start = svg.indexOf('>', svg.indexOf('<svg')) + 1;
  const attributes = svg.slice(svg.indexOf('<svg') + 4, start - 1);
  const body = `<g ${inheritedOf(attributes)}>${svg.slice(start, svg.lastIndexOf('</svg>'))}</g>`;
  return {
    viewBox: /viewBox="([^"]+)"/.exec(attributes)?.[1] ?? '0 0 24 24',
    // Les masques gardent leur noir et leur blanc.
    body: body
      .split(/(<mask.*?<\/mask>)/s)
      .map((part) => (part.startsWith('<mask') ? part : part.replace(ANY_GREY, 'currentColor')))
      .join('')
      .replace(FILE_ACCENT, 'var(--apex-highlight, #f59e0b)'),
  };
}
