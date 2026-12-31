// The drawing of both Z-Score pages: marks as bars, the line x * k across them, the count, and the values of x below.
// Load in <head> after stage.js and cells.js.
//
//   const B = markBars(V);
//   draw: s => B({ marks, k, last, s, ans })
//     last   the biggest x in the strip;  ans: name of the variable that holds the best x so far
//     s      step fields used: k (the x on trial), line (it is drawn), j (bars judged up to here), count, best (name the
//            highest bar), top (the best x so far), ptr (name of the pointer), done, hit
function markBars(V) {
  const G = stage(V), C = cells(V, { x0: 90 }), T = V.text, BASE = 190, TALL = 150, BW = 34;
  return ({ marks, k, last, s, ans }) => {
    const n = marks.length, free = V.free, x = s.k, most = Math.max(...marks, last * k), H = v => v / most * TALL, line = x !== undefined && (free || s.line) ? x * k : undefined;
    const enough = v => marks.filter(m => m >= v * k).length, upto = free ? n - 1 : s.j ?? -1, count = free ? (x === undefined ? undefined : enough(x)) : s.count;
    let h = T(78, BASE + 20, 'marks', '', 12, 1, 'end') + T(570, BASE + 20, `k = ${k}`, 'var(--text-primary)', 13, 1, 'start');
    marks.forEach((m, j) => {
      const judged = line !== undefined && j <= upto, ok = judged && m >= line, best = s.best && m === Math.max(...marks), kind = ok ? 'accent' : '';
      h += `<g style="opacity:${judged && !ok ? 0.4 : 1}"><rect x="${C.X(j) - BW / 2}" y="${BASE - H(m)}" width="${BW}" height="${H(m)}" rx="5" style="${C.paint(kind)}${best ? `;stroke:${V.AMB};stroke-width:2` : ''}"/>${T(C.X(j), BASE + 20, m, C.ink(kind), 15, 1)}</g>`;
    });
    h += `<path d="M84 ${BASE}H${96 + n * C.PITCH}" style="stroke:var(--border-strong)"/>`;
    const things = [];
    if (line !== undefined) things.push({ id: 'line', x: 0, y: BASE - H(line), from: [0, BASE], lift: 0, ms: 420,
      art: `<path d="M84 0H${96 + n * C.PITCH}" style="stroke:${V.AMB};stroke-width:2"/>` + T(104 + n * C.PITCH, 4, `${x} * ${k} = ${line}`, V.AMB, 12, 1, 'start') });
    if (s.ptr && s.j >= 0) things.push(C.pointer(s.ptr, s.j, BASE + 50, { from: 0, color: V.AMB }));
    if (count !== undefined) {
      const kind = free || s.cmp ? count >= x ? 'success' : 'danger' : 'accent';
      things.push({ id: 'count', x: 620, y: 96, from: [620, 96], lift: 0, hop: s.up || free ? 6 : 0, after: s.ptr || 'line', art: C.cell(0, 0, count, kind) });
      h += T(620, 58, 'count', '', 12, 1) + T(620, 140, `need ${x}`, '', 12);
    }
    h += V.row(s, { label: 'x', sub: '', values: Array.from({ length: last }, (_, i) => i + 1), val: enough, unit: '', note: (v, known) => known ? `count ${enough(v)}` : '', good: v => enough(v) >= v, flip: true,
      words: ['too few', 'enough'], hint: 'Click an x to try it', aria: v => `Try x = ${v}`, legend: [['accent', 'reaches line'], ['success', 'enough'], ['danger', 'too few']],
      ...(free ? {} : { tone: (v, known) => known ? enough(v) >= v ? 'success' : 'danger' : '', tags: [['x', x, V.AMB], [ans, s.top || undefined, 'var(--text-pro)']] }) });
    const g = G({ key: V.view, things });
    return { svg: h + g.svg, play: g.play };
  };
}
