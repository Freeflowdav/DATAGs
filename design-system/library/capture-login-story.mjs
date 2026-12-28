// Recaptures the login story's four chapter frames from the running app into components/login-story.frames.mjs.
//
//   npm run dev                                   (any port; pass the URL below if it isn't 5173)
//   node design-system/library/capture-login-story.mjs [http://localhost:5173/register]
//   node design-system/library/build.mjs
//
// It opens the register page in headless Chrome, waits for each chapter's caption, and copies the stage SVG just
// before that chapter gives way, with anything invisible taken out. Needs Node 22+ and Google Chrome (or set CHROME).
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const URL_ = process.argv[2] || "http://localhost:5173/register";
const CHROME = process.env.CHROME || [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
].find(existsSync);
if (!CHROME) { console.error("No Chrome found. Set CHROME to its path."); process.exit(1); }

const profile = mkdtempSync(join(tmpdir(), "dg-login-story-"));
const port = 9300 + Math.floor(Math.random() * 400);
const chrome = spawn(CHROME, [
  "--headless=new", "--disable-gpu", "--hide-scrollbars", "--window-size=1440,900",
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank",
], { stdio: "ignore" });
const done = (code) => { try { chrome.kill("SIGKILL"); } catch {} try { rmSync(profile, { recursive: true, force: true }); } catch {} process.exit(code); };
setTimeout(() => { console.error("Timed out after 60 s. Is the dev server running at " + URL_ + "?"); done(2); }, 60000);

let page;
for (let i = 0; i < 50 && !page; i++) {
  try { page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page"); } catch {}
  if (!page) await new Promise((r) => setTimeout(r, 200));
}
if (!page) { console.error("Chrome did not start."); done(1); }
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0;
const pending = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: URL_ });
await new Promise((r) => setTimeout(r, 1500));

// Runs in the page. Offsets are ms after each chapter's caption appears, just before the chapter gives way
// (the app's PHASE_MS is 2600, 3000, 1200, 4500 + 400).
const script = String.raw`(async () => {
  const story = document.querySelector('img[src*="register-haze"]').parentElement;
  const stage = () => [...story.children].find((k) => k.tagName.toLowerCase() === "svg");
  const grab = () => {
    const svg = stage();
    const clone = svg.cloneNode(true);
    const copies = [...clone.querySelectorAll("*")];
    [...svg.querySelectorAll("*")].forEach((el, i) => {
      if (el.closest("defs")) return;
      const cs = getComputedStyle(el);
      if (cs.opacity === "0" || cs.display === "none" || cs.visibility === "hidden") copies[i].setAttribute("data-drop", "");
    });
    clone.querySelectorAll("[data-drop]").forEach((e) => e.remove());
    return clone.outerHTML;
  };
  const plan = [["We read", 2350, "read"], ["We compare", 2800, "compare"], ["It all comes", 1080, "score"], ["Do what", 4250, "improve"]];
  const frames = {};
  const seen = new Set();
  return await new Promise((resolve) => {
    const tick = () => {
      const ps = story.lastElementChild.querySelectorAll("p");
      const line = ps[ps.length - 1]?.textContent || "";
      for (const [start, ms, key] of plan) {
        // Chapter 1 is already running at load, so it is taken on the second loop, timed from its start.
        if (!line.startsWith(start) || seen.has(key) || (key === "read" && !seen.has("loop"))) continue;
        seen.add(key);
        setTimeout(() => { frames[key] = grab(); if (Object.keys(frames).length === plan.length) resolve(frames); }, ms);
      }
      if (line.startsWith("Do what")) seen.add("loop");
      requestAnimationFrame(tick);
    };
    tick();
  });
})()`;
const res = await send("Runtime.evaluate", { expression: script, awaitPromise: true, returnByValue: true, timeout: 55000 });
const raw = res.result?.result?.value;
if (!raw) { console.error("Could not read the story:", JSON.stringify(res).slice(0, 300)); done(1); }

// Tidy each frame for the library: drop the app's classes and inline transform, mark it decorative, and give its
// ids a per-chapter prefix (login-story.mjs adds one per panel on top).
const out = {};
for (const key of ["read", "compare", "score", "improve"]) {
  out[key] = raw[key]
    .replace(/^<svg([^>]*?) class="[^"]*"([^>]*?) style="[^"]*"/, '<svg$1$2 class="dg-login-story__frame" aria-hidden="true" focusable="false"')
    // The mark's two pictures become library assets.
    .replace(/href="[^"]*(datags-mark-white-(?:dots|orbits)\.webp)[^"]*"/g, 'href="{{asset:$1}}"')
    .replace(/\bls-/g, `ls-${key}-`);
  console.log(key.padEnd(8), `${(out[key].length / 1024).toFixed(1)} KB`);
}
writeFileSync(join(HERE, "components", "login-story.frames.mjs"),
  "// The login story's four chapter frames, captured from the app (src/components/register/login-story.tsx)\n" +
  "// at the end of each chapter, with what is invisible taken out. Recapture with capture-login-story.mjs.\n" +
  "export default " + JSON.stringify(out, null, 1) + ";\n");
console.log("wrote design-system/library/components/login-story.frames.mjs");
ws.close();
done(0);
