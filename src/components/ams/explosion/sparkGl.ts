// Dessin des particules et de leurs traînées : un rectangle par volute, tous en un seul appel (ADR 0019).
import { LIGHT } from './blastGrid';
import { MAX_MARKS, SPARK_STRIDE } from './blastSparks';
import { bindImages, type Program } from './glTools';

type Gl = WebGL2RenderingContext;

interface SparkLook {
  /** Rectangle visible dans le repère de l'explosion. */
  sight: readonly [number, number, number, number];
  presence: number;
  noise: WebGLTexture;
}

export type SparkPainter = (marks: readonly number[], look: SparkLook) => void;

const FLOAT = Float32Array.BYTES_PER_ELEMENT;

export function createSparkPainter(gl: Gl, program: Program): SparkPainter {
  const cells = new Float32Array(MAX_MARKS * SPARK_STRIDE);
  const fields = gl.createVertexArray();
  const buffer = gl.createBuffer();
  gl.bindVertexArray(fields);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, cells.byteLength, gl.DYNAMIC_DRAW);
  for (const place of [0, 1]) {
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, 4, gl.FLOAT, false, SPARK_STRIDE * FLOAT, place * 4 * FLOAT);
    gl.vertexAttribDivisor(place, 1);
  }
  gl.bindVertexArray(null);
  return (marks, { sight, presence, noise }) => {
    if (marks.length === 0) return;
    cells.set(marks);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.useProgram(program.handle);
    bindImages(gl, program, [['uBruit', gl.TEXTURE_3D, noise]]);
    gl.uniform3f(program.at('uLumiere'), ...LIGHT);
    gl.uniform4f(program.at('uVue'), ...sight);
    gl.uniform1f(program.at('uPresence'), presence);
    gl.bindVertexArray(fields);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, cells, 0, marks.length);
    gl.enable(gl.BLEND);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, marks.length / SPARK_STRIDE);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  };
}
