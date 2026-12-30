// Animation du grand logo Apex et son de demarrage. Meme chronologie que src/utils/apexLogoAnimation.ts du slicer
// (l'installateur est une application autonome, sans bundler) : reporter ici tout changement du logo.
(() => {
  const $ = (id) => document.getElementById(id);
  const trace = $('apex-trace');
  const cadre = $('apex-cadre');
  const fleche = $('apex-fleche');
  const sides = document.querySelectorAll('#apex polygon');
  const V = [[0, 1022], [580, 17.41], [1160, 1022]];
  const L = 1160;
  const T = { cadre: [0, 800], fleche: [600, 500], grand: [800, 800] };
  const END = Math.max(...Object.values(T).map(([a, d]) => a + d));
  const seg = (t, [a, d]) => Math.min(1, Math.max(0, (t - a) / d));
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const io = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const back = (k) => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
  const unit = (from, to) => [(to[0] - from[0]) / L, (to[1] - from[1]) / L];

  function drawSides(c) {
    const w = Math.min(196, c * L);
    sides.forEach((poly, i) => {
      const P = V[i];
      const Q = V[(i + 1) % 3];
      const R = V[(i + 2) % 3];
      const X = mix(P, Q, c);
      const q = unit(Q, R);
      const r = unit(P, R);
      poly.setAttribute('points', [P, X, [X[0] + q[0] * w, X[1] + q[1] * w], [P[0] + r[0] * w, P[1] + r[1] * w]].join(' '));
    });
  }

  function drawArrow(t) {
    const a = seg(t, T.fleche);
    const m = io(seg(t, T.grand));
    const coude = mix([910.3, 489.5], [1025, 440], m);
    const bas = mix([970.46, 593.7], [1205.03, 1000], m);
    const haut = mix([850.14, 385.3], [627.68, 0], m);
    fleche.setAttribute('d', `M${coude}L${bas}L970.46 593.7L749.62 721.2L796.27 802L381.05 802L588.66 442.41L629.3 512.8L850.14 385.3L${haut}Z`);
    const d = 380 * (1 - back(a));
    fleche.setAttribute('transform', `translate(${0.866 * d} ${-0.5 * d})`);
    fleche.style.opacity = Math.min(1, a * 3);
  }

  function frame(t) {
    const c = io(seg(t, T.cadre));
    drawSides(c);
    trace.style.visibility = c > 0 && c < 1 ? 'visible' : 'hidden';
    cadre.style.visibility = c >= 1 ? 'visible' : 'hidden';
    drawArrow(t);
  }

  trace.setAttribute('d', cadre.getAttribute('d'));
  frame(0);

  // Appele par main.cjs au moment ou la fenetre du logo apparait.
  window.apexStart = () => {
    new Audio('../src/sounds/startup-synthwave.mp3').play().catch(() => {});
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { frame(END); return; }
    let t0;
    const step = (now) => {
      t0 ??= now;
      const t = Math.min(END, now - t0);
      frame(t);
      if (t < END) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
})();
