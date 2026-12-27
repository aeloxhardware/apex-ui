# ADR 0009 — Interface à thèmes : le thème Fidèle dans l'application, les autres chargés à la demande

Date : 2026-12-27. Décision de l'utilisateur (2026-12-26) : l'aperçu A devient l'interface principale, avec en Prévisualisation
la bande du bas de l'aperçu D ; l'aperçu C (Plateau) sera un thème choisi dans Paramètres, qui ne doit pas être renvoyé aux
utilisateurs à chaque fois que l'interface principale change.

**Contexte.** `Index.tsx` montait lui-même tous les panneaux flottants par-dessus une vue 3D plein écran. Une seconde
disposition aurait dû dupliquer l'état, ou multiplier les conditions dans chaque panneau.

**Décision.**
1. `Index.tsx` garde l'état (espace courant, imprimante, G-code) et la vue 3D, jamais démontée. Tout ce qui l'entoure est un
   **thème** : un composant qui reçoit `ShellProps` (`src/shell/shellTypes.ts`). Changer de thème ne ferme rien.
2. Un thème à panneaux fixes déclare la place qu'il prend avec `useShellInsets` (`--shell-top`, `--shell-right`,
   `--shell-bottom`, `--shell-left`) ; la vue 3D occupe le reste.
3. `src/shell/themes.ts` charge les thèmes. Fidèle est dans l'application ; les autres passent par un `import()`, donc un fichier
   à part lu seulement quand on les choisit. Un thème absent, illisible ou d'un autre `SHELL_CONTRACT` est remplacé par Fidèle,
   et Paramètres le dit.
4. La logique commune (cube de vue, outils, modes de tranchage, catégories, menu Fichier) vit dans `src/components`, une seule
   fois ; un thème ne contient que de la disposition.
5. L'interface d'avant devient le thème `precedente`, **temporaire** : elle est supprimée quand l'utilisateur a validé Fidèle.

**Ajout (2026-12-27).** L'aspect du plateau appartient au thème (`utils/plateLook.ts`), et les commandes de Fidèle sont décrites
dans un catalogue de données, pour que le même nom, la même aide et le même état servent partout où la commande apparaît.

**Ajout (2026-12-27, thème « Apex Printbed »).** L'aperçu C est écrit dans `src/shell/printbed` et proposé dans Paramètres avec
« Apex x Orca » (l'ancien Fidèle, identifiant `fidele` gardé). `precedente` n'est plus proposé ; ses fichiers restent tant que
l'utilisateur n'a pas confirmé leur retrait. Printbed réutilise les commandes, réglages et Prévisualisation de Fidèle : il n'écrit
que sa disposition et ses rangs de touches (`PlateArc`).

**Reste à faire.** Ne pas renvoyer un thème inchangé aux utilisateurs. Il est déjà un fichier à part, lu à la demande, mais tout
le code de l'interface part dans `app.asar`, que la mise à jour télécharge en un bloc ; et un `import()` de Vite cite les noms à
empreinte des fichiers communs, donc change avec eux.

**Conséquences.** `SHELL_CONTRACT` augmente à chaque changement incompatible de `ShellProps`. Les cotes de Fidèle existent en
SCSS et en TypeScript ; `metrics.test.ts` vérifie qu'elles sont égales.
