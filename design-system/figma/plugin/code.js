// DATAGS design system builder — local Figma plugin.
// File: DATAGs (TtC9uhXzx3T1jUMG2owdFO) · page "Playground" · Section 5.
// Commands (Plugins → Development → DATAGS design system builder):
//   1. Fix components             — run once
//   2. Build documentation board  — run after step 1
// Both are safe to re-run: they skip work that is already done.

const IDS = {
  page: '13753:703',
  section: '13825:11044',
  library: '13829:1002',
  button: '13829:1063',
  field: '13829:1106',
  chip: '13829:1120',
  badge: '13829:1145',
};
const VAR = {
  'bg/canvas': 'VariableID:13827:42',
  'bg/surface': 'VariableID:13827:44',
  'bg/sunk': 'VariableID:13827:45',
  'bg/brand': 'VariableID:13827:47',
  'bg/brand-subtle': 'VariableID:13827:48',
  'text/primary': 'VariableID:13827:50',
  'text/secondary': 'VariableID:13827:51',
  'text/tertiary': 'VariableID:13827:52',
  'text/on-inverse': 'VariableID:13827:54',
  'text/brand': 'VariableID:13827:55',
  'text/negative': 'VariableID:13827:57',
  'border/default': 'VariableID:13827:61',
  'border/focus': 'VariableID:13827:64',
  'border/danger': 'VariableID:13827:65',
  'violet/100': 'VariableID:13827:15',
};

async function getNode(id) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n) throw new Error(`Can't find node ${id}. Is this the DATAGs file?`);
  return n;
}
const varCache = {};
async function v(name) {
  if (!varCache[name]) {
    const x = await figma.variables.getVariableByIdAsync(VAR[name]);
    if (!x) throw new Error(`Missing variable ${name}`);
    varCache[name] = x;
  }
  return varCache[name];
}
async function paint(name) {
  return figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', await v(name));
}
async function fonts() {
  for (const style of ['Regular', 'Medium', 'SemiBold']) await figma.loadFontAsync({ family: 'Figtree', style });
}
async function openPage() {
  const page = await getNode(IDS.page);
  await figma.setCurrentPageAsync(page);
}

/* ------------------------------------------------------------------ */
/* 1. Fix components                                                    */
/* ------------------------------------------------------------------ */
async function fixComponents() {
  await openPage();
  await fonts();
  const lib = await getNode(IDS.library);
  const bSet = await getNode(IDS.button), fSet = await getNode(IDS.field), cSet = await getNode(IDS.chip), sSet = await getNode(IDS.badge);
  let changed = 0;

  // Block wrappers were created with a white fill.
  for (const b of lib.children) {
    if (b.type === 'FRAME' && (b.name.startsWith('Block / ') || b.name === 'Icons')) { b.fills = []; changed++; }
  }

  // Focus ring as a real outline layer (shadow-based rings are cropped in exports).
  async function addRing(comp, inset, weight, colorVar, radius) {
    if (comp.findOne(n => n.name === 'Focus ring')) return;
    comp.effects = [];
    comp.clipsContent = false;
    const r = figma.createRectangle();
    r.name = 'Focus ring';
    comp.appendChild(r);
    if ('layoutMode' in comp && comp.layoutMode !== 'NONE') r.layoutPositioning = 'ABSOLUTE';
    r.resize(comp.width + inset * 2, comp.height + inset * 2);
    r.x = -inset; r.y = -inset;
    r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
    r.cornerRadius = radius;
    r.fills = [];
    r.strokes = [await paint(colorVar)];
    r.strokeWeight = weight;
    r.strokeAlign = 'INSIDE';
    changed++;
  }

  for (const c of bSet.children) {
    if (c.name.endsWith('State=Focus')) await addRing(c, 4, 2, 'border/focus', 999);
    if (c.name.endsWith('State=Pressed')) {
      const t = c.findOne(n => n.type === 'TEXT');
      if (t && t.fontSize < 13) t.fontSize = 13;
      c.paddingLeft = 20; c.paddingRight = 20; c.itemSpacing = 8;
      c.resize(c.width, 40);
      changed++;
    }
  }
  for (const c of cSet.children) if (c.name === 'State=Focus') await addRing(c, 4, 2, 'border/focus', 999);
  const focusField = fSet.children.find(c => c.name === 'State=Focus');
  const box = focusField && focusField.findOne(n => n.name === 'Field');
  if (box) { box.effects = []; await addRing(box, 3, 3, 'violet/100', 15); }

  // Text properties reset every variant to the default text; restore each state's own content.
  function setText(comp, name, chars) {
    const t = comp.findOne(n => n.type === 'TEXT' && n.name === name);
    if (t && t.characters !== chars) { t.characters = chars; changed++; }
  }
  const FIELD = {
    'State=Focus': ['U80100KA', null],
    'State=Filled': ['U80100KA2021PTC154319', null],
    'State=Error': ['U80100KA2021PTC15431', 'CIN must be 21 characters. You entered 20.'],
  };
  for (const c of fSet.children) {
    const p = FIELD[c.name];
    if (!p) continue;
    if (p[0]) setText(c, 'Value', p[0]);
    if (p[1]) setText(c, 'Helper text', p[1]);
  }
  for (const c of sSet.children) {
    const tone = c.name.replace('Tone=', '');
    setText(c, 'Label', tone === 'Brand' ? 'KPI RFH' : tone);
  }

  // Re-grid variant sets whose widths changed.
  function regrid(set, cols, gap) {
    const kids = set.children;
    const colW = Math.max(...kids.map(k => k.width));
    let x = gap, y = gap, rowH = 0, maxW = 0;
    kids.forEach((k, i) => {
      if (i && i % cols === 0) { x = gap; y += rowH + gap; rowH = 0; }
      k.x = x; k.y = y; x += colW + gap;
      rowH = Math.max(rowH, k.height); maxW = Math.max(maxW, x);
    });
    set.resizeWithoutConstraints(maxW, y + rowH + gap);
  }
  regrid(bSet, 6, 24); regrid(sSet, 7, 20); regrid(cSet, 5, 24);

  figma.viewport.scrollAndZoomIntoView([lib]);
  return `Fixed components (${changed} changes).`;
}

