// Journal des tranchages en échec : le moteur écrit sa trace complète (fichier et ligne) sur sa sortie d'erreur, et le
// dossier de travail est effacé en fin de tranchage. Sans cette copie, seul le message final survivait à l'écran.
// Un dossier par échec : `journal.log` (trace et journal du moteur), `requete.json` (rejouable telle quelle par
// `main.py slice --request`) et `plateau.stl`. Tout reste sur l'ordinateur ; seuls les derniers échecs sont gardés.
const fs = require('node:fs');
const path = require('node:path');

const KEPT = 5;
const PREFIX = 'echec-';
/** Lignes de progression : des milliers par tranchage, sans intérêt après coup. */
const PROGRESS = /^\{"type": ?"(substep|tet_mesh|field)"/;

const journalText = (stderr) =>
  stderr
    .split(/\r?\n/)
    .filter((line) => line && !PROGRESS.test(line))
    .join('\n');

/** Ne garde que les `KEPT` derniers échecs (le nom des dossiers suit l'ordre chronologique). */
function prune(root) {
  const old = fs
    .readdirSync(root)
    .filter((name) => name.startsWith(PREFIX))
    .sort()
    .slice(0, -KEPT);
  for (const name of old) fs.rmSync(path.join(root, name), { recursive: true, force: true });
}

/** Requête du moteur, avec ses chemins ramenés sur la copie du maillage. */
function copyRequest(workDir, target) {
  const request = JSON.parse(fs.readFileSync(path.join(workDir, 'requete.json'), 'utf8'));
  const mesh = path.join(target, 'plateau.stl');
  fs.copyFileSync(request.mesh, mesh);
  fs.writeFileSync(path.join(target, 'requete.json'), JSON.stringify({ ...request, mesh, output_dir: target }, null, 2), 'utf8');
}

/**
 * Garde la trace d'un tranchage en échec. Retourne le chemin du journal, ou null : un journal qui ne s'écrit pas
 * (disque plein…) ne doit jamais remplacer l'erreur du moteur.
 * @param options { root, workDir, stderr, result, now? }
 */
function saveSliceFailure({ root, workDir, stderr, result, now = new Date() }) {
  try {
    const target = path.join(root, PREFIX + now.toISOString().replace(/[:.]/g, '-'));
    fs.mkdirSync(target, { recursive: true });
    const journal = path.join(target, 'journal.log');
    const head = `${now.toISOString()}  statut ${result.status}, code ${result.exit_code}\n${result.message ?? ''}\n\n`;
    fs.writeFileSync(journal, `${head}${journalText(stderr)}\n`, 'utf8');
    copyRequest(workDir, target);
    prune(root);
    console.error(`[tranchage] échec, journal : ${journal}`);
    return journal;
  } catch (error) {
    console.error('[tranchage] journal non enregistré :', error);
    return null;
  }
}

module.exports = { saveSliceFailure };
