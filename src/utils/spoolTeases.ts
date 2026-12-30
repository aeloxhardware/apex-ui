/**
 * Messages de l'infobulle d'une bobine sortie de l'AMS : 111 en tout (demande de l'utilisateur, 2026-12-28), un toutes les
 * 4 s. Tutoiement, aucun accord en genre avec la personne qui lit, et 120 caractères au plus hors phrases de
 * l'utilisateur : au-delà, 4 s ne suffisent plus à les lire.
 */

/** Espaces insécables devant « ? ! : ; » et dans les guillemets : aucun signe seul en début de ligne. */
export const keepPunctuation = (text: string): string => text.replace(/ (?=[?!:;»])|(?<=«) /g, '\u00a0');

const MMU_TEASE = keepPunctuation(
  "Sortir la bobine du MMU n'est pas une bonne idée : l'imprimante ne pourra plus l'utiliser et ton objet va se composer d'O₂ au lieu de PLA. Ou plutôt de CO₂, avec l'état de l'atmosphère en ce moment.",
);

/** Temps d'affichage : 4 s, et 6 s pour la phrase sur le MMU, bien plus longue (demande de l'utilisateur, 2026-12-28). */
export const teaseDurationMs = (text: string): number => (text === MMU_TEASE ? 6000 : 4000);

