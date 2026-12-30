// Interface filmée en direct pendant qu'une bobine est dehors (ADR 0015) : ce qui se déforme continue de vivre. La vidéo ne quitte
// pas la page et n'est écrite nulle part. Elle montre tout le contenu de `body` : la bobine et l'explosion sont posées à côté, sinon
// elles se filmeraient elles-mêmes. Il lui faut une seconde pour démarrer ; d'ici là, une image fixe prend le relais.
import { canCapture } from './interfaceShots';

/** Vrai de la prise d'une bobine jusqu'à ce que plus aucune ne soit dehors. */
let wanted = false;
let film: { video: HTMLVideoElement; stream: MediaStream } | null = null;

const stopStream = (stream: MediaStream) => stream.getTracks().forEach((track) => track.stop());

/** La souris n'est pas dans le film : elle se tordrait avec l'interface. */
const SHOOTING: MediaTrackConstraints = { frameRate: 60, ['cursor' as const]: 'never' };

async function openFilm(): Promise<typeof film> {
  const stream = await navigator.mediaDevices.getDisplayMedia({ video: SHOOTING, preferCurrentTab: true });
  try {
    const [track] = stream.getVideoTracks();
    if (!track?.restrictTo || !window.RestrictionTarget) throw new Error('Cadre impossible');
    document.body.style.isolation = 'isolate'; // exigé pour filmer cet élément seul
    await track.restrictTo(await window.RestrictionTarget.fromElement(document.body));
    const video = Object.assign(document.createElement('video'), { muted: true, srcObject: stream });
    await video.play();
    return { video, stream };
  } catch {
    stopStream(stream);
    return null;
  }
}

/** Commence à filmer ; à appeler dans la suite immédiate d'un geste. Sans l'application de bureau, rien ne se passe. */
export async function startFilm(): Promise<void> {
  if (wanted || !canCapture()) return;
  wanted = true;
  const opened = await openFilm().catch(() => null);
  if (!wanted || film) {
    if (opened) stopStream(opened.stream);
    if (!wanted) stopFilm();
    return;
  }
  film = opened;
}

export function stopFilm(): void {
  wanted = false;
  if (film) stopStream(film.stream);
  film = null;
  document.body.style.isolation = '';
}

/** La vidéo, si elle a déjà une image de la fenêtre. */
export const liveFilm = (): HTMLVideoElement | null => (film && film.video.readyState >= 2 ? film.video : null);
