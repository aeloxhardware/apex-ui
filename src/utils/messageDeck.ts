/**
 * Tire des messages un par un : toute la liste, mélangée dès le premier tour puis à chaque tour, sans jamais montrer deux fois de suite le même.
 */
export function createMessageDeck(messages: readonly string[], random: () => number = Math.random): () => string {
  const shuffled = () =>
    messages
      .map((text) => ({ text, rank: random() }))
      .sort((a, b) => a.rank - b.rank)
      .map(({ text }) => text);
  let deck = shuffled();
  let last = '';
  return () => {
    if (deck.length === 0) {
      deck = shuffled();
      if (deck[0] === last) deck.push(...deck.splice(0, 1));
    }
    last = deck.shift() ?? '';
    return last;
  };
}
