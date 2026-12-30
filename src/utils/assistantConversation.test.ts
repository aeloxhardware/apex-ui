import { describe, expect, it } from 'vitest';
import type { AssistantServerMessage } from './assistantProtocol';
import {
  assistantOrbLook,
  assistantReducer,
  contextPercent,
  awaitingUser,
  assistantListening,
  contextWindow,
  conversationStarted,
  initialAssistantState,
  lastRefusal,
  loadingLabel,
  type AssistantAction,
  type AssistantState,
} from './assistantConversation';

const server = (message: AssistantServerMessage): AssistantAction => ({ kind: 'server', message });
const run = (actions: AssistantAction[], from: AssistantState = initialAssistantState) => actions.reduce(assistantReducer, from);

const READY: AssistantAction[] = [
  { kind: 'start' },
  server({ type: 'hello', protocol: 1 }),
  server({ type: 'status', phase: 'loading_stt', detail: '' }),
  server({ type: 'status', phase: 'ready', detail: '' }),
];

describe('assistantReducer : démarrage', () => {
  it('suit les vraies étapes de chargement jusqu’à « prêt »', () => {
    let s = run([{ kind: 'start' }]);
    expect(s.phase).toBe('starting');
    s = run([server({ type: 'status', phase: 'loading_stt', detail: '' })], s);
    expect(s).toMatchObject({ phase: 'loading', step: 'stt' });
    s = run([server({ type: 'status', phase: 'loading_llm', detail: '' })], s);
    expect(s.step).toBe('llm');
    s = run([server({ type: 'status', phase: 'ready', detail: '' })], s);
    expect(s).toMatchObject({ phase: 'ready', step: null });
  });

  it('retient la raison d’une erreur de démarrage', () => {
    const s = run([{ kind: 'start' }, server({ type: 'status', phase: 'error', detail: 'modèle absent' })]);
    expect(s).toMatchObject({ phase: 'error', error: 'modèle absent' });
  });

  it('ignore tout message tant que l’Assistant est éteint, et « stopped » remet à zéro', () => {
    expect(run([server({ type: 'speaking', active: true })])).toBe(initialAssistantState);
    const s = run([...READY, server({ type: 'transcript_final', id: 1, text: 'Salut' }), { kind: 'stopped' }]);
    expect(s).toEqual(initialAssistantState);
  });

  it('une connexion perdue passe en erreur et coupe les indicateurs d’activité', () => {
    const s = run([...READY, server({ type: 'speaking', active: true }), { kind: 'connection-lost' }]);
    expect(s).toMatchObject({ phase: 'error', speaking: false, thinking: false });
    expect(run([{ kind: 'connection-lost' }]).phase).toBe('off');
  });
});

describe('assistantReducer : une réponse', () => {
  it('un refus marque sa réponse, et seulement tant qu’elle est la dernière pour la sphère', () => {
    const asked = run([...READY, server({ type: 'transcript_final', id: 1, text: 'a' })]);
    expect(lastRefusal(asked)).toBeNull();
    const refused = run([server({ type: 'refusal', id: 1 })], asked);
    expect(refused.turns[0]?.refused).toBe(true);
    expect(lastRefusal(refused)).toBe(1);
    const next = run([server({ type: 'transcript_final', id: 2, text: 'b' })], refused);
    expect(next.turns.map((t) => t.refused)).toEqual([true, false]);
    expect(lastRefusal(next)).toBeNull();
  });

  it('construit un tour : question, phrase dite, texte écrit en morceaux, fin', () => {
    const s = run([
      ...READY,
      server({ type: 'transcript_partial', text: 'pourquoi ta' }),
      server({ type: 'transcript_final', id: 1, text: 'Pourquoi ta voix est sacadée ?' }),
      server({ type: 'thinking', active: true, id: 1 }),
      server({ type: 'reply_speech', id: 1, text: 'C’est un choix de sobriété.' }),
      server({ type: 'reply_display_delta', id: 1, text: 'Aelox ' }),
      server({ type: 'reply_display_delta', id: 1, text: 'Hardware.' }),
      server({ type: 'reply_rate', id: 1, charsPerS: 48 }),
      server({ type: 'reply_done', id: 1, error: '' }),
    ]);
    expect(s.partial).toBe('');
    expect(s.charsPerS).toBe(48);
    expect(s.turns).toEqual([
      {
        id: 1,
        user: 'Pourquoi ta voix est sacadée ?',
        speech: 'C’est un choix de sobriété.',
        speechDone: true,
        display: 'Aelox Hardware.',
        done: true,
        failed: '',
        refused: false,
      },
    ]);
  });

  it('le titre s’écrit phrase par phrase pendant que la voix parle, puis se resynchronise', () => {
    const during = run([
      ...READY,
      server({ type: 'transcript_final', id: 1, text: 'x' }),
      server({ type: 'reply_speech_delta', id: 1, text: 'Première phrase. ' }),
      server({ type: 'reply_speech_delta', id: 1, text: 'Seconde. ' }),
    ]);
    expect(during.turns[0]).toMatchObject({ speech: 'Première phrase. Seconde. ', speechDone: false });
    const after = run([server({ type: 'reply_speech', id: 1, text: 'Première phrase. Seconde.' })], during);
    expect(after.turns[0]).toMatchObject({ speech: 'Première phrase. Seconde.', speechDone: true });
  });

  it('`reply_display` resynchronise le texte écrit complet', () => {
    const s = run([
      ...READY,
      server({ type: 'transcript_final', id: 2, text: 'x' }),
      server({ type: 'reply_display_delta', id: 2, text: 'abc' }),
      server({ type: 'reply_display', id: 2, text: 'abcdef' }),
    ]);
    expect(s.turns[0]?.display).toBe('abcdef');
  });

  it('un échec de réponse est conservé', () => {
    const s = run([
      ...READY,
      server({ type: 'transcript_final', id: 3, text: 'x' }),
      server({ type: 'reply_done', id: 3, error: 'serveur arrêté' }),
    ]);
    expect(s.turns[0]).toMatchObject({ done: true, failed: 'serveur arrêté' });
  });

  it('ignore un message qui vise un tour inconnu', () => {
    const before = run(READY);
    expect(run([server({ type: 'reply_speech', id: 99, text: 'x' })], before)).toBe(before);
  });
});

