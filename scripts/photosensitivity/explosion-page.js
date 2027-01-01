// Page de mesure de l'explosion d'une bobine, exécutée par explosion.cjs avec, en plus : `ApexExplosion` (le vrai moteur) et
// `ApexPhoto` (src/utils/photosensitivity.ts). L'interface sous l'explosion est une couleur, une capture ou une mire.
const [WIDTH, HEIGHT] = [1920, 1080];
const FPS = 60;
const PAUSE_S = 0.15;
/** Un point sur deux dans chaque sens, sans moyenne : la fenêtre entière est mesurée, quatre fois plus vite. */
const EVERY = 2;

const sheet = (width, height) => {
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  return { canvas, ctx: canvas.getContext('2d', { willReadFrequently: true }) };
};

/** Mire très contrastée : lignes de texte claires et serrées sur fond sombre. */
function paintText(ctx, width, height) {
  ctx.fillStyle = '#0b0d11';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff';
  ctx.font = '14px sans-serif';
  const line = 'Hauteur de couche 0,20 mm — Parois précises — Remplissage 15 % — Supports — Vitesse 120 mm/s — ';
  for (let y = 16; y < height; y += 20) ctx.fillText(line.repeat(4), -((y * 37) % 300), y);
}

async function paintGround(ctx, ground, width, height) {
  if (ground === 'text') return paintText(ctx, width, height);
  if (ground.startsWith('#')) {
    ctx.fillStyle = ground;
    return ctx.fillRect(0, 0, width, height);
  }
  const image = new Image();
  image.src = ground;
  await image.decode();
  return ctx.drawImage(image, 0, 0, width, height);
}

let engine = null;
async function getEngine() {
  if (engine) return engine;
  const canvas = Object.assign(document.createElement('canvas'), { width: WIDTH, height: HEIGHT });
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, preserveDrawingBuffer: true });
  const renderer = gl && ApexExplosion.createExplosionRenderer(gl);
  if (!renderer) throw new Error('WebGL2 indisponible');
  while (!renderer.ready()) await new Promise((resolve) => setTimeout(resolve, 0));
  engine = { canvas, renderer };
  return engine;
}

/** Image de la fenêtre comme la rend l'application : bleu, vert, rouge, opacité. */
function shotOf(renderer, ctx) {
  const pixels = new Uint8Array(ctx.getImageData(0, 0, WIDTH, HEIGHT).data.buffer);
  for (let i = 0; i < pixels.length; i += 4) [pixels[i], pixels[i + 2]] = [pixels[i + 2], pixels[i]];
  return renderer.load({ pixels, width: WIDTH, height: HEIGHT });
}

const sideOf = ({ x, y }) => ({
  x,
  y,
  inX: Number(x <= 0) - Number(x >= WIDTH),
  inY: Number(y <= 0) - Number(y >= HEIGHT),
});

function randomFrom(seed) {
  let last = seed;
  return () => (last = (last * 16807) % 2147483647) / 2147483647;
}

/** L'Assistant qui traverse la fumée de part en part, sans arrêt (ADR 0018) ; place et vitesse en hauteurs de champignon. */
function crossingAt(t) {
  const phase = (t / 2) % 2;
  const way = phase < 1 ? 1 : -1;
  return { mouse: null, orb: { x: way * (1.2 * (phase % 1) - 0.6), y: 0.1, vx: 0.6 * way, vy: 0, radius: 0.062 } };
}

/**
 * Joue une explosion entière (aspiration, feu, fumée, dissipation) à chaque point de `spots`, aussitôt que l'application le permet, et
 * donne chaque image à `see`. `late` : retard de l'image de la fenêtre (s). Comme chez elle, une explosion de trop abrège la plus ancienne (cf. explosionStage.ts).
 */
window.playExplosions = async ({ ground, spots, seed, still, until, late = 0, crossed = false }, see) => {
  const { renderer, canvas } = await getEngine();
  const { PULL_S, BLAST_S, HURRY_S, IGNITION_GAP_S, SETTLED_S, outlived } = ApexExplosion;
  const under = sheet(WIDTH, HEIGHT);
  await paintGround(under.ctx, ground, WIDTH, HEIGHT);
  const shot = still ? null : shotOf(renderer, under.ctx);
  const place = { width: WIDTH, height: HEIGHT };
  const plays = spots.map((spot, k) => {
    const frame = ApexExplosion.frameBlast(sideOf(spot), place);
    const simulation = ApexExplosion.simulateBlast(frame, randomFrom(seed + 97 * k + 1));
    return { spot, frame, ignition: PULL_S + k * IGNITION_GAP_S, blast: { simulation, images: null, shown: null, drawnAt: 0 } };
  });
  const ignitions = plays.map((play) => play.ignition);
  const span = Math.min(until ?? Infinity, PULL_S + BLAST_S + PAUSE_S + (spots.length - 1) * IGNITION_GAP_S);
  for (let i = 0; i < span * FPS; i++) {
    const now = i / FPS;
    const views = plays.flatMap(({ spot, frame, ignition, blast }, k) => {
      const t = now - ignition;
      const next = plays.find((later, n) => n > k && outlived(ignitions.slice(0, n), later.ignition).includes(ignition));
      const presence = next ? 1 - Math.min(1, Math.max(0, (now - next.ignition + PULL_S) / HURRY_S)) : 1;
      if (t < (still ? 0 : -PULL_S) || t >= BLAST_S || presence === 0) return [];
      return [
        {
          t,
          ...place,
          x: spot.x,
          y: spot.y,
          frame,
          held: t + PULL_S - late,
          shot: t + PULL_S < late || !shot || t >= SETTLED_S ? null : { image: shot, filmed: false },
          spool: null,
          blast,
          presence,
          ...(crossed && { air: crossingAt(Math.max(0, t)) }),
        },
      ];
    });
    renderer.draw(views, 1);
    see({ under: under.canvas, canvas, t: now - PULL_S });
  }
  plays.forEach(({ blast }) => blast.images?.free());
  if (shot) renderer.drop(shot);
};

/** Compte les éclairs de cette suite d'explosions. */
window.measureExplosion = async (input) => {
  const [width, height] = [WIDTH / EVERY, HEIGHT / EVERY];
  const seen = sheet(width, height);
  seen.ctx.imageSmoothingEnabled = false;
  const area = ApexPhoto.FLASH_AREA_FRACTION * 1024 * 768;
  const meter = new ApexPhoto.FlashMeter(width * height, area / EVERY ** 2, FPS);
  await window.playExplosions(input, ({ under, canvas }) => {
    for (const layer of [under, canvas]) seen.ctx.drawImage(layer, 0, 0, width, height);
    meter.push(seen.ctx.getImageData(0, 0, width, height).data);
  });
  const { maxRedArea, areaPx, ...report } = meter.report();
  return { ...report, maxRedArea: maxRedArea * EVERY ** 2, areaPx: areaPx * EVERY ** 2 };
};
