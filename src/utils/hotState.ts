/**
 * État d'un module gardé pendant le développement. Une modification du code recrée à chaud les modules concernés : leurs
 * variables repartiraient de zéro alors que l'interface, elle, reste affichée (le titre montre un projet que le module
 * ne connaît plus). `import.meta.hot` n'existe pas dans l'application livrée : l'état initial est alors rendu tel quel.
 */
export function keepAcrossHotReload<T extends object>(hot: { readonly data: Record<string, unknown> } | undefined, initial: T): T {
  if (!hot) return initial;
  hot.data.state ??= initial;
  return hot.data.state as T;
}
