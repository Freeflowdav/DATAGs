/*
  Draws Flowmate's body with WebGL: an orb made of see-through half shells that turn around its centre, two looser outer
  layers, and a pixel orbit that passes behind the orb and in front of it, below the eyes.

  It can also start as loose pixels (dot-assembly.ts) that take other shapes first. Once they have all flown home,
  they melt into the finished orb.

  All distances in the shader are in orb radii, so 1.0 is the edge of the orb at any size. The colours are the
  portal's: the data violet, the Ask me rose, and the violet and rose auras.
*/
import { createAssembly, type Progress, type Stage } from "./dot-assembly";
import { link, SHARED, type Linked } from "./dot-shader";

/** The canvas is this much wider than the orb, to leave room for the orbit. */
export const SPREAD = 1.75;

const FULL_SCREEN = `#version 300 es
in vec2 at;
void main() { gl_Position = vec4(at, 0.0, 1.0); }`;

const ORB = `#version 300 es
#define SOFT(d) clamp(fwidth(d), 0.001, 0.08)
${SHARED}
uniform float uRing;
out vec4 pixel;

/* The orbit at a point: x is brightness, y is 1 on the near side, z runs along the orbit. */
vec3 orbit(vec2 p) {
  vec2 q = turn(0.34 + 0.05 * sin(uTurn * 0.6)) * p;
  q /= vec2(1.5, 0.46);
  float around = atan(q.y, q.x);
  float off = (length(q) - 1.0) / 0.17;
  float band = exp(-off * off);
  float behind = fract((uOrbit - around) / TAU);
  float head = pow(1.0 - behind, 2.4);
  float second = 0.5 * pow(1.0 - fract(behind + 0.5), 4.0);
  float near = step(q.y, 0.0);
  float light = band * (0.2 + max(head, second) * (0.95 + 0.3 * uLift)) * mix(0.75, 1.0, near);
  return vec3(light, near, 0.5 + 0.5 * cos(around - 0.6));
}

void main() {
  vec2 px = gl_FragCoord.xy - 0.5 * uSize;
  vec2 p = px / uRadius;
  float aa = 1.0 / uRadius;
  float r = length(p);
  float angle = atan(p.y, p.x);
  vec4 c = vec4(0.0);
  vec2 cell = (floor(px / uPitch) + 0.5) * uPitch;
  vec2 m = cell / uRadius;
  float mr = length(m);
  // Pixels melt into the orb one grid square at a time, from the centre outwards.
  float whole = smoothstep(mr, mr + 0.35, uSolid * 1.75);

  // Outer layers: two slightly oval skins, lit at the rim, slipping around the orb.
  for (int i = 0; i < 2; i++) {
    float k = float(i);
    float at = uTurn * (0.5 - 0.95 * k) + k * 1.3;
    float edge = 1.035 + 0.05 * cos(2.0 * (angle - at)) + 0.02 * uLift;
    float fill = smoothstep(aa, -aa, r - edge);
    float rim = smoothstep(0.09, 0.0, edge - r) * fill;
    over(c, mix(mix(LILAC, ROSE, k), vec3(1.0), 0.15), fill * (0.2 + 0.4 * rim) * whole);
  }

  // The orb.
  float inside = smoothstep(aa, -aa, r - 1.0);
  if (inside * whole > 0.0) {
    vec3 col = surface(p) + (hash(gl_FragCoord.xy) - 0.5) * 0.035;
    over(c, clamp(col, 0.0, 1.0), inside * whole);
  }

  // The orbit, on a fixed grid of square pixels that grow as the light passes.
  vec3 o = orbit(m);
  float hidden = o.y < 0.5 && mr < 1.06 ? 0.0 : 1.0;
  float light = o.x * hidden;
  // The orb's own glow, broken into the same pixels, brightest where the head is passing.
  vec2 lead = turn(-0.34) * vec2(cos(uOrbit) * 1.5, sin(uOrbit) * 0.46);
  float glow = mr > 1.06 ? exp(-(mr - 1.06) * 7.0) * pow(max(0.0, 0.5 + 0.5 * dot(normalize(m), normalize(lead))), 3.0) : 0.0;
  light = max(light, glow * (0.42 + 0.3 * uLift)) * smoothstep(0.45, 1.0, uSolid) * uRing;
  if (light > 0.07) {
    float size = uPitch * mix(0.2, 0.43, smoothstep(0.05, 0.85, light));
    vec2 d = abs(px - cell);
    float square = smoothstep(0.5, -0.5, max(d.x, d.y) - size);
    float over_orb = smoothstep(1.03, 0.97, mr);
    vec3 outside = mix(mix(VIOLET, MAGENTA, o.z), mix(LILAC, ROSE, o.z), uDark);
    vec3 colour = mix(outside, mix(BLUSH, vec3(1.0), light), over_orb);
    over(c, colour, square * smoothstep(0.04, 0.55, light));
  }
  pixel = c;
}`;

