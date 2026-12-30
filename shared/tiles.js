// A plain matrix whose cells take a colour only for what is known about them, with pointers that glide below the columns,
// used by both Find peak element II pages. Load in <head> after stage.js.
//
//   const M = tiles(V);
//   draw: s => M({ ... })           returns { svg, play, height }
//     key, mat                      a new key starts a new scene, see stage.js
//     kind: (r, c)                  colour name of a cell, '' for a plain one;  gone: (r, c)  true when it is dimmed
//     hit: [r, c]                   the answer: green with a ring;  done: it is returned now, so it pulses
//     col, row, rowName             the column and row named in amber; rowName replaces 'row 2'
//     look: [r, c], via: [[r, c]]   amber frame on the current cell, and cells it passes on its way there
//     arrows: [[[r, c], [r, c]]]    from a cell to its neighbour
//     cols: [{ id, c, from, via }]  low, high and mid: from and via are columns to start from and to pass
//     pick: { cells: true, name: (r, c) => aria label }   cells, or whole columns, can be clicked (data-k, see observe.js)
//     legend                        as in V.legend
//     lookKind                      colour name of the frame, when it is not amber
//     things: g => [...], notes     more things for the stage and svg text, for the room right of the matrix (from x = 440)
//   g = { copy, bounce, empty }
//     copy(id, r, c, x, y, more)    the cell flies from the matrix to (x, y) and stays there; more.kind is its colour
//     bounce(r, c, x, y)            it flies to (x, y), loses, and goes back
//     empty(id, text, r, c, x, y, more)   a dashed cell for a place outside the matrix
//   M.slot(x, y, name, colour)      a dashed place for such a cell, with its name below
function tiles(V) {
  const G = stage(V), T = V.text, P = 56, W = 50, TOP = 24;
  const box = (x, y, w, h, r, style) => `x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${r}" style="${style}"`;
  const paint = (k, ring) => k ? `fill:var(--bg-${k});stroke:var(--${ring ? 'text' : 'border'}-${k});stroke-width:${ring ? 3 : 1}` : 'fill:var(--surface-2);stroke:var(--border-strong)';
  const scene = o => {
    const { mat, kind = () => '', gone = () => false, arrows = [], cols = [], pick } = o, n = mat.length, m = mat[0].length;
    const x0 = 62 + (6 - m) * P / 2, X = c => x0 + (c + 0.5) * P, Y = r => TOP + (r + 0.5) * P, bottom = TOP + n * P, height = Math.max(bottom + 84, 292);
    const is = (at, r, c) => !!at && at[0] === r && at[1] === c, hot = on => on ? V.AMB : 'var(--text-muted)';
    let h = mat[0].map((_, c) => T(X(c), TOP - 8, o.col === c ? `col ${c}` : c, hot(o.col === c), 12, o.col === c)).join('');
    h += mat.map((_, r) => T(x0 - 10, Y(r) + 4, o.row === r ? o.rowName || `row ${r}` : r, hot(o.row === r), 12, o.row === r, 'end')).join('');
    const cell = (v, r, c) => {
      const hit = is(o.hit, r, c), k = hit ? 'success' : kind(r, c), out = !k && gone(r, c);
      return `<g${pick && pick.cells ? ` data-k="${r * m + c}" role="button" tabindex="0" aria-label="${pick.name(r, c)}"` : ''} style="opacity:${out ? 0.35 : 1}"><rect${hit && o.done ? ' data-answer' : ''} ${box(X(c), Y(r), W, W, 9, paint(k, hit))}/>${T(X(c), Y(r) + 6, v, k ? `var(--text-${k})` : 'var(--text-primary)', 17, 1)}</g>`;
    };
    h += mat.map((R, r) => R.map((v, c) => cell(v, r, c)).join('')).join('');
    if (pick && !pick.cells) h += mat[0].map((_, c) => `<g data-k="${c}" role="button" tabindex="0" aria-label="${pick.name(0, c)}"><rect ${box(X(c), TOP + n * P / 2, P - 1, n * P, 11, 'fill:transparent')}/></g>`).join('');

    const things = [], add = (id, x, y, art, more) => things.push({ id, x, y, art, lift: 0, ms: 380, from: [x, y], ...more });
    for (const [a, b] of arrows) {
      const dx = b[1] - a[1], dy = b[0] - a[0], x = (X(a[1]) + X(b[1])) / 2, y = (Y(a[0]) + Y(b[0])) / 2;
      add(`to${a}-${b}`, x, y, `<path d="M-14 0H13M6 -6L13 0L6 6" transform="rotate(${Math.atan2(dy, dx) * 180 / Math.PI})" style="fill:none;stroke:${V.AMB};stroke-width:2;stroke-linecap:round;stroke-linejoin:round"/>`, { from: [x - dx * 16, y - dy * 16], after: 'look' });
    }
    if (o.look) {
      const at = ([r, c]) => [X(c), Y(r)], via = o.via || [];
      add('look', ...at(o.look), `<rect ${box(0, 0, W + 1, W + 1, 9, `fill:none;stroke:${o.lookKind ? `var(--text-${o.lookKind})` : V.AMB};stroke-width:2`)}/>`, { from: at(via[0] || o.look), via: via.map(at), ms: 300 });
    }
    // Pointers on the same column stand below each other, under one arrow.
    cols.forEach((p, i) => {
      const level = cols.slice(0, i).filter(q => q.c === p.c).length, y = bottom + 22 + level * 15, ink = p.id === 'mid' ? V.AMB : 'var(--text-accent)';
      add(p.id, X(p.c), y, (level ? '' : `<path d="M0 -12V-19M-4 -15L0 -19L4 -15" style="fill:none;stroke:${ink};stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round"/>`) + T(0, 0, p.id, ink, 13, 1), { from: [X(p.from ?? p.c), y], via: (p.via || []).map(c => [X(c), y]) });
    });
    const art = (v, k) => `<rect ${box(0, 0, W, W, 9, paint(k))}/>` + T(0, 6, v, k ? `var(--text-${k})` : 'var(--text-primary)', 17, 1), fly = { s: 1, lift: 18, tilt: 0, ms: 420, after: 'look' };
    if (o.things) things.push(...o.things({
      copy: (id, r, c, x, y, { kind: k, ...more } = {}) => ({ id, x, y, art: art(mat[r][c], k), from: [X(c), Y(r)], ...fly, ...more }),
      bounce: (r, c, x, y) => ({ id: `try${r}-${c}`, x: X(c), y: Y(r), art: art(mat[r][c]), from: [X(c), Y(r)], via: [[x, y, true]], ...fly }),
      empty: (id, text, r, c, x, y, more) => ({ id, x, y, art: `<rect ${box(0, 0, W, W, 9, 'fill:var(--surface-1);stroke:var(--border-strong);stroke-dasharray:3 3')}/>` + T(0, 4, text, 'var(--text-secondary)', text.length > 4 ? 10 : 12), from: [X(c), Y(r)], ...fly, ...more }),
    }));
    const v = G({ key: o.key, things, over: o.over });
    return { svg: h + (o.notes || '') + V.legend(o.legend, 26, height - 14) + v.svg, play: v.play, height };
  };
  scene.slot = (x, y, name, color) => `<rect ${box(x, y, W, W, 9, 'fill:none;stroke:var(--border);stroke-dasharray:3 3')}/>` + T(x, y + 42, name, color, 11);
  return scene;
}
