import { describe, expect, it } from 'vitest';
import { ALL_GOOD, DISMISS, FIX_FAILED, FIX_LABELS, ISSUE_TALK, reportTalk } from './explorerMessages';
import { createItinerary, createTalk, outingSeconds, readingSeconds, type Sight } from './explorerMind';
import { LEAVING, PLACE_TALK, RETURNING, SCANNING, SPOOL_ALERT, SPOOL_SHOT } from './explorerPhrases';
import type { IssueKind, ModelReport } from './modelReport';

describe('promenade de l’Assistant', () => {
  it('dure de 20 s à 1 min 20', () => {
    expect(outingSeconds(() => 0)).toBe(20);
    expect(outingSeconds(() => 1)).toBe(80);
  });
  it('examine chaque modèle une fois, sans enchaîner deux modèles, et varie les endroits', () => {
    const sights: Sight<number>[] = [
      { kind: 'model', key: 'a', spot: 1 },
      { kind: 'model', key: 'b', spot: 2 },
      { kind: 'plate', key: 'plate', spot: 3 },
      { kind: 'menu', key: 'menu', spot: 4 },
      { kind: 'edge', key: 'edge', spot: 5 },
    ];
    const next = createItinerary(() => 0.4);
    const kinds = Array.from({ length: 12 }, () => next(sights)?.kind);
    expect(kinds[0]).toBe('model');
    expect(kinds.filter((k) => k === 'model')).toHaveLength(2);
    expect(kinds.some((k, i) => k === kinds[i + 1])).toBe(false);
  });
  it('ne sait où aller que s’il voit quelque chose', () => {
    expect(createItinerary()([])).toBeNull();
  });
  it('ne répète pas un sujet avant de l’avoir épuisé', () => {
    const talk = createTalk();
    const said = PLACE_TALK.plate.map(() => talk(PLACE_TALK.plate));
    expect(new Set(said).size).toBe(PLACE_TALK.plate.length);
  });
});

describe('messages de la promenade', () => {
  const all = [
    ...[LEAVING, RETURNING, SCANNING, SPOOL_ALERT, SPOOL_SHOT, DISMISS.done, FIX_FAILED].flat(),
    ...Object.values(PLACE_TALK).flat(),
    ...Object.values(FIX_LABELS).flatMap(({ done }) => done),
  ];
  it('gardent les deux phrases de l’utilisateur, mot pour mot', () => {
    expect(all).toContain("C'est joli ici. J'espère cependant qu'une bobine enragée ne va pas me tomber dessus.");
    expect(all).toContain('Je toucherais bien un bouton, mais je sens que tu vas le désactiver.');
  });
  it('sont tous différents et ont le temps d’être lus', () => {
    expect(new Set(all).size).toBe(all.length);
    all.forEach((text) => expect(text.length, text).toBeLessThanOrEqual(125));
    all.forEach((text) => expect(text.length / readingSeconds(text), text).toBeLessThan(19));
  });
  it('décrivent chaque défaut avec les mesures du modèle', () => {
    const report = (issue: IssueKind | null): ModelReport => ({
      size: [12.34, 40, 3],
      issue,
      fixes: [],
      overhang: 0.256,
      flat: null,
      fit: 0.807,
    });
    ISSUE_TALK['too-big'].forEach((line) => expect(line(report('too-big'))).toContain('80 %'));
    ISSUE_TALK.overhang.forEach((line) => expect(line(report('overhang'))).toContain('26 %'));
    ISSUE_TALK.tiny.forEach((line) => expect(line(report('tiny'))).toContain('40 mm'));
    const lines = [...Object.values(ISSUE_TALK).flat(), ...ALL_GOOD].map((line) => line(report(null)));
    expect(new Set(lines).size).toBe(lines.length);
    lines.forEach((text) => expect(text.length, text).toBeLessThanOrEqual(125));
    expect(reportTalk(report(null), () => 0)).toContain('12 × 3,0 × 40 mm');
    Object.values(FIX_LABELS).forEach(({ desc }) => expect(desc).toContain('Ctrl+Z'));
  });
});
