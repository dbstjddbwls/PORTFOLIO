/**
 * 라이브러리 없이 만든 WebGL 점구름.
 * 형태(shape)는 "점들의 3D 좌표 목록"이고, 두 형태 사이의 변형은 정점 셰이더(GPU)가 계산합니다.
 */

/** 형태 번호. 0~4는 3D 실습(화면 이름은 demos.json의 three.shapes), 5~6은 첫 화면용입니다. */
export const SHAPE = { sphere: 0, donut: 1, cube: 2, helix: 3, wave: 4, chart: 5, network: 6 } as const;

// 정점 셰이더: 점 하나하나의 화면 위치와 크기를 정합니다
const VERT = `
attribute vec3 a; attribute vec3 b; attribute float seed;   // 이전 형태 좌표, 다음 형태 좌표, 점마다 다른 난수
uniform float mixv, time, aspect, scale, size; uniform vec2 rot, shift;
varying float vDepth;
void main() {
  // 1) 변형: 점마다 출발 시점을 다르게 해서 a에서 b로 옮깁니다
  float m = clamp(mixv * 1.4 - seed * 0.4, 0.0, 1.0);
  m = m * m * (3.0 - 2.0 * m);                               // 시작과 끝을 부드럽게
  vec3 p = mix(a, b, m);
  p += sin(m * 3.14159) * 0.35 * vec3(sin(seed * 40.0), cos(seed * 71.0), sin(seed * 93.0)); // 중간에 흩어졌다 모임
  p += 0.012 * vec3(sin(time + seed * 60.0), cos(time * 1.3 + seed * 30.0), 0.0);            // 잔떨림

  // 2) 회전: Y축(좌우) 다음에 X축(위아래)
  float cy = cos(rot.y), sy = sin(rot.y), cx = cos(rot.x), sx = sin(rot.x);
  p = vec3(cy * p.x + sy * p.z, p.y, -sy * p.x + cy * p.z);
  p = vec3(p.x, cx * p.y - sx * p.z, sx * p.y + cx * p.z);

  // 3) 원근 투영: 카메라(z=3.2)에 가까울수록 크게 보입니다
  float w = 3.2 - p.z;
  float fit = scale * min(1.0, aspect);                      // 세로 화면에서는 폭에 맞춰 줄임
  gl_Position = vec4(p.x * fit * 2.4 / aspect + shift.x * w, p.y * fit * 2.4 + shift.y * w, 0.0, w);
  gl_PointSize = size * (3.2 / w);
  vDepth = p.z;
}`;

// 조각 셰이더: 점의 색을 정합니다 (둥근 모양, 가까우면 밝은 연두색)
const FRAG = `
precision mediump float;
varying float vDepth; uniform float alpha;
void main() {
  if (length(gl_PointCoord - 0.5) > 0.5) discard;
  float near = clamp(vDepth * 0.5 + 0.5, 0.0, 1.0);
  gl_FragColor = vec4(mix(vec3(0.20, 0.42, 0.16), vec3(0.64, 1.0, 0.28), near), 1.0) * (alpha * (0.35 + 0.65 * near));
}`;

type Vec3 = [number, number, number];
const TAU = Math.PI * 2;
const frac = (n: number) => n - Math.floor(n);

/** 두 점 a→b 사이 s(0~1) 위치. thick만큼 흩뿌려 선에 두께를 줍니다. */
function onLine(a: Vec3, b: Vec3, s: number, thick: number, v: number, w: number): Vec3 {
  return [
    a[0] + (b[0] - a[0]) * s + (v - 0.5) * thick,
    a[1] + (b[1] - a[1]) * s + (w - 0.5) * thick,
    a[2] + (b[2] - a[2]) * s + (frac(v + w) - 0.5) * thick,
  ];
}

/** 중심 c, 반지름 r인 구의 표면 위 한 점 */
function onSphere(c: Vec3, r: number, v: number, w: number): Vec3 {
  const y = 1 - 2 * v;
  const ring = Math.sqrt(1 - y * y);
  return [c[0] + r * ring * Math.cos(w * TAU), c[1] + r * y, c[2] + r * ring * Math.sin(w * TAU)];
}

