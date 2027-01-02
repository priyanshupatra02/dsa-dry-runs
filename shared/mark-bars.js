// The drawing of the Z-Score pages: marks as bars, the line x * k across them, the count, and the values of x below.
// Load in <head> after stage.js and cells.js.
//
//   const B = markBars(V);
//   draw: s => B({ marks, k, last, s, ans })
//     last   the biggest x in the strip;  ans: name of the variable that holds the best x so far
//     s      step fields used: k (the x on trial), line (it is drawn), j (bars judged up to here), count, best (name the
//            highest bar), top (the best x so far), ptr (name of the pointer), done, hit
//     For the binary search page, where the bars change places:
//     ids    the original index of each bar: the bars fly to their new place;  look: index of the one bar that is checked
//     name   text of the pointer below that bar;  row: fields that replace those of the x strip (see V.row)
function markBars(V) {
  const G = stage(V), C = cells(V, { x0: 90 }), T = V.text, BASE = 190, TALL = 150, BW = 34;
  return ({ marks, k, last, s, ans, ids, look, name, row }) => {
    const n = marks.length, free = V.free, x = s.k, most = Math.max(...marks, last * k), H = v => v / most * TALL, line = x !== undefined && (free || s.line) ? x * k : undefined;
    const enough = v => marks.filter(m => m >= v * k).length, upto = free ? n - 1 : s.j ?? -1, count = free ? (x === undefined ? undefined : enough(x)) : s.count;
    let h = T(78, BASE + 20, 'marks', '', 12, 1, 'end') + T(570, BASE + 20, `k = ${k}`, 'var(--text-primary)', 13, 1, 'start');
    const things = [];
    marks.forEach((m, j) => {
      const one = ids && !free, judged = line !== undefined && (one ? j === look && !!s.cmp : j <= upto), ok = judged && m >= line, best = j === look || s.best && m === Math.max(...marks), kind = ok ? 'accent' : one && judged ? 'danger' : '', op = judged && !ok && !one ? 0.4 : 1;
      const bar = (x, y) => `<rect x="${x - BW / 2}" y="${y - H(m)}" width="${BW}" height="${H(m)}" rx="5" style="${C.paint(kind)}${best ? `;stroke:${V.AMB};stroke-width:2` : ''}"/>` + T(x, y + 20, m, C.ink(kind), 15, 1);
      if (ids) things.push({ id: `b${ids[j]}`, x: C.X(j), y: BASE, op, art: bar(0, 0), lift: 18, tilt: 0, ms: 460 });
      else h += `<g style="opacity:${op}">${bar(C.X(j), BASE)}</g>`;
    });
    h += `<path d="M84 ${BASE}H${96 + n * C.PITCH}" style="stroke:var(--border-strong)"/>`;
    if (line !== undefined) things.push({ id: 'line', x: 0, y: BASE - H(line), from: [0, BASE], lift: 0, ms: 420,
      art: `<path d="M84 0H${96 + n * C.PITCH}" style="stroke:${V.AMB};stroke-width:2"/>` + T(104 + n * C.PITCH, 4, `${x} * ${k} = ${line}`, V.AMB, 12, 1, 'start') });
    if (s.ptr && s.j >= 0) things.push(C.pointer(s.ptr, s.j, BASE + 50, { from: 0, color: V.AMB }));
    if (look !== undefined) things.push({ ...C.pointer(name, look, BASE + 50, { from: 0, color: V.AMB }), id: 'at' });
    if (count !== undefined) {
      const kind = free || s.cmp ? count >= x ? 'success' : 'danger' : 'accent';
      things.push({ id: 'count', x: 620, y: 96, from: [620, 96], lift: 0, hop: s.up || free ? 6 : 0, after: s.ptr || 'line', art: C.cell(0, 0, count, kind) });
      h += T(620, 58, 'count', '', 12, 1) + T(620, 140, `need ${x}`, '', 12);
    }
    h += V.row(s, { label: 'x', sub: '', values: Array.from({ length: last }, (_, i) => i + 1), val: enough, unit: '', note: (v, known) => known ? `count ${enough(v)}` : '', good: v => enough(v) >= v, flip: true,
      words: ['too few', 'enough'], hint: 'Click an x to try it', aria: v => `Try x = ${v}`, legend: [['accent', 'reaches line'], ['success', 'enough'], ['danger', 'too few']],
      ...(free ? {} : { tone: (v, known) => known ? enough(v) >= v ? 'success' : 'danger' : '', tags: [['x', x, V.AMB], [ans, s.top || undefined, 'var(--text-pro)']] }), ...row });
    const g = G({ key: V.view, things });
    return { svg: h + g.svg, play: g.play };
  };
}
