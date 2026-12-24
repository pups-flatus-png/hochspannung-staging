/* Visual fidelity: the scene matrix and the rules that judge it. Shared by GMAudit.fidelity (browser) and tools/gm-fidelity.mjs (Node).
   A number passing a rule is not a verdict on craft: every run also produces the pictures (contact sheet) for a person to look at. */
export const COS = ['kohle', 'eco', 'petro', 'atom', 'netz', 'recy'];
export const MAPS19 = ['au', 'br', 'bw', 'bx', 'ce', 'cn', 'de', 'es', 'eu', 'fr', 'ind', 'it', 'jp', 'kr', 'na', 'ne', 'qc', 'ru', 'uk'];
/* a picture "changed" against its approved reference when either holds (sRGB 0-255, max over channels) */
export const DIFF = { meanAbs: 1.5, pctOver24: .004 };
export const refName = (id, which) => `${id}.${which}.png`;

export function matrix({ quick = false, maps = [] } = {}) {
  const S = [], add = (q, compare = 'on') => S.push({ id: [q.scene, q.map, q.light, q.net, q.co].filter(Boolean).join('-'), q, compare });
  /* identical network, camera and light; only the company changes. Day = light ivory board, power = the evening power phase (dark) */
  /* powered lines exist only in the power phase, which plays at dusk (screen.js mono): that is the light they are judged in */
  for (const map of quick ? ['de'] : ['de', 'kr', 'eu']) for (const light of ['power']) for (const net of quick ? ['C'] : ['C', 'A', 'B']) for (const co of COS) add({ scene: 'lines', map, light, net, co });
  for (const light of ['day', 'power']) add({ scene: 'pieces', map: 'de', light });
  for (const map of maps.length ? maps : quick ? ['de', 'eu', 'kr'] : MAPS19) add({ scene: 'board', map, light: 'day' }, 'off');
  for (const co of quick ? ['atom'] : ['atom', 'petro', 'kohle']) add({ scene: 'anim', map: 'de', light: 'power', net: 'C', co }, 'frames');
  /* Retina: the same network at 2x device pixels (aliasing, line weight); trench filament for the stair-step measure */
  for (const net of ['C', 'A']) S.push({ id: `lines-de-power-${net}-atom-dpr2`, q: { scene: 'lines', map: 'de', light: 'power', net, co: 'atom' }, compare: 'on', dpr: 2 });
  /* the real game screen (DOM HUD + board: plant cards, resource tokens, prices) at a fixed table, and the fall to dusk entering the power phase */
  const G = (at, extra = '') => `game15.html?audit&auto=1&nogate&map=de&players=4&level=normal&seed=4242&at=${at}&r=3${extra}`;
  for (const at of quick ? ['auction', 'power'] : ['auction', 'resources', 'build', 'power']) S.push({ id: `screen-de-${at}`, kind: 'screen', url: G(at, '&reduced=1'), at, compare: 'shot' });
  S.push({ id: 'transition-de-power', kind: 'transition', url: G('build'), from: 'build', at: 'power', compare: 'frames', times: [0, 250, 500, 800, 1200, 1700, 2400, 3400] });
  return S; }