/* ------------------------------------------------------------------ */
/* 2. Documentation board                                               */
/* ------------------------------------------------------------------ */
const NOTES = {
  Button: {
    purpose: 'Pill button for actions. Primary is the one main action on a screen; Secondary is everything else; Ghost is for low-emphasis actions in toolbars and menus.',
    states: [
      ['Default', 'Resting. Primary: bg/inverse fill, text/on-inverse label. Secondary: bg/surface with a 1px border/strong outline. Ghost: label only.'],
      ['Hover', 'Pointer over. Primary darkens to bg/inverse-hover. Secondary outline moves to border/hover. Ghost gains a bg/sunk fill.'],
      ['Pressed', 'While the mouse or key is down. Scales to 98% over 150ms ease-out. Secondary and Ghost fill with bg/sunk.'],
      ['Focus', 'Keyboard focus only (:focus-visible). 2px border/focus ring with a 2px gap. Never remove it without a replacement.'],
      ['Disabled', 'Action unavailable. bg/sunk fill, text/disabled label, no hover. Say why nearby; use aria-disabled so it stays focusable for a tooltip.'],
      ['Loading', 'Request in flight. Spinner before the label, width unchanged, further clicks ignored. Set aria-busy="true".'],
    ],
    rules: ['One Primary per view.', 'Labels are verbs: "Upload filing", not "OK".', 'Height 40, radius full, 20px side padding, 13px Medium label.'],
  },
  'Text field': {
    purpose: 'Single-line input with a visible label. Helper text explains the format; in error it becomes the message.',
    states: [
      ['Default', 'Empty. Placeholder in text/tertiary shows an example, never the instructions. Label always visible above.'],
      ['Hover', 'Outline moves from border/strong to border/hover.'],
      ['Focus', '1.5px border/focus outline plus a 3px violet/100 halo. Caret in the brand colour.'],
      ['Filled', 'Value in text/primary; outline returns to border/strong.'],
      ['Error', 'Shown after blur or submit, not while typing. 1.5px border/danger, bg/danger-subtle fill, warning icon plus a message in text/negative that says what is wrong and how to fix it. Set aria-invalid and link the message with aria-describedby. Clears as soon as the value is valid.'],
      ['Disabled', 'bg/sunk fill, text/disabled label and value. For data the user can read but not change, use read-only instead.'],
    ],
    rules: ['Never rely on colour alone: error always has the icon and the words.', 'Messages are specific: "CIN must be 21 characters. You entered 20."', 'Height 44, radius 12, 14px value, 12px helper.'],
  },
  'Suggestion chip': {
    purpose: 'Suggested question above the Overview chat box. Clicking fills the box; it does not send.',
    states: [
      ['Default', 'bg/surface fill, border/default outline, text/secondary label.'],
      ['Hover', 'Outline tints to violet/200, label to text/primary.'],
      ['Focus', 'Keyboard focus: 2px border/focus ring with a 2px gap.'],
      ['Selected', 'The question just inserted into the chat box: bg/brand-subtle fill, border/focus outline, text/brand label. Resets after sending.'],
      ['Disabled', 'While a reply is streaming: bg/sunk fill, text/disabled label.'],
    ],
    rules: ['Keep under 40 characters.', 'Phrase as the user would ask it.', 'Show at most four.'],
  },
  'Status badge': {
    purpose: 'Health band or KPI label. The word carries the meaning; the dot and colour support it.',
    states: [
      ['Strong', '80–100. text/positive.'],
      ['Healthy', '60–79. text/positive.'],
      ['Developing', '40–59. text/developing.'],
      ['Weak', '20–39. text/warning.'],
      ['Critical', '0–19. text/critical.'],
      ['Not scored', 'Metric has no data yet. Hollow dot in text/tertiary so it reads differently without colour.'],
      ['Brand', 'KPI code label, e.g. "KPI RFH". text/brand.'],
    ],
    rules: ['Always pair the colour with the word.', 'Height 24, 12px Medium label, 6px dot.'],
  },
};

