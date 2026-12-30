import { describe, expect, it } from 'vitest';
import { createMessageDeck } from './messageDeck';

const draw = (next: () => string, n: number) => Array.from({ length: n }, next);

describe('createMessageDeck', () => {
  it('est au hasard dès le premier message', () => {
    const ranks = [0.9, 0.5, 0.1];
    const next = createMessageDeck(['a', 'b', 'c'], () => ranks.shift() ?? 0);
    expect(draw(next, 3)).toEqual(['c', 'b', 'a']);
  });
  it('montre chaque message une fois par tour', () => {
    const next = createMessageDeck(['a', 'b', 'c', 'd', 'e']);
    for (let round = 0; round < 4; round++) expect(draw(next, 5).sort()).toEqual(['a', 'b', 'c', 'd', 'e']);
  });
  it('ne répète jamais le même deux fois de suite', () => {
    const seen = draw(createMessageDeck(['a', 'b', 'c']), 400);
    expect(seen.some((text, i) => text === seen[i + 1])).toBe(false);
  });
});
