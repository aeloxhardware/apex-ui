/**
 * Géométrie partagée des morphings "verre liquide" entre la pilule/le panneau de
 * Prévisualisation (CategoriesSidebar) et le panneau Modélisation (ModelingSidebar) — en px, dans
 * le repère de la pilule (fixed, left 12 / top 104). Doit rester alignée sur
 * CategoriesSidebar.module.scss (.leftSidebarContainer, .categoriesToolbar,
 * .previewPanelUpper/.previewPanelLower) et ModelingSidebar.module.scss (.container / .panel).
 */
import { rectPath, stretchPath, type GlassRect } from './liquidGlass';

/** Échelle des panneaux latéraux de Préparation et de Prévisualisation (zoom CSS `$panel-zoom` de CategoriesSidebar.module.scss). */
export const PANEL_ZOOM = 0.8;
export const PANEL_LEFT = 12;
export const PILL_TOP = 104;
// Pilule à taille pleine, de la largeur du panneau de réglages (MENU_W, categoriesMotion.ts).
export const PILL: GlassRect = { x: 0, y: 0, w: 360, h: 42, r: 18 };

// Haut fixe de l'arborescence des modèles (ModelStatusBox.module.scss, .container) et marge
// minimale à toujours conserver entre son bord bas réel et la pilule ci-dessous — jamais recouverte
// ni collée, y compris quand l'arborescence grandit (dépliage d'un modèle). Tous les espacements de la
// colonne de gauche (ruban → arborescence → AMS → pilule) valent 8 px. PILL_TOP (104) reste la
// position de la pilule sans la colonne ; avec elle, le décalage est calculé (cf. apex-model-tree-resized
// dans ModelStatusBox.tsx).
/** La colonne de gauche commence en haut de la fenêtre : le ruban, centré, ne la recouvre plus. */
export const MODEL_TREE_TOP = 8;
export const MODEL_TREE_PILL_GAP = 8;

// Prévisualisation : UN seul panneau, collé au bord gauche de la fenêtre (comme le menu de catégorie),
// fait de deux parties sans espace entre elles — la partie haute (onglets, légende) sur toute la hauteur
// disponible, la partie basse (infos G-code, vitesse) de hauteur fixe — le tout s'arrêtant à 236px du bas
// de l'écran (au-dessus de la barre d'aide).
/** Largeur du panneau à l'écran, depuis le bord gauche de la fenêtre : 452 px × PANEL_ZOOM. */
export const PREVIEW_PANEL_W = 452 * PANEL_ZOOM;
const PREVIEW_R = 20 * PANEL_ZOOM;
// Le verre animé déborde à gauche de l'écran de son rayon : ses coins gauches restent hors champ et sa
// forme finale est celle du panneau réel (coins gauches droits, collés au bord).
const PREVIEW_X = -PANEL_LEFT - PREVIEW_R;
const PREVIEW_LOWER_H = 250 * PANEL_ZOOM;
const PREVIEW_BOTTOM_MARGIN = 236;
const PREVIEW_UPPER_MIN_H = 120;

// Le plus petit des deux panneaux est agrandi de ce facteur (l'autre garde sa hauteur de base).
const PREVIEW_SMALLER_SCALE = 1.3 * 0.85;

export const previewPanelHeights = (viewportH: number) => {
  const baseUpper = Math.max(
    PREVIEW_UPPER_MIN_H,
    viewportH - PREVIEW_BOTTOM_MARGIN - PREVIEW_LOWER_H - PILL_TOP,
  );
  const upperIsSmaller = baseUpper <= PREVIEW_LOWER_H;
  const upperH = upperIsSmaller ? baseUpper * PREVIEW_SMALLER_SCALE : baseUpper;
  const lowerH = upperIsSmaller ? PREVIEW_LOWER_H : PREVIEW_LOWER_H * PREVIEW_SMALLER_SCALE;
  // Les panneaux sont remontés de ce que le facteur ajoute : leur bas reste où il était.
  const lift = upperH + lowerH - baseUpper - PREVIEW_LOWER_H;
  return { upperH, lowerH, lift };
};

/**
 * Géométrie du panneau de Prévisualisation, dans le repère de la pilule : `upper` = sa partie haute seule
 * (étape intermédiaire du morph d'entrée), `panel` = le panneau entier (partie haute + partie basse, sans
 * espace), forme du panneau réel au repos quel que soit l'onglet.
 */
export const previewGeometry = (viewportH: number) => {
  const { upperH, lowerH, lift } = previewPanelHeights(viewportH);
  const upper: GlassRect = { x: PREVIEW_X, y: -lift, w: PREVIEW_PANEL_W - PREVIEW_X - PANEL_LEFT, h: upperH, r: PREVIEW_R };
  const panel: GlassRect = { ...upper, h: upperH + lowerH };
  // + marge pour le léger dépassement (outBack) de la hauteur quand le panneau s'allonge.
  return { upper, panel, stageH: panel.y + panel.h + 40 };
};

