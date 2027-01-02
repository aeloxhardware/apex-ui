/** Arêtes du modèle tracées en noir (bouton du cube de vue) : au choix de l'utilisateur, désactivé par défaut. */
import { boolPref } from './boolPref';

export const { get: areModelEdgesShown, set: setModelEdges, use: useModelEdges } = boolPref('apex-model-edges');

export const toggleModelEdges = () => setModelEdges(!areModelEdgesShown());
