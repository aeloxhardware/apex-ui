import * as BABYLON from 'babylonjs';

/** Direction de la lumière par mm descendu : l'ombre part vers la droite et l'avant. */
const SLANT = { x: 0.32, z: -0.2 };
const SIZE_PX = 1024;

BABYLON.Effect.ShadersStore['plateShadowVertexShader'] = `
precision highp float;
attribute vec3 position;
uniform mat4 world;
uniform float uPlateY;
uniform float uSpan;
uniform vec2 uCenter;
uniform vec2 uSlant;
void main(void) {
  vec3 p = (world * vec4(position, 1.0)).xyz;
  vec2 onPlate = p.xz + uSlant * max(p.y - uPlateY, 0.0);
  gl_Position = vec4((onPlate - uCenter) / uSpan * 2.0, 0.5, 1.0);
}`;
BABYLON.Effect.ShadersStore['plateShadowFragmentShader'] = `
precision highp float;
void main(void) { gl_FragColor = vec4(1.0); }`;

/** Somme qui change dès qu'un modèle bouge, apparaît ou disparaît. */
function signature(models: Iterable<BABYLON.AbstractMesh>): number {
  let sum = 0;
  let rank = 1;
  for (const model of models) {
    rank += 1;
    if (!model.isEnabled()) continue;
    const m = model.getWorldMatrix().m;
    for (let i = 0; i < 16; i++) sum += (m[i] ?? 0) * (rank * 31 + i * 7.3);
    sum += rank * 1000 + model.getChildMeshes(false).length;
  }
  return sum;
}

/**
 * Ombre portée des modèles, projetée à plat sur le plateau dans une texture (blanc = ombre). Recalculée seulement quand un
 * modèle change : une image immobile ne coûte rien.
 */
export function createPlateShadow(scene: BABYLON.Scene, plateY: number, spanMm: number, models: () => Iterable<BABYLON.AbstractMesh>) {
  const texture = new BABYLON.RenderTargetTexture('plateShadowRT', SIZE_PX, scene, { generateMipMaps: false });
  texture.clearColor = new BABYLON.Color4(0, 0, 0, 1);
  texture.wrapU = texture.wrapV = BABYLON.Texture.CLAMP_ADDRESSMODE;
  texture.refreshRate = 0;
  texture.samples = Math.min(4, scene.getEngine().getCaps().maxMSAASamples);
  // Caméra propre, très large : un modèle hors de l'écran garde son ombre.
  const eye = new BABYLON.TargetCamera('plateShadowEye', new BABYLON.Vector3(0, 5000, 0), scene, false);
  eye.setTarget(BABYLON.Vector3.Zero());
  eye.fov = 1.2;
  eye.maxZ = 20000;
  texture.activeCamera = eye;
  scene.customRenderTargets.push(texture);

  const material = new BABYLON.ShaderMaterial(
    'plateShadowMat',
    scene,
    { vertex: 'plateShadow', fragment: 'plateShadow' },
    { attributes: ['position'], uniforms: ['world', 'uPlateY', 'uSpan', 'uCenter', 'uSlant'] },
  );
  material.backFaceCulling = false;
  material.disableDepthWrite = true;
  material.setFloat('uPlateY', plateY);
  material.setFloat('uSpan', spanMm);
  material.setVector2('uCenter', BABYLON.Vector2.Zero());
  material.setVector2('uSlant', new BABYLON.Vector2(SLANT.x, SLANT.z));

  let last = Number.NaN;
  const observer = scene.onBeforeRenderObservable.add(() => {
    const now = signature(models());
    if (now === last) return;
    const meshes = [...models()].flatMap((m) => [m, ...m.getChildMeshes(false)]).filter((m) => m.getTotalVertices() > 0);
    // Shader pas encore compilé : on réessaie à l'image suivante, sinon l'ombre manquerait jusqu'au prochain mouvement.
    if (!meshes.every((m) => material.isReady(m))) return;
    last = now;
    texture.renderList = meshes;
    texture.setMaterialForRendering(meshes, material);
    texture.resetRefreshCounter();
  });
  return {
    texture,
    spanMm,
    /** Plateau sur lequel l'ombre est tracée ; elle est refaite à l'image suivante. */
    center: (x: number, z: number) => {
      material.setVector2('uCenter', new BABYLON.Vector2(x, z));
      last = Number.NaN;
    },
    dispose: () => {
      scene.onBeforeRenderObservable.remove(observer);
    },
  };
}
