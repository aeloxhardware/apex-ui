// Fond degrade "meshique" reactif au son, rendu via le shader WebGL
// meshGradient de @paper-design/shaders (lib vanilla JS, zero dependance,
// voir node_modules/@paper-design/shaders) plutot qu'un rendu canvas 2D
// fait main : rendu plus riche (distorsion organique + vortex geres par le
// shader lui-meme) et anti-aliasing WebGL natif. Charge en <script
// type="module"> depuis index.html, apres renderer.js.
//
// Meme contrat que la version precedente : expose window.__installerAudio
// .hook(audioEl) pour que renderer.js branche chaque son joue (prestart,
// hover, click...) sur un AnalyserNode partage, dont les niveaux de
// frequence pilotent les uniforms du shader (u_distortion, u_swirl) en
// direct via mount.setUniforms().

import { ShaderMount, meshGradientFragmentShader, getShaderColorFromString } from '../node_modules/@paper-design/shaders/dist/index.js';

const container = document.getElementById('meshBackground');
if (container) {
  // --- Analyse audio partagee (identique a la version canvas precedente) ---
  let audioCtx = null;
  let analyser = null;
  let freqData = null;

  function ensureAudioGraph() {
    if (audioCtx) return;
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) return;
    audioCtx = new AudioContextCtor();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.8;
    analyser.connect(audioCtx.destination);
    freqData = new Uint8Array(analyser.frequencyBinCount);
  }

  window.__installerAudio = {
    hook(audioEl) {
      try {
        ensureAudioGraph();
        if (!audioCtx) return;
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const source = audioCtx.createMediaElementSource(audioEl);
        source.connect(analyser);
      } catch {
        // Best-effort : voir version precedente pour le detail des cas
        // ou ceci peut echouer sans casser la lecture du son lui-meme.
      }
    },
  };

  // Rattrape les sons deja demarres par renderer.js avant que ce module
  // (charge en type="module", donc toujours differe) ait fini de
  // s'executer - typiquement un son joue des le chargement,
  // qui sinon n'aurait jamais ete branche a l'analyseur audio.
  const pending = window.__installerAudioPendingHooks || [];
  for (const audioEl of pending) window.__installerAudio.hook(audioEl);
  pending.length = 0;

  let restPhase = 0;
  // Lissage : level "affiche" suit le niveau brut avec une inertie (monte
  // vite, redescend un peu plus lentement) pour un mesh qui reagit nettement
  // a chaque son sans non plus flasher/trembler frame a frame sur du bruit
  // haute-frequence pur.
  let smoothedLevel = 0;

  function getAudioLevel() {
    let raw;
    if (!analyser || !freqData) {
      restPhase += 0.008;
      raw = 0.15 + ((Math.sin(restPhase) + 1) / 2) * 0.1;
    } else {
      analyser.getByteFrequencyData(freqData);
      let sum = 0;
      for (let i = 0; i < freqData.length; i++) sum += freqData[i];
      const avg = sum / freqData.length / 255;
      // Gain releve (2.5 -> 3.6) : le mesh doit reagir nettement plus
      // fortement aux sons UI (hover/click/selection...), pas seulement a
      // une musique de fond continue.
      raw = Math.min(1, avg * 3.6);
    }
    const attack = raw > smoothedLevel ? 0.55 : 0.12;
    smoothedLevel += (raw - smoothedLevel) * attack;
    return smoothedLevel;
  }

  // --- Montage du shader ---
  // Palette d'Apex : bleu-noir des surfaces de verre, avec une touche d'ambre tres assombrie, pour que le texte
  // pale reste lisible et que l'orange vif reste reserve a la mise en avant.
  const colors = [
    getShaderColorFromString('#0a0f1a'),
    getShaderColorFromString('#4a3410'),
    getShaderColorFromString('#1b2230'),
    getShaderColorFromString('#111722'),
  ];

  // speed doit etre explicite et non-nul : ShaderMount vaut speed=0 par
  // defaut (shaders statiques), ce qui arrete completement sa boucle de
  // rendu interne - sans ca, ni l'animation continue du mesh ni les
  // mises a jour d'uniforms (setUniforms plus bas, pilotees par le son)
  // n'ont d'effet visible puisque rien ne se redessine.
  // Sans WebGL (machine virtuelle, pilote absent ou bloque), ShaderMount leve APRES avoir pose son canevas et avant
  // de le dimensionner : il restait un bloc blanc de 300 x 150. On le retire et le fond uni de .windowSurface suffit.
  const removeCanvas = () => container.replaceChildren();
  let mount;
  try {
    mount = new ShaderMount(
      container,
      meshGradientFragmentShader,
      {
        u_colors: colors,
        u_colorsCount: colors.length,
        u_distortion: 0.35,
        u_swirl: 0.25,
        u_grainMixer: 0,
        u_grainOverlay: 0,
        u_scale: 1,
      },
      undefined,
      0.5,
    );
  } catch (error) {
    console.warn('[apex] fond anime indisponible :', error.message);
    removeCanvas();
  }
  // Contexte perdu en cours de route (GPU reinitialise) : meme repli.
  let lost = false;
  container.querySelector('canvas')?.addEventListener('webglcontextlost', () => {
    lost = true;
    removeCanvas();
  });

  // Boucle qui remonte les niveaux audio vers les uniforms du shader : la
  // musique/les sons UI modulent la distorsion organique (u_distortion) et
  // le vortex (u_swirl), donc la FORME du mesh change avec le son, pas
  // seulement une teinte ou une taille. Le niveau audio module aussi
  // desormais l'intensite de cette distorsion de facon plus marquee (voir
  // les plages elargies ci-dessous).
  function updateFromAudio() {
    if (lost) return;
    // Verre natif actif : le fond meshique est masque, inutile de le calculer (WebGL + analyse audio) : on le demonte.
    if (document.documentElement.classList.contains('glass')) {
      mount.dispose?.();
      return;
    }
    const level = getAudioLevel();
    mount.setUniforms({
      u_distortion: 0.2 + level * 0.85,
      u_swirl: 0.1 + level * 0.6,
      u_colors: colors,
    });
    requestAnimationFrame(updateFromAudio);
  }
  if (mount) requestAnimationFrame(updateFromAudio);
}
