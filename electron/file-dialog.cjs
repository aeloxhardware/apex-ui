// Boîte « Enregistrer sous » : native Windows avec options dans la boîte (native/src/filedialog.cpp,
// IFileDialogCustomize), ou dialog.showSaveDialog d'Electron quand l'addon n'est pas disponible (autre OS,
// addon non construit) : les cases gardent alors leur valeur par défaut, faute de pouvoir être affichées.
const { app, dialog } = require('electron');
const path = require('node:path');

let addon;
function loadAddon() {
  if (addon !== undefined) return addon;
  addon = null;
  if (process.platform !== 'win32') return addon;
  const file = app.isPackaged
    ? path.join(process.resourcesPath, 'native', 'apex_filedialog.node')
    : path.join(__dirname, '..', 'native', 'build', 'apex_filedialog.node');
  try {
    addon = require(file);
  } catch (error) {
    console.warn('[apex] boîte d’enregistrement native indisponible :', error.message);
  }
  return addon;
}

/** « *.gcode;*.gco » (syntaxe Windows) d'après les extensions d'un filtre Electron. */
const specOf = (extensions) => extensions.map((ext) => `*.${ext}`).join(';');

/**
 * Demande où enregistrer.
 * @param {Electron.BrowserWindow | null} win fenêtre propriétaire (boîte modale)
 * @param {{ title: string, defaultPath: string, filters: { name: string, extensions: string[] }[],
 *           checkboxes?: { id: string, label: string, checked: boolean }[] }} request
 * @returns {Promise<{ canceled: true } | { canceled: false, path: string, checks: Record<string, boolean> }>}
 */
async function askSavePath(win, request) {
  const { title, defaultPath, filters, checkboxes = [] } = request;
  const native = loadAddon();
  if (native && win) {
    try {
      return await native.saveFile(win.getNativeWindowHandle(), {
        title,
        defaultName: path.basename(defaultPath),
        defaultDir: path.dirname(defaultPath),
        defaultExt: filters[0]?.extensions[0] ?? '',
        filters: filters.map((f) => ({ name: f.name, spec: specOf(f.extensions) })),
        checkboxes,
      });
    } catch (error) {
      console.warn('[apex] boîte native en échec, repli sur celle d’Electron :', error.message);
    }
  }
  const { canceled, filePath } = await dialog.showSaveDialog(win ?? undefined, { title, defaultPath, filters });
  if (canceled || !filePath) return { canceled: true };
  return { canceled: false, path: filePath, checks: Object.fromEntries(checkboxes.map((c) => [c.id, c.checked])) };
}

/** Charge l'addon natif au démarrage (la première ouverture n'attend plus le chargement du module). */
function warmUpSaveDialog() {
  loadAddon();
}

module.exports = { askSavePath, warmUpSaveDialog };
