// Things that move by themselves from step to step. Load in <head> after track.js.
//
// A page names its things and says where each of them is in this step. The stage remembers where they were,
// so they fly there in an arc and land with a squash, also after Prev or a click.
//
//   const G = stage(V);
//   draw: s => ({ svg: ... + v.svg, play: v.play })  with  v = G({ key, under, things, over, party, hop, h })
//     key      a new key starts a new scene: everything drops in from above
//     under, over   svg text below and above the things. In it, data-on="id" appears when that thing has landed,
//              and data-flash="id" lights up red when that thing arrives and is `bad`
//     things   [{ id, x, y, art, s: size, from: [x, y] where a new one comes from (default: from above),
//                 via: [[x, y, bad]] places it visits first, lift: height of the arc (30; 0 slides), tilt: 12,
//                 ms: 380, after: id of a thing that has to land first, wait: ms, bad: shakes on arrival,
//                 hop: height of a hop at the end, op: opacity, calm: true keeps it out of the party }]
//     party    everything hops, twice, under confetti;  hop: ids that hop one after the other at the end
//   G.actor('🐮', mood, size)   a character with its feet at (x, y);  G.thing('🍪', size)  a thing with its middle there
//
// The svg always holds the finished step. The scene is a data-own layer: shared/motion.js skips it.
function stage(V) {
  const { tr, show, appear, hop } = Track;
  let last = null;

  function scene(o) {
    const at = new Map(o.things.map(t => [String(t.id), { x: t.x, y: t.y, s: t.s, bad: t.bad }])), before = last && last.key === o.key ? last.at : null;
    last = { key: o.key, at };
    const node = t => `<g data-t="${t.id}" style="transform:${tr(t.x, t.y)}${t.s ? ` scale(${t.s.toFixed(3)})` : ''};opacity:${t.op ?? 1}"><g class="tk-squash"><g class="tk-turn">${t.art}</g></g></g>`;
    return { svg: `<g data-own class="st" style="pointer-events:none">${o.under || ''}${o.things.map(node).join('')}${o.over || ''}</g>`, play: svg => play(svg, o, before) };
  }

  function play(svg, o, before) {
    const layer = svg.querySelector('.st'), node = id => layer.querySelector(`[data-t="${id}"]`), landed = new Map(), byId = new Map(o.things.map(t => [String(t.id), t]));
    const flash = (id, t) => layer.querySelectorAll(`[data-flash~="${id}"]`).forEach(n => show(n, [{ stroke: 'var(--text-danger)', strokeWidth: 5 }, { stroke: 'var(--text-danger)', strokeWidth: 5 }], { duration: 300, delay: t, fill: 'none' }));
    const beat = Math.min(70, 620 / o.things.length);
    // When a thing has arrived. Whatever it waits for is moved first.
    function run(t, i) {
      const id = String(t.id);
      if (landed.has(id)) return landed.get(id);
      landed.set(id, 0);
      const lead = t.after === undefined || !byId.has(String(t.after)) ? 0 : run(byId.get(String(t.after)), 0), goal = { x: t.x, y: t.y, s: t.s }, was = before && before.get(id), n = node(id);
      const start = lead + (t.wait || 0), from = was || (before && t.from ? { x: t.from[0], y: t.from[1], s: t.s } : null), via = t.via || [];
      const m = Track(n, from ? { ...from } : { ...goal, y: goal.y - 70 });
      let here = from || goal;
      const go = (to, ms) => { const lift = t.lift ?? 30; m.fly(to, ms, lift, lift ? (to.x < here.x - 1 ? -1 : 1) * (t.tilt ?? 12) : 0); if (lift) m.land(); here = to; };
      if (!from) {
        const d = before ? start : i * beat;
        show(n, [{ opacity: 0 }, { opacity: t.op ?? 1 }], { duration: 120, delay: d });
        m.wait(d);
        m.fly(goal, 300, 0).land();
      } else if (via.length || Math.abs(from.x - goal.x) + Math.abs(from.y - goal.y) > 1 || Math.abs((from.s || 1) - (goal.s || 1)) > 0.02) {
        if (!was) appear(n, start);
        m.wait(start);
        for (const [x, y, bad] of via) { go({ x, y, s: t.s }, 300); if (bad) { flash(id, m.now() - 100); m.shake(200); } }
        go(goal, t.ms || 380);
      }
      if (t.bad && !(was && was.bad && m.now() === 0)) { m.wait(Math.max(m.now(), start)); flash(id, m.now()); m.shake(340); }
      if (t.hop) hop(n.querySelector('.tk-squash'), Math.max(m.now(), start), t.hop);
      m.run();
      landed.set(id, m.now()); // 0 when it stood there already
      return landed.get(id);
    }
    o.things.forEach(run);
    const end = Math.max(0, ...landed.values());
    layer.querySelectorAll('[data-on]').forEach(n => { const t = landed.get(n.dataset.on); if (t > 0) appear(n, Math.max(0, t - 140)); });
    const jump = (ids, high, t) => ids.forEach((id, i) => hop(node(id).querySelector('.tk-squash'), t + i * Math.min(80, 600 / ids.length), high));
    if (o.hop) jump(o.hop, 8, end + 40);
    if (o.party) {
      const ids = o.things.filter(t => !t.calm).map(t => t.id);
      jump(ids, 9, end + 60);
      jump(ids, 6, end + 420);
      Sprites.confetti(layer, { x: V.AX, y: -18, w: V.AW, h: o.h || 400, delay: end * 0.7 });
    }
  }

  return Object.assign(scene, {
    actor: (who, mood, size) => `<g transform="translate(0 ${(-size * 0.52).toFixed(1)})">${Sprites.actor(who, mood, size)}</g>`,
    thing: (t, size) => V.emoji(0, size * 0.36, t, size),
  });
}