async function txt(chars, { size = 14, style = 'Regular', color = 'text/primary', width } = {}) {
  const t = figma.createText();
  t.fontName = { family: 'Figtree', style };
  t.characters = chars;
  t.fontSize = size;
  t.lineHeight = { unit: 'PERCENT', value: 145 };
  t.fills = [await paint(color)];
  if (width) { t.resize(width, t.height); t.textAutoResize = 'HEIGHT'; }
  return t;
}
async function marker(label, fill = 'bg/brand') {
  const m = figma.createFrame();
  m.layoutMode = 'HORIZONTAL';
  m.name = `Marker ${label}`;
  m.primaryAxisAlignItems = 'CENTER'; m.counterAxisAlignItems = 'CENTER';
  m.resize(22, 22);
  m.primaryAxisSizingMode = 'FIXED'; m.counterAxisSizingMode = 'FIXED';
  m.cornerRadius = 11;
  m.fills = [await paint(fill)];
  m.appendChild(await txt(String(label), { size: 11, style: 'SemiBold', color: 'text/on-inverse' }));
  return m;
}
function auto(dir, name, spacing = 0) {
  const f = figma.createFrame();
  f.name = name;
  f.layoutMode = dir;
  f.primaryAxisSizingMode = 'AUTO';
  f.counterAxisSizingMode = 'AUTO';
  f.itemSpacing = spacing;
  f.fills = [];
  return f;
}

async function stateTile(set, variantName, n, caption) {
  const tile = auto('VERTICAL', `State ${n}`, 10);
  tile.counterAxisAlignItems = 'MIN';
  const head = auto('HORIZONTAL', 'Head', 8);
  head.counterAxisAlignItems = 'CENTER';
  head.appendChild(await marker(n));
  head.appendChild(await txt(caption, { size: 13, style: 'SemiBold' }));
  tile.appendChild(head);
  const stage = auto('VERTICAL', 'Stage', 0);
  stage.paddingTop = 16; stage.paddingBottom = 16; stage.paddingLeft = 16; stage.paddingRight = 16;
  stage.cornerRadius = 16;
  stage.fills = [await paint('bg/canvas')];
  const variant = set.children.find(c => c.name === variantName);
  if (!variant) throw new Error(`Missing variant ${variantName}`);
  stage.appendChild(variant.createInstance());
  tile.appendChild(stage);
  return tile;
}

async function notesList(states) {
  const list = auto('VERTICAL', 'Notes', 12);
  for (let i = 0; i < states.length; i++) {
    const row = auto('HORIZONTAL', `Note ${i + 1}`, 12);
    row.counterAxisAlignItems = 'MIN';
    row.appendChild(await marker(i + 1));
    const body = auto('VERTICAL', 'Body', 2);
    body.appendChild(await txt(states[i][0], { size: 14, style: 'SemiBold' }));
    body.appendChild(await txt(states[i][1], { size: 13, color: 'text/secondary', width: 900 }));
    row.appendChild(body);
    list.appendChild(row);
  }
  return list;
}

async function rulesList(rules) {
  const box = auto('VERTICAL', 'Rules', 6);
  box.paddingTop = 16; box.paddingBottom = 16; box.paddingLeft = 20; box.paddingRight = 20;
  box.cornerRadius = 16;
  box.fills = [await paint('bg/brand-subtle')];
  box.appendChild(await txt('Usage rules', { size: 13, style: 'SemiBold', color: 'text/brand' }));
  for (const r of rules) box.appendChild(await txt(`•  ${r}`, { size: 13, color: 'text/secondary', width: 900 }));
  return box;
}