const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : 0; };
export function judge(res, meta = {}) {
  const F = [], f = (scene, rule, severity, detail) => F.push({ scene, rule, severity, detail });
  for (const r of res) { if (!r.ok) { f(r.id, 'render', 'defect', r.error || 'scene failed'); continue; }
    if (r.errors?.length) f(r.id, 'page-error', 'defect', r.errors[0]);
    const ref = r.reference; if (ref && !ref.missing) { if (ref.sizeMismatch) f(r.id, 'reference', 'changed', `size ${ref.current} vs ${ref.reference}`); else if (ref.meanAbs > DIFF.meanAbs || ref.pctOver24 > DIFF.pctOver24) f(r.id, 'reference', 'changed', `differs from approved picture: mean ${ref.meanAbs}, ${(ref.pctOver24 * 100).toFixed(2)} % of pixels by >24`); }
    if (r.temporal && r.spec.grain === 0 && r.temporal.meanAbs > .3) f(r.id, 'temporal', 'defect', `a static frame changes between grabs (mean ${r.temporal.meanAbs}): shimmer or flicker`);
    const s = r.summary; if (s) {
      if (s.whiteOn > .004) f(r.id, 'blown-white', 'defect', `${(s.whiteOn * 100).toFixed(2)} % of the network area is pure white`);
      if (s.clippedOn > .02) f(r.id, 'clipped', 'defect', `${(s.clippedOn * 100).toFixed(1)} % of the network area has a clipped channel`);
      if (s.glowHueErr > 40) f(r.id, 'glow-hue', 'defect', `the light added around the line is hue ${s.glowHue}°, the company is ${s.targetHue}° (${s.glowHueErr}° off)`);
      if (s.seenHueErrMax > 50) f(r.id, 'halo-seen-hue', 'advisory', `over the board the halo reads up to ${s.seenHueErrMax}° away from the company colour (additive light over pigment)`);
      if (s.wobblePx > .35) f(r.id, 'aliasing', 'advisory', `core centre wobbles ${s.wobblePx} px along a straight line`);
      if (s.unpoweredContrast && s.unpoweredContrast < 1.12) f(r.id, 'unpowered', 'advisory', `owned unpowered line stands off the board by contrast ${s.unpoweredContrast} only`); }
    if (r.framing) { const g = r.framing; if (g.onScreen < g.cities) f(r.id, 'framing', 'defect', `${g.cities - g.onScreen} of ${g.cities} cities off screen`); else if (g.marginPx < 10) f(r.id, 'framing', 'advisory', `a city sits ${g.marginPx} px from the edge`);
      if (g.labelsOnScreen < g.labels) f(r.id, 'labels', 'advisory', `${g.labels - g.labelsOnScreen} region label(s) off screen`); if (r.clip?.white > .004) f(r.id, 'blown-white', 'defect', `${(r.clip.white * 100).toFixed(2)} % pure white`); }
    if (r.anim) { const a = r.anim; if (a.maxClip > .03) f(r.id, 'clipped', 'defect', `a frame clips ${(a.maxClip * 100).toFixed(1)} % of the network area`); if (a.drops) f(r.id, 'flicker', 'advisory', `${a.drops} frame(s) lose >30 % of the light while the current runs`); if (a.endEnergy < a.peakEnergy * .3) f(r.id, 'settle', 'advisory', 'the lit network ends far darker than its peak'); }
    if (r.transition) { const y = r.transition.map((t) => t.meanY), jumps = y.slice(1).filter((v, i) => Math.abs(v - y[i]) / Math.max(.02, y[i]) > .35).length; if (jumps) f(r.id, 'transition', 'advisory', `${jumps} step(s) in mean brightness >35 % between frames: a jump, not a fall`); }
    if (r.companies) { const e = r.companies.filter((c) => !c.missing).map((c) => c.lit), m = med(e);
      for (const c of r.companies) { if (c.missing) { f(r.id, 'piece', 'defect', c.co + ' piece not on screen'); continue; } if (c.hueErr > 30 && c.targetHsv.sat > .3) f(r.id, 'piece-hue', 'defect', `${c.co} ceramic reads hue ${c.pieceOff.hue}°, its colour is ${c.targetHsv.hue}°`);
        if (r.spec.light === 'power' && m && (c.lit / m > 1.8 || c.lit / m < .5)) f(r.id, 'piece-light', 'defect', `${c.co} lit city carries ${(c.lit / m).toFixed(2)}x the median light`); } } }
  /* the six-company comparison: same network, camera and light, so the companies must carry comparable light */
  const groups = {}; for (const r of res) if (r.summary) (groups[[r.spec.map, r.spec.light, r.spec.net].join('-')] ??= []).push(r);
  const balance = {}; for (const [g, rs] of Object.entries(groups)) { const mE = med(rs.map((r) => r.summary.haloEnergy)), mY = med(rs.map((r) => r.summary.coreY));
    balance[g] = rs.map((r) => ({ co: r.spec.co, halo: +(r.summary.haloEnergy / (mE || 1)).toFixed(2), core: +(r.summary.coreY / (mY || 1)).toFixed(2), glowHue: r.summary.glowHue, targetHue: r.summary.targetHue, width: r.summary.haloWidthPx }));
    for (const b of balance[g]) { if (b.halo > 1.5 || b.halo < .67) f(`lines-${g}-${b.co}`, 'halo-balance', 'defect', `halo light ${b.halo}x the median of the six companies`); if (b.core > 1.5 || b.core < .67) f(`lines-${g}-${b.co}`, 'core-balance', 'defect', `line core ${b.core}x the median brightness`); } }
  const n = (s) => F.filter((x) => x.severity === s).length;
  return { ...meta, counts: { scenes: res.length, failedToRender: res.filter((r) => !r.ok).length, findings: F.length, defect: n('defect'), changed: n('changed'), advisory: n('advisory') }, balance, findings: F,
    results: res.map(({ files, ...r }) => ({ ...r, files })) }; }
