import { createProjectRenderer, type DrawRequest, type LoadRequest } from '@/utils/projectRenderer';

/** Lecture et rendu des projets de l'Accueil hors du fil de l'interface : un gros projet ne fige plus rien. */
const renderer = createProjectRenderer();
const reply = (message: unknown, transfer: Transferable[] = []) => (self as unknown as Worker).postMessage(message, transfer);

self.onmessage = async (e: MessageEvent<{ id: number; request: LoadRequest | DrawRequest }>) => {
  const { id, request } = e.data;
  try {
    if (request.kind === 'load') return reply({ id, result: await renderer.load(request) });
    const pixels = renderer.draw(request);
    reply({ id, result: pixels }, pixels ? [pixels.buffer] : []);
  } catch (error) {
    reply({ id, error: String(error) });
  }
};
