import { deduced, sheet, type InfillSheet } from './infillGuide';

const tpmsGradual = (surface: string, traits: string): InfillSheet =>
  deduced(
    sheet(
      `Surface ${surface} dont la taille des cellules change progressivement.`,
      `${traits} avec une densité qui suit une direction.`,
      'La surface continue en hauteur ; la maille se resserre le long d’un axe.',
      'Pièces plus chargées d’un côté que de l’autre.',
      'Matière placée là où elle sert, surface sans rupture.',
      'Calcul et G-code lourds ; réalisation propre à Creality Print.',
    ),
  );

/** Motifs courbes, nids d'abeille, surfaces périodiques et treillis. */
export const CURVE_SHEETS: Record<string, InfillSheet> = {
  gyroid: sheet(
    'Vagues continues, coupe d’une surface périodique (gyroïde).',
    'Résistance égale dans toutes les directions.',
    'Les vagues se déforment et changent de sens avec la hauteur.',
    'Pièces chargées dans des directions inconnues, pièces souples, fluides qui doivent circuler.',
    'Isotrope, aucun croisement, peu de déformation (pas de longues droites).',
    'Lent à trancher et à imprimer, G-code très lourd.',
  ),
  honeycomb: sheet(
    'Hexagones, avec des parois doublées là où deux rangées se touchent.',
    'Résistance et rigidité maximales.',
    'Identique à chaque couche.',
    'Pièces mécaniques où la tenue compte plus que le temps.',
    'Très résistant dans le plan et en hauteur.',
    'Très lent, plus de matière, G-code lourd.',
  ),
  '3dhoneycomb': sheet(
    'Vagues anguleuses formant carrés et octogones.',
    'Nid d’abeille qui tient aussi en hauteur.',
    'L’amplitude des vagues varie avec la hauteur, en gardant le contact avec la couche du dessous.',
    'Pièces sollicitées dans les trois directions.',
    'Bonne résistance dans tous les sens, peu de matière.',
    'Très lent, G-code très lourd ; les carrés ouverts du haut doivent être pontés.',
  ),
  hilbertcurve: sheet(
    'Une courbe fractale carrée qui remplit toute la surface.',
    'Effet esthétique, dessus remarquables.',
    'Identique à chaque couche.',
    'Objets décoratifs, surfaces apparentes.',
    'Trajet continu, sans croisement.',
    'Très lent (virages incessants) ; déconseillé pour des pièces structurelles.',
  ),
  archimedeanchords: sheet(
    'Une spirale partant du centre.',
    'Effet esthétique, remplissage creux relié.',
    'Identique à chaque couche.',
    'Dessus décoratifs, pièces rondes.',
    'Courbe continue, G-code sans à-coups.',
    'Faible résistance dans le plan.',
  ),
  octagramspiral: sheet(
    'Spirale en étoile à huit branches.',
    'Décoratif avant tout.',
    'Identique à chaque couche.',
    'Dessus apparents et objets décoratifs.',
    'Motif très reconnaissable.',
    'Peu résistant.',
  ),
  lightning: sheet(
    'Branches fines qui partent des parois, uniquement sous les surfaces à porter.',
    'Le moins de matière possible pour fermer les dessus.',
    'Les branches poussent et se ramifient en montant vers les peaux supérieures.',
    'Figurines, maquettes, prototypes non structurels.',
    'Matière et temps minimaux.',
    'Aucune résistance.',
  ),
  cross: deduced(
    sheet(
      'Courbe fractale faite de croix, d’un seul trait.',
      'Pièces souples et compression régulière.',
      'Identique à chaque couche.',
      'TPU, coussins, semelles (usage connu du motif Cross d’autres trancheurs).',
      'Aucun croisement, souplesse homogène.',
      'Peu rigide, nombreux virages.',
    ),
  ),
  cross3d: deduced(
    sheet(
      'Courbe fractale en croix qui évolue avec la hauteur.',
      'Pièces souples, homogènes aussi en hauteur.',
      'Le dessin change progressivement d’une couche à l’autre.',
      'Mousses imprimées et pièces amortissantes.',
      'Souplesse proche dans les trois directions.',
      'Peu rigide, lent.',
    ),
  ),
  tpmsd: sheet(
    'Coupe de la surface périodique « diamant » de Schwarz.',
    'Résistance élevée et homogène.',
    'Les courbes glissent avec la hauteur et s’inversent.',
    'Pièces mécaniques chargées en tous sens.',
    'Très bonne résistance dans le plan et en hauteur.',
    'Temps et calcul élevés, G-code très lourd.',
  ),
  tpmsfk: sheet(
    'Surface périodique de Fischer-Koch S, proche de l’os spongieux.',
    'Répartir les charges et absorber les chocs.',
    'Les alvéoles se décalent continûment avec la hauteur.',
    'Protections, pièces amortissantes.',
    'Bonne résistance dans tous les sens.',
    'Très long à imprimer, G-code très lourd.',
  ),
  tpms_gradual_g: tpmsGradual('gyroïde', 'Gyroïde'),
  tpms_gradual_d: tpmsGradual('diamant', 'TPMS-D'),
  tpms_gradual_fk: tpmsGradual('Fischer-Koch S', 'TPMS-FK'),
  'lateral-honeycomb': sheet(
    'Lignes parallèles dont l’écart change : les hexagones sont debout, vus de côté.',
    'Pièces très peu denses, comme des ailes.',
    'Les lignes se rapprochent et s’écartent en montant, ce qui dessine les alvéoles.',
    'Aéromodélisme, grandes peaux légères.',
    'Léger et rapide.',
    'Résistance modérée ; un angle limite évite le décollement.',
  ),
  'lateral-lattice': sheet(
    'Deux séries de lignes inclinées en hauteur.',
    'Treillis léger et flexible.',
    'Chaque série se décale dans son sens, selon un angle réglable.',
    'Ailes et pièces légères qui doivent fléchir.',
    'Flexible, rapide, G-code très léger.',
    'Faible résistance en hauteur.',
  ),
  field: deduced(
    sheet(
      'Surface périodique dont la maille s’adapte à l’endroit de la pièce.',
      'Densité variable sans rupture.',
      'Surface continue, plus fine près des parois.',
      'Grandes pièces dont les bords sont les plus sollicités.',
      'Matière placée là où elle sert.',
      'Non documenté pour Creality Print ; schéma indicatif.',
    ),
  ),
};
