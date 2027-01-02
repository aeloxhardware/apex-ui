import { describe, expect, it } from 'vitest';
import titles from './practicalModelTitles.json';
import { nextTestName, PRACTICAL_MODELS } from './practicalModels';

describe('modèles pratiques', () => {
  it('chaque modèle a un titre à lui, et chaque titre un modèle', () => {
    expect(PRACTICAL_MODELS.map((model) => model.fileName).sort()).toEqual(Object.keys(titles).sort());
    expect(new Set(PRACTICAL_MODELS.map((model) => model.title)).size).toBe(PRACTICAL_MODELS.length);
  });

  it('prend le plus petit numéro libre', () => {
    expect(nextTestName(new Set())).toBe('test_1');
    expect(nextTestName(new Set(['test_1', 'test_3', 'cube']))).toBe('test_2');
  });
});
