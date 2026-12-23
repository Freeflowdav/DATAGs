/*
  The pixels that become Dot while the first assessment is prepared. The same pixels take three shapes:

    0 fetching    they stream in from eight places around the card and settle into a turning globe
    1 analysing   the globe opens into a bar graph: seven bars on a baseline, each rising and falling on its own,
                  because there is no score to show yet
    2 ready       everything spirals into the middle and lands on Dot's own pixel grid

  A few extra pixels keep streaming in for as long as the first two stages last. Distances are in orb radii from the
  middle of the canvas, y up.
*/
import { link, SHARED } from "./dot-shader";

export type Stage = 0 | 1 | 2;

/** How far each change has got, 0 to 1. Kept by the caller, so it survives a new canvas (a theme change). */
export interface Progress {
  /** Starts below 0, because the beams outside have to reach the card first. */
  arrived: number;
  dial: number;
  home: number;
  /** How far the pixels have melted into the finished orb. */
  solid: number;
}

/** Seconds each change takes. */
const ARRIVE = 3.2;
/** Seconds before the first pixel comes in. */
const LAG = 0.3;
const OPEN = 1.9;
const COLLAPSE = 1.7;

/** Where to pick up when the page opens part way through. */
export const startAt = (stage: Stage): Progress => ({ arrived: stage > 0 ? 1 : -LAG / ARRIVE, dial: stage > 1 ? 1 : 0, home: 0, solid: 0 });
/** The finished picture of each stage, for reduced motion. */
export const settledAt = (stage: Stage): Progress => ({ arrived: 1, dial: stage > 0 ? 1 : 0, home: stage > 1 ? 1 : 0, solid: stage > 1 ? 1 : 0 });

/** The eight places pixels come in from, two on each side of the card: how far along it, from the left or the top. */
const SOURCES = { top: [0.72, 0.22], right: [0.4, 0.86], bottom: [0.14, 0.7], left: [0.62, 0.12] } as const;

/* ---------- the globe ---------- */

/** Rough outlines of the land, as longitude and latitude. */
const LAND: [number, number][][] = [
  [[-17, 21], [-9, 32], [10, 37], [20, 32], [33, 31], [37, 20], [43, 12], [51, 12], [42, -2], [40, -15], [33, -26], [20, -35], [14, -22], [9, -1], [8, 5], [-8, 5], [-17, 14]],
  [[-9, 37], [-9, 43], [-2, 48], [8, 54], [20, 55], [30, 60], [42, 67], [70, 72], [105, 77], [140, 73], [180, 68], [178, 63], [160, 60], [157, 52], [142, 55], [135, 44], [127, 38], [121, 30], [110, 20], [106, 10], [103, 2], [99, 8], [97, 16], [90, 22], [85, 19], [80, 13], [77, 8], [73, 17], [70, 22], [62, 25], [57, 26], [59, 22], [52, 16], [43, 13], [35, 28], [36, 36], [27, 37], [22, 38], [15, 41], [5, 43], [0, 39]],
  [[5, 59], [14, 68], [28, 71], [30, 62], [22, 60], [12, 56]],
  [[-168, 66], [-156, 71], [-125, 70], [-95, 72], [-80, 68], [-64, 60], [-56, 52], [-66, 45], [-75, 38], [-81, 31], [-81, 26], [-90, 30], [-97, 26], [-95, 18], [-87, 20], [-83, 10], [-78, 8], [-92, 15], [-105, 21], [-114, 30], [-124, 40], [-125, 49], [-135, 58], [-152, 59], [-165, 55], [-160, 60]],
  [[-78, 8], [-62, 10], [-50, 0], [-35, -6], [-39, -18], [-48, -27], [-58, -38], [-66, -46], [-69, -54], [-74, -50], [-72, -30], [-71, -18], [-81, -5]],
  [[114, -22], [122, -18], [131, -12], [142, -11], [153, -26], [150, -37], [140, -38], [131, -32], [115, -34]],
  [[-55, 60], [-20, 70], [-20, 81], [-60, 82], [-70, 77]],
  [[95, 5], [105, -6], [118, -9], [118, 5], [110, 2]],
  [[131, 32], [141, 37], [145, 44], [140, 41], [136, 35]],
  [[-5, 50], [1, 52], [-3, 58], [-6, 56]],
];

