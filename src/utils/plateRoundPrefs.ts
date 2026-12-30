/** Arrondi des touches autour du plateau (Paramètres › Affichage) : au choix de l'utilisateur, droites par défaut. */
import { boolPref } from './boolPref';

export const { set: setPlateRound, use: usePlateRound } = boolPref('apex-plate-round');
