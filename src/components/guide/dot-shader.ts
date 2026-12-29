/*
  What Flowmate's finished orb (dot-orb.ts) and the pixels that build it (dot-assembly.ts) share: the shader inputs, the
  portal's colours, the orb's surface, and the helper that compiles a pair of shaders.
*/

export const SHARED = `
precision highp float;
uniform vec2 uSize;     // canvas, device pixels
uniform float uRadius;  // orb radius, device pixels
uniform float uPitch;   // pixel grid, device pixels
uniform float uTurn;    // how far the shells have turned
uniform float uOrbit;   // how far along the orbit the bright head is
uniform float uLift;    // 0 at rest, 1 while Flowmate is greeting or talking
uniform float uSolid;   // 0 while Flowmate is loose pixels, 1 once it is whole
uniform float uDark;

const float TAU = 6.2831853;
const vec3 VIOLET = vec3(0.333, 0.275, 0.878);
const vec3 DEEP = vec3(0.278, 0.149, 0.925);
const vec3 LILAC = vec3(0.702, 0.549, 1.0);
const vec3 MAGENTA = vec3(0.808, 0.243, 0.612);
const vec3 ROSE = vec3(1.0, 0.624, 0.812);
const vec3 BLUSH = vec3(1.0, 0.784, 0.894);
const vec3 PEACH = vec3(1.0, 0.761, 0.627);

mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

/* Lays colour c over what is there. Premultiplied. */
void over(inout vec4 base, vec3 c, float a) { base = vec4(c * a, a) + base * (1.0 - a); }

/* The way shell k faces. Each one turns about its own axis, some of them backwards. */
vec3 facing(float k) {
  float a = uTurn * (0.55 + 0.13 * k) * (mod(k, 2.0) < 0.5 ? 1.0 : -1.0) + k * 1.27;
  vec3 n = vec3(cos(a), 0.0, sin(a));
  n.xy = turn(0.55 + k * 1.05) * n.xy;
  n.yz = turn(0.35 + k * 0.7) * n.yz;
  return n;
}

/* The orb's colour at a point inside it. */
vec3 surface(vec2 p) {
  float r = length(p);
  float z = sqrt(max(0.0, 1.0 - r * r));
  float up = p.y * 0.72 + p.x * 0.5;
  vec3 pale = mix(mix(BLUSH, vec3(1.0, 0.95, 0.975), smoothstep(-0.2, -1.0, up)), LILAC, smoothstep(-0.1, 1.1, up));
  vec3 col = mix(pale, mix(ROSE, VIOLET, smoothstep(-0.9, 0.5, up)), 0.45 * uDark);

  // Half shells. Each covers the side of the orb it faces, seen on the far wall and then on the near one.
  for (int side = 0; side < 2; side++) {
    vec3 s = vec3(p, side == 0 ? -z : z);
    float weight = side == 0 ? 0.2 : 0.42;
    for (int i = 0; i < 5; i++) {
      vec3 n = facing(float(i));
      // Most shells stop short of half way round, so pale crescents of the orb show between them.
      float d = dot(s, n) - (i == 0 ? -0.25 : 0.12);
      float w = SOFT(d);
      float cover = smoothstep(-w, w, d);
      float tone = smoothstep(-0.85, 0.55, up + 0.35 * d);
      vec3 tint = mix(mix(ROSE, MAGENTA, smoothstep(-1.0, -0.1, up)), mix(VIOLET, DEEP, smoothstep(0.1, 0.9, up)), tone);
      tint = mix(tint, MAGENTA, 0.55 * exp(-dot(p - vec2(-0.12, -0.12), p - vec2(-0.12, -0.12)) * 5.0));
      col = mix(col, tint, cover * weight);
      // A lit lip where the shell ends.
      col += vec3(1.0, 0.8, 0.93) * 0.14 * (weight / 0.42) * smoothstep(0.05, 0.0, d) * cover;
    }
  }

  // A deeper centre, so the white eyes stay clear whatever passes behind them.
  vec2 e = (p - vec2(0.0, 0.12)) * vec2(1.0, 1.2);
  col = mix(col, DEEP, 0.5 * exp(-dot(e, e) * 7.5));

  // Glass: light along the rim, a warm bounce below, one soft window of light.
  float rim = pow(1.0 - z, 3.0);
  col = mix(col, mix(PEACH, BLUSH, smoothstep(-0.9, 0.2, p.y)), rim * 0.55);
  float window = smoothstep(0.7, 0.86, r) * smoothstep(0.97, 0.88, r) * smoothstep(0.75, 0.15, abs(atan(p.y, p.x) - 2.25));
  col = mix(col, vec3(1.0), window * 0.5);
  return clamp(col, 0.0, 1.0);
}
`;

const UNIFORMS = ["uSize", "uRadius", "uPitch", "uTurn", "uOrbit", "uLift", "uSolid", "uDark"] as const;

/** `extra` names the inputs only this pair of shaders has. Null if it doesn't compile. */
export function link(gl: WebGL2RenderingContext, vertex: string, fragment: string, extra: readonly string[] = []) {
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
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (import.meta.env.DEV) for (const s of gl.getAttachedShaders(program) ?? []) console.error(gl.getShaderInfoLog(s));
    return null;
  }
  const at = Object.fromEntries([...UNIFORMS, ...extra].map((name) => [name, gl.getUniformLocation(program, name)]));
  return { program, at };
}

export type Linked = NonNullable<ReturnType<typeof link>>;
