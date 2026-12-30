import type { ProjectImages } from '@/utils/projectImages';
import type { LoadStatus } from '@/utils/projectRenderer';
import { orbitAfterDrag } from '@/utils/thumbnailOrbit';
import { DEFAULT_ORBIT, type Orbit } from '@/utils/threeMfThumbnail';

/** `loading` : lecture ou premier rendu en cours. `missing` : fichier introuvable. */
export type StageStatus = 'loading' | 'ready' | 'missing' | Exclude<LoadStatus, 'model'>;

export interface StageState {
  status: StageStatus;
  /** Avancement de la lecture, de 0 à 1. */
  progress: number;
  /** Projet sans modèle : l'image que porte son fichier. */
  embedded: Uint8Array | null;
}

interface StageView {
  /** Taille affichée, en pixels de l'écran (densité comprise). */
  size: () => { width: number; height: number };
  show: (pixels: Uint8ClampedArray, width: number, height: number) => void;
  setState: (state: StageState) => void;
}

interface StageProject {
  /** Change avec le contenu du fichier. */
  key: string;
  path: string;
}

/** Une image plus lente que cela pendant la rotation : la suivante est dessinée en deux fois moins fin. */
const SLOW_MS = 45;

type Read = (path: string) => Promise<Uint8Array | undefined>;

/**
 * Peint le projet choisi en grand. Une seule image à la fois : une demande arrivée pendant un rendu n'en garde que la plus
 * récente, et le résultat d'un projet quitté entre-temps est jeté.
 */
export class StagePainter {
  private project: StageProject | null = null;
  private orbit: Orbit = DEFAULT_ORBIT;
  private turning = false;
  /** Modèle trop lourd pour tourner en douceur à pleine finesse. */
  private coarse = false;
  private busy = false;
  private again = false;
  /** Rien à dessiner pour ce projet : ne pas le relire à chaque changement de taille. */
  private blank = false;

  constructor(
    private readonly images: ProjectImages,
    private readonly read: Read,
    private readonly view: StageView,
    private readonly now: () => number = () => performance.now(),
  ) {}

  /** Montre ce projet sous la vue par défaut ; `null` : plus rien à montrer. */
  choose(next: StageProject | null) {
    this.project = next;
    this.orbit = DEFAULT_ORBIT;
    this.turning = false;
    this.coarse = false;
    this.blank = false;
    if (next) this.setState('loading', 0);
    return this.paint();
  }

  turn(dx: number, dy: number) {
    this.orbit = orbitAfterDrag(this.orbit, dx, dy);
    this.turning = true;
    return this.paint();
  }

  /** Fin de la rotation : la même vue, en pleine finesse. */
  rest() {
    if (!this.turning) return Promise.resolve();
    this.turning = false;
    return this.paint();
  }

  /** À appeler aussi quand la place change de taille. */
  async paint() {
    this.again = true;
    if (this.busy) return;
    this.busy = true;
    while (this.again && this.project && !this.blank) {
      this.again = false;
      await this.drawOnce(this.project).catch(() => this.setState('unreadable', 0));
    }
    this.busy = false;
  }

  private setState(status: StageStatus, progress: number, embedded: Uint8Array | null = null) {
    this.blank = status !== 'loading' && status !== 'ready';
    this.view.setState({ status, progress, embedded });
  }

  private frame() {
    const { width, height } = this.view.size();
    const scale = this.turning && this.coarse ? 0.5 : 1;
    return { width: Math.round(width * scale), height: Math.round(height * scale), orbit: this.orbit, smooth: !this.turning };
  }

  private async drawOnce(target: StageProject) {
    const job = this.frame();
    if (job.width < 1 || job.height < 1) return;
    const start = this.now();
    const pixels = await this.images.draw({ key: target.key, ...job });
    if (this.project !== target) return;
    if (!pixels) {
      if (await this.load(target)) this.again = true;
      return;
    }
    if (this.turning && this.now() - start > SLOW_MS) this.coarse = true;
    this.view.show(pixels, job.width, job.height);
    this.setState('ready', 1);
  }

  /** Lit le projet ; vrai si son modèle est prêt à être dessiné. */
  private async load(target: StageProject): Promise<boolean> {
    this.setState('loading', 0.1);
    const bytes = await this.read(target.path).catch(() => undefined);
    if (this.project !== target) return false;
    if (!bytes) {
      this.setState('missing', 0);
      return false;
    }
    this.setState('loading', 0.45);
    const { status, embedded } = await this.images.load(target.key, bytes);
    if (this.project !== target) return false;
    if (status !== 'model') this.setState(status, 0, embedded);
    return status === 'model';
  }
}
