// A measuring tape over a drawing, for scenes that animate their own layer (gas-road.js, cow-field.js).
// Load in <head> after track.js.
//
//   Tape.draw(V, t)                     t: { id, x, y, w: width, text, tone, down: length of the dashed line at its end }
//                                       tone: 'long' (amber), 'good', 'bad' (dashed red), '' (grey)
//   Tape.play(node, t, was, begin)      pulled out from its left end at `begin` ms; one that was there before (`was`)
//                                       only changes its length or moves. A new 'bad' one shakes.
window.Tape = (() => {
  const { tr, show, appear } = Track;
  const TONE = { long: ['#F5C542', '#7A5A10', '#BA7517'], good: ['#43B26B', '#1D5C34', 'var(--text-success)'], bad: ['#E5595C', '#9E2C30', 'var(--text-danger)'], '': ['#AEB6C6', '#5B6273', 'var(--text-secondary)'] };

  function draw(V, t) {
    const [fill, ink, color] = TONE[t.tone || ''], { w, x, y } = t, marks = Math.min(12, Math.max(2, Math.round(w / 9))), half = (t.text || '').length * 3.7;
    return `<g data-tape="${t.id}" style="transform:${tr(x, y)}"><g class="tp-strip"><rect x="1" y="0" width="${Math.max(1, w - 2)}" height="10" rx="2" fill="${fill}" stroke="${ink}" stroke-width=".8"${t.tone === 'bad' ? ' fill-opacity=".25" stroke-dasharray="4 3"' : ''}/><path d="${Array.from({ length: marks - 1 }, (_, i) => `M${(w * (i + 1) / marks).toFixed(1)} 0v${i % 2 ? 6 : 4}`).join('')}" stroke="${ink}" stroke-width=".9" opacity="${t.tone === 'bad' ? 0.5 : 1}"/></g>`
      + (t.down ? `<path class="tp-say" d="M${w} 12V${t.down}" stroke="${V.AMB}" stroke-width="1.2" stroke-dasharray="3 3"/>` : '')
      + (t.text ? `<g class="tp-say">${V.text(Math.max(half + 14 - x, Math.min(666 - half - x, w / 2)), -6, t.text, color, 12, 1)}</g>` : '') + '</g>';
  }

  function play(node, t, was, begin) {
    const strip = node.querySelector('.tp-strip'), pull = f => show(strip, [{ transform: `scaleX(${f})` }, { transform: 'scaleX(1)' }], { duration: 340, delay: begin, easing: 'ease-out' });
    if (was) {
      if (Math.abs(was.w - t.w) > 0.5) pull(was.w / t.w);
      if (Math.abs(was.x - t.x) > 0.5) show(node, [{ transform: tr(was.x, was.y) }, { transform: tr(t.x, t.y) }], { duration: 380, delay: begin, easing: 'ease-in-out' });
    } else { pull(0.02); appear(strip, begin); node.querySelectorAll('.tp-say').forEach(n => appear(n, begin + 260)); }
    if (t.tone === 'bad' && (!was || was.tone !== 'bad')) show(strip, [0, 5, -5, 4, -4, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 380, delay: begin + 340, fill: 'none' });
  }
  return { draw, play };
})();
