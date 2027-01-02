/**
 * Textes d'infobulle de l'Assistant (bulle de souris + bandeau du bas : `CustomTooltip`, titre et description).
 * Le texte du cercle lui-même est celui fourni par l'utilisateur. TOUS LES AUTRES sont des propositions « à valider »
 * (règle d'Apex : les textes d'un nouvel élément sont fournis par l'utilisateur, pas inventés) : à corriger dans ce
 * fichier, source unique.
 */
export interface AssistantTip {
  title: string;
  desc: string;
}

export const ASSISTANT_CIRCLE_TIP: AssistantTip = {
  title: 'Assistant',
  desc: "Assistant intelligent d'Apex Studio, qui supporte la discussion vocale et tourne sans réseau directement sur votre ordinateur",
};

// Fournis par l'utilisateur (2026-12-02) : ASSISTANT_NEW_CHAT_TIP.desc, contextTip().desc, ASSISTANT_MIC_PAUSE_TIP.desc.
// Les titres et les autres textes ci-dessous restent des propositions à valider.
export const ASSISTANT_CONVERSATION_TIP =
  'Conversation avec l’Assistant : ce que vous dites, ce qu’il répond à voix haute (titre) et son explication écrite.';

export const ASSISTANT_NEW_CHAT_TIP: AssistantTip = {
  title: 'Nouvelle conversation',
  desc: 'Crée une nouvelle conversation. La conversation précédente sera effacée.',
};

/** Fenêtre (en jetons) sous laquelle la carte graphique est dite peu puissante : le contexte est limité. */
export const ASSISTANT_SMALL_WINDOW = 16384;

const CONTEXT_TIP_TITLE = 'Contexte de la conversation';
const CONTEXT_TIP_BASE =
  'Jauge de contexte. Votre contexte dépend de la qualité de votre carte graphique. Une fois la jauge pleine, l’Assistant n’aura plus de mémoire et devra démarrer une nouvelle conversation.';
const CONTEXT_TIP_LIMITED = ' Économisez votre contexte ! Votre carte graphique est peu puissante et votre contexte est limité.';

/** Infobulle de la jauge : la phrase sur la carte peu puissante s'ajoute si la fenêtre mesurée est sous 16 k jetons (0 = inconnue : rien). */
export const contextTip = (window: number): AssistantTip => ({
  title: CONTEXT_TIP_TITLE,
  desc: window > 0 && window < ASSISTANT_SMALL_WINDOW ? CONTEXT_TIP_BASE + CONTEXT_TIP_LIMITED : CONTEXT_TIP_BASE,
});

/** Invite de la bulle utilisateur qui attend la parole suivante (texte fourni par l'utilisateur, 2026-12-02). */
export const ASSISTANT_PROMPT_TEXT = 'Parlez à l’Assistant...';

/** Invite de la bulle utilisateur quand l'écoute est interrompue (texte fourni par l'utilisateur, 2026-12-02). */
export const ASSISTANT_PROMPT_PAUSED_TEXT = 'Saisie interrompue';

export const ASSISTANT_CONTEXT_FULL_TEXT = 'Contexte épuisé : démarrez une nouvelle conversation.';

export const ASSISTANT_MIC_PAUSE_TIP: AssistantTip = {
  title: 'Mettre l’écoute en pause',
  desc: 'Coupe temporairement l’écoute de l’Assistant tant que vous ne cliquez pas à nouveau. Sachez que l’Assistant n’entend pas la musique et les sons diffusés par votre ordinateur, ce qui vous permet de parler avec de la musique dans les enceintes.',
};

export const ASSISTANT_MIC_RESUME_TIP: AssistantTip = {
  title: 'Reprendre l’écoute',
  desc: 'Écoute interrompue. Cliquer pour continuer.',
};

export const ASSISTANT_RETRY_TIP: AssistantTip = {
  title: 'Réessayer',
  desc: 'Relance le chargement des modèles locaux de l’Assistant.',
};

export const ASSISTANT_UNLOAD_YES_TIP: AssistantTip = {
  title: 'Décharger l’Assistant',
  desc: 'Arrête les modèles et libère la mémoire. Ils seront rechargés au prochain clic sur l’Assistant.',
};

export const ASSISTANT_UNLOAD_NO_TIP: AssistantTip = {
  title: 'Garder l’Assistant en mémoire',
  desc: 'Referme l’espace de l’Assistant sans arrêter les modèles : il répondra tout de suite à la prochaine ouverture.',
};

export const ASSISTANT_UNLOAD_SETTING_TIP: AssistantTip = {
  title: 'Décharger l’Assistant à sa fermeture',
  desc: 'Libère la mémoire vive et la mémoire de la carte graphique quand on referme l’Assistant. Les modèles se rechargent au prochain clic (une vingtaine de secondes). Activé par défaut.',
};

export const ASSISTANT_CONFIRM_SETTING_TIP: AssistantTip = {
  title: 'Confirmer avant de décharger',
  desc: 'Demande confirmation dans l’espace de l’Assistant quand on le ferme alors que le déchargement est activé. Désactivé par défaut.',
};

export const ASSISTANT_CONFIRM_QUESTION = 'Décharger l’Assistant ? Les modèles seront rechargés au prochain clic.';

/** Petit panneau d'avertissement de découpe à côté de l'Assistant. */
export const SLICE_HUD_TIPS = {
  panel: {
    title: 'Avertissement de découpe',
    desc: 'Le plateau dépasse le seuil de sécurité : le tranchage peut être lent. Répondez « oui » ou « non », ou cliquez.',
  },
  confirm: { title: 'Lancer', desc: 'Lance la découpe malgré l’avertissement.' },
  cancel: { title: 'Annuler', desc: 'Ferme l’avertissement sans lancer la découpe.' },
};
