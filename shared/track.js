// One thing on its way through a step, for scenes that animate their own layer (book-shelf.js, gas-road.js, cow-field.js).
// Load in <head> before them.
//
//   Track(node, { x, y, r, s })     starts there: place, turn in degrees, size
//     .wait(t)                      stands still until t ms
//     .fly(to, ms, lift, tilt)      an arc, `lift` px high; leans by `tilt` degrees on the way and ends as `to`
//     .land(ms)                     a small squash
//     .shake(ms)                    it does not fit: shakes and looks worried
//     .now()                        the time so far
//     .run()                        plays it
//   Track.show(node, frames, options), Track.appear(node, delay), Track.hop(node, delay, high)
//
// The drawing holds the finished step, so a cut animation leaves nothing wrong behind. Inside the node, tk-squash
// is squashed, tk-turn is turned, tk-un turns back by the same angle (a face that stays upright), and tk-smile
// gives way to tk-worry during a shake.
window.Track = (() => {
  const tr = (x, y) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`, rot = r => `rotate(${r.toFixed(1)}deg)`;
  const show = (n, frames, options) => n && n.animate(frames, { fill: 'backwards', ...options });
  const appear = (n, delay) => show(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 140, delay });
  const hop = (n, delay, high = 7) => show(n, [{ transform: 'translateY(0px)' }, { transform: `translateY(${-high}px)`, easing: 'ease-in' }, { transform: 'translateY(0px)' }], { duration: 300, delay, easing: 'ease-out' });

  function Track(node, from) {
    const f = [{ t: 0, r: 0, ...from }], end = () => f[f.length - 1], worried = [];
    const me = {
      now: () => end().t,
      wait(t) { if (t > end().t) f.push({ ...end(), t }); return me; },
      // Sampled finely enough for the arc to look round.
      fly(to, ms, lift, tilt = 0) {
        const a = end(), k = 14, turn = to.r || 0;
        for (let q = 1; q <= k; q++) {
          const u = q / k, p = u * u * (3 - 2 * u);
          f.push({ t: a.t + ms * u, x: a.x + (to.x - a.x) * p, y: a.y + (to.y - a.y) * p - lift * 4 * p * (1 - p), r: a.r + (turn - a.r) * p + tilt * Math.sin(Math.PI * p), ...(a.s && { s: a.s + ((to.s || a.s) - a.s) * p }) });
        }
        return me;
      },
      land(ms = 170) { const a = end(); f.push({ ...a, t: a.t + ms * 0.3, sx: 1.1, sy: 0.8 }, { ...a, t: a.t + ms * 0.65, sx: 0.96, sy: 1.08 }, { ...a, t: a.t + ms, sx: 1, sy: 1 }); return me; },
      shake(ms) { const a = end(); [5, -5, 4, -4, 0].forEach((dx, q) => f.push({ ...a, x: a.x + dx, t: a.t + ms * (q + 1) / 5 })); worried.push([a.t, a.t + ms * 1.7]); return me; },
      run() {
        const total = end().t;
        if (!total || !node) return;
        const go = (n, style) => n && n.animate(f.map(q => ({ ...style(q), offset: q.t / total })), { duration: total, fill: 'backwards' });
        go(node, q => ({ transform: tr(q.x, q.y) + (q.s ? ` scale(${q.s.toFixed(3)})` : '') }));
        go(node.querySelector('.tk-squash'), q => ({ transform: `scale(${q.sx || 1}, ${q.sy || 1})` }));
        go(node.querySelector('.tk-turn'), q => ({ transform: rot(q.r) }));
        node.querySelectorAll('.tk-un').forEach(u => go(u, q => ({ transform: rot(-q.r) })));
        for (const [a, b] of worried) {
          show(node.querySelector('.tk-worry'), [{ opacity: 1 }, { opacity: 1 }], { duration: b - a, delay: a, fill: 'none' });
          show(node.querySelector('.tk-smile'), [{ opacity: 0 }, { opacity: 0 }], { duration: b - a, delay: a, fill: 'none' });
        }
      },
    };
    return me;
  }
  return Object.assign(Track, { tr, rot, show, appear, hop });
})();
