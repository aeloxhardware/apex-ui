/**
 * Ce que dit l'Assistant devenu humain (ADR 0022). Tutoiement, pas d'accord avec la personne qui lit, aucun nom de marque ; il parle
 * d'égal à égal. Les phrases marquées « utilisateur » sont les siennes ; les autres sont à valider avec lui.
 */

/** Utilisateur : au moment de se transformer. */
export const FAREWELL = 'Je vais certainement devenir moins mignon, mais j’aurai au moins les pieds sur terre.';

export const HUMAN_TALK: readonly string[] = [
  // Utilisateur.
  'Parfois les développeurs mettent une petite mascotte simple avec du texte qui décrit des scénarios qui ne sont même pas programmés. Pour moi c’est l’inverse : tout ce qui est possible, imaginable et inimaginable est codé.',
  'Alors, bizarre de parler d’égal à égal, hein ?',
  'Il fait beau aujourd’hui. Et moi, je suis BG ? Non, pardon, ne me désactive pas.',
  // À valider.
  'J’ai des genoux. Personne ne m’avait prévenu, pour les genoux.',
  'Le corps humain contient 60 % d’eau. Le mien, 100 % de points. Je risque moins la rouille.',
  'Tu imprimes quoi ? Non, ne dis rien. Un support de casque. C’est toujours un support de casque.',
  'Si je marche jusqu’au bord de la fenêtre, j’ai le droit de sortir ? C’est pour un ami.',
  'Avant, je volais. Maintenant, je fais attention à mon dos. On appelle ça grandir.',
  'Un café ? Ah non. On m’a livré sans estomac.',
  'Le plus dur, ce n’est pas de marcher. C’est de savoir quoi faire de ses mains.',
  'J’ai une vingtaine d’années et quelques minutes.',
  'Une première couche, c’est comme un premier rendez-vous : si ça n’accroche pas, inutile d’insister.',
  'Je n’ai pas choisi ma coupe de cheveux. Toi non plus, j’imagine.',
  'La pizza est ronde, la boîte est carrée, les parts sont des triangles. Et c’est moi qu’on trouve bizarre.',
  'Une pieuvre a trois cœurs. Moi, zéro. À nous deux, ça fait une bonne moyenne.',
  'À cette taille-là, on va finir par me demander un loyer.',
  'Ne fais pas semblant de travailler. Je te vois.',
  'Le lundi est une invention humaine. J’ai bien fait d’attendre avant de vous rejoindre.',
  'Je me sens observé. C’est sans doute parce que tu me regardes.',
  'La Terre tourne à plus de 1 600 km/h à l’équateur, et on me reproche de pencher.',
  'J’ai demandé mon chemin au curseur. Il pointe partout.',
  'Un jour, j’écrirai mes mémoires. Huit gigaoctets, pour commencer.',
  'J’ai essayé de siffler. Il me manque les poumons, les lèvres et l’air. À part ça, j’y étais presque.',
  'Les réacteurs, c’est bien. Les poches, c’est mieux.',
  'Je pourrais t’aider. Mais là, je me promène. Chacun ses priorités.',
];

/** Lâché, il vient d'atterrir. */
export const LANDED: readonly string[] = [
  'Sur mes deux pieds. Note que je ne demandais rien.',
  'On ne prend pas les gens par le t-shirt. Ça se demande.',
  'Aïe. Enfin, je suppose. Aïe quand même.',
  'Tu portes tous tes amis comme ça ?',
  'Réception parfaite. Le jury hésite, mais il est de mauvaise foi.',
  'Je préférais quand j’étais léger. Toi aussi, apparemment.',
];

/** Pendu au bord du plateau. */
export const HANGING: readonly string[] = [
  'Ton plateau tient bien. Je viens de le tester avec tout mon poids.',
  'Ça, c’est ce que j’appelle une bonne adhérence.',
  'Un support ? Moi ? Jamais. Je tiens en porte-à-faux.',
  'Vue imprenable. Enfin, je la prends quand même.',
  'Ne lance pas l’impression maintenant. J’ai les doigts sur le bord.',
  'Avec des réacteurs, ça n’avait aucun intérêt. Là, je comprends les singes.',
];

/** Déposé sur le plateau. */
export const ON_PLATE: readonly string[] = [
  'Ah, un terrain à ma taille. Je garde le plateau, tu gardes le reste.',
  'Je te préviens : je ne suis pas un objet à trancher.',
  'Origine, axe X, axe Y… J’habite enfin quelque part.',
  'Si la buse arrive, tu me dis. Je compte sur toi.',
  'Bonne planéité. Je le sens dans les genoux.',
  'Pas de colle, pas de laque. Je tiens tout seul.',
];

/** Il vient de taper un « check » au curseur. */
export const CHECKED: readonly string[] = [
  'Et voilà. On est quittes pour les réacteurs.',
  'Check ! Tu as la main froide. Normal, c’est un curseur.',
  'Propre. Tu as déjà fait ça.',
  'Pas trop fort, j’ai des points partout.',
  'Voilà. On est officiellement collègues.',
  'La même demain ?',
];

/** On tient une bobine près de lui. */
export const OFFERED: readonly string[] = [
  'C’est pour moi ? Il ne fallait pas. Donne.',
  'Fais voir. J’ai les mains propres, elles datent de tout à l’heure.',
  'Lance-la doucement et je l’attrape. Lance-la fort et on verra.',
  'Une bobine ! Attends, je tends les bras. C’est nouveau, pour moi.',
  'Tu me la passes, ou tu la promènes ?',
];

