// Issu de la découpe de l'ancien useLayoutEffect de Viewport3D.tsx : le texte des instructions est
// conservé ; les variables partagées entre morceaux passent par `st` (viewportState.ts).
import * as BABYLON from 'babylonjs';
import { GCODE_MESH_PREFIX } from '../gcodeLayer';
import { createScreenLine } from '../screenLine';
import { DEFAULT_BLUR_LEVEL } from './viewportConstants';
import { GCODE_BLUR_SCALE, gcodeBlurNeeded } from './gcodeBlurPolicy';
import type { ViewportState } from './viewportState';

function setupVolumeRoot(st: ViewportState) {
  const { HEIGHT, HOLE_RADIUS, scene } = st;
  const volumeRoot = new BABYLON.TransformNode("volumeRoot", scene);
  // Plateau surélevé à mi-hauteur du volume d'impression (0.5 × HEIGHT) pour le détacher
  // visuellement du fond quadrillé. `plateActionRoot` (boutons d'action) suit la même élévation.
  volumeRoot.position.y = HEIGHT * 0.5;

  // Contours en rubans d'épaisseur constante à l'écran (cf. screenLine.ts) : une LinesMesh WebGL
  // fait toujours 1 px, trop fin pour que l'anticrénelage le lisse, et GreasedLine varie encore
  // avec la profondeur. `LINE_WIDTH_PX` : épaisseur en pixels de rendu.
  const LINE_WIDTH_PX = 2.5;
  const originAxisLength = HOLE_RADIUS * 1.4;
  // Au-dessus du disque de verre (y = 0.1) : les axes sont tracés nets, sans copie floutée ni z-fighting avec le disque.
  const AXIS_Y = 0.2;
  const originAxisBase = new BABYLON.Vector3(0, AXIS_Y, 0);
  const originAxes: [BABYLON.Vector3, BABYLON.Color3][] = [
    [new BABYLON.Vector3(originAxisLength, AXIS_Y, 0), new BABYLON.Color3(1, 0.23, 0.23)],
    [new BABYLON.Vector3(0, originAxisLength, 0), new BABYLON.Color3(0.23, 1, 0.36)],
    [new BABYLON.Vector3(0, AXIS_Y, originAxisLength), new BABYLON.Color3(0.23, 0.48, 1)],
  ];
  // Pivot commun des axes : en Prévisualisation, il suit la rotation C du plateau G-code
  // (cf. gcodeLayer plus bas) pour que les axes tournent avec la pièce ; ailleurs, fixe.
  const originAxesRoot = new BABYLON.TransformNode("originAxesRoot", scene);
  originAxesRoot.parent = volumeRoot;
  Object.assign(st, { volumeRoot, LINE_WIDTH_PX, originAxisLength, originAxisBase, originAxes,
    originAxesRoot });
}

function setupRtWidth(st: ViewportState) {
  const { LINE_WIDTH_PX, backdropColor, camera, engine, originAxes, originAxesRoot, originAxisBase, scene } = st;
  originAxes.forEach(([dir, color], i) => {
    // zOffset 0 : le décalage vers la caméra par défaut ferait passer les axes devant le disque vus du dessous.
    const axisLine = createScreenLine(scene, `originAxis${i}`, [originAxisBase, dir], color, LINE_WIDTH_PX, 1, { zOffset: 0 });
    axisLine.parent = originAxesRoot;
    // Groupe 2 (sans effacement de la profondeur, cf. viewportSketchPlanes.ts), tracé APRÈS la lueur de sélection
    // (HighlightLayer, groupe 0, cf. viewportScene.ts) : la lueur orange du modèle ne teinte plus les axes du plateau.
    axisLine.renderingGroupId = 2;
  });

  // Disque flouté au centre du plateau : capture la scène dans une render target à pleine
  // résolution (le sous-échantillonnage introduisait un décalage d'alignement), floutée par
  // deux passes gaussiennes, puis un mesh circulaire échantillonne cette texture en
  // coordonnées écran ("verre dépoli").
  const rtWidth = engine.getRenderWidth();
  const rtHeight = engine.getRenderHeight();
  const blurRT = new BABYLON.RenderTargetTexture("blurRT", { width: rtWidth, height: rtHeight }, scene, { generateMipMaps: false });
  blurRT.activeCamera = camera;
  blurRT.ignoreCameraViewport = true;
  // Même teinte que le fond quadrillé (désormais transparent hors de ses lignes) : sans ça,
  // le disque reflète le noir de la clear color par défaut aux endroits où rien n'est dessiné.
  const blurRTClearColor = BABYLON.Color4.FromColor3(BABYLON.Color3.FromHexString(backdropColor), 1);
  blurRT.clearColor = blurRTClearColor;
  blurRT.updateSamplingMode(BABYLON.Texture.BILINEAR_SAMPLINGMODE);
  // Anticrénelage de la capture : le MSAA du contexte et le FXAA du pipeline ne couvrent pas les cibles de rendu
  // hors écran (échantillons = 1 par défaut). Les lignes fines de la grille y étaient crénelées, puis floutées en
  // un damier visible dans le disque du plateau.
  blurRT.samples = Math.min(4, engine.getCaps().maxMSAASamples);
  Object.assign(st, { rtWidth, rtHeight, blurRT });
}

