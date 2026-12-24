// Two arrays drawn under each other, for pages that walk both with a pointer. Load in <head> after observe.js.
//
//   const T = TwoArrays.draw(V, { rows: [{ name, face, a, ptr, at, look }, { ... }], say });
//     at: index the pointer named `ptr` is on (a.length is past the end), undefined for no pointer
//     look: q => ({ tone, note, faded }) of cell q; a faded number has data-b="row-index", so the actor can carry it away
//     say: the comparison, written next to the place where the actor stands
//   T.svg, T.cell(row, q) and T.meet(i, j), the point between two fronts where the actor stands
//   const S = TwoArrays.shelf(V, { name, items: [{ v, tone, id, answer }], y });
//     a growing list of results. S.at(q) is the centre of item q, and `id` becomes its data-h.
window.TwoArrays = (() => {
  const TOP = [34, 122], H = 40, SHELF = 208;

  function draw(V, { rows, say }) {
    const { text: T, emoji: E, AX, AW, AMB } = V, W = Math.min(74, AW / (Math.max(...rows.map(r => r.a.length)) + 1));
    const mid = q => AX + (q + 0.5) * W - 2, cell = (k, q) => [mid(q), TOP[k] + 21];
    let svg = '';
    rows.forEach((r, k) => {
      const y = TOP[k], under = k ? y + H + 14 : y - 7;
      svg += E(24, y + 19, r.face, 18) + T(24, y + 35, r.name, '', 11);
      for (let q = 0; q <= r.a.length; q++) {
        const on = r.at === q, end = q === r.a.length;
        if (end && !on) continue;
        const { tone, note, faded } = end ? {} : r.look(q) || {};
        svg += `<rect x="${AX + q * W}" y="${y}" width="${W - 4}" height="${H}" rx="7" style="fill:${end ? 'none' : tone ? `var(--bg-${tone})` : 'var(--surface-2)'};stroke:${on ? AMB : tone ? `var(--border-${tone})` : 'var(--border-strong)'};stroke-width:${on ? 2 : 1}${end ? ';stroke-dasharray:4 3' : ''}"/>`
          + (end ? T(mid(q), y + 24, 'end', 'var(--text-muted)', 11) : `<text data-b="${k}-${q}" x="${mid(q)}" y="${y + 21}" text-anchor="middle" style="fill:var(--text-primary);font-size:16px;font-weight:500;opacity:${faded ? 0.35 : 1}">${r.a[q]}</text>`)
          + (note ? T(mid(q), y + 34, note, tone ? `var(--text-${tone})` : 'var(--text-muted)', 10) : '')
          + T(mid(q), under, on ? `${r.ptr} = ${q}` : q, on ? AMB : 'var(--text-muted)', 11, on);
      }
    });
    const meet = (i, j) => [(mid(i ?? j ?? 0) + mid(j ?? i ?? 0)) / 2, 98];
    if (say) { const [x, y] = meet(rows[0].at, rows[1].at), left = x > 520; svg += T(x + (left ? -20 : 20), y + 4, say, AMB, 15, 1, left ? 'end' : 'start'); }
    return { svg, cell, meet };
  }

  function shelf(V, { name, items, y = SHELF }) {
    const { text: T, AX, AW } = V, W = Math.min(60, AW / Math.max(1, items.length)), at = q => [AX + (q + 0.5) * W - 2, y + 21];
    return { at, svg: T(10, y + 20, name, '', 11, 0, 'start') + (items.length ? '' : `<rect x="${AX}" y="${y}" width="${W - 4}" height="32" rx="6" style="fill:none;stroke:var(--border-strong);stroke-dasharray:4 3"/>` + T(AX + W / 2 - 2, y + 20, 'empty', 'var(--text-muted)', 11))
      + items.map(({ v, tone = 'success', id, answer }, q) => `<g data-h="${id}"><rect${answer ? ' data-answer' : ''} x="${AX + q * W}" y="${y}" width="${W - 4}" height="32" rx="6" style="fill:var(--bg-${tone});stroke:var(--border-${tone})"/>${T(at(q)[0], y + 21, v, `var(--text-${tone})`, 15, 1)}</g>`).join('') };
  }

  return { draw, shelf };
})();
