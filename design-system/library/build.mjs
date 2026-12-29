#!/usr/bin/env node
/*
  Builds the DATAGs component portal.

    node design-system/library/build.mjs                  check, then write the portal and dist/datags.css
    node design-system/library/build.mjs --check          check only
    node design-system/library/build.mjs --check --only forms   check one category file

  Reads tokens.css and components/<category>.mjs, inlines Phosphor icons from node_modules, and writes
    design-system/components.html        the portal (one file, works offline)
    design-system/library/dist/datags.css tokens + every component's CSS
    design-system/library/dist/datags-motion.js the app's animations (motion/index.tsx), for components with motion
*/
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const APP = join(HERE, "..", "..");
const ICON_DIR = join(APP, "node_modules", "@phosphor-icons", "react", "dist", "defs");
const OUT_PORTAL = join(HERE, "..", "components.html");
const OUT_CSS = join(HERE, "dist", "datags.css");

/** Category files, in portal order. Add a new one here. */
const CATEGORIES = ["actions", "forms", "feedback", "navigation", "layout", "data", "charts", "insights", "report", "compliance", "kpis", "assessments", "guide"];

const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const only = args.includes("--only") ? args[args.indexOf("--only") + 1] : null;

const errors = [];
const warnings = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

/* ---------- Icons ---------- */
const iconCache = new Map();
const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
function iconSvg(name, weight) {
  const key = `${name}:${weight}`;
  if (iconCache.has(key)) return iconCache.get(key);
  const file = join(ICON_DIR, `${name}.es.js`);
  if (!existsSync(file)) return null;
  const src = readFileSync(file, "utf8");
  const start = src.indexOf(`"${weight}",`);
  if (start < 0) return null;
  const next = src.indexOf("\n  [\n", start);
  const block = src.slice(start, next < 0 ? undefined : next);
  const els = [...block.matchAll(/createElement\("(\w+)", \{([^}]*)\}/g)].map(([, tag, attrs]) => {
    const pairs = [...attrs.matchAll(/(\w+): "([^"]*)"/g)].map(([, k, v]) => `${kebab(k)}="${v}"`);
    return `<${tag} ${pairs.join(" ")}/>`;
  });
  if (!els.length) return null;
  const svg = `<svg class="dg-icon" viewBox="0 0 256 256" aria-hidden="true">${els.join("")}</svg>`;
  iconCache.set(key, svg);
  return svg;
}
const usedIcons = new Set();
const usedAssets = new Set();
const assetPath = (file) => [join(APP, "src", "assets", file), join(HERE, file)].find(existsSync);
function inlineIcons(where, text) {
  // {{logo}}: the supplied DATAGs logo. Copied HTML points at datags-logo.png; the portal shows the real image.
  text = text.replace(/\{\{logo\}\}/g, "datags-logo.png").replace(/\{\{logo-dark\}\}/g, "datags-logo-dark.png");
  // {{asset:file}}: an image from src/assets, or from this folder when only the library uses it (Flowmate's still picture). Copied HTML points at the file name; the portal shows the real image.
  text = text.replace(/\{\{asset:([\w.-]+)\}\}/g, (m, file) => {
    if (!assetPath(file)) { fail(where, `no src/assets/${file}`); return file; }
    usedAssets.add(file);
    return file;
  });
  return text.replace(/\{\{icon:([A-Za-z0-9]+)(?::(fill|regular|bold))?\}\}/g, (m, name, weight = "regular") => {
    const svg = iconSvg(name, weight);
    if (!svg) {
      fail(where, `unknown icon "${name}" (${weight}); names are Phosphor's, e.g. WarningCircle`);
      return "";
    }
    usedIcons.add(name);
    return svg;
  });
}

/* ---------- Checks ---------- */
const PROSE_DASH = /[—–]/; // em and en dash
const EM_DASH = /—/;
function checkCss(where, css) {
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "");
  // Every class in a selector is dg- or a pinned state.
  for (const rule of stripped.split("}")) {
    const sel = rule.split("{").slice(-2, -1)[0];
    if (!sel || sel.trim().startsWith("@")) continue;
    for (const [, cls] of sel.matchAll(/\.([A-Za-z_][\w-]*)/g)) {
      if (!cls.startsWith("dg-") && !cls.startsWith("is-")) fail(where, `class ".${cls}" must start with dg- (or is- for a state)`);
    }
    for (const part of sel.split(",")) {
      // Each :hover / :focus-visible / :active selector needs its pinned twin in the same list.
      const pairs = [[":hover", ".is-hover"], [":focus-visible", ".is-focus"], [":active", ".is-active"]];
      for (const [pseudo, pin] of pairs) {
        if (part.includes(pseudo) && !sel.includes(pin)) fail(where, `"${part.trim()}" needs a ${pin} twin in the same selector list`);
      }
    }
  }
  const hex = stripped.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
  const odd = hex.filter((h) => !/^#f{3}(f{3})?$/i.test(h) && !/^#0{3}(0{3})?$/.test(h));
  if (odd.length > 3) warn(where, `${odd.length} raw hex colours (${[...new Set(odd)].slice(0, 5).join(", ")}); prefer tokens`);
}
function checkProse(where, label, text) {
  if (text && PROSE_DASH.test(text)) fail(where, `${label} has an em or en dash: "${text.slice(0, 60)}…"`);
}