function setupBlurH(st: ViewportState) {
  const { PLATE_SURFACE_Y, blurRT, camera, engine, rtHeight, rtWidth, scene } = st;
  scene.customRenderTargets.push(blurRT);
  const blurH = new BABYLON.BlurPostProcess("blurH", new BABYLON.Vector2(1, 0), DEFAULT_BLUR_LEVEL, 1, null, BABYLON.Texture.BILINEAR_SAMPLINGMODE, engine, false);
  const blurV = new BABYLON.BlurPostProcess("blurV", new BABYLON.Vector2(0, 1), DEFAULT_BLUR_LEVEL, 1, null, BABYLON.Texture.BILINEAR_SAMPLINGMODE, engine, false);
  blurRT.addPostProcess(blurH);
  blurRT.addPostProcess(blurV);

  // Trajectoire et tête de l'AUTRE côté du plateau que la caméra : le disque opaque les cache, et la capture
  // `blurRT` ne contient pas le G-code (du côté de la caméra elle n'ajouterait qu'un halo autour du tracé). Capture
  // à part, coupée au plan du plateau : vue du dessus seule la partie enfouie (Z < 0) y entre, vue du dessous seule la
  // partie posée sur le plateau ; floutée comme le reste, puis composée sur le verre par le shader du disque
  // (couleur prémultipliée : le flou d'un fond transparent donne la couverture en alpha).
  // Demi-résolution et sans MSAA : floutée de toute façon, et c'est un second passage complet du tracé.
  const gcodeBlurRT = new BABYLON.RenderTargetTexture("gcodeBlurRT", { width: Math.round(rtWidth * GCODE_BLUR_SCALE), height: Math.round(rtHeight * GCODE_BLUR_SCALE) }, scene, { generateMipMaps: false });
  gcodeBlurRT.activeCamera = camera;
  gcodeBlurRT.ignoreCameraViewport = true;
  gcodeBlurRT.clearColor = new BABYLON.Color4(0, 0, 0, 0);
  gcodeBlurRT.updateSamplingMode(BABYLON.Texture.BILINEAR_SAMPLINGMODE);
  gcodeBlurRT.refreshRate = 0;
  scene.customRenderTargets.push(gcodeBlurRT);
  // Noyau en pixels de la cible : réduit comme sa résolution pour garder le même flou à l'écran.
  const gcodeKernel = DEFAULT_BLUR_LEVEL * GCODE_BLUR_SCALE;
  const gcodeBlurH = new BABYLON.BlurPostProcess("gcodeBlurH", new BABYLON.Vector2(1, 0), gcodeKernel, 1, null, BABYLON.Texture.BILINEAR_SAMPLINGMODE, engine, false);
  const gcodeBlurV = new BABYLON.BlurPostProcess("gcodeBlurV", new BABYLON.Vector2(0, 1), gcodeKernel, 1, null, BABYLON.Texture.BILINEAR_SAMPLINGMODE, engine, false);
  gcodeBlurRT.addPostProcess(gcodeBlurH);
  gcodeBlurRT.addPostProcess(gcodeBlurV);
  // Z = 0 du G-code : gcodeAnchor, juste au-dessus du disque (cf. plus bas). Un plan de coupe retire les points où
  // plan·p > 0 : le premier ne garde que ce qui est sous le plateau, le second que ce qui est au-dessus.
  const gcodePlateY = PLATE_SURFACE_Y + 0.05;
  const gcodeKeepBelow = new BABYLON.Plane(0, 1, 0, -gcodePlateY);
  const gcodeKeepAbove = new BABYLON.Plane(0, -1, 0, gcodePlateY);
  Object.assign(st, { blurH, blurV, gcodeBlurRT, gcodeBlurH, gcodeBlurV, gcodePlateY, gcodeKeepBelow,
    gcodeKeepAbove });
}

