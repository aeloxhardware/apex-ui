// Dossier d'installation : logique pure (testée par install-dir.test.ts).
//
// Apex se met à jour tout seul, lancé SANS droits administrateur : son dossier doit être inscriptible par l'utilisateur
// (ADR 0027 de l'interface). Le défaut est donc %LOCALAPPDATA%\Programs, et Program Files est refusé.
// L'installateur tourne élevé, parfois sous un AUTRE compte (mot de passe d'un administrateur) : le dossier par défaut est
// calculé avant l'élévation, par le process de l'utilisateur, et transmis en argument (base64url : Start-Process colle
// les arguments sans guillemets, un espace dans le nom du compte les couperait).
const os = require('node:os');
const { win32 } = require('node:path');

const DIR_FLAG = '--apex-default-dir=';

function defaultInstallDir(env = process.env) {
  const local = env.LOCALAPPDATA || win32.join(os.homedir(), 'AppData', 'Local');
  return win32.join(local, 'Programs', 'Apex Studio');
}

/** Les arguments à passer au process élevé, avec le dossier par défaut de l'utilisateur courant. */
function withDefaultDir(args, env = process.env) {
  const encoded = Buffer.from(defaultInstallDir(env), 'utf8').toString('base64url');
  return [...args.filter((a) => !a.startsWith(DIR_FLAG)), DIR_FLAG + encoded];
}

/** Le dossier transmis par le process non élevé ; à défaut (installateur lancé directement en administrateur), le calcul local. */
function readDefaultDir(args, env = process.env) {
  const arg = args.find((a) => a.startsWith(DIR_FLAG));
  return (arg && Buffer.from(arg.slice(DIR_FLAG.length), 'base64url').toString('utf8')) || defaultInstallDir(env);
}

/** Vrai pour un dossier où Apex, sans droits administrateur, ne pourrait pas remplacer ses propres fichiers. */
function isProtectedDir(dest, env = process.env) {
  const target = win32.resolve(dest).toLowerCase();
  return [env.ProgramFiles, env['ProgramFiles(x86)'], env.ProgramW6432, env.ProgramData]
    .filter(Boolean)
    .map((dir) => win32.resolve(dir).toLowerCase())
    .some((dir) => target === dir || target.startsWith(`${dir}\\`));
}

module.exports = { defaultInstallDir, withDefaultDir, readDefaultDir, isProtectedDir };
