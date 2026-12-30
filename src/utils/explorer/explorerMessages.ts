/** Ce que dit l'Assistant des modèles qu'il examine, et les textes de ses boutons. Les phrases de promenade : `explorerPhrases.ts`. */
import type { FixKind, IssueKind, ModelReport } from './modelReport';

const mm = (v: number) => (v < 10 ? v.toFixed(1).replace('.', ',') : String(Math.round(v)));
const percent = (v: number) => `${Math.floor(v * 100)} %`;
const longest = (r: ModelReport) => `${mm(Math.max(...r.size))} mm`;
const hanging = (r: ModelReport) => `${Math.round(r.overhang * 100)} %`;
const orTurn = (r: ModelReport) => (r.flat ? ', ou une autre pose' : '');

type Line = (r: ModelReport) => string;

/** Plusieurs façons de dire chaque défaut ; une mesure annoncée l'est dans toutes. */
export const ISSUE_TALK: Record<IssueKind, readonly Line[]> = {
  'too-big': [
    (r) => `Cette pièce est trop grande pour l'imprimante. À ${percent(r.fit)} de sa taille, elle passerait.`,
    (r) => `Voir grand, c'est bien. Mais elle ne rentre qu'à ${percent(r.fit)}.`,
    (r) => `J'ai mesuré deux fois : elle dépasse du volume. Il faudrait descendre à ${percent(r.fit)}.`,
    (r) => `Elle est plus grande que l'imprimante. ${percent(r.fit)}, et l'affaire est réglée.`,
    (r) => `Il faudrait pousser les murs, ou la réduire à ${percent(r.fit)}.`,
  ],
  outside: [
    () => 'Elle dépasse du plateau. Le filament aussi finirait à côté.',
    () => 'Un bout de la pièce est hors du plateau. L’imprimante n’ira pas le chercher.',
    () => 'Elle a un pied dans le vide. Ça ne s’imprime pas, le vide.',
    () => 'Presque sur le plateau. Mais « presque », la buse ne connaît pas.',
    () => 'Elle s’éloigne du plateau. Je la ramène ?',
  ],
  floating: [
    () => 'Elle flotte au-dessus du plateau. Moi, j’ai des propulseurs. Pas elle.',
    () => 'Il y a de l’air sous cette pièce. La première couche tomberait dans le vide.',
    () => 'Lévitation détectée. Joli tour, mais ça ne tiendra pas.',
    () => 'Elle ne touche pas le plateau. On la fait atterrir ?',
    () => 'Flotter, c’est mon métier. Le sien, c’est d’être posée.',
  ],
  sunk: [
    () => "Elle s'enfonce dans le plateau. Le bas ne serait pas imprimé.",
    () => 'Une partie est passée sous le plateau. Celle-là, tu ne la reverras pas.',
    () => 'On dirait un iceberg : le dessous est caché, et il ne s’imprimera pas.',
    () => 'Elle a pris racine. Je la remonte à la surface ?',
    () => 'Si c’est voulu, bravo. Sinon, le bas de la pièce va manquer.',
  ],
  tiny: [
    (r) => `${longest(r)} au plus grand : le fichier est peut-être en pouces.`,
    (r) => `${longest(r)}, tout mouillé. Il n'aurait pas été dessiné en pouces ?`,
    (r) => `J'ai failli passer sans la voir. ${longest(r)} : ce sont peut-être des pouces.`,
    (r) => `Mignonne. Mais ${longest(r)}, ça ressemble à une erreur d'unité.`,
  ],
  wobbly: [
    () => 'Elle touche à peine le plateau. Au premier coup de buse, elle bascule.',
    () => 'Très peu d’appui au sol. Je n’ose pas souffler dessus.',
    () => 'Elle tient sur la pointe des pieds. C’est élégant, et ça tombe.',
    () => 'La surface de contact est minuscule. Elle risque de se décoller en route.',
    () => 'Un équilibre digne d’un funambule. La buse, elle, n’a pas ce talent.',
  ],
  overhang: [
    (r) => `${hanging(r)} de sa surface est en surplomb. Il faudra des supports${orTurn(r)}.`,
    (r) => `Beaucoup de vide là-dessous : ${hanging(r)} de surplomb. Prévois des supports${orTurn(r)}.`,
    (r) => `Le filament n'aime pas le vide, et il y en a sous ${hanging(r)} de la surface. Supports${orTurn(r)} ?`,
    (r) => `${hanging(r)} de surplomb. Sans aide, ça finirait en spaghettis. Il faut des supports${orTurn(r)}.`,
  ],
};

