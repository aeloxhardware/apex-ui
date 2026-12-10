# ADR 0008 — App macOS pour les testeurs, construite par GitHub Actions, moteur empaqueté

Date : 2026-12-10. Demande de l'utilisateur : fournir Apex, moteur compris, à un testeur sous macOS, alors que tout le
développement se fait sous Windows (aucun Mac disponible). Carte blanche temporaire donnée sur les deux dépôts.

**Contexte.** L'app n'était empaquetée que pour Windows (`build.win` de `package.json`), et le moteur ne l'était nulle part :
l'interface installée attend `resources/engine/apex-engine` (`electron/main.cjs`), qu'aucune construction ne produisait. Le C++
de l'interface (`native/`) et celui du moteur (`cpp/`) sont portables. Seuls leurs scripts de construction étaient propres à MSVC.

**Décision.**
1. Construction sur une machine macOS de GitHub (`.github/workflows/mac.yml`, `macos-latest`, Apple Silicon), lancée à la main
   (`workflow_dispatch`, avec le choix de la branche du moteur) ou par un push sur `mac-build`. Gratuit : les dépôts sont publics.
2. Moteur empaqueté par `scripts/package-engine-mac.sh` : Python autonome (python-build-standalone, version et SHA-256 figées),
   dépendances de `requirements.lock` avec empreintes vérifiées, noyau `apex_core` compilé par le `build_cpp.py` du moteur, et un
   lanceur `apex-engine` (même interface en ligne de commande que `python main.py`). C'est un empaquetage **pour les testeurs
   seulement** : la décision de l'utilisateur du 2026-10-26 (R-011, R-014 du dépôt `apex`) exclut tout Python embarqué d'une
   release, le moteur livré devant être entièrement en C++. Ce `.dmg` n'est donc jamais publié en release ; le moteur natif sans
   Python (RULES §5.1) remplacera cet empaquetage sans toucher l'interface.
3. `native/build.cjs` et `native/CMakeLists.txt` construisent aussi sous macOS et Linux (clang ou g++, `-undefined dynamic_lookup`
   pour l'addon N-API sous macOS). Le chemin Windows est inchangé.
4. `package.json` n'est pas modifié : l'app sort d'`electron-builder --mac dir`, puis `scripts/assemble-mac-app.sh` y ajoute les
   modules natifs et le moteur, la signe en ad hoc et produit le `.dmg`.
5. Signature ad hoc seulement (aucune identité Apple, pas de notarisation). Le testeur lève le blocage de Gatekeeper une fois
   (`docs/MAC_BUILD.md`).

**Conséquences et limites.** Apple Silicon seulement (pas de Mac Intel) ; macOS 13.3 au minimum. Pas de verre natif (l'addon
`apex_backdrop` est propre à Windows : l'app retombe sur la vibrance de macOS), ni de boîte « Enregistrer sous » native avec
options (ADR 0007). Pas de mise à jour automatique (`electron/update-flow.cjs` : Windows seulement). L'équivalence du calcul du
moteur sur ARM (libm d'Apple) est mesurée par le job `macos` de la CI du moteur, non bloquant pour l'instant.