function setupCapturedInGcodeBlur(st: ViewportState) {
  const { blurH, blurV, camera, gcodeBlurH, gcodeBlurRT, gcodeBlurV, gcodeKeepAbove, gcodeKeepBelow, gcodePlateY, scene } = st;
  gcodeBlurRT.onBeforeRenderObservable.add(() => {
    const fromAbove = camera.globalPosition.y >= gcodePlateY;
    scene.clipPlane = fromAbove ? gcodeKeepBelow : gcodeKeepAbove;
    // Vu du dessous, le tracé posé sur le plateau est éclairé par le haut : ses faces visibles sont sombres, on les relève.
    st.glassDiscMat.setFloat("gcodeGain", fromAbove ? 1 : 2.2);
  });
  gcodeBlurRT.onAfterRenderObservable.add(() => { scene.clipPlane = null; });
  const capturedInGcodeBlur = (m: BABYLON.AbstractMesh) =>
    m.name.startsWith(GCODE_MESH_PREFIX) && !m.name.includes('OffPlate') && !m.name.includes('PickHighlight');
  gcodeBlurRT.renderList = scene.meshes.filter(capturedInGcodeBlur);
  scene.onNewMeshAddedObservable.add((m) => {
    if (capturedInGcodeBlur(m) && gcodeBlurRT.renderList) gcodeBlurRT.renderList.push(m);
  });
  scene.onMeshRemovedObservable.add((m) => {
    const list = gcodeBlurRT.renderList;
    const i = list ? list.indexOf(m) : -1;
    if (list && i >= 0) list.splice(i, 1);
  });
  // Rendue à chaque image seulement quand un G-code est affiché (et que le plateau est en verre) ET que la
  // capture peut contenir quelque chose (cf. gcodeBlurNeeded : vue du dessus sans tracé enfoui = rien à
  // montrer) ; à l'extinction, une dernière capture, vide, efface l'image précédente.
  let gcodeBlurOn = false;
  const lowestTraceY = () => {
    let lowest = Infinity;
    for (const m of gcodeBlurRT.renderList ?? []) {
      if (m.isEnabled()) lowest = Math.min(lowest, m.getBoundingInfo().boundingBox.minimumWorld.y);
    }
    return lowest;
  };
  scene.onBeforeRenderObservable.add(() => {
    const root = scene.getTransformNodeByName(`${GCODE_MESH_PREFIX}Root`);
    const shown = !!root && root.isEnabled();
    const on = shown && gcodeBlurNeeded(camera.globalPosition.y, gcodePlateY, lowestTraceY());
    if (on === gcodeBlurOn) return;
    gcodeBlurOn = on;
    gcodeBlurRT.refreshRate = on ? 1 : 0;
    if (!on) gcodeBlurRT.resetRefreshCounter();
  });

  const onSetBlurLevel = (e: Event) => {
    const level = (e as CustomEvent<{ level: number }>).detail?.level;
    if (typeof level === 'number') {
      blurH.kernel = level;
      blurV.kernel = level;
      gcodeBlurH.kernel = level * GCODE_BLUR_SCALE;
      gcodeBlurV.kernel = level * GCODE_BLUR_SCALE;
    }
  };
  window.addEventListener('apex-set-blur-level', onSetBlurLevel);
  Object.assign(st, { onSetBlurLevel });
}

function setupGlassDiscMat(st: ViewportState) {
  const { RADIUS, blurRT, gcodeBlurRT, scene } = st;
  BABYLON.Effect.ShadersStore["glassDiscVertexShader"] = `
      precision highp float;
      attribute vec3 position;
      uniform mat4 worldViewProjection;
      varying vec4 vClip;
      void main(void) {
        vec4 outPosition = worldViewProjection * vec4(position, 1.0);
        gl_Position = outPosition;
        vClip = outPosition;
      }
    `;
  BABYLON.Effect.ShadersStore["glassDiscFragmentShader"] = `
      precision highp float;
      varying vec4 vClip;
      uniform sampler2D blurTex;
      uniform sampler2D gcodeTex;
      uniform float gcodeGain;
      void main(void) {
        vec2 ndc = vClip.xy / vClip.w;
        vec2 uv = ndc * 0.5 + 0.5;
        vec3 color = texture2D(blurTex, uv).rgb;
        // Trajectoire et tête enfouies sous le plateau (capture floutée, couleur prémultipliée).
        vec4 buried = texture2D(gcodeTex, uv);
        color = color * (1.0 - buried.a) + min(buried.rgb * gcodeGain, vec3(1.0));
        gl_FragColor = vec4(color, 1.0);
      }
    `;
  const glassDiscMat = new BABYLON.ShaderMaterial("glassDiscMat", scene, { vertex: "glassDisc", fragment: "glassDisc" }, {
    attributes: ["position"],
    uniforms: ["worldViewProjection", "gcodeGain"],
    samplers: ["blurTex", "gcodeTex"],
  });
  st.glassDiscMat = glassDiscMat;
  glassDiscMat.setFloat("gcodeGain", 1);
  glassDiscMat.setTexture("blurTex", blurRT);
  glassDiscMat.setTexture("gcodeTex", gcodeBlurRT);
  glassDiscMat.backFaceCulling = false;

  const glassDisc = BABYLON.MeshBuilder.CreateDisc("glassDisc", { radius: RADIUS, tessellation: 360 }, scene);
  glassDisc.rotation.x = Math.PI / 2;
  // Nettement au-dessus du fond quadrillé (backdrop, y = -0.05) : l'ancien écart de 0.03 mm
  // était trop fin pour se voir et frôlait le z-fighting à distance. Reste sous 1 mm pour ne
  // pas creuser d'écart visible avec les modèles, posés sur la surface du plateau — cf.
  // PLATE_SURFACE_Y, qui reprend ce même offset de 0.1 (voir handleDragEnd/onImportModel).
  glassDisc.position.y = 0.1;
  Object.assign(st, { glassDisc });
}