async function componentCard(board, title, set, variantsInOrder, captions, extra) {
  const meta = NOTES[title];
  const card = auto('VERTICAL', `Doc / ${title}`, 28);
  card.paddingTop = 40; card.paddingBottom = 40; card.paddingLeft = 40; card.paddingRight = 40;
  card.cornerRadius = 28;
  card.fills = [await paint('bg/surface')];
  card.strokes = [await paint('border/default')]; card.strokeWeight = 1;
  board.appendChild(card);
  card.layoutSizingHorizontal = 'FILL';

  const head = auto('VERTICAL', 'Heading', 6);
  head.appendChild(await txt(title, { size: 32, style: 'Medium' }));
  head.appendChild(await txt(meta.purpose, { size: 15, color: 'text/secondary', width: 1100 }));
  card.appendChild(head);

  const row = auto('HORIZONTAL', 'States', 24);
  card.appendChild(row);
  row.layoutSizingHorizontal = 'FILL';
  row.layoutWrap = 'WRAP';
  row.counterAxisSpacing = 24;
  for (let i = 0; i < variantsInOrder.length; i++) {
    row.appendChild(await stateTile(set, variantsInOrder[i], i + 1, captions[i]));
  }
  if (extra) await extra(card);
  card.appendChild(await notesList(meta.states));
  card.appendChild(await rulesList(meta.rules));
  return card;
}

async function errorAnatomy(card, fSet) {
  const wrap = auto('VERTICAL', 'Error anatomy', 12);
  wrap.appendChild(await txt('Error state anatomy', { size: 18, style: 'SemiBold' }));
  const stage = figma.createFrame();
  stage.name = 'Anatomy stage';
  stage.resize(1000, 230);
  stage.cornerRadius = 16;
  stage.fills = [await paint('bg/canvas')];
  stage.clipsContent = false;
  wrap.appendChild(stage);
  card.appendChild(wrap);

  const variant = fSet.children.find(c => c.name === 'State=Error');
  if (!variant) throw new Error('Missing State=Error');
  const inst = variant.createInstance();
  stage.appendChild(inst);
  inst.x = 48; inst.y = 70;

  const rel = node => {
    const a = node.absoluteBoundingBox, s = stage.absoluteBoundingBox;
    return { x: a.x - s.x, y: a.y - s.y, w: a.width, h: a.height };
  };
  const field = inst.findOne(n => n.name === 'Field');
  const icon = inst.findOne(n => n.type === 'INSTANCE');
  const msg = inst.findOne(n => n.name === 'Helper text');
  if (!field || !icon || !msg) throw new Error('Error variant is missing Field, icon or Helper text');
  const f = rel(field), ic = rel(icon), m = rel(msg);
  const labelX = 520;
  const points = [
    ['A', 'Border', '1.5px border/danger', f.x + f.w, f.y + 2],
    ['B', 'Fill', 'bg/danger-subtle', f.x + f.w - 40, f.y + f.h / 2],
    ['C', 'Icon', 'Phosphor WarningCircle, 14px, text/negative', ic.x + ic.w, ic.y + ic.h / 2],
    ['D', 'Message', '12px, text/negative — what is wrong and how to fix it', m.x + m.w, m.y + m.h / 2],
  ];
  const rowYs = [24, 76, 128, 180];
  for (let i = 0; i < points.length; i++) {
    const [letter, name, spec, tx, ty] = points[i];
    const y = rowYs[i];
    // elbow: target → right, then to the label row
    const midX = Math.max(tx + 16, 470);
    const h1 = figma.createRectangle(); h1.name = `Leader ${letter}`; stage.appendChild(h1);
    h1.resize(Math.max(1, midX - tx), 1); h1.x = tx; h1.y = ty; h1.fills = [await paint('border/focus')];
    const vtop = Math.min(ty, y + 11), vlen = Math.abs(ty - (y + 11));
    const v1 = figma.createRectangle(); v1.name = `Leader ${letter} v`; stage.appendChild(v1);
    v1.resize(1, Math.max(1, vlen)); v1.x = midX; v1.y = vtop; v1.fills = [await paint('border/focus')];
    const h2 = figma.createRectangle(); h2.name = `Leader ${letter} h`; stage.appendChild(h2);
    h2.resize(Math.max(1, labelX - midX), 1); h2.x = midX; h2.y = y + 11; h2.fills = [await paint('border/focus')];
    const dot = figma.createEllipse(); dot.name = `Pin ${letter}`; stage.appendChild(dot);
    dot.resize(6, 6); dot.x = tx - 3; dot.y = ty - 3; dot.fills = [await paint('border/focus')];
    const lab = auto('HORIZONTAL', `Label ${letter}`, 10);
    lab.counterAxisAlignItems = 'CENTER';
    lab.appendChild(await marker(letter));
    lab.appendChild(await txt(name, { size: 13, style: 'SemiBold' }));
    lab.appendChild(await txt(spec, { size: 13, color: 'text/secondary' }));
    stage.appendChild(lab);
    lab.x = labelX + 8; lab.y = y;
  }
}

