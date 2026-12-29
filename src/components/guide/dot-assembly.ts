/*
  The pixels that become Flowmate while the first assessment is prepared. One set of pixels takes three shapes:

    0 fetching    they stream in from eight places around the card and settle into a turning globe. There are just enough
                  to fill it, so the streams run dry; then it turns, and a faint band of light passes over it now and then
    1 analysing   the globe stops, unrolls flat like a map, and every pixel slides into the bar in front of it: seven
                  bars, each rising and falling on its own, because there is no score to show yet
    2 ready       everything spirals into the middle and lands on Flowmate's own pixel grid

  Each change waits for the one before it to finish. Distances are in orb radii from the middle of the canvas, y up.
*/
import { link, SHARED } from "./dot-shader";

export type Stage = 0 | 1 | 2;

/** How far each change has got, 0 to 1. Kept by the caller, so it survives a new canvas (a theme change). */
export interface Progress {
  /** Starts below 0, because the beams outside have to reach the card first. */
  arrived: number;
  chart: number;
  home: number;
  /** How far the globe has turned, in radians. */
  spin: number;
  /** How far the pixels have melted into the finished orb. */
  solid: number;
}

/** Seconds each change takes. */
const ARRIVE = 3.4;
/** Seconds before the first pixel comes in. */
const LAG = 0.3;
const OPEN = 2.8;
const COLLAPSE = 1.7;

/** The globe turns eastwards, with India facing the front as it fills in. Radians, and radians a second. */
const FACING = -2.3;
const TURNING = 0.28;
/** How it lies once it is full. */
const FULL = FACING + ARRIVE * TURNING;
/** How quickly it comes to rest before it unrolls. */
const BRAKE = 4;

/** The band of light: seconds from one to the next, seconds each takes to cross, and the wait before the first. */
const GLINT = { every: 5, crosses: 2, first: 0.4 };

/** Where to pick up when the page opens part way through. */
export const startAt = (stage: Stage): Progress => ({ arrived: stage > 0 ? 1 : -LAG / ARRIVE, chart: stage > 1 ? 1 : 0, home: 0, spin: stage > 0 ? FULL : FACING, solid: 0 });
/** The finished picture of each stage, for reduced motion. */
export const settledAt = (stage: Stage): Progress => ({
  arrived: 1,
  chart: stage > 0 ? 1 : 0,
  home: stage > 1 ? 1 : 0,
  spin: FULL,
  solid: stage > 1 ? 1 : 0,
});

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

/** The same angle, from -pi to pi. */
const wrap = (angle: number) => angle - Math.PI * 2 * Math.round(angle / (Math.PI * 2));

/** Evenly spread points: all of them on land, one in seven at sea. Longitude and latitude in radians, then 1 for land. */
function globePoints(count: number) {
  const points: [number, number, number][] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - ((i + 0.5) / count) * 2;
    const lon = (golden * i) % (Math.PI * 2);
    const lat = Math.asin(y);
    const degrees = 180 / Math.PI;
    const land = onLand(wrap(lon) * degrees, lat * degrees);
    if (land || i % 7 === 0) points.push([lon, lat, land ? 1 : 0]);
  }
  return points;
}

/* ---------- the bar graph ---------- */

const BARS = 7;
/** CSS pixels: from one spot on the graph's grid to the next, from one bar to the next, and where the baseline is. */
const BAR = { grid: 3, step: 27, floor: -60 };
/** Spots side by side in a bar, and up a full one. Pixels share a spot when their bar is short. */
const ACROSS = 6;
const UP = 39;
/** Pixels in the baseline. */
const FLOOR = (BARS - 1) * (BAR.step / BAR.grid) + ACROSS;

/** x in CSS pixels, how far up its bar, which bar (-1 for the baseline), and how long it waits before it moves. */
type Slot = [number, number, number, number];

/**
 * Gives every pixel a place on the bar graph. The globe is shared out from left to right as it lies when unrolled, and
 * from bottom to top inside each bar, so a pixel only goes to the bar in front of it.
 */
function dealBars(places: { lon: number; lat: number }[]): Slot[] {
  const slots: Slot[] = new Array(places.length);
  // The lowest pixels make the baseline.
  const upwards = places.map((_, i) => i).sort((a, b) => places[a].lat - places[b].lat);
  const across = (list: number[]) => list.sort((a, b) => places[a].lon - places[b].lon);
  across(upwards.slice(0, FLOOR)).forEach((i, n) => {
    slots[i] = [(n - (FLOOR - 1) / 2) * BAR.grid, 0, -1, chance(i + 0.33)];
  });
  const rest = across(upwards.slice(FLOOR));
  for (let bar = 0; bar < BARS; bar++) {
    const own = rest.slice(Math.round((bar / BARS) * rest.length), Math.round(((bar + 1) / BARS) * rest.length));
    own.sort((a, b) => places[a].lat - places[b].lat);
    const rows = Math.ceil(own.length / ACROSS);
    for (let row = 0; row < rows; row++) {
      across(own.slice(row * ACROSS, (row + 1) * ACROSS)).forEach((i, n) => {
        const x = (bar - (BARS - 1) / 2) * BAR.step + (n - (ACROSS - 1) / 2) * BAR.grid;
        slots[i] = [x, row / rows, bar, chance(i + 0.33)];
      });
    }
  }
  return slots;
}

