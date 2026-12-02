# ADR 0007 — Boîte « Enregistrer sous » native Windows, avec options dans la boîte

Date : 2026-11-29. Décision de l'utilisateur : les options d'enregistrement (premier cas : « Chiffrage multiniveau des headers »
à l'export du G-code) se placent dans la boîte « Enregistrer sous » de Windows elle-même (côté Win32), pas dans un dialogue Apex
posé avant.

**Contexte.** `dialog.showSaveDialog` d'Electron n'expose aucun contrôle personnalisé (filtres, titre, étiquettes seulement). La
Common Item Dialog de Windows, elle, accepte des contrôles ajoutés (`IFileDialogCustomize`).

**Décision.**
1. Addon natif dédié `native/src/filedialog.cpp` → `apex_filedialog.node` (chargé par le processus principal, comme
   `apex_backdrop.node`, livré en `extraResources`). La boîte tourne sur un thread de travail (STA dédié) : le processus principal
   n'est pas bloqué. API : `saveFile(hwnd, { title, defaultName, defaultDir, defaultExt, filters, checkboxes })`.
2. `electron/file-dialog.cjs` (`askSavePath`) : boîte native si l'addon est chargé, sinon `dialog.showSaveDialog` (autre OS, addon
   non construit) avec les cases à leur valeur par défaut.
3. Export du G-code en deux temps (`apex:save-gcode-begin` puis `apex:save-gcode-commit`) : la boîte vient AVANT la fabrication du
   texte, puisque la case en change le contenu ; l'écriture ne va qu'au chemin choisi (le renderer ne désigne aucun fichier).
   Case décochée = aucun bloc d'en-tête chiffré dans le fichier (`writeApexHeader(text, null)`) ; cochée par défaut.
4. Ctrl+S (`hooks/use-save-shortcut.ts`) : enregistrement du projet par la même boîte, sans option et un seul type (.3mf)
   (`apex:save-project-begin` puis `apex:save-project-commit` : la boîte s’ouvre avant la construction du 3MF). L'enregistrement silencieux avant fermeture (`apex:save-project`) est inchangé.

**Limite.** Windows seulement pour l'instant ; macOS et Linux gardent la boîte d'Electron, sans la case.
