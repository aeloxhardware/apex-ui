import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RecentProject, RecentProjects } from '@/components/useRecentProjects';
import { openRecentProject } from '@/utils/openProjectFile';
import { friezeKey, renamedIn, shownProject, toggled, type Choice, type FriezeAction, type KeyPlace } from './homeModel';

/** Où est le clavier ; `null` : il sert déjà à autre chose (texte, menu, boîte de dialogue, poignée). */
function keyPlace(target: EventTarget | null): KeyPlace | null {
  if (document.querySelector('[role="dialog"], [role="menu"]')) return null;
  if (!(target instanceof HTMLElement) || target === document.body) return 'frieze';
  if (target.matches('input[type="checkbox"]')) return 'checkbox';
  if (target.closest('input, textarea, select, [contenteditable="true"], [role="separator"]')) return null;
  return target.closest('[data-home-frieze]') ? 'frieze' : 'elsewhere';
}

/** Flèches, Début, Fin, Entrée et Espace, où que soit la souris (Tab change d'espace : il ne mène pas à la frise). */
function useFriezeKeys(active: boolean, index: number, count: number, run: (action: FriezeAction) => void) {
  const latest = useRef({ index, count, run });
  latest.current = { index, count, run };
  useEffect(() => {
    if (!active) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
      const place = keyPlace(e.target);
      const { index: at, count: total, run: act } = latest.current;
      const action = place && friezeKey(e.key, place, at, total);
      if (!action) return;
      e.preventDefault();
      act(action);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active]);
}

/** Le focus suit le projet choisi au clavier : l'anneau de focus montre où l'on est. */
const focusStop = (index: number) =>
  document.querySelectorAll<HTMLElement>('[data-home-frieze] [aria-current]')[index]?.focus({ preventScroll: true });

export interface ProjectMenuState {
  project: RecentProject;
  x: number;
  y: number;
}

/** Projet choisi, projets cochés, menu du clic droit et clavier de l'Accueil. */
export function useHomeProjects(recent: RecentProjects, active: boolean) {
  const { projects } = recent;
  const [choice, setChoice] = useState<Choice | null>(null);
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set());
  const [menu, setMenu] = useState<ProjectMenuState | null>(null);
  const closeMenu = useCallback(() => setMenu(null), []);
  const chosen = shownProject(projects, choice);
  // Le projet montré reste le même quand la liste change (une copie arrive en tête) ; supprimé, son voisin le remplace.
  useEffect(() => {
    if (chosen && chosen.path !== choice?.path) setChoice({ path: chosen.path, index: projects.indexOf(chosen) });
  }, [chosen, choice, projects]);

  const actions = useMemo(
    () => ({
      onChoose: (project: RecentProject) => setChoice({ path: project.path, index: projects.indexOf(project) }),
      onOpen: openRecentProject,
      onToggle: (project: RecentProject) => setChecked((all) => toggled(all, project.path)),
      onMenu: (project: RecentProject, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation(); // pas le menu contextuel de la vue 3D
        setMenu({ project, x: e.clientX, y: e.clientY });
      },
    }),
    [projects],
  );

  useFriezeKeys(active, chosen ? projects.indexOf(chosen) : 0, projects.length, (action) => {
    if (action.type === 'choose') {
      const next = projects[action.index];
      if (next) actions.onChoose(next);
      focusStop(action.index);
    } else if (chosen) {
      if (action.type === 'open') actions.onOpen(chosen);
      else actions.onToggle(chosen);
    }
  });

  return {
    chosen,
    checked,
    /** Seuls les projets encore listés comptent. */
    selected: projects.filter((p) => checked.has(p.path)),
    uncheckAll: () => setChecked(new Set()),
    menu,
    closeMenu,
    actions,
    /** Le projet renommé reste choisi, et coché s'il l'était. */
    renamed: (from: string, to: string) => {
      setChoice((now) => (now?.path === from ? { ...now, path: to } : now));
      setChecked((all) => renamedIn(all, from, to));
    },
  };
}

export type HomeProjects = ReturnType<typeof useHomeProjects>;
