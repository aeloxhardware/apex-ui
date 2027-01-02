# ADR 0028 — « Apex Studio » désigne le logiciel PC

Date : 2027-01-01. Décision de l’utilisateur.

## Décision
- « Apex » est l’ensemble (marque, imprimante, moteur, formats de fichiers, thèmes) ; « Apex Studio » est le logiciel PC.
- Les textes qui désignent le logiciel disent « Apex Studio ».
- Gardent l’ancien nom : `Apex Slicer.exe` (`win.executableName`), `appId`, la clé de registre `ApexSlicer`, le paquet
  `apex-slicer.zip`, l’agent HTTP de la mise à jour.

## Pourquoi
La mise à jour automatique et les raccourcis des installations existantes pointent sur l’exécutable ; le renommer les
casserait. Les données utilisateur ne changent pas de dossier (nommé d’après le paquet npm).

## Conséquences
Une réinstallation retire les raccourcis « Apex Slicer » et crée les « Apex Studio ». Une installation seulement mise à
jour garde ses anciens raccourcis. Le paquet macOS s’appelle « Apex Studio.app ».
