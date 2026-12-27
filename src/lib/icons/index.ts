/**
 * Jeu d'icônes d'Apex, dessiné pour le logiciel (charte : `docs/CHARTE_ICONES.md`). Seule source d'icônes de
 * l'interface : aucune bibliothèque d'icônes tierce. Une icône manquante s'ajoute dans `glyphs.ts`, puis ici.
 */
import { createApexIcon } from './ApexIcon';

export type { ApexIconComponent } from './ApexIcon';

// Navigation et commandes élémentaires
export const X = createApexIcon('x');
export const Check = createApexIcon('check');
export const ChevronRight = createApexIcon('chevron-right');
export const ChevronLeft = createApexIcon('chevron-left');
export const ChevronDown = createApexIcon('chevron-down');
export const ChevronUp = createApexIcon('chevron-up');
export const ArrowLeft = createApexIcon('arrow-left');
export const ArrowRight = createApexIcon('arrow-right');
export const Plus = createApexIcon('plus');
export const Minus = createApexIcon('minus');
export const MoreHorizontal = createApexIcon('more-horizontal');
export const GripVertical = createApexIcon('grip-vertical');
export const Dot = createApexIcon('dot');
export const CircleSolid = createApexIcon('circle-solid');
export const PanelLeft = createApexIcon('panel-left');
export const Search = createApexIcon('search');
export const ScanSearch = createApexIcon('scan-search');

// États et lecture
export const CircleCheck = createApexIcon('circle-check');
export const CircleX = createApexIcon('circle-x');
export const TriangleAlert = createApexIcon('triangle-alert');
export const Info = createApexIcon('info');
export const Loader2 = createApexIcon('loader');
export const Play = createApexIcon('play');
export const Pause = createApexIcon('pause');
export const Microphone = createApexIcon('microphone');
export const AssistantMark = createApexIcon('assistant');
export const Eye = createApexIcon('eye');
export const EyeOff = createApexIcon('eye-off');
export const Lock = createApexIcon('lock');
export const LockOpen = createApexIcon('lock-open');
export const User = createApexIcon('user');

// Fichiers et édition
export const Save = createApexIcon('save');
export const Download = createApexIcon('download');
export const Upload = createApexIcon('upload');
export const FolderOpen = createApexIcon('folder');
export const Trash2 = createApexIcon('trash');
export const Copy = createApexIcon('copy');
export const ClipboardPaste = createApexIcon('clipboard-paste');
export const Undo2 = createApexIcon('undo');
export const Redo2 = createApexIcon('redo');
export const RotateCcw = createApexIcon('rotate-ccw');
export const RotateCw = createApexIcon('rotate-cw');
export const Pencil = createApexIcon('pencil');
export const PenLine = createApexIcon('pen-line');
export const Palette = createApexIcon('palette');

// Espaces de travail
export const SpacePrepare = createApexIcon('space-prepare');
export const SpacePreview = createApexIcon('space-preview');
export const SpaceModel = createApexIcon('space-model');
export const SpaceDev = createApexIcon('space-dev');
export const SpaceSettings = createApexIcon('space-settings');

// Tracé : onglets de Prévisualisation et catégories du moteur
export const NodeEdit = createApexIcon('node-edit');
export const FunctionF = createApexIcon('function');
export const LayerSmoothing = createApexIcon('layer-smoothing');
export const HeadTilt = createApexIcon('head-tilt');
export const Collision = createApexIcon('collision');
export const Travel = createApexIcon('travel');

// Réglages et moteur
export const Settings2 = createApexIcon('sliders');
export const Route = createApexIcon('route');
export const Crosshair = createApexIcon('crosshair');
export const Printer = createApexIcon('printer');

// Modèles, plateau et sélection
export const Box = createApexIcon('box');
export const BoxSelect = createApexIcon('select-all');
export const LayoutGrid = createApexIcon('layout-grid');
export const MousePointer2 = createApexIcon('pointer');
export const MousePointerSquareDashed = createApexIcon('pointer-select');
export const AxesAbsolute = createApexIcon('axes-absolute');
export const AxesRelative = createApexIcon('axes-relative');
export const FilterPlus = createApexIcon('filter-plus');
export const FilterCheck = createApexIcon('filter-check');
export const FilterX = createApexIcon('filter-x');

// Esquisse et modélisation
export const Circle = createApexIcon('circle');
export const Square = createApexIcon('square');
export const Triangle = createApexIcon('triangle');
export const Waves = createApexIcon('waves');
export const FlipHorizontal2 = createApexIcon('mirror');
export const OrbitView = createApexIcon('orbit-view');
export const Home = createApexIcon('home');

// Outils du plateau
export const PlaquePlus = createApexIcon('plaque-plus');
export const PlaqueAvant = createApexIcon('plaque-avant');
export const InstancePlus = createApexIcon('instance-plus');
export const InstanceMoins = createApexIcon('instance-moins');
export const Orienter = createApexIcon('orienter');
export const PoserFace = createApexIcon('poser-face');
export const Booleen = createApexIcon('booleen');
export const DiviserObjets = createApexIcon('diviser-objets');
export const DiviserPieces = createApexIcon('diviser-pieces');
export const Assembler = createApexIcon('assembler');
export const VueAssemblage = createApexIcon('vue-assemblage');
export const Simplifier = createApexIcon('simplifier');
export const Mesurer = createApexIcon('mesurer');
export const PeindreCouleur = createApexIcon('peindre-couleur');
export const PeindreSupports = createApexIcon('peindre-supports');
export const PeindreCouture = createApexIcon('peindre-couture');
export const SurfaceIrreguliere = createApexIcon('surface-irreguliere');
export const ReliefTexture = createApexIcon('relief-texture');
export const TexteRelief = createApexIcon('texte-relief');
export const DessinSvg = createApexIcon('dessin-svg');
export const Oreilles = createApexIcon('oreilles');
export const CoucheVariable = createApexIcon('couche-variable');
export const Connexion = createApexIcon('connexion');
export const FilamentMixte = createApexIcon('filament-mixte');
export const Tableau = createApexIcon('tableau');
export const Comparer = createApexIcon('comparer');
