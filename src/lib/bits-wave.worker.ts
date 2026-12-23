/**
 * Draws light flowing through tiny 0s and 1s. It runs beside the page, so it stays smooth
 * while the page is busy locking or unlocking.
 */
type Start = {
  id: number;
  canvas: OffscreenCanvas;
  /** On-screen size, and how many real pixels each of its pixels has. */
  width: number;
  height: number;
  ratio: number;
  /** Start fully covered instead of closing over what is below. */
  covered: boolean;
  /** For people who asked for less motion. */
  still: boolean;
};
export type ToWave = { start: Start } | { finish: number } | { stop: number };

const CLOSE = 700;
const OPEN = 1400;
/** Locking a photo can take less than a second, which is too short to see. */
const SHORTEST = 2200;

const SHADER = `
precision highp float;
uniform vec2 size;
uniform float ratio, time, open;

float hash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}
float line(vec2 p, vec2 a, vec2 b) {
  vec2 d = b - a;
  return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0));
}
/* Where the light is, a little apart for each color, which gives it rainbow edges. */
vec3 wave(vec2 p) {
  vec2 u = p / max(size.x, size.y) - 0.5 * size / max(size.x, size.y);
  u += 0.13 * sin(vec2(u.y * 5.0 + time * 0.9, u.x * 4.4 - time * 0.7));
  float turn = time * 0.45;
  float place = dot(u, vec2(cos(turn), sin(turn))) - 0.34 * sin(time * 0.8);
  vec3 s = vec3(place - 0.035, place, place + 0.035);
  return exp(-s * s * mix(12.0, 34.0, step(0.0, place)));
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio;
  vec2 cell = vec2(7.0, 10.0);
  vec2 id = floor(p / cell);
  vec2 q = p - (id + 0.5) * cell;
  float seed = hash(id);
  float digit = step(0.5, hash(id + floor(time * 0.8 + seed * 9.0)));
  float zero = abs(length(vec2(q.x, max(0.0, abs(q.y) - 1.3))) - 1.75);
  float one = min(line(q, vec2(0.3, -3.0), vec2(0.3, 3.0)), line(q, vec2(0.3, -3.0), vec2(-1.2, -1.9)));
  float ink = clamp((0.48 - mix(zero, one, digit)) * ratio + 0.5, 0.0, 1.0);

  vec2 edge = min(p, size - p);
  float inside = smoothstep(0.0, 22.0, min(edge.x, edge.y));
  vec3 light = wave((id + 0.5) * cell) * inside;
  vec3 color = vec3(0.07) + light * 0.13 + ink * (0.045 + light * 0.95);

  /* Opens from the middle, one digit at a time, with a bright rim. */
  float far = distance((id + 0.5) * cell, size * 0.5) / length(size * 0.5);
  float front = open * 1.5 - far - seed * 0.25;
  float cover = 1.0 - smoothstep(0.0, 0.1, front);
  float rim = smoothstep(-0.22, 0.0, front) * (1.0 - smoothstep(0.0, 0.24, front));
  rim *= ink * smoothstep(0.0, 0.08, open) * (1.0 - smoothstep(0.92, 1.0, open));
  gl_FragColor = vec4(color * cover + rim, max(cover, rim));
}`;

type Item = Start & { pen: OffscreenCanvasRenderingContext2D; since: number; finish: boolean; opening?: number };
const items = new Map<number, Item>();
let painter: ReturnType<typeof makePainter> | undefined;
let running = false;

/** One hidden canvas draws for all, because browsers only allow a few of these. */
function makePainter() {
  const canvas = new OffscreenCanvas(1, 1);
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true });
  if (!gl) throw new Error("NO_WEBGL");
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, "attribute vec2 at; void main() { gl_Position = vec4(at, 0.0, 1.0); }"],
    [gl.FRAGMENT_SHADER, SHADER],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("NO_WEBGL");
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  // One triangle that is larger than the canvas.
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(program, "at"), 2, gl.FLOAT, false, 0, 0);
  const place = (name: string) => gl.getUniformLocation(program, name);
  const [size, ratio, time, open] = [place("size"), place("ratio"), place("time"), place("open")];

  return (item: Item, now: number, opened: number) => {
    const { width, height } = item.canvas;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    gl.uniform2f(size, item.width, item.height);
    gl.uniform1f(ratio, item.ratio);
    gl.uniform1f(time, item.still ? 2 : ((now / 1000) * 2) % 3600);
    gl.uniform1f(open, opened);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    item.pen.clearRect(0, 0, width, height);
    item.pen.drawImage(canvas, 0, 0);
  };
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const end = (id: number) => {
  items.delete(id);
  postMessage(id);
};

function frame() {
  const now = performance.now();
  for (const [id, item] of items) {
    const age = now - item.since;
    if (item.finish && item.opening === undefined && age > (item.still ? 0 : SHORTEST)) item.opening = now;
    if (item.opening !== undefined) {
      const done = (now - item.opening) / (item.still ? 1 : OPEN);
      painter!(item, now, smooth(Math.min(1, done)));
      if (done >= 1) end(id);
    } else {
      painter!(item, now, item.covered || item.still ? 0 : 1 - smooth(Math.min(1, age / CLOSE)));
    }
  }
  running = items.size > 0;
  if (running) requestAnimationFrame(frame);
}

addEventListener("message", ({ data }: MessageEvent<ToWave>) => {
  if ("stop" in data) items.delete(data.stop);
  else if ("finish" in data) {
    const item = items.get(data.finish);
    if (item) item.finish = true;
    else postMessage(data.finish);
  } else {
    try {
      painter ??= makePainter();
      const pen = data.start.canvas.getContext("2d")!;
      items.set(data.start.id, { ...data.start, pen, since: performance.now(), finish: false });
    } catch {
      return postMessage(data.start.id);
    }
    if (!running) {
      running = true;
      frame();
    }
  }
});
