// Two arrays drawn under each other, for pages that walk both with a pointer. Load in <head> after observe.js.
//
//   const T = TwoArrays.draw(V, { rows: [{ name, face, a, ptr, at, more, from, look }, { ... }], say, w });
//     at: index the pointer named `ptr` is on (a.length is past the end, -1 before the front), undefined for no pointer
//     more: [[name, index, colour], ...], further pointers on the same row
//     from: the column under which the row starts (default 0)
//     look: q => ({ tone, note, faded, pre, key, free, answer, id, below }) of cell q; every number has data-b="row-index", so the actor can carry it away
//       pre: a drawing before the number, named by emoji. key: a number that stays with the value when it changes cells (default: one per cell). It moves the note too, and the number if it has a pre
//       free: a dashed place with the old number pale and the note free. answer: true on the step that returns
//       id: the number arrives in this step. The cell is a data-h, on top of `below`, which it needs: { v, ...look } of what was there before
//     say: the comparison, written next to the place where the actor stands
//     w: column width (default at most 74, with room for the extra cell past the end)
//   T.svg, T.cell(row, q) and T.meet(i, j), the point between two fronts where the actor stands
//   const S = TwoArrays.shelf(V, { name, items: [{ v, tone, id, answer }], y });
//     a growing list of results. S.at(q) is the centre of item q, and `id` becomes its data-h.
//   TwoArrays.strip(V, { name, y, h, w, cells: [{ v, tone, gap, on }], id }), the svg of a small row that shows an earlier state.
//     A gap is a free place, `on` gives an amber outline, and `id` becomes the data-h of the row.
window.TwoArrays = (() => {
  const TOP = [34, 122], H = 40, SHELF = 208;

  function draw(V, { rows, say, w }) {
    const { text: T, emoji: E, AX, AW, AMB } = V, W = w || Math.min(74, AW / (Math.max(...rows.map(r => (r.from || 0) + r.a.length)) + 1));
    const mid = q => AX + (q + 0.5) * W - 2, col = (k, q) => q + (rows[k].from || 0), cell = (k, q) => [mid(col(k, q)), TOP[k] + 21], names = p => p.map(x => x[0]).join(' = ');
    // Boxes first and numbers after them, so that a number on its way to another cell passes in front.
    let heads = '', boxes = '', values = '', coming = '', labels = '';
    rows.forEach((r, k) => {
      const y = TOP[k], under = k ? y + H + 14 : y - 7, side = r.from ? AX + r.from * W - 30 : 24, ptrs = [[r.ptr, r.at, AMB], ...(r.more || [])], off = ptrs.filter(p => p[1] === -1);
      heads += E(side, y + 19, r.face, 18) + T(side, y + 35, r.name, '', 11);
      if (off.length) labels += T(r.from ? side - 18 : 6, under, `${names(off)} = -1`, off[0][2], 11, 1, 'start');
      for (let q = 0; q <= r.a.length; q++) {
        const here = ptrs.filter(p => p[1] === q), on = here.length > 0, end = q === r.a.length, c = col(k, q);
        if (end && !on) continue;
        const look = end ? { free: true } : r.look(q) || {};
        const rect = (style, extra = '') => `<rect${extra} x="${AX + c * W}" y="${y}" width="${W - 4}" height="${H}" rx="7" style="${style}"/>`;
        const box = ({ tone, free, answer }) => rect(`fill:${free ? 'none' : tone ? `var(--bg-${tone})` : 'var(--surface-2)'};stroke:${on ? here[0][2] : tone ? `var(--border-${tone})` : 'var(--border-strong)'};stroke-width:${on ? 2 : 1}${free ? ';stroke-dasharray:4 3' : ''}`, answer ? ' data-answer' : '');
        // shared/motion.js pairs texts that differ only in their number. Zero-width spaces, one more for each key, keep the emoji numbers and the notes of different cells apart.
        const value = (v, { tone, free, note = free && 'free', faded = free, pre, key = 2 * q + k }, id) => `<g${id ? ` data-b="${id}"` : ''} data-x="${mid(c)}" data-y="${y + 21}" style="opacity:${faded ? 0.35 : 1}">${pre ? E(mid(c) - 11, y + 20, pre, 17).replace('<use', `<use data-key="${key}"`) : ''}<text x="${mid(c) + (pre ? 9 : 0)}" y="${y + 21}" text-anchor="middle" style="fill:var(--text-primary);font-size:16px;font-weight:500">${pre ? v + '\u200b'.repeat(key + 1) : v}</text></g>`
          + (note ? T(mid(c), y + 34, note + '\u200b'.repeat(key + 1), tone ? `var(--text-${tone})` : 'var(--text-muted)', 10) : '');
        const filled = () => value(r.a[q], look, `${k}-${q}`);
        if (look.id === undefined) { boxes += box(look); values += end ? T(mid(c), y + 24, 'end', 'var(--text-muted)', 11) : filled(); }
        else { boxes += `<g data-under>${box(look.below)}</g>`; values += `<g data-under>${value(look.below.v, look.below)}</g>`; coming += `<g data-h="${look.id}">${box(look)}${filled()}</g>`; }
        labels += T(mid(c), under, on ? `${names(here)} = ${q}` : q, on ? here[0][2] : 'var(--text-muted)', 11, on);
      }
    });
    let svg = heads + boxes + values + coming + labels;
    const at = (k, q) => q === undefined ? undefined : mid(col(k, q));
    const meet = (i, j) => { const [x, y] = [at(0, i), at(1, j)]; return [((x ?? y ?? mid(0)) + (y ?? x ?? mid(0))) / 2, 98]; };
    if (say) { const [x, y] = meet(rows[0].at, rows[1].at), left = x > 520; svg += T(x + (left ? -20 : 20), y + 4, say, AMB, 15, 1, left ? 'end' : 'start'); }
    return { svg, cell, meet };
  }

  function shelf(V, { name, items, y = SHELF }) {
    const { text: T, AX, AW } = V, W = Math.min(60, AW / Math.max(1, items.length)), at = q => [AX + (q + 0.5) * W - 2, y + 21];
    return { at, svg: T(10, y + 20, name, '', 11, 0, 'start') + (items.length ? '' : `<rect x="${AX}" y="${y}" width="${W - 4}" height="32" rx="6" style="fill:none;stroke:var(--border-strong);stroke-dasharray:4 3"/>` + T(AX + W / 2 - 2, y + 20, 'empty', 'var(--text-muted)', 11))
      + items.map(({ v, tone = 'success', id, answer }, q) => `<g data-h="${id}"><rect${answer ? ' data-answer' : ''} x="${AX + q * W}" y="${y}" width="${W - 4}" height="32" rx="6" style="fill:var(--bg-${tone});stroke:var(--border-${tone})"/>${T(at(q)[0], y + 21, v, `var(--text-${tone})`, 15, 1)}</g>`).join('') };
  }

  function strip(V, { name, y, h, w, cells, id }) {
    const { text: T, AX, AMB } = V, base = y + h / 2 + 4;
    // The zero-width space keeps shared/motion.js from moving a pointer label with the same text down here.
    const row = T(10, base, name + '\u200b', '', 11, 0, 'start') + cells.map(({ v, tone, gap, on }, q) => `<rect x="${AX + q * w}" y="${y}" width="${w - 4}" height="${h}" rx="5" style="fill:${gap ? 'none' : tone ? `var(--bg-${tone})` : 'var(--surface-2)'};stroke:${on ? AMB : tone ? `var(--border-${tone})` : 'var(--border-strong)'}${gap ? ';stroke-dasharray:3 3' : ''}"/>`
      + (gap ? '' : T(AX + (q + 0.5) * w - 2, base, v, tone ? `var(--text-${tone})` : '', Math.min(13, h - 4), tone))).join('');
    return id ? `<g data-h="${id}">${row}</g>` : row;
  }

  return { draw, shelf, strip };
})();
