// The site's own drawings, used in place of emoji. Load in <head> before observe.js.
//
// Pages keep naming things by emoji ('🍌', '🧑‍🎨'), which is short and readable in the code; everything
// that is drawn goes through here and comes out as our own SVG.
//   Sprites.object('🍌', x, y, size, id, opacity)  a thing. x is its middle and y the baseline, as for text.
//   Sprites.actor('🧑‍🎨', mood, size)               a character around (0, 0). Moods: '' (resting), 'walk',
//                                                  'act' (reaching or eating), 'happy', 'sad', 'asleep'
//   Sprites.person({ look, hat, mood, ... })       the skeleton most characters share: feet at (0, 0), 50 high
//   Sprites.livelyPump('⛽', mood)                 a pump around (0, 0) that can look worried while it moves
//   Sprites.inline(html)                           a sentence with drawings in place of its emoji
//   Sprites.confetti(layer, { x, y, w, h, delay })  one fall of confetti
//   Sprites.has(emoji)
// Limbs carry classes (sp-arm, sp-fore, sp-leg, sp-head, sp-eyes, sp-tail), so sprites.css moves them by mood
// and a page can animate them itself, like shared/book-shelf.js.
window.Sprites = (() => {
  const INK = '#2a1d17';
  const C = (x, y, r, f, a = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${a}/>`;
  const O = (x, y, rx, ry, f, a = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${a}/>`;
  const P = (d, f, a = '') => `<path d="${d}" fill="${f}" ${a}/>`;
  const L = (d, s, w = 1.2, a = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}/>`;
  const R = (x, y, w, h, r, f, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${a}/>`;
  const G = (t, s) => `<g transform="${t}">${s}</g>`;
  const line = (c, w = 0.8) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;

  // Two eyes and a mouth around (0, 0), as on the books.
  function face(mood, { gap = 3.2, r = 1.4, drop = 4, ink = INK, white } = {}) {
    const eye = x => white ? C(x, 0, r * 1.75, '#fff') + C(x + 0.3, 0.2, r, ink) : C(x, 0, r, ink);
    const eyes = mood === 'asleep' ? L(`M${-gap - 1.6} 0q1.6 1.6 3.2 0M${gap - 1.6} 0q1.6 1.6 3.2 0`, ink, 1.1) : `<g class="sp-eyes">${eye(-gap)}${eye(gap)}</g>`;
    const mouth = mood === 'happy' ? P(`M-2.8 ${drop - 0.4}h5.6q-.5 3.4 -2.8 3.4t-2.8 -3.4z`, '#7a2323') : mood === 'act' ? O(0, drop + 0.8, 1.9, 1.7, '#7a2323', 'class="sp-chew"')
      : L(mood === 'sad' ? `M-2.4 ${drop + 2}q2.4 -2.6 4.8 0` : mood === 'asleep' ? `M-2 ${drop + 0.8}h4` : `M-2.4 ${drop}q2.4 2.4 4.8 0`, ink, 1.2);
    return eyes + mouth + (mood === 'sad' ? L(`M${-gap - 2} -2.7l2.8 -1.2M${gap + 2} -2.7l-2.8 -1.2`, ink, 1) : '');
  }
  const cute = (x, y, k = 0.8, o) => G(`translate(${x} ${y}) scale(${k})`, face('', { white: true, ...o }));

  /* Things, each in a box from -12 to 12. The small ones are drawn plain; big ones get a face. */
  const petals = (n, r, d, f, a) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${i * 360 / n})">${O(0, -d, r, r * 1.35, f, a)}</g>`).join('');
  const fruitLeaf = P('M0 -8q4 -5 8 -3q-2 5 -8 3z', '#4CAF50');
  const board = (c, edge, shine) => R(-10.5, -10.5, 21, 21, 3, c, line(edge, 1)) + (shine ? P('M-10 -4v-3.5q0 -2.5 2.5 -2.5h15q2.5 0 2.5 2.5v6q-1.6 3.4 -3.4 0t-3.6 .6t-3.6 1.2t-3.4 -2.4t-3 .4t-3 -2.3z', '#fff', 'opacity=".28"') : L('M-8 -5q8 2.4 16 0M-8 1q7 -2.4 16 .4M-8 6.4q8 1.6 16 -.4', edge, 0.9) + C(3, -1.8, 1.2, edge));
  const cup = (body, top) => P('M-7.5 -6h15l-1.8 16q-.2 1.6 -1.8 1.6h-7.8q-1.6 0 -1.8 -1.6z', body, line('#0003')) + R(-8.6, -8.6, 17.2, 3.4, 1.4, top) + L('M1 -8.6l1.6 -5.4h4', '#EC6A6A', 1.7);
  const THINGS = {
    '📦': () => P('M-11 -6l3 -5h16l3 5z', '#E0AF74', line('#8a5a2b')) + R(-11, -6, 22, 17, 1.6, '#C98F52', line('#8a5a2b')) + P('M-2.4 -11h4.8l.8 5v4h-6.4v-4z', '#F2DDB0') + cute(0, 1.6, 0.95),
    '🍌': () => P('M-7.4 -9.6q-1.8 14.6 11 17q5 .8 7 -2q.8 -1.6 -1 -2q-10.4 -.6 -13.4 -12.8z', '#FFD84D', line('#C9971A')) + L('M-5.6 -7.6q1.6 11.6 13.6 12.6', '#E9B82E', 1.2) + P('M-7.6 -9.4l-.6 -2.2l3.4 -.4l1 2z', '#6B4A1E') + C(9.9, 4.4, 1.2, '#6B4A1E'),
    '🍪': () => C(0, 0, 10.6, '#D99A54', line('#A86A2B', 1.2)) + C(-1.4, -1.6, 8, '#E6AE6C') + [[-4.6, -4], [3.4, -5.4], [5.6, 1.4], [-5.6, 3], [0.4, 5.6], [0, -0.4]].map(q => C(q[0], q[1], 1.7, '#5B3417')).join(''),
    '🧦': () => P('M-6.4 -11h9.4v10.4q0 2 1.8 2.8l3.4 1.5q3.4 1.7 2.2 4.6t-4.6 2.9h-6.6q-5.6 0 -5.6 -5.8z', '#5B8DEF', line('#2F5BB0')) + R(-7, -11.4, 10.6, 4, 1.6, '#fff', line('#2F5BB0', 0.7)) + P('M4.4 3.4l3.8 1.7q3 1.6 1.8 4.4q-1.2 1.7 -4.2 1.7h-1.2z', '#FFD166') + L('M-6.2 -4h9M-6.2 -.8h9', '#CFE0FF', 1.5),
    '🍎': () => P('M0 -6q-3 -2.4 -6.4 -1.2q-4.4 1.8 -4 7.4q.6 6.4 5 9.8q2.4 1.6 5.4 .2q3 1.4 5.4 -.2q4.4 -3.4 5 -9.8q.4 -5.6 -4 -7.4q-3.4 -1.2 -6.4 1.2z', '#E5484D', line('#A32328')) + L('M0 -6q-.4 -3 1 -5', '#6B4A1E', 1.4) + fruitLeaf + O(-6, -2, 1.4, 2.6, '#fff', 'opacity=".45"') + cute(0, 1.4, 0.8),
    '🍇': () => [[-6, -4], [0, -4.6], [6, -4], [-3.2, 0.6], [3.2, 0.6], [0, 5.4], [-6.4, 0.6], [6.4, 0.6], [0, 9]].map(q => C(q[0], q[1], 3.7, '#8E5BD0', line('#5C318F', 0.7))).join('') + L('M0 -8v-3.4', '#6B4A1E', 1.4) + fruitLeaf + cute(0, 0, 0.72),
    '🍊': () => C(0, 1, 10, '#FF9F3F', line('#C76A12')) + O(-4.6, -3, 1.6, 2.4, '#fff', 'opacity=".45"') + G('translate(0 -1)', fruitLeaf) + cute(0, 1.4, 0.85),
    '🥤': () => cup('#F6F1E7', '#EC6A6A') + P('M-6.8 0h13.6l-.8 7h-12z', '#F7B0B0') + cute(0, 2.6, 0.75),
    '🧃': () => R(-7.5, -8, 15, 19.4, 1.6, '#FF9F3F', line('#B85F0E')) + P('M-7.5 -8l2.2 -3h13.2l-.4 3z', '#FFD9A8', line('#B85F0E', 0.7)) + L('M2.4 -10.4l1.4 -3.4h3.4', '#5B8DEF', 1.6) + R(-5.6, -4, 11.2, 11, 1.4, '#FFF4DC') + cute(0, 0.4, 0.75),
    '🧊': () => P('M-9 -4l9 -6l9 6v9l-9 6l-9 -6z', '#BDE6FA', line('#5AA9CF')) + P('M-9 -4l9 5l9 -5l-9 -6z', '#E6F7FF') + L('M0 1v10', '#5AA9CF', 0.8) + L('M-6.4 1v3.4M4 5.8l3 -2', '#fff', 1.4),
    '❄': () => [0, 60, 120].map(a => G(`rotate(${a})`, L('M0 -10.4v20.8M-2.8 -8.4l2.8 2.6l2.8 -2.6M-2.8 8.4l2.8 -2.6l2.8 2.6', '#5AB4E5', 1.7))).join(''),
    '🧺': () => L('M-7 -2q0 -9 7 -9t7 9', '#9A6A43', 1.8) + P('M-10.4 -2.4h20.8l-2.2 12q-.3 1.4 -1.8 1.4h-12.8q-1.5 0 -1.8 -1.4z', '#D9A05B', line('#8a5a2b')) + L('M-9.4 1.6h18.8M-8.8 5.4h17.6M-4.6 -2.2l1 13M0 -2.2v13M4.6 -2.2l-1 13', '#A8713A', 0.9),
    '🏠': () => R(-9, -2, 18, 13, 1, '#F7E3C0', line('#8a5a2b')) + P('M-12 -1.4l12 -10.6l12 10.6l-1.8 1.8l-10.2 -8.8l-10.2 8.8z', '#E0584F', line('#9c2f28')) + R(5, -10.6, 3.2, 5, 0.6, '#B5564F') + [-4.6, 4.6].map(x => R(x - 2.4, 0.6, 4.8, 4.2, 1.2, '#fff', line('#8a5a2b', 0.7)) + C(x + 0.3, 2.8, 1.3, INK)).join('') + P('M-2.6 11v-3.2q0 -2.6 2.6 -2.6t2.6 2.6v3.2z', '#8a5a2b'),
    '👻': () => P('M-8.6 10.6v-12q0 -9.6 8.6 -9.6t8.6 9.6v12q-2.2 -3 -4.3 0t-4.3 0t-4.3 0t-4.3 0z', '#EEF0FF', line('#9AA0C8')) + cute(0, -2, 1, { r: 1.7 }) + O(-6, 2, 1.4, 0.9, '#F7B7C5') + O(6, 2, 1.4, 0.9, '#F7B7C5'),
    '🌱': () => L('M0 11q.4 -7 0 -11', '#3E8E41', 2) + P('M0 1q-9 1 -10 -7q9 -2 10 7z', '#6CC04A', line('#3E8E41')) + P('M0 -1q1 -8 10 -8q0 9 -10 8z', '#8BD45F', line('#3E8E41')) + O(0, 11, 5.4, 1.4, '#8a5a2b'),
    '🌹': () => L('M0 11.6v-10', '#3E8E41', 2) + P('M0 9q-6 .4 -7 -4.4q6 -.4 7 4.4z', '#6CC04A') + P('M0 7.4q6 .4 7 -4.4q-6 -.4 -7 4.4z', '#6CC04A') + G('translate(0 -4)', petals(6, 3.6, 4.4, '#EC4C6A', line('#A8264A', 0.6)) + C(0, 0, 4.9, '#FF7E95') + cute(0, -0.6, 0.72)),
    '💐': () => [[-5.6, -4, '#EC4C6A'], [5.6, -4, '#FFB03B'], [0, -7, '#8E5BD0']].map(q => G(`translate(${q[0]} ${q[1]})`, petals(5, 2.2, 2.9, q[2]) + C(0, 0, 1.9, '#FFE27A'))).join('') + P('M-8 0h16l-5.6 11h-4.8z', '#F5EBDD', line('#B79B73')) + L('M-3.4 5.4q3.4 2 6.8 0', '#EC4C6A', 2),
    '🌼': () => petals(8, 2.9, 6.4, '#FFF7E8', line('#D8C9A8', 0.6)) + C(0, 0, 4.4, '#FFC93C', line('#C9971A', 0.6)),
    '🥀': () => L('M2 11q1 -9 -3 -13', '#7E8B4A', 1.8) + G('translate(-3 -4) rotate(-38)', petals(5, 2.6, 4, '#A9808A') + C(0, 0, 3, '#7D5963')) + P('M2 6q5 -1 7 2.4q-5 1.4 -7 -2.4z', '#9BA465'),
    '🍯': () => P('M-7.4 -6h14.8q3.4 5 2.2 11.4q-.8 5.6 -6 5.6h-7.2q-5.2 0 -6 -5.6q-1.2 -6.4 2.2 -11.4z', '#D88A2B', line('#8a4f12')) + R(-8.4, -9.4, 16.8, 4, 1.8, '#F2B544', line('#8a4f12', 0.7)) + P('M-5 -6h10v3.4q-1.2 2.6 -2.6 0t-2.6 1.6t-2.4 -.6t-2.4 -1.4z', '#FFD65C') + cute(0, 2.4, 0.8),
    '🌰': () => P('M-7.4 -2h14.8q.6 7 -7.4 13q-8 -6 -7.4 -13z', '#C98544', line('#7A4A1E')) + P('M-8.8 -1.6q-.6 -7.4 8.8 -7.4t8.8 7.4z', '#7A4F2A', line('#4F3016')) + L('M0 -9v-2.6', '#4F3016', 2) + L('M-6 -4.6h12M-3.4 -7h6.8', '#99683D', 0.8) + O(-3.4, 2, 1.1, 2.4, '#fff', 'opacity=".4"'),
    '🍂': () => P('M-9 9q-3 -14 13 -18q8 -1 6 5q-4 14 -17 11z', '#D9772B', line('#8F4712')) + L('M-10.6 11q5 -9 15.6 -14M-3 3.4l-1 -6M-3 3.4l6 1.6', '#8F4712', 1.1),
    '🚪': () => R(-8, -11, 16, 22, 1.4, '#7A4F2A') + R(-6.4, -9.6, 12.8, 20.6, 1, '#C98F52', line('#5B3417', 0.6)) + R(-4.4, -7.4, 8.8, 6.6, 0.8, '#B37B40') + R(-4.4, 1.4, 8.8, 7, 0.8, '#B37B40') + C(4.2, 0.4, 1.3, '#FFD65C'),
    '🦴': () => G('rotate(-35)', R(-7, -2.2, 14, 4.4, 1, '#FFF4DC') + [[-7.4, -2.6], [-7.4, 2.6], [7.4, -2.6], [7.4, 2.6]].map(q => C(q[0], q[1], 3.2, '#FFF4DC')).join('') + L('M-4 -1h8', '#E3CFA0', 1)),
    '💨': () => [[-5, 2, 4.4], [1, -1.6, 5.4], [6.4, 2.6, 3.6]].map(q => C(q[0], q[1], q[2], '#C9D3DF')).join('') + L('M-9 8h13M-5 11h8', '#A9B5C4', 1.4),
    '⛰': () => P('M-12 10l8 -17q1.4 -2 3 0l3.4 6l2 -3q1.2 -1.4 2.4 .2l5.2 13.8z', '#8C94A6', line('#5B6273')) + P('M-7.2 -.2l3.2 -6.8q1.4 -2 3 0l2.4 4.2l-3 2.4l-2.2 -2z', '#C6CCD9'),
    '🏔': () => P('M-12 10l9.6 -19q1.6 -2.6 3.4 0l11 19z', '#6D7FA8', line('#3F4E73')) + P('M-7 .2l4.6 -9.2q1.6 -2.6 3.4 0l4.8 8.4l-3 1.8l-2.6 -2.6l-2.6 3z', '#fff'),
    '🚩': () => L('M-6 11.4v-22', '#8a5a2b', 2) + P('M-5 -10.4q6 -2.4 9 .6t7 .8v9q-4 2 -7.4 -.8t-8.6 -.4z', '#E5484D', line('#A32328', 0.8) + ' class="sp-flag"'),
    '🚃': () => R(-11, -8, 22, 14, 2.4, '#3FA7A0', line('#1F6B66')) + R(-11.6, -9.8, 23.2, 3, 1.4, '#F2B544') + [-7.6, -1.9, 3.8].map(x => R(x, -4.6, 4, 4.6, 0.8, '#E6F7FF')).join('') + R(-11, 2, 22, 1.6, 0, '#F2B544') + C(-6, 8, 2.9, '#2F3850') + C(6, 8, 2.9, '#2F3850') + C(-6, 8, 1, '#C6CCD9') + C(6, 8, 1, '#C6CCD9'),
    '🍬': () => G('rotate(-18)', P('M-6 0l-6 -5v10z', '#FF8FB0', line('#B53F67', 0.7)) + P('M6 0l6 -5v10z', '#FF8FB0', line('#B53F67', 0.7)) + C(0, 0, 6.8, '#FF5C8A', line('#B53F67')) + L('M-3.6 -5q3 5 0 10M2.6 -6q3 6 0 12', '#FFD1DE', 1.3) + cute(0, -0.4, 0.62)),
    '🟫': () => board('#B07A48', '#7A4F2A'), '🟦': () => board('#4C8DF0', '#2557A8', 1), '🟩': () => board('#43B26B', '#22733F', 1), '🟨': () => board('#F5C542', '#B0851A', 1), '🟪': () => board('#9A6BDB', '#5E3A96', 1), '🟥': () => board('#E5595C', '#9E2C30', 1),
    '🔄': () => L('M-7.6 -2.6a8 8 0 0 1 14 -2.6M7.6 2.6a8 8 0 0 1 -14 2.6', '#5B8DEF', 2.4) + P('M8.8 -9v6.4h-6.2z', '#5B8DEF') + P('M-8.8 9v-6.4h6.2z', '#5B8DEF'),
    '🕳': () => O(0, 3, 11, 5, '#15181F', line('#6E7687', 1.4)) + O(0, 4.4, 8, 2.8, '#000'),
  };
  // A pump; '⛽+' is one that was added.
  const pump = (c, edge, look = cute(-2, 1, 0.72)) => R(-8, -10, 12, 20.6, 1.8, c, line(edge)) + R(-9.6, 9.4, 15.2, 2.4, 1, edge) + R(-6, -8, 8, 5, 1, '#E6F7FF') + look + L('M4 -4h2.6v9q0 2.4 2 2.4t2 -2.4v-9l-3 -3', edge, 1.6);
  const PUMP = { '⛽': ['#E5484D', '#8E2328'], '⛽+': ['#4C8DF0', '#2557A8'] };
  for (const t in PUMP) THINGS[t] = () => pump(...PUMP[t]);
  // A pump with a mood, for a scene that moves it with shared/track.js: a shake swaps its two faces.
  const livelyPump = (t, mood) => { const sad = mood === 'sad', side = (name, m, on) => `<g class="tk-${name}" opacity="${on ? 1 : 0}">${face(m, { white: true })}</g>`; return pump(...PUMP[t], G('translate(-2 1) scale(.72)', side('smile', sad ? '' : mood, !sad) + side('worry', 'sad', sad))); };
  THINGS['🪙'] = () => C(0, 0, 10, '#FFC93C', line('#A9781A', 1.2)) + C(0, 0, 7.4, '#FFDC73', line('#D9A62E', 0.8)) + cute(0, -0.6, 0.85, { white: false });
  // A fish swims to the left. It is its own character too, see BODIES.
  const fish = mood => `<g class="sp-tail" style="transform-origin:5px 0px">${P('M5 0l6.6 -5.4q-1.6 5.4 0 10.8z', '#F28A3C', line('#B3561A', 0.8))}</g>` + P('M-11.4 .6q3.4 -7.4 10.4 -7.4q6.4 0 8.4 6.8q-2 6.8 -8.4 6.8q-7 0 -10.4 -6.2z', '#FFA94D', line('#B3561A', 0.8)) + P('M-2 -6.6q3.4 -4 6.6 -2.4l-1.4 4z', '#F28A3C') + L('M-3.6 -4.4q2.4 4.4 0 9.2', '#F28A3C', 1.2) + P('M0 1q4 .4 3.4 3.4q-3.4 0 -3.4 -3.4z', '#F28A3C')
    + C(-7, -1.2, 1.9, '#fff') + C(-7.3, -1, 1.1, INK) + (mood === 'act' ? P('M-11.4 .8l4 2.8l-4.4 1.8z', '#7a2323') : L('M-10.4 2.6q1.6 .8 2.8 -.2', INK, 0.9));
  THINGS['🐟'] = () => fish('');

  /* Characters. Most stand on one skeleton; only head, colours, hat and tail differ. */
  const ARM = { rest: [14, 6], walk: [18, 12], act: [84, 30], happy: [142, 14], sad: [38, 92], asleep: [10, 4] };
  const LOOK = [['#F2C79B', '#3A2A20', '#5C6BC0'], ['#8D5B3E', '#1E1512', '#E9B949'], ['#FBDDBF', '#B5562B', '#26A69A'], ['#C98F62', '#2B1D16', '#E57398'], ['#F0C7A0', '#C9A24B', '#7E8AA2'], ['#6F4630', '#15100E', '#66BB6A']];
  const hairBack = c => P('M-9.6 -3v12q2 2.4 4 1.6v-10h11.2v10q2 .8 4 -1.6v-12z', c), hairTop = c => P('M-9 1q-1.6 -10 9 -10.4t9 10.4q-1.6 -5 -5 -5.6q-6 1.6 -9.4 .2q-2.6 1.2 -3.6 5.4z', c);
  const HATS = {
    graduate: P('M-6.4 -7.6v-3.4h12.8v3.4q-6.4 -2.6 -12.8 0z', '#232A3D') + P('M0 -16.4l12.4 4.6l-12.4 4.4l-12.4 -4.4z', '#2F3850', line('#8591B3', 0.7)) + L('M0 -11.8l9.6 1.6v5', '#F3D27A', 1.1) + C(9.6, -4.4, 1.5, '#F3D27A'),
    detective: O(0, -5.4, 12.4, 2.6, '#6B4F36', line('#3E2C1C', 0.6)) + P('M-7.6 -6q-.4 -9 3.6 -8.6q4 1.4 8 0q4 -.4 3.6 8.6z', '#84644A', line('#3E2C1C', 0.6)) + P('M-7.7 -8.4h15.4v2.6h-15.4z', '#3E2C1C'),
    worker: P('M-9.4 -4q0 -9.6 9.4 -9.6t9.4 9.6z', '#FFC93C', line('#B0851A', 0.7)) + R(-11.6, -5, 23.2, 2.4, 1.2, '#FFC93C', line('#B0851A', 0.6)) + P('M-1.8 -13.8h3.6v8.6h-3.6z', '#FFE27A'),
    chef: C(-5, -11.4, 4.4, '#fff', line('#C9CFDA', 0.7)) + C(5, -11.4, 4.4, '#fff', line('#C9CFDA', 0.7)) + C(0, -13.4, 5, '#fff', line('#C9CFDA', 0.7)) + R(-7.6, -10, 15.2, 5.6, 1.2, '#fff', line('#C9CFDA', 0.7)),
    farmer: O(0, -4.8, 14, 3, '#E9C46A', line('#A9812F', 0.7)) + P('M-7 -5.4q0 -8.6 7 -8.6t7 8.6z', '#F2D58A', line('#A9812F', 0.7)) + P('M-7 -7.8h14v2.6h-14z', '#C8553D'),
    painter: P('M-10.4 -5.4q-1.4 -7.6 8 -8.4q11 -.6 12.8 5.4q.6 3.6 -5 3q-8 -2 -15.8 0z', '#D9454F', line('#8E1F2B', 0.7)) + L('M-1 -13.8l.8 -2.6', '#8E1F2B', 1.6),
  };
  const HOLD = {
    painter: G('translate(0 7)', L('M0 0v7', '#8a5a2b', 1.8) + P('M-1.8 7h3.6l-.6 5.4q-1.2 1.6 -2.4 0z', '#4C8DF0')),
    detective: G('translate(0 8.6)', L('M0 0v3', '#3E2C1C', 2) + C(0, 6.4, 3.8, '#CFEBFF', line('#3E2C1C', 1.3) + ' fill-opacity=".7"')),
    farmer: '', chef: G('translate(0 7)', L('M0 0v6', '#9AA0AE', 1.6) + O(0, 8, 2.2, 2.8, '#C6CCD9')), worker: G('translate(0 7)', L('M0 0v6.4', '#9AA0AE', 2.2) + L('M-2.4 9.4l2.4 -2.4l2.4 2.4', '#9AA0AE', 1.8)),
  };
  const furry = (fur, ear, inner) => [-1, 1].map(s => P(`M${s * 8.6} -2.4L${s * 8} -12.6L${s * 1.6} -7.6z`, fur, line(ear, 0.6)) + P(`M${s * 7.4} -4.6L${s * 7.2} -10L${s * 3.6} -7.2z`, inner)).join('');
  // Heads of the animals around (0, 0), about 9 in radius.
  const HEADS = {
    '🐵': m => [-9, 9].map(x => C(x, 0, 3.8, '#8A5A3C') + C(x, 0, 2.2, '#F0B99A')).join('') + C(0, 0, 9.4, '#8A5A3C') + P('M0 -5.4q7.6 -3.4 7.6 3q0 2 -1.4 3q1.2 6.6 -6.2 6.6t-6.2 -6.6q-1.4 -1 -1.4 -3q0 -6.4 7.6 -3z', '#F5D2AE') + G('translate(0 -.6)', face(m, { gap: 3 })) + (m === 'act' ? O(-6, 4, 2.4, 2.4, '#F5D2AE') + O(6, 4, 2.4, 2.4, '#F5D2AE') : ''),
    '🐐': m => [-1, 1].map(s => L(`M${s * 3.4} -7q${s * 1.2} -6.4 ${s * 6} -7`, '#8B7355', 2.6) + O(s * 10, -1.4, 4, 1.9, '#DAD5CC', `transform="rotate(${s * 18} ${s * 10} -1.4)"`)).join('') + P('M-7.6 -4q0 -5.4 7.6 -5.4t7.6 5.4q0 8 -3.6 11.6q-4 3 -8 0q-3.6 -3.6 -3.6 -11.6z', '#F4F1EA', line('#B8B0A2', 0.7)) + P('M-2.6 8.4h5.2l-2.6 6z', '#D3CCBE') + G('translate(0 -2)', face(m, { gap: 3.6, drop: 6 })) + L('M-1 2.4h2', '#B07F72', 1.4),
    '🐹': m => C(-7, -7, 3, '#E8A45C') + C(7, -7, 3, '#E8A45C') + O(0, 0, 10.4, 9.4, '#F0B56F') + O(-4.4, 3.6, m === 'act' ? 5.6 : 4.6, 4.4, '#FFF1DC') + O(4.4, 3.6, m === 'act' ? 5.6 : 4.6, 4.4, '#FFF1DC') + G('translate(0 -1)', face(m, { gap: 4 })) + O(0, 1, 1.2, 0.9, '#D9727F'),
    '🦊': m => furry('#EE7B30', '#B3561A', '#4F2A14') + P('M-9.6 -3q9.6 -10 19.2 0q0 6.6 -9.6 11.4q-9.6 -4.8 -9.6 -11.4z', '#F28A3C') + P('M-9.4 -1q5 1 7.4 5l2 4.4q-8.6 -4 -9.4 -9.4zM9.4 -1q-5 1 -7.4 5l-2 4.4q8.6 -4 9.4 -9.4z', '#FFF4E6') + G('translate(0 -1.6)', face(m, { gap: 3.8, drop: 5.6 })) + O(0, 2.6, 1.6, 1.2, INK),
    '🐧': m => C(0, 0, 9.6, '#2F3B56') + P('M0 -3.4q8 -4 7.4 3.6q-1 7.4 -7.4 7.4t-7.4 -7.4q-.6 -7.6 7.4 -3.6z', '#fff') + G('translate(0 -1)', `<g class="sp-eyes">${C(-3.2, 0, 1.4, INK)}${C(3.2, 0, 1.4, INK)}</g>`) + (m === 'sad' ? L('M-5 -4l2.6 -1M5 -4l-2.6 -1', INK, 1) : '') + P(m === 'happy' || m === 'act' ? 'M-2.8 1.6h5.6l-2.8 2zM-2 4.2h4l-2 2.4z' : 'M-2.8 1.8h5.6l-2.8 3.2z', '#FFB03B', line('#C76A12', 0.5)),
    '🐸': m => [-5, 5].map(x => C(x, -6.6, 4, '#6CC04A', line('#3E8E41', 0.6))).join('') + O(0, 0.6, 10.4, 8.2, '#6CC04A', line('#3E8E41', 0.6)) + `<g transform="translate(0 -6.8)"><g class="sp-eyes">${[-5, 5].map(x => C(x, 0, 2.6, '#fff') + C(x, 0.2, 1.4, INK)).join('')}</g></g>` + (m === 'happy' || m === 'act' ? P('M-6 1.4h12q-1 5.4 -6 5.4t-6 -5.4z', '#7a2323') : L(m === 'sad' ? 'M-5 5q5 -3.6 10 0' : 'M-6 2q6 4.6 12 0', INK, 1.3)) + O(-7.6, 2.4, 1.4, 0.9, '#F7A6B5') + O(7.6, 2.4, 1.4, 0.9, '#F7A6B5'),
    '🐿': m => furry('#C2622D', '#7F3A14', '#F0C2A0') + O(0, 0, 9.6, 9, '#C96A33') + O(0, 4, 6, 4.4, '#FFE6CF') + G('translate(0 -1)', face(m, { gap: 4 })) + O(0, 1.6, 1.3, 1, INK) + (m === 'act' || m === 'happy' ? '' : R(-1.1, 4.6, 2.2, 2, 0.4, '#fff')),
    '🐶': m => C(0, 0, 9.4, '#E9C08B') + C(3.8, -2.4, 4.2, '#B97B45') + P('M-7 -7q-6 1 -5.4 8.6q.4 3.6 3.2 2.6q2.6 -3.2 3.2 -9z', '#6E4022') + P('M7 -7q6 1 5.4 8.6q-.4 3.6 -3.2 2.6q-2.6 -3.2 -3.2 -9z', '#6E4022') + O(0, 4, 5, 3.8, '#FFF1DC') + G('translate(0 -1.6)', face(m, { gap: 3.8, drop: 5.6 })) + O(0, 2, 1.9, 1.4, INK) + (m === 'happy' ? P('M-1.4 7.4h2.8v2.6q-1.4 1.6 -2.8 0z', '#F27B8A') : ''),
  };
  HEADS['🐮'] = m => [-1, 1].map(s => P(`M${s * 5} -7q${s * 1} -5 ${s * 4.4} -6q${s * 1.4} 4 ${s * -1} 7.6z`, '#E9D9B0', line('#A8915A', 0.6)) + O(s * 11, -2.6, 3.8, 2.2, '#F4F1EA', line('#B8B0A2', 0.6) + ` transform="rotate(${s * 16} ${s * 11} -2.6)"`)).join('') + C(0, 0, 9.4, '#F4F1EA') + P('M-9 -2.6q1 -6.6 7 -6.7q1.6 5 -1.6 8.6q-3.4 2.6 -5.4 -1.9z', '#4A3B33') + O(0, 4.6, 6.8, 4.6, '#F3B6B6') + O(-2.6, 3.6, 0.9, 1.2, '#A35B5B') + O(2.6, 3.6, 0.9, 1.2, '#A35B5B') + G('translate(0 -2.4)', face(m, { gap: 4, drop: 7.6, white: true, r: 1.2 }));
  const TAILS = {
    '🐵': L('M4 -16q11 2 9 -9q-1 -4 -4.4 -2', '#8A5A3C', 2.2), '🐐': P('M6 -19q5 -3 5.4 -6q-5 0 -7 3z', '#F4F1EA'), '🦊': P('M5 -16q13 4 11.4 -14q-8 2 -12 8z', '#EE7B30', line('#B3561A', 0.6)) + P('M16.4 -30q-3 .6 -5.4 2.4q2.4 1.6 5 4q.8 -3 .4 -6.4z', '#FFF4E6'),
    '🐿': P('M5 -15q12 3 12 -11q0 -13 -8 -13q-5 1 -3.4 5.6q4 -1 4 4.4q0 6 -6.6 7z', '#A94F22', line('#7F3A14', 0.6)), '🐶': L('M6 -17q6 0 7 -6', '#9A6237', 2.8), '🐹': '', '🐧': '', '🐸': '',
  };
  const FUR = { '🐵': ['#8A5A3C', '#F5D2AE'], '🐐': ['#EAE5DA', '#fff'], '🐹': ['#F0B56F', '#FFF1DC'], '🦊': ['#F28A3C', '#FFF4E6'], '🐧': ['#2F3B56', '#fff', '#FFB03B'], '🐸': ['#6CC04A', '#C6EBAE'], '🐿': ['#C96A33', '#FFE6CF'], '🐶': ['#E9C08B', '#FFF1DC'], '🐮': ['#F4F1EA', '#F3B6B6', '#4A3B33'] };
  const PEOPLE = {
    '🕵': { look: 0, hat: 'detective', shirt: '#A08058', coat: '#7C6040' }, '👷': { look: 3, hat: 'worker', shirt: '#F28A3C', coat: '#FFE27A' }, '🧑‍🍳': { look: 1, hat: 'chef', shirt: '#F4F5F8', coat: '#C9CFDA' },
    '🧑‍🌾': { look: 2, hat: 'farmer', shirt: '#4F7FC4', coat: '#E9C46A' }, '🧑‍🎨': { look: 4, hat: 'painter', shirt: '#6A7BD0', coat: '#fff' }, '🧒': { look: 0, shirt: '#EC6A6A' }, '👦': { look: 1, shirt: '#3FA7A0' }, '👧': { look: 2, shirt: '#E57398', long: true },
  };

  function person({ look = 0, hat, mood = '', shirt, coat, long, hold, animal, arm }) {
    const l = LOOK[look % LOOK.length], fur = FUR[animal], skin = fur ? fur[0] : l[0], top = fur ? fur[0] : shirt || l[2], foot = fur ? fur[2] || fur[0] : INK, [a, b] = ARM[arm || mood] || ARM.rest, tool = HOLD[hold] || '';
    const limb = side => `<g transform="translate(${side * 6} -27) scale(${-side} 1)"><g class="sp-arm" style="transform:rotate(${a}deg)">${L('M0 0v7', top, 5)}<g transform="translate(0 7)"><g class="sp-fore" style="transform:rotate(${b}deg)">${side > 0 ? tool : ''}${L('M0 0v5', skin, 3.6)}${C(0, 6.5, 2.5, skin)}</g></g></g></g>`;
    const leg = x => `<g transform="translate(${x} -13)"><g class="sp-leg">${L('M0 0v10', fur ? skin : '#3E4A66', 4.6)}${L('M-1 11.6h3.4', foot, 3.4)}</g></g>`;
    const head = fur ? HEADS[animal](mood) : (long ? hairBack(l[1]) : '') + C(0, 0, 9, skin) + hairTop(l[1]) + G('translate(0 1.6)', face(mood)) + (HATS[hat] || '');
    const chest = fur ? O(0, -19, 5, 6, fur[1]) : coat ? P('M-7.5 -13v-12q0 -4 3.6 -4.8l2 16.8zM7.5 -13v-12q0 -4 -3.6 -4.8l-2 16.8z', coat, 'opacity=".75"') + P('M-3 -30l3 4 3 -4', skin) : P('M-3 -30l3 4 3 -4', skin);
    return `<g class="sp-body">${leg(-3)}${leg(3)}<g class="sp-breath">${TAILS[animal] ? `<g transform="translate(0 0)"><g class="sp-tail" style="transform-origin:5px -16px">${TAILS[animal]}</g></g>` : ''}${limb(-1)}${P('M-7.5 -13v-12q0 -5 5 -5h5q5 0 5 5v12z', top)}${chest}${limb(1)}<g transform="translate(0 -30)"><g class="sp-head" style="transform:rotate(${mood === 'asleep' ? 9 : mood === 'sad' ? -8 : 0}deg)"><g transform="translate(0 -8)">${head}</g></g></g></g></g>`;
  }

  // Characters without arms and legs, in a box from -12 to 12.
  const disc = (mood, flip) => G(flip ? 'rotate(180)' : '', C(0, 0, 10.8, flip ? '#F28A6B' : '#FFD84D', line(flip ? '#A84A2B' : '#B98A14', 1.1)) + O(-5, -5.4, 2.4, 1.6, '#fff', 'opacity=".5"') + G('translate(0 -1.6) scale(1.35)', face(mood, { gap: 3 })));
  const BODIES = {
    '🚗': m => P('M-7.4 -1q1.4 -7.4 4.4 -7.4h6.4q3.4 0 5 7.4z', '#CFEBFF', line('#8E2328', 0.9)) + L('M.8 -8.2v7', '#8E2328', 1) + P('M-12 6v-4.6q0 -2.6 2.6 -2.6h18q3.4 .4 3.4 4v3.2z', '#E5484D', line('#8E2328', 0.8)) + C(10.6, 2.4, 1.3, '#FFE27A') + G('translate(1 1.6) scale(.7)', face(m, { white: true })) + [-6.4, 6.4].map(x => C(x, 6.6, 3.5, '#2F3850') + `<g class="sp-wheel">${C(x, 6.6, 1.6, '#C6CCD9')}${L(`M${x} 5v3.2`, '#2F3850', 0.9)}</g>`).join(''),
    '🦀': m => [-1, 1].map(s => L(`M${s * 6} 5l${s * 3.6} 3.4M${s * 4} 6.4l${s * 2.4} 4M${s * 7.4} 3l${s * 4.6} 1.6`, '#B8322F', 1.7) + `<g class="sp-claw" style="transform-origin:${s * 7}px -1px">${L(`M${s * 7} -1l${s * 3.4} -4`, '#D9453F', 2.4)}${P(`M${s * 8.6} -5.4q${s * -1} -6 ${s * 4.4} -6.4l${s * -0.4} 3.6l${s * 3} -1.8q${s * 0.6} 5.6 ${s * -4.4} 6.4z`, '#EF5B4C', line('#9E2C24', 0.7))}</g>`).join('') + O(0, 1.6, 8.8, 6.4, '#EF5B4C', line('#9E2C24', 0.8)) + G('translate(0 -.4) scale(.95)', face(m, { white: true })),
    '🐟': fish,
    '🚢': m => P('M-3 -4v-4.6h7v4.6z', '#fff', line('#3F4E73', 0.7)) + R(-7, -4.6, 14, 6, 1, '#fff', line('#3F4E73', 0.7)) + R(-1, -12, 3.4, 4, 0.6, '#E5484D') + `<g class="sp-smoke">${C(2.6, -13.6, 1.6, '#C9D3DF')}${C(5.4, -15.4, 2.2, '#C9D3DF')}</g>` + P('M-12 1h24q-1.6 9.6 -6.6 9.6h-12.4q-3.8 0 -5 -9.6z', '#3F6FC4', line('#22407A', 0.8)) + L('M-11 3.2h22', '#fff', 1.2) + G('translate(0 5) scale(.72)', face(m, { white: true })),
    '🐝': m => `<g class="sp-wings">${O(-1, -9, 3.4, 5.4, '#E6F7FF', line('#8FB7CC', 0.7) + ' transform="rotate(-22 -1 -6)"')}${O(4, -9, 3.2, 5, '#E6F7FF', line('#8FB7CC', 0.7) + ' transform="rotate(20 4 -6)"')}</g>` + O(1, 1.4, 10, 7.4, '#FFC93C', line('#8a5a14', 0.8)) + P('M3 -5.8q3 7 0 14.4h3q3.2 -7.4 0 -13.6zM-2 -5.8q3 7 0 14.4h2.6q3 -7.2 0 -14.6z', '#3A2A20') + P('M10.8 0l3 1.4l-3 1.4z', '#3A2A20') + L('M-7 -4.6q-2 -4 -4.4 -4M-4.6 -5.4q-.4 -4 -2.6 -5', '#3A2A20', 1.1) + G('translate(-5.6 .4) scale(.68)', face(m, { gap: 2.6 })),
    '🐙': m => `<g class="sp-legs">${[-8, -4.8, -1.6, 1.6, 4.8, 8].map((x, i) => L(`M${x * 0.8} 4q${i % 2 ? 2 : -2} 4 ${x * 0.3} 7.4`, '#D9668B', 2.6)).join('')}</g>` + P('M-9.4 5q-1.4 -16.4 9.4 -16.4t9.4 16.4q-9.4 3 -18.8 0z', '#F07FA2', line('#A83E63', 0.8)) + G('translate(0 -2.4) scale(1.05)', face(m, { white: true })) + O(-6, 1.4, 1.4, 0.9, '#FFC2D4') + O(6, 1.4, 1.4, 0.9, '#FFC2D4'),
    '🙂': m => disc(m === 'walk' ? '' : m), '🙃': () => disc('', 1), '😵': () => C(0, 0, 10.8, '#C6CCD9', line('#7E879A', 1.1)) + L('M-6 -5l4 4M-2 -5l-4 4M2 -5l4 4M6 -5l-4 4', INK, 1.5) + O(0, 5, 2.6, 2, '#7a2323'),
  };

  const key = t => String(t).replace(/\uFE0F/g, '');
  const names = Object.keys(THINGS), has = t => { const k = key(t); return !!(THINGS[k] || BODIES[k] || FUR[k] || PEOPLE[k]); };
  // Everything repeated on a page is drawn once and used by reference, so a hundred cookies stay cheap.
  const placed = new Set();
  function define(k) {
    if (placed.has(k)) return `#sp-${names.indexOf(k) < 0 ? [...k].map(c => c.codePointAt(0).toString(16)).join('') : names.indexOf(k)}`;
    placed.add(k);
    const id = define(k).slice(1), box = document.getElementById('sp-defs') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'sp-defs' }));
    const art = THINGS[k] ? THINGS[k]() : BODIES[k] ? BODIES[k]('') : G('translate(0 12) scale(.47)', character(k, ''));
    box.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    box.setAttribute('aria-hidden', 'true');
    box.insertAdjacentHTML('beforeend', `<svg width="0" height="0"><symbol id="${id}" viewBox="-14 -14 28 28" overflow="visible">${art}</symbol></svg>`);
    return `#${id}`;
  }
  const character = (k, mood) => FUR[k] ? person({ animal: k, mood }) : person({ ...PEOPLE[k], mood, hold: PEOPLE[k].hat });

  function object(t, x, y, size, id, opacity) {
    const s = size * 1.32, k = key(t);
    return `<use href="${define(k)}"${id === undefined ? '' : ` data-b="${id}"`} data-x="${x}" data-y="${y}" x="${x - s / 2}" y="${y - size * 0.36 - s / 2}" width="${s}" height="${s}" style="transform-box:fill-box;transform-origin:50% 80%;opacity:${opacity === undefined ? 1 : opacity}"/>`;
  }
  // Standing characters keep their feet where the emoji's lower edge was, and grow upwards.
  function actor(t, mood, size) {
    const k = key(t), body = BODIES[k];
    return `<g class="sp sp-${mood || 'rest'}" transform="${body ? `scale(${(size / 20).toFixed(3)})` : `translate(0 ${(size * 0.52).toFixed(1)}) scale(${(size * 1.5 / 50).toFixed(3)})`}">${body ? `<g class="sp-body">${body(mood)}</g>` : character(k, mood)}</g>`;
  }
  // Emoji inside a sentence: in HTML a small drawing takes the place of each one; for SVG text see observe.js.
  const known = new RegExp(`(?:${[...names, ...Object.keys(BODIES), ...Object.keys(FUR), ...Object.keys(PEOPLE)].sort((a, b) => b.length - a.length).join('|')})\\uFE0F?`, 'gu');
  const inline = html => String(html).replace(known, t => `<svg viewBox="-14 -14 28 28" width="1.35em" height="1.35em" role="img" aria-label="${t}" style="vertical-align:-.32em;overflow:visible"><use href="${define(key(t))}" x="-14" y="-14" width="28" height="28"/></svg>`);
  // Confetti that falls once over { x, y, w, h } of a data-own layer. Nothing of it stays in the drawing.
  function confetti(layer, { x, y, w, h, delay = 0, count = 36 }) {
    const COLOR = ['#3B82D6', '#2E9E6B', '#D9534F', '#E08A2B', '#8B62C9', '#2AA3A3'];
    layer.insertAdjacentHTML('beforeend', `<g>${Array.from({ length: count }, (_, i) => `<rect x="-3" y="-2" width="6" height="4" rx="1" fill="${COLOR[i % 6]}" opacity="0"/>`).join('')}</g>`);
    [...layer.lastElementChild.children].forEach((n, i) => {
      const at = (dx, dy, turn, opacity, offset) => ({ transform: `translate(${x + i * 137 % w + dx}px,${y + dy}px) rotate(${turn}deg)`, opacity, ...(offset ? { offset } : {}) });
      n.animate([at(0, -14, 0, 1), at((i % 5 - 2) * 14, h * 0.5, 220 + i * 20, 1, 0.6), at(0, h * 0.85, 420 + i * 30, 0)], { duration: 1500, delay: delay + i * 23, fill: 'backwards' });
    });
  }
  return { has, object, livelyPump, confetti, actor, person, face, inline, known };
})();
