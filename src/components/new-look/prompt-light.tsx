import { useEffect, useRef, useState } from "react";
import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from "motion/react";

/*
  The two moving parts of PromptBar from React Bits (reactbits.dev), for the Ask me box in the new look: the light
  along the bottom edge, and the send arrow that turns into a stop square.
*/

const VERTEX = `#version 300 es
out vec2 uv;
void main(){
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv;
uniform float time;
uniform float power;
uniform vec3 accent;
out vec4 fragColor;

float grain(vec2 p) {
  return fract(52.982 * fract(dot(p, vec2(0.06711,0.00584))));
}

void main(){
  float t = time * 0.75;
  float x = uv.x;
  float y = uv.y;
  float edge = pow(abs(x * 2.0 - 1.0), 3.0);
  float z = y / (0.27 + edge * 0.5 + power * 0.10);
  float flute = fract(uv.x * 64.0 + y * (2.9 * x - 1.45)) - 0.5;
  float lens = flute / sqrt(0.35 - flute * flute);
  float a = x * 7.0 + 1.25 * sin(x * 3.2 + t) + 0.15 * lens;
  float v = z * 2.3 - a - 0.95 * sin(1.7 * a - t - z) + sin(t) * 2.2;
  float f = 0.5 + 0.5 * cos(v * 2.0);
  float shine = pow(f, 7.0) * (0.4 + 0.3 * cos(a + 1.6 * t));
  float light = 0.23 + f * 0.72 + shine + 0.085 * lens;
  light *= exp(-z * 1.72) * (1.4 + power * 0.84);
  float bloom = smoothstep(0.64, 2.1, light);
  vec3 c = mix(accent * vec3(0.58,0.32,0.9), accent, smoothstep(0.0,0.6,light));
  c = mix(c, vec3(0.88,0.82,1.0), bloom);
  float alpha = (1.0 - exp(-light * 1.35)) * (1.0 - smoothstep(0.18, 0.79, y));
  alpha *= 1.0 - 0.56 * smoothstep(0.055, 0.25, y);
  alpha += (grain(gl_FragCoord.xy)-0.5) * 0.12 * smoothstep(0.0,0.18,alpha);
  fragColor = vec4(c, clamp(alpha,0.0,1.0));
}`;

/** How long the light stays after the last key. */
const LINGER_MS = 1800;
const FADE_MS = 340;

type RGB = [number, number, number];
const toRGB = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as RGB;

/** Lights up while `text` is being typed and fades after a pause. `accent` is a #rrggbb colour. */
export function PromptLight({ text, accent }: { text: string; accent: string }) {
  const reduce = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const charge = useRef(0);
  const seen = useRef(text);
  const [lit, setLit] = useState(false);
  /** Stays true through the fade, so the light doesn't freeze as it goes. */
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (seen.current === text) return;
    seen.current = text;
    if (!text) {
      setLit(false);
      return;
    }
    charge.current = Math.min(1, charge.current + 0.38);
    setLit(true);
    setRunning(true);
    const timer = window.setTimeout(() => setLit(false), LINGER_MS);
    return () => window.clearTimeout(timer);
  }, [text]);

  useEffect(() => {
    if (lit) return;
    const timer = window.setTimeout(() => setRunning(false), FADE_MS);
    return () => window.clearTimeout(timer);
  }, [lit]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !running) return;
    const gl = canvas.getContext("webgl2", { premultipliedAlpha: false, antialias: false, depth: false });
    const program = gl?.createProgram();
    if (!gl || !program) return;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type);
      if (!shader) return;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }
    gl.useProgram(program);
    const time = gl.getUniformLocation(program, "time");
    const power = gl.getUniformLocation(program, "power");
    gl.uniform3f(gl.getUniformLocation(program, "accent"), ...toRGB(accent));
    let frame = 0;
    let last = 0;
    let t = 0;
    let energy = 0;
    const draw = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      charge.current *= Math.exp(-3.2 * dt);
      energy += (charge.current - energy) * (1 - Math.exp(-12 * dt));
      t += dt * (0.52 + energy * 0.82);
      gl.uniform1f(time, t);
      gl.uniform1f(power, reduce ? 0 : energy);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduce) frame = requestAnimationFrame(draw);
    };
    draw(performance.now());
    return () => {
      cancelAnimationFrame(frame);
      gl.useProgram(null);
      gl.deleteProgram(program);
    };
  }, [running, reduce, accent]);

  return <canvas ref={canvasRef} width={896} height={200} aria-hidden="true" className="star-light" data-on={lit ? "" : undefined} />;
}

const ARROW_UP = [12, 4, 19, 11, 12.35, 4.35, 12.35, 20, 11.65, 20, 11.65, 4.35, 5, 11];
const SQUARE = [12, 6, 18, 6, 18, 12, 18, 18, 6, 18, 6, 12, 6, 6];
const pathAt = (t: number) => {
  let d = "";
  for (let i = 0; i < ARROW_UP.length; i += 2) {
    const [x, y] = [0, 1].map((o) => (ARROW_UP[i + o] + (SQUARE[i + o] - ARROW_UP[i + o]) * t).toFixed(2));
    d += `${i ? "L" : "M"}${x} ${y}`;
  }
  return `${d}Z`;
};

/** The arrow on the send button; it turns into a square while an answer is on its way. */
export function SendGlyph({ busy }: { busy: boolean }) {
  const reduce = useReducedMotion();
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const t = useMotionValue(busy ? 1 : 0);

  useEffect(() => {
    const controls = animate(t, busy ? 1 : 0, reduce ? { duration: 0 } : { duration: 0.24, ease: [0.77, 0, 0.175, 1] });
    return () => controls.stop();
  }, [busy, reduce, t]);

  useMotionValueEvent(t, "change", (v) => {
    path.current?.setAttribute("d", pathAt(v));
    const goo = reduce ? 0 : Math.sin(v * Math.PI);
    const sx = 1 - 0.12 * goo;
    if (svg.current) svg.current.style.transform = goo ? `rotate(${(busy ? 8 : -8) * goo}deg) scale(${sx}, ${1 / sx})` : "";
  });

  return (
    <svg ref={svg} viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path ref={path} d={pathAt(busy ? 1 : 0)} />
    </svg>
  );
}
