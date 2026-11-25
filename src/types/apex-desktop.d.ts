// Pont exposé par electron/preload.cjs dans l'application de bureau ; absent dans un navigateur
// (serveur de développement Vite seul).
export {};

declare global {
  interface ApexConvertRequest {
    text: string;
    mode: 'polar' | 'dynamic';
    /** Centre du plateau d'origine, en coordonnées du fichier source (mm). */
    centerX: number;
    centerY: number;
    /** Logiciel d'origine, repris dans l'en-tête du fichier converti. */
    source: string;
    /** Supprime les mouvements dont la buse finit au-delà de ce rayon (mm) ; 0 ou absent : aucun. */
    dropOutsideRadius?: number;
  }

  interface ApexConvertSummary {
    movesIn: number;
    droppedMoves: number;
    linesOut: number;
    maxErrorMm: number;
    bMin: number;
    bMax: number;
    /** Convertisseur natif seulement. */
    maxTipRadiusMm?: number;
    maxPivotRadiusMm?: number;
    beyondPlateMoves?: number;
    collisionChecked?: boolean;
    posesTested?: number;
    collisionsBefore?: number;
    collisionsAfter?: number;
    reorientedMoves?: number;
  }

  interface ApexProfileFolder {
    name: string;
    /** Chemin relatif à `profiles/`, séparateur `/`. */
    path: string;
    folders: ApexProfileFolder[];
    printers: { name: string; path: string; inactive?: boolean }[];
    /** Grisé : aucun profil OrcaSlicer dans ce dossier. */
    inactive?: boolean;
  }

  interface ApexProfile {
    status: 'ok' | 'empty' | 'invalid';
    data: unknown;
    error: string | null;
    /** Data URL de la photo, null si absente ou vide. */
    image: string | null;
  }

  interface ApexSliceRequest {
    contract: number;
    stl: Uint8Array;
    /** Algorithme (R-024) : « element-ardor » par défaut, « element-aeolis » (non planaire, G-code cartésien). */
    algorithm?: 'element-ardor' | 'element-aeolis';
    /** Champs partiels : le moteur complète avec ses défauts (types générés depuis le schéma, C1). Racine
     *  `AeolisSliceParams` avec Element Aeolis, `PipelineParams` sinon. */
    params?: import('@/generated/params.schema').PipelineParams | import('@/generated/params.schema').AeolisSliceParams;
    /** Refusé par le moteur avec Element Aeolis (G-code cartésien, pas de pivot) : à ne pas envoyer. */
    gcode_params?: import('@/generated/params.schema').GcodeParams;
    name?: string;
  }

  type ApexSliceEvent =
    | { type: 'step'; slug: string; fraction: number }
    /** Avancement réel d'une sous-étape de `slug` (TetraNet : prepare / tetrahedralize / verify). */
    | { type: 'substep'; slug: string; sub: string; fraction: number }
    | { type: 'log'; level: string; code?: string; message: string };

  interface ApexSliceResult {
    /** 'ok' | 'invalid_request' | 'model_refused' | 'surface_inconsistent' | 'export_refused' | 'error' | 'cancelled' */
    status: string;
    message?: string;
    gcode?: string;
    placement_offset_z?: number | null;
    warnings?: { code: string; count?: number }[];
    [key: string]: unknown;
  }

  interface ApexDesktopBridge {
    /** Interface imposée au lancement (`--ui=` / APEX_UI) : « liquid » ou « classic », sinon null. */
    launchUi?: string | null;
    /** GPU moins puissant qu'une RTX 3080 (variable low_gpu_pwr=1) : animations coûteuses remplacées par du statique. */
    lowGpuPower?: boolean;
    /** Nom de l'OS (« Windows 11 », « macOS », « Linux ») pour les messages de fermeture. */
    osName?: string | null;
    /** La fermeture a été demandée (croix, Alt+F4, quitter) : jouer le rideau de fermeture puis `shutdownFinish()`. */
    onCloseRequested?(callback: () => void): () => void;
    /** Opération du processus principal : 'purge' | 'tasks' | 'pipeline' | 'authority' | 'session'. */
    shutdownStep?(name: string): Promise<unknown>;
    shutdownFinish?(): void;
    /** Fermeture immédiate, sans les étapes de nettoyage (bouton « Forcer la fermeture »). */
    shutdownForce?(): void;
    /** Relance l'application : fermeture propre (rideau), puis nouveau lancement avec son écran de démarrage. */
    relaunch?(): void;
    /** L'interface est prête : ferme l'écran de démarrage et affiche la fenêtre principale. */
    appReady(): void;
    /** Étape affichée sur l'écran de démarrage tant que l'interface n'est pas prête. */
    appStatus?(text: string): void;
    convertGCode(request: ApexConvertRequest): Promise<{ text: string; summary: ApexConvertSummary | null }>;
    /** Abonnement à la progression (0–100) ; renvoie la fonction de désabonnement. */
    onConvertProgress(callback: (percent: number) => void): () => void;
    /** Étapes du tranchage, telles que le moteur les publie (`main.py steps`, contrat C3). */
    /** Étapes du moteur ; `algorithm` (« element-aeolis »…) : celles de cet algorithme, sinon le chemin par défaut. */
    sliceSteps?(algorithm?: string): Promise<{ contract: number; algorithm?: string; steps: { slug: string; label: string }[] }>;
    /** Tranche un maillage STL par le moteur (sous-processus). Le résultat `status` vaut 'ok' ou un refus typé. */
    slice?(request: ApexSliceRequest): Promise<{ result: ApexSliceResult; gcodeText: string | null }>;
    /** Arrête le tranchage en cours (et ses sous-processus). */
    cancelSlice?(): Promise<boolean>;
    /** Lignes de progression du moteur ({type:'step',slug,fraction} ou {type:'log',…}). */
    onSliceProgress?(callback: (event: ApexSliceEvent) => void): () => void;
    saveImage(request: { name: string; png: string; webp: string }): Promise<{ saved: boolean; path?: string }>;
    captureUi(rect: { x: number; y: number; width: number; height: number }): Promise<string>;
    saveGCode(request: { name: string; text: string }): Promise<{ saved: boolean; path?: string }>;
    /** Écrit (atomiquement) un G-code à un chemin connu : modification en place. */
    /** Vrai si l'application a été installée par l'installateur (désinstalleur présent). */
    canUninstall?(): Promise<boolean>;
    /** Lance le désinstalleur (confirmation, UAC, suppression). */
    uninstall?(): Promise<boolean>;
    writeGCode(request: { path: string; text: string }): Promise<{ saved: boolean; path: string }>;
    /** Chemin réel d'un fichier déposé ou choisi, null s'il n'en a pas. */
    pathForFile?(file: File): string | null;
    /** Écrit le projet (3MF) dans le répertoire dédié d'Apex ; renvoie le chemin du fichier. */
    saveProject?(request: { name: string; bytes: Uint8Array }): Promise<{ path: string }>;
    /** Projets 3MF du répertoire dédié, du plus récent au plus ancien (`modified` : ms depuis 1970). */
    listProjects?(limit?: number): Promise<{ name: string; path: string; modified: number }[]>;
    /** Octets d'un projet de la liste ; refuse tout chemin hors du répertoire dédié. */
    readProject?(path: string): Promise<Uint8Array>;
    /** Réserve de fichiers temporaires (cf. electron/stash.cjs, src/utils/spaceStash.ts). */
    stashWrite?(key: string, bytes: Uint8Array): Promise<void>;
    stashRead?(key: string): Promise<Uint8Array | null>;
    stashDrop?(key: string): Promise<void>;
    /** Arbre du dossier `profiles/` (cf. electron/profiles.cjs). */
    scanProfiles?(): Promise<ApexProfileFolder>;
    /** Contenu d'un profil d'imprimante (chemin relatif d'un .json) et sa photo. */
    readProfile?(path: string): Promise<ApexProfile>;
    /** Demande un canal vers le noyau C++ d'édition : le MessagePort arrive ensuite par
     * window.postMessage({ type: 'apex-edit-port' }) — cf. src/utils/editKernelClient.ts. */
    openEditChannel(): void;
    /** Zoom natif de la fenêtre (échelle de l'interface, cf. utils/uiScalePrefs.ts). */
    setZoomFactor?(factor: number): void;
    /** Barre de titre native masquée : la page dessine le bandeau Apex (components/TitleBar.tsx). */
    customTitleBar?: boolean;
  }

  interface Window {
    apexDesktop?: ApexDesktopBridge;
  }
}
