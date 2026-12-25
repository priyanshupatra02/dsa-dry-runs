// The fridge shelf (nums1, with free places at the end) and the basket (nums2) of the pages that merge two sorted arrays.
// Load in <head> after two-arrays.js. An input x is { a: nums1 with its free places, m, b: nums2 }.
//
//   cup(v): the drink in front of a number. list(a): [1, 2, 3]. count(2, 'swap'): 2 swaps.
//   zero(x): a sentence about a 0 that is a real number, or ''.
//   DASHED: the colour key of a free place. width(V, x): of a column.
//   rows(V, x, shelf, basket, say): both rows, drawn by TwoArrays.draw from its row options. nums2 starts below the first
//     free place, so nums2[k] is right below nums1[m + k].
//
// Two of the pages follow each number by its id, the place where it started: 0 to m - 1 in nums1, m and more in nums2.
// Their steps hold { x, shelf: id in each place of nums1 (undefined is free), basket: id in each place of nums2, copied: how
// many of nums2 are in nums1 already, k: the variable of the copy loop, take: the k that is copied in this step, done }.
//   value(x, id): its number.
//   byId(V, s, paint, shelf, basket): both rows, with k of the copy loop. paint: (id, q, row) => { tone, note } of a cell.
//     shelf and basket hold more pointers.
//   carry(R, s): the actor's stops for s.take. R is what byId returned.
//   strips(V, x, past, paint, y, pitch): earlier states [{ name, ids, on }] under each other. `on` lists places to mark.
//   copyLoop({ x, st, P, L, first, last }): the steps of for (k ...) nums1[m+k] = nums2[k]. It changes the state st in place,
//     P(lines, msg, fields) adds a step, and L is V.line. `first` ends the first message,
//     and last() gives the end of the message when the loop is over.
window.DrinkShelf = (() => {
  const cup = v => v > 0 ? '🧃' : '🧊', list = a => `[${a.join(', ')}]`, count = (c, word) => `${c} ${word}${c === 1 ? '' : 's'}`;
  const zero = ({ a, m }) => a.slice(0, m).includes(0) ? ` The 0 at place ${a.indexOf(0)} is a real number.` : '';
  const DASHED = 'fill:none;stroke:var(--border-strong);stroke-dasharray:3 3';
  const width = (V, x) => Math.min(87, V.AW / x.a.length);
  const value = ({ a, m, b }, id) => id < m ? a[id] : b[id - m];

  const rows = (V, x, shelf, basket, say) => TwoArrays.draw(V, { w: width(V, x), say, rows: [{ name: 'nums1', face: '❄️', a: x.a, ...shelf }, { name: 'nums2', face: '🧺', from: x.m, a: x.b, ...basket }] });

  function byId(V, { x, shelf, basket, copied = 0, k = basket.length, take, done }, paint, one, two) {
    const { a, m } = x, at = k < basket.length ? k : undefined, cell = (id, q, row) => ({ ...paint(id, q, row), pre: cup(value(x, id)), key: id });
    return rows(V, x, { a: shelf.map((id, q) => id === undefined ? a[q] : value(x, id)), ptr: 'm + k', at: at === undefined ? at : m + at, ...one, look: q => shelf[q] === undefined ? { free: true }
      : { ...cell(shelf[q], q, 0), answer: done, ...(take !== undefined && q === m + take ? { id: 'new', below: { v: a[q], free: true } } : {}) } },
    { a: basket.map(id => value(x, id)), ptr: 'k', at, ...two, look: q => ({ ...cell(basket[q], q, 1), faded: q < copied }) });
  }
  const carry = (R, { x, take }) => take === undefined ? [] : [{ at: [R.cell(1, take)[0], 98], take: [`1-${take}`], into: R.cell(0, x.m + take), slot: 'new' }];

  const strips = (V, x, past, paint, y, pitch) => past.map(({ name, ids, on = [] }, t) => TwoArrays.strip(V, { name, y: y + t * pitch, h: Math.min(32, pitch - 6), w: width(V, x),
    cells: ids.map((id, q) => id === undefined ? { gap: true } : { v: value(x, id), tone: paint(id, q).tone, on: on.includes(q) }) })).join('');

  function copyLoop({ x, st, P, L, first, last }) {
    const { m, b } = x, n = b.length, FOR = L('for(int k = 0;'), PUT = L('nums1[m+k] = nums2[k];'), loop = k => [[`k &lt; n → ${k} &lt; ${n}`, k < n]];
    for (let k = 0; k < n; k++) {
      st.k = k; st.shelf[m + k] = st.basket[k]; st.copied = k + 1;
      P([FOR, PUT], `k = ${k}: nums1[${m} + ${k}] = nums2[${k}] = ${value(x, st.basket[k])}.${k ? '' : ` ${first}`}`, { loop: loop(k), take: k });
    }
    st.k = n;
    P([FOR], `k = ${n}: all of nums2 is copied, so the loop ends. ${last()}`, { loop: loop(n) });
    st.k = undefined;
  }

  return { cup, list, count, zero, DASHED, width, value, rows, byId, carry, strips, copyLoop };
})();
