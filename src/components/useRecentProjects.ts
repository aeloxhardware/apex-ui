import { useEffect, useState } from 'react';
import { projectThumbnail } from '@/utils/projectImages';

export interface RecentProject {
  name: string;
  path: string;
  modified: number;
  /** URL de la miniature ; null tant qu'elle se prépare (ou si le fichier n'en donne pas). */
  thumbnail: string | null;
}

const RECENT_COUNT = 12;

/** « Pièce_2026-11-16-21-24-32.3mf » → « Pièce » : le suffixe horodaté ajouté à l'enregistrement. */
export const projectLabel = (fileName: string) => fileName.replace(/\.3mf$/i, '').replace(/_\d{4}-\d{2}-\d{2}-\d{2}-\d{2}-\d{2}$/, '');

/** Un fichier dans un état donné : modifié, le projet change d'image. */
export const projectKey = (p: { path: string; modified: number }) => `${p.path}:${p.modified}`;

type Desktop = NonNullable<typeof window.apexDesktop>;

/** Miniature d'un projet, ou null (fichier illisible, sans modèle) : une vignette manquante n'arrête pas la suite. */
async function thumbnailOf(desktop: Desktop | undefined, project: { path: string; modified: number }): Promise<string | null> {
  const bytes = await desktop?.readProject?.(project.path).catch(() => null);
  return bytes ? projectThumbnail(projectKey(project), bytes) : null;
}

/**
 * Miniatures déjà dessinées, par fichier et date de modification : revenir à l'Accueil ne relit ni ne redessine
 * plus les projets. Les URL ne sont jamais révoquées : une douzaine de petites images, pour la durée de la session.
 */
const thumbnailCache = new Map<string, string | null>();

export interface RecentProjects {
  projects: RecentProject[];
  /** La liste a été lue une première fois : vide, elle l'est vraiment. */
  ready: boolean;
  reload: () => void;
  /** Retire un projet de la liste tout de suite, sans attendre la relecture du répertoire. */
  remove: (path: string) => void;
}

/**
 * Projets du répertoire dédié d'Apex, du plus récent au plus ancien. La liste s'affiche aussitôt ; les miniatures
 * se dessinent une à une ensuite (une seule archive en mémoire à la fois). Hors application de bureau : liste vide.
 */
export function useRecentProjects(): RecentProjects {
  const [projects, setProjects] = useState<RecentProject[]>([]);
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let cancelled = false;
    const desktop = window.apexDesktop;
    void (async () => {
      const listed = await desktop?.listProjects?.(RECENT_COUNT).catch(() => []);
      if (cancelled) return;
      setReady(true);
      if (!listed) return;
      setProjects(listed.map((p) => ({ ...p, thumbnail: thumbnailCache.get(projectKey(p)) ?? null })));
      for (const project of listed) {
        if (thumbnailCache.has(projectKey(project))) continue;
        const url = await thumbnailOf(desktop, project);
        thumbnailCache.set(projectKey(project), url);
        if (cancelled) return;
        if (!url) continue;
        setProjects((all) => all.map((p) => (p.path === project.path ? { ...p, thumbnail: url } : p)));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [tick]);
  return {
    projects,
    ready,
    reload: () => setTick((t) => t + 1),
    remove: (path: string) => setProjects((all) => all.filter((p) => p.path !== path)),
  };
}