describe('assistantOrbLook : correspondance activité -> sphère', () => {
  const ready = run(READY);
  const withTurn = (done: boolean) =>
    run(
      [
        server({ type: 'transcript_final', id: 1, text: 'q' }),
        ...(done ? [server({ type: 'reply_done', id: 1, error: '' } as const)] : []),
      ],
      ready,
    );

  it('éteint = repos, chargement = recherche en phare, erreur = nouvel essai', () => {
    expect(assistantOrbLook(initialAssistantState)).toEqual({ kind: 'orb', state: 'idle' });
    expect(assistantOrbLook(run([{ kind: 'start' }]))).toEqual({ kind: 'orb', state: 'searching', variant: 'lighthouse' });
    expect(assistantOrbLook(run([server({ type: 'status', phase: 'loading_llm', detail: '' })], run([{ kind: 'start' }])))).toEqual({
      kind: 'orb',
      state: 'searching',
      variant: 'lighthouse',
    });
    expect(assistantOrbLook(run([server({ type: 'status', phase: 'error', detail: '' })], run([{ kind: 'start' }])))).toEqual({
      kind: 'orb',
      state: 'retrying',
    });
  });

  it('prêt = repos ; génération = raisonnement ; parole = tâches de fond', () => {
    expect(assistantOrbLook(ready)).toEqual({ kind: 'orb', state: 'idle' });
    expect(assistantOrbLook(withTurn(false))).toEqual({ kind: 'orb', state: 'reasoning' });
    expect(assistantOrbLook(run([server({ type: 'thinking', active: true, id: 1 })], ready))).toEqual({ kind: 'orb', state: 'reasoning' });
    expect(assistantOrbLook(run([server({ type: 'speaking', active: true })], withTurn(false)))).toEqual({
      kind: 'orb',
      state: 'background',
    });
    expect(assistantOrbLook(withTurn(true))).toEqual({ kind: 'orb', state: 'idle' });
  });

  it('micro en panne = animation du micro barré, avant tout le reste', () => {
    const broken = run(
      [server({ type: 'mic', level: 0, paused: false, problem: 'aucun signal', echo: '' }), server({ type: 'speaking', active: true })],
      ready,
    );
    expect(assistantOrbLook(broken)).toEqual({ kind: 'mic-off' });
  });
});

describe('loadingLabel', () => {
  it('annonce l’étape en cours', () => {
    expect(loadingLabel(null)).toBe('Chargement des modèles locaux…');
    expect(loadingLabel('llm')).toContain('modèle de texte');
  });
});

