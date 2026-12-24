/** 라이브러리 없이 만든 WebGL 점구름. 형태 사이의 변형은 정점 셰이더(GPU)에서 계산합니다. */
export const SHAPES = ['구', '도넛', '큐브', '나선', '물결'] as const;

const VERT = `
attribute vec3 a; attribute vec3 b; attribute float seed;
uniform float mixv, time, aspect, scale, size; uniform vec2 rot, shift;
varying float vDepth;
void main() {
  float m = clamp(mixv * 1.4 - seed * 0.4, 0.0, 1.0);
  m = m * m * (3.0 - 2.0 * m);
  vec3 p = mix(a, b, m);
  p += sin(m * 3.14159) * 0.35 * vec3(sin(seed * 40.0), cos(seed * 71.0), sin(seed * 93.0));
  p += 0.012 * vec3(sin(time + seed * 60.0), cos(time * 1.3 + seed * 30.0), 0.0);
  float cy = cos(rot.y), sy = sin(rot.y), cx = cos(rot.x), sx = sin(rot.x);
  p = vec3(cy * p.x + sy * p.z, p.y, -sy * p.x + cy * p.z);
  p = vec3(p.x, cx * p.y - sx * p.z, sx * p.y + cx * p.z);
  float w = 3.2 - p.z;
  float fit = scale * min(1.0, aspect);
  gl_Position = vec4(p.x * fit * 2.4 / aspect + shift.x * w, p.y * fit * 2.4 + shift.y * w, 0.0, w);
  gl_PointSize = size * (3.2 / w);
  vDepth = p.z;
}`;

const FRAG = `
precision mediump float;
varying float vDepth; uniform float alpha;
void main() {
  if (length(gl_PointCoord - 0.5) > 0.5) discard;
  float near = clamp(vDepth * 0.5 + 0.5, 0.0, 1.0);
  gl_FragColor = vec4(mix(vec3(0.20, 0.42, 0.16), vec3(0.64, 1.0, 0.28), near), 1.0) * (alpha * (0.35 + 0.65 * near));
}`;

function shape(kind: number, count: number) {
  const out = new Float32Array(count * 3);
  const TAU = Math.PI * 2;
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const u = (i * 0.61803398875) % 1;
    const v = (i * 0.75487766625) % 1;
    let x = 0, y = 0, z = 0;
    if (kind === 0) {
      y = 1 - 2 * t;
      const r = Math.sqrt(1 - y * y);
      x = Math.cos(i * 2.39996323) * r;
      z = Math.sin(i * 2.39996323) * r;
    } else if (kind === 1) {
      const r = 0.82 + 0.32 * Math.cos(v * TAU);
      x = r * Math.cos(u * TAU);
      y = r * Math.sin(u * TAU);
      z = 0.32 * Math.sin(v * TAU);
    } else if (kind === 2) {
      const face = i % 6;
      const s = face % 2 ? 0.72 : -0.72;
      const p = (u * 2 - 1) * 0.72;
      const q = (v * 2 - 1) * 0.72;
      [x, y, z] = face < 2 ? [s, p, q] : face < 4 ? [p, s, q] : [p, q, s];
    } else if (kind === 3) {
      const angle = t * TAU * 5 + (i % 2) * Math.PI;
      const r = 0.55 + (u - 0.5) * 0.12;
      x = Math.cos(angle) * r;
      y = t * 2.2 - 1.1;
      z = Math.sin(angle) * r;
    } else {
      x = u * 2.4 - 1.2;
      z = v * 2.4 - 1.2;
      y = Math.sin(x * 4) * Math.cos(z * 4) * 0.28;
    }
    out.set([x, y, z], i * 3);
  }
  return out;
}

export type Frame = {
  from: number; to: number; mix: number; time: number;
  rotX: number; rotY: number; scale: number; size: number; alpha: number;
  shiftX?: number; shiftY?: number;
};

export function createPointCloud(canvas: HTMLCanvasElement, count: number) {
  const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  const program = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const buffers: WebGLBuffer[] = [];
  const upload = (data: Float32Array) => {
    const buffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    buffers.push(buffer);
    return buffer;
  };
  const shapes = SHAPES.map((_, k) => upload(shape(k, count)));
  const seeds = upload(Float32Array.from({ length: count }, (_, i) => (i * 0.5698402909) % 1));

  const loc = { a: gl.getAttribLocation(program, 'a'), b: gl.getAttribLocation(program, 'b'), seed: gl.getAttribLocation(program, 'seed') };
  Object.values(loc).forEach((l) => gl.enableVertexAttribArray(l));
  const u = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    mix: u('mixv'), time: u('time'), aspect: u('aspect'), scale: u('scale'),
    size: u('size'), rot: u('rot'), shift: u('shift'), alpha: u('alpha'),
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, seeds);
  gl.vertexAttribPointer(loc.seed, 1, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);

  return {
    draw(f: Frame) {
      const dpr = canvas.width / Math.max(1, canvas.clientWidth);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindBuffer(gl.ARRAY_BUFFER, shapes[f.from]!);
      gl.vertexAttribPointer(loc.a, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, shapes[f.to]!);
      gl.vertexAttribPointer(loc.b, 3, gl.FLOAT, false, 0, 0);
      gl.uniform1f(uniforms.mix, f.mix);
      gl.uniform1f(uniforms.time, f.time);
      gl.uniform1f(uniforms.aspect, canvas.width / Math.max(1, canvas.height));
      gl.uniform1f(uniforms.scale, f.scale);
      gl.uniform1f(uniforms.size, f.size * dpr);
      gl.uniform1f(uniforms.alpha, f.alpha);
      gl.uniform2f(uniforms.rot, f.rotX, f.rotY);
      gl.uniform2f(uniforms.shift, f.shiftX ?? 0, f.shiftY ?? 0);
      gl.drawArrays(gl.POINTS, 0, count);
    },
    dispose() {
      buffers.forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(program);
    },
  };
}
