// Relais de mise à jour : pose les fichiers déjà téléchargés et vérifiés PENDANT QU'APEX EST FERMÉ, puis le relance.
//
// Electron garde app.asar ouvert sans partage : Windows refuse de le renommer tant qu'Apex tourne (EBUSY). Apex copie donc
// ce script et updater.cjs hors de l'asar (.apex-update/apply/), le lance avec son propre exe en mode Node
// (ELECTRON_RUN_AS_NODE) et se ferme. L'exe du relais, lui, se renomme même en cours d'exécution.
//   argv[2] : fichier JSON { root, staged, removed, manifest, exe, args }
// Échec (fichier encore verrouillé, droits…) : tout est remis en place et Apex redémarre avec --update-failed, qui saute la
// vérification pour cette fois ; sans cela il recommencerait en boucle.
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const updater = require('./updater.cjs');

const FAILED_FLAG = '--update-failed';
const LOCKED = new Set(['EBUSY', 'EPERM', 'EACCES']);
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Applique, en réessayant tant qu'un fichier est verrouillé (les process d'Apex mettent un instant à se fermer). */
async function applyWhenFree(plan, { waitMs = 20000, stepMs = 250 } = {}) {
  const limit = Date.now() + waitMs;
  for (;;) {
    try {
      updater.applyUpdate(plan.root, plan.staged, plan.removed, plan.manifest);
      return;
    } catch (err) {
      if (!LOCKED.has(err.code) || Date.now() > limit) throw err;
      await pause(stepMs);
    }
  }
}

function relaunch({ exe, args }, failed) {
  const env = { ...process.env };
  delete env.ELECTRON_RUN_AS_NODE;
  const rest = args.filter((a) => a !== FAILED_FLAG);
  spawn(exe, failed ? [...rest, FAILED_FLAG] : rest, { detached: true, stdio: 'ignore', env }).unref();
}

async function main(planFile) {
  const plan = JSON.parse(fs.readFileSync(planFile, 'utf8'));
  let outcome = `installée : ${plan.manifest.version}`;
  let failed = false;
  try {
    await applyWhenFree(plan);
  } catch (err) {
    failed = true;
    outcome = `échec, version précédente remise en place : ${err.message}`;
  }
  try {
    fs.writeFileSync(path.join(plan.root, updater.STATE_DIR, 'last-update.log'), `${new Date().toISOString()} ${outcome}\n`);
  } catch {
    /* le journal ne doit jamais empêcher Apex de redémarrer */
  }
  relaunch(plan, failed);
}

if (require.main === module) void main(process.argv[2]);

module.exports = { applyWhenFree, FAILED_FLAG };
