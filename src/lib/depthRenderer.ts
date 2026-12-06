import { DEPTH_STRENGTH } from '../config';
import type { CaveFrame } from './sequence';

const VERTEX_SRC = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SRC = `
precision highp float;
uniform sampler2D uColor;
uniform sampler2D uDepth;
uniform vec2 uPointer;
uniform vec2 uStrength;
uniform vec2 uCoverScale;
varying vec2 vUv;
void main() {
  vec2 uv = (vUv - 0.5) * uCoverScale + 0.5;
  float depth = texture2D(uDepth, uv).r;
  vec2 displaced = uv + uPointer * uStrength * (depth - 0.5) * 2.0;
  displaced = clamp(displaced, vec2(0.002), vec2(0.998));
  gl_FragColor = texture2D(uColor, displaced);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Unable to create WebGL shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) || 'Shader compile error';
    gl.deleteShader(shader);
    throw new Error(log);
  }
  return shader;
}

export class DepthRenderer {
  private host: HTMLElement;
  private canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext | null;
  private program: WebGLProgram | null;
  private buffer: WebGLBuffer | null;
  private colorTex: WebGLTexture | null;
  private depthTex: WebGLTexture | null;
  private uColorLoc: WebGLUniformLocation | null;
  private uDepthLoc: WebGLUniformLocation | null;
  private uPointerLoc: WebGLUniformLocation | null;
  private uStrengthLoc: WebGLUniformLocation | null;
  private uCoverScaleLoc: WebGLUniformLocation | null;
  private uploadedFrameIndex: number;

  constructor(host: HTMLElement, ariaLabel = 'Journey through an ice cave') {
    this.host = host;
    this.canvas = document.createElement('canvas');
    this.canvas.style.display = 'block';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.setAttribute('role', 'img');
    this.canvas.setAttribute('aria-label', ariaLabel);
    this.host.appendChild(this.canvas);

    this.gl = null;
    this.program = null;
    this.buffer = null;
    this.colorTex = null;
    this.depthTex = null;
    this.uColorLoc = null;
    this.uDepthLoc = null;
    this.uPointerLoc = null;
    this.uStrengthLoc = null;
    this.uCoverScaleLoc = null;
    this.uploadedFrameIndex = -1;

    const gl = this.canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) {
      console.warn('[DepthRenderer] WebGL unavailable');
      return;
    }
    this.gl = gl;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SRC);
    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('[DepthRenderer] Program link error:', gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return;
    }

    this.program = program;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    this.buffer = buffer;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    this.uColorLoc = gl.getUniformLocation(program, 'uColor');
    this.uDepthLoc = gl.getUniformLocation(program, 'uDepth');
    this.uPointerLoc = gl.getUniformLocation(program, 'uPointer');
    this.uStrengthLoc = gl.getUniformLocation(program, 'uStrength');
    this.uCoverScaleLoc = gl.getUniformLocation(program, 'uCoverScale');

    this.colorTex = this.createTexture(gl);
    this.depthTex = this.createTexture(gl);

    gl.uniform1i(this.uColorLoc, 0);
    gl.uniform1i(this.uDepthLoc, 1);
    gl.uniform2f(this.uStrengthLoc, DEPTH_STRENGTH.x, DEPTH_STRENGTH.y);
  }

  private createTexture(gl: WebGLRenderingContext): WebGLTexture | null {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  }

  getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  getUploadedFrameIndex(): number {
    return this.uploadedFrameIndex;
  }

  draw(frame: CaveFrame | null, pointerX: number, pointerY: number): boolean {
    const gl = this.gl;
    if (!gl || !this.program || !frame) return false;

    const cssW = this.canvas.clientWidth;
    const cssH = this.canvas.clientHeight;
    if (!cssW || !cssH) return false;

    const isMobile = window.innerWidth < 1024;
    const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(cssW * dpr));
    const height = Math.max(1, Math.round(cssH * dpr));

    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }

    gl.viewport(0, 0, width, height);

    if (this.uploadedFrameIndex !== frame.index) {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.colorTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, frame.color);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.depthTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, frame.depth);

      this.uploadedFrameIndex = frame.index;
    }

    const view = width / height;
    const image = 1920 / 1080;
    const scaleX = view > image ? 1 : view / image;
    const scaleY = view > image ? image / view : 1;

    gl.useProgram(this.program);
    gl.uniform2f(this.uPointerLoc, pointerX, pointerY);
    gl.uniform2f(this.uCoverScaleLoc, scaleX, scaleY);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    return true;
  }

  destroy(): void {
    const gl = this.gl;
    if (gl) {
      if (this.colorTex) gl.deleteTexture(this.colorTex);
      if (this.depthTex) gl.deleteTexture(this.depthTex);
      if (this.buffer) gl.deleteBuffer(this.buffer);
      if (this.program) gl.deleteProgram(this.program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
    this.gl = null;
    this.program = null;
    this.buffer = null;
    this.colorTex = null;
    this.depthTex = null;
    if (this.canvas.parentNode === this.host) {
      this.host.removeChild(this.canvas);
    }
  }
}