// ── 라인 차트 ─────────────────────────────────────────
const FRONT = [-0.45, -0.15, -0.3, 0.1, -0.02, 0.4, 0.72]; // 앞쪽 선의 데이터 값(y)
const BACK = [-0.6, -0.5, -0.25, -0.35, -0.05, -0.1, 0.18]; // 뒤쪽 선의 데이터 값(y)
const FLOOR = -0.7;
const chartX = (k: number) => -1.1 + (k * 2.2) / (FRONT.length - 1);

/** t(0~1)로 점이 맡을 부분을 나눕니다. u·v·w는 0~1 난수입니다. */
function chartPoint(t: number, u: number, v: number, w: number): Vec3 {
  const last = FRONT.length - 1;
  const k = Math.floor(u * last); // 몇 번째 선분인지
  const s = frac(u * last); // 선분 안에서의 위치
  const point = Math.floor(u * FRONT.length); // 몇 번째 데이터 점인지

  if (t < 0.3) return onLine([chartX(k), FRONT[k]!, 0.3], [chartX(k + 1), FRONT[k + 1]!, 0.3], s, 0.045, v, w); // 앞쪽 선
  if (t < 0.42) return onSphere([chartX(point), FRONT[point]!, 0.3], 0.07, v, w); // 데이터 점
  if (t < 0.58) return onLine([chartX(k), BACK[k]!, -0.25], [chartX(k + 1), BACK[k + 1]!, -0.25], s, 0.03, v, w); // 뒤쪽 선
  if (t < 0.7) {
    const top = FRONT[k]! + (FRONT[k + 1]! - FRONT[k]!) * s;
    return [chartX(k) + (s * 2.2) / last, FLOOR + (top - FLOOR) * v, 0.3]; // 선 아래를 채우는 면
  }
  if (t < 0.86) {
    // 바닥 격자: 가로선 4개 + 데이터 위치마다 세로선
    if (w < 0.55) return [u * 2.4 - 1.2, FLOOR, -0.55 + Math.floor(v * 4) * 0.37];
    return [chartX(point), FLOOR, v * 1.11 - 0.55];
  }
  if (w < 0.85) return [u * 2.4 - 1.2, FLOOR + (1 + Math.floor(v * 4)) * 0.36, -0.55]; // 뒤쪽 벽 눈금선
  return [-1.2, FLOOR + u * 1.5, -0.55]; // 세로축
}

// ── 네트워크 ──────────────────────────────────────────
const HALF = 0.3; // 가운데 정육면체의 반 변 길이
const NODES: { at: Vec3; r: number }[] = [
  { at: [-1.05, 0.55, 0.15], r: 0.17 },
  { at: [0.05, 0.98, -0.4], r: 0.13 },
  { at: [1.05, 0.55, 0.3], r: 0.15 },
  { at: [1.12, -0.42, -0.35], r: 0.17 },
  { at: [0.35, -0.9, 0.45], r: 0.12 },
  { at: [-0.98, -0.6, -0.35], r: 0.14 },
];
const LINKS = [[0, 1], [2, 3], [4, 5]] as const; // 구체끼리 잇는 선

function networkPoint(t: number, u: number, v: number, w: number): Vec3 {
  if (t < 0.18) {
    // 정육면체의 모서리 12개
    const edge = Math.floor(u * 12);
    const axis = Math.floor(edge / 4);
    const p: Vec3 = [0, 0, 0];
    p[axis] = (frac(u * 12) * 2 - 1) * HALF;
    p[(axis + 1) % 3] = edge % 2 ? HALF : -HALF;
    p[(axis + 2) % 3] = edge % 4 < 2 ? HALF : -HALF;
    return p;
  }
  if (t < 0.3) {
    // 정육면체의 면 6개
    const face = Math.floor(w * 6);
    const p: Vec3 = [0, 0, 0];
    const axis = Math.floor(face / 2);
    p[axis] = face % 2 ? HALF : -HALF;
    p[(axis + 1) % 3] = (u * 2 - 1) * HALF;
    p[(axis + 2) % 3] = (v * 2 - 1) * HALF;
    return p;
  }

  const n = Math.floor(u * NODES.length);
  const node = NODES[n]!;
  if (t < 0.7) return onSphere(node.at, node.r, v, w); // 주변에 떠 있는 구체

  if (t < 0.92) {
    // 정육면체 표면에서 구체 표면까지 잇는 선
    const start = HALF / Math.max(...node.at.map(Math.abs));
    const end = 1 - node.r / Math.hypot(...node.at);
    const s = start + (end - start) * frac(u * NODES.length);
    return onLine([0, 0, 0], node.at, s, 0.018, v, w);
  }
  const [from, to] = LINKS[Math.floor(u * LINKS.length)]!;
  return onLine(NODES[from]!.at, NODES[to]!.at, 0.12 + frac(u * LINKS.length) * 0.76, 0.014, v, w);
}

