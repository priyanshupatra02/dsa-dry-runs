// Two sorted rows of cards that are cut at the same wall: median and kth element of two sorted arrays.
// The left part of both rows lies left of the wall, so choosing a cut slides the cards. A crab sits on the wall.
// Load in <head> after stage.js and stairs.js.
//
//   const C = twoCuts(V);
//   draw: s => C.draw(s, c)      c = { A, B, K: cards on the left, names: ['a', 'b'], goal: left => text about a split that fits }
//   cond: s => C.cond(s, c)      the two comparisons
//   C.look(c, x)                 { m1, m2, l1, r1, l2, r2, a: l1 <= r2, b: l2 <= r1, few, many } for x cards from A
// Step: k and mid2 are the two cuts; l1, r1, l2, r2 the cards at the wall as soon as they are known; pair: { a, b } the test,
// chk16 the second one; wrong: 'a' | 'b' the row whose left card is too big; valid, done, res as usual.
// In Observe k is enough; at instead of k shows a cut without testing it.
function twoCuts(V) {
  const G = stage(V), T = V.text, YA = 52, YB = 128, H = 34, BLUE = 'accent';
  const short = v => v === -Infinity ? 'INT_MIN' : v === Infinity ? 'INT_MAX' : v;
  const range = c => { const lo = Math.max(c.K - c.B.length, 0), hi = Math.min(c.K, c.A.length); return Array.from({ length: hi - lo + 1 }, (_, i) => lo + i); };
  function look(c, x) {
    const { A, B } = c, m1 = x, m2 = c.K - x, l1 = m1 ? A[m1 - 1] : -Infinity, r1 = m1 < A.length ? A[m1] : Infinity, l2 = m2 ? B[m2 - 1] : -Infinity, r2 = m2 < B.length ? B[m2] : Infinity;
    return { m1, m2, l1, r1, l2, r2, a: l1 <= r2, b: l2 <= r1, many: l1 > r2, few: l1 <= r2 && l2 > r1 };
  }
  const word = (c, x) => { const q = look(c, x); return q.many ? 'too many' : q.few ? 'too few' : 'fits'; };

  function draw(s, c) {
    const { A, B, names: [na, nb] } = c, free = V.free, list = range(c), x = s.k === undefined ? s.at : s.k;
    const q = x === undefined ? {} : free ? look(c, x) : { m1: x, m2: s.mid2, l1: s.l1, r1: s.r1, l2: s.l2, r2: s.r2, ...(s.pair || (s.wrong ? { a: s.wrong !== 'a', b: s.wrong === 'a' ? undefined : false } : {})) };
    if (s.k === undefined) q.a = q.b = undefined;
    const maxL = Math.max(list[list.length - 1], c.K - list[0]), cols = maxL + Math.max(A.length, B.length), cw = Math.min(50, 618 / cols), wall = 34 + (626 - cols * cw) / 2 + maxL * cw;
    const at = (j, m = 0) => wall + (j - m + 0.5) * cw + (j < m ? -6 : 6), fits = s.valid || q.a && q.b, wrong = q.a === false || q.b === false, best = Math.max(q.l1, q.l2), party = free ? s.end && V.picked === undefined : s.done;
    let h = `<path d="M${wall} 34V176" style="stroke:var(--text-primary);stroke-width:2.5"/>` + T(10, YA + 23, na, '', 13, 1, 'start') + T(10, YB + 23, nb, '', 13, 1, 'start');
    if (free || s.left !== undefined) h += T(10, 8, `left: ${c.K} cards`, `var(--text-${BLUE})`, 12, 1, 'start') + T(670, 8, 'right: the rest', '', 12, 0, 'end');
    // The two comparisons go across the wall.
    const cross = (ok, y1, y2) => ok === undefined ? '' : `<path data-on="who"${ok ? '' : ' data-flash="who"'} d="M${wall - 6 - cw / 2} ${y1}L${wall + 6 + cw / 2} ${y2}" style="stroke:var(--text-${ok ? 'success' : 'danger'});stroke-width:2.5"/>`;
    const under = cross(q.a, YA + H, YB) + cross(q.b, YB, YA + H);
    // Names of the four cards at the wall, and a stand-in where a side is empty.
    let over = '';
    const mark = (v, name, side, y, ty, m, len) => {
      if (v === undefined) return;
      const X = wall + side * (6 + cw / 2), none = side < 0 ? m === 0 : m === len, color = side < 0 ? 'var(--text-accent)' : 'var(--text-pro)';
      if (none) over += `<rect x="${X - cw / 2 + 2}" y="${y}" width="${cw - 4}" height="${H}" rx="6" style="fill:none;stroke:var(--border-strong);stroke-dasharray:4 3"/>` + T(X, y + 21, free ? 'none' : short(v), 'var(--text-muted)', free ? 11 : cw < 46 ? 8.5 : 10);
      if (!free) over += T(X, ty, name, color, 12, 1);
    };
    mark(q.l1, 'l1', -1, YA, YA - 5, q.m1, A.length); mark(q.r1, 'r1', 1, YA, YA - 5, q.m1, A.length);
    mark(q.l2, 'l2', -1, YB, YB + H + 14, q.m2, B.length); mark(q.r2, 'r2', 1, YB, YB + H + 14, q.m2, B.length);
    const cards = (arr, id, y, m, bad1, bad2, l) => arr.map((v, j) => {
      const left = m !== undefined && j < m, bad = m !== undefined && (j === m - 1 && bad1 || j === m && bad2), top = fits && left && j === m - 1 && v === best && l === best, k = bad ? 'danger' : top ? 'success' : left ? BLUE : '';
      return { id: id + j, x: at(j, m), y: y + H / 2, lift: 0, ms: 460, bad, art: `<rect x="${-cw / 2 + 2}" y="${-H / 2}" width="${cw - 4}" height="${H}" rx="6" style="${stairs.paint(k)}"/>` + T(0, 6, v, k ? `var(--text-${k})` : 'var(--text-primary)', v > 99 ? 13 : 16, 1) };
    });
    const things = [...cards(A, 'a', YA, q.m1, q.a === false, q.b === false, q.l1), ...cards(B, 'b', YB, q.m2, q.b === false, q.a === false, q.l2),
      { id: 'who', x: wall, y: 34, art: G.actor('🦀', wrong ? 'sad' : fits ? 'happy' : x !== undefined && !free && q.l1 === undefined ? 'act' : '', 19), lift: 0, wait: 380, bad: wrong, hop: x === undefined ? 0 : 6 }];
    const say = wrong ? [q.a === false ? `${short(q.l1)} > ${short(q.r2)}: too many from ${na}` : `${short(q.l2)} > ${short(q.r1)}: too few from ${na}`, 'danger'] : fits ? ['the split fits', 'success'] : null;
    if (say) over += stairs.say(V, wall + 24 + say[0].length * 3.65, 14, ...say);
    const v = G({ key: `${A}|${B}`, under, things, over, party, h: 372 });
    const note = x === undefined ? '' : q.m2 === undefined ? `${x} from ${na}` : fits ? c.goal(best, Math.min(q.r1, q.r2)) : `${x} from ${na} + ${q.m2} from ${nb} = ${c.K} on the left`;
    return { svg: h + v.svg + T(340, 208, note, fits ? 'var(--text-success)' : 'var(--text-secondary)', 13, fits) + V.row({ ...s, k: x }, { label: 'cards', sub: `taken`, values: list, val: k => word(c, k), unit: '', good: k => word(c, k) === 'fits', words: ['too many', 'fits'], aria: k => `Take ${k} cards from ${na}`,
      hint: `cards taken from ${na}. Click one to try it`, tone: (k, known) => free ? known ? { 'too many': 'danger', 'too few': 'pro', fits: 'success' }[word(c, k)] : '' : s.valid && k === x ? 'success' : k < s.low ? 'pro' : k > s.high ? 'danger' : '',
      tags: [['low', s.low, 'var(--text-accent)'], ['high', s.high, 'var(--text-accent)'], ['mid1', s.done ? undefined : x, V.AMB]], legend: [['pro', 'too few'], ['success', 'fits'], ['danger', 'too many'], ['', free ? 'not known yet' : 'still in range']] }), play: v.play };
  }

  function cond(s, c) {
    const { pill, both, free } = V, [na] = c.names;
    if (free) {
      if (s.k === undefined) return `<i>x cards from ${na}, ${c.K} - x from ${c.names[1]}</i>`;
      const q = look(c, s.k), t = v => Math.abs(v) === Infinity ? 'none' : v;
      return pill(`${na}: ${t(q.l1)} ≤ ${t(q.r2)}`, q.a ? 't' : 'w') + pill(`${c.names[1]}: ${t(q.l2)} ≤ ${t(q.r1)}`, q.b ? 't' : 'w') + `<i>→ ${q.many ? `take fewer from ${na}` : q.few ? `take more from ${na}` : 'the split fits'}</i>`;
    }
    if (s.pair) return both([[`l1 &lt;= r2 → ${short(s.l1)} &lt;= ${short(s.r2)}`, s.pair.a], [`l2 &lt;= r1 → ${short(s.l2)} &lt;= ${short(s.r1)}`, s.pair.b]], 'a valid split', 'not valid');
    if (s.chk16 !== undefined) return pill(`l1 &gt; r2 → ${short(s.l1)} &gt; ${short(s.r2)}`, s.chk16 ? 't' : 'w') + `<i>→ ${s.chk16 ? 'true: take fewer' : 'false, so l2 &gt; r1: take more'}</i>`;
    return '<i>valid split when l1 &lt;= r2 &amp;&amp; l2 &lt;= r1</i>';
  }
  return { draw, cond, look, word, short };
}
