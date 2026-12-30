# ADR 0009 — Moteur Python dans l'application Windows alpha

- Date : 2026-12-30. Décision de l'utilisateur : « Inclure le moteur de calcul, c'est un alpha ».

## Décision

L'application Windows **alpha** embarque le moteur avec un Python embeddable (`scripts/package-engine-win.cjs` →
`resources/engine/`), comme l'app macOS de test (ADR 0008). `engine-runner.cjs` le lance quand aucun `apex-engine.exe` natif
n'est présent. Cela déroge, pour les versions alpha seulement, à R-011 / R-014 (moteur livré entièrement en C++).

## Conséquences

- Paquet plus lourd ; les sources Python du moteur sont lisibles sur le poste installé.
- TetGen est sous AGPL : à régler avant toute diffusion hors testeurs.
- Une version bêta ou publique revient à R-011 / R-014, ou demande une nouvelle décision écrite.
