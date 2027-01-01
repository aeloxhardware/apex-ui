/** Compile et relie un programme WebGL2 de l'Assistant ; `at` rend la place d'une variable, cherchée une seule fois. */
export type Gl = WebGL2RenderingContext;

export function linkProgram(gl: Gl, vertex: string, fragment: string, attributes: readonly string[]) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attributes.forEach((name, i) => gl.bindAttribLocation(program, i, name));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Assistant en 3D indisponible :', gl.getProgramInfoLog(program));
    return null;
  }
  const places = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => {
    if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
    return places.get(name) ?? null;
  };
  return { program, at };
}
export type Program = NonNullable<ReturnType<typeof linkProgram>>;

/** Envoie des sommets ; `widths` : composantes de chaque attribut. */
export function upload(gl: Gl, data: Float32Array, widths: readonly number[], indices?: Uint16Array) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const stride = 4 * widths.reduce((a, b) => a + b, 0);
  let offset = 0;
  widths.forEach((width, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, width, gl.FLOAT, false, stride, offset);
    offset += 4 * width;
  });
  if (indices) {
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  }
  gl.bindVertexArray(null);
  return { vao, indexed: indices !== undefined, count: indices ? indices.length : data.length / (stride / 4) };
}

/** De petits carrés face à nous, un par ligne de `rows` ; `widths` : composantes de chaque attribut, `most` : leur nombre au plus. */
export function createSprites(gl: Gl, widths: readonly number[], most: number) {
  const floats = widths.reduce((a, b) => a + b, 0);
  const data = new Float32Array(most * floats);
  const vao = gl.createVertexArray();
  const buffer = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  let offset = 0;
  widths.forEach((width, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, width, gl.FLOAT, false, 4 * floats, offset);
    gl.vertexAttribDivisor(i, 1);
    offset += 4 * width;
  });
  gl.bindVertexArray(null);
  const draw = (rows: readonly (readonly number[])[]) => {
    const shown = rows.slice(-most);
    shown.forEach((row, i) => data.set(row, i * floats));
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, shown.length);
    gl.bindVertexArray(null);
  };
  return { draw };
}
