// Book allocation as an animated scene, used by both of its pages. Load in <head> after observe.js,
// together with book-shelf.css, and call it with the page's V: const B = bookShelf(V).
//
// Books and students are drawn here, not emoji. A book has a face, its page count, and is as thick as its
// pages. A student sleeps until it is their turn, reaches for a book, shakes their head when it does not fit.
// They stand on a shelf. A student's books lie on the desk in a pile, so the height of a pile is its
// pages, and the limit is a line that no pile may cross.
//
//   B.scene({ nums, m, piles, limit, tries, deal, act, cur, note }) returns { svg, play } for draw():
//     piles    [[book, ...], ...], one per student
//     limit    pages per student: the dashed line
//     tries    { book: pile } for books that were tried on that pile and did not fit
//     deal     hand out all books in this one step, instead of only the ones that moved
//     act      an extra move: 'drop' (books fall onto the shelf), 'wave', 'thick' (the thickest book
//              jumps), 'call' (the first student gets ready), 'count' (the students, one by one),
//              'cheer', 'shrug', 'party'
//     cur      book to outline;  note  [text, colour] at the top right
//   B.strip({ ... })   the limits as slim cells, see below
//   B.walk({ ... })    the steps of one countStudents call
//
// The svg always holds the finished step. Every book remembers where it was, so play() moves it from
// there, also after Prev or a click. The whole scene is a data-own layer: shared/motion.js skips it.
function bookShelf(V) {
  const { text: T, AX, AW, AMB } = V;
  const SHELF = 104, DESK = 302, TALL = 160, DEPTH = 6;
  const COLOR = ['#3B82D6', '#2E9E6B', '#D9534F', '#E08A2B', '#8B62C9', '#2AA3A3'], CREAM = '#FFF4DC', WOOD = '#9A6A43';
  const tr = (x, y) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`, rot = r => `rotate(${r.toFixed(1)}deg)`;
  // Every student looks different: [skin, hair, shirt].
  const LOOK = [['#F2C79B', '#3A2A20', '#5C6BC0'], ['#8D5B3E', '#1E1512', '#E9B949'], ['#FBDDBF', '#B5562B', '#26A69A'], ['#C98F62', '#2B1D16', '#E57398'], ['#F0C7A0', '#C9A24B', '#7E8AA2'], ['#6F4630', '#15100E', '#66BB6A']];
  // Arm poses as [shoulder, elbow] in degrees, for the left arm. The right arm is its mirror image.
  const ARM = { rest: [14, 6], up: [142, 14], shrug: [38, 92], reach: [88, 26] };
  let last = null, LONG = 80; // LONG: height of a standing book

  // A book around (0, 0), standing up. Its spine is `t` wide. Rotated by -90 degrees it lies on its side;
  // face and number turn back by the same angle, so they can always be read.
  function book(i, pages, t, pose, { mark, mood }) {
    const h = LONG / 2, w = t / 2, c = COLOR[i % COLOR.length], turned = g => `<g class="bs-un" style="transform:${rot(-pose.r)}">${g}</g>`;
    const eye = x => `<circle cx="${x}" cy="0" r="2.7" fill="#fff"/><circle cx="${x + 0.5}" cy="0.4" r="1.4" fill="#1b1b1b"/>`;
    const smile = mood === 'happy' ? '<path d="M-3.2 4.2h6.4q-.6 4-3.2 4t-3.2-4z" fill="#5b1a1a"/>' : '<path d="M-3 4.6q3 3.2 6 0" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>';
    const worry = '<path d="M-3 7.4q3 -3.4 6 0" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/><path d="M-6 -4.4l3.4 -1.4M6 -4.4l-3.4 -1.4" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>';
    const sad = mood === 'sad';
    return `<g class="bs-book" data-book="${i}" style="transform:${tr(pose.x, pose.y)}"><g class="bs-squash"><g class="bs-turn" style="transform:${rot(pose.r)}">`
      + `<path d="M${-w + 1} ${-h}L${-w + DEPTH} ${-h - DEPTH}H${w + DEPTH - 1}L${w} ${-h}z" fill="${CREAM}"/><path d="M${-w + 3} ${-h - 1.8}H${w + 1.5}M${-w + 4.5} ${-h - 3.5}H${w + 3}" stroke="#c9b68c" stroke-width=".7"/>`
      + `<path d="M${w - 1} ${-h}L${w + DEPTH - 1} ${-h - DEPTH}V${h - DEPTH}L${w - 1} ${h}z" fill="${c}"/><path d="M${w - 1} ${-h}L${w + DEPTH - 1} ${-h - DEPTH}V${h - DEPTH}L${w - 1} ${h}z" fill="#000" opacity=".35"/>`
      + `<rect x="${-w}" y="${-h}" width="${t}" height="${LONG}" rx="3" fill="${c}"${mark ? ` stroke="${mark}" stroke-width="2.5"` : ''}/><rect x="${-w + 1.5}" y="${-h + 2}" width="2.5" height="${LONG - 4}" rx="1.2" fill="#fff" opacity=".28"/>`
      + `<path d="M${-w} ${-h + 6}h${t}M${-w} ${h - 6}h${t}" stroke="#F3D27A" stroke-width="2"/>`
      + `<g style="transform:translate(0px,-17px) scale(1.2)">${turned(`<g class="bs-eyes">${eye(-3.9)}${eye(3.9)}</g><g class="bs-smile" opacity="${sad ? 0 : 1}">${smile}</g><g class="bs-worry" opacity="${sad ? 1 : 0}">${worry}</g>`)}</g>`
      + `<g style="transform:translate(0px,14px) scale(1.2)">${turned(`<rect x="-8.5" y="-6.5" width="17" height="13" rx="2.5" fill="${CREAM}"/><text y="4" text-anchor="middle" style="fill:#3b2f1e;font-size:11px;font-weight:600">${pages}</text>`)}</g>`
      + '</g></g></g>';
  }

  // A student with the feet at (0, 0), about 50 high. mood: 'asleep', 'happy', 'sad' or ''.
  function student(j, mood) {
    const [skin, hair, shirt] = LOOK[j % LOOK.length], [a, b] = ARM[mood === 'happy' ? 'up' : mood === 'sad' ? 'shrug' : 'rest'], ink = '#2a1d17', long = j % 2 === 1;
    const arm = side => `<g transform="translate(${side * 6} -27) scale(${-side} 1)"><g class="bs-arm" style="transform:rotate(${a}deg)"><path d="M0 0v7" stroke="${shirt}" stroke-width="5" stroke-linecap="round"/><g transform="translate(0 7)"><g class="bs-fore" style="transform:rotate(${b}deg)"><path d="M0 0v5" stroke="${skin}" stroke-width="3.6" stroke-linecap="round"/><circle cy="6.5" r="2.5" fill="${skin}"/></g></g></g></g>`;
    const leg = x => `<g transform="translate(${x} -13)"><g class="bs-leg"><path d="M0 0v10" stroke="#3E4A66" stroke-width="4.6" stroke-linecap="round"/><path d="M-1 11.6h3.4" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/></g></g>`;
    const eyes = mood === 'asleep' ? `<path d="M-5 0q1.6 1.6 3.2 0M1.8 0q1.6 1.6 3.2 0" fill="none" stroke="${ink}" stroke-width="1.1" stroke-linecap="round"/>` : `<g class="bs-eyes"><circle cx="-3.3" r="1.5" fill="${ink}"/><circle cx="3.3" r="1.5" fill="${ink}"/></g>`;
    const mouth = mood === 'happy' ? '<path d="M-3 3.6h6q-.5 3.6-3 3.6t-3-3.6z" fill="#7a2323"/>' : `<path d="M-2.4 ${mood === 'sad' ? '6q2.4 -2.6 4.8 0' : mood === 'asleep' ? '4.8h4.8' : '4q2.4 2.4 4.8 0'}" fill="none" stroke="${ink}" stroke-width="1.2" stroke-linecap="round"/>`;
    const brows = mood === 'sad' ? `<path d="M-5.4 -2.6l2.8 -1.3M5.4 -2.6l-2.8 -1.3" stroke="${ink}" stroke-width="1" stroke-linecap="round"/>` : '';
    return `<g class="bs-student">${leg(-3)}${leg(3)}<g class="bs-breath">${arm(-1)}<path d="M-7.5 -13v-12q0 -5 5 -5h5q5 0 5 5v12z" fill="${shirt}"/><path d="M-3 -30l3 4 3 -4" fill="${skin}"/>${arm(1)}`
      + `<g transform="translate(0 -30)"><g class="bs-head" style="transform:rotate(${mood === 'asleep' ? 9 : mood === 'sad' ? -8 : 0}deg)"><g transform="translate(0 -8)">${long ? `<path d="M-9.6 -3v12q2 2.4 4 1.6v-10h11.2v10q2 .8 4 -1.6v-12z" fill="${hair}"/>` : ''}<circle r="9" fill="${skin}"/>`
      + `<path d="M-9 1q-1.6 -10 9 -10.4t9 10.4q-1.6 -5 -5 -5.6q-6 1.6 -9.4 .2q-2.6 1.2 -3.6 5.4z" fill="${hair}"/><g transform="translate(0 1.6)">${eyes}${mouth}${brows}</g>`
      + `<path d="M-6.4 -7.6v-3.4h12.8v3.4q-6.4 -2.6 -12.8 0z" fill="#232A3D"/><path d="M0 -16.4l12.4 4.6l-12.4 4.4l-12.4 -4.4z" fill="#2F3850" stroke="#8591B3" stroke-width=".7"/><g transform="translate(0 -11.8)"><path d="M0 0l9.6 1.6v5" fill="none" stroke="#F3D27A" stroke-width="1.1"/><circle cx="9.6" cy="7.4" r="1.5" fill="#F3D27A"/></g></g></g></g></g></g>`;
  }

  function scene({ nums, m, piles = [], limit, tries = {}, deal, act, cur, note }) {
    const n = nums.length, cols = Math.max(n, m), CW = AW / cols, U = TALL / nums.reduce((a, b) => a + b);
    LONG = Math.min(80, CW - 38);
    const mid = j => AX + CW * (j + 0.5) + 13, thick = i => nums[i] * U, pages = p => (p || []).reduce((a, i) => a + nums[i], 0);
    const onShelf = i => ({ x: AX + CW * (i + 0.5), y: SHELF - LONG / 2, r: 0 }), onPile = (j, under, i) => ({ x: mid(j), y: DESK - under * U - thick(i) / 2, r: -90 });
    const pose = nums.map((_, i) => onShelf(i)), owner = [];
    piles.forEach((p, j) => p.reduce((under, i) => { pose[i] = onPile(j, under, i); owner[i] = j; return under + nums[i]; }, 0));
    const over = Object.entries(tries).map(([i, j]) => ({ i: +i, j, sum: pages(piles[j]) + nums[i], pose: onPile(j, pages(piles[j]), +i) }));
    const desks = Math.max(m, piles.length), extra = piles.length > m, thickest = nums.indexOf(Math.max(...nums));
    const before = last || { pose: nums.map((_, i) => onShelf(i)), piles: [] };
    last = { pose, limit, piles };

    let g = T(10, 12, 'books', '', 12, 0, 'start') + (note ? T(AX + AW, 12, note[0], note[1], 12, 1, 'end') : '');
    g += `<rect x="${AX}" y="${SHELF}" width="${AW}" height="6" rx="2" fill="${WOOD}"/><rect x="${AX}" y="${SHELF + 4}" width="${AW}" height="2" fill="#000" opacity=".25"/>`;
    nums.forEach((_, i) => {
      const { x } = onShelf(i), t = thick(i);
      if (owner[i] !== undefined) g += `<rect x="${x - t / 2}" y="${SHELF - LONG}" width="${t}" height="${LONG}" rx="3" style="fill:none;stroke:var(--border-strong);stroke-dasharray:3 3;opacity:.7"/>`;
      g += T(x, SHELF + 19, `nums[${i}]`, i === cur ? AMB : 'var(--text-muted)', 11, i === cur);
    });
    for (let j = 0; j < desks; j++) {
      const x = mid(j), sum = pages(piles[j]), used = sum > 0, bad = j >= m, last_ = j === piles.length - 1, idle = !used && !(act === 'call' && !j);
      const mood = act === 'party' || act === 'cheer' && used ? 'happy' : act === 'shrug' && (bad || !used) ? 'sad' : idle ? 'asleep' : '';
      g += `<g class="bs-desk" data-desk="${j}" style="opacity:${idle && act !== 'shrug' ? 0.55 : 1}"><rect x="${x - LONG / 2 - 5}" y="${DESK}" width="${LONG + 10}" height="5" rx="2" fill="${WOOD}"/><path d="M${x - LONG / 2 + 1} ${DESK + 5}v6M${x + LONG / 2 - 1} ${DESK + 5}v6" stroke="${WOOD}" stroke-width="3"/>`
        + (bad ? `<rect x="${x - LONG / 2 - 5}" y="${DESK}" width="${LONG + 10}" height="5" rx="2" style="fill:none;stroke:var(--text-danger);stroke-width:1.5"/>` : '')
        + `<g transform="translate(${x - LONG / 2 - 20} ${DESK + 11})">${student(j, mood)}</g></g>`
        + `<g class="bs-sum" data-sum-of="${j}">${T(x, DESK + 23, used ? limit ? `${sum}/${limit}` : `${sum} pages` : '0', bad && used ? 'var(--text-danger)' : used && last_ && cur !== undefined ? AMB : used ? 'var(--text-primary)' : 'var(--text-muted)', 12, used)}</g>`;
    }
    // Everything right of this line is a student we don't have.
    if (extra) { const x = AX + CW * m; g += `<line x1="${x}" y1="${DESK - TALL + 4}" x2="${x}" y2="${DESK + 28}" style="stroke:var(--text-pro);stroke-width:2"/>` + T(x - 6, DESK - TALL + 12, `m = ${m}`, 'var(--text-pro)', 12, 1, 'end'); }
    // Where a book did not fit: its outline on the pile, above the limit.
    for (const o of over) g += `<g class="bs-ghost" data-ghost="${o.i}"><rect x="${o.pose.x - LONG / 2}" y="${o.pose.y - thick(o.i) / 2}" width="${LONG}" height="${thick(o.i)}" rx="3" style="fill:var(--bg-danger);fill-opacity:.55;stroke:var(--text-danger);stroke-dasharray:4 3"/>`
      + T(o.pose.x, o.pose.y - thick(o.i) / 2 - 6, `${o.sum} &gt; ${limit}`, 'var(--text-danger)', 11, 1) + '</g>';
    const mood = act === 'party' || act === 'cheer' ? 'happy' : act === 'shrug' ? 'sad' : '';
    const order = nums.map((_, i) => i).sort((a, b) => (a === cur) - (b === cur));
    g += order.map(i => book(i, nums[i], thick(i), pose[i], { mood, mark: act === 'thick' && i === thickest ? AMB : i === cur && owner[i] === undefined ? AMB : '' })).join('');
    if (limit) { const y = DESK - limit * U; g += `<g class="bs-limit"><line x1="${AX}" y1="${y}" x2="${AX + AW}" y2="${y}" style="stroke:${AMB};stroke-width:2;stroke-dasharray:7 4"/>${T(10, y - 5, 'limit', AMB, 11, 0, 'start')}${T(10, y + 12, limit, AMB, 13, 1, 'start')}</g>`; }
    if (act === 'party') g += Array.from({ length: 36 }, (_, i) => `<rect class="bs-confetti" x="-3" y="-2" width="6" height="4" rx="1" fill="${COLOR[i % COLOR.length]}" opacity="0"/>`).join('');

    return { svg: `<g data-own class="bs">${g}</g>`, play: svg => play(svg, { nums, thick, pose, onShelf, owner, piles, over, desks, before, limit, U, deal, act, m, thickest, mid }) };
  }

  // The motion of one step. A track is a list of moments { t, x, y, r, sx, sy } for one book.
  function play(svg, o) {
    const root = svg.querySelector('.bs'), at = q => root.querySelector(q), same = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.r - b.r) < 1;
    const show = (n, frames, options) => n && n.animate(frames, { fill: 'backwards', ...options });
    const appear = (n, delay) => show(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 140, delay });
    const hop = (n, delay, high = 7) => show(n, [{ transform: 'translateY(0px)' }, { transform: `translateY(${-high}px)`, easing: 'ease-in' }, { transform: 'translateY(0px)' }], { duration: 300, delay, easing: 'ease-out' });
    const part = (j, name) => [...root.querySelectorAll(`[data-desk="${j}"] .bs-${name}`)], student = j => part(j, 'student')[0];
    // Move the arms to a pose and back to where they are at the end of the step. side: 0 left, 1 right.
    const arms = (j, name, delay, ms, side) => ['arm', 'fore'].forEach((q, k) => part(j, q).forEach((n, s) => {
      if (side !== undefined && s !== side) return;
      const there = `rotate(${ARM[name][k]}deg)`, back = n.style.transform;
      show(n, [{ transform: back }, { transform: there, offset: 0.35 }, { transform: there, offset: 0.7 }, { transform: back }], { duration: ms, delay, easing: 'ease-in-out', fill: 'none' });
    }));
    const swing = (nodes, deg, delay, ms) => nodes.forEach((n, s) => show(n, [0, 1, -1, 1, -1, 0].map(k => ({ transform: `rotate(${k * deg * (s ? -1 : 1)}deg)` })), { duration: ms, delay, fill: 'none' }));

    function track(i, from) {
      const f = [{ t: 0, ...from }], end = () => f[f.length - 1], worried = [];
      const me = {
        now: () => end().t,
        wait(t) { if (t > end().t) f.push({ ...end(), t }); return me; },
        // An arc, sampled finely enough to look round. The book turns on the way.
        fly(to, ms, lift) {
          const a = end(), k = 14;
          for (let q = 1; q <= k; q++) { const u = q / k, p = u * u * (3 - 2 * u); f.push({ t: a.t + ms * u, x: a.x + (to.x - a.x) * p, y: a.y + (to.y - a.y) * p - lift * 4 * p * (1 - p), r: a.r + (to.r - a.r) * p }); }
          return me;
        },
        land(ms = 170) { const a = end(); f.push({ ...a, t: a.t + ms * 0.3, sx: 1.1, sy: 0.8 }, { ...a, t: a.t + ms * 0.65, sx: 0.96, sy: 1.08 }, { ...a, t: a.t + ms, sx: 1, sy: 1 }); return me; },
        shake(ms) { const a = end(); [5, -5, 4, -4, 0].forEach((dx, q) => f.push({ ...a, x: a.x + dx, t: a.t + ms * (q + 1) / 5 })); worried.push([a.t, a.t + ms * 1.7]); return me; },
        run() {
          const total = end().t; if (!total) return;
          const n = at(`[data-book="${i}"]`), go = (node, style) => node.animate(f.map(q => ({ ...style(q), offset: q.t / total })), { duration: total, fill: 'backwards' });
          go(n, q => ({ transform: tr(q.x, q.y) }));
          go(n.querySelector('.bs-squash'), q => ({ transform: `scale(${q.sx || 1}, ${q.sy || 1})` }));
          go(n.querySelector('.bs-turn'), q => ({ transform: rot(q.r) }));
          n.querySelectorAll('.bs-un').forEach(u => go(u, q => ({ transform: rot(-q.r) })));
          for (const [a, b] of worried) {
            show(n.querySelector('.bs-worry'), [{ opacity: 1 }, { opacity: 1 }], { duration: b - a, delay: a, fill: 'none' });
            show(n.querySelector('.bs-smile'), [{ opacity: 0 }, { opacity: 0 }], { duration: b - a, delay: a, fill: 'none' });
          }
        },
      };
      return me;
    }

    // The limit slides to its new height.
    if (o.limit && o.before.limit && o.before.limit !== o.limit) show(at('.bs-limit'), [{ transform: `translateY(${((o.limit - o.before.limit) * o.U).toFixed(1)}px)` }, { transform: 'translateY(0px)' }], { duration: 380, easing: 'ease-in-out' });
    else if (o.limit && !o.before.limit) appear(at('.bs-limit'), 0);

    const shape = piles => JSON.stringify(piles), again = shape(o.before.piles) === shape(o.piles);
    const flash = (from, ms) => show(at('.bs-limit line'), [{ stroke: 'var(--text-danger)', strokeWidth: 4 }, { stroke: 'var(--text-danger)', strokeWidth: 4 }], { duration: ms, delay: from, fill: 'none' });
    let clock = 0, finish = 0;
    // Dealing from another arrangement starts with all books back on the shelf.
    const tidy = o.deal && !again && o.before.piles.length ? 330 : 0;
    clock = tidy;
    o.nums.forEach((_, i) => {
      const from = o.before.pose[i] || o.onShelf(i), to = o.pose[i], miss = o.over.find(q => q.i === i), pile = o.owner[i], b = track(i, from);
      if (o.act === 'drop') { b.run(); const c = track(i, { ...to, y: to.y - 130 }).wait(i * 110); c.fly(to, 330, 0).land().run(); return; }
      if (tidy && !same(from, o.onShelf(i))) b.fly(o.onShelf(i), 280, 14);
      if (miss && (o.deal || !same(from, to))) {
        const quick = o.deal, start = quick ? clock : 0;
        b.wait(start).fly(miss.pose, quick ? 230 : 480, quick ? 26 : 34);
        const hit = b.now(), ms = quick ? 170 : 420;
        b.shake(ms); flash(hit, ms); arms(miss.j, 'reach', hit - 200, 330, 1); swing(part(miss.j, 'head'), 11, hit, ms + 60); appear(at(`[data-ghost="${i}"]`), hit);
        const leave = b.now();
        if (pile >= o.m && !(again && o.deal)) {
          // One more student than we have walks in.
          show(at(`[data-desk="${pile}"]`), [{ opacity: 0, transform: 'translateX(46px)' }, { opacity: 1, transform: 'translateX(0px)' }], { duration: quick ? 260 : 400, delay: leave - 60, easing: 'ease-out' });
          swing(part(pile, 'leg'), 26, leave - 60, quick ? 260 : 400);
        }
        b.fly(to, quick ? 220 : 430, quick ? 18 : 26);
        settle(b.now()); b.land();
        clock = start + 340;
      } else if (!same(from, to) || tidy) {
        if (pile !== undefined) { b.wait(o.deal ? clock : 0).fly(to, o.deal ? 280 : 560, 30); settle(b.now()); b.land(); if (o.deal) clock += 200; }
        else if (!same(from, to)) b.wait(i * 45).fly(to, 380, 22).land();
      }
      if (o.act === 'wave') b.wait(i * 110).fly({ ...to, y: to.y - (pile === undefined ? 16 : 5) }, 150, 0).fly(to, 150, 0).land();
      if (o.act === 'thick' && i === o.thickest) b.wait(120).fly({ ...to, y: to.y - 18 }, 190, 0).fly(to, 190, 0).land().fly({ ...to, y: to.y - 9 }, 130, 0).fly(to, 130, 0).land();
      if (o.act === 'cheer' || o.act === 'party') b.wait(b.now() + 80 + pile * 110).fly(to, 300, 11).land();
      finish = Math.max(finish, b.now());
      b.run();
      // When a book lands, its student nods, the pile below gives way a little and the sum appears.
      function settle(t) {
        arms(pile, 'reach', Math.max(0, t - 230), 460, 1);
        hop(student(pile), t, 4);
        appear(at(`[data-sum-of="${pile}"]`), t);
        const p = o.piles[pile];
        for (const q of p.slice(0, p.indexOf(i))) show(at(`[data-book="${q}"] .bs-squash`), [{ transform: 'translateY(0px)' }, { transform: 'translateY(2px)' }, { transform: 'translateY(0px)' }], { duration: 190, delay: t, fill: 'none' });
      }
    });
    if (o.act === 'count') o.piles.forEach((_, j) => { hop(student(j), j * 170, 6); arms(j, 'up', j * 170, 420, 0); show(at(`[data-sum-of="${j}"]`), [{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], { duration: 300, delay: j * 170 }); });
    if (o.act === 'call') { hop(student(0), 60, 9); arms(0, 'up', 60, 620, 0); }
    if (o.act === 'cheer' || o.act === 'party') o.piles.forEach((_, j) => { hop(student(j), 80 + j * 110, 12); hop(student(j), 480 + j * 110, 7); swing(part(j, 'arm').map(n => n.parentNode), 9, 160 + j * 110, 700); });
    if (o.act === 'shrug') for (let j = 0; j < o.desks; j++) if (j >= o.m || !o.piles[j]) { swing(part(j, 'head'), 12, finish + 60, 560); hop(student(j), finish + 60, 4); }
    if (o.act === 'party') root.querySelectorAll('.bs-confetti').forEach((n, i) => {
      const x = AX + (i * 137 % AW), sway = (i % 5 - 2) * 14, delay = i * 23;
      show(n, [{ transform: `${tr(x, -10)} rotate(0deg)`, opacity: 1 }, { transform: `${tr(x + sway, 180)} rotate(${220 + i * 20}deg)`, opacity: 1, offset: 0.6 }, { transform: `${tr(x, 320)} rotate(${420 + i * 30}deg)`, opacity: 0 }], { duration: 1500, delay, easing: 'linear' });
    });
  }

  // All limits as slim cells on two lines with a ruler: a number in every cell would be unreadable.
  // { limits, tone: v => 'danger' | 'success' | '', now, name (of the pointer at now), low, high, hit, done, words }
  function strip({ limits, tone, now, name, low, high, hit, done, words }) {
    const first = limits[0], end = limits[limits.length - 1], per = Math.ceil(limits.length / 2), w = AW / per, free = V.free;
    const x = v => AX + (v - first) % per * w, y = v => 354 + Math.floor((v - first) / per) * 74, inside = v => v >= first && v <= end;
    let g = T(10, 369, 'limit', '', 12, 0, 'start');
    for (const v of limits) {
      const c = tone(v), here = v === now, found = done && v === hit, edge = !free && (v === low || v === high), mark = v === first || v === end || v % 10 === 0 && v - first > 2 && end - v > 3;
      g += `<g${free ? ` data-k="${v}" role="button" aria-label="Try limit ${v}"${mark ? ' tabindex="0"' : ''}` : ''}><rect${found ? ' data-answer' : ''} x="${x(v) + 0.75}" y="${y(v)}" width="${w - 1.5}" height="22" rx="2" style="fill:${c ? `var(--bg-${c})` : here ? 'var(--bg-warning)' : 'var(--surface-2)'};stroke:${found ? 'var(--text-success)' : here ? AMB : edge ? 'var(--text-accent)' : c ? `var(--border-${c})` : 'var(--border-strong)'};stroke-width:${here || edge || found ? 2 : 1}"/></g>`;
      if (mark) g += T(x(v) + w / 2, y(v) + 36, v, 'var(--text-muted)', 11);
    }
    if (now) g += T(Math.max(AX + 22, Math.min(AX + AW - 26, x(now) + w / 2)), y(now) - 7, `${name} ${now}`, done ? 'var(--text-success)' : AMB, 12, 1);
    // low points to the left and high to the right, or the other way round once they have crossed.
    const crossed = low > high, side = (v, t, left) => { if (v === undefined || !inside(v)) return ''; const c = x(v) + w / 2, l = left ? c - 50 > AX - 8 : c + 55 > AX + AW; return T(l ? c + w / 2 - (crossed ? 5 : 0) : c - w / 2 + (crossed ? 5 : 0), y(v) + 51, `${t} ${v}`, 'var(--text-accent)', 12, 1, l ? 'end' : 'start'); };
    if (!free) g += side(low, 'low', !crossed) + side(high, 'high', crossed);
    return g + V.legend([['danger', words[0]], ['success', words[1]], ['', words[2]]], AX, 486);
  }

  // The steps inside countStudents(nums, x), one per book. P adds a step, L finds a code line, st is the
  // page's running state and gets piles, tries, cur (the book), sc (studentCount) and load (allocatedPages).
  function walk({ nums, x, P, L, st }) {
    st.piles = [[]]; st.sc = 1; st.load = 0;
    nums.forEach((v, i) => {
      const prev = st.load, sum = prev + v, fits = sum <= x, top = [L('for(int i = 0;'), L('if(allocatedPages + nums[i] <= maxPages)')];
      st.cur = i;
      if (fits) st.load = sum; else { st.sc++; st.load = v; }
      st.piles = fits ? [...st.piles.slice(0, -1), [...st.piles[st.piles.length - 1], i]] : [...st.piles, [i]];
      const c = V.pill(`allocatedPages + nums[i] &lt;= maxPages → ${prev} + ${v} = ${sum} &lt;= ${x}`, fits ? 't' : 'd') + `<i>→ ${fits ? 'true: same student' : 'false: next student'}</i>`;
      if (fits) P([...top, L('allocatedPages += nums[i];')], `i = ${i}: ${prev} + ${v} = ${sum} <= ${x} is true. Student ${st.sc} takes book ${i}: allocatedPages = ${sum}.`, { c });
      else P([...top, L('}else{'), L('studentCount++;'), L('allocatedPages = nums[i];')], `i = ${i}: ${prev} + ${v} = ${sum} <= ${x} is false. The pile of student ${st.sc - 1} would go over the limit, so book ${i} goes to student ${st.sc}: studentCount = ${st.sc}, allocatedPages = ${v}.`, { c, tries: { [i]: st.sc - 2 } });
    });
    st.cur = undefined;
  }

  // Neighbouring books per student for a limit, and which books were tried on the pile before.
  function deal(nums, x) {
    const piles = window.Observe.split(nums, x).map(p => Array.from({ length: p.len }, (_, i) => p.a + i));
    return { piles, tries: Object.fromEntries(piles.slice(1).map((p, j) => [p[0], j])) };
  }
  return { scene, strip, walk, deal };
}
