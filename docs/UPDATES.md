# Mise à jour automatique d'Apex

Décidée par l'utilisateur le 2026-10-31. Règles communes (format du manifeste, releases, clé) : `apex/integration/RULES.md`, §4.4.

## Comportement

À **chaque lancement** de l'application installée (Windows, build de production ; jamais en développement), le processus principal
(`electron/update-flow.cjs`, appelé au début de `app.whenReady`) interroge la dernière **release** GitHub du dépôt `aeloxhardware/apex`
(`apexUpdate` dans `package.json` : `repo`, `channel`). Si une version plus récente existe, elle s'installe **sans demander** :
une boîte de dialogue seule, sans voile, en **verre liquide** comme l'écran de démarrage (décision de l'utilisateur, 2026-10-31 : « APEX / MISE À JOUR », texte de l'utilisateur, spinner, barre de
progression, version cible ; `electron/update.html`). L'application relance ensuite. Toute erreur (réseau, signature, intégrité, droits
d'écriture) est journalisée et l'application démarre normalement ; le délai de vérification est plafonné à 4 s (le manifeste, environ 1 Mo, n'est lu que s'il y a plus récent). Un téléchargement
figé 30 s est abandonné.

- `channel` : `prerelease` pendant l'alpha (ADR 0027), pré-releases comprises ; `release` pour les versions publiques. Le client prend
  la plus haute **version** (tag de la release) qui porte un manifeste signé ; un installateur ou un `.dmg` seul est ignoré.
- `--update-demo` (argument de ligne de commande) : montre l'écran avec une progression factice, sans rien installer.

## Seulement les fichiers nécessaires

La release porte `update-manifest.json` (chemin, SHA-256, taille, `src` de chaque fichier de l'application) et `update-manifest.sig`.
Les fichiers sont des assets **nommés par leur SHA-256** ; seuls ceux dont le contenu a changé depuis la release précédente y sont
publiés, `src` indique la release qui héberge chaque fichier. Le client compare à l'installation (taille, puis SHA-256) et ne
télécharge que la différence. Granularité : le fichier. `resources/app.asar` (tout le code de l'interface) est un seul fichier : il est
re-téléchargé en entier au moindre changement d'interface (environ 40 Mo) ; Electron, Python embarqué, moteur et profils, eux, ne bougent pas
d'une version à l'autre. L'installateur n'est jamais rejoué. L'exe ne reste identique que grâce à `disableAsarIntegrity`
(`package.json`), et les paquets Python grâce à `--no-compile` (ADR 0027).

## Fichiers en cours d'exécution : fermer, remplacer, relancer

Electron garde `app.asar` ouvert sans partage : Windows refuse de le remplacer ou de le renommer tant qu'Apex tourne. Une fois
tout téléchargé et vérifié (`.apex-update/staging/`), Apex copie `update-apply.cjs` et `updater.cjs` dans `.apex-update/apply/`,
les lance avec son propre exe en mode Node et se ferme. Ce relais attend que les fichiers soient libres (20 s au plus), renomme
chaque ancien fichier en `<nom>.old`, pose le nouveau, puis relance Apex ; les `.old` sont supprimés à un démarrage suivant
(`cleanupOld`). Au moindre échec, tout est remis comme avant et Apex redémarre avec `--update-failed` (pas de nouvel essai avant
le lancement suivant). Résultat de la dernière bascule : `.apex-update/last-update.log`.

Le dossier d'installation doit être inscriptible sans droits administrateur : l'installateur propose
`%LOCALAPPDATA%\Programs\Apex Studio` et refuse Program Files (`installer/electron/install-dir.cjs`).

## Intégrité et authenticité

- Chaque fichier est vérifié (taille + SHA-256) avant d'être gardé ; un fichier incorrect est supprimé.
- Le manifeste est **signé en Ed25519**. La clé publique est dans `electron/update-public-key.pem` (embarquée). La clé privée
  (`~/.apex/update-private.pem`, créée par `scripts/update/keygen.cjs`) reste **hors des dépôts** : qui la détient peut publier une
  mise à jour que tous les postes installeront. La perdre = ne plus pouvoir mettre à jour (réinstallation avec une nouvelle clé publique).
- Les chemins du manifeste sont contrôlés (pas de `..`, pas de chemin absolu, pas le dossier d'état).

## Publier

Un nouvel installateur et sa release de base vont **ensemble** : la release décrit exactement les fichiers de cet installateur.

1. `pnpm update:e2e` : rejoue une vraie mise à jour (exe Electron réel, vraie clé, faux GitHub local). Doit être vert.
2. `pnpm electron:build:dir` : donne `release/win-unpacked/`.
3. Installateur : `node installer/scripts/make-payload.cjs --first` (ou `--previous <update-manifest.json>` s'il existe déjà une
   release), puis construire l'installateur. Mise à jour seule :
   `node scripts/update/make-manifest.cjs release/win-unpacked --previous <update-manifest.json de la release précédente>`.
   Les deux écrivent `release/update/` et refusent une application qui ne saurait pas se mettre à jour.
4. `gh release create <version> release/update/* --repo aeloxhardware/apex --prerelease`. Le tag est le numéro de version exact.
   Les releases se publient depuis `apex`, jamais depuis `apex-ui` (RULES §4.3).

## Reste à faire

- Essai sur une installation faite par le prochain installateur (antivirus, droits du dossier créé par l'installateur élevé).
- macOS / Linux : non pris en charge (le code s'arrête hors Windows).
- Nom du logiciel : « Apex Studio » partout (l'exécutable Windows reste « Apex Slicer.exe », ADR 0028).

## Résumé (ex-CLAUDE.md, 2026-11-04)

At every launch of the installed app (Windows, production build) `electron/update-flow.cjs` checks the latest GitHub release (pre-releases included during the alpha) of `aeloxhardware/apex` and installs a newer one without asking (liquid-glass dialog « APEX / MISE À JOUR » with progress, no veil), downloading only the changed files (manifest of SHA-256, assets named by hash), with a signed manifest (Ed25519, public key `electron/update-public-key.pem`, private key kept outside the repos in `~/.apex/`). Once everything is downloaded the app closes, a relay (`electron/update-apply.cjs`) renames the old files to `.old`, puts the new ones in place and relaunches it. Everything (behaviour, publishing, what is left to do): `docs/UPDATES.md`; shared rules: `apex/integration/RULES.md` §4.4. Pure logic in `electron/updater.cjs` (tested by `electron/updater.test.ts`), publishing scripts in `scripts/update/`.
