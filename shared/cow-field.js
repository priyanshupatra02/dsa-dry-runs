// The field of the aggressive cows problem as an animated scene, used by both of its pages. Load in <head>
// after observe.js, sprites.js, track.js and tape.js, and call it with the page's V: const F = cowField(V).
//
// The cows wait in a pen and jump into the stalls, which stand on a line drawn to scale. The yellow stick is
// the gap that is tested: it lies behind the last cow, and a stall above it is too close.
//
//   scene({ nums, k, cows, trying, tried, tapes, deal, act, note, zone }) returns { svg, play } for draw():
//     cows     places taken so far, in order. Those after the k-th are drawn faint
//     trying   place where the next cow stands and does not fit
//     tried    { place: { text, by } }  red outline with the reason; by: number of the cow that tried it
//     tapes    [{ id, at: place, len, text, tone, drop }]  see tape.js; drop: a line down from its end
//     deal     send out all cows in this one step, each past the stalls it tried
//     act      an extra move: 'drop' (stalls and cows fall into place), 'wave' (stalls), 'moo' (waiting cows),
//              'count' (placed cows, one by one), 'cheer', 'shrug', 'party'
//   F.dry(step, row, name)            the drawing of the dry run: scene, V.row of gaps, and the array, whose numbers fly when it is sorted
//   F.watch                           the Observe view of both pages; only the last observation differs
//   cowField.deal(places, gap, most)  { cows, tried } as canCowsPlaced puts them, for sorted places
//
// The svg always holds the finished step. The scene is a data-own layer: shared/motion.js skips it.
function cowField(V) {
  const { text: T, AX, AW, AMB } = V, { tr, show, appear, hop } = Track, { deal, MAIN } = cowField, { and } = Observe;
  const SLOT = 44, PEN = 62, STICK = 100, GROUND = 200, X0 = 78, X1 = 640, SIZE = 26, FEET = SIZE * 0.52, OFF = { x: 720, y: GROUND };
  let last = null, cells = null;

  const cow = (p, pose, mood, shown) => `<g data-cow="${p}" style="transform:${tr(pose.x, pose.y)};opacity:${shown}"><g class="tk-squash"><g class="tk-turn"><g transform="translate(0 ${-FEET})">${Sprites.actor('🐮', mood, SIZE)}</g></g></g></g>`;
  // A stall around (0, 0), the ground in its middle.
  const stall = (v, x) => `<g data-stall="${v}" style="transform:${tr(x, GROUND)}"><g class="tk-squash"><rect x="-19" y="-40" width="38" height="40" fill="#5B3A22" opacity=".5"/><path d="M-19 -26h38M-19 -13h38" stroke="#3D2614" stroke-width="1" opacity=".6"/><rect x="-21" y="-42" width="4" height="42" fill="#A9774B"/><rect x="17" y="-42" width="4" height="42" fill="#A9774B"/><path d="M-26 -41L0 -54L26 -41z" fill="#C0564A" stroke="#7E2F27" stroke-linejoin="round"/></g></g>`;

  function scene(o) {
    const { nums, k, cows = [], trying, tried = {}, tapes = [], act } = o, lo = Math.min(...nums), hi = Math.max(...nums), X = v => X0 + (v - lo) / (hi - lo) * (X1 - X0);
    const slot = p => p < k ? { x: AX + SLOT * (p + 0.5), y: PEN } : OFF, next = trying !== undefined && cows.length < k ? cows.length : -1;
    const pose = Array.from({ length: Math.max(k, cows.length) }, (_, p) => p < cows.length ? { x: X(cows[p]), y: GROUND } : p === next ? { x: X(trying), y: GROUND } : slot(p));
    const key = [...nums].sort((a, b) => a - b).join(), before = last && last.key === key && act !== 'drop' ? last : { fresh: true, pose: [], out: 0, tapes: new Map(), tried: {} };
    const leaving = Array.from({ length: Math.max(0, before.pose.length - pose.length) }, (_, i) => pose.length + i);
    const mood = p => act === 'party' || act === 'cheer' && p < cows.length ? 'happy' : p === next || act === 'shrug' ? 'sad' : '';

    let g = T(10, 48, 'pen', '', 12, 0, 'start') + (o.note ? T(AX + AW, 12, o.note[0], o.note[1], 12, 1, 'end') : '');
    g += `<path d="${Array.from({ length: k * 2 + 1 }, (_, i) => `M${AX + i * SLOT / 2} ${PEN + 2}v-24`).join('')}" stroke="#A9774B" stroke-width="4" stroke-linecap="round"/><path d="M${AX - 4} ${PEN - 16}h${SLOT * k + 8}M${AX - 4} ${PEN - 5}h${SLOT * k + 8}" stroke="#C99A6B" stroke-width="3" stroke-linecap="round"/>`
      + `<g data-k-label>${T(AX + SLOT * k + 14, PEN - 6, `k = ${k} cows`, 'var(--text-pro)', 12, 1, 'start')}</g>`;
    g += T(10, GROUND + 26, 'stalls', '', 12, 0, 'start') + `<rect x="${X0 - 28}" y="${GROUND}" width="${X1 - X0 + 56}" height="11" rx="4" fill="#5DA24F"/><rect x="${X0 - 28}" y="${GROUND}" width="${X1 - X0 + 56}" height="4" rx="2" fill="#86C46F"/>`;
    // Ground that is too close to the last cow.
    for (const t of tapes) {
      Object.assign(t, { x: X(t.at), y: STICK, w: Math.min(X(t.at + t.len), 672) - X(t.at) });
      t.down = t.drop && t.w > 24 && X(t.at + t.len) < 672 ? GROUND - STICK : 0;
      if (t.drop) g += `<rect data-zone x="${t.x}" y="${GROUND}" width="${Math.min(t.w, X1 + 28 - t.x)}" height="11" style="fill:var(--text-danger);opacity:.45"/>`;
    }
    for (const v of nums) g += stall(v, X(v)) + T(X(v), GROUND + 26, v, cows.includes(v) ? 'var(--text-success)' : tried[v] ? 'var(--text-danger)' : 'var(--text-primary)', 13, 1);
    for (const v in tried) g += `<g data-tried="${v}"><rect x="${X(+v) - 23}" y="${GROUND - 44}" width="46" height="44" rx="4" style="fill:var(--bg-danger);fill-opacity:.35;stroke:var(--text-danger);stroke-width:1.5;stroke-dasharray:4 3"/>${T(X(+v), GROUND - 60, tried[v].text, 'var(--text-danger)', 11, 1)}</g>`;
    g += tapes.map(t => Tape.draw(V, t)).join('');
    g += pose.map((q, p) => cow(p, q, mood(p), p < k ? 1 : 0.5)).join('') + leaving.map(p => cow(p, OFF, '', 0)).join('');

    last = { key, pose, out: cows.length, tried, tapes: new Map(tapes.map(t => [t.id, t])) };
    return { svg: `<g data-own class="cf" style="pointer-events:none">${g}</g>`, play: svg => play(svg, { ...o, nums, k, cows, tried, tapes, act, before, pose, slot, X, next, leaving }) };
  }

  const gone = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > 1;

  function play(svg, o) {
    const { before: b, act, k, cows, pose, slot, tried, X } = o, at = q => svg.querySelector(q), body = q => at(`${q} .tk-squash`);
    const order = [...o.nums].sort((x, y) => x - y), beat = Math.min(110, 640 / order.length);
    order.forEach((v, j) => {
      const q = { x: X(v), y: GROUND };
      if (b.fresh) Track(at(`[data-stall="${v}"]`), { ...q, y: q.y - 180 }).wait(j * beat).fly(q, 330, 0).land().run();
      else if (act === 'wave') hop(body(`[data-stall="${v}"]`), j * beat, 9);
    });

    // Cows that were out return to the pen first when a new gap is dealt.
    const back = o.deal && b.out ? 380 : 0, reveal = (v, t) => appear(at(`[data-tried="${v}"]`), t);
    const flash = (t, ms = 260) => svg.querySelectorAll('[data-tape] path.tp-say').forEach(n => show(n, [{ stroke: 'var(--text-danger)', strokeWidth: 4 }, { stroke: 'var(--text-danger)', strokeWidth: 4 }], { duration: ms, delay: t, fill: 'none' }));
    let clock = back + 120, end = 0;
    pose.forEach((q, p) => {
      const was = b.pose[p] || slot(p), node = at(`[data-cow="${p}"]`), m = Track(node, was);
      let here = was.x;
      const go = (to, ms = 380) => { const dx = to.x - here; here = to.x; m.fly(to, ms, 30 + Math.min(34, Math.abs(dx) * 0.12), dx < 0 ? -14 : 14).land(); };
      if (b.fresh && p < k) { const s = slot(p); Track(node, { ...q, x: s.x, y: s.y - 90 }).wait(300 + p * 80).fly(s, 300, 0).land().run(); if (!gone(q, s)) return; m.wait(700); }
      if (o.deal) {
        if (gone(was, slot(p))) go(slot(p), 340);
        const mine = Object.keys(tried).filter(v => tried[v].by === p).map(Number);
        if (p < cows.length || mine.length) {
          m.wait(Math.max(m.now(), clock));
          for (const v of mine) { go({ x: X(v), y: GROUND }, 300); reveal(v, m.now() - 100); flash(m.now() - 100); m.shake(200); }
          go(q, 340);
          clock = m.now() - 170;
          if (p) hop(body(`[data-cow="${p - 1}"]`), m.now(), 5);
        }
      } else if (gone(was, q)) {
        m.wait(p < cows.length || p === o.next ? 0 : p * 45);
        go(q);
        if (p === o.next) { flash(m.now() - 100); reveal(o.trying, m.now() - 100); m.shake(320); }
        else if (p && p === cows.length - 1) hop(body(`[data-cow="${p - 1}"]`), m.now(), 5);
      } else if (p === o.next && !b.tried[o.trying]) { reveal(o.trying, 60); flash(60); m.shake(320); }
      end = Math.max(end, m.now());
      m.run();
    });
    // No cow is left to try this stall.
    if (!o.deal && o.next < 0) for (const v in tried) if (!b.tried[v]) reveal(v, 200);
    o.leaving.forEach(p => {
      if (!b.pose[p]) return;
      const n = at(`[data-cow="${p}"]`), m = Track(n, b.pose[p]).fly(OFF, 420, 30, 16);
      show(n, [{ opacity: 0.5 }, { opacity: 0.5 }], { duration: m.now() });
      m.run();
    });
    const jumps = (list, high) => list.forEach((p, i) => hop(body(`[data-cow="${p}"]`), end + 60 + i * Math.min(90, 700 / list.length), high)), all = pose.map((_, p) => p);
    if (act === 'moo') jumps(all.filter(p => p >= cows.length), 8);
    if (act === 'count' || act === 'cheer') jumps(all.filter(p => p < cows.length), 9);
    if (act === 'shrug') {
      all.filter(p => p >= cows.length).forEach(p => show(body(`[data-cow="${p}"]`), [0, 5, -5, 4, -4, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 420, delay: end, fill: 'none' }));
      show(at('[data-k-label] text'), [{ fill: 'var(--text-danger)' }, { fill: 'var(--text-danger)' }], { duration: 520, delay: end, fill: 'none' });
    }
    if (act === 'party') { jumps(all, 11); jumps(all, 7); Sprites.confetti(at('.cf'), { x: AX, y: -18, w: AW, h: 400, delay: end * 0.7 }); }
    // The stick is laid down once the cow in front of it stands.
    const before = o.deal ? end - 200 : 0;
    o.tapes.forEach((t, i) => Tape.play(at(`[data-tape="${t.id}"]`), t, b.tapes.get(t.id), b.tapes.get(t.id) && !o.deal ? Math.max(0, end - 150) : before + i * 90));
  }

  // tags: [[name, index, colour], ...], tone: index => colour name
  function array({ nums, y, tone = () => '', tags = [] }) {
    const W = 58, x = j => AX + 24 + j * W, was = cells && nums.every(v => cells.has(v)) ? cells : null;
    let g = T(10, y + 21, 'nums', '', 12, 0, 'start') + nums.map((v, j) => {
      const c = tone(j);
      return `<g data-num="${v}" style="transform:${tr(x(j), y)}"><g class="tk-squash"><rect x="-23" y="0" width="46" height="32" rx="6" style="fill:var(--${c ? `bg-${c}` : 'surface-2'});stroke:var(--${c ? `border-${c}` : 'border-strong'})"/>${T(0, 21, v, 'var(--text-primary)', 15, 1)}</g></g>` + T(x(j), y + 46, `[${j}]`, 'var(--text-muted)', 11);
    }).join('');
    const names = new Map();
    for (const [t, j, c] of tags) if (j >= 0 && j < nums.length) names.set(j, names.has(j) ? [`${names.get(j)[0]}, ${t}`, c] : [t, c]);
    for (const [j, [t, c]] of names) g += `<path d="M${x(j) - 4} ${y + 58}h8l-4 -6z" style="fill:${c}"/>` + T(x(j), y + 70, t, c, 12, 1);
    cells = new Map(nums.map((v, j) => [v, x(j)]));
    return { svg: `<g data-own>${g}</g>`, play: svg => nums.forEach((v, j) => {
      const from = was && was.get(v), node = svg.querySelector(`[data-num="${v}"]`), end = { x: x(j), y };
      if (!was) Track(node, { ...end, y: y - 40 }).wait(j * 60).fly(end, 280, 0).land().run();
      else if (Math.abs(from - end.x) > 1) Track(node, { x: from, y }).fly(end, 620, from < end.x ? 34 : -26, 0).land().run();
    }) };
  }

  // The dry run of both pages: field, row of gaps and array. Step: { nums, K: cows to place, gap: max_gap, cows, tried, trying, i,
  // tapes, res }. row: what differs in V.row; name: what the page calls the gap.
  function dry(s, row, name) {
    const { nums, K, gap, cows = [], tried = {}, i, cnt } = s, sorted = [...nums].sort((a, b) => a - b), values = Array.from({ length: sorted[sorted.length - 1] - sorted[0] }, (_, j) => j + 1);
    const v = scene({ ...s, k: K, tapes: s.tapes || (s.done ? between(cows, 'good') : cows.length && gap ? [stick(cows[cows.length - 1], gap, `${name} =`)] : []),
      note: s.done || cnt === undefined ? undefined : [`cowsCount = ${cnt}`, cnt >= K ? 'var(--text-success)' : AMB] });
    const a = array({ nums, y: 392, tone: j => cows.includes(nums[j]) ? 'success' : tried[nums[j]] ? 'danger' : j === i ? 'accent' : '', tags: [['i', i, 'var(--text-accent)'], ['last cow', !s.done && cnt !== undefined ? nums.indexOf(cows[cows.length - 1]) : -1, 'var(--text-success)']] });
    return { svg: v.svg + V.row(s, { label: 'gap', sub: 'cows', values, val: g => deal(sorted, g).cows.length, unit: ' fit', flip: true, good: () => true, words: ['too wide', 'works'], legend: [['success', `${K} cows fit`], ['danger', 'too wide'], ['', 'not known yet']], ...row })
      + a.svg + (s.done ? answer(`closest two: ${s.res} apart`) : ''), height: 474, play: svg => { v.play(svg); a.play(svg); } };
  }

  const answer = t => { const w = t.length * 7.8 + 20; return `<rect data-answer x="${666 - w}" y="26" width="${w}" height="26" rx="6" style="fill:var(--bg-success);stroke:var(--border-success)"/>` + T(666 - w / 2, 44, t, 'var(--text-success)', 13, 1); };
  // Tapes from cow to cow, the shortest marked.
  const between = (cows, tone) => { const d = cows.slice(1).map((v, i) => v - cows[i]), least = Math.min(...d); return d.map((v, i) => ({ id: `d${i}`, at: cows[i], len: v, text: String(v), tone: v === least ? tone : '' })); };
  const stick = (at, gap, name = 'gap') => ({ id: 'gap', at, len: gap, text: `${name} ${gap}`, tone: 'long', drop: true });

  // Observe view. Steps: { k: gap that is tried, cows: places instead of the ones the gap gives }.
  const { k } = MAIN, places = [...MAIN.nums].sort((a, b) => a - b), GAPS = Array.from({ length: places[places.length - 1] - places[0] }, (_, i) => i + 1);
  const count = gap => deal(places, gap).cows.length, BEST = GAPS.filter(g => count(g) >= k).pop();
  const watch = {
    stick,
    task: `${places.length} stalls stand along a field, at ${and(places)}. ${k} cows 🐮 get one stall each. They are aggressive, so the two that stand closest together should be as far apart as possible. How far can that be? Click a gap in the bottom row to test it, or press Next for a guided tour.`,
    count, BEST,
    draw(s) {
      const x = s.k, d = x ? deal(places, x, k) : { cows: s.cows || [], tried: {} }, all = d.cows.length === k, bad = x && !all, first = !V.cur && V.picked === undefined, party = s.end && V.picked === undefined;
      const v = scene({ nums: places, k, ...d, deal: !first, act: first ? 'drop' : party ? 'party' : bad ? 'shrug' : all ? x ? 'cheer' : undefined : undefined,
        tapes: all ? between(d.cows, x ? party ? 'good' : 'long' : 'bad') : x ? [stick(d.cows[d.cows.length - 1], x)] : [],
        note: all ? [`closest two: ${Math.min(...d.cows.slice(1).map((c, i) => c - d.cows[i]))} apart`, x ? 'var(--text-success)' : 'var(--text-danger)'] : bad ? [`gap ${x}: only ${d.cows.length} of ${k} cows fit`, 'var(--text-danger)'] : undefined });
      return { ...v, svg: v.svg + V.row(s, { label: 'gap', sub: 'cows', values: GAPS, val: count, unit: ' fit', flip: true, good: g => count(g) >= k, words: ['too wide', `room for ${k} cows`], hint: 'click a gap to test it', aria: g => `Test gap ${g}`, legend: [['success', `${k} cows fit`], ['danger', 'too wide'], ['', 'not known yet']] }) };
    },
    probe(g) {
      const { cows } = deal(places, g, k), left = k - cows.length;
      return { cows: undefined, end: false, msg: left ? `Gap ${g}: cows at ${and(cows)}. The other ${left === 1 ? 'one finds' : `${left} find`} no stall that is far enough away. Too wide, try a smaller gap.`
        : `Gap ${g}: cows at ${and(cows)}. All ${k} have a stall. ` + (g === BEST ? `A gap of ${g + 1} only fits ${count(g + 1)}, so nothing wider works.` : 'Is there a wider gap that works too?') };
    },
    cond(s) {
      if (!s.k) return '<i>a gap works when every cow gets a stall at least that far from the last one</i>';
      const c = count(s.k);
      return V.pill(`gap ${s.k}: room for ${c} cow${c === 1 ? '' : 's'}`, 'a') + '<i>&gt;=</i>' + V.pill(`k = ${k}`, 'p') + '<i>→</i>' + V.pill(c >= k ? 'true: works' : 'false: too wide', c >= k ? 't' : 'd');
    },
    vars: s => [['gap', s.k], ['cows that fit', s.k && count(s.k)], ['k', k]],
    // The guided tour up to the last observation, which belongs to the page.
    tour() {
      const S = [], O = (x, msg, y) => S.push({ k: x, lines: [], msg, known: S.length ? S[S.length - 1].known : 0, ...y });
      O(undefined, watch.task);
      O(undefined, 'Put the cows at 0, 3, 4 and 10. The ones at 3 and 4 stand side by side and quarrel. The distance of 6 to the last cow doesn\'t help them. Observation 1: only the closest two cows count.', { cows: [0, 3, 4, 10], known: 1, now: 0 });
      O(2, 'Turn the question around: ask for a gap of at least 2. The first cow takes the first stall. Each next cow takes the first stall that is far enough away: 3, then not 4 (only 1 away) but 7, then 9. Standing further left never hurts, it leaves more room for the others. Observation 2: for a fixed gap, one walk along the stalls gives the answer.', { known: 2, now: 1 });
      O(5, 'Now ask for 5. The second cow walks past 3 and 4 to 7. For the third, 9 and 10 are too close, so two cows are left in the pen. A gap of 5 is too wide.');
      O(undefined, `Fill in the whole row: ${GAPS.map(count).join(', ')}. The number never goes up again, because cows that are 5 apart are also 4 apart. Observation 3: 1 to ${BEST} have room for ${k} cows, everything from ${BEST + 1} on is too wide. There is one flip, and the last gap before it is the answer.`, { known: 3, now: 2, all: true });
      return { S, O };
    },
  };
  return { dry, watch };
}
Object.assign(cowField, {
  MAIN: { nums: [0, 3, 4, 7, 10, 9], k: 4 }, EX2: { nums: [4, 2, 1, 3, 6], k: 2 }, TURN: { nums: [10, 1, 2, 7, 5], k: 3 },
  OBS: [
    { t: 'Only the closest two count', d: 'The answer is the smallest distance between two neighbouring cows. Wide gaps elsewhere don\'t help.' },
    { t: 'A gap is easy to test', d: 'First cow in the first stall, each next cow in the first stall that is far enough away. Did all cows get one?' },
    { t: 'The row flips only once', d: 'A wider gap never fits more cows: enough room first, then too little from there on.' },
  ],
  deal(places, gap, most = Infinity) {
    const cows = [places[0]], tried = {};
    for (const v of places.slice(1)) {
      if (cows.length >= most) break;
      const d = v - cows[cows.length - 1];
      if (d >= gap) cows.push(v); else tried[v] = { text: `${d} < ${gap}`.replace('<', '&lt;'), by: cows.length };
    }
    return { cows, tried };
  },
});
