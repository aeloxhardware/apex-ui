# ADR 0027 : rendre la mise à jour automatique opérante

Date : 2027-01-01. Statut : accepté (demande de l'utilisateur : « mettre le système de màj auto dans le slicer et tout
verrouiller pour le prochain installateur », sans réexécuter l'installateur).

## Contexte

L'installateur distribué le 2026-12-30 (application 618) ne peut recevoir aucune mise à jour. Quatre causes, dont les deux
dernières n'ont été vues qu'en essayant avec un vrai exe :
1. la clé publique manquait dans l'application (exclue par `*.pem` dans `.gitignore`) ;
2. le dossier par défaut, Program Files, n'est pas inscriptible sans droits administrateur ;
3. Electron tient `app.asar` ouvert sans partage : Windows refuse de le renommer tant qu'Apex tourne ;
4. `electron-builder` écrit l'empreinte d'`app.asar` dans l'exe : chaque version aurait retéléchargé 246 Mo d'exe.

## Décision

- La clé publique est suivie par git (exception nommée dans `.gitignore`), un test l'exige.
- Installation par défaut dans `%LOCALAPPDATA%\Programs\Apex Studio` ; Program Files et ProgramData sont refusés. Le dossier
  est calculé avant l'élévation, pour rester celui de l'utilisateur si un autre compte donne les droits.
- La bascule est faite par un relais (`electron/update-apply.cjs`), une fois Apex fermé. En cas d'échec, tout est remis en place
  et Apex redémarre avec `--update-failed`, qui saute la vérification une fois (pas de boucle).
- `disableAsarIntegrity: true` : l'exe ne change plus d'une version à l'autre. Cette empreinte n'était de toute façon pas
  contrôlée (fusible Electron désactivé par défaut) ; l'authenticité vient du manifeste signé.
- Canal `prerelease` pendant l'alpha : une version sans impression réelle ne sort qu'en pré-release (RULES §7). À remettre à
  `release` pour la première version publique.
- `make-manifest.cjs`, appelé par `make-payload.cjs`, refuse de produire un installateur dont l'application ne saurait pas se
  mettre à jour. `pnpm update:e2e` rejoue une mise à jour réelle avant chaque installateur.

## Conséquences

- Les installations de la version 618 doivent être réinstallées une fois à la main.
- L'installation est propre à un utilisateur ; les autres comptes du même PC voient des raccourcis qui ne leur servent pas.