describe('contexte et nouvelle conversation', () => {
  it('retient l’occupation du contexte envoyée par le service', () => {
    const s = run([server({ type: 'context', used: 600, total: 2400, window: 8192, full: false })], run(READY));
    expect(s.context).toEqual({ used: 600, total: 2400, window: 8192, full: false });
    expect(contextPercent(s.context)).toBe(25);
  });

  it('un contexte plein affiche 100 %, jamais plus, et une capacité nulle ne divise pas par zéro', () => {
    expect(contextPercent({ used: 2899, total: 2900, window: 8192, full: true })).toBe(100);
    expect(contextPercent({ used: 5000, total: 2900, window: 8192, full: false })).toBe(100);
    const s = run([server({ type: 'context', used: 0, total: 0, window: 0, full: false })], run(READY));
    expect(contextPercent(s.context)).toBe(0);
  });

  it('une conversation est commencée dès la première phrase, ou pendant qu’on parle', () => {
    const ready = run(READY);
    expect(conversationStarted(ready)).toBe(false);
    expect(conversationStarted(run([server({ type: 'transcript_partial', text: 'bonj' })], ready))).toBe(true);
    expect(conversationStarted(run([server({ type: 'transcript_final', id: 1, text: 'Bonjour' })], ready))).toBe(true);
  });

  it('« clear » vide la conversation et le compteur, sans éteindre l’Assistant', () => {
    const talking = run(
      [
        server({ type: 'transcript_final', id: 1, text: 'Bonjour' }),
        server({ type: 'speaking', active: true }),
        server({ type: 'context', used: 800, total: 2400, window: 8192, full: true }),
      ],
      run(READY),
    );
    const cleared = run([{ kind: 'clear' }], talking);
    expect(cleared).toMatchObject({ phase: 'ready', turns: [], partial: '', speaking: false, thinking: false });
    expect(cleared.context).toMatchObject({ used: 0, full: false, total: 2400 });
    expect(conversationStarted(cleared)).toBe(false);
  });
});

describe('contextWindow', () => {
  it('prend la fenêtre annoncée par le service', () => {
    expect(contextWindow({ used: 0, total: 6919, window: 8192, full: false })).toBe(8192);
  });

  it('pour un service ancien (fenêtre non annoncée), la déduit de la capacité ; inconnue tant que rien n’est reçu', () => {
    expect(contextWindow({ used: 0, total: 2823, window: 0, full: false })).toBeLessThan(16384);
    expect(contextWindow({ used: 0, total: 1, window: 0, full: false })).toBe(0);
  });
});

describe('awaitingUser (bulle d’attente « Parlez à l’Assistant... »)', () => {
  const answered = () =>
    run(
      [
        server({ type: 'transcript_final', id: 1, text: 'Bonjour' }),
        server({ type: 'reply_speech', id: 1, text: 'Bonjour !' }),
        server({ type: 'reply_done', id: 1, error: '' }),
      ],
      run(READY),
    );

  it('apparaît quand l’IA a fini de répondre et de parler', () => {
    expect(awaitingUser(answered())).toBe(true);
  });

  it('pas avant la première phrase, ni pendant que l’IA parle ou réfléchit, ni pendant que l’utilisateur parle', () => {
    expect(awaitingUser(run(READY))).toBe(false);
    expect(awaitingUser(run([server({ type: 'speaking', active: true })], answered()))).toBe(false);
    expect(awaitingUser(run([server({ type: 'transcript_partial', text: 'bon' })], answered()))).toBe(false);
  });

  it('reste affichée quand l’écoute est en pause (« Saisie interrompue »), pas quand le contexte est plein', () => {
    expect(awaitingUser(run([server({ type: 'mic', level: 0, paused: true, problem: '', echo: '' })], answered()))).toBe(true);
    expect(awaitingUser(run([server({ type: 'context', used: 9, total: 9, window: 8192, full: true })], answered()))).toBe(false);
  });
});

describe('assistantListening (sphère orange ou blanche)', () => {
  it('en ligne et à l’écoute : vrai', () => {
    expect(assistantListening(run(READY))).toBe(true);
  });

  it('pas en ligne (arrêté, en chargement, en erreur) ou écoute interrompue : faux', () => {
    expect(assistantListening(initialAssistantState)).toBe(false);
    expect(assistantListening(run([server({ type: 'status', phase: 'loading_stt', detail: '' })], run(READY)))).toBe(false);
    expect(assistantListening(run([server({ type: 'status', phase: 'error', detail: 'x' })], run(READY)))).toBe(false);
    expect(assistantListening(run([server({ type: 'mic', level: 0, paused: true, problem: '', echo: '' })], run(READY)))).toBe(false);
  });
});
