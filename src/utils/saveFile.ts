/** Propose d'enregistrer un fichier : boîte du système dans l'application, téléchargement dans un navigateur. */
export function saveFile(bytes: Uint8Array, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  // Laisse au téléchargement le temps de lire les octets.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
