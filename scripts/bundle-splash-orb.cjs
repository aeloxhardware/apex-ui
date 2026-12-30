'use strict';
// Regroupe la bibliothèque de la sphère de l'Assistant pour le splash (electron/splash-orb.html), qui est une page isolée
// sans `node_modules` dans l'application installée. À relancer (`pnpm splash:orb`) si la version de la bibliothèque change.
const path = require('node:path');
const { createRequire } = require('node:module');

// esbuild n'est pas une dépendance directe : on prend celui de Vite.
const { buildSync } = createRequire(require.resolve('vite/package.json'))('esbuild');

const root = path.join(__dirname, '..');
const { version } = require(path.join(root, 'node_modules/@yogesharc/thinking-orbs/package.json'));

buildSync({
  entryPoints: [path.join(root, 'node_modules/@yogesharc/thinking-orbs/dist/orb-core.js')],
  outfile: path.join(root, 'electron/splash-orb.vendor.js'),
  bundle: true,
  minify: true,
  format: 'iife',
  globalName: 'ThinkingOrbs',
  logLevel: 'warning',
  banner: {
    js: `/*! @yogesharc/thinking-orbs ${version} - MIT - (c) yogesharc - https://github.com/yogesharc/thinking-orbs - fichier genere (pnpm splash:orb), ne pas editer. */`,
  },
});
