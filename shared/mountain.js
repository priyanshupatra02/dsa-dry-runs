// The values of an array as a mountain range, used by both Find peak element pages. A goat jumps to the index being
// looked at, and a flag marks each peak. Load in <head> after stage.js and stairs.js.
//
//   const M = mountain(V);
//   draw: s => { const m = M({ ... }); return { svg: m.svg + ..., play: m.play } }
//     key, arr, kind, gone, low, high, mid, tags, hit, party, pick, mood, bad     as in stairs.js
//     goat       the index the goat stands on;  say: [text, colour name] next to it
//     links      [[a, b]] slopes to highlight;  range: [low, high] shaded;  flags: [index]
//     edges      true: a column before and after the array, for the places that don't exist;  oob: [index] read there
// A value above 10 stands at the top, past the break in the axis.
function mountain(V) {
  const G = stage(V), T = V.text, BASE = 212, Y = v => v > 10 ? 34 : BASE - v * 16;
  return o => {
    const { arr, range, links = [], oob = [] } = o, n = arr.length, cols = n + (o.edges ? 2 : 0), cw = Math.min(66, 598 / cols), X = i => 68 + (598 - cols * cw) / 2 + (i + (o.edges ? 1.5 : 0.5)) * cw;
    const left = X(0) - cw / 2 - 2, top = Math.max(...arr), t = arr.indexOf(top), high = top > 10, ridge = arr.map((v, i) => `${X(i)} ${Y(v)}`).join('L');
    const kind = i => (o.hit === i ? 'success' : o.kind && o.kind(i)) || (o.mid === i ? 'warning' : ''), gone = i => !!(o.gone && o.gone(i)) && o.hit !== i;
    const axis = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:var(--border-strong)"/>`;
    let h = range && range[0] <= range[1] ? `<rect x="${X(range[0]) - cw / 2 + 2}" y="8" width="${(range[1] - range[0] + 1) * cw - 4}" height="${BASE - 4}" rx="6" style="fill:var(--bg-neutral)"/>` : '';
    h += axis(left, BASE, left, high ? 68 : 40) + axis(left, BASE, X(n - 1) + 20, BASE);
    if (high) h += axis(left, 52, left, 24) + `<path d="M${left - 7} 66L${left + 7} 60M${left - 7} 58L${left + 7} 52" style="stroke:var(--text-secondary);stroke-width:1.5;fill:none"/>` + T(left - 8, 38, top, '', 11, 0, 'end');
    for (const v of [0, 4, 8]) h += T(left - 8, Y(v) + 4, v, '', 11, 0, 'end') + axis(left - 4, Y(v), left, Y(v));
    h += `<path d="M${X(0)} ${BASE}L${ridge}L${X(n - 1)} ${BASE}Z" style="fill:#6D7FA8;fill-opacity:.3"/>`;
    // Snow on the one that sticks out.
    if (high && t > 0 && t < n - 1) {
      const at = (i, d) => `${(X(t) + (X(i) - X(t)) * d / (Y(arr[i]) - Y(top))).toFixed(1)} ${Y(top) + d}`;
      h += `<path d="M${X(t)} ${Y(top)}L${at(t - 1, 42)}L${X(t) - 3} ${Y(top) + 30}L${X(t) + 4} ${Y(top) + 40}L${at(t + 1, 36)}Z" style="fill:#fff;fill-opacity:.75"/>`;
    }
    h += `<path d="M${ridge}" style="fill:none;stroke:var(--text-secondary);stroke-width:2;stroke-linejoin:round"/>`;
    for (const [a, b] of links) h += `<line x1="${X(a)}" y1="${Y(arr[a])}" x2="${X(b)}" y2="${Y(arr[b])}" style="stroke:var(--text-accent);stroke-width:4"/>`;
    // The number goes below the feet of the goat and the foot of a flag, or beside the top, where there is no room.
    arr.forEach((v, i) => {
      const here = i === o.goat || (o.flags || []).includes(i), side = here && Y(v) < 60, k = kind(i);
      h += `<circle cx="${X(i)}" cy="${Y(v)}" r="${k ? 6 : 4.5}" style="fill:${k ? `var(--text-${k})` : 'var(--text-secondary)'}"/>` + T(X(i) - (side ? 14 : 0), side ? Y(v) + 4 : here ? Math.min(Y(v) + 21, BASE - 5) : Y(v) - 11, v, 'var(--text-primary)', 12, 1, side ? 'end' : 'middle');
    });
    // The places next to the array.
    if (o.edges) for (const i of [-1, n]) {
      const red = oob.includes(i);
      h += `<rect x="${X(i) - cw / 2 + 3}" y="${BASE + 14}" width="${cw - 6}" height="38" rx="7" style="fill:${red ? 'var(--bg-danger)' : 'none'};stroke:${red ? 'var(--text-danger)' : 'var(--border-strong)'};stroke-dasharray:4 4"/>` + T(X(i), BASE + 39, red ? '?' : '−∞', red ? 'var(--text-danger)' : 'var(--text-muted)', 14, red) + T(X(i), BASE + 66, i, 'var(--text-muted)', 11);
    }
    h += T((o.edges ? X(-1) : X(0)) - cw / 2 - 5, BASE + 38, 'arr', '', 12, 0, 'end') + stairs.cells(V, { ...o, nums: arr, X, w: cw - 6, y: BASE + 14, kind, gone, over: i => BASE - Y(arr[i]) }) + stairs.pointers(V, { ...o, X, y: BASE + 82, from: 20 });
    const x = X(o.goat), y = Y(arr[o.goat]) - 5, right = x < 480;
    const things = [...(o.flags || []).map(i => ({ id: `flag${i}`, x: X(i) + (i === o.goat ? 21 : 3), y: Y(arr[i]) + (i === o.goat ? 5 : 0), from: [x, y - 24], art: V.emoji(0, 0, '🚩', 22), lift: 26, after: 'who' })), ...oob.map(i => ({ id: `ghost${i}`, x: X(i), y: BASE - 8, art: G.thing('👻', 24), bad: true, after: 'who' })),
      { id: 'who', x, y, art: G.actor('🐐', o.mood, 25), lift: 34, tilt: 9, ms: 420, bad: o.bad }];
    // Over its head, or beside it at the very top.
    const over = !o.say ? '' : y > 62 ? stairs.say(V, x, y - 64, ...o.say) : stairs.say(V, x + (right ? 1 : -1) * (o.say[0].length * 3.65 + 34), Math.max(y - 30, -4), ...o.say);
    const v = G({ key: o.key, things, over, party: o.party, h: o.h });
    return { svg: h + v.svg, play: v.play };
  };
}
