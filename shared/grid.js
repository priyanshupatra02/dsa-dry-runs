// A matrix with things and a character on it, that move from step to step. Load in <head> after stage.js and stairs.js.
//
//   const M = grid(V);
//   draw: s => { const g = M({ ... }); return { svg: g.svg + ..., play: g.play } }
//     key, mat                     as nums in stairs.js
//     x, y, cw, ch                 top left corner and size of a cell
//     kind, gone: (r, c) => ...    colour name of a cell; true when it is out
//     ring: [r, c]                 the cell being looked at;  row: r  a dashed frame around a whole row
//     hit: (r, c) => bool          the answer;  party
//     left: true                   numbers stand left in their cells, so that something fits beside them
//     pick: (r, c) => aria label   cells can be clicked; data-k is r * columns + c
//     things: g => [...]           for the stage, with g = { X: c => middle, Y: r => middle, G }
//     under, over                  svg, see stage.js
function grid(V) {
  const G = stage(V), T = V.text;
  return o => {
    const { mat, x = 54, y = 14, cw = 46, ch = 36 } = o, m = mat[0].length, X = c => x + (c + 0.5) * cw, Y = r => y + (r + 0.5) * ch, shift = o.left ? -cw * 0.2 : 0;
    let h = mat[0].map((_, c) => T(X(c), y - 5, c, o.ring && o.ring[1] === c ? V.AMB : 'var(--text-muted)', 11)).join('');
    mat.forEach((R, r) => {
      const here = o.row === r || o.ring && o.ring[0] === r;
      h += T(x - 7, Y(r) + 4, r, here ? V.AMB : 'var(--text-muted)', 11, here, 'end');
      R.forEach((v, c) => {
        const ring = o.ring && o.ring[0] === r && o.ring[1] === c, k = (o.kind && o.kind(r, c)) || (ring ? 'warning' : ''), hit = o.hit && o.hit(r, c);
        h += `<g${o.pick ? ` data-k="${r * m + c}" role="button" tabindex="0" aria-label="${o.pick(r, c)}"` : ''} style="opacity:${o.gone && o.gone(r, c) ? 0.4 : 1}"><rect${o.party && hit ? ' data-answer' : ''} x="${X(c) - cw / 2 + 2}" y="${Y(r) - ch / 2 + 2}" width="${cw - 4}" height="${ch - 4}" rx="6" style="${stairs.paint(k)}${ring ? `;stroke:${V.AMB};stroke-width:2` : ''}"/>${T(X(c) + shift, Y(r) + 5, v, k ? `var(--text-${k})` : 'var(--text-primary)', 15, 1)}</g>`;
      });
    });
    if (o.row !== undefined && o.row < mat.length) h += `<rect x="${x - 2}" y="${Y(o.row) - ch / 2 - 1}" width="${m * cw + 4}" height="${ch + 2}" rx="8" style="fill:none;stroke:${V.AMB};stroke-width:1.5;stroke-dasharray:4 4"/>`;
    const v = G({ key: o.key, under: o.under || '', things: o.things ? o.things({ X, Y, G }) : [], over: o.over || '', party: o.party, h: o.h });
    return { svg: h + v.svg, play: v.play };
  };
}
