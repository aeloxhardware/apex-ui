// Outils WebGL2 du moteur d'explosion : programmes, images intermédiaires, textures.

type Gl = WebGL2RenderingContext;

/** Un seul triangle, qui couvre toute l'image ; `uv` va de (0, 0) en bas à gauche à (1, 1). */
const VERTEX = `out vec2 uv;
void main() {
  uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}`;

export interface Program {
  handle: WebGLProgram;
  at: (name: string) => WebGLUniformLocation | null;
}

const HEAD = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler3D;
`;

/** Lance la compilation, sans l'attendre : `isBuilt` dit quand elle est finie. Sans `vertex`, le programme couvre toute l'image. */
export function beginProgram(gl: Gl, fragment: string, vertex = VERTEX): WebGLProgram {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) continue;
    gl.shaderSource(shader, HEAD + source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  return program;
}

/** Vrai quand interroger ce programme ne bloquera plus la page. */
export function isBuilt(gl: Gl, program: WebGLProgram): boolean {
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  return !parallel || gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR) === true;
}

/** Programme prêt à l'emploi ; lève une erreur s'il ne se compile pas. */
export function finishProgram(gl: Gl, handle: WebGLProgram): Program {
  if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) {
    const logs = (gl.getAttachedShaders(handle) ?? []).map((shader) => gl.getShaderInfoLog(shader));
    throw new Error(`Explosion : ${[gl.getProgramInfoLog(handle), ...logs].join('\n')}`);
  }
  const known = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => {
    if (!known.has(name)) known.set(name, gl.getUniformLocation(handle, name));
    return known.get(name) ?? null;
  };
  return { handle, at };
}

export function setSampling(gl: Gl, target: number, filter: number, wrap: number) {
  gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(target, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(target, gl.TEXTURE_WRAP_T, wrap);
  if (target === gl.TEXTURE_3D) gl.texParameteri(target, gl.TEXTURE_WRAP_R, wrap);
}

export function createVolume(gl: Gl, format: number, side: number, wrap: number): WebGLTexture {
  const image = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_3D, image);
  gl.texStorage3D(gl.TEXTURE_3D, 1, format, side, side, side);
  setSampling(gl, gl.TEXTURE_3D, gl.LINEAR, wrap);
  return image;
}

export interface Target {
  frame: WebGLFramebuffer;
  image: WebGLTexture;
  width: number;
  height: number;
  free: () => void;
}

export function createTarget(gl: Gl, format: number, width: number, height: number): Target {
  const image = gl.createTexture();
  const frame = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, image);
  gl.texStorage2D(gl.TEXTURE_2D, 1, format, width, height);
  setSampling(gl, gl.TEXTURE_2D, gl.LINEAR, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, image, 0);
  const free = () => {
    gl.deleteFramebuffer(frame);
    gl.deleteTexture(image);
  };
  return { frame, image, width, height, free };
}

/** Branche les images d'un programme, dans l'ordre donné. */
export function bindImages(gl: Gl, program: Program, images: readonly (readonly [string, number, WebGLTexture | null])[]) {
  images.forEach(([name, target, image], unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(target, image);
    gl.uniform1i(program.at(name), unit);
  });
}