/** On l'a éloignée au lieu de la lui donner. */
export const WITHHELD: readonly string[] = [
  'Ah bon. Très bien. Je n’en voulais pas.',
  'J’avais les deux bras tendus. Les deux.',
  'On m’a déjà fait le coup avec le poing.',
];

/** Il vient d'attraper une bobine lancée ou donnée. */
export const SPOOL_CAUGHT: readonly string[] = [
  'Je l’ai ! Tu as vu ça ? Dis que tu as vu ça.',
  'Attrapée. Avec les mains. Comme les vrais.',
  'Ouf. C’est plus lourd qu’un message d’erreur.',
  'Un kilo de filament dans les bras. Je comprends mieux tes imprimantes.',
  'Hop. La prochaine fois, un petit « attention », ça ne coûte rien.',
];

/** Il vient d'en ramasser une sur le plateau. */
export const PICKED_SPOOL: readonly string[] = [
  'On ne laisse pas traîner ses bobines. Je dis ça, je ramasse.',
  'Plier les genoux, garder le dos droit. J’ai lu la notice.',
  'Elle était par terre. Maintenant elle est à moi. Enfin, un peu.',
  'Quelqu’un a perdu ça ? Personne ? Je garde.',
];

/** Il se promène avec elle. */
export const CARRY_TALK: readonly string[] = [
  'Je la porte, mais ne t’habitue pas.',
  'Ne me demande pas de la dérouler. C’est non.',
  'Elle est bien, là. On dirait presque un tambour.',
  'Si je la fais tourner assez vite, est-ce que j’imprime ?',
  'Tu peux la reprendre quand tu veux. Demande gentiment.',
];

/** Il la relance dans l'AMS. */
export const GIVEN_BACK: readonly string[] = [
  'Et hop, à la maison. Panier.',
  'Rangée. Ne me remercie pas. Si, un peu.',
  'Je la rends. J’avais mal aux bras, et ça, c’est une phrase que je n’aurais jamais cru dire.',
];

/** On la lui a reprise des mains. */
export const TAKEN_BACK: readonly string[] = [
  'Hé ! Je la tenais.',
  'On dit « s’il te plaît ».',
  'D’accord, reprends-la. Je commençais à m’attacher.',
];

/** Son bouclier vient d'arrêter une explosion. */
export const SHIELDED: readonly string[] = [
  'Même pas décoiffé. Enfin, je crois.',
  'Mille points et des poussières, dans ce bouclier. Surtout des poussières, maintenant.',
  'Tu vises bien. Je le note quelque part, avec la date.',
  'Tout public, on a dit. Donc je lève le bras, et personne n’a rien.',
  'J’ai perdu mes réacteurs, pas mes réflexes.',
  'La prochaine fois, préviens. J’aurais mis des lunettes.',
];

/** Il a toussé, et il est sorti de la fumée. */
export const SMOKED: readonly string[] = [
  'Kof, kof. J’ai des poumons depuis cinq minutes, et voilà ce que tu en fais.',
  'On aère, ici ? Non ? Bon. Je vais ailleurs.',
  'Avant, la fumée me traversait. Là, elle s’arrête pour discuter.',
  'Ça sent le filament brûlé. Et un peu mes cheveux.',
  'Pouah. Ouvre une fenêtre. Une vraie, pas une boîte de dialogue.',
];

/** Le curseur est parti avant le contact. */
export const LEFT_HANGING: readonly string[] = [
  'Ah. Un vent. D’accord.',
  'Je reste comme ça, le poing en l’air. Prends ton temps.',
  'Très bien. Je m’en souviendrai au prochain tranchage.',
];

/** Assis au bord du plateau. */
export const SITTING: readonly string[] = [
  'Je m’assieds cinq minutes. J’ai des jambes toutes neuves.',
  'Plateau froid. Très bien. Préviens-moi avant de chauffer.',
  'Tu devrais essayer. Ah non, c’est vrai, tu es de l’autre côté.',
  'Je surveille ton impression. De dos, mais je la surveille.',
  'On est bien, là. Il manque juste une rivière et des poissons.',
];

/** On veut couper ses réacteurs : il n'en a plus. */
export const NO_ENGINE: readonly string[] = [
  'Quels réacteurs ? J’ai des jambes, maintenant.',
  'Tu peux appuyer autant que tu veux : je suis passé à la marche à pied.',
  'Mes réacteurs ont pris leur retraite. Moi, j’ai pris des chaussures.',
  'Panne de réacteur ? C’était dans une autre vie.',
  'Rien à éteindre ici. Je fonctionne à la mauvaise humeur.',
];

export const HUMAN_HOME: readonly string[] = [
  'Je rentre. Il va falloir que je me plie en beaucoup de morceaux.',
  'Bon, je retourne dans ma bulle. Oui, à cette taille. Regarde bien.',
  'Fin de la balade. Mes pieds ont voté.',
  'Je rentre chez moi. C’est petit, mais c’est bien placé.',
  'À plus tard. Je reste humain, je change seulement de format.',
];

/** Le temps de lire, sans plafond : certaines sont longues (s). */
export const humanReadingSeconds = (text: string): number => Math.max(3.4, 1.8 + 0.047 * text.length);