/* ---------- Load ---------- */
const tokens = readFileSync(join(HERE, "tokens.css"), "utf8");
const ids = new Set();
const categories = [];
for (const cat of CATEGORIES) {
  if (only && cat !== only) continue;
  const file = join(HERE, "components", `${cat}.mjs`);
  if (!existsSync(file)) {
    warn(cat, "no file yet, skipped");
    continue;
  }
  let mod;
  try {
    mod = (await import(`${pathToFileURL(file).href}?t=${Date.now()}`)).default;
  } catch (e) {
    fail(`components/${cat}.mjs`, `does not load: ${e.message}`);
    continue;
  }
  if (!mod?.components?.length) {
    fail(cat, "exports no components");
    continue;
  }
  const out = { id: mod.id || cat, name: mod.name || cat, intro: mod.intro || "", components: [] };
  checkProse(cat, "intro", out.intro);
  for (const c of mod.components) {
    const where = `${cat}/${c.id || "?"}`;
    for (const k of ["id", "name", "summary", "css", "examples"]) if (!c[k]) fail(where, `missing "${k}"`);
    if (c.id && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c.id)) fail(where, "id must be kebab-case");
    if (ids.has(c.id)) fail(where, "id is used twice");
    ids.add(c.id);
    checkProse(where, "summary", c.summary);
    (c.guidelines || []).forEach((g) => checkProse(where, "guideline", g));
    (c.a11y || []).forEach((g) => checkProse(where, "a11y", g));
    if (c.css) checkCss(where, c.css);
    if (c.stage && !["canvas", "surface", "glass"].includes(c.stage)) fail(where, `stage "${c.stage}" is not canvas, surface or glass`);
    const examples = (c.examples || []).map((ex, i) => {
      const w = `${where} › ${ex.name || `example ${i + 1}`}`;
      if (!ex.name) fail(w, "example has no name");
      if (!ex.html) fail(w, "example has no html");
      checkProse(w, "name", ex.name);
      checkProse(w, "note", ex.note);
      if (ex.html && EM_DASH.test(ex.html)) fail(w, "html has an em dash");
      if (ex.html && /class="(?![^"]*\bdg-)[^"]*"/.test(ex.html.replace(/class="dg-icon"/g, ""))) {
        const bad = ex.html.match(/class="([^"]*)"/g).filter((m) => !/\bdg-/.test(m));
        if (bad.length) fail(w, `classes without dg-: ${bad.slice(0, 3).join(" ")}`);
      }
      if (ex.stage && !["canvas", "surface", "glass"].includes(ex.stage)) fail(w, `stage "${ex.stage}" is not canvas, surface or glass`);
      return { name: ex.name, note: ex.note || "", pin: ex.pin || "", stage: ex.stage || "", width: ex.width || 0, html: inlineIcons(w, (ex.html || "").trim()) };
    });
    out.components.push({
      id: c.id,
      name: c.name,
      summary: c.summary,
      source: c.source || "",
      guidelines: c.guidelines || [],
      a11y: c.a11y || [],
      stage: c.stage || "canvas",
      css: (c.css || "").trim(),
      js: (c.js || "").trim(),
      motion: Boolean(c.motion),
      unit: c.unit || "states",
      icons: [...new Set((c.examples || []).flatMap((ex) => [...(ex.html || "").matchAll(/\{\{icon:([A-Za-z0-9]+)/g)].map((m) => m[1])))],
      examples,
    });
  }
  categories.push(out);
}

/* ---------- Pages: which components each app page uses ---------- */
const pages = only ? [] : (await import("./pages.mjs")).default;
for (const p of pages) {
  checkProse(`pages/${p.id}`, "name", p.name);
  for (const id of p.components) if (!ids.has(id)) fail(`pages/${p.id}`, `no component called "${id}"`);
  if (new Set(p.components).size !== p.components.length) fail(`pages/${p.id}`, "lists a component twice");
}