async function buildDocs() {
  await openPage();
  await fonts();
  const sec = await getNode(IDS.section);
  const existing = sec.findOne(n => n.name === 'Components / Documentation');
  if (existing) { figma.viewport.scrollAndZoomIntoView([existing]); return 'Documentation board already exists.'; }
  const lib = await getNode(IDS.library);
  const bSet = await getNode(IDS.button), fSet = await getNode(IDS.field), cSet = await getNode(IDS.chip), sSet = await getNode(IDS.badge);

  const board = auto('VERTICAL', 'Components / Documentation', 40);
  board.counterAxisSizingMode = 'FIXED';
  board.paddingTop = 80; board.paddingBottom = 80; board.paddingLeft = 80; board.paddingRight = 80;
  board.cornerRadius = 40;
  board.fills = [await paint('bg/canvas')];
  sec.appendChild(board);
  board.resize(1400, 200);
  board.primaryAxisSizingMode = 'AUTO';
  board.x = lib.x + lib.width + 160;
  board.y = lib.y;

  const head = auto('VERTICAL', 'Header', 12);
  head.appendChild(await txt('DATAGS DESIGN SYSTEM · COMPONENTS', { size: 13, style: 'Medium', color: 'text/brand' }));
  head.appendChild(await txt('States & usage', { size: 56, style: 'Medium' }));
  head.appendChild(await txt('Every state of each component, shown as instances of the main components. Numbers on each state match the notes below it. Colours reference the Color collection; see the Foundations / Colour board.', { size: 16, color: 'text/secondary', width: 1100 }));
  board.appendChild(head);

  // Button: one row per variant would be long; show Primary for all states, then Secondary and Ghost defaults/hover as variants.
  const BS = ['Default', 'Hover', 'Pressed', 'Focus', 'Disabled', 'Loading'];
  await componentCard(board, 'Button', bSet, BS.map(s => `Variant=Primary, State=${s}`), BS, async card => {
    for (const variant of ['Secondary', 'Ghost']) {
      const r = auto('HORIZONTAL', `${variant} row`, 24);
      r.counterAxisAlignItems = 'CENTER';
      r.appendChild(await txt(variant, { size: 13, style: 'SemiBold', color: 'text/tertiary', width: 90 }));
      for (const s of BS) {
        const vn = bSet.children.find(c => c.name === `Variant=${variant}, State=${s}`);
        if (vn) {
          const stage = auto('VERTICAL', s, 0);
          stage.paddingTop = 12; stage.paddingBottom = 12; stage.paddingLeft = 12; stage.paddingRight = 12;
          stage.appendChild(vn.createInstance());
          r.appendChild(stage);
        }
      }
      card.appendChild(r);
    }
  });

  const FS = ['Default', 'Hover', 'Focus', 'Filled', 'Error', 'Disabled'];
  await componentCard(board, 'Text field', fSet, FS.map(s => `State=${s}`), FS, card => errorAnatomy(card, fSet));

  const CS = ['Default', 'Hover', 'Focus', 'Selected', 'Disabled'];
  await componentCard(board, 'Suggestion chip', cSet, CS.map(s => `State=${s}`), CS);

  const TS = ['Strong', 'Healthy', 'Developing', 'Weak', 'Critical', 'Not scored', 'Brand'];
  await componentCard(board, 'Status badge', sSet, TS.map(s => `Tone=${s}`), TS);

  figma.viewport.scrollAndZoomIntoView([board]);
  return 'Documentation board built.';
}

/* ------------------------------------------------------------------ */
(async () => {
  try {
    const msg = figma.command === 'docs' ? await buildDocs() : await fixComponents();
    figma.closePlugin(msg);
  } catch (e) {
    figma.closePlugin(`DATAGS builder failed: ${e && e.message ? e.message : e}`);
  }
})();
