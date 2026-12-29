// The numbers 1 to n as one strip of cells, for binary search on the answer. Load in <head>.
//
// A number in every cell gets crowded long before n = 30, so the cells stay empty: a ruler under the
// strip names 1, every fifth (or tenth) number and n, the pointers carry their own value, and only
// mid and the answer are written into their cell, when they fit.
//
//   svg += numberStrip({ n, y, label, low, high, mid, hit, below: 'success', above: 'danger', fade });
//     y             top of the cells; the strip needs 30 px there and about 60 px below for ruler and pointers
//     low, high     cells left of low get the `below` colour, cells right of high the `above` colour
//     mid           the number being tried
//     hit           the returned number; its cell gets data-answer, see shared/motion.js
//     fade          true to dim every other cell, for the last step
//     tone          v => colour name of a cell, instead of below and above
//     pick          v => aria label: every cell can be clicked (data-k, see observe.js), and mid gets no pointer
//   numberStrip.x(v, n)   middle of the cell of v, to point at it
window.numberStrip = (() => {
  const X = 54, W = 612, H = 30, AMB = '#BA7517';
  const text = (x, y, t, color, bold, anchor, size) => `<text x="${x}" y="${y}" text-anchor="${anchor || 'middle'}" style="fill:${color};font-size:${size || 12}px;font-weight:${bold ? 500 : 400}">${t}</text>`;
  const middle = (v, n) => X + (v - 0.5) * W / n;

  function strip({ n, y, label, low, high, mid, hit, below, above, fade, tone: paint, pick }) {
    const w = W / n, every = n > 50 ? 10 : 5, gap = w > 12 ? 2 : 1;
    let cells = text(X - 10, y + 19, label, 'var(--text-secondary)', 0, 'end'), ruler = '';
    for (let v = 1; v <= n; v++) {
      const now = v === mid, found = v === hit, color = paint ? paint(v) : v < low ? below : v > high ? above : '', tone = found ? 'success' : now && !(paint && color) ? 'warning' : color;
      cells += `<g${pick ? ` data-k="${v}" role="button" tabindex="0" aria-label="${pick(v)}"` : ''} style="opacity:${fade && !found ? 0.35 : 1}"><rect${found ? ' data-answer' : ''} x="${X + (v - 1) * w + gap / 2}" y="${y}" width="${w - gap}" height="${H}" rx="${w > 12 ? 4 : 2}" style="fill:${tone ? `var(--bg-${tone})` : 'var(--surface-2)'};stroke:${found ? 'var(--text-success)' : now ? AMB : tone ? `var(--border-${tone})` : 'var(--border-strong)'}"/>`
        + ((now || found) && w > 16 ? text(middle(v, n), y + 19, v, `var(--text-${tone})`, 1, 'middle', w < 20 ? 11 : 12) : '') + '</g>';
      if (v === 1 || v === n || v % every === 0 && (n - v) * w > 30) ruler += text(middle(v, n), y + H + 15, v, 'var(--text-secondary)');
    }
    // Pointers under the ruler. Those closer than their own width stack instead of touching.
    const placed = [];
    const pointers = [['low', low, 'var(--text-accent)'], ['high', high, 'var(--text-accent)'], ['mid', pick ? undefined : mid, AMB]].map(([name, v, color]) => {
      if (v === undefined) return '';
      const x = Math.min(Math.max(middle(v, n), X + 14), X + W - 22);
      let row = 0;
      while (placed.some(p => p.row === row && Math.abs(p.x - x) < 58)) row++;
      placed.push({ x, row });
      return text(x, y + H + 32 + row * 14, `${name} ${v}`, color, 1);
    });
    return cells + ruler + pointers.join('');
  }
  strip.x = middle;
  return strip;
})();