// --- Onglet Édition : les éléments de la partie basse s'effacent, la partie haute prend toute la place ----
// Le panneau garde sa forme (il est déjà entier) : la cascade de disparition des éléments du bas (un par un,
// du haut vers le bas) est suivie d'une courte pause du verre, puis le contenu d'Édition apparaît.
export const TAB_CASCADE_STAGGER_MS = 45;
export const TAB_CASCADE_FADE_MS = 220;
export const TAB_MORPH_MS = 120;

/**
 * Scène des verres animés de Prévisualisation (`position: fixed`) : depuis le bord gauche de la fenêtre,
 * pour que le panneau collé au bord y soit dessiné entier. `dx`/`dy` : décalage à ajouter aux formes,
 * exprimées dans le repère de la pilule.
 */
export const previewMorphStage = (viewportH: number) => {
  const { panel, stageH } = previewGeometry(viewportH);
  return { left: 0, top: PILL_TOP + panel.y, width: PREVIEW_PANEL_W, height: stageH - panel.y, dx: PANEL_LEFT, dy: -panel.y };
};

/** Contour du verre pendant le changement d'onglet : le panneau entier, inchangé. */
export const tabMorphPathAt = (viewportH: number, dx: number, dy: number) => {
  const stage = previewMorphStage(viewportH);
  return rectPath(previewGeometry(viewportH).panel, dx + stage.dx, dy + stage.dy);
};

// Panneau de Modélisation (ModelingSidebar.module.scss : .container top 116 / left 12 / bottom 96,
// .panel width 268 / border-radius 18, mêmes background/backdrop-filter/box-shadow que le verre
// animé — la bascule finale doit donc être invisible). Repère relatif à PILL_TOP (104) : le
// panneau commence 116px plus haut que la pilule.
const MODELING_W = 268;
const MODELING_R = 18;
const MODELING_TOP = MODEL_TREE_TOP;
const MODELING_Y = MODELING_TOP - PILL_TOP;
const MODELING_BOTTOM_MARGIN = 96;
// Hauteur fixe du panneau, plafonnée par la place disponible entre MODELING_TOP et
// MODELING_BOTTOM_MARGIN sur les petits écrans. Doit rester alignée sur `.container` dans
// ModelingSidebar.module.scss (height / max-height).
const MODELING_H = 712;

// Durée des fondus-glissements des éléments qui n'ont pas leur place dans l'espace d'arrivée
// (ModelStatusBox, panneau du bas de Prévisualisation, icônes de la pilule, contenu du panneau
// Modélisation). Ils sont déclenchés DÈS LE CLIC (apex-entering-modeling / apex-leaving-modeling),
// ~900ms avant que le rideau ne soit refermé et que la déformation ne commence (`onCovered`) : ils
// ont donc largement fini quand la forme commence à bouger, sans temps mort dans le morph lui-même.
export const ELEMENTS_FADE_MS = 260;

// Durée de la déformation seule : depuis/vers la pilule (Préparation), ou depuis/vers le panneau de
// Prévisualisation (fromPreview — son contenu, partie basse comprise, a disparu avant).
const MODELING_MORPH_MS = 550;
const MODELING_MORPH_FROM_PREVIEW_MS = 480;

const modelingGeometry = (viewportH: number): GlassRect => ({
  x: 0,
  y: MODELING_Y,
  w: MODELING_W,
  h: Math.min(MODELING_H, viewportH - MODELING_TOP - MODELING_BOTTOM_MARGIN),
  r: MODELING_R,
});

/** Durée totale du morph Modélisation selon l'état de départ/arrivée. */
export const modelingMorphDuration = (fromPreview: boolean) =>
  fromPreview ? MODELING_MORPH_FROM_PREVIEW_MS : MODELING_MORPH_MS;

/**
 * Contour du panneau Modélisation à l'instant t ∈ [0, 1] (fraction de modelingMorphDuration) :
 * t = 0 la pilule (ou le panneau de Prévisualisation si `fromPreview`), t = 1 le panneau
 * Modélisation. `reverse` sur le composant qui consomme ce chemin joue la même timeline en sens
 * inverse (sortie de Modélisation). La scène part du bord de la fenêtre (cf. modelingMorphStage) :
 * les formes, dans le repère de la pilule, sont décalées de PANEL_LEFT.
 */
export const modelingPathAt = (
  fromPreview: boolean,
  viewportH: number,
  t: number,
  dx: number,
  dy: number,
) => {
  const from = fromPreview ? previewGeometry(viewportH).panel : PILL;
  return stretchPath(from, modelingGeometry(viewportH), t, dx + PANEL_LEFT, dy);
};

/** Stage englobant la géométrie de départ ET celle d'arrivée du morph Modélisation, depuis le bord de la fenêtre. */
export const modelingMorphStage = (viewportH: number) => {
  const target = modelingGeometry(viewportH);
  const previewGeo = previewGeometry(viewportH);
  const top0 = Math.min(0, target.y, previewGeo.panel.y) - 20;
  const bottom0 = Math.max(previewGeo.stageH, target.y + target.h) + 20;
  return {
    left: 0,
    top: PILL_TOP + top0,
    width: Math.max(PREVIEW_PANEL_W, PANEL_LEFT + target.w) + 20,
    height: bottom0 - top0,
    /** Décalage à soustraire à dy pour rester dans le repère de PILL_TOP. */
    dyOffset: top0,
  };
};
