// The values of an array as a mountain range, used by both Find peak element pages. A goat stands on the index
// being looked at, and a flag marks each peak. Load in <head> after cast.js.
//   mountain.chart({ arr, X, goat, tone: { index: colour }, range: [low, high], links: [[a, b]] })  the svg of the range
//   mountain.cast(key, svg, { arr, X, goat, mood, flags: [index], party })                         goat and flags
// X(j) is the middle of column j. A value above 10 stands at the top, past the break in the axis.
window.mountain = (() => {
  const Y = v => v > 10 ? 30 : 220 - v * 17, BASE = 220;
  const text = (x, y, t, anchor, size, color = 'secondary', bold) => `<text x="${x}" y="${y}" text-anchor="${anchor}" style="fill:var(--text-${color});font-size:${size}px${bold ? ';font-weight:500' : ''}">${t}</text>`;
  function chart({ arr, X, goat, tone = {}, range, links = [] }) {
    const n = arr.length, left = X(0) - 50, ridge = arr.map((v, j) => `${X(j)} ${Y(v)}`).join('L');
    let h = range && range[0] <= range[1] ? `<rect x="${X(range[0]) - 30}" y="8" width="${X(range[1]) - X(range[0]) + 60}" height="226" rx="6" style="fill:var(--bg-neutral)"/>` + text(X(range[0]) - 26, 231, 'search range', 'start', 11) : '';
    h += `<line x1="${left}" y1="${BASE}" x2="${left}" y2="68" style="stroke:var(--border-strong);stroke-width:1"/><line x1="${left}" y1="52" x2="${left}" y2="24" style="stroke:var(--border-strong);stroke-width:1"/><path d="M${left - 7} 66 L${left + 7} 60 M${left - 7} 58 L${left + 7} 52" style="stroke:var(--text-secondary);stroke-width:1.5;fill:none"/>`;
    for (const v of [0, 4, 8]) h += text(left - 10, Y(v) + 4, v, 'end', 11) + `<line x1="${left - 4}" y1="${Y(v)}" x2="${left}" y2="${Y(v)}" style="stroke:var(--border-strong)"/>`;
    const top = Math.max(...arr), t = arr.indexOf(top);
    h += (top > 10 ? text(left - 10, 34, top, 'end', 11) : '') + `<line x1="${left}" y1="${BASE}" x2="${X(n - 1) + 20}" y2="${BASE}" style="stroke:var(--border-strong);stroke-width:1"/>`;
    h += `<path d="M${X(0)} ${BASE}L${ridge}L${X(n - 1)} ${BASE}Z" style="fill:#6D7FA8;fill-opacity:.3"/>`;
    // Snow on the highest one.
    if (t > 0 && t < n - 1) { const at = (j, d) => `${(X(t) + (X(j) - X(t)) * d / (Y(arr[j]) - Y(top))).toFixed(1)} ${Y(top) + d}`; h += `<path d="M${X(t)} ${Y(top)}L${at(t - 1, 42)}L${X(t) - 3} ${Y(top) + 30}L${X(t) + 4} ${Y(top) + 40}L${at(t + 1, 36)}Z" style="fill:#fff;fill-opacity:.75"/>`; }
    h += `<path d="M${ridge}" style="fill:none;stroke:var(--text-secondary);stroke-width:2;stroke-linejoin:round"/>`;
    for (const [a, b] of links) h += `<line x1="${X(a)}" y1="${Y(arr[a])}" x2="${X(b)}" y2="${Y(arr[b])}" style="stroke:var(--text-accent);stroke-width:4"/>`;
    // The number of the column the goat stands on goes below its feet, or beside the top, where there is no room.
    arr.forEach((v, j) => {
      const here = j === goat, high = here && Y(v) < 60;
      h += `<circle cx="${X(j)}" cy="${Y(v)}" r="${tone[j] ? 7 : 5}" style="fill:${tone[j] || 'var(--text-secondary)'}"/>` + text(X(j) - (high ? 14 : 0), high ? Y(v) : here ? Math.min(Y(v) + 22, 216) : Y(v) - 12, v, high ? 'end' : 'middle', 12, 'primary', 1);
    });
    return h;
  }
  const show = (key, svg, { arr, X, goat, mood, flags = [], party }) => cast(key, svg, { room: 26, party,
    actors: [{ who: '🐐', feet: [X(goat), Y(arr[goat]) - 5], mood }], things: flags.map(j => ({ id: j, t: '🚩', at: [X(j) + 21, Y(arr[j]) + 4], size: 24 })) });
  return { chart, cast: show, Y };
})();