/* ---------- drawing ---------- */

const VERTEX = `#version 300 es
#define SOFT(d) 0.05
#define PARTICLE 0.6
#define BAR_GRID ${BAR.grid.toFixed(1)}
#define BAR_UP ${UP.toFixed(1)}
#define BAR_FLOOR ${BAR.floor.toFixed(1)}
${SHARED}
uniform vec4 uStep;   // how far the pixels have arrived, become the bars, gone home; then where the band of light is
uniform float uTime;
uniform float uSpin;
uniform float uPx;    // one CSS pixel, device pixels
in vec3 home;    // its square on Flowmate's grid, counted from the centre; then how far out that is
in vec3 globe;   // its longitude and latitude, then 1 on land
in vec4 bar;     // its place on the bar graph: x, how far up, which bar, how long it waits
in vec4 path;    // where it comes in; hue; a number of its own
out vec4 tint;

float ease(float t) { return t * t * (3.0 - 2.0 * t); }
/* One pixel's share of a change: they leave at different times, and each takes "span" of it. */
float share(float all, float wait, float span) { return clamp((all * (1.0 + span) - wait) / span, 0.0, 1.0); }

void main() {
  float own = path.w;
  vec3 low = mix(MAGENTA, ROSE, uDark);
  vec3 high = mix(VIOLET, LILAC, uDark);
  vec2 edge = 0.5 * uSize / uRadius;

  // In from the side of the card, onto the globe.
  float arriving = share(uStep.x, own, 0.36);
  float in1 = ease(arriving);
  // The globe unrolls: its surface bends less and less around the middle until it is a flat map that fits the card.
  float flat1 = ease(clamp(uStep.y / 0.55, 0.0, 1.0));
  float bend = max(1.0 - flat1, 0.001);
  float lon = globe.x + uSpin;
  float ring = mix(cos(globe.y), 1.0, flat1);
  vec3 g = vec3(ring * sin(lon * bend) / bend, mix(sin(globe.y), globe.y, flat1), cos(globe.y) + ring * (cos(lon * bend) - 1.0) / bend);
  g.yz = turn(0.3 * bend) * g.yz;
  float widest = bend > 0.5 ? 1.0 / bend : sin(3.14159 * bend) / bend;
  g.xy *= vec2(min(mix(1.0, 0.5, flat1), edge.x * 0.9 / (1.55 * widest)), mix(1.0, 0.55, flat1));
  vec2 p = mix(path.xy, g.xy * 1.55, in1);
  p += vec2(-path.y, path.x) * 0.1 * sin(arriving * 3.14159) * (fract(own * 7.3) - 0.3);
  float front = mix(smoothstep(-0.25, 0.55, g.z), 1.0, flat1);
  float onGlobe = mix(mix(0.05, 0.34, front), mix(0.12, 1.0, front), globe.z);
  float alpha = mix(0.9, onGlobe, smoothstep(0.7, 1.0, arriving)) * smoothstep(0.0, 0.1, arriving);
  float size = uPx * PARTICLE * mix(3.0, mix(1.8, mix(2.4, 3.6, front), globe.z), in1);

  // A band of light crosses the full globe now and then, and brings up the sea as it goes.
  float glint = exp(-pow((g.x + 0.5 * g.y - uStep.w) / 0.24, 2.0)) * front * (1.0 - flat1);
  alpha = mix(alpha, 1.0, (globe.z > 0.5 ? 0.6 : 0.3) * glint);
  size *= 1.0 + 0.2 * glint;

  // Then every pixel slides into its bar.
  float in2 = ease(share(clamp((uStep.y - 0.4) / 0.6, 0.0, 1.0), bar.w, 1.2));
  float tall = 0.56 + 0.26 * sin(uTime * 0.8 + bar.z * 1.9) + 0.16 * sin(uTime * 1.45 + bar.z * 0.7);
  float up = bar.z < 0.0 ? 0.0 : 2.0 + floor(bar.y * tall * BAR_UP);
  p = mix(p, vec2(bar.x, BAR_FLOOR + up * BAR_GRID) * uPx / uRadius, in2);
  alpha = mix(alpha, bar.z < 0.0 ? 0.5 : 0.95, in2);
  size = mix(size, uPx * PARTICLE * 3.0, in2);
  vec3 col = mix(low, high, smoothstep(-1.5, 0.9, p.y + 0.45 * p.x));
  col = mix(col, uDark > 0.5 ? vec3(1.0) : ROSE, 0.55 * glint);
  col = mix(col, mix(high, low, path.z), 0.6 * (1.0 - in1));

  // Everything spirals into the middle and lands on Flowmate's grid.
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

const INPUTS = [
  ["home", 3],
  ["globe", 3],
  ["bar", 4],
  ["path", 4],
] as const;
const FLOATS = INPUTS.reduce((n, [, size]) => n + size, 0);

export function createAssembly(gl: WebGL2RenderingContext, progress: Progress) {
  const shaders = link(gl, VERTEX, FRAGMENT, ["uStep", "uTime", "uSpin", "uPx"]);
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

  // Dealt out in a mixed order, so neighbours on the globe come in from different sides.
  const globe = globePoints(7800)
    .map((point, i) => ({ point, order: chance(i + 0.77) }))
    .sort((a, b) => a.order - b.order)
    .map(({ point: [lon, lat, land] }) => ({ lon, lat, land }));
  let slots: Slot[] | null = null;
  /** Where the globe comes to rest. The longitudes count from there once the bars are dealt. */
  let rest = 0;
  let homes: [number, number, number][] = [];
  let entries: [number, number][] = [];
  let time = 0;
  let lit = -GLINT.first;
  let ratio = 1;
  let count = 0;

  const upload = () => {
    const data: number[] = [];
    globe.forEach(({ lon, lat, land }, i) => {
      const spot = homes[i] ?? homes[Math.floor(chance(i + 0.51) * homes.length)];
      data.push(...spot, lon, lat, land, ...(slots?.[i] ?? [0, 0, 0, 0]), ...entries[i], chance(i + 0.9), chance(i + 0.6));
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    count = globe.length;
  };
  /** Works out which bar each pixel goes to, from how the globe will lie when it stops. */
  const deal = (stopsAt: number) => {
    rest = stopsAt;
    for (const place of globe) place.lon = wrap(place.lon + rest);
    slots = dealBars(globe);
  };

  return {
    shaders,
    /** Works out every pixel's places for this size of canvas. All sizes in device pixels. */
    layOut(size: { radius: number; pitch: number; width: number; height: number; ratio: number }) {
      const { radius, pitch } = size;
      ratio = size.ratio;
      const halfW = size.width / 2 / radius;
      const halfH = size.height / 2 / radius;

      homes = [];
      const reach = Math.ceil(radius / pitch);
      for (let i = -reach; i < reach; i++) {
        for (let j = -reach; j < reach; j++) {
          const away = (Math.hypot(i + 0.5, j + 0.5) * pitch) / radius;
          if (away <= 0.97) homes.push([i + 0.5, j + 0.5, away]);
        }
      }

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

      entries = globe.map((_, i) => entry(i));
      if (progress.chart > 0 && !slots) deal(progress.spin);
      upload();
    },
    step(stage: Stage, seconds: number) {
      // Nothing moves until the canvas has a size.
      if (!count) return false;
      time += seconds;
      progress.arrived = Math.min(1, progress.arrived + seconds / ARRIVE);
      const full = progress.arrived === 1;
      if (stage > 0 && full && !slots) {
        deal(progress.spin + TURNING / BRAKE);
        upload();
      }
      if (slots) {
        progress.spin += (rest - progress.spin) * (1 - Math.exp(-seconds * BRAKE));
        if (progress.chart === 1 && stage > 1) progress.home = Math.min(1, progress.home + seconds / COLLAPSE);
        progress.chart = Math.min(1, progress.chart + seconds / OPEN);
      } else {
        progress.spin += TURNING * seconds;
      }
      // A band already on its way finishes; no new one starts once the globe opens.
      if (full && (!slots || lit % GLINT.every < GLINT.crosses)) lit += seconds;
      return progress.home === 1;
    },
    /** Call after loading `shaders`. */
    draw() {
      const crossed = lit < 0 ? 1 : Math.min(1, (lit % GLINT.every) / GLINT.crosses);
      gl.uniform4f(at.uStep, progress.arrived, progress.chart, progress.home, -2 + 4 * crossed);
      gl.uniform1f(at.uSpin, progress.spin - rest);
      gl.uniform1f(at.uTime, time);
      gl.uniform1f(at.uPx, ratio);
      gl.bindVertexArray(array);
      gl.drawArrays(gl.POINTS, 0, count);
    },
  };
}
