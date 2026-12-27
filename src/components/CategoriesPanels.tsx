import React from 'react';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import { CustomTooltip } from './CustomTooltip';
import { CategorySections, SettingsScope } from './CategorySections';
import { FadeScroller } from './FadeScroller';
import { menuEnterVariants, menuItemEnterVariants } from './categoryMenuMotion';
import { InfillPatternList } from './InfillPatternList';
import styles from './CategoriesSidebar.module.scss';
import { PILL_TOP, ELEMENTS_FADE_MS } from '@/utils/spaceMorphGeometry';
import { CATEGORIES, type CategoryItem } from './categoriesData';
import { pillIconsContainerVariants, pillIconVariants, MENU_OFFSET_Y } from './categoriesMotion';
import type { useExternalScrollThumb } from '@/hooks/use-external-scroll-thumb';
import type { MorphPhase, PreviewSpace } from './categoriesPreviewState';
import { SlicingLockOverlay } from './SlicingLockOverlay';

type ScrollThumb = ReturnType<typeof useExternalScrollThumb>;

/** Fenêtre des motifs de remplissage, à côté du menu. */
const PatternPopup: React.FC<{ contentRef: React.RefObject<HTMLDivElement | null>; thumb: ScrollThumb; onClose: () => void }> = ({ contentRef, thumb, onClose }) => {
  return (
                <motion.div
                  className={styles.patternPopup}
                  // Le verre (.patternGlass) fait son propre fondu : un parent translucide désactiverait son flou.
                  initial={{ scale: 0.95, x: -10 }}
                  animate={{ scale: 1, x: 0 }}
                  exit={{ scale: 0.95, x: -10 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                  <motion.div
                    className={styles.patternGlass}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  />
                  <motion.div
                    ref={contentRef}
                    className={styles.patternPopupContent}
                    onScroll={thumb.handleScroll}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <InfillPatternList onChosen={onClose} />
                  </motion.div>

                  {thumb.hasScroll && (
                    <div 
                      className={clsx(styles.externalScrollThumb, { [styles.dragging]: thumb.isDragging })}
                      onMouseDown={thumb.handleMouseDown}
                      style={{
                        height: `${thumb.thumbHeight}px`,
                        top: `${thumb.thumbTop}px`
                      }}
                    />
                  )}
                </motion.div>
  );
};

interface CategoryPillProps {
  modelTreeOverflow: number;
  space: PreviewSpace;
  morphPhase: MorphPhase;
  wasArrivingFromModeling: boolean;
  leavingToModeling: boolean;
  activeCategory: string | null;
  onCategoryClick: (cat: CategoryItem) => void;
  iconRefs: React.MutableRefObject<{ [key: string]: HTMLButtonElement | null }>;
  toolbarRef: React.RefObject<HTMLDivElement | null>;
  onWheel: (event: React.WheelEvent<HTMLDivElement>) => void;
}

/** Pilule des catégories de réglages (icônes) ; sa forme est reprise par les morphs de Prévisualisation et de Modélisation. */
export const CategoryPill: React.FC<CategoryPillProps> = ({
  modelTreeOverflow, space, morphPhase, wasArrivingFromModeling, leavingToModeling, activeCategory, onCategoryClick,
  iconRefs, toolbarRef, onWheel,
}) => {
  const { previewActive, previewPanelsBorn, previewMorphPhase, enteringPreview } = space;
  const menuOpen = !previewActive && CATEGORIES.some((c) => c.id === activeCategory && !c.disabled);
  return (
      <div
        className={styles.leftSidebarContainer}
        data-apex-chrome-panel
        style={modelTreeOverflow > 0 ? { top: PILL_TOP + modelTreeOverflow } : undefined}
      >
        <AnimatePresence>
          {/* En Prévisualisation, la pilule reste démontée tant que les deux panneaux existent
              (elle EST devenue le panneau du haut) ; elle remonte (sans fond, cf. .morphing) dès
              que la fusion inverse démarre, jusqu'à avoir repris sa forme. */}
          {(!previewActive || !previewPanelsBorn || previewMorphPhase === 'reverse') && (
            <motion.div
              data-apex-tooltip="Catégories de réglages de découpe (qualité, solidité, vitesse…) : cliquez une icône pour ouvrir ses paramètres."
              className={clsx(styles.categoriesToolbar, {
                [styles.morphing]: morphPhase !== null || previewMorphPhase !== null,
                // Menu ouvert : la barre est le haut du panneau de réglages (cf. .attached).
                [styles.attached]: menuOpen,
              })}
              onWheel={onWheel}
              // La pilule elle-même (sa forme de verre) ne s'estompe JAMAIS autour d'un morph de
              // Modélisation : c'est elle que ModelingSidebar reprend à l'identique pour la
              // déformer (même commit, cf. Index.tsx). Au retour d'un morph de sortie
              // (wasArrivingFromModeling), elle est donc déjà opaque dès son montage : ModelingSidebar
              // vient de prendre exactement sa forme.
              initial={wasArrivingFromModeling ? false : { opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{
                opacity: { duration: 0.9, ease: 'linear' },
                x: { duration: 0.9, ease: 'easeInOut' },
              }}
            >
              {/* Seules les icônes suivent l'espace : cascade de disparition dès le clic vers
                  Modélisation (leavingToModeling) ou vers Prévisualisation (enteringPreview),
                  ~900ms avant que la pilule ne soit reprise par ModelingSidebar ou ne commence à
                  s'étirer en panneaux (tous deux sous le rideau, à `onCovered`) ; cascade
                  d'apparition au retour d'un morph de sortie (wasArrivingFromModeling), une fois la
                  déformation terminée. Hors de ces cas, `animate="visible"` sans délai, comme un
                  menu statique normal. */}
              <SlicingLockOverlay silent />
              <FadeScroller ref={toolbarRef} className={styles.categoriesScroll}>
              <motion.div
                variants={pillIconsContainerVariants}
                // Pendant la déformation inverse (Prévisualisation → Préparation), les icônes
                // restent masquées et n'apparaissent en cascade qu'une fois la pilule reformée.
                initial={wasArrivingFromModeling || previewMorphPhase === 'reverse' ? 'hidden' : false}
                animate={leavingToModeling || enteringPreview || previewMorphPhase === 'reverse' ? 'hidden' : 'visible'}
                style={{ display: 'contents' }}
              >
                {CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat.id;
                  return (
                    <CustomTooltip
                      key={cat.id}
                      content={cat.label}
                      description={cat.description}
                    >
                      <motion.button
                        ref={(el) => { iconRefs.current[cat.id] = el; }}
                        variants={pillIconVariants}
                        className={clsx(styles.categoryButton, {
                          [styles.active]: isActive,
                        })}
                        onClick={() => onCategoryClick(cat)}
                      >
                        <span className={styles.categoryLabel}>{cat.label}</span>
                      </motion.button>
                    </CustomTooltip>
                  );
                })}
              </motion.div>
              </FadeScroller>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
  );
};

interface PreviewPanelsProps {
  space: PreviewSpace;
  leavingToModeling: boolean;
  wasInitialPreviewActive: boolean;
  previewUpperContent?: React.ReactNode;
  previewLowerHeader?: React.ReactNode;
  previewLowerContent?: React.ReactNode;
  previewBelowContent?: React.ReactNode;
}

/**
 * Panneau de Prévisualisation, collé au bord gauche de la fenêtre : un seul verre (`previewPanelUpper`) dont la
 * partie haute porte les onglets (légende / édition) et la partie basse, calque sans fond (`previewPanelLower`),
 * les infos G-code et la vitesse ; puis la carte de conversion, sous le panneau.
 */
export const PreviewPanels: React.FC<PreviewPanelsProps> = ({
  space, leavingToModeling, wasInitialPreviewActive, previewUpperContent, previewLowerHeader, previewLowerContent, previewBelowContent,
}) => {
  const { previewActive, previewPanelsBorn, previewMorphPhase, tab, editionLayout, tabMorph, lowerKey, lowerRef } = space;
  return (
    <>
      {previewActive && previewPanelsBorn && (
        <React.Fragment key="preview-panels">
          <div
            data-scroll-edge
            data-apex-tooltip="Panneau de l'espace Prévisualisation : onglets Coloration, Édition et Fonction pour analyser et modifier le G-code affiché."
            className={clsx(styles.previewPanelUpper, {
              [styles.morphing]: previewMorphPhase === 'reverse' || tabMorph === 'absorb' || tabMorph === 'release',
              [styles.previewPanelUpperExpanded]: editionLayout,
            })}
          >
            {/* Le contenu s'efface dès le clic vers Modélisation : seule la forme du panneau est
                reprise par ModelingSidebar. */}
            {previewUpperContent && (
              <motion.div
                className={clsx(styles.previewPanelBody, {
                  // Le contenu de l'onglet n'apparaît qu'une fois le panneau à sa forme finale.
                  [styles.previewPanelBodyWaiting]: tabMorph !== null || (tab === 'edition') !== editionLayout,
                })}
                animate={{ opacity: leavingToModeling ? 0 : 1 }}
                transition={{ duration: ELEMENTS_FADE_MS / 1000, ease: 'easeInOut' }}
              >
                {previewUpperContent}
              </motion.div>
            )}
          </div>
          {/* Partie basse : démontée à l'onglet Édition (la partie haute prend toute la hauteur), puis
              remontée (ses éléments réapparaissent en cascade) au retour à Coloration. */}
          {(!editionLayout || tabMorph === 'cascade' || tabMorph === 'absorb') && (
            <motion.div
              key={`lower-${lowerKey}`}
              ref={lowerRef}
              data-apex-tooltip="Panneau d'informations du G-code affiché : légende et réglages d'affichage du tracé."
              className={clsx(styles.previewPanelLower, {
                [styles.morphing]: previewMorphPhase === 'reverse' || tabMorph === 'absorb',
              })}
              initial={wasInitialPreviewActive && lowerKey === 0 ? { opacity: 0 } : false}
              animate={{
                opacity: leavingToModeling ? 0 : 1,
                transition: { duration: ELEMENTS_FADE_MS / 1000, ease: 'easeInOut' },
              }}
            >
              {previewLowerHeader && <div className={styles.previewPanelHeader} data-cascade="header">{previewLowerHeader}</div>}
              {previewLowerContent && <div className={styles.previewPanelFooter} data-cascade="footer">{previewLowerContent}</div>}
            </motion.div>
          )}
          {/* Opacité seule (jamais de transform) : le contenu est en `position: fixed`. */}
          {previewBelowContent && (
            <motion.div
              className={clsx(styles.previewBelow, { [styles.morphing]: previewMorphPhase === 'reverse' })}
              animate={{ opacity: leavingToModeling ? 0 : 1 }}
              transition={{ duration: ELEMENTS_FADE_MS / 1000, ease: 'easeInOut' }}
            >
              {previewBelowContent}
            </motion.div>
          )}
        </React.Fragment>
      )}
    </>
  );
};

interface CategoryMenuProps {
  /** Joue l'entrée séquentielle ci-dessus ; faux au retour d'un morphing (le verre animé tient lieu d'entrée). */
  animateIn: boolean;
  activeCatData: CategoryItem | undefined;
  previewActive: boolean;
  menuContainerRef: React.RefObject<HTMLDivElement | null>;
  morphPhase: MorphPhase;
  modelTreeOverflow: number;
  contentRef: React.RefObject<HTMLDivElement | null>;
  thumb: ScrollThumb;
  patternContentRef: React.RefObject<HTMLDivElement | null>;
  patternThumb: ScrollThumb;
  isPatternPopupOpen: boolean;
  setIsPatternPopupOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

/** Menu détaillé d'une catégorie (réglages du moteur) et sa fenêtre de motifs. */
export const CategoryMenu: React.FC<CategoryMenuProps> = ({
  animateIn, activeCatData, previewActive, menuContainerRef, morphPhase, modelTreeOverflow, contentRef, thumb,
  patternContentRef, patternThumb, isPatternPopupOpen, setIsPatternPopupOpen,
}) => (
      <AnimatePresence>
        {activeCatData && !activeCatData.disabled && !previewActive && (
          <>
            {/* Toujours ouvert/fermé par un morphing : pas d'animation d'entrée ni de sortie
                propre, le verre animé en tient lieu (.morphing masque le fond de ce panneau et
                estompe son contenu pendant ce temps). */}
            <motion.div
              ref={menuContainerRef}
              className={clsx(styles.fusionMenuContainer, {
                [styles.morphing]: morphPhase !== null,
              })}
              // Le menu suit la pilule quand l'arborescence des modèles / la carte Filament la repoussent.
              style={modelTreeOverflow > 0 ? { top: PILL_TOP + modelTreeOverflow + MENU_OFFSET_Y } : undefined}
              variants={menuEnterVariants}
              initial={animateIn && morphPhase === null ? 'hidden' : false}
              animate="shown"
              exit={{ opacity: 0, transition: { duration: 0 } }}
            >
              <SlicingLockOverlay />
              <div
                ref={contentRef}
                className={styles.fusionMenuContent}
                onScroll={thumb.handleScroll}
              >
                <CategorySections sections={activeCatData.sections} onOpenPatterns={() => setIsPatternPopupOpen((open) => !open)} />
              </div>

              {thumb.hasScroll && (
                <div 
                  className={clsx(styles.externalScrollThumb, { [styles.dragging]: thumb.isDragging })}
                  onMouseDown={thumb.handleMouseDown}
                  style={{
                    height: `${thumb.thumbHeight}px`,
                    top: `${thumb.thumbTop}px`
                  }}
                />
              )}

              {/* Portée des réglages, comme « Global / Objets » d'OrcaSlicer. Bloc de verre indépendant, sous le
                  panneau. Les réglages par objet n'existent pas encore côté moteur : « Par objet » est visible
                  mais inactif. */}
              <motion.div variants={menuItemEnterVariants} className={styles.scopeSwitch}>
                <SettingsScope />
              </motion.div>
            </motion.div>

            {/* Pattern popup window next to the menu */}
            <AnimatePresence>
              {isPatternPopupOpen && (
                <PatternPopup contentRef={patternContentRef} thumb={patternThumb} onClose={() => setIsPatternPopupOpen(false)} />
              )}
            </AnimatePresence>
          </>
        )}
      </AnimatePresence>
);
