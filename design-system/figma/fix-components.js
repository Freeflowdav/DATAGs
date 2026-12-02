// Pending fix for the DATAGS Figma library (file TtC9uhXzx3T1jUMG2owdFO, page "Playground", Section 5).
// Run with the Figma MCP `use_figma` tool once the rate limit resets. Safe to re-run: every step checks first.
// Fixes: focus rings as an outline layer (shadows are cropped in exports), per-variant text that the
// text-property binding reset, Pressed button text size, and white fills on the block wrappers.
const page = await figma.getNodeByIdAsync('13753:703'); await figma.setCurrentPageAsync(page);
await Promise.all([['Figtree','Regular'],['Figtree','Medium'],['Figtree','SemiBold']].map(([family, style]) => figma.loadFontAsync({ family, style })));
const lib = await figma.getNodeByIdAsync('13829:1002');
const bSet = await figma.getNodeByIdAsync('13829:1063'), fSet = await figma.getNodeByIdAsync('13829:1106'), cSet = await figma.getNodeByIdAsync('13829:1120'), sSet = await figma.getNodeByIdAsync('13829:1145');
for (const n of [lib, bSet, fSet, cSet, sSet]) if (!n) return { missing: true };
const vFocus = await figma.variables.getVariableByIdAsync('VariableID:13827:64'); // border/focus
const vHalo = await figma.variables.getVariableByIdAsync('VariableID:13827:15');  // violet/100
const paint = v => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v);
const mutated = [];

for (const b of lib.children) if (b.type === 'FRAME' && (b.name.startsWith('Block / ') || b.name === 'Icons')) { b.fills = []; mutated.push(b.id); }

const addRing = (comp, inset, weight, v, radius) => {
  if (comp.findOne(n => n.name === 'Focus ring')) return;
  comp.effects = []; comp.clipsContent = false;
  const r = figma.createRectangle(); r.name = 'Focus ring';
  comp.appendChild(r);
  r.layoutPositioning = 'ABSOLUTE';
  r.resize(comp.width + inset * 2, comp.height + inset * 2); r.x = -inset; r.y = -inset;
  r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
  r.cornerRadius = radius; r.fills = []; r.strokes = [paint(v)]; r.strokeWeight = weight; r.strokeAlign = 'INSIDE';
  mutated.push(r.id);
};
for (const c of bSet.children) {
  if (c.name.endsWith('State=Focus')) addRing(c, 4, 2, vFocus, 999);
  if (c.name.endsWith('State=Pressed')) {
    const t = c.findOne(n => n.type === 'TEXT'); if (t && t.fontSize < 13) t.fontSize = 13;
    c.paddingLeft = 20; c.paddingRight = 20; c.itemSpacing = 8; c.resize(c.width, 40); mutated.push(c.id);
  }
}
for (const c of cSet.children) if (c.name === 'State=Focus') addRing(c, 4, 2, vFocus, 999);
const box = fSet.children.find(c => c.name === 'State=Focus')?.findOne(n => n.name === 'Field');
if (box) addRing(box, 3, 3, vHalo, 15);

const setText = (comp, name, chars) => { const t = comp.findOne(n => n.type === 'TEXT' && n.name === name); if (t) { t.characters = chars; mutated.push(t.id); } };
const F = { 'State=Focus': ['U80100KA', null], 'State=Filled': ['U80100KA2021PTC154319', null], 'State=Error': ['U80100KA2021PTC15431', 'CIN must be 21 characters. You entered 20.'] };
for (const c of fSet.children) { const p = F[c.name]; if (!p) continue; if (p[0]) setText(c, 'Value', p[0]); if (p[1]) setText(c, 'Helper text', p[1]); }
for (const c of sSet.children) { const tone = c.name.replace('Tone=', ''); setText(c, 'Label', tone === 'Brand' ? 'KPI RFH' : tone); }

const regrid = (set, cols, gap) => { const kids = set.children; const colW = Math.max(...kids.map(k => k.width)); let x = gap, y = gap, rowH = 0, maxW = 0; kids.forEach((k, i) => { if (i && i % cols === 0) { x = gap; y += rowH + gap; rowH = 0; } k.x = x; k.y = y; x += colW + gap; rowH = Math.max(rowH, k.height); maxW = Math.max(maxW, x); }); set.resizeWithoutConstraints(maxW, y + rowH + gap); };
regrid(bSet, 6, 24); regrid(sSet, 7, 20); regrid(cSet, 5, 24);

return {
  mutated: mutated.length,
  errorHelper: fSet.children.find(c => c.name === 'State=Error')?.findOne(n => n.name === 'Helper text')?.characters,
  badgeLabels: sSet.children.map(c => c.findOne(n => n.type === 'TEXT')?.characters),
  focusRings: lib.findAll(n => n.name === 'Focus ring').length,
};
