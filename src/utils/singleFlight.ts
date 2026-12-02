/**
 * Verrou « un seul à la fois » : tant qu'une exécution est en cours, les appels suivants sont ignorés
 * (retournent `undefined`). Sert à l'ouverture d'un projet : plusieurs clics ne doivent l'importer qu'une fois.
 */
export function singleFlight<A extends unknown[], R>(task: (...args: A) => Promise<R>): (...args: A) => Promise<R | undefined> {
  let busy = false;
  return async (...args: A) => {
    if (busy) return undefined;
    busy = true;
    try {
      return await task(...args);
    } finally {
      busy = false;
    }
  };
}
