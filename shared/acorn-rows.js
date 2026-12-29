// Row with maximum number of 1s as an animated scene, used by its three pages. Load in <head> after observe.js,
// sprites.js, track.js and stage.js, and call it with the page's V: const A = acornRows(V).
//
// The matrix is a garden: a 1 is an acorn, a 0 is a leaf. The squirrel stands on the cell being looked at.
// Counted acorns fly into a tray, and a flag marks the best row so far (`ans`).
//
//   A(o) returns { svg, play, bottom } for draw(). bottom: the y below which a page can add its own rows
//     mat, tone: (r, c) => colour name     what is known about a cell;  off: (r, c) => true dims it
//     ring: [r, c]                         the cell being looked at
//     taken: (r, c) => slot in the tray, or undefined while the acorn is still in its cell
//     tray: 'rows' (one beside each row) or 'best' (one below the matrix), with text: [text, colour] beside it
//     side: r => [text, colour, bold]      right of a row
//     at: [r, c]                           where the squirrel ends up. c = -1 and r = n are just outside; leave it out: he waits below
//     path: [[r, c], ...]                  cells he visits first; acorns that are taken wait until he has passed them
//     mood, flag (row, or -1 for none yet), rows: { name: row }, cols: { name: column }, border: r => column of the first 1
//     pick: r => aria label                rows can be clicked;  best: row that gets data-answer;  party, hop: ids
//   A.X(c), A.Y(r)      middle of a cell;  A.CW  its width
//   A.strip(...)        one row as an array of its own, with low, mid and high under it, see below
//   acornRows.MAIN, EX1, EX2, TIE, ones(row), words(count)
function acornRows(V) {
  const { text: T, AX, AW, AMB } = V, G = stage(V), X0 = 88, Y0 = 20, CW = 60, CH = 40, SLOT = 22, BEST = 36;
  const X = c => c < 0 ? X0 - 12 : X0 + (c + 0.5) * CW, Y = r => Y0 + (r + 0.5) * CH, set = (t, e) => `fill:var(--${t ? `bg-${t}` : 'surface-2'});stroke:var(--${t ? `border-${t}` : e || 'border-strong'})`;

  function scene(o) {
    const { mat, ring, at, path = [], tray = 'rows', rows = {}, cols = {} } = o, n = mat.length, m = mat[0].length, TX = X0 + m * CW + 16, below = Y0 + n * CH;
    const here = (r, c) => ring && ring[0] === r && ring[1] === c, slots = below + 52, things = [];
    let base = T(10, V.TOP, 'mat', '', 12, 0, 'start') + (o.flag === undefined ? '' : T(AX + AW, V.TOP, V.free ? '🚩 = best so far' : '🚩 = ans', 'var(--text-muted)', 11, 0, 'end')), under = '';
    for (let c = 0; c < m; c++) base += T(X(c), Y0 - 7, c, Object.values(cols).includes(c) ? AMB : 'var(--text-muted)', 11, Object.values(cols).includes(c));
    for (const [name, c] of Object.entries(cols)) if (c >= 0 && c < m) base += T(X(c) + 8, Y0 - 7, `← ${name}`, AMB, 11, 1, 'start');
    for (const [name, r] of Object.entries(rows)) if (r < n) base += T(10, Y(r) + 4, name.length > 2 ? name : `${name} →`, AMB, 12, 1, 'start');

    // Which stop of the squirrel's walk is on a cell, and when he gets there.
    const stops = [...path, ...(at ? [at] : [])], when = (r, c) => { const q = path.length ? stops.findIndex(p => p[0] === r && p[1] === c) : -1; return q < 0 ? 0 : 470 * q + 260; };
    const late = r => { const q = path.length ? stops.reduce((e, p, i) => p[0] === r ? i : e, -1) : -1; return q < 0 ? 0 : 470 * q + 260; };
    mat.forEach((R, r) => {
      const side = o.side && o.side(r);
      base += T(X0 - 8, Y(r) + 4, r, r === o.best ? 'var(--text-success)' : Object.values(rows).includes(r) ? AMB : 'var(--text-muted)', 12, r === o.best, 'end');
      let row = '';
      R.forEach((v, c) => {
        const t = o.tone && o.tone(r, c), id = `${r}-${c}`, s = v && o.taken ? o.taken(r, c) : undefined, x = X(c) - 17, y = Y(r);
        row += `<g style="opacity:${o.off && o.off(r, c) ? 0.38 : 1}"><rect x="${X(c) - CW / 2 + 2}" y="${y - CH / 2 + 2}" width="${CW - 4}" height="${CH - 4}" rx="6" style="${set(t)}${here(r, c) ? `;stroke:${AMB};stroke-width:2` : ''}"/>${T(X(c) - 1, y + 5, v, t ? `var(--text-${t})` : 'var(--text-primary)', 14, 1)}</g>`;
        if (s !== undefined) under += V.emoji(x, y + 6, '🌰', 16, undefined, 0.22);
        const goal = s === undefined ? [x, y] : tray === 'rows' ? [TX + SLOT * (s + 0.5), y] : [X0 + BEST * (s + 0.5), slots];
        things.push({ id, x: goal[0], y: goal[1], art: G.thing(v ? '🌰' : '🍂', s !== undefined && tray === 'rows' ? 15 : 17), op: o.off && o.off(r, c) && s === undefined ? 0.38 : 1, wait: s === undefined ? 0 : when(r, c) || late(r) + (path.length ? s * 40 : s * 60), lift: 26, ms: 420, calm: !v || s === undefined, hop: here(r, c) && s === undefined && !path.length ? 6 : 0 });
      });
      base += o.pick ? `<g data-k="${r}" role="button" tabindex="0" aria-label="${o.pick(r)}" style="cursor:pointer">${row}</g>` : row;
      if (r === o.best) base += `<rect data-answer x="${X0 - 2}" y="${Y(r) - CH / 2 - 1}" width="${m * CW + 4}" height="${CH + 2}" rx="9" style="fill:none;stroke:var(--text-success);stroke-width:2"/>`;
      if (tray === 'rows') for (let q = 0; q < m; q++) under += `<rect x="${TX + SLOT * q + 1.5}" y="${Y(r) - 11}" width="${SLOT - 3}" height="22" rx="4" style="fill:none;stroke:var(--border-strong);stroke-dasharray:3 3"/>`;
      if (side) base += T(tray === 'rows' ? TX + SLOT * m + 10 : TX, Y(r) + 4, side[0], side[1], 12, side[2], 'start');
      const b = o.border && o.border(r);
      if (b !== undefined) under += `<path d="M${X0 + b * CW} ${Y(r) - CH / 2 - 2}v${CH + 4}" style="stroke:var(--text-pro);stroke-width:3"/>`;
    });
    if (tray === 'best') {
      base += T(10, slots + 4, 'best', '', 12, 0, 'start');
      for (let q = 0; q < m; q++) under += `<rect x="${X0 + BEST * q + 1.5}" y="${slots - 15}" width="${BEST - 3}" height="30" rx="5" style="fill:none;stroke:var(--border-strong);stroke-dasharray:3 3"/>`;
      if (o.text) base += T(X0 + BEST * m + 12, slots + 5, o.text[0], o.text[1], 13, 1, 'start');
    }
    if (o.flag !== undefined) things.push({ id: 'flag', x: 52, y: o.flag < 0 ? below + 20 : Y(o.flag), art: G.thing('🚩', 20), op: o.flag < 0 ? 0.45 : 1, wait: path.length ? 470 * stops.length : 0, lift: 34 });
    const put = ([r, c]) => [X(c) + (c < 0 ? 0 : 17), Y0 + Math.min(r, n) * CH + CH - 4], home = at ? put(at) : [X(0) + 17, below + CH - 4];
    things.push({ id: 'squirrel', x: home[0], y: home[1], via: path.map(put), art: G.actor('🐿️', o.mood || '', 21), lift: 14, tilt: 6 });
    const v = G({ key: `${V.view}${mat}`, under, things, over: '', party: o.party, hop: o.hop, h: below + 120 });
    return { svg: base + v.svg, play: v.play, bottom: tray === 'best' ? slots + 26 : below + 44 };
  }

  // The row `nums` under its columns, with one line for each pointer, so that they never cover each other.
  // { nums, y, name, tone: c => colour name, mid, marks: [[name, column, colour], ...] }. A column may be -1 or m, just outside.
  function strip({ nums, y, name, tone, mid, marks }) {
    const m = nums.length, x = c => X0 + (c + 0.5) * CW;
    let g = T(10, y + 19, name, '', 12, 0, 'start');
    nums.forEach((v, c) => { const t = tone(c); g += `<rect x="${x(c) - CW / 2 + 2}" y="${y}" width="${CW - 4}" height="28" rx="6" style="${set(t)}${c === mid ? `;stroke:${AMB};stroke-width:2` : ''}"/>` + T(x(c), y + 19, v, t ? `var(--text-${t})` : 'var(--text-primary)', 14, 1) + T(x(c), y + 43, `[${c}]`, '', 11); });
    marks.forEach(([t, c, color], i) => { if (c !== undefined) { const p = c < 0 ? X0 - 12 : x(Math.min(c, m)), q = y + 60 + i * 17; g += `<path d="M${p - 4} ${q}h8l-4 -7z" style="fill:${color}"/>` + T(p + 9, q + 1, `${t} ${c}`, color, 12, 1, 'start'); } });
    return g;
  }
  return Object.assign(scene, { X, Y, CW, strip });
}
Object.assign(acornRows, {
  MAIN: [[0, 0, 0, 1, 1], [0, 0, 0, 0, 1], [0, 1, 1, 1, 1], [0, 0, 1, 1, 1]], EX1: [[1, 1, 1], [0, 0, 1], [0, 0, 0]], EX2: [[0, 0], [0, 0]], TIE: [[0, 0, 1], [0, 1, 1], [0, 1, 1]],
  ones: row => row.filter(v => v).length,
  words: c => `${['no', 'one', 'two', 'three', 'four', 'five'][c] || c} ${c === 1 ? '1' : '1s'}`,
  acorns: c => `${c} acorn${c === 1 ? '' : 's'}`,
});
