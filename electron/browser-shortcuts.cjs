// Raccourcis du navigateur neutralisés dans l'application livrée. Un raccourci bloqué ici n'arrive JAMAIS à
// l'interface (`before-input-event`) : Ctrl+S, qui enregistre le projet (src/hooks/use-save-shortcut.ts), n'y
// figure donc pas ; la page neutralise elle-même « enregistrer la page ».
const BROWSER_KEYS_CTRL = new Set(['r', 'u', 'p', 'f', 'g', 'o', 'w', 'n', 't', 'h', 'j', '+', '-', '=', '0']);
const BROWSER_FUNCTION_KEYS = new Set(['f3', 'f5', 'f7', 'f11', 'f12']);

function isBrowserShortcut(input) {
  const key = String(input.key || '').toLowerCase();
  if (BROWSER_FUNCTION_KEYS.has(key)) return true;
  const ctrl = input.control || input.meta;
  if (ctrl && BROWSER_KEYS_CTRL.has(key)) return true;
  // Ctrl+Maj+I / J / C / R (outils de développement, rechargement forcé).
  if (ctrl && input.shift && ['i', 'j', 'c', 'r'].includes(key)) return true;
  return Boolean(input.alt) && (key === 'arrowleft' || key === 'arrowright'); // précédent / suivant
}

module.exports = { isBrowserShortcut };
