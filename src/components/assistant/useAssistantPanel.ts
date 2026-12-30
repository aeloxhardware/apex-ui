import { useRef, useState } from 'react';
import { useAssistant, type AssistantControls } from '@/hooks/useAssistant';
import { confirmUnloadPref, unloadOnClosePref } from '@/utils/assistantPrefs';
import { useAssistantRecovery } from './useAssistantRecovery';

export interface AssistantPanel {
  assistant: AssistantControls;
  open: boolean;
  /** Demande de confirmation du déchargement affichée (réglage « confirmer avant de décharger »). */
  confirming: boolean;
  /** Clic sur la sphère : ouvre (et charge les modèles au premier clic), ou ferme selon les réglages. */
  toggle: () => void;
  /** Ferme en déchargeant les modèles. */
  unload: () => void;
  /** Ferme en gardant les modèles en mémoire (l'écoute est alors mise en pause). */
  keepLoaded: () => void;
  /** En panne et sur le point d'être rechargé. */
  recovering?: boolean;
}

/**
 * Cycle de vie de l'Assistant dans l'application (décisions de l'utilisateur, 2026-11-29) :
 *  - les modèles ne se chargent qu'au clic sur l'Assistant ;
 *  - à la fermeture, ils sont déchargés (réglage activé par défaut), avec une confirmation si ce second réglage est actif ;
 *  - si on les garde en mémoire, l'écoute du micro est mise en pause tant que l'Assistant est fermé.
 */
export function useAssistantPanel(): AssistantPanel {
  const assistant = useAssistant();
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const pausedByClose = useRef(false);
  const { phase, mic } = assistant.state;

  const openPanel = () => {
    setOpen(true);
    if (phase === 'off' || phase === 'error') void assistant.start();
    else if (pausedByClose.current) {
      pausedByClose.current = false;
      assistant.resume();
    }
  };

  const keepLoaded = () => {
    setOpen(false);
    setConfirming(false);
    if (phase === 'ready' && !mic.paused) {
      pausedByClose.current = true;
      assistant.pause();
    }
  };

  const unload = () => {
    setOpen(false);
    setConfirming(false);
    pausedByClose.current = false;
    void assistant.stop();
  };

  const requestClose = () => {
    if (!unloadOnClosePref.get() || phase === 'off') keepLoaded();
    else if (confirmUnloadPref.get()) setConfirming(true);
    else unload();
  };

  const toggle = () => {
    if (confirming)
      setConfirming(false); // un clic sur la sphère annule la demande : on reste dans l'Assistant
    else if (open) requestClose();
    else openPanel();
  };

  const recovering = useAssistantRecovery(assistant, open);

  return { assistant, open, confirming, toggle, unload, keepLoaded, recovering };
}
