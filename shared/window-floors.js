// The building of the two Cleaning Windows pages: floors of windows, one frame per hour, and the hours flying into the strip below.
// Load in <head> after stage.js. Floor 1 is at the bottom, and the code visits the floors going up.
//
//   Cleaning.CASES                          the inputs of both pages; a case is { windows, h }
//   Cleaning.spent(c, k), hours, plus       hours per floor, their sum, and the sum as text
//   Cleaning.most(c), speeds(c), best(c)     biggest floor, the speeds 1 to top, the answer or -1
//   Cleaning.floors(P, st, c, k, name, at)  the inner loop: one step per floor. name: the variable that holds k, at: the lines to light up
//   const B = Cleaning.draw(V);  draw: s => B(s, c, row)
//     step fields used: k (the speed on trial), parts (hours of the floors counted so far), j (the floor being counted),
//     cmp or done (the sum is judged);  row: fields that replace those of the strip of speeds (see V.row)
const Cleaning = (() => {
  const CASES = { ex1: { windows: [5, 7, 1, 8], h: 8 }, tight: { windows: [2, 4, 3], h: 3 }, none: { windows: [2, 3, 1], h: 2 } };
  const spent = (c, k) => c.windows.map(w => Math.ceil(w / k)), hours = (c, k) => spent(c, k).reduce((a, b) => a + b), plus = (c, k) => `${spent(c, k).join(' + ')} = ${hours(c, k)}`;
  const most = c => Math.max(...c.windows), speeds = c => Array.from({ length: most(c) }, (_, i) => i + 1), best = c => speeds(c).find(k => hours(c, k) <= c.h) ?? -1;

  function floors(P, st, c, k, name, at) {
    c.windows.forEach((w, j) => {
      const q = Math.ceil(w / k), was = st.sum;
      st.sum += q;
      st.parts = [...st.parts, q];
      P(at, `j = ${j}, floor ${j + 1}: ceil(${w} / ${k}) = ${q}${w % k ? `, because ${+(w / k).toFixed(2)} is rounded up: a partly used hour still counts` : ', nothing to round'}. sum = ${was} + ${q} = ${st.sum}.${st.first ? ` The (double) casts matter: with ints, windows[j] / ${name} would drop the fraction before ceil sees it.` : ''}`, { j });
      st.first = false;
    });
  }

  function draw(V) {
    const G = stage(V), T = V.text, PX = 118, CELL = 22, GAP = 10, SLOT = 183;
    const pane = on => `<rect x="-8" y="-10" width="16" height="20" rx="2" style="${on ? 'fill:var(--bg-accent);stroke:var(--border-accent)' : 'fill:var(--surface-2);stroke:var(--border-strong)'}"/><path d="M0 -10V10M-8 0H8" style="stroke:var(--border-${on ? 'accent' : 'strong'});stroke-width:1"/>`;
    return (s, c, row) => {
      const { windows, h } = c, k = s.k, free = V.free, parts = free ? k ? spent(c, k) : [] : s.parts || [], sum = parts.reduce((a, b) => a + b, 0), judged = free || s.cmp || s.done, over = sum > h;
      const w = Math.min(34, V.AW / Math.max(h + 1, windows.reduce((a, b) => a + b))), SX = i => V.AX + (i + 0.5) * w, LX = V.AX + h * w, things = [];
      let under = '', at = 0, text = T(10, V.TOP, 'floors', '', 12, 0, 'start') + (k ? T(666, V.TOP, `k = ${k} · one frame = one hour`, V.AMB, 12, 1, 'end') : '');
      windows.forEach((count, i) => {
        const y = 116 - i * 32, q = parts[i], on = s.j === i, ink = on ? V.AMB : '', X = e => PX + e * CELL + (q === undefined ? 0 : Math.floor(e / k) * GAP) + CELL / 2;
        text += T(10, y + 5, `floor ${i + 1}`, ink, 12, on, 'start') + T(PX - 16, y + 5, count, ink || 'var(--text-primary)', 14, 1, 'end');
        for (let e = 0; e < count; e++) things.push({ id: `${i}-${e}`, x: X(e), y, from: [X(e), y], art: pane(q !== undefined), lift: 0, ms: 300 });
        if (q === undefined) return;
        text += T(666, y + 5, free ? `${count} / ${k} → ${q} h` : `ceil(${count} / ${k}) = ${q}`, ink, 12, on, 'end');
        for (let g = 0; g < q; g++, at++) {
          const x = PX + g * (k * CELL + GAP), kind = judged ? at >= h ? 'danger' : over ? 'accent' : 'success' : on ? 'warning' : 'accent';
          under += `<g data-on="${i}-${count - 1}"><rect x="${x - 2}" y="${y - 14}" width="${k * CELL + 4}" height="28" rx="5" style="fill:none;stroke:${on ? V.AMB : 'var(--border-accent)'};stroke-width:1.5"/>`;
          // Time of an hour that is left over on this floor.
          for (let e = Math.max(count, g * k); e < (g + 1) * k; e++) under += `<rect x="${X(e) - 8}" y="${y - 10}" width="16" height="20" rx="2" style="fill:none;stroke:var(--border-strong);stroke-dasharray:2 3"/>`;
          under += '</g>';
          things.push({ id: `h${at}`, x: SX(at), y: SLOT, from: [x + k * CELL / 2, y], after: `${i}-${count - 1}`, wait: g * 60, lift: 14, tilt: 0, bad: judged && at >= h,
            art: `<rect x="${3 - w / 2}" y="-10" width="${w - 6}" height="20" rx="4" style="fill:var(--bg-${kind});stroke:var(--border-${kind})"/>` });
        }
      });
      under += `<path d="M${PX - 8} 134H480" style="stroke:var(--border-strong)"/>`;
      for (let i = 0; i < h; i++) under += `<rect x="${V.AX + i * w + 1}" y="171" width="${w - 2}" height="24" rx="5" style="fill:none;stroke:var(--border-strong);stroke-dasharray:3 3"/>`;
      text += T(10, 163, 'hours', '', 12, 0, 'start') + T(LX, 163, `h = ${h}`, 'var(--text-pro)', 12, 1);
      if (parts.length) text += judged ? T(V.AX, 217, `${parts.join(' + ')} = ${sum} hours: ${over ? `${sum - h} too many` : 'in time'}`, over ? 'var(--text-danger)' : 'var(--text-success)', 13, 1, 'start') : T(V.AX, 217, `sum = ${sum} so far`, V.AMB, 13, 1, 'start');
      const g = G({ key: V.view, under, things, over: `<line data-flash="${things.filter(t => t.bad).map(t => t.id).join(' ')}" x1="${LX}" y1="167" x2="${LX}" y2="201" style="stroke:var(--text-pro);stroke-width:2"/>` });
      return { svg: text + g.svg + V.row(s, { label: 'k', sub: 'hours', values: speeds(c), val: v => hours(c, v), unit: ' h', good: v => hours(c, v) <= h, words: ['too slow', 'in time'], hint: 'k = windows per hour. Click one to try it', aria: v => `Try ${v} windows per hour`, ...row }), play: g.play };
    };
  }

  // The test of one speed in the Observe view, and the answer to a click there.
  const cond = (V, c, k) => k === undefined ? '<i>hours for one floor = windows / k, rounded up</i>' : V.pill(plus(c, k), 'a') + '<i>&lt;=</i>' + V.pill(`h = ${c.h}`, 'p') + `<i>→ ${hours(c, k) <= c.h ? 'in time' : 'too slow'}</i>`;
  const probe = (c, k) => ({ msg: `k = ${k}: ${plus(c, k)} hours. ${hours(c, k) > c.h ? `That is ${hours(c, k) - c.h} too many. Try a faster speed.` : k === best(c) ? `In time. k = ${k - 1} needs ${hours(c, k - 1)} hours, so nothing slower works: ${k} is the answer.` : 'In time. Is there a slower speed that works too?'}` });
  return { CASES, spent, hours, plus, most, speeds, best, floors, draw, cond, probe };
})();