function onLand(lon: number, lat: number) {
  return LAND.some((ring) => {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [x1, y1] = ring[i];
      const [x2, y2] = ring[j];
      if (y1 > lat !== y2 > lat && lon < ((x2 - x1) * (lat - y1)) / (y2 - y1) + x1) inside = !inside;
    }
    return inside;
  });
}

/** Evenly spread points: all of them on land, one in seven at sea. x, y, z, then 1 for land. */
function globePoints(count: number) {
  const points: [number, number, number, number][] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - ((i + 0.5) / count) * 2;
    const ring = Math.sqrt(1 - y * y);
    const lon = (golden * i) % (Math.PI * 2);
    const x = Math.sin(lon) * ring;
    const z = Math.cos(lon) * ring;
    const land = onLand((Math.atan2(x, z) * 180) / Math.PI, (Math.asin(y) * 180) / Math.PI);
    if (land || i % 7 === 0) points.push([x, y, z, land ? 1 : 0]);
  }
  return points;
}

/* ---------- the bar graph ---------- */

const COLUMN = 1;
const LABEL = 3;
/** Has no place on the graph, so it waits out of sight until Dot forms. */
const SPARE = 4;
/** Keeps streaming in from the sides. */
const FEED = 5;

/** x, y, which part it belongs to, how far up that part it is, and which bar. */
type Slot = [number, number, number, number, number];

/** Seven bars, two pixels wide each, on a baseline. `px` is one CSS pixel in orb radii. */
function barSlots(px: number): Slot[] {
  const slots: Slot[] = [];
  const bars = 7;
  const rows = 12;
  for (let c = 0; c < bars; c++) {
    for (let dx = 0; dx < 2; dx++) {
      for (let r = 0; r < rows; r++) {
        slots.push([((c - (bars - 1) / 2) * 18 + dx * 6 - 3) * px, (r * 6 - 36) * px, COLUMN, (r + 0.5) / rows, c]);
      }
    }
  }
  // The baseline under the bars.
  for (let i = -11; i <= 11; i++) slots.push([i * 6 * px, -42 * px, LABEL, 0, 0]);
  return slots;
}

/* ---------- drawing ---------- */

