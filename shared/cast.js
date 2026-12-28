// Characters and props on top of a page's own svg, for the pages that are not built with observe.js.
// Load in <head> after sprites.js and call it at the end of each redraw:
//
//   cast(key, svg, { room, actors, things, toss, shake, party });
//     key      name of the drawing. Things and actors are followed from one call to the next with the same key;
//              a new key is a new scene, so everything drops in
//     room     extra height above the drawing, for heads (set once)
//     actors   [{ id, who: '🐐', feet: [x, y], size: 22, mood, act: acts on arrival, flip }]
//     things   [{ id, t: '🚩', at: [x, baseline], size: 18, from: [x, y] it flies in from, faded }]
//     toss     [{ t: text, from: [x, y], to: [x, y] }] numbers that fly from one place to another
//     shake    selector of shapes in the page's drawing that don't fit; actors in the mood 'sad' shake by themselves
//     party    the answer is found: confetti, and the things hop
//
// The svg always holds the finished step, so nothing depends on the motion. It is skipped while the reader
// drags the slider and with reduced motion. shared/motion.js leaves the layer alone (data-own).
window.cast = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), last = new Map();
  let scrubbing = false;
  document.addEventListener('input', e => {
    if (!e.target.matches('input[type="range"]')) return;
    scrubbing = true;
    setTimeout(() => { scrubbing = false; });
  }, true);
  const px = ([x, y]) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;

  function cast(key, svg, { room = 0, actors = [], things = [], toss = [], shake, party }) {
    if (room && !svg.dataset.room) {
      const [x, y, w, h] = svg.getAttribute('viewBox').split(' ').map(Number);
      svg.setAttribute('viewBox', `${x} ${y - room} ${w} ${h + room}`);
      svg.dataset.room = room;
    }
    svg.querySelector(':scope > [data-own]')?.remove();
    const spot = a => [a.feet[0], a.feet[1] - (a.size || 22) * 0.55], before = last.get(key), now = new Map();
    const face = (a, mood, shown) => `<g style="opacity:${shown};transform:scaleX(${a.flip ? -1 : 1})">${Sprites.actor(a.who, mood, a.size || 22)}</g>`;
    svg.insertAdjacentHTML('beforeend', `<g data-own aria-hidden="true" style="pointer-events:none">`
      + things.map(t => Sprites.object(t.t, t.at[0], t.at[1], t.size || 18, undefined, t.faded ? 0.3 : 1)).join('')
      + actors.map(a => `<g style="transform:${px(spot(a))}"><g>${face(a, 'walk', 0)}${face(a, a.mood, 1)}${a.act ? face(a, 'act', 0) : ''}</g></g>`).join('')
      + toss.map(t => { const w = 14 + String(t.t).length * 8; return `<g style="opacity:0;transform:${px(t.to)}"><rect x="${-w / 2}" y="-11" width="${w}" height="22" rx="6" style="fill:var(--bg-accent);stroke:var(--text-accent)"/><text y="5" text-anchor="middle" style="fill:var(--text-accent);font-size:14px;font-weight:500">${t.t}</text></g>`; }).join('') + '</g>');
    things.forEach(t => now.set(`t${t.id}`, t.at));
    actors.forEach(a => now.set(`a${a.id || 0}`, spot(a)));
    last.set(key, now);
    if (scrubbing || calm.matches || !svg.animate) return;
    const layer = svg.lastElementChild, nodes = [...layer.children];
    // shared/motion.js answers the redraw in a microtask of its own; start after it.
    queueMicrotask(() => { if (layer.isConnected) play(svg, layer, nodes, { before, now, actors, things, toss, shake, party }); });
  }

  // An arc from the place of the last step to the new one, relative to the new one when `to` is [0, 0].
  const arc = (from, to, high) => [px(from), px([(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - high]), px(to)];
  const LAND = [{ s: '1.14,.82', o: 0.8 }, { s: '.95,1.08', o: 0.91 }];
  function fly(n, from, high, delay, opacity) {
    const [a, b, c] = arc(from, [0, 0], high);
    n.animate([{ transform: a, opacity }, { transform: b, opacity, offset: 0.36 }, { transform: c, opacity, offset: 0.7 }, ...LAND.map(({ s, o }) => ({ transform: `${c} scale(${s})`, opacity, offset: o })), { transform: c, opacity }], { duration: 560, delay, fill: 'backwards', easing: 'ease-in-out' });
  }
  function drop(n, delay, opacity = 1) {
    n.animate([{ transform: 'translateY(-44px)', opacity: 0 }, { transform: 'translateY(0px) scale(1.14,.8)', opacity, offset: 0.62 }, { transform: 'translateY(0px) scale(.95,1.08)', opacity, offset: 0.82 }, { transform: 'none', opacity }], { duration: 430, delay, fill: 'backwards', easing: 'ease-in' });
  }
  const shaking = [0, 4, -4, 3, -3, 0].map(x => ({ transform: `translateX(${x}px)` }));

  function play(svg, layer, nodes, { before, now, actors, things, toss, shake, party }) {
    let walked = 0;
    actors.forEach((a, i) => {
      const n = nodes[things.length + i], [walking, resting, acting] = n.firstChild.children, to = now.get(`a${a.id || 0}`), from = before?.get(`a${a.id || 0}`);
      const show = (node, opacity, duration, delay = 0) => node.animate([{ opacity }, { opacity }], { duration, delay });
      let time = 0;
      if (!from) drop(n.firstChild, i * 90);
      else if (Math.hypot(from[0] - to[0], from[1] - to[1]) > 1) {
        const far = Math.hypot(from[0] - to[0], from[1] - to[1]), climbs = Math.abs(from[1] - to[1]) > 6;
        time = Math.min(640, 280 + far);
        n.animate(climbs ? arc(from, to, 14).map(transform => ({ transform })) : [{ transform: px(from) }, { transform: px(to) }], { duration: time, easing: 'ease-in-out' });
        show(walking, 1, time);
        show(resting, 0, time);
        if (to[0] < from[0] - 1 && a.who === '🚗') walking.animate([{ transform: 'scaleX(-1)' }, { transform: 'scaleX(-1)' }], { duration: time });
        n.firstChild.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1,.86)' }, { transform: 'scale(1)' }], { duration: 180, delay: time - 40 });
      } else if (a.mood !== 'happy') n.firstChild.animate([{ transform: 'none' }, { transform: 'translateY(-4px)' }, { transform: 'none' }], { duration: 280, easing: 'ease-out' });
      if (a.mood === 'sad') n.firstChild.animate(shaking, { duration: 380, delay: time + 60 });
      if (acting) { show(acting, 1, 360, time); show(resting, 0, 360, time); }
      walked = Math.max(walked, time);
    });
    things.forEach((t, i) => {
      const n = nodes[i], from = before?.get(`t${t.id}`), o = t.faded ? 0.3 : 1, by = p => [p[0] - t.at[0], p[1] - t.at[1]];
      if (from) { if (from[0] !== t.at[0] || from[1] !== t.at[1]) fly(n, by(from), 12, 0, o); }
      else if (before && t.from) fly(n, by(t.from), 26, walked * 0.6, o);
      else drop(n, before ? walked * 0.6 : i * Math.min(70, 620 / things.length), o);
    });
    toss.forEach((t, i) => {
      const n = nodes[things.length + actors.length + i], [a, b, c] = arc(t.from, t.to, 18);
      n.animate([{ transform: a, opacity: 0 }, { transform: a, opacity: 1, offset: 0.1 }, { transform: b, opacity: 1, offset: 0.45 }, { transform: c, opacity: 1, offset: 0.85 }, { transform: c, opacity: 0 }], { duration: 620, delay: walked * 0.5 + i * 70, easing: 'ease-in-out' });
    });
    if (shake) svg.querySelectorAll(shake).forEach(n => n.animate(shaking, { duration: 380, delay: walked + 60 }));
    if (!party) return;
    nodes.slice(0, things.length).forEach((n, i) => n.animate([{ transform: 'none' }, { transform: 'translateY(-8px)' }, { transform: 'scale(1.1,.86)' }, { transform: 'none' }], { duration: 400, delay: walked + 120 + i * 60, easing: 'ease-out' }));
    const [x, y, w, h] = svg.getAttribute('viewBox').split(' ').map(Number);
    Sprites.confetti(layer, { x, y, w, h, delay: walked });
  }
  return cast;
})();
