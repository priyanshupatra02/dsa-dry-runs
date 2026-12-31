// Plain rows of cells with a gliding frame and pointers, for pages about a 1D array.
// Used by the Neighbours within k distance and Z-Score pages. Load in <head> after stage.js.
//
//   const C = cells(V, { x0: 140 });      x0: left edge of the first cell
//   C.X(c)                                middle of column c
//   C.label(y, text, sub)                 name of a row, left of it; sub is a smaller second line
//   C.box(x, y, w, style, attributes)     an empty cell;  C.DASH is the style of a free place
//   C.cell(x, y, value, kind, sub)        a cell with its value; kind is a colour name or '';  sub: small text below the value
//   C.ring(y, n)                          the answer: a green frame around a row of n cells, which pulses
//   Things for the stage:
//   C.frame(c, y)                         amber frame on the current cell
//   C.pointer(id, c, y, { from, via, color, after })   an arrow with its name; from and via are columns
function cells(V, { x0 = 140, pitch = 60, size = 52 } = {}) {
  const T = V.text, X = c => x0 + (c + 0.5) * pitch, DASH = 'fill:none;stroke:var(--border-strong);stroke-dasharray:3 3';
  const paint = k => k ? `fill:var(--bg-${k});stroke:var(--border-${k})` : 'fill:var(--surface-2);stroke:var(--border-strong)', ink = k => k ? `var(--text-${k})` : 'var(--text-primary)';
  const box = (x, y, w, style, extra = '') => `<rect${extra} x="${x - w / 2}" y="${y - size / 2}" width="${w}" height="${size}" rx="9" style="${style}"/>`;
  return {
    X, W: size, PITCH: pitch, DASH, paint, ink, box,
    label: (y, t, sub) => T(x0 - 12, y + (sub ? 0 : 5), t, '', 12, 1, 'end') + (sub ? T(x0 - 12, y + 15, sub, 'var(--text-muted)', 10, 0, 'end') : ''),
    cell: (x, y, v, k, sub) => box(x, y, size, paint(k)) + T(x, y + (sub === undefined ? 6 : 2), v, ink(k), 17, 1) + (sub === undefined ? '' : T(x, y + 18, sub, k ? ink(k) : 'var(--text-muted)', 10)),
    ring: (y, n) => box(x0 + n * pitch / 2, y, n * pitch + 4, 'fill:none;stroke:var(--text-success);stroke-width:2', ' data-answer'),
    frame: (c, y) => ({ id: 'look', x: X(c), y, from: [X(c), y], lift: 0, ms: 300, art: `<rect x="${-size / 2 - 1}" y="${-size / 2 - 1}" width="${size + 2}" height="${size + 2}" rx="9" style="fill:none;stroke:${V.AMB};stroke-width:2"/>` }),
    pointer: (id, c, y, { from = c, via = [], color = 'var(--text-accent)', after } = {}) => ({ id, x: X(c), y, from: [X(from), y], via: via.map(q => [X(q), y]), lift: 0, ms: 340, after,
      art: `<path d="M0 -12V-21M-4 -17L0 -21L4 -17" style="fill:none;stroke:${color};stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round"/>` + T(0, 0, id, color, 13, 1) }),
  };
}