const VERTEX = `#version 300 es
#define SOFT(d) 0.05
#define PARTICLE 0.6
${SHARED}
uniform vec4 uStep;   // how far the pixels have arrived, opened into the bars, gone home; then how strong the feed is
uniform float uTime;
uniform float uPx;    // one CSS pixel, device pixels
in vec3 home;    // its square on Dot's grid, counted from the centre; then how far out that is
in vec4 globe;   // its place on the globe, then 1 on land
in vec4 dial;    // its place on the bar graph, which part, how far along it
in vec4 path;    // where it comes in; hue; a number of its own
in float group;  // which bar
out vec4 tint;

float ease(float t) { return t * t * (3.0 - 2.0 * t); }
/* One pixel's share of a change: they leave at different times, and each takes "span" of it. */
float share(float all, float wait, float span) { return clamp((all * (1.0 + span) - wait) / span, 0.0, 1.0); }

void main() {
  float own = path.w;
  float kind = dial.z;
  vec3 low = mix(MAGENTA, ROSE, uDark);
  vec3 high = mix(VIOLET, LILAC, uDark);
  vec2 edge = 0.5 * uSize / uRadius;

  if (kind > 4.5) {
    float t = fract(uTime * (0.16 + 0.1 * home.z) + own);
    vec2 p = mix(path.xy, normalize(path.xy) * 1.5, ease(t));
    p += vec2(-path.y, path.x) * 0.06 * sin(t * 3.14159) * (globe.x - 0.5);
    float a = uStep.w * smoothstep(0.0, 0.1, t) * smoothstep(1.0, 0.7, t) * smoothstep(-edge.y, -edge.y + 0.5, p.y);
    tint = vec4(mix(high, low, path.z) * a, a);
    gl_PointSize = uPx * PARTICLE * mix(2.0, 3.5, globe.y);
    gl_Position = vec4(p / edge, 0.0, 1.0);
    return;
  }

  // In from the side of the card, onto the globe.
  float arriving = share(uStep.x, own, 0.36);
  float in1 = ease(arriving);
  vec3 g = globe.xyz;
  // Turns eastwards, with India facing the front as the globe fills in, and leans so it sits near the middle.
  g.xz = turn(2.3 - uTime * 0.28) * g.xz;
  g.yz = turn(0.3) * g.yz;
  vec2 p = mix(path.xy, g.xy * 1.55, in1);
  p += vec2(-path.y, path.x) * 0.1 * sin(arriving * 3.14159) * (fract(own * 7.3) - 0.3);
  float front = smoothstep(-0.25, 0.55, g.z);
  float onGlobe = mix(mix(0.05, 0.34, front), mix(0.12, 1.0, front), globe.w);
  float alpha = mix(0.9, onGlobe, smoothstep(0.7, 1.0, arriving)) * smoothstep(0.0, 0.1, arriving);
  float size = uPx * PARTICLE * mix(3.0, mix(1.8, mix(2.4, 3.6, front), globe.w), in1);

  // The globe opens into the bar graph.
  float in2 = ease(share(uStep.y, 0.75 * own + 0.25 * dial.w, 0.7));
  float lit = 1.0;
  float rest = 0.2;
  if (kind < 1.5) {
    float tall = 0.52 + 0.26 * sin(uTime * 0.8 + group * 1.9) + 0.16 * sin(uTime * 1.45 + group * 0.7);
    lit = smoothstep(0.05, -0.05, dial.w - tall);
    rest = 0.1;
  } else {
    lit = kind < 3.5 ? 0.35 : 0.0;
    rest = 0.0;
  }
  p = mix(turn(0.5 * sin(in2 * 3.14159)) * p, dial.xy, in2);
  alpha = mix(alpha, mix(rest, 0.95, lit), in2);
  size = mix(size, uPx * PARTICLE * (kind > 2.5 ? 3.0 : 4.0), in2);
  vec3 col = mix(low, high, smoothstep(-1.5, 0.9, p.y + 0.45 * p.x));
  col = mix(col, mix(high, low, path.z), 0.6 * (1.0 - in1));

  // Everything spirals into the middle and lands on Dot's grid.
  vec2 place = home.xy * uPitch / uRadius;
  float leaving = share(uStep.z, 0.7 * home.z + 0.3 * own, 0.8);
  float in3 = ease(leaving);
  p = mix(turn(-2.2 * in3) * p, place, in3);
  bool eye = abs(abs(place.x) - 0.17) < 0.09 && abs(place.y - 0.167) < 0.165;
  if (in3 > 0.0) {
    col = mix(col, eye ? vec3(1.0) : surface(place), smoothstep(0.35, 1.0, leaving));
    col = mix(col, vec3(1.0), 0.6 * smoothstep(0.7, 0.92, leaving) * smoothstep(1.0, 0.92, leaving));
    alpha = mix(alpha, 1.0, smoothstep(0.1, 0.6, leaving));
    size = mix(size, uPitch - 2.0, in3);
  }

  alpha *= smoothstep(-edge.y, -edge.y + 0.5, p.y);
  tint = vec4(col * alpha, alpha);
  gl_PointSize = size;
  gl_Position = vec4(p / edge, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec4 tint;
out vec4 pixel;
void main() { pixel = tint; }`;

/** A steady 0 to 1 value for a number, so a rebuilt picture looks the same. */
const chance = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

const FEEDS = 720;
const INPUTS = [
  ["home", 3],
  ["globe", 4],
  ["dial", 4],
  ["path", 4],
  ["group", 1],
] as const;
const FLOATS = INPUTS.reduce((n, [, size]) => n + size, 0);

