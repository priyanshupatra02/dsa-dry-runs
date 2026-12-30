// A matrix of coloured tiles with pointers that glide along its columns and rows, used by both Find peak element II pages.
// A warmer colour is a bigger number. Copies of tiles fly to a tray on the right to be compared. Load in <head> after stage.js.
//
//   const M = tiles(V);
//   draw: s => { const g = M({ ... }); return { svg: g.svg + ..., play: g.play, height } }
//     key, mat                    a new key starts a new scene, see stage.js
//     gone, size, hop: (r, c)     true when a tile is out of the search; its scale; height of its hop
//     cols: [{ id, text, c, from, via }]   pointers below the columns: from and via are columns to start from and to pass
//     rows: [{ id, text, r }]     pointers left of the rows
//     band: c                     dashed frame around a column;  bandFrom: column it starts from
//     best: { at: [r, c], via: [[r, c]], good }   solid frame around a tile; good makes it green
//     pick: { cells: true, name: (r, c) => aria label }   tiles, or whole columns, can be clicked (data-k, see observe.js)
//     things: g => [...]          more things for the stage, over: g => svg, party, h
//   g = { X: c => middle, Y: r => middle, bottom, tile(v, s), copy, bounce, empty }
//     copy(id, r, c, x, y, more)  the tile flies from its cell to (x, y) and stays there
//     bounce(r, c, x, y)          it flies to (x, y), loses, and goes back to its cell
//     empty(id, text, x, y, more) a dashed tile for a place outside the matrix
function tiles(V) {
  const G = stage(V), T = V.text, CW = 58, CH = 42, TOP = 26, INK = '#14202b';
  // [face, edge], from small to big.
  const RAMP = [['#6AA5FF', '#3D74CC'], ['#45C4F0', '#2391B8'], ['#35D0BA', '#1D9988'], ['#6BD77A', '#3FA24D'], ['#BCE04A', '#8AAB25'], ['#FFD84A', '#CFA51C'], ['#FFAA4D', '#CF7A20'], ['#FF7F7A', '#CC4F4B']];
  const POINTER = { low: ['#3B82F6', '#fff'], high: ['#9B5DE5', '#fff'], mid: ['#F59E0B', INK] };
  const slab = ([face, edge], w = 50, h = 34, r = 8) => `<rect x="${-w / 2}" y="${-h / 2 + 3}" width="${w}" height="${h}" rx="${r}" style="fill:${edge}"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${r}" style="fill:${face}"/>`;
  const tag = (id, text) => {
    const [fill, ink] = POINTER[id] || POINTER.mid, w = text.length * 7.3 + 14;
    return { w, body: `<rect x="${-w / 2}" y="-9" width="${w}" height="18" rx="6" style="fill:${fill}"/><text y="4" text-anchor="middle" style="fill:${ink};font-size:12px;font-weight:500">${text}</text>`, fill };
  };
  const frame = (w, h, style) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="11" style="fill:none;${style}"/>`;

  function scene(o) {
    const { mat, cols = [], rows = [], gone = () => false, size = () => 1, hop = () => 0 } = o, n = mat.length, m = mat[0].length;
    const x0 = 66 + (6 - m) * CW / 2, X = c => x0 + (c + 0.5) * CW, Y = r => TOP + (r + 0.5) * CH, bottom = TOP + n * CH;
    const order = [...new Set(mat.flat())].sort((a, b) => a - b), shade = v => RAMP[Math.round(order.indexOf(v) / (order.length - 1) * (RAMP.length - 1))];
    const tile = v => slab(shade(v)) + `<text y="6" text-anchor="middle" style="fill:${INK};font-size:17px;font-weight:700">${v}</text>`;
    const g = {
      X, Y, bottom, tile,
      copy: (id, r, c, x, y, more) => ({ id, x, y, s: 1, art: tile(mat[r][c]), from: [X(c), Y(r)], lift: 26, tilt: 8, ms: 460, ...more }),
      bounce: (r, c, x, y) => ({ id: `try${r}-${c}`, x: X(c), y: Y(r), s: 1, art: tile(mat[r][c]), from: [X(c), Y(r)], via: [[x, y, true]], lift: 24, tilt: 8, calm: true }),
      empty: (id, text, x, y, more) => ({ id, x, y, s: 1, art: `<rect x="-25" y="-17" width="50" height="34" rx="8" style="fill:var(--surface-2);stroke:var(--text-muted);stroke-dasharray:4 3"/>` + T(0, 4, text, 'var(--text-secondary)', text.length > 4 ? 10 : 13), lift: 26, tilt: 8, ms: 460, ...more }),
    };
    const here = (list, k, i) => list.some(p => p[k] === i), ink = on => on ? 'var(--text-primary)' : 'var(--text-muted)';
    let h = mat[0].map((_, c) => T(X(c), TOP - 9, c, ink(here(cols, 'c', c)), 11, here(cols, 'c', c))).join('') + mat.map((_, r) => T(x0 - 9, Y(r) + 4, r, ink(here(rows, 'r', r)), 11, here(rows, 'r', r), 'end')).join('');
    const hit = (k, name, x, y, w, t) => `<g data-k="${k}" role="button" tabindex="0" aria-label="${name}"><rect x="${x}" y="${y}" width="${w}" height="${t}" rx="10" style="fill:transparent"/></g>`;
    if (o.pick) h += o.pick.cells ? mat.map((R, r) => R.map((_, c) => hit(r * m + c, o.pick.name(r, c), X(c) - CW / 2 + 1, Y(r) - CH / 2 + 1, CW - 2, CH - 1)).join('')).join('') : mat[0].map((_, c) => hit(c, o.pick.name(0, c), X(c) - CW / 2 + 1, TOP - 1, CW - 2, n * CH + 4)).join('');
    // Colour key.
    h += T(x0, o.keyY, 'small', '', 11, 0, 'start') + RAMP.map(([f], i) => `<rect x="${x0 + 40 + i * 14}" y="${o.keyY - 10}" width="13" height="12" rx="3" style="fill:${f}"/>`).join('') + T(x0 + 158, o.keyY, 'big', '', 11, 0, 'start');

    const things = [], still = { lift: 0, calm: true };
    if (o.band !== undefined) things.push({ id: 'band', x: X(o.band), y: TOP + n * CH / 2 + 1, from: [X(o.bandFrom ?? o.band), TOP + n * CH / 2 + 1], art: frame(CW, n * CH + 6, `stroke:${POINTER.mid[0]};stroke-width:2;stroke-dasharray:5 4`), ms: 420, ...still });
    let left = 0;
    const cells = mat.flatMap((R, r) => R.map((v, c) => { const out = gone(r, c); return { id: `t${r}-${c}`, x: X(c), y: Y(r), s: out ? 0.7 : size(r, c), op: out ? 0.28 : 1, art: tile(v), lift: 0, ms: 300, wait: out ? 25 * left++ : 0, hop: hop(r, c), calm: out }; }));
    things.push(...cells.sort((a, b) => a.s - b.s)); // bigger ones on top
    if (o.best) {
      const [r, c] = o.best.at;
      things.push({ id: 'best', x: X(c), y: Y(r) + 1.5, from: [X(c), Y(o.best.via ? 0 : r) + 1.5], via: (o.best.via || []).map(([a, b]) => [X(b), Y(a) + 1.5]), s: size(r, c), art: frame(CW - 1, CH + 1, `stroke:${o.best.good ? 'var(--text-success)' : 'var(--text-primary)'};stroke-width:2.5`), ms: 320, ...still });
    }
    // Pointers on the same column stand below each other, under one arrow.
    const level = cols.map((p, i) => cols.slice(0, i).filter(q => q.c === p.c).length);
    cols.forEach((p, i) => {
      const t = tag(p.id, p.text), y = bottom + 22 + level[i] * 21;
      things.push({ id: p.id, x: X(p.c), y, from: p.from === undefined ? [X(p.c), y + 40] : [X(p.from), y], via: (p.via || []).map(c => [X(c), y]), art: (level[i] ? '' : `<path d="M-7 -8L0 -17L7 -8Z" style="fill:${t.fill}"/>`) + t.body, ms: 420, hop: p.hop, ...still });
    });
    rows.forEach(p => {
      const t = tag('mid', p.text), x = x0 - 27 - t.w / 2;
      things.push({ id: p.id, x, y: Y(p.r), from: [x - 30, Y(p.r)], art: `<path d="M${t.w / 2 - 1} -6L${t.w / 2 + 8} 0L${t.w / 2 - 1} 6Z" style="fill:${t.fill}"/>` + t.body, ms: 320, ...still });
    });
    if (o.things) things.push(...o.things(g));
    const v = G({ key: o.key, things, over: o.over ? o.over(g) : '', party: o.party, h: o.h });
    return { svg: h + v.svg, play: v.play };
  }
  // A dashed place on the tray, with its name below.
  scene.slot = (x, y, name, color) => `<rect x="${x - 28}" y="${y - 20}" width="56" height="43" rx="10" style="fill:none;stroke:var(--border-strong);stroke-dasharray:3 3"/>` + (name ? T(x, y + 50, name, color, 11) : '');
  return scene;
}
