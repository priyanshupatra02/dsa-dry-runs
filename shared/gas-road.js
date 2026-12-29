// Minimise max distance to gas station as an animated scene, used by its three pages. Load in <head> after
// observe.js, sprites.js and track.js, and call it with the page's V: const G = gasRoad(V).
//
// The k new stations wait in the depot at the top, on places of their own. They fly out onto the road between
// the stations that are there already; the others in that gap move apart. More than k have no place left of the
// line `k`, so they land beyond it, worried. A tape measures pieces of road, a flag marks the longest one.
//
//   G.scene({ arr, k, ... }) returns { svg, play } for draw():
//     gaps     the gap of every new station that is out, in the order in which they were built
//     dist     put them this far apart, from the left station of the gap on. Without it they are spaced evenly
//     roof     the last one ended on the station that closes its gap
//     extra    this many more than k were asked for: they stay beyond the line
//     tapes    [{ id, gap, len, text, tone, y, drop, walk }]  drop: a line down from its end; walk: laid that many times along the gap; tone: 'long' (amber), 'bad' (not longer: shakes), 'good', or plain
//     ghosts   [{ gap, text }]  a station that was not needed at the end of that gap, and why
//     flag     the gap it stands in, or -1 beside the road
//     car      { gap, at: 'start' or 'end' of that gap (default: its first piece) } or { end: true }
//     sweep    the car drives and the stations land as it passes: 'gap' or 'road'
//     cards    [{ id, x, y, w, h, lines: [[text, size, bold], ...], tone, mark, k, aria, from }], see card()
//     many     howMany, written into its row of arrays()
//     act      an extra move: 'drop' (everything falls into place), 'wave' (the stations hop one by one), 'honk',
//              'ready' (the next one hops), 'count' (the new ones hop one by one), 'cheer', 'shrug', 'party'
//     cur      new station to outline;  light  { gap: colour };  note [text, colour];  reason  text beyond the line
//     values   write the places of the old stations, legend  explain the two colours
//   G.arrays({ ... })   arr and howMany as cells under the road, see below
//   G.answer(text)      the answer in a box, for the step that returns
//   G.greedy(case)      the Observe view of the two greedy pages
//
// The svg always holds the finished step. The scene is a data-own layer: shared/motion.js skips it.
function gasRoad(V) {
  const { text: T, AX, AW, AMB } = V, { tr, show, appear, hop } = Track, { fmt, pieces } = gasRoad;
  const SHELF = 62, SLOT = 44, SIZE = 1.6, FEET = 11.8, ROAD = 222, LANE = 30, X0 = 74, X1 = 646, WOOD = '#9A6A43';
  const ARR = 260, MANY = 336, CELL = 30, OFF = { x: 720, y: SHELF, s: SIZE };
  const scale = arr => v => X0 + (v - arr[0]) / (arr[arr.length - 1] - arr[0]) * (X1 - X0);
  const TAPE = { long: ['#F5C542', '#7A5A10', AMB], good: ['#43B26B', '#1D5C34', 'var(--text-success)'], bad: ['#E5595C', '#9E2C30', 'var(--text-danger)'], '': ['#AEB6C6', '#5B6273', 'var(--text-secondary)'] };
  let last = null;

  const pump = (name, id, pose, kind, mood, shown = 1) => `<g data-${name}="${id}" style="transform:${tr(pose.x, pose.y)} scale(${pose.s.toFixed(3)});opacity:${shown}"><g class="tk-squash"><g transform="translate(0 ${-FEET})"><g class="tk-turn">${Sprites.livelyPump(kind, mood)}</g></g></g></g>`;
  const outline = (p, bad) => `<rect x="${p.x - 13}" y="${p.y - 35 * p.s / SIZE}" width="26" height="${35 * p.s / SIZE}" rx="3" style="fill:${bad ? 'var(--bg-danger)' : 'none'};fill-opacity:.5;stroke:var(--${bad ? 'text-danger' : 'border-strong'});stroke-dasharray:${bad ? '4 3' : '3 3'}"/>`;

  // One card of the line of gaps, or of the heap. (x, y) is its middle. With k it is a candidate to click.
  const card = c => `<g data-card="${c.id}" style="transform:${tr(c.x, c.y)}"><g class="tk-squash"><g${c.k === undefined ? '' : ` data-k="${c.k}" role="button" tabindex="0" aria-label="${c.aria}"`}>`
    + `<rect x="${-c.w / 2}" y="${-c.h / 2}" width="${c.w}" height="${c.h}" rx="6" style="fill:${c.tone ? `var(--bg-${c.tone})` : 'var(--surface-2)'};stroke:${c.mark || (c.tone ? `var(--border-${c.tone})` : 'var(--border-strong)')};stroke-width:${c.mark ? 2 : 1}"/>`
    + c.lines.map(([t, size, bold], i) => T(0, c.lines.length > 1 ? i * 17 - 4 : 5, t, bold ? 'var(--text-primary)' : '', size, bold)).join('') + '</g></g></g>';

  function scene(o) {
    const { arr, k, gaps = [], dist, tapes = [], ghosts = [], cards = [], light = {}, car = {}, act, extra = 0 } = o, n = arr.length, X = scale(arr), out = gaps.length;
    const count = arr.slice(1).map((_, i) => gaps.filter(g => g === i).length), edge = AX + SLOT * k + 6, room = Math.floor((AX + AW - edge - 8) / SLOT);
    const slot = p => ({ x: p < k ? AX + SLOT * (p + 0.5) : p - k < room ? edge + 8 + SLOT * (p - k + 0.5) : OFF.x, y: SHELF, s: SIZE });
    // How far apart the new stations of a gap are. All get the size that fits where it is tightest.
    const step = i => dist || (arr[i + 1] - arr[i]) / (count[i] + 1), wide = v => v / (arr[n - 1] - arr[0]) * (X1 - X0);
    const small = Math.min(SIZE, ...count.map((c, i) => c ? wide(step(i)) / 21 : SIZE));
    const built = arr.map(() => 0), place = [];
    const pose = Array.from({ length: Math.max(k, out + extra) }, (_, p) => {
      if (p >= out) return slot(p);
      const g = gaps[p], j = ++built[g], up = o.roof && p === out - 1;
      place[p] = arr[g] + j * step(g);
      return up ? { x: X(arr[g + 1]), y: ROAD - 34, s: Math.min(1.3, small) } : { x: X(place[p]), y: ROAD, s: small };
    });
    const old = arr.map(v => ({ x: X(v), y: ROAD, s: Math.min(SIZE, Math.max(1.1, small)) }));
    const before = last && last.arr === arr && act !== 'drop' ? last : { fresh: true, pose: [], out: 0, tapes: new Map(), cards: new Map(), many: [] };
    // Stations that were beyond the line a step ago and are gone now still have to leave.
    const leaving = Array.from({ length: Math.max(0, before.pose.length - pose.length) }, (_, i) => pose.length + i);
    const at = car.end ? X1 + 6 : car.gap === undefined ? X0 - 10 : car.at === 'start' ? X(arr[car.gap]) + 4 : car.at === 'end' ? X(arr[car.gap + 1]) - 20 : X(arr[car.gap]) + wide(Math.min(step(car.gap), arr[car.gap + 1] - arr[car.gap])) / 2;
    const flag = o.flag === undefined ? undefined : o.flag < 0 ? { x: 28, y: ROAD } : { x: X(arr[o.flag]) + wide(step(o.flag)) / 2, y: ROAD };
    const mood = act === 'party' || act === 'cheer' ? 'happy' : act === 'shrug' ? 'sad' : '';

    // The depot: a place for each of the k new ones, and the line that no more should cross.
    let g = T(10, 48, 'new', '', 12, 0, 'start') + (o.note ? T(AX + AW, 12, o.note[0], o.note[1], 12, 1, 'end') : '');
    g += `<rect x="${AX}" y="${SHELF}" width="${SLOT * k}" height="6" rx="2" fill="${WOOD}"/><rect x="${AX}" y="${SHELF + 4}" width="${SLOT * k}" height="2" fill="#000" opacity=".25"/>`;
    for (let p = 0; p < k; p++) g += (p < out ? outline(slot(p)) : '') + (p === o.cur ? `<rect x="${slot(p).x - 19}" y="${SHELF - 40}" width="38" height="40" rx="5" style="fill:var(--bg-warning);stroke:${AMB};stroke-width:1.5"/>` : '') + T(slot(p).x, SHELF + 20, p + 1, p === o.cur ? AMB : 'var(--text-muted)', 11, p === o.cur);
    g += `<g data-line><line x1="${edge}" y1="16" x2="${edge}" y2="${SHELF + 22}" style="stroke:var(--text-pro);stroke-width:2"/>${T(edge + 6, 12, `k = ${k}`, 'var(--text-pro)', 12, 1, 'start')}</g>`;
    for (let p = k; p < Math.min(out, k + room); p++) g += `<g data-ghost="${p}">${outline(slot(p), true)}</g>`;
    if (o.reason) g += `<g data-reason>${T(edge + 12, SHELF + 20, o.reason, 'var(--text-danger)', 12, 1, 'start')}</g>`;
    if (o.legend) g += V.emoji(edge + 70, 44, '⛽', 14) + T(edge + 84, 43, 'there already', '', 11, 0, 'start') + V.emoji(edge + 70, 66, '⛽+', 14) + T(edge + 84, 65, 'new', '', 11, 0, 'start');

    g += T(10, ROAD + 19, 'road', '', 12, 0, 'start') + `<rect x="${X0 - 30}" y="${ROAD}" width="${X1 - X0 + 60}" height="${LANE}" rx="4" fill="#454D5E"/><rect x="${X0 - 30}" y="${ROAD}" width="${X1 - X0 + 60}" height="4" rx="2" fill="#98A1B3"/>`;
    for (const i in light) g += `<rect x="${X(arr[i])}" y="${ROAD}" width="${X(arr[+i + 1]) - X(arr[i])}" height="${LANE}" style="fill:var(--text-${light[i]});opacity:.42"/>`;
    g += `<path d="M${X0 - 22} ${ROAD + 17}H${X1 + 24}" stroke="#F1F4FA" stroke-width="1.6" stroke-dasharray="10 9" opacity=".75"/>`;
    for (const t of tapes) {
      const w = wide(t.len), [fill, ink, color] = TAPE[t.tone || ''], y = t.y || 166, marks = Math.min(12, Math.max(2, Math.round(w / 9)));
      Object.assign(t, { x: X(arr[t.gap]), w, y });
      g += `<g data-tape="${t.id}" style="transform:${tr(t.x, y)}"><g class="gr-strip"><rect x="1" y="0" width="${Math.max(1, w - 2)}" height="10" rx="2" fill="${fill}" stroke="${ink}" stroke-width=".8"${t.tone === 'bad' ? ' fill-opacity=".25" stroke-dasharray="4 3"' : ''}/><path d="${Array.from({ length: marks - 1 }, (_, i) => `M${(w * (i + 1) / marks).toFixed(1)} 0v${i % 2 ? 6 : 4}`).join('')}" stroke="${ink}" stroke-width=".9" opacity="${t.tone === 'bad' ? 0.5 : 1}"/></g>`
        + (t.drop && w > 50 ? `<path class="gr-say" d="M${w} 12V${ROAD - y}" stroke="${AMB}" stroke-width="1.2" stroke-dasharray="3 3"/>` : '')
        + (t.text ? `<g class="gr-say">${T(Math.max(t.text.length * 3.7 + 14 - t.x, Math.min(666 - t.text.length * 3.7 - t.x, w / 2)), -6, t.text, color, 12, 1)}</g>` : '') + '</g>';
    }
    g += old.map((q, j) => pump('station', j, q, '⛽', mood === 'happy' ? 'happy' : '')).join('');
    if (o.values) arr.forEach(v => { g += T(X(v), ROAD + LANE + 17, v, 'var(--text-primary)', 12, 1); });
    for (const q of ghosts) {
      const x = X(arr[q.gap + 1]);
      g += `<g data-exact="${q.gap}">${q.here ? '' : outline({ x, y: ROAD - 34, s: Math.min(1.3, small) }, true)}${T(Math.max(40, Math.min(666 - q.text.length * 3.4, x)), 150, q.text, 'var(--text-danger)', 11, 1)}</g>`;
    }
    if (flag) g += `<g data-flag style="transform:${tr(flag.x, flag.y)}"><g class="tk-squash">${V.emoji(0, -4, '🚩', 24)}</g></g>`;
    g += pose.map((q, p) => pump('pump', p, q, '⛽+', p >= k || o.roof && p === out - 1 ? 'sad' : mood)).join('') + leaving.map(p => pump('pump', p, OFF, '⛽+', 'sad', 0)).join('');
    if (o.places) place.forEach((v, p) => { if (pose[p].y === ROAD) g += `<g data-place="${p}">${T(X(v), ROAD + LANE + 17, fmt(v), 'var(--text-accent)', 11)}</g>`; });
    if (o.many) o.many.forEach((v, i) => { const x = (X(arr[i]) + X(arr[i + 1])) / 2, was = before.many[i]; g += (was !== undefined && was !== v ? `<g data-was="${i}" opacity="0">${T(x, MANY + 21, was, 'var(--text-primary)', 15, 1)}</g>` : '') + `<g data-many="${i}">${T(x, MANY + 21, v, 'var(--text-primary)', 15, 1)}</g>`; });
    g += `<g data-car style="transform:${tr(at, ROAD + 17)}"><g class="tk-squash"><g class="gr-face">${Sprites.actor('🚗', mood, 26)}</g></g></g>`;

    last = { arr, pose, out, dist, car: at, flag, many: o.many || [], tapes: new Map(tapes.map(t => [t.id, t])), cards: new Map(cards.map(c => [c.id, c])) };
    return { svg: `<g data-own class="gr" style="pointer-events:none">${g}</g>` + (cards.length ? `<g data-own class="gr-cards">${cards.map(card).join('')}</g>` : ''),
      play: svg => play(svg, { ...o, act, gaps, tapes, ghosts, cards, before, pose, old, out, slot, count, at, flag, leaving, arr, k, dist, X, now: last }) };
  }

  const gone = (a, b) => !a || Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > 1;

  function play(svg, o) {
    const { before: b, act, k, out } = o, at = q => svg.querySelector(q), body = q => at(`${q} .tk-squash`), drop = act === 'drop';
    const face = at('[data-car] .gr-face'), wheels = [...svg.querySelectorAll('[data-car] .sp-wheel')], strip = at('[data-line] line');
    const flash = (from, ms) => show(strip, [{ stroke: 'var(--text-danger)', strokeWidth: 5 }, { stroke: 'var(--text-danger)', strokeWidth: 5 }], { duration: ms, delay: from, fill: 'none' });
    let end = 0;

    // The car. It rolls to its new place, or sweeps along the gap or the whole road.
    const car = Track(at('[data-car]'), { x: b.car === undefined ? -40 : b.car, y: ROAD + 17 }), lane = x => ({ x, y: ROAD + 17 });
    const drive = (from, to, ms, delay) => {
      wheels.forEach(w => show(w, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${((to - from) / 4.6 * 57).toFixed(0)}deg)` }], { duration: ms, delay, fill: 'none', easing: 'ease-in-out' }));
      if (to < from - 1) show(face, [{ transform: 'scaleX(-1)' }, { transform: 'scaleX(-1)' }], { duration: ms, delay, fill: 'none' });
    };
    const roll = (to, ms) => { const from = roll.x; if (Math.abs(to - from) > 1) { drive(from, to, ms, car.now()); car.fly(lane(to), ms, 0); roll.x = to; } return car; };
    roll.x = b.car === undefined ? -40 : b.car;
    // A new limit: the ones that are out go back to the depot first.
    const car0 = o.car && o.car.gap, tidy = o.dist && b.dist && b.dist !== o.dist && b.out && out ? 330 : 0;
    const sweep = o.sweep || act === 'party' && 'road', from = sweep === 'gap' ? o.X(o.arr[car0]) + 4 : X0 - 10, to = o.at;
    let start = 0, long = 0;
    if (sweep) {
      if (sweep === 'road') roll(from, Math.min(380, 160 + Math.abs(roll.x - from)));
      start = Math.max(tidy, car.now());
      long = sweep === 'gap' ? Math.min(1000, 420 + 110 * o.count[car0]) : 1200;
      car.wait(start);
      roll(to, long);
    } else { roll(o.at, Math.min(620, 260 + Math.abs(o.at - roll.x) * 0.7)); if (car.now()) car.land(150); }
    const here = car.now(), passes = x => start + long * Math.max(0, Math.min(1, (x - from) / Math.max(1, to - from)));

    o.old.forEach((q, j) => {
      const node = at(`[data-station="${j}"]`);
      if (b.fresh) Track(node, { ...q, y: q.y - 170 }).wait(j * Math.min(90, 500 / o.old.length)).fly(q, 330, 0).land().run();
      else if (act === 'wave') hop(body(`[data-station="${j}"]`), j * Math.min(130, 700 / o.old.length), 9);
      else if (act === 'party') { hop(body(`[data-station="${j}"]`), passes(q.x), 9); hop(body(`[data-station="${j}"]`), here + 80 + j * 50, 6); }
    });

    // The new stations. Those that leave the depot go one after the other.
    const leave = [];
    for (let p = 0; p < out; p++) if (p >= b.out || tidy) leave.push(p);
    const beat = Math.min(140, 1100 / Math.max(1, leave.length));
    o.pose.forEach((q, p) => {
      const isOut = p < out, was = b.pose[p] || (p < k ? o.slot(p) : OFF), m = Track(at(`[data-pump="${p}"]`), was), turn = leave.indexOf(p), roof = o.roof && p === out - 1;
      if (b.fresh && !isOut && p < k) { Track(at(`[data-pump="${p}"]`), { ...q, y: q.y - 90 }).wait(260 + p * 70).fly(q, 300, 0).land().run(); return; }
      if (tidy && p < b.out) m.fly(p < k ? o.slot(p) : OFF, 270, 18, -20);
      if (turn >= 0) {
        const lands = sweep ? passes(q.x) : tidy + 520 + turn * beat, over = p >= k;
        m.wait(Math.max(m.now(), lands - 460 - (over ? 420 : 0)));
        // No place for it in the depot: it lands beyond the line, and the line lights up.
        if (over) { const s = o.slot(p); if (s.x < OFF.x) { m.fly(s, 200, 16); flash(m.now(), 190); appear(at(`[data-ghost="${p}"]`), m.now()); m.shake(190); } }
        m.fly(q, 460, 38, 26);
        settle(p, m.now());
        m.land();
        if (roof) { appear(at(`[data-exact="${o.gaps[p]}"]`), m.now()); m.shake(420); }
      } else if (gone(was, q)) {
        if (isOut) { m.wait(140).fly(q, 360, 0, q.x < was.x ? -7 : 7); appear(at(`[data-place="${p}"]`), m.now()); } // makes room
        else { m.wait(p * 35).fly(q, 400, 26, -24).land(); }
        end = Math.max(end, m.now());
      } else if (p >= out && p >= k && !b.pose[p]) m.shake(300);
      if (act === 'ready' && p === o.cur) m.fly({ ...q, y: q.y - 12 }, 170, 0).fly(q, 170, 0).land();
      if (act === 'count' && isOut) m.wait(p * Math.min(90, 700 / out)).fly(q, 260, 11).land();
      if (act === 'cheer' && isOut) m.wait(end + 60 + p * Math.min(70, 500 / out)).fly(q, 280, 11).land();
      if (act === 'party' && isOut) { hop(body(`[data-pump="${p}"]`), passes(q.x), 10); hop(body(`[data-pump="${p}"]`), here + 80 + p * 50, 7); }
      if (act === 'shrug' && p >= k) { m.wait(Math.max(here, m.now())).shake(420); }
      m.run();
    });
    o.leaving.forEach(p => {
      if (!b.pose[p] || b.pose[p].x >= OFF.x) return;
      const n = at(`[data-pump="${p}"]`), m = Track(n, b.pose[p]).wait((p - k) * 30).fly(OFF, 420, 30, 24);
      show(n, [{ opacity: 1 }, { opacity: 1 }], { duration: m.now() });
      m.run();
    });
    // It lands: the next ones give way a little, the car nods, and what was waiting for it appears.
    function settle(p, t) {
      const g = o.gaps[p];
      end = Math.max(end, t + 170);
      appear(at(`[data-place="${p}"]`), t);
      o.gaps.forEach((h, q) => { if (h === g && q < p) show(body(`[data-pump="${q}"]`), [{ transform: 'scale(1,1)' }, { transform: 'scale(1.05,.92)' }, { transform: 'scale(1,1)' }], { duration: 190, delay: t, fill: 'none' }); });
      if (!sweep) hop(face, t, 5);
      const number = at(`[data-many="${g}"]`), was = at(`[data-was="${g}"]`);
      if (was) { appear(number, t); show(was, [{ opacity: 1 }, { opacity: 1 }], { duration: t, fill: 'none' }); }
    }
    if (o.reason && !b.reason) appear(at('[data-reason]'), end);
    if (act === 'shrug') { const t = Math.max(here, end); flash(t, 420); car.wait(t).shake(420); }
    if (act === 'cheer') { hop(face, Math.max(here, end) + 60, 9); hop(face, Math.max(here, end) + 420, 6); }
    if (act === 'honk') { hop(face, here, 7); hop(face, here + 260, 4); }
    if (act === 'party') { hop(face, here + 60, 11); hop(face, here + 420, 7); }
    car.run();

    // The tape is pulled out from the left station; a stick that was there before only changes or moves.
    o.tapes.forEach((t, i) => {
      const node = at(`[data-tape="${t.id}"]`), was = b.tapes.get(t.id), begin = was || sweep ? 0 : here * 0.7 + i * (o.pull || 0);
      const pull = f => show(node.querySelector('.gr-strip'), [{ transform: `scaleX(${f})` }, { transform: 'scaleX(1)' }], { duration: 340, delay: begin, easing: 'ease-out' });
      if (was) { if (Math.abs(was.w - t.w) > 0.5) pull(was.w / t.w); if (Math.abs(was.x - t.x) > 0.5) show(node, [{ transform: tr(was.x, was.y) }, { transform: tr(t.x, t.y) }], { duration: 380, easing: 'ease-in-out' }); }
      else { pull(0.02); node.querySelectorAll('.gr-say').forEach(n => appear(n, begin + 260)); }
      if (t.walk) show(node, [...Array.from({ length: t.walk }, (_, j) => ({ transform: tr(t.x + j * t.w, t.y) })), { transform: tr(t.x, t.y) }], { duration: long || 600, delay: start, easing: 'ease-in-out', fill: 'none' });
      if (t.tone === 'bad' && (!was || was.tone !== 'bad')) show(node.querySelector('.gr-strip'), [0, 5, -5, 4, -4, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 380, delay: begin + 340, fill: 'none' });
    });
    if (o.flag !== undefined) {
      const m = Track(at('[data-flag]'), b.flag || { x: 28, y: ROAD - 120 });
      if (gone(b.flag, o.flag)) m.wait(o.flag.x > 30 ? here * 0.7 + 340 : 0).fly(o.flag, 420, 46, 0).land();
      m.run();
    }
    o.cards.forEach((c, i) => {
      const was = b.cards.get(c.id), node = at(`[data-card="${c.id}"]`), from = was || c.from, m = Track(node, from || { x: c.x, y: c.y - 40 });
      if (!from) { m.wait(i * 80).fly(c, 300, 0).land(); if (!b.fresh) show(node, [{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: i * 80 }); }
      else if (gone(from, c)) m.wait(was && c.from ? 0 : was ? 120 : end).fly(c, was && Math.abs(was.y - c.y) < 2 ? 380 : 520, was && Math.abs(was.y - c.y) < 2 ? 0 : 24).land();
      m.run();
    });
    if (act === 'party') Sprites.confetti(at('.gr'), { x: AX, y: -18, w: AW, h: 400, delay: here * 0.6 });
  }

  // arr under its stations and howMany under its gaps. The numbers of howMany belong to the scene, which shows
  // them when a station lands. tags: [[name, 'arr' | 'many', index, colour], ...], tone: { 'many2': colour name }
  function arrays({ arr, many, tags = [], tone = {} }) {
    const X = scale(arr), names = new Map(), at = (row, j) => row === 'arr' ? X(arr[j]) : (X(arr[j]) + X(arr[j + 1])) / 2, top = row => row === 'arr' ? ARR : MANY;
    const cell = (row, j) => `<rect x="${at(row, j) - 22}" y="${top(row)}" width="44" height="${CELL}" rx="6" style="fill:var(--${tone[row + j] ? `bg-${tone[row + j]}` : 'surface-2'});stroke:var(--${tone[row + j] ? `border-${tone[row + j]}` : 'border-strong'})"/>` + T(at(row, j), top(row) + 43, `[${j}]`, '', 11);
    let g = T(10, ARR + 20, 'arr', '', 12, 0, 'start') + arr.map((v, j) => cell('arr', j) + T(X(v), ARR + 20, v, 'var(--text-primary)', 15, 1)).join('');
    if (many) g += T(10, MANY + 20, 'howMany', '', 12, 0, 'start') + many.map((_, j) => cell('many', j)).join('');
    // Two names for one cell share a line.
    for (const [t, row, j, color] of tags) { const same = names.get(row + j); names.set(row + j, same ? { ...same, t: `${same.t}, ${t}` } : { t, row, j, color }); }
    for (const { t, row, j, color } of names.values()) { const x = at(row, j), y = top(row) + 48; g += `<path d="M${x - 4} ${y + 5}h8l-4 -6z" style="fill:${color}"/>` + T(x, y + 16, t, color, 12, 1); }
    return g;
  }

  const answer = t => { const w = t.length * 7.8 + 20; return `<rect data-answer x="${666 - w}" y="26" width="${w}" height="26" rx="6" style="fill:var(--bg-success);stroke:var(--border-success)"/>` + T(666 - w / 2, 44, t, 'var(--text-success)', 13, 1); };

  // Observe view of the greedy pages. Steps: { gaps: the new stations so far, k: gap that got the last one, line: true when the gaps stand in line }.
  function greedy({ arr, k }) {
    const between = i => `${arr[i]} to ${arr[i + 1]}`, split = (c, p) => c ? `${c + 1} pieces of ${fmt(p)}` : `1 piece of ${fmt(p)}`, tally = gaps => arr.slice(1).map((_, i) => gaps.filter(g => g === i).length);
    const order = (part, line) => { const list = part.map((_, i) => i); return line ? list.sort((a, b) => part[b] - part[a] || b - a) : list; };
    function draw(s) {
      const used = s.gaps.length, gaps = s.gaps.slice(0, k), part = pieces(arr, tally(gaps)), top = Math.max(...part), line = order(part, s.line), w = AW / part.length, first = !V.cur && V.picked === undefined;
      const v = scene({ arr, k, gaps, extra: used - gaps.length, reason: used > k ? `${used} > ${k}` : undefined, places: true, values: true, legend: true, flag: line.find(i => part[i] === top), car: s.end ? { end: true } : { gap: s.k }, act: first ? 'drop' : used > k ? 'shrug' : s.end ? 'party' : undefined,
        tapes: part.map((p, i) => ({ id: i, gap: i, len: p, text: fmt(p), tone: p === top ? 'long' : '' })), note: [`longest piece ${fmt(top)}`, AMB],
        cards: line.map((i, q) => ({ id: `c${i}`, x: AX + w * (q + 0.5), y: 313, w: w - 4, h: 44, k: i, aria: `Build a station between ${arr[i]} and ${arr[i + 1]}`, lines: [[between(i), 14, 1], [split(tally(gaps)[i], part[i]), 11]], tone: part[i] === top ? 'warning' : '', mark: s.k === i ? 'var(--text-accent)' : undefined })) });
      v.svg += T(10, 317, s.line ? 'line' : 'gap', '', 12, 0, 'start') + (s.line ? T(AX + w / 2, 351, '↑ front of the line', AMB, 12, 1) : '') + T(s.line ? AX + w * 1.9 : AX + AW / 2, 351, 'click a gap to build the next station there', 'var(--text-muted)', 12);
      return { ...v, height: 372 };
    }
    // The reader builds one station after another, on top of those of the step: compare the longest piece before and after the last one.
    function probe(i) {
      const was = [...V.steps[V.cur].gaps, ...V.picks.slice(0, -1)].slice(0, k), gaps = [...was, i], best = Math.max(...V.steps.map(s => s.gaps.length === k ? 1 / Math.max(...pieces(arr, tally(s.gaps))) : 0)), c = tally(gaps), old = pieces(arr, tally(was)), now = pieces(arr, c), a = Math.max(...old), b = Math.max(...now), other = now.findIndex(p => p === b);
      return { gaps, end: false, msg: gaps.length > k ? `That would be station number ${gaps.length}, and we only have ${k}. It has no place. Press the reset button to start again.`
        : `The next station goes between ${arr[i]} and ${arr[i + 1]}: ${c[i] === 1 ? '1 station cuts' : `${c[i]} stations cut`} that gap into ${split(c[i], now[i])}. ` + (b < a ? `The longest piece drops from ${fmt(a)} to ${fmt(b)}. That helps.` : old[i] === a ? `The longest piece is still ${fmt(a)}, because the gap ${between(other)} has one just as long. Both need a station.` : `The longest piece is still ${fmt(a)}, in the gap ${between(other)}. This station does not help. ${gaps.length < k ? 'Try another gap.' : ''}`)
        + (gaps.length < k ? '' : 1 / b >= best - 1e-9 ? ` All ${k} are built, and ${fmt(b)} is as short as it gets.` : ` All ${k} are built, but there is a better plan: ${fmt(1 / best)}.`) };
    }
    const each = s => { const c = tally(s.gaps.slice(0, k)); return V.pill(`gap ${between(s.k)}: ${fmt(arr[s.k + 1] - arr[s.k])}`) + '<i>/</i>' + V.pill(`${c[s.k]} new + 1`, 'p') + '<i>=</i>' + V.pill(`${fmt(pieces(arr, c)[s.k])} each`, 'a'); };
    return {
      draw, probe,
      cond: s => s.k === undefined ? '<i>pieces in a gap: one more than the new stations in it, all equally long</i>' : each(s),
      vars: s => [['new stations', s.gaps.length], ['k', k], ['longest piece', fmt(Math.max(...pieces(arr, tally(s.gaps.slice(0, k)))))]],
      task: `${arr.length} gas stations stand on a road, at ${gasRoad.and(arr)}. We may build k = ${k} new ones anywhere on it, also at a place like 4.5. The longest piece of road between two neighbouring stations should be as short as possible. How short can it get? Click a gap to build a station there, or press Next for a guided tour.`,
    };
  }
  return { scene, arrays, answer, greedy };
}
Object.assign(gasRoad, {
  ROAD: { arr: [1, 13, 17, 23], k: 5 }, EX1: { arr: [1, 2, 3, 4, 5], k: 4 }, EX2: { arr: [2, 12], k: 4 },
  // At most `digits` decimals, without zeros at the end.
  fmt: (v, digits = 2) => v === undefined ? undefined : String(+v.toFixed(digits)),
  and: list => list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`,
  sum: list => list.reduce((a, b) => a + b, 0),
  // Length of the equal pieces in every gap, with count[i] new stations in gap i.
  pieces: (arr, count) => arr.slice(1).map((v, i) => (v - arr[i]) / (count[i] + 1)),
});