/** Tirés au hasard dès le premier (demande de l'utilisateur, 2026-12-28). */
export const SPOOL_TEASES = [
  // Phrases de l'utilisateur
  "Je sais que tu as vraiment envie d'avoir cette bobine, mais ce n'est qu'une représentation virtuelle. Tu ferais mieux de la reposer.",
  MMU_TEASE,
  "Remets ça où tu l'as trouvé. Ça vaudra mieux pour toi et pour le filament.",

  // La bobine et ses voisines
  'Elle était bien, au chaud, à côté de ses copines. Et toi, tu arrives.',
  "Si tu cherches où la poser, il y a justement un emplacement vide dans l'AMS. Quel heureux hasard.",
  'Je ne voudrais pas te mettre la pression, mais les autres bobines nous regardent.',
  "Son emplacement est encore tiède. Il n'est pas trop tard.",
  "Elle avait dit qu'elle sortait cinq minutes. Ça commence à faire long.",
  "Silence gêné dans l'AMS.",
  "Il y a un trou dans l'AMS et une bobine dans ta main. Je pose ça là. Fais pareil.",
  "Elle a un côté collant, mais ce n'est pas une raison pour t'y attacher.",
  'Elle fond vers 200 °C. Toi, tu as fondu tout de suite.',
  "Peu importe sa couleur : elle va très bien avec l'AMS.",
  "Tu peux même choisir sa place en la reposant. C'est cadeau.",
  "Le bouton de la souris se relâche au-dessus de l'AMS. C'est tout le secret.",

  // Le filament
  "Attention, le filament prend l'humidité. Enfin, pas celui-ci : il n'existe pas. Mais c'est une question de principe.",
  'Si tu fais un nœud dans le filament, je ne te connais plus.',
  'Sortir sans son sachet déshydratant, par ce temps ? Elle va attraper des bulles.',
  "Ne perds pas le fil. Surtout qu'il y en a 330 mètres.",
  "L'imprimante a perdu le fil. C'est toi qui l'as.",
  "Tout ça ne tient qu'à un fil. Littéralement.",
  'De fil en aiguille, tu vas finir par la lâcher.',
  'Ton plan est cousu de fil blanc, quelle que soit la couleur de la bobine.',
  "Donner du fil à retordre à ton imprimante : c'est fait. La suite ?",
  'Tu files un mauvais coton. Un bon PLA, mais un mauvais coton.',
  'Le PLA est biodégradable. Ma patience aussi.',
  "Le PLA vient de l'amidon de maïs. Ce n'est pas une raison pour en faire du pop-corn.",
  "Une bobine, ça s'enroule, ça se déroule, mais ça ne s'enlève pas.",

  // L'imprimante
  "Tu comptes la garder longtemps en l'air comme ça ? Je demande pour l'imprimante.",
  "Pour chaque seconde passée hors de l'AMS, une buse se bouche quelque part.",
  "L'imprimante vient de compter ses bobines. Deux fois. Il en manque une.",
  "L'imprimante fait semblant de n'avoir rien vu. Profites-en pour la reposer.",
  "La buse chauffe et n'a rien à se mettre sous la dent. Tu imagines l'ambiance.",
  "L'extrudeur fait le geste dans le vide, en attendant. C'est triste à voir.",
  "Elle ne mord pas. L'extrudeur, si.",
  "Le ventilateur a soufflé. C'était un soupir.",
  "L'axe Z est au plus bas depuis que tu l'as prise.",
  "Les axes X et Y ne vont jamais dans le même sens, mais là, ils sont d'accord : repose-la.",
  'Le plateau chauffant trouve que tu jettes un froid.',
  "Le capteur de fin de filament ne s'en remet pas. Fais un geste.",
  'Les moteurs pas à pas te le demandent : reviens sur tes pas.',
  'Les courroies sont tendues. Tout le monde est tendu, en fait.',
  "La caméra de l'imprimante a tout filmé. En accéléré, c'est encore pire.",
  "Même la tour de purge trouve que c'est du gâchis.",
  "Ton imprimante t'aurait bien écrit, mais tu lui as pris son encre.",
  "On ne joue pas avec la nourriture. Encore moins avec celle de l'imprimante.",

  // L'impression
  "Félicitations, tu viens d'inventer l'impression 3D sans filament.",
  'La dernière personne à avoir fait ça a imprimé un très beau bloc de rien du tout.',
  'Si seulement la première couche accrochait aussi bien que toi.',
  'Tu es en plein porte-à-faux, et je ne vois aucun support.',
  "J'ai découpé la situation en couches. Il y a un problème dès la première.",
  "Temps restant estimé avant la bêtise : moins d'une minute.",
  'Filament nécessaire : 12 g. Filament disponible : voir ta main.',
  "Remplissage de l'AMS : en baisse. Remplissage de ta main : 100 %.",
  "Imprimer, c'est déposer. Alors dépose.",
  "Tu voulais faire forte impression ? C'est réussi. Maintenant, repose-la.",
  'Ma première impression de toi était pourtant bonne.',
  "Un objet en trois dimensions, c'est bien. Un objet en trois morceaux, moins.",
  'À ce rythme, ton objet sera prêt quand les poules auront des dents. Imprimées en 3D.',
  'Pendant ce temps, quelque part, un objet attend de ne plus être un fichier.',
  'Pour changer de filament, un clic suffisait. Mais tu préfères le sport, je comprends.',

  // La chute
  'Un kilo de pixels, ça finit par peser au bout du bras. Repose-la.',
  'La gravité est activée dans ce logiciel. Je dis ça, je ne dis rien.',
  "Si tu la lâches, ce n'est pas moi qui ramasse.",
  'Vise bien. Ou mieux : ne vise pas.',
  "Le plateau est fait pour recevoir des impressions, pas des bobines. Au cas où l'idée te viendrait.",
  'Newton a eu une pomme. Toi, tu vas avoir une bobine.',
  'Tout ce qui monte redescend. Parfois en explosant.',
  'Au bord de la fenêtre, il y a une explosion. Simple information touristique.',
  'Règle des trois secondes : sur le plateau, elle est encore bonne. Après, elle disparaît.',
  "Elle roule mieux que tu ne le crois. Ne l'encourage pas.",
  "Elle n'a pas de parachute. Je préfère le dire avant.",
  "Le lancer de bobine n'est toujours pas une discipline olympique.",
  'Beau geste, belle amplitude. Note du jury : repose-la.',
  "Atterrissage prévu dans l'AMS. Merci de relever ta tablette et de redresser ton siège.",
  'Météo du jour : risque de chute de bobine en fin de trajectoire.',
  "Je vois deux possibilités : l'AMS ou le drame.",

  // L'enquête
  "Non, tu ne peux pas la glisser dans ta poche. J'ai vérifié.",
  'Pose cette bobine doucement et garde les mains bien en vue.',
  'Tu as le droit de garder le silence. Pas la bobine.',
  'Avis de recherche : une bobine, ronde, vue pour la dernière fois au bout de ta souris.',
  'Nous ne négocions pas avec les preneurs de bobines.',
  "J'ai prévenu l'assurance. Elle a ri, puis elle a raccroché.",
  'Je ne juge pas. Je prends des notes.',
  'Merci de ne pas toucher aux œuvres exposées.',
  'Toute bobine cassée est considérée comme vendue.',
  "Retours acceptés sans justificatif, directement dans l'AMS.",

  // Le logiciel qui parle
  "J'ai 111 messages en réserve, soit plus de sept minutes. Tu veux vraiment tous les lire ?",
  'Ce message va changer dans quatre secondes. Mon avis, non.',
  "Cette infobulle te suivra partout. Il n'y a qu'un endroit où elle s'arrête : l'AMS.",
  "Si ce message existe, c'est que tu n'es pas la première personne à essayer.",
  'Je ne suis pas en colère. Je suis un logiciel. Mais quand même.',
  'Ctrl+Z annule beaucoup de choses. Pas ce que je viens de voir.',
  "On m'a programmé pour rester poli. Alors : s'il te plaît.",
  'À trois, tu la reposes. Un. Deux. Deux et demi…',
  "Ceci est un message automatique. L'inquiétude, elle, est sincère.",
  'Tu lis les infobulles, maintenant ? Il aura fallu une bobine.',
  "Erreur 404 : la bobine demandée n'est plus à son emplacement.",
  "Faites demi-tour dès que possible. Destination : l'AMS.",

  // Les classiques
  "Ceci n'est pas un frisbee. Ce n'est pas une bobine non plus, d'ailleurs : c'est une image de bobine.",
  "Être ou ne pas être dans l'AMS ? Être. Clairement, être.",
  "Un seul être vous manque, et l'AMS est dépeuplé.",
  "Un petit pas pour toi, un grand vide pour l'AMS.",
  'Houston, nous avons une bobine.',
  "Loin de l'AMS, personne ne t'entend imprimer.",
  'Vous ne passerez pas ! Bon. Elle est passée.',
  "C'est l'histoire d'une bobine qui sort d'un AMS. Attention à la chute.",
  'Repose la bobine, et on en reparle à tête reposée.',
  'Si tu voyais ta bobine en ce moment. Je parle de ta tête.',
  "Ta souris fatigue. Elle n'a pas signé pour du transport de marchandises.",
  'Ton tapis de souris a une fin. Cette blague aussi.',
].map(keepPunctuation);
