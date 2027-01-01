// Emplacement du dépôt du moteur en développement : une seule recherche, pour l'application et les scripts.
const path = require('node:path');
const fs = require('node:fs');

/** Noms du dossier : celui du dépôt GitHub (`apex-engine`), puis l'ancien nom local (`slicer_engine`). */
const NAMES = ['apex-engine', 'slicer_engine'];

/**
 * Dossier du moteur : APEX_ENGINE_DIR, sinon le dépôt voisin du projet, ou voisin de son dossier parent, selon
 * l'agencement du poste. Sans moteur trouvé, rend l'emplacement attendu (il sert au message d'erreur).
 */
function engineDir(projectRoot = path.join(__dirname, '..'), env = process.env) {
  if (env.APEX_ENGINE_DIR) return env.APEX_ENGINE_DIR;
  const parents = [path.join(projectRoot, '..'), path.join(projectRoot, '..', '..')];
  const candidates = parents.flatMap((parent) => NAMES.map((name) => path.join(parent, name)));
  return candidates.find((dir) => fs.existsSync(path.join(dir, 'main.py'))) ?? candidates[0];
}

module.exports = { engineDir };