function setupCapturedInBlur(st: ViewportState) {
  const { PLATE_SURFACE_Y, blurRT, camera, glassDisc, glassDiscMat, scene, volumeRoot } = st;
  glassDisc.material = glassDiscMat;
  glassDisc.parent = volumeRoot;
  // Les maillages qui échantillonnent eux-mêmes `blurRT` (disque, boutons d'action du plateau)
  // n'y sont pas rendus : ils liraient la texture en cours d'écriture. La trajectoire G-code
  // non plus : entièrement au-dessus du disque, elle n'y ajouterait qu'un halo flou autour du
  // tracé, pour le prix d'un second rendu de lignes pouvant compter des millions de sommets.
  const capturedInBlur = (m: BABYLON.AbstractMesh) =>
    m !== glassDisc && !m.name.startsWith('plateAction') && !m.name.startsWith(GCODE_MESH_PREFIX);
  blurRT.renderList = scene.meshes.filter(capturedInBlur);
  // Axes du plateau. X et Y reposent sur le verre : vus du dessous ils sont entièrement derrière lui, mais le
  // depth-test ne les cache pas de façon fiable à angle rasant (écart de 0,1 mm) : on ne les trace donc nets que vus
  // du dessus. L'axe vertical dépasse du verre : toujours tracé net, le depth-test le coupe correctement.
  // Capture floutée : tous les axes n'y entrent que caméra sous le plateau (vus du dessus ils y feraient un halo).
  const fromAbove = () => camera.globalPosition.y >= PLATE_SURFACE_Y; // repère monde : le disque est local à volumeRoot (décalé de HEIGHT/2)
  const axisMeshes = () => scene.meshes.filter((m) => m.name.startsWith('originAxis'));
  const isVerticalAxis = (m: BABYLON.AbstractMesh) => m.name === 'originAxis1' || m.name === 'originAxisLetterPlane1';
  const setMainPassVisibility = () => axisMeshes().forEach((m) => { m.isVisible = isVerticalAxis(m) || fromAbove(); });
  // Le dessous d'un modèle posé est dans le même plan que le disque : vu d'en dessous, l'égalité de profondeur
  // faisait clignoter ce dessous, net, par-dessus le verre ; le disque est donc rapproché de la caméra (il gagne
  // l'égalité). Vu du dessus, jamais : les boutons du plateau partagent ce matériau et passeraient devant la grille,
  // et le disque recouvrirait les axes X et Y posés juste au-dessus du verre.
  scene.onBeforeRenderObservable.add(() => { glassDiscMat.zOffset = fromAbove() ? 0 : -4; });
  scene.onBeforeRenderObservable.add(setMainPassVisibility);
  blurRT.onBeforeRenderObservable.add(() => { const v = !fromAbove(); axisMeshes().forEach((m) => { m.isVisible = v; }); });
  blurRT.onAfterRenderObservable.add(setMainPassVisibility);
  scene.onNewMeshAddedObservable.add((m) => {
    if (capturedInBlur(m) && blurRT.renderList) blurRT.renderList.push(m);
  });
}

export function setupViewportPlate(st: ViewportState) {
  setupVolumeRoot(st);
  setupRtWidth(st);
  setupBlurH(st);
  setupCapturedInGcodeBlur(st);
  setupGlassDiscMat(st);
  setupCapturedInBlur(st);
}
