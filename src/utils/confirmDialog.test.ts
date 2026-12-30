import { describe, expect, it } from 'vitest';
import { askConfirm, confirmStore, deletionMessage, modelsOnPlate } from './confirmDialog';

const REQUEST = { title: 'Supprimer', message: 'Supprimer le modèle ?', confirmLabel: 'Supprimer' };

describe('askConfirm', () => {
  it('rend la réponse de la boîte', async () => {
    const answer = askConfirm(REQUEST);
    expect(confirmStore.getPending()?.message).toBe(REQUEST.message);
    confirmStore.answer(true);
    await expect(answer).resolves.toBe(true);
    expect(confirmStore.getPending()).toBeNull();
  });

  it('refuse une seconde question tant que la première attend', async () => {
    const first = askConfirm(REQUEST);
    await expect(askConfirm(REQUEST)).resolves.toBe(false);
    confirmStore.answer(false);
    await expect(first).resolves.toBe(false);
  });
});

describe('deletionMessage', () => {
  it('accorde le nombre de modèles', () => {
    expect(deletionMessage(modelsOnPlate(1))).toBe(
      'Vous êtes sur le point de supprimer le modèle présent sur le plateau. Êtes-vous sûr de vouloir achever cette opération ?',
    );
    expect(modelsOnPlate(3)).toBe('les 3 modèles présents sur le plateau');
  });
});
