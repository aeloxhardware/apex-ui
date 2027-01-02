/**
 * Textes des panneaux d'outils d'objet (booléen, simplifier, mesurer, assembler, reliefs). Rédigés pour la première version, à faire valider
 * par l'utilisateur, comme ceux de Couper (cutTooltips.ts). Bandeau du bas seulement.
 */
import type { CutTip } from './cutTooltips';

export const OBJECT_TOOL_TIPS = {
  boolean: {
    title: 'Opérations booléennes',
    desc: 'Réunit, soustrait ou croise les modèles sélectionnés. Le résultat les remplace ; Ctrl + Z les rend.',
  },
  base: { title: 'Modèle de départ', desc: 'Celui dont les autres sont retirés par une soustraction. Le résultat garde son nom.' },
  simplify: {
    title: 'Simplifier',
    desc: 'Réduit le nombre de triangles des modèles sélectionnés, en commençant par ceux qui changent le moins la forme.',
  },
  keep: {
    title: 'Triangles gardés',
    desc: 'Part des triangles conservée. Le calcul s’arrête avant, si la forme devait s’écarter de plus de 0,2 mm.',
  },
  measure: {
    title: 'Mesurer',
    desc: 'Cliquez deux points sur les modèles. Un sommet proche du pointeur attire le point. Un troisième clic recommence.',
  },
  clear: { title: 'Effacer la mesure', desc: 'Retire les deux points relevés.' },
  gap: {
    title: 'Écart des faces',
    desc: 'Distance entre les plans des deux faces cliquées. Elle n’existe que si ces faces sont parallèles.',
  },
  angle: { title: 'Angle des faces', desc: 'Angle entre les deux faces cliquées : 90° pour une équerre, 180° pour deux faces alignées.' },
  assemble: {
    title: 'Assembler',
    desc: 'Cliquez une face de la pièce à déplacer, puis la face qui doit la recevoir : les deux se touchent, centre contre centre.',
  },
  text: { title: 'Texte en relief', desc: 'Écrivez un texte, puis cliquez la face du modèle qui doit le porter.' },
  svg: {
    title: 'Dessin SVG',
    desc: 'Choisissez un fichier SVG, puis cliquez la face qui doit le porter. S’il a un fond plein, seules ses parties sombres sont prises.',
  },
  displace: {
    title: 'Relief d’après une image',
    desc: 'Choisissez une image, puis cliquez la face qui doit la porter. Plus un point est clair, plus il est haut (ou profond, en creux).',
  },
  mode: { title: 'Relief ou creux', desc: 'En relief, le dessin dépasse de la face. En creux, il est gravé dedans.' },
  size: { title: 'Taille', desc: 'Hauteur du dessin sur la face, en mm. La largeur suit.' },
  depth: { title: 'Épaisseur', desc: 'De combien le dessin dépasse de la face, ou s’y enfonce, en mm.' },
  sink: {
    title: 'Ancrage',
    desc: 'Partie du relief noyée dans la pièce, en mm. À augmenter sur une face bombée, pour que le dessin n’y flotte pas.',
  },
  turn: { title: 'Rotation', desc: 'Tourne le dessin dans le plan de la face.' },
  font: { title: 'Police', desc: 'Police du système avec laquelle le texte est dessiné.' },
  invert: { title: 'Inverser', desc: 'Les parties sombres de l’image deviennent les plus hautes.' },
} satisfies Record<string, CutTip>;