export const ALL_GOOD: readonly Line[] = [
  (r) => `${mm(r.size[0])} × ${mm(r.size[2])} × ${mm(r.size[1])} mm, bien posée. Rien à signaler.`,
  () => 'Belle assise, peu de surplombs. Elle sait se tenir, celle-là.',
  () => 'J’ai cherché un défaut. J’ai l’air malin, maintenant.',
  () => 'Rien à redire. Et pourtant, j’adore redire.',
  (r) => `${longest(r)} dans sa plus grande longueur, bien à plat. Tu peux découper.`,
  () => 'Contrôle réussi. Je lui mettrais bien une petite vignette.',
  () => 'Bien posée, bonne taille, pas de surplomb gênant. Un modèle de modèle.',
  () => 'Elle est prête. Toi aussi ?',
  () => 'Rien ne dépasse, rien ne flotte, rien ne penche. Je m’ennuierais presque.',
  () => 'Propre. J’en ai vu, des pièces, et celle-ci tient debout.',
];

/** Conclusion d'un scan. */
export function reportTalk(report: ModelReport, random: () => number = Math.random): string {
  const lines = report.issue ? ISSUE_TALK[report.issue] : ALL_GOOD;
  return lines[Math.floor(random() * lines.length)]?.(report) ?? '';
}

export const FIX_LABELS: Record<FixKind, { label: string; desc: string; done: readonly string[] }> = {
  arrange: {
    label: 'Disposer',
    desc: 'Range tous les modèles sur le plateau. Ctrl+Z pour annuler.',
    done: [
      'Voilà, tout le monde est rangé.',
      'Chacun sa place. On respire.',
      'Rangement terminé. Sans râler.',
      'Tout tient. J’ai poussé un peu.',
    ],
  },
  shrink: {
    label: 'Réduire',
    desc: "Réduit le modèle pour qu'il tienne dans l'imprimante. Ctrl+Z pour annuler.",
    done: [
      'Rétrécie. Elle ne m’en veut pas.',
      'Passée au lavage à chaud.',
      'Plus petite, mais toujours fière.',
      'Elle rentre, maintenant. De justesse.',
    ],
  },
  drop: {
    label: 'Poser sur le plateau',
    desc: 'Ramène le bas du modèle sur le plateau. Ctrl+Z pour annuler.',
    done: ['Atterrissage réussi.', 'Posée. En douceur.', 'Contact avec le sol confirmé.', 'Retour à la bonne altitude : zéro.'],
  },
  inches: {
    label: 'Lire en pouces',
    desc: 'Relit le fichier en pouces : le modèle devient 25,4 fois plus grand. Ctrl+Z pour annuler.',
    done: ['C’est tout de suite plus visible.', 'Fois 25,4. La magie des unités.', 'Ah, voilà. Une vraie pièce.', 'Elle a bien grandi.'],
  },
  'lay-flat': {
    label: 'Poser à plat',
    desc: 'Tourne le modèle sur une face plus stable. Ctrl+Z pour annuler.',
    done: [
      'Bien à plat. On respire.',
      'Là, elle ne bougera plus.',
      'Allongée. Comme un dimanche.',
      'Sur sa meilleure face. Tout le monde en a une.',
    ],
  },
};
export const DISMISS = {
  label: 'Non merci',
  desc: "Garde le modèle tel qu'il est. L'Assistant poursuit sa promenade.",
  done: [
    'Comme tu veux. Je n’ai rien vu.',
    'Très bien. C’est toi qui décides, moi je flotte.',
    'Je note. Et je n’en reparlerai pas. Ou presque pas.',
    'D’accord. Au pire, on en rira ensemble.',
    'Tu as sûrement une idée derrière la tête.',
  ],
};
export const FIX_FAILED = [
  'Je n’ai pas réussi. La pièce est peut-être verrouillée.',
  'Elle résiste. Elle est peut-être verrouillée.',
  'Rien à faire, elle ne bouge pas. Regarde si elle est verrouillée.',
] as const;

export const EXPLORER_TIP = {
  title: 'Assistant en promenade',
  desc: "Maintenez l'Assistant pour le déplacer. Relâchez-le dans sa bulle pour qu'il rentre tout de suite.",
};