/** 형태 하나의 좌표를 점 count개만큼 만듭니다. [x, y, z, x, y, z, ...] */
function shape(kind: number, count: number) {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    // t는 순서대로, u·v·w는 고르게 퍼지는 가짜 난수
    const t = i / count;
    const u = (i * 0.61803398875) % 1;
    const v = (i * 0.75487766625) % 1;
    const w = (i * 0.41421356237) % 1;
    let x = 0, y = 0, z = 0;
    if (kind === SHAPE.sphere) {
      y = 1 - 2 * t;
      const r = Math.sqrt(1 - y * y);
      x = Math.cos(i * 2.39996323) * r;
      z = Math.sin(i * 2.39996323) * r;
    } else if (kind === SHAPE.donut) {
      const r = 0.82 + 0.32 * Math.cos(v * TAU);
      x = r * Math.cos(u * TAU);
      y = r * Math.sin(u * TAU);
      z = 0.32 * Math.sin(v * TAU);
    } else if (kind === SHAPE.cube) {
      const face = i % 6;
      const s = face % 2 ? 0.72 : -0.72;
      const p = (u * 2 - 1) * 0.72;
      const q = (v * 2 - 1) * 0.72;
      [x, y, z] = face < 2 ? [s, p, q] : face < 4 ? [p, s, q] : [p, q, s];
    } else if (kind === SHAPE.helix) {
      const angle = t * TAU * 5 + (i % 2) * Math.PI;
      const r = 0.55 + (u - 0.5) * 0.12;
      x = Math.cos(angle) * r;
      y = t * 2.2 - 1.1;
      z = Math.sin(angle) * r;
    } else if (kind === SHAPE.wave) {
      x = u * 2.4 - 1.2;
      z = v * 2.4 - 1.2;
      y = Math.sin(x * 4) * Math.cos(z * 4) * 0.28;
    } else if (kind === SHAPE.chart) {
      [x, y, z] = chartPoint(t, u, v, w);
    } else {
      [x, y, z] = networkPoint(t, u, v, w);
    }
    out.set([x, y, z], i * 3);
  }
  return out;
}

/** 한 프레임을 그릴 때 넘기는 값 */
export type Frame = {
  from: number; to: number; mix: number; time: number; // from→to 형태를 mix(0~1)만큼 섞음
  rotX: number; rotY: number; scale: number; size: number; alpha: number;
  shiftX?: number; shiftY?: number; // 화면 중심에서의 이동(-1~1)
};

/** 캔버스에 점구름을 준비합니다. from/to는 kinds 배열 안의 순번입니다. WebGL이 없으면 null. */
export function createPointCloud(
  canvas: HTMLCanvasElement,
  count: number,
  kinds: number[] = [SHAPE.sphere, SHAPE.donut, SHAPE.cube, SHAPE.helix, SHAPE.wave],
) {
  const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  // 셰이더 두 개를 컴파일해 하나의 프로그램으로 묶습니다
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

  // 좌표는 처음 한 번만 GPU에 올려 두고 매 프레임 재사용합니다
  const buffers: WebGLBuffer[] = [];
  const upload = (data: Float32Array) => {
    const buffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    buffers.push(buffer);
    return buffer;
  };
  const shapes = kinds.map((kind) => upload(shape(kind, count)));
  const seeds = upload(Float32Array.from({ length: count }, (_, i) => (i * 0.5698402909) % 1));

  // 셰이더의 변수 위치를 찾아 둡니다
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
  gl.blendFunc(gl.ONE, gl.ONE); // 겹친 점은 더 밝게

  return {
    draw(f: Frame) {
      const dpr = canvas.width / Math.max(1, canvas.clientWidth);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      // 섞을 두 형태의 좌표를 a, b에 연결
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
