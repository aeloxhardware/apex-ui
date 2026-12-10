# App macOS (testeurs)

Décision et raisons : [ADR 0008](adr/0008-app-macos-testeurs.md).

**Version de test, jamais une release** : le moteur y est empaqueté avec un Python embarqué, que la décision R-011 / R-014 du
dépôt `apex` exclut de toute release (moteur livré entièrement en C++).

## Produire l'app (depuis Windows)

1. GitHub, dépôt `aeloxhardware/apex-ui`, onglet **Actions**, workflow **« macOS (testeurs) »**, bouton **Run workflow**.
   Champ `engine_ref` : la branche du dépôt `apex-engine` à embarquer (par défaut `mac-build`). Un push sur la branche
   `mac-build` de l'interface le lance aussi.
2. Compter environ 20 à 40 minutes. À la fin, l'artefact **`Apex-Slicer-macOS-arm64`** (un `.zip` contenant le `.dmg`) est en bas
   de la page de l'exécution. Il reste disponible 30 jours.
3. L'envoyer au testeur.

Le workflow vérifie en chemin : le contrat (le schéma et les vecteurs de l'interface et du moteur sont identiques), les tests
C++ de l'interface, le chargement du noyau natif du moteur, le tranchage d'un modèle de test, la signature de l'app, et
l'appel du moteur depuis l'app signée. L'essai de démarrage de l'app (30 s) est informatif. Il ne remplace pas le testeur.

## Côté testeur

- **Mac à puce Apple (M1 ou plus récent), macOS 13.3 ou plus récent.** Les Mac Intel ne sont pas pris en charge.
- Ouvrir le `.dmg` et glisser **Apex Slicer** dans **Applications**.
- L'app n'est pas signée par un développeur identifié : au premier lancement, macOS refuse de l'ouvrir. Pour lever ce blocage
  une fois, ouvrir le Terminal et taper :

  ```sh
  xattr -cr "/Applications/Apex Slicer.app"
  ```

  Ensuite, l'app s'ouvre normalement (double-clic).

## Différences connues avec Windows

- Pas de verre natif qui réfracte le bureau : macOS utilise sa vibrance (flou), et le verre dessiné dans l'interface reste le même.
- Boîte « Enregistrer sous » de macOS, sans la case de chiffrage multiniveau (cochée par défaut).
- Pas de mise à jour automatique : chaque nouvelle version est un nouveau `.dmg`.
- Icône provisoire (l'icône Windows de 256 px agrandie).
- Les résultats du moteur sur ARM peuvent différer de Windows au dernier chiffre près : le job `macos` de la CI du moteur le
  mesure.
