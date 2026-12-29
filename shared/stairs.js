// An array as a staircase: one bar per value, standing on its cell, and a character that jumps from step to step.
// Bars that are out of the search sink into the ground. Load in <head> after stage.js.
//
//   const R = stairs(V);
//   draw: s => { const r = R({ ... }); return { svg: r.svg + ..., play: r.play } }
//     key        a new key starts a new scene, see stage.js
//     nums       the values;  ids: a name per value, for a row whose values change places (default: the index)
//     who, on    the character and the index it stands on;  mood, bad (shakes), act (hops) as in stage.js
//     say        [text, colour name]: a label over its head, shown when it has landed
//     kind       i => colour name of a bar and its cell; mid is amber when it has none
//     gone       i => true when the index is out of the search
//     low, high, mid, tags: [[text, i, css colour]]   pointers under the cells
//     levels     [[value, label, css colour]]: dashed lines across the bars
//     span       [a, b, text, colour name]: bracket under the pointers
//     hit        index of the answer;  party: everything hops
//     pick       i => aria label: cells can be clicked (data-k, see observe.js)
//     things     g => more things for the stage, with g = { X: i => middle of a column, top: i => top of its bar, base, under, G }
//     art, rise  for things that aren't bars: (i, colour name) => svg with its foot at 0, 0, and v => its height
//     cols       number of columns, when it is more than nums.length;  under, over: g => svg, see stage.js
//   Returns { svg, play, g }. g.under is the first free line below the cells.
function stairs(V) {
  const G = stage(V), { text: T, AX, AW } = V;
  return o => {
    const { nums, base = 158 } = o, n = nums.length, cols = o.cols || n, cw = Math.min(66, (AW - 14) / cols), w = cw - 6, X0 = AX + 14 + (AW - 14 - cols * cw) / 2;
    const highest = Math.max(...nums, ...(o.levels || []).map(l => l[0])), rise = o.rise || (v => 12 + 86 * v / highest);
    const X = i => X0 + (i + 0.5) * cw, top = i => base - (i < n ? rise(nums[i]) : 0), g = { X, top, base, cw, under: base + 78, G };
    const kind = i => (o.hit === i ? 'success' : o.kind && o.kind(i)) || (o.mid === i ? 'warning' : ''), gone = i => !!(o.gone && o.gone(i)) && o.mid !== i && o.hit !== i;
    const paint = stairs.paint;
    let h = T(X0 - 8, base + 34, o.label || 'nums', '', 12, 0, 'end') + stairs.cells(V, { ...o, X, w, y: base + 10, kind, gone, paint, over: i => base - top(i) });
    for (const [v, label, c] of o.levels || []) h += `<path d="M${X0} ${base - rise(v)}H${X0 + cols * cw}" style="stroke:${c};stroke-width:1.5;stroke-dasharray:4 4;fill:none"/>` + T(X0 - 8, base - rise(v) + 4, label, c, 12, 1, 'end');
    h += stairs.pointers(V, { ...o, X, y: g.under, from: X0 - 20 });
    if (o.span) {
      const [a, b, t, k] = o.span, y = g.under + 44, c = `var(--text-${k || 'accent'})`, mid = (X(a) + X(b)) / 2, half = t.length * 3.7;
      h += `<path d="M${X(a) - w / 2} ${y - 5}V${y}H${X(b) + w / 2}V${y - 5}" style="stroke:${c};stroke-width:1.5;fill:none"/>` + T(Math.min(Math.max(mid, 10 + half), 672 - half), y + 17, t, c, 12, 1);
    }
    const art = o.art || ((i, k) => { const H = rise(nums[i]); return `<rect x="${-w * 0.34}" y="${-H}" width="${w * 0.68}" height="${H}" rx="4" style="${paint(k)}"/>`; });
    const things = nums.map((v, i) => ({ id: `b${o.ids ? o.ids[i] : i}`, x: X(i), y: base, s: gone(i) ? 0.5 : 1, op: gone(i) ? 0.5 : 1, art: art(i, kind(i)), lift: o.ids ? 40 : 0, tilt: 0, ms: o.ids ? 520 : 300, wait: o.ids ? 0 : i * 25, hop: o.near && o.near.includes(i) ? 7 : 0, calm: gone(i) }));
    const extra = o.things ? o.things(g) : [], feet = o.on === undefined ? 0 : top(o.on);
    if (o.who) extra.push({ id: 'who', x: X(o.on), y: feet, art: G.actor(o.who, o.mood || (o.act ? 'act' : ''), 25), lift: 34, tilt: 9, ms: 420, bad: o.bad, hop: o.act ? 6 : 0 });
    const over = (o.over ? o.over(g) : '') + (o.say ? stairs.say(V, X(o.on), Math.max(feet - 63, -4), ...o.say) : '');
    const v = G({ key: o.key, under: o.under ? o.under(g) : '', things: [...things, ...extra], over, party: o.party, h: o.h });
    return { svg: h + v.svg, play: v.play, g };
  };
}

// Parts that shared/mountain.js uses too.
stairs.paint = k => k ? `fill:var(--bg-${k});stroke:${k === 'warning' ? '#BA7517' : `var(--border-${k})`}` : 'fill:var(--surface-2);stroke:var(--border-strong)';
// The row of cells with their indices. over: i => height above the cell that can be clicked as well; name: i => text instead of the index.
stairs.cells = (V, { nums, X, w, y, kind, gone, hit, party, pick, over = () => 0, name = i => i }) => nums.map((v, i) => {
  const k = kind(i);
  return `<g${pick ? ` data-k="${i}" role="button" tabindex="0" aria-label="${pick(i)}"` : ''} style="opacity:${gone(i) ? 0.45 : 1}">${pick ? `<rect x="${X(i) - w / 2 - 3}" y="${y - 10 - over(i)}" width="${w + 6}" height="${over(i) + 10}" style="fill:transparent"/>` : ''}<rect${party && hit === i ? ' data-answer' : ''} x="${X(i) - w / 2}" y="${y}" width="${w}" height="38" rx="7" style="${stairs.paint(k)}"/>${V.text(X(i), y + 25, v, k ? `var(--text-${k})` : 'var(--text-primary)', w < 40 || String(v).length > 3 ? 14 : 17, 1)}</g>` + V.text(X(i), y + 52, name(i), 'var(--text-muted)', 11);
}).join('');
// low, high, mid and other pointers. Those closer than their own width go below each other. Observe has no code, so no mid.
stairs.pointers = (V, { X, y, from = 0, low, high, mid, tags = [] }) => {
  const placed = [];
  return [['low', low, 'var(--text-accent)'], ['high', high, 'var(--text-accent)'], ['mid', V.free ? undefined : mid, V.AMB], ...tags].map(([t, i, c]) => {
    if (i === undefined) return '';
    const x = Math.min(Math.max(X(i), from), V.AX + V.AW - 8);
    let row = 0;
    while (placed.some(p => p[1] === row && Math.abs(p[0] - x) < 34)) row++;
    placed.push([x, row]);
    return V.text(x, y + row * 14, t, c, 12, 1);
  }).join('');
};
// A label with its middle at x that shows when the thing named `on` has landed.
stairs.say = (V, x, y, t, k, on = 'who') => {
  const W = t.length * 7.3 + 14, m = Math.min(Math.max(x, W / 2 + 4), 676 - W / 2);
  return `<g data-on="${on}"><rect x="${m - W / 2}" y="${y}" width="${W}" height="19" rx="6" style="${stairs.paint(k)}"/>${V.text(m, y + 14, t, `var(--text-${k})`, 12, 1)}</g>`;
};
