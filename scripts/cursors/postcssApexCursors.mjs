// Applique le jeu de curseurs d'Apex à toute l'interface, à la construction : le code continue d'écrire `cursor: pointer`,
// et chaque `cursor: <mot-clé>` d'une feuille de style devient `cursor: var(--apex-cursor-<mot-clé>)`.
// `@apex-cursors;` (globals.css) est remplacé par les dessins et par les règles des styles en ligne et des éléments natifs.
import { APEX_CURSORS, cursorName, cursorValue } from './apexCursors.mjs';

const KEYWORDS = [...Object.keys(APEX_CURSORS), 'e-resize', 'w-resize', 'n-resize', 's-resize'];

/** Curseurs que le navigateur pose lui-même ; `:where` : n'importe quelle règle de l'interface l'emporte. */
const NATIVE = `
:where(html, button, select, label, input) { cursor: default; }
:where(a[href], summary) { cursor: pointer; }
:where(textarea, [contenteditable='true'], input:is(:not([type]), [type='text'], [type='number'], [type='search'], [type='password'], [type='email'], [type='url'])) { cursor: text; }
`;

const definitions = () => {
  const values = Object.keys(APEX_CURSORS).map((name) => `--apex-cursor-${name}: ${cursorValue(name)};`);
  // Styles en ligne (`canvas.style.cursor = 'grab'`) : hors de portée de la réécriture, d'où ces sélecteurs.
  const inline = KEYWORDS.map((key) => `[style*='cursor: ${key};'] { cursor: ${key} !important; }`);
  return `:root { ${values.join(' ')} }\n${NATIVE}\n${inline.join('\n')}`;
};

export default function postcssApexCursors() {
  return {
    postcssPlugin: 'apex-cursors',
    AtRule: {
      'apex-cursors': (rule, { parse }) => {
        rule.replaceWith(parse(definitions()).nodes);
      },
    },
    Declaration: {
      cursor: (declaration) => {
        const name = cursorName(declaration.value);
        if (name) declaration.value = `var(--apex-cursor-${name}, ${name})`;
      },
    },
  };
}
postcssApexCursors.postcss = true;
