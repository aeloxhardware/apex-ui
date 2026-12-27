import React, { useCallback } from 'react';
import { LiquidGlassMorph, GLASS_BLUR_PX, PREVIEW_GLASS_BLUR_PX } from './LiquidGlassMorph';
import { mitosisPath, rectPath, stretchPath } from '@/utils/liquidGlass';
import {
  PANEL_LEFT, PILL_TOP, PILL, previewGeometry, previewMorphStage, tabMorphPathAt, TAB_MORPH_MS,
} from '@/utils/spaceMorphGeometry';
import {
  MENU_OFFSET_Y, MENU_W, MENU_R, MENU_MORPH_MS, PREVIEW_STRETCH_MS, PREVIEW_HOLD_MS, PREVIEW_DIVIDE_MS, PREVIEW_MORPH_MS,
} from './categoriesMotion';
import type { MorphPhase, PreviewSpace } from './categoriesPreviewState';

import { emitApex } from '@/events/apexEvents';
interface CategoryGlassMorphsProps {
  space: PreviewSpace;
  morphPhase: MorphPhase;
  setMorphPhase: (phase: MorphPhase) => void;
  menuContainerRef: React.RefObject<HTMLDivElement | null>;
  modelTreeOverflow: number;
  onSelectCategory: (catId: string | null) => void;
}

/** Verres animés : pilule → panneaux de Prévisualisation, changement d'onglet, ouverture / fermeture du menu. */
export const CategoryGlassMorphs: React.FC<CategoryGlassMorphsProps> = ({
  space, morphPhase, setMorphPhase, menuContainerRef, modelTreeOverflow, onSelectCategory,
}) => {
  const {
    previewMorphPhase, setPreviewMorphPhase, setPreviewActive, setPreviewPanelsBorn, previewActiveRef, tabMorph, setTabMorph,
    setEditionLayout, setLowerKey,
  } = space;
  const menuPathAt = useCallback((t: number, dx: number, dy: number) => {
    // Hauteur réelle du panneau (plafonnée par son max-height), lue sur l'élément monté invisible.
    const menuH = menuContainerRef.current?.getBoundingClientRect().height ?? 0;
    return mitosisPath(PILL, { x: 0, y: MENU_OFFSET_Y, w: MENU_W, h: menuH, r: MENU_R }, t, dx, dy);
  }, []);

  const previewPathAt = useCallback((t: number, dx: number, dy: number) => {
    const { upper, panel } = previewGeometry(window.innerHeight);
    // La scène part du bord de la fenêtre et du haut du panneau (remonté), pas de la pilule.
    const stage = previewMorphStage(window.innerHeight);
    dx += stage.dx;
    dy += stage.dy;
    const ms = t * PREVIEW_MORPH_MS;
    if (ms < PREVIEW_STRETCH_MS) return stretchPath(PILL, upper, ms / PREVIEW_STRETCH_MS, dx, dy);
    if (ms < PREVIEW_STRETCH_MS + PREVIEW_HOLD_MS) return rectPath(upper, dx, dy);
    return stretchPath(upper, panel, (ms - PREVIEW_STRETCH_MS - PREVIEW_HOLD_MS) / PREVIEW_DIVIDE_MS, dx, dy);
  }, []);

  const tabPathAt = useCallback((_t: number, dx: number, dy: number) => tabMorphPathAt(window.innerHeight, dx, dy), []);
  const previewStage = previewMorphStage(window.innerHeight);

  return (
    <>

      {/* Prévisualisation : la pilule s'étire jusqu'au bord de la fenêtre en partie haute du panneau,
          puis celui-ci s'allonge vers le bas jusqu'à sa taille entière ('forward'), ou l'inverse à la
          sortie ('reverse', même timeline jouée à l'envers). Le verre animé part/finit exactement sur la
          géométrie de la pilule et du panneau ci-dessous, qui le remplace une fois l'animation terminée. */}
      {previewMorphPhase && (
        <LiquidGlassMorph
          key={previewMorphPhase}
          left={previewStage.left}
          top={previewStage.top}
          width={previewStage.width}
          height={previewStage.height}
          duration={PREVIEW_MORPH_MS}
          pathAt={previewPathAt}
          reverse={previewMorphPhase === 'reverse'}
          // Le flou passe de celui de la pilule à celui, plus fort, des panneaux de Prévisualisation.
          blur={[GLASS_BLUR_PX, PREVIEW_GLASS_BLUR_PX]}
          onDone={() => {
            if (previewMorphPhase === 'reverse') {
              previewActiveRef.current = false;
              setPreviewActive(false);
              setPreviewPanelsBorn(false);
              // La pilule a repris sa forme : les éléments voisins (ModelStatusBox) peuvent revenir.
              emitApex('apex-preview-morph-done');
            } else {
              setPreviewPanelsBorn(true);
            }
            setPreviewMorphPhase(null);
          }}
        />
      )}

      {/* Changement d'onglet (Coloration ↔ Édition) : le panneau garde sa forme ; le verre tient le fond
          le temps d'une courte pause entre la disparition des éléments de la partie basse et l'apparition
          du nouveau contenu ('absorb'), ou l'inverse ('release'). */}
      {(tabMorph === 'absorb' || tabMorph === 'release') && (
        <LiquidGlassMorph
          key={`tab-${tabMorph}`}
          left={previewStage.left}
          top={previewStage.top}
          width={previewStage.width}
          height={previewStage.height}
          duration={TAB_MORPH_MS}
          pathAt={tabPathAt}
          reverse={tabMorph === 'release'}
          blur={[PREVIEW_GLASS_BLUR_PX, PREVIEW_GLASS_BLUR_PX]}
          onDone={() => {
            if (tabMorph === 'absorb') {
              setEditionLayout(true);
            } else {
              setEditionLayout(false);
              setLowerKey((k) => k + 1);
            }
            setTabMorph(null);
          }}
        />
      )}

      {/* Menu de catégorie : la pilule enfante le panneau (ouverture) ou le réabsorbe (fermeture,
          même timeline jouée à l'envers). */}
      {morphPhase && (
        <LiquidGlassMorph
          key={morphPhase}
          left={PANEL_LEFT}
          top={PILL_TOP + modelTreeOverflow}
          width={MENU_W}
          // Panneau (de hauteur variable, cf. .fusionMenuContainer) + la marge que prend le col en s'étirant avant de se rompre.
          height={MENU_OFFSET_Y + (menuContainerRef.current?.getBoundingClientRect().height ?? 400) + 40}
          duration={MENU_MORPH_MS}
          pathAt={menuPathAt}
          reverse={morphPhase === 'merging'}
          onDone={() => {
            if (morphPhase === 'merging') onSelectCategory(null);
            setMorphPhase(null);
          }}
        />
      )}
    </>
  );
};
