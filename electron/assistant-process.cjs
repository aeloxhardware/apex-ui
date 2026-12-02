'use strict';
/**
 * Lancement et arrêt du service de l'Assistant (research/assistant/assistant_service.py, protocole de
 * research/assistant/COM.md) : un processus Python sans fenêtre, lancé au premier clic sur l'Assistant
 * et arrêté à sa fermeture (si le déchargement est activé) ou à la fermeture d'Apex.
 *
 * Le service ouvre son socket local AVANT de charger les modèles et l'annonce sur sa sortie standard
 * (`LISTENING ws://127.0.0.1:<port>`) : la page se connecte tout de suite et suit les étapes de chargement.
 * L'arrêt est demandé en fermant l'entrée standard (`--watch-stdin`) ; sans réponse, on tue l'arbre de processus.
 */
const { spawn, execFile } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const LISTEN_TIMEOUT_MS = 20000;
const STOP_GRACE_MS = 5000;

/** Port annoncé par le service sur une ligne de sortie, ou null. */
function parseListening(line) {
  const match = /^LISTENING ws:\/\/127\.0\.0\.1:(\d+)\s*$/.exec(String(line).trim());
  return match ? Number(match[1]) : null;
}

/**
 * Dossier du service : APEX_ASSISTANT_DIR (réglage explicite), sinon `resources/assistant` (application installée),
 * sinon `research/assistant` à côté du dépôt (développement). Null si aucun n'existe.
 */
function resolveAssistantDir({ env, resourcesPath, appRoot, exists }) {
  const candidates = [
    env.APEX_ASSISTANT_DIR,
    resourcesPath && path.join(resourcesPath, 'assistant'),
    path.join(appRoot, '..', 'research', 'assistant'),
  ].filter(Boolean);
  return candidates.find((dir) => exists(path.join(dir, 'assistant_service.py'))) || null;
}

/** Python du service : celui de son environnement virtuel (APEX_ASSISTANT_PYTHON pour le remplacer). */
function resolvePython(dir, env, platform, exists) {
  if (env.APEX_ASSISTANT_PYTHON) return env.APEX_ASSISTANT_PYTHON;
  const venv = platform === 'win32' ? path.join(dir, '.venv', 'Scripts', 'python.exe') : path.join(dir, '.venv', 'bin', 'python');
  return exists(venv) ? venv : null;
}

function killTree(pid) {
  if (process.platform === 'win32') {
    execFile('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true }, () => {});
  } else {
    try { process.kill(pid, 'SIGKILL'); } catch { /* déjà terminé */ }
  }
}

function createAssistantProcess({ resourcesPath, appRoot }) {
  let child = null;
  let starting = null;
  let port = null;

  function launch() {
    const dir = resolveAssistantDir({ env: process.env, resourcesPath, appRoot, exists: fs.existsSync });
    if (!dir) return Promise.resolve({ ok: false, error: 'Le service de l’Assistant est introuvable.' });
    const python = resolvePython(dir, process.env, process.platform, fs.existsSync);
    if (!python) return Promise.resolve({ ok: false, error: 'L’environnement Python de l’Assistant est introuvable.' });
    return new Promise((resolve) => {
      let settled = false;
      const done = (result) => { if (!settled) { settled = true; clearTimeout(timer); resolve(result); } };
      const proc = spawn(python, ['assistant_service.py', '--port', '0', '--watch-stdin'], {
        cwd: dir,
        stdio: ['pipe', 'pipe', 'ignore'],
        windowsHide: true,
        env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUNBUFFERED: '1' },
      });
      child = proc;
      const timer = setTimeout(() => { killTree(proc.pid); done({ ok: false, error: 'Le service de l’Assistant ne répond pas.' }); }, LISTEN_TIMEOUT_MS);
      let buffer = '';
      proc.stdout.setEncoding('utf8');
      proc.stdout.on('data', (chunk) => {
        buffer += chunk;
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          const found = parseListening(line);
          if (found !== null) { port = found; done({ ok: true, port }); }
        }
      });
      proc.on('error', (error) => { child = null; done({ ok: false, error: `Lancement impossible : ${error.message}` }); });
      proc.on('exit', (code) => {
        if (child === proc) { child = null; port = null; }
        done({ ok: false, error: `Le service de l’Assistant s’est arrêté (code ${code}).` });
      });
    });
  }

  return {
    /** Lance le service s'il ne tourne pas, et retourne son port : { ok: true, port } ou { ok: false, error }. */
    start() {
      if (child && port !== null) return Promise.resolve({ ok: true, port });
      if (!starting) starting = launch().finally(() => { starting = null; });
      return starting;
    },
    /** Arrête le service : fermeture de l'entrée standard (arrêt propre), puis arbre de processus tué si besoin. */
    stop() {
      const proc = child;
      if (!proc) return Promise.resolve();
      child = null;
      port = null;
      return new Promise((resolve) => {
        const timer = setTimeout(() => { killTree(proc.pid); resolve(); }, STOP_GRACE_MS);
        proc.once('exit', () => { clearTimeout(timer); resolve(); });
        try { proc.stdin.end(); } catch { killTree(proc.pid); }
      });
    },
    running: () => child !== null,
  };
}

module.exports = { createAssistantProcess, parseListening, resolveAssistantDir, resolvePython };