export function createAssembly(gl: WebGL2RenderingContext, progress: Progress) {
  const shaders = link(gl, VERTEX, FRAGMENT, ["uStep", "uTime", "uPx"]);
  if (!shaders) return null;
  const { program, at } = shaders;

  const array = gl.createVertexArray();
  const buffer = gl.createBuffer();
  gl.bindVertexArray(array);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  let offset = 0;
  for (const [name, size] of INPUTS) {
    const input = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(input);
    gl.vertexAttribPointer(input, size, gl.FLOAT, false, FLOATS * 4, offset);
    offset += size * 4;
  }

  const globe = globePoints(6200);
  let count = 0;
  let time = 0;
  let feed = 0;
  let ratio = 1;

  return {
    shaders,
    /** Works out every pixel's places for this size of canvas. All sizes in device pixels. */
    layOut(size: { radius: number; pitch: number; width: number; height: number; ratio: number }) {
      const { radius, pitch } = size;
      ratio = size.ratio;
      const halfW = size.width / 2 / radius;
      const halfH = size.height / 2 / radius;

      const homes: [number, number, number][] = [];
      const reach = Math.ceil(radius / pitch);
      for (let i = -reach; i < reach; i++) {
        for (let j = -reach; j < reach; j++) {
          const away = (Math.hypot(i + 0.5, j + 0.5) * pitch) / radius;
          if (away <= 0.97) homes.push([i + 0.5, j + 0.5, away]);
        }
      }
      const slots = barSlots(ratio / radius);

      /** Just outside the side of the card a pixel comes from, near one of that side's two sources. */
      const entry = (n: number): [number, number] => {
        const side = Math.floor(chance(n + 0.11) * 4);
        const which = chance(n + 0.29) < 0.5 ? 0 : 1;
        const off = (chance(n + 0.23) + chance(n + 0.37) - 1) * 0.35;
        if (side === 0) return [(SOURCES.top[which] * 2 - 1) * halfW + off, halfH + 0.05];
        if (side === 1) return [halfW + 0.05, (1 - SOURCES.right[which] * 2) * halfH + off];
        if (side === 2) return [(SOURCES.bottom[which] * 2 - 1) * halfW + off, -halfH - 0.05];
        return [-halfW - 0.05, (1 - SOURCES.left[which] * 2) * halfH + off];
      };

      // Dealt out in a mixed order, so neighbours on the globe don't stay neighbours on the bars.
      const order = globe.map((_, i) => i).sort((a, b) => chance(a + 0.77) - chance(b + 0.77));
      const data: number[] = [];
      order.forEach((from, i) => {
        const slot = slots[i] ?? [0, 0, SPARE, 0, 0];
        const spot = homes[Math.floor(chance(i + 0.51) * homes.length)];
        data.push(...(homes[i] ?? spot), ...globe[from], ...slot.slice(0, 4), ...entry(i), chance(i + 0.9), chance(i + 0.6), slot[4]);
      });
      for (let i = 0; i < FEEDS; i++) {
        const n = i + 5000;
        data.push(0, 0, chance(n), chance(n + 0.2), chance(n + 0.4), 0, 0, 0, 0, FEED, 0, ...entry(n), chance(n + 0.9), chance(n + 0.6), 0);
      }
      count = data.length / FLOATS;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    },
    step(stage: Stage, seconds: number) {
      time += seconds;
      progress.arrived = Math.min(1, progress.arrived + seconds / ARRIVE);
      if (stage > 0) progress.dial = Math.min(1, progress.dial + seconds / OPEN);
      if (stage > 1) progress.home = Math.min(1, progress.home + seconds / COLLAPSE);
      feed += ((stage < 2 && progress.arrived > 0 ? 1 : 0) - feed) * (1 - Math.exp(-seconds * 3));
      return progress.home === 1;
    },
    /** Call after loading `shaders`. */
    draw() {
      gl.uniform4f(at.uStep, progress.arrived, progress.dial, progress.home, feed);
      gl.uniform1f(at.uTime, time);
      gl.uniform1f(at.uPx, ratio);
      gl.bindVertexArray(array);
      gl.drawArrays(gl.POINTS, 0, count);
    },
  };
}