for (const w of warnings) console.warn(`warn  ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`error ${e}`);
  console.error(`\n${errors.length} problem(s). Nothing written.`);
  process.exit(1);
}
const count = categories.reduce((n, c) => n + c.components.length, 0);
const exampleCount = categories.reduce((n, c) => n + c.components.reduce((m, x) => m + x.examples.length, 0), 0);
console.log(`ok    ${count} components, ${exampleCount} examples, ${usedIcons.size} icons, in ${categories.length} categories`);
if (checkOnly) process.exit(0);

/* ---------- Bundle the app's animations ---------- */
const OUT_MOTION = join(HERE, "dist", "datags-motion.js");
{
  const { build } = await import("vite");
  const { default: react } = await import("@vitejs/plugin-react");
  const { default: tailwind } = await import("@tailwindcss/vite");
  await build({
    configFile: false,
    root: APP,
    publicDir: false,
    logLevel: "warn",
    plugins: [react(), tailwind()],
    define: { "process.env.NODE_ENV": '"production"' },
    resolve: {
      alias: [
        { find: "@/lib/theme", replacement: join(HERE, "motion", "theme.ts") },
        { find: "@", replacement: join(APP, "src") },
      ],
      dedupe: ["react", "react-dom"],
    },
    build: {
      outDir: join(HERE, "dist"),
      emptyOutDir: false,
      minify: true,
      lib: { entry: join(HERE, "motion", "index.tsx"), name: "DatagsMotion", formats: ["iife"], fileName: () => "datags-motion.js" },
    },
  });
}
// Vite also writes the styles as a file; motion.css already holds them, inside the script.
for (const f of readdirSync(join(HERE, "dist"))) if (f.endsWith(".css") && f !== "datags.css") rmSync(join(HERE, "dist", f));
const motionJs = readFileSync(OUT_MOTION, "utf8");

/* ---------- Write ---------- */
const banner = (s) => `/* ${"=".repeat(90)}\n   ${s}\n   ${"=".repeat(90)} */`;
const bundle = [
  `/* DATAGs component library: tokens and every component. Generated by design-system/library/build.mjs. */`,
  `@import url("https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap");`,
  tokens.trim(),
  ...categories.flatMap((cat) => cat.components.map((c) => `${banner(`${cat.name} · ${c.name}`)}\n${c.css}`)),
].join("\n\n") + "\n";
mkdirSync(dirname(OUT_CSS), { recursive: true });
writeFileSync(OUT_CSS, bundle);

const icons = [...usedIcons].sort().map((n) => ({ name: n, regular: iconSvg(n, "regular"), fill: iconSvg(n, "fill") }));
const png = (file) => `data:image/png;base64,${readFileSync(join(APP, "src", "assets", file)).toString("base64")}`;
const logo = png("datags-logo.png");
const logoDark = png("datags-logo-dark.png");
const MIME = { png: "image/png", webp: "image/webp", jpg: "image/jpeg", jpeg: "image/jpeg", svg: "image/svg+xml", gif: "image/gif" };
const assets = Object.fromEntries([...usedAssets].map((f) => [f, `data:${MIME[f.split(".").pop()] || "application/octet-stream"};base64,${readFileSync(assetPath(f)).toString("base64")}`]));
const data = { built: new Date().toISOString().slice(0, 10), tokens, categories, pages, icons, count, exampleCount, logo, logoDark, assets };
const json = JSON.stringify(data).replace(/</g, "\\u003c");
const template = readFileSync(join(HERE, "portal.template.html"), "utf8");
const componentCss = categories.flatMap((c) => c.components.map((x) => x.css)).join("\n\n");
// Each component's behaviour as a function of one preview root, so the portal can run it per example.
const withJs = categories.flatMap((c) => c.components).filter((x) => x.js);
const componentJs = withJs.length
  ? `<script>\nwindow.__dgjs = {\n${withJs
      .map((x) => `${JSON.stringify(x.id)}: function (root) {\n${x.js.replace(/<\/script/gi, "<\\/script")}\n}`)
      .join(",\n")}\n};\n</script>`
  : "";
const motionTag = `<script id="datags-motion">\n${motionJs.replace(/<\/script/gi, "<\\/script")}\n</script>\n`;
const portal = template
  .replace("/*__TOKENS__*/", () => tokens)
  .replace("/*__COMPONENT_CSS__*/", () => componentCss)
  .replace("<!--__COMPONENT_JS__-->", () => motionTag + componentJs)
  .replace("__DATA__", () => json);
writeFileSync(OUT_PORTAL, portal);
console.log(`wrote ${relative(APP, OUT_PORTAL)} (${Math.round(portal.length / 1024)} KB) and ${relative(APP, OUT_CSS)} (${Math.round(bundle.length / 1024)} KB)`);

// The public copy: Vite copies public/ into the site as is, so the deployed app serves the library at /library/.
const OUT_SITE = join(APP, "public", "library");
mkdirSync(OUT_SITE, { recursive: true });
writeFileSync(join(OUT_SITE, "index.html"), portal);
writeFileSync(join(OUT_SITE, "datags.css"), bundle);
writeFileSync(join(OUT_SITE, "datags-motion.js"), motionJs);
console.log(`wrote ${relative(APP, OUT_SITE)}/ (index.html, datags.css and datags-motion.js), served at /library/ on the deployed site`);
