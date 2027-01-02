import type { ReliefShape } from './reliefShape';

/** Outils d'objet de Préparation qui ont un panneau sous la barre d'outils, en plus de Déplacer, Pivoter, Échelle et Couper. */
export type ObjectTool = 'boolean' | 'simplify' | 'measure' | 'assemble' | ReliefTool;

/** Outils qui posent un relief sur une face : texte, dessin SVG, image. */
export type ReliefTool = 'text' | 'svg' | 'displace';

const RELIEF_TOOLS: readonly string[] = ['text', 'svg', 'displace'] satisfies ReliefTool[];
export const isReliefTool = (tool: string): tool is ReliefTool => RELIEF_TOOLS.includes(tool);

export interface ReliefSettings {
  /** `null` : rien à poser (texte vide, pas de fichier). */
  shape: ReliefShape | null;
  /** Hauteur du relief, ou profondeur du creux (mm). */
  depth: number;
  /** Partie du relief enfoncée dans la pièce (mm), pour qu'il tienne sur une face bombée. */
  sink: number;
  engrave: boolean;
  /** Rotation dans le plan de la face (degrés). */
  turn: number;
}
