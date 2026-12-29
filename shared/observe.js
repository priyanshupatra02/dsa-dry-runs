// Pages with an Observe view, where the reader tries candidate answers and collects four observations,
// followed by a line-by-line dry run. Load in <head> with observe.css.
//
//   const V = Observe.create({
//     prefix: 'ko',              // ids are ko-svg, ko-msg, ...; the root is <div class="ob" data-prefix="ko">
//     code: '...',               // C++ exactly as given; comment lines are never highlighted
//     observations: [{ t, d }],  // leave out on a page without an Observe view. Four cards; a step with known: n has unlocked the first n, now: i marks card i
//     views: [{ key, tab, build, pace }], // the first is Observe; the others get #key in the URL
//     probe: (v, found, known) => step fields for a candidate the reader clicked; found counts the cards
//                                 unlocked so far, known those of the step on screen. V.picks lists all clicks since the step was opened
//     draw: s => ({ svg, actor }),  // the page's drawing; build it from V.text, V.piles, V.slots, V.legend and V.row.
//                                 // Instead of an actor it may return play: svg => void, which animates a data-own layer of its own
//     height: 372,              // height of the drawing, when it needs more room; draw may return its own, for a view of another height
//     cond: s => html,           // the test in pills, made with V.pill, or V.both([[text, ok], ...], yes, no) for &&
//     vars: s => [[label, value], ...],
//     skip: { text: 'Skip iteration', to: s => bool }, // a button that jumps to the next step for which `to` is true, not in Observe
//     bug: { edits, from: s => bool, show: (steps) => ({ trail, choice }) }, // a "With the bug / Fixed" switch (load shared/bug-switch.js first).
//                               // V.bug says which version runs; from: the step where the two part ways
//     table: { head: [text], rows: s => [[cell, or [cell, colour name]], ...], bad: i => bool }, // a history under the variables, not in Observe
//     result: 'nums',           // for a void function: the last step shows `nums = res` instead of `return res`
//   });
//   V.rerun(s => bool)           // the input changed: build the steps again and stay before the first step for which it holds
//   V.start();                   // opens the view named in the URL
//
// Step: { msg, lines, k: candidate being tried, known, now, all, cmp, low, high, ans, res, done, chk, exit, loop, bad: red message, luck: amber although the answer is right }.
// `lines` light up in the code panel. The Observe view has no code panel, so its steps don't need them.
// `loop` is a while condition with &&, in the form V.both takes.
// The return step lights up the candidate `hit` (a list when there are several), or `res` when the two are the same. A res of -1 or false means not found.
//
// Things and actors are named by emoji and drawn by shared/sprites.js.
// V.TOP is the baseline of a heading above the actor's head; the drawing starts a little above y = 0.
// Actor: { at: resting place, faces: [walking, acting, resting], stops: [{ at, take, into, show, slot }], grow, from, size, mirror, slide }.
// At each stop the emoji walks to `at`, the shapes with data-b in `take` fly to `into` (default: the
// actor), the ones in `show` pop up where they are, and the shape with data-h = `slot` appears. The svg always holds the finished step, so an
// animation that is cut short, skipped or switched off never leaves anything wrong on screen.
// `from` is where a new actor starts, `size` its font size, and mirror: [1, 1, 0] makes the first two faces look the other way.
// slide: [{ id, by: [dx, dy] }] moves shapes with data-b to their place, from where they were a step ago.
window.Observe = (() => {
  const AX = 54, AW = 612, AMB = '#BA7517', SLOT_Y = 172, ROW_Y = 262, ROW_H = 42, ROW_MAX = 25, SVG_H = 372, HEAD = 18;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  // Emoji only name a thing: shared/sprites.js has our own drawing for each of them.
  const drawn = t => window.Sprites && Sprites.has(t);
  const plain = (x, y, t, color, size, bold, anchor) => `<text x="${x}" y="${y}" text-anchor="${anchor || 'middle'}" style="fill:${color || 'var(--text-secondary)'};font-size:${size || 12}px;font-weight:${bold ? 500 : 400}">${t}</text>`;
  // The font is monospaced, so an emoji inside a label leaves a gap of two characters and its drawing goes there.
  const text = (x, y, t, color, size = 12, bold, anchor = 'middle') => {
    if (drawn(t)) return Sprites.object(t, x + (anchor === 'start' ? 0.6 : anchor === 'end' ? -0.6 : 0) * size, y, size);
    if (!window.Sprites || String(t).search(Sprites.known) < 0) return plain(x, y, t, color, size, bold, anchor);
    const found = [], line = String(t).replace(Sprites.known, e => (found.push(e), '\u0001')).replace(/\u0001/g, '\u00A0\u0001'), CH = size * 0.6;
    const from = x - (anchor === 'middle' ? 0.5 : anchor === 'end' ? 1 : 0) * line.length * CH;
    return plain(x, y, line.replace(/\u0001/g, '\u00A0'), color, size, bold, anchor) + [...line.matchAll(/\u0001/g)].map((m, i) => Sprites.object(found[i], from + m.index * CH, y, size)).join('');
  };
  const emoji = (x, y, t, size, id, opacity) => drawn(t) ? Sprites.object(t, x, y, size, id, opacity) : `<text${id === undefined ? '' : ` data-b="${id}"`} x="${x}" y="${y}" text-anchor="middle" style="transform-box:fill-box;transform-origin:50% 80%;font-size:${size}px;opacity:${opacity === undefined ? 1 : opacity}">${t}</text>`;
  const inline = html => window.Sprites ? Sprites.inline(html) : html;
  const pill = (t, c) => `<span class="${c || ''}">${t}</span>`;
  const tone = c => `fill:var(--bg-${c});stroke:var(--border-${c})`;
  // Colour key under a drawing: [[colour name, or '' for a plain cell, or css, text], ...].
  const legend = (list, x = AX, y = 358) => list.map(([c, t], i) => `<rect x="${x + i * 130}" y="${y}" width="10" height="10" rx="2" style="${c.includes(':') ? c : c ? tone(c) : 'fill:var(--surface-2);stroke:var(--border-strong)'}"/>` + text(x + 15 + i * 130, y + 9, t, '', 11, 0, 'start')).join('');

  // One slot per unit used, against the limit: { label, items: [text], limit, name, kind: i => colour, sum, sumColor, w }.
  function slots(o) {
    const used = o.items.length, count = Math.max(used, o.limit), w = Math.min(o.w || 34, AW / count), X = i => AX + i * w, y = SLOT_Y;
    let g = text(10, y - 10, o.label, '', 12, 0, 'start');
    for (let i = 0; i < count; i++) {
      const box = style => `<rect x="${X(i) + 1}" y="${y}" width="${w - 2}" height="24" rx="4" style="${style}"/>`;
      if (i < o.limit) g += box('fill:none;stroke:var(--border-strong);stroke-dasharray:3 3');
      if (i < used) g += `<g data-h="${i}"${i >= o.limit ? ' data-over' : ''}>${box(tone(o.kind(i)))}${w > 16 ? text(X(i) + w / 2, y + 16, o.items[i], `var(--text-${o.kind(i)})`, 11) : ''}</g>`;
    }
    g += `<line data-limit x1="${X(o.limit)}" y1="${y - 8}" x2="${X(o.limit)}" y2="${y + 32}" style="stroke:var(--text-pro);stroke-width:2"/>` + text(X(o.limit), y - 13, o.name, 'var(--text-pro)', 12, 1);
    if (o.sum) g += `<g data-sum>${text(AX, y + 44, o.sum, o.sumColor, 13, 1, 'start')}</g>`;
    return g;
  }

  // Cut a list into neighbouring groups, filling each one until the next number would go over the limit.
  function split(list, limit) {
    const groups = [];
    list.forEach((v, i) => {
      const g = groups[groups.length - 1];
      if (g && g.sum + v <= limit) { g.len++; g.sum += v; } else groups.push({ a: i, len: 1, sum: v });
    });
    return groups;
  }

  // A row of piles, one emoji per unit, with an outline around each group and one stop per pile:
  // { sizes, groups, limit, turn: group being made now, every: animate all groups, name: i => pile label, unit, size, max, paint: [emoji per group] }.
  // Units are taken away by the actor, or painted over when `paint` is given.
  function piles(o) {
    const count = o.sizes.length, U = Math.min(o.max || 28, (AW - 12 * (count - 1)) / o.sizes.reduce((a, b) => a + b)), start = [], owner = [], y = 52;
    o.sizes.reduce((x, c, i) => (start[i] = x) + c * U + 12, AX);
    const mid = i => start[i] + o.sizes[i] * U / 2;
    let svg = '';
    o.groups.forEach((g, j) => {
      const end = g.a + g.len - 1, x = start[g.a] - 5, w = start[end] + o.sizes[end] * U + 5 - x;
      for (let i = g.a; i <= end; i++) owner[i] = j;
      svg += `<rect x="${x}" y="${y}" width="${w}" height="50" rx="8" style="fill:none;stroke:${AMB};stroke-width:1.5"/>` + text(x + w / 2, y + 64, `${g.sum}/${o.limit}`, o.turn === j ? AMB : '', 11, o.turn === j);
    });
    const stops = [];
    o.sizes.forEach((c, i) => {
      const mine = owner[i] !== undefined, ids = [];
      for (let q = 0; q < c; q++) {
        const x = start[i] + q * U + U / 2;
        ids.push(`${i}-${q}`);
        if (o.paint) svg += emoji(x, y + 26, o.unit, U * o.size) + (mine ? emoji(x, y + 26, o.paint[owner[i] % o.paint.length], U * o.size, ids[q]) : '');
        else svg += emoji(x, y + 26, o.unit, U * o.size, ids[q], mine ? 0.22 : 1);
      }
      svg += text(mid(i), y + 43, o.name(i), 'var(--text-primary)', 11, 1);
      if (mine && (o.every || o.turn === owner[i])) stops.push({ at: [mid(i), 36], [o.paint ? 'show' : 'take']: ids, slot: owner[i + 1] === owner[i] ? undefined : owner[i] });
    });
    const last = o.groups[o.groups.length - 1];
    return { svg, stops, at: [mid(last ? last.a + last.len - 1 : 0), 36] };
  }

  function create(o) {
    const $ = name => document.getElementById(`${o.prefix}-${name}`), root = document.querySelector(`[data-prefix="${o.prefix}"]`), p = o.prefix, H = o.height || SVG_H;
    root.insertAdjacentHTML('beforeend', `<div class="ob-cases" id="${p}-cases" role="group" aria-label="View"${o.views.length < 2 ? ' style="display:none"' : ''}>${o.views.map(v => `<button data-view="${v.key}">${v.tab}</button>`).join('')}</div>
<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px">
<button id="${p}-reset" aria-label="Reset"><i class="ti ti-refresh" aria-hidden="true"></i></button>
<button id="${p}-prev"><i class="ti ti-arrow-left" aria-hidden="true"></i> Prev</button>
<button id="${p}-next">Next <i class="ti ti-arrow-right" aria-hidden="true"></i></button>
${o.skip ? `<button id="${p}-skip">${o.skip.text} <i class="ti ti-player-skip-forward" aria-hidden="true"></i></button>
` : ''}<button id="${p}-play"><i class="ti ti-player-play" aria-hidden="true"></i> Play</button>
<input type="range" id="${p}-slider" aria-label="Step" min="0" max="1" step="1" value="0" style="flex:1;min-width:120px">
<span id="${p}-count" style="font-size:13px;color:var(--text-secondary);min-width:80px;text-align:right">Step 1</span>
</div>
<div id="${p}-msg" style="background:var(--surface-2);border:0.5px solid var(--border);border-radius:12px;padding:10px 14px;margin-bottom:10px;min-height:92px;line-height:1.6">Loading</div>
<svg id="${p}-svg" class="ob-svg" viewBox="0 -${HEAD} 680 ${H + HEAD}" width="100%" style="display:block;margin-bottom:10px"></svg>
<div class="ob-cond" id="${p}-cond"></div>
<div class="ob-obs" id="${p}-obs" role="group" aria-label="Observations"></div>
<div style="display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:14px;align-items:start">
<div class="ob-code" id="${p}-code" style="border:0.5px solid var(--border);border-radius:12px;padding:8px 4px;overflow-x:auto"></div>
<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px" id="${p}-vars"></div>
</div>${o.table ? `<table class="ob-hist"><thead><tr>${o.table.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody id="${p}-hist"></tbody></table>` : ''}`);
    const svg = $('svg'), cards = $('obs'), slider = $('slider');

    // Code panel. Steps point at lines by their text, so blank lines and comments never shift them.
    const source = o.code.split('\n'), comment = [];
    let code = source;
    let inside = false;
    code.forEach((line, i) => {
      const t = line.trim();
      comment[i] = inside || t.startsWith('//') || t.startsWith('/*');
      if (t.startsWith('/*')) inside = true;
      if (t.includes('*/')) inside = false;
    });
    const line = (t, from) => {
      const i = code.findIndex((c, j) => j >= (from || 0) && !comment[j] && c.includes(t));
      if (i < 0) throw new Error('no line ' + t);
      return i;
    };
    const lineEls = code.map((t, i) => {
      const d = document.createElement('div');
      d.textContent = t || ' ';
      if (comment[i]) d.className = 'cm';
      return $('code').appendChild(d);
    });

    const sw = o.bug && BugSwitch.create({ before: $('msg'), onJump: i => { stop(); go(i); }, onSwitch: () => rerun(o.bug.from) });
    // The code panel in the version that runs, with an edge on the lines that differ.
    function paint() {
      code = sw.code(source, o.bug.edits);
      code.forEach((t, i) => { lineEls[i].textContent = t || ' '; });
      sw.mark(lineEls);
    }
    const name = () => {
      if (sw && !free()) sw.hash(sw.bug && view === o.views[1] ? '' : view.key);
      else history.replaceState(null, '', view === first ? location.pathname + location.search : '#' + view.key);
    };
    // Build the steps again, staying on this one while both runs agree up to there.
    function rerun(from) {
      stop();
      const at = Math.min(cur, steps.findIndex(from));
      if (sw) paint();
      steps = view.build();
      slider.max = steps.length - 1;
      name();
      go(Math.max(0, at));
    }
    if (sw) paint();

    let steps, view, cur = 0, timer = null, picked, picks = [], extra = 0, found = 0, still = false, spot = null, entering = false;
    const tried = new Set(), first = o.views[0], V = { text, emoji, pill, slots, piles, legend, row, both, line, start, rerun, TOP: -5, AX, AW, AMB };
    const free = () => !!o.observations && view === first;
    Object.defineProperties(V, { view: { get: () => view.key }, free: { get: free }, steps: { get: () => steps }, cur: { get: () => cur }, picked: { get: () => picked }, picks: { get: () => picks }, playing: { get: () => !!timer }, bug: { get: () => !!sw && sw.bug }, seen: { get: () => tested() }, tried: { get: () => tried } });

    // The candidates as cells: red is too small, green is good, plain is not known yet.
    // { label, sub, values, name: v => cell title (default v), val: v => number shown, unit, good: v => bool, words: [bad, good], hint, aria,
    //   tone: (v, known) => 'danger' | 'success' | '', note: (v, known) => text instead of the number, and tags: [[text, v, colour]]
    //   flip: true when the small values are the good ones; words stay [bad, good]
    //   when the row is not a low / high search, legend: other colours for the key than `words` }
    // Candidates tried so far, by the reader or by the steps up to this one.
    const tested = () => { const upto = steps.slice(0, cur + 1); return free() ? new Set([...tried, ...upto.map(q => q.k)]) : new Set(upto.filter(q => q.cmp).map(q => q.k)); };
    const sides = r => { const two = [[r.words[0], 'var(--text-danger)'], [r.words[1], 'var(--text-success)']]; return r.flip ? two.reverse() : two; };
    // More than ROW_MAX values wrap onto several lines, so every cell stays readable and easy to click. The drawing grows by `extra`.
    function row(s, r) {
      const list = r.values, lines = Math.ceil(list.length / ROW_MAX), per = Math.ceil(list.length / lines), w = AW / per;
      // Between the lines the dry run needs room for low, mid and high.
      const pitch = ROW_H + (free() ? 8 : 50), C = v => X(v) + w / 2;
      // low and high can step just outside the values: they stay on the nearest line.
      const at = v => Math.max(0, Math.min(lines - 1, Math.floor((v - list[0]) / per))), X = v => AX + (v - list[0] - at(v) * per) * w, Y = v => ROW_Y + at(v) * pitch;
      extra = (lines - 1) * pitch;
      const seen = tested();
      let g = '';
      for (let i = 0; i < list.length; i += per) g += text(10, Y(list[i]) + 18, r.label, '', 12, 0, 'start') + text(10, Y(list[i]) + 35, r.sub, 'var(--text-muted)', 10, 0, 'start');
      for (const v of list) {
        const y = Y(v);
        const known = s.all || seen.has(v), left = !free() && s.low !== undefined && v < s.low, right = !free() && s.high !== undefined && v > s.high, bad = free() ? known && !r.good(v) : r.flip ? right : left, ok = free() ? known && r.good(v) : r.flip ? left : right;
        const now = v === s.k && !s.done, c = r.tone ? r.tone(v, known) : bad ? 'danger' : ok ? 'success' : null, hit = s.done && [].concat(s.hit === undefined ? s.res : s.hit).includes(v), ink = c ? `var(--text-${c})` : '';
        g += `<g${free() ? ` data-k="${v}" role="button" tabindex="0" aria-label="${r.aria(v)}"` : ''} style="opacity:${s.done && !hit ? 0.4 : 1}"><rect${hit ? ' data-answer' : ''} x="${X(v) + 1.5}" y="${y}" width="${w - 3}" height="${ROW_H}" rx="6" style="fill:${now && !c ? 'var(--bg-warning)' : c ? `var(--bg-${c})` : 'var(--surface-2)'};stroke:${now ? AMB : hit ? 'var(--text-success)' : c ? `var(--border-${c})` : 'var(--border-strong)'};stroke-width:${now || hit ? 2 : 1}"/>`
          + text(C(v), y + 19, r.name ? r.name(v) : v, ink || 'var(--text-primary)', w < 30 ? 13 : 15, 1)
          + (known || r.note?.(v, known) ? text(C(v), y + 35, r.note?.(v, known) || r.val(v) + r.unit, ink, 10) : text(C(v), y + 35, '?', 'var(--text-muted)', 10)) + '</g>';
      }
      if (s.ans !== undefined && s.ans !== -1) g += text(C(s.ans), Y(s.ans) - 15, `ans ${s.ans}`, 'var(--text-pro)', 12, 1) + `<path d="M${C(s.ans) - 4} ${Y(s.ans) - 10}h8l-4 7z" style="fill:var(--text-pro)"/>`;
      const below = v => Y(v) + ROW_H + 17, under = ROW_Y + extra + ROW_H + 17, placed = [];
      if (!free()) {
        for (const [t, v, c] of r.tags || [['low', s.low, 'var(--text-accent)'], ['high', s.high, 'var(--text-accent)'], ['mid', s.done ? undefined : s.k, AMB]]) {
          if (v === undefined) continue;
          const half = t.length * 3.7 + 2, x = Math.max(AX - 6, Math.min(AX + AW, C(v))), top = below(v);
          let level = 0;
          while (placed.some(q => q.top === top && q.level === level && Math.abs(q.x - x) < q.half + half)) level++;
          placed.push({ x, half, level, top });
          g += text(x, top + level * 14, t, c, 12, 1);
        }
      } else if (s.all && !r.tone && lines > 1) {
        // A bracket can't span wrapped lines, so say where the row flips.
        const e = list.find(v => r.good(v) !== !!r.flip), [a, b] = sides(r);
        g += text(AX + AW / 2, under + 4, `<tspan style="fill:${a[1]}">${list[0]} to ${e - 1}: ${a[0]}</tspan><tspan dx="24" style="fill:${b[1]}">${e} to ${list[list.length - 1]}: ${b[0]}</tspan>`, '', 12, 1);
      } else if (s.all && !r.tone) {
        const e = X(list.find(v => r.good(v) !== !!r.flip)), [a, b] = sides(r);
        g += `<path d="M${AX + 2} ${under - 8}v6H${e - 3}v-6M${e + 3} ${under - 8}v6H${AX + AW - 2}v-6" style="stroke:var(--border-strong);stroke-width:1.5;fill:none"/>` + text((AX + e) / 2, under + 14, ...a, 12, 1) + text((e + AX + AW) / 2, under + 14, ...b, 12, 1);
      } else g += text(AX + AW / 2, under + 2, r.hint, 'var(--text-muted)', 12);
      return g + legend(r.legend || [['danger', r.words[0]], ['success', r.words[1]], ['', 'not known yet']], AX, 358 + extra);
    }

    // The actor lives in a data-own layer, which shared/motion.js leaves alone.
    function act({ party, enter, at: rest, faces, stops = [], grow = [], slide = [], from: home, size: font = 22, mirror = [] }) {
      const own = svg.lastElementChild, from = home || spot || rest, put = ([x, y]) => ({ transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)` });
      spot = rest;
      // The three faces are moods of one character. A shrug or closed eyes means it did not work out.
      const who = faces[0], MOOD = { '🤷': 'sad', '🙈': 'sad', '⏰': 'sad', '🥳': 'happy', '😋': 'happy' }, own3 = i => !MOOD[faces[i]] && faces[i] !== '🙊' && faces[i] !== who;
      const mood = i => i === 0 ? 'walk' : i === 1 ? 'act' : MOOD[faces[2]] || (party ? 'happy' : '');
      const face = (i, opacity) => drawn(who) ? `<g style="opacity:${opacity}${mirror[i] ? ';transform:scaleX(-1)' : ''}">${Sprites.actor(own3(i) ? faces[i] : who, mood(i), font)}</g>` : `<text text-anchor="middle" y="${Math.round(font * 0.36)}" style="font-size:${font}px;opacity:${opacity}${mirror[i] ? ';transform:scaleX(-1)' : ''}">${faces[i]}</text>`;
      own.innerHTML = `<g style="transform:${put(rest).transform}"><g>${face(0, 0)}${face(1, 0)}${face(2, 1)}</g></g>`;
      if (still || calm.matches || !own.animate) return;
      // Shared motion reacts to the redraw in a microtask of its own; start after it.
      queueMicrotask(() => {
        if (!own.isConnected) return;
        stage(party, enter, stops.length ? 300 + Math.min(430, (free() ? 2600 : 1000) / stops.length) * stops.length : 0);
        const body = own.firstChild, [walking, acting, resting] = body.firstChild.children;
        grow.forEach((id, i) => {
          // Only animate here. Changing a style would look like a new step to shared/motion.js.
          svg.querySelector(`[data-b="${id}"]`).animate([{ transform: 'scale(.2)' }, { transform: 'scale(1.2)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 340, delay: i * 25, fill: 'backwards', easing: 'ease-out' });
        });
        for (const { id, by } of slide) svg.querySelector(`[data-b="${id}"]`).animate([{ transform: `translate(${by[0]}px, ${by[1]}px)` }, { transform: 'translate(0px, 0px)' }], { duration: 650, easing: 'ease-in-out' });
        if (!stops.length) {
          // Nothing to fetch: walk to the new place, or nod so that every step has some life.
          if (from.some((v, i) => Math.abs(v - rest[i]) > 1)) {
            body.animate([put(from), put(rest)], { duration: 420, easing: 'ease-in-out' });
            walking.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 420 });
            resting.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 420 });
          } else body.firstChild.animate([{ transform: 'translateY(0px)' }, { transform: 'translateY(-4px)' }, { transform: 'translateY(0px)' }], { duration: 300, easing: 'ease-out' });
          return;
        }
        const wait = 300, per = Math.min(430, (free() ? 2600 : 1000) / stops.length), last = wait + per * stops.length, total = last + 250;
        // Frames are [time, style, easing until the next frame].
        const play = (n, frames) => n.animate(frames.map(([t, style, easing]) => ({ ...style, offset: Math.min(1, t / total), easing: easing || 'linear' })), { duration: total, fill: 'backwards' });
        const hold = 'steps(1, end)', see = opacity => ({ opacity }), size = (a, b) => ({ transform: `scale(${a}, ${b})` });
        const walk = [[0, put(from), 'ease-in-out']], open = [[0, see(1), hold]], busy = [[0, see(0), hold]], squash = [[0, size(1, 1)]];
        stops.forEach((stop, r) => {
          const t0 = wait + r * per, bite = t0 + per * 0.5, done = t0 + per * 0.92, take = stop.take || [], show = stop.show || [], into = stop.into || [stop.at[0], stop.at[1] + 5];
          if (r) walk.push([t0, walk[walk.length - 1][1], 'ease-in-out'], [t0 + per * 0.25, put(stop.at)]);
          else walk.push([t0, put(stop.at)]);
          if (take.length || show.length) {
            open.push([bite, see(0), hold], [done, see(1), hold]);
            busy.push([bite, see(1), hold], [done, see(0), hold]);
            squash.push([t0 + per * 0.4, size(1, 1)], [bite, size(1.12, 0.86)], [bite + per * 0.14, size(0.94, 1.08)], [bite + per * 0.28, size(1.08, 0.92)], [done, size(1, 1)]);
          }
          take.forEach((id, j) => {
            const n = svg.querySelector(`[data-b="${id}"]`), go = t0 + per * (0.25 + 0.3 * j / take.length), dx = into[0] - (n.dataset.x || n.getAttribute('x')), dy = into[1] - (n.dataset.y || n.getAttribute('y')), after = see(n.style.opacity);
            const twin = n.cloneNode(true);
            play(n, [[0, see(1), hold], [go, after], [total, after]]);
            twin.removeAttribute('data-b');
            twin.style.opacity = 0;
            own.insertBefore(twin, body);
            const fly = (f, opacity) => ({ transform: `translate(${dx * f}px, ${dy * f - 8 * Math.sin(Math.PI * f)}px)`, opacity });
            play(twin, [[0, fly(0, 0), hold], [go, fly(0, 1), 'ease-in'], [go + per * 0.18, fly(0.5, 1), 'ease-out'], [go + per * 0.36, fly(1, 0)], [total, fly(1, 0)]]);
          });
          show.forEach((id, j) => {
            const go = t0 + per * (0.25 + 0.45 * j / show.length), small = { opacity: 0, transform: 'scale(.3)' }, full = { opacity: 1, transform: 'scale(1)' };
            play(svg.querySelector(`[data-b="${id}"]`), [[0, small, hold], [go, small, 'ease-out'], [go + per * 0.2, full], [total, full]]);
          });
          for (const id of [].concat(stop.slot === undefined ? [] : stop.slot)) play(svg.querySelector(`[data-h="${id}"]`), [[0, see(0), hold], [bite, see(0)], [done, see(1)], [total, see(1)]]);
          // What arrives lands with a small squash.
          for (const id of [].concat(stop.slot === undefined ? [] : stop.slot)) svg.querySelector(`[data-h="${id}"]`)?.animate([{ transform: 'scale(.5)' }, { transform: 'scale(1.14, .84)', offset: 0.45 }, { transform: 'scale(.95, 1.08)', offset: 0.72 }, { transform: 'scale(1)' }], { duration: 300, delay: bite, easing: 'ease-out' });
        });
        play(body, [...walk, [last, walk[walk.length - 1][1], 'ease-in-out'], [total, put(rest)]]);
        play(body.firstChild, [...squash, [total, size(1, 1)]]);
        play(walking, [...open, [last, see(0), hold], [total, see(0)]]);
        play(acting, [...busy, [last, see(0), hold], [total, see(0)]]);
        play(resting, [[0, see(0), hold], [last, see(1), hold], [total, see(1)]]);
        const sum = svg.querySelector('[data-sum]');
        if (sum) play(sum, [[0, see(0), hold], [last - per * 0.1, see(0)], [total, see(1)]]);
      });
    }

    // The scene around the actor. enter: a view opens, so its things drop in. party: the answer is found.
    // Afterwards whatever is over the limit shakes, and the limit flashes.
    function stage(party, enter, last) {
      const things = [...svg.querySelectorAll('[data-b], use')].filter(n => !own().contains(n) && !n.parentNode.closest('[data-b]'));
      if (enter) things.forEach((n, i) => {
        const o = n.style.opacity || 1;
        n.animate([{ transform: 'translateY(-46px)', opacity: 0 }, { transform: 'translateY(0px) scale(1.12, .8)', opacity: o, offset: 0.62 }, { transform: 'translateY(0px) scale(.96, 1.08)', opacity: o, offset: 0.82 }, { transform: 'none', opacity: o }], { duration: 430, delay: i * Math.min(70, 620 / things.length), fill: 'backwards', easing: 'ease-in' });
      });
      const over = svg.querySelectorAll('[data-over]');
      if (over.length) {
        over.forEach(n => n.animate([0, 4, -4, 3, -3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 380, delay: last }));
        svg.querySelector('[data-limit]')?.animate([{ stroke: 'var(--text-danger)', strokeWidth: 4 }, { stroke: 'var(--text-danger)', strokeWidth: 4 }], { duration: 420, delay: last });
      }
      if (!party) return;
      if (things.length <= 80) things.filter(n => (n.style.opacity || 1) > 0.5).forEach((n, i, all) => n.animate([{ transform: 'translateY(0px)' }, { transform: 'translateY(-6px)' }, { transform: 'translateY(0px) scale(1.08, .88)' }, { transform: 'none' }], { duration: 380, delay: last + i * Math.min(60, 700 / all.length), easing: 'ease-out' }));
      window.Sprites?.confetti(own(), { x: AX, y: -HEAD, w: AW, h: H, delay: last });
    }
    const own = () => svg.lastElementChild;

    // Tests joined with && as [[text, true or false], ...]; what && skips is shown as not checked.
    function both(parts, yes, no) {
      const stop = parts.findIndex(q => !q[1]);
      return parts.map(([t, ok], i) => stop >= 0 && i > stop ? pill('not checked') : pill(t, ok ? 't' : 'w')).join('<i>&amp;&amp;</i>') + `<i>→ ${stop < 0 ? yes : no}</i>`;
    }

    function render() {
      let s = steps[cur];
      found = Math.max(found, s.known || 0);
      // A candidate the reader clicked replaces the guided one until the next step.
      if (picked !== undefined) s = { ...s, k: picked, now: undefined, ...o.probe(picked, found, s.known || 0) };
      const ok = s.res !== undefined && s.res !== -1 && s.res !== false, c = s.done && s.bad ? 'danger' : ok && !s.luck ? 'success' : 'warning';
      $('msg').innerHTML = inline(s.msg.replace(/&/g, '&amp;').replace(/</g, '&lt;'));
      $('msg').style.borderColor = s.bad ? 'var(--border-danger)' : s.done ? `var(--border-${c})` : 'var(--border)';
      if (sw && !free()) sw.show({ cur, ...(sw.bug && o.bug.show(steps)) });
      if (o.table && !free()) record(s);
      lineEls.forEach((d, i) => d.classList.toggle('on', !free() && s.lines.includes(i)));
      // Found cards stay open, and the focused one keeps focus when the cards are redrawn.
      const card = cards.contains(document.activeElement) ? document.activeElement.dataset.o : undefined;
      cards.innerHTML = (o.observations || []).map((b, i) => i < found ? `<button data-o="${i}" class="${s.now === i ? 'now' : ''}"><b>${i + 1}. ${inline(b.t)}</b>${inline(b.d)}</button>` : `<button disabled><b>${i + 1}. ?</b>Not found yet</button>`).join('');
      if (card !== undefined && found > card) cards.children[card].focus({ preventScroll: true });
      $('vars').innerHTML = o.vars(s).map(([a, v]) => `<div class="ob-var"><span>${a}</span><b>${v === undefined ? '–' : inline(v)}</b></div>`).join('')
        + (s.res === undefined ? '' : `<div class="ob-var" style="grid-column:1 / -1;background:var(--bg-${c})"><span style="color:var(--text-${c})">${o.result || 'return'}</span><b style="color:var(--text-${c})">${s.res}</b></div>`);
      extra = 0;
      const pick = svg.contains(document.activeElement) ? document.activeElement.getAttribute('data-k') : null, { svg: g, actor, play, height = H } = o.draw(s);
      svg.setAttribute('viewBox', `0 -${HEAD} 680 ${height + extra + HEAD}`);
      svg.innerHTML = g + '<g data-own aria-hidden="true" style="pointer-events:none"></g>';
      if (pick) svg.querySelector(`[data-k="${pick}"]`)?.focus({ preventScroll: true });
      const enter = entering;
      entering = false;
      if (actor) act({ ...actor, enter, party: s.done && ok });
      if (play && !still && !calm.matches && svg.animate) play(svg);
      $('cond').innerHTML = inline(s.loop ? both(s.loop, 'true', 'false, exit loop') : s.chk ? pill(`low &lt;= high → ${s.low} &lt;= ${s.high}`, s.exit ? 'w' : 't') + `<i>→ ${s.exit ? 'false, exit loop' : 'true'}</i>` : s.done ? pill(`${o.result ? `${o.result} =` : 'return'} ${s.res}`, c[0] === 's' ? 't' : c[0]) + ((s.bad || s.luck) && s.cp || '') : o.cond(s));
      slider.value = cur;
      $('count').textContent = `Step ${cur + 1} / ${steps.length}`;
    }

    function record(s) {
      const rows = o.table.rows(s), cell = c => Array.isArray(c) ? `<td style="color:var(--text-${c[1]})">${c[0]}</td>` : `<td>${c}</td>`;
      $('hist').innerHTML = rows.map((r, i) => `<tr${o.table.bad?.(i, s) ? ' style="background:var(--bg-danger)"' : ''}>${r.map(cell).join('')}</tr>`).join('') || `<tr><td colspan="${o.table.head.length}" style="color:var(--text-secondary)">Fills in after each check</td></tr>`;
    }

    function stop() { clearInterval(timer); timer = null; $('play').innerHTML = '<i class="ti ti-player-play" aria-hidden="true"></i> Play'; }
    function go(i) { picked = undefined; picks = []; cur = i; render(); }
    function show(key, at) {
      stop();
      view = o.views.find(v => v.key === key) || first;
      // Observe is about the problem, not the code: observe.css hides the code panel there.
      root.classList.toggle('ob-observing', free());
      if (o.skip) $('skip').style.display = free() ? 'none' : '';
      steps = view.build();
      slider.max = steps.length - 1;
      $('cases').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view.key));
      name();
      entering = at !== 'end';
      go(at === 'end' ? steps.length - 1 : 0);
    }
    function start() { show(sw ? sw.base || (sw.bug ? o.views[1].key : '') : location.hash.slice(1)); }

    const tryIt = e => {
      const c = e.target.closest('[data-k]');
      if (!c) return false;
      stop();
      picked = +c.dataset.k;
      picks.push(picked);
      tried.add(picked);
      render();
      return true;
    };
    svg.onclick = tryIt;
    svg.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && tryIt(e)) e.preventDefault(); };
    $('cases').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.view !== view.key) show(b.dataset.view); };
    cards.onclick = e => {
      const b = e.target.closest('[data-o]');
      if (!b) return;
      if (!free()) show(first.key);
      stop();
      go(steps.findIndex(s => s.now === +b.dataset.o));
    };
    // Observe and the dry run read as one story: Next at the end of the first opens the second, Prev goes back.
    $('next').onclick = () => { stop(); if (cur < steps.length - 1) go(cur + 1); else if (free()) show(o.views[1].key); };
    $('prev').onclick = () => { stop(); if (cur > 0) go(cur - 1); else if (o.observations && view === o.views[1]) show(first.key, 'end'); };
    $('reset').onclick = () => { stop(); tried.clear(); found = 0; go(0); };
    if (o.skip) $('skip').onclick = () => { stop(); const i = steps.findIndex((s, j) => j > cur && o.skip.to(s)); go(i < 0 ? steps.length - 1 : i); };
    slider.oninput = () => { stop(); still = true; go(+slider.value); still = false; };
    $('play').onclick = () => {
      if (timer) { stop(); return; }
      if (cur >= steps.length - 1) go(0);
      $('play').innerHTML = '<i class="ti ti-player-pause" aria-hidden="true"></i> Pause';
      timer = setInterval(() => { if (cur < steps.length - 1) go(cur + 1); else stop(); }, view.pace);
    };
    return V;
  }
  // 'a, b and c'
  const and = list => list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
  return { create, split, and };
})();