export interface OrbFrame {
  turn: number;
  orbit: number;
  lift: number;
  solid: number;
  dark: boolean;
  /** The pixel orbit. Too coarse to read on a small Flowmate. */
  ring: boolean;
}

export interface Orb {
  /** Matches the drawing size to the canvas's size on screen, for an orb this many CSS pixels across. */
  resize: (across: number) => void;
  /** Moves the loose pixels on by this many seconds. True once they are all home. */
  assemble: (stage: Stage, seconds: number) => boolean;
  draw: (frame: OrbFrame) => void;
  dispose: () => void;
}

/** Null where WebGL 2 isn't available; the caller shows a still orb instead. `progress` starts it as loose pixels. */
export function createOrb(canvas: HTMLCanvasElement, progress?: Progress): Orb | null {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const orb = link(gl, FULL_SCREEN, ORB, ["uRing"]);
  const assembly = progress ? createAssembly(gl, progress) : null;
  if (!orb || (progress && !assembly)) return null;
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const screen = gl.createVertexArray();
  gl.bindVertexArray(screen);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(orb.program, "at");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  let width = 0;
  let height = 0;
  let radius = 0;
  let pitch = 0;

  return {
    resize(across) {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      // Even sizes keep the pixel grid centred on the orb.
      const even = (css: number) => Math.max(2, Math.round((css * ratio) / 2) * 2);
      const w = even(canvas.clientWidth);
      const h = even(canvas.clientHeight);
      // Nothing to lay out while Flowmate is being taken off the page.
      if (!across || (w === width && h === height)) return;
      width = canvas.width = w;
      height = canvas.height = h;
      radius = (across * ratio) / 2;
      pitch = Math.max(Math.round(3 * ratio), Math.round(radius / 12));
      gl.viewport(0, 0, w, h);
      assembly?.layOut({ radius, pitch, width, height, ratio });
    },
    assemble: (stage, seconds) => assembly?.step(stage, seconds) ?? true,
    draw({ turn, orbit, lift, solid, dark, ring }) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      const load = ({ program, at }: Linked) => {
        gl.useProgram(program);
        gl.uniform2f(at.uSize, width, height);
        gl.uniform1f(at.uRadius, radius);
        gl.uniform1f(at.uPitch, pitch);
        gl.uniform1f(at.uTurn, turn);
        gl.uniform1f(at.uOrbit, orbit);
        gl.uniform1f(at.uLift, lift);
        gl.uniform1f(at.uSolid, solid);
        gl.uniform1f(at.uDark, dark ? 1 : 0);
      };
      if (assembly && solid < 1) {
        load(assembly.shaders);
        assembly.draw();
      }
      if (solid > 0) {
        load(orb);
        gl.uniform1f(orb.at.uRing, ring ? 1 : 0);
        gl.bindVertexArray(screen);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    },
    dispose() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
