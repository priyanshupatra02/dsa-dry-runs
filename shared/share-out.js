// Neighbouring things shared out to people under a limit, as an animated scene: candy rolls for children
// (split array), boards for painters (painter's partition). Load in <head> after observe.js, sprites.js,
// track.js and stage.js, and call it with the page's V.
//
// The things stand on a table above their array. A thing is as tall as its number, so the height of a person's
// pile is its sum, and the limit is a line across all piles. A thing that does not fit goes over the line,
// shakes and flies on to the next person. Whoever is right of the line `cap` is one too many.
//
//   const D = shareOut(V, { label, list, cap, one, many, who, art, wide, box, prop })
//     label      heading of the table;  list, cap   names of the array and of the number of people
//     one, many  'child', 'children';   who         their emoji, by turns
//     art        (i, { v, h, U, wide, owner }) => svg of thing i around (0, 0): number, height, px per unit, its person.
//                What is in data-on="r<i>" appears when it lands
//     wide 46    width of a thing;  box  (left, right, top, floor) => path around a pile;  prop  j => svg at a person's feet
//   D.draw(s, { values, people }) returns { svg, play }. It reads these step fields:
//     k          the limit;  in Observe the piles follow from it
//     jars       [[thing, ...], ...], one per person;  tries  { thing: person } that did not fit there
//     i          the thing in hand, `load` and `sc` belong to D.take
//     act        'wave' (things hop), 'big' (the largest hops), 'call' (person 1 gets ready), 'count' (people hop),
//                'cheer', 'shrug' (the verdict), 'none' (whoever has nothing is sad)
//     note       [text, colour] at the top right instead of the count
//   D.take(st, values, i, limit)   gives thing i to the current or the next person: { was, sum, fits, tries }
//   D.deal(values, limit)          { jars, tries } for a whole walk;  D.need, D.count, D.verdict  see below
//   D.below(svg)                   moves V.row(...) under the scene;  D.HEIGHT  the height of both
function shareOut(V, { label, list, cap, one, many, who, art, wide = 46, box = (l, r, t, f) => `M${l} ${t}V${f - 5}q0 4 4 4H${r - 4}q4 0 4 -4V${t}`, prop = () => '' }) {
  const TABLE = 80, FLOOR = 340, TALL = 165, ROWS = 112, WOOD = '#9A6A43', { text: T, AX, AW, AMB } = V, G = stage(V);
  const total = l => l.reduce((a, b) => a + b, 0), need = (values, x) => Observe.split(values, x).length;
  const count = c => `${c} ${c === 1 ? one : many}`, verdict = (c, people) => c <= people ? 'enough' : `${c - people} too many`;

  // Long labels lose their spaces, so that they stay inside the thing.
  const tight = t => t.replace('&gt;', '>').length * 6.7 > wide - 4 ? t.replace(/ /g, '') : t;

  function deal(values, x) {
    const jars = Observe.split(values, x).map(p => Array.from({ length: p.len }, (_, i) => p.a + i));
    return { jars, tries: Object.fromEntries(jars.slice(1).map((r, j) => [r[0], j])) };
  }

  function take(st, values, i, x) {
    const was = st.load, sum = was + values[i], fits = sum <= x;
    if (fits) { st.load = sum; st.jars = [...st.jars.slice(0, -1), [...st.jars[st.jars.length - 1], i]]; } else { st.sc++; st.load = values[i]; st.jars = [...st.jars, [i]]; }
    return { was, sum, fits, tries: fits ? undefined : { [i]: st.sc - 2 } };
  }

  function draw(s, { values, people }) {
    const n = values.length, x = s.k, free = V.free, act = s.act, most = Math.max(...values), U = Math.min(14, TALL / total(values), 84 / most);
    const { jars, tries } = free && x ? deal(values, x) : { jars: s.jars || [], tries: s.tries || {} };
    const c = jars.length, out = jars.flat().length, over = c > people, judged = free ? !!x : act === 'cheer' || act === 'shrug' || act === 'count', won = s.done && s.res !== -1 || s.end;
    const cols = Math.max(people, need(values, most)), CW = AW / cols, mid = j => AX + CW * (j + 0.5) + 18, LX = AX + CW * people, X = i => AX + AW / n * (i + 0.5);
    const sum = j => total((jars[j] || []).map(i => values[i])), owner = [], pose = [], things = [];

    // The array itself, with an outline around each part.
    let base = T(10, V.TOP, label, '', 12, 0, 'start') + T(10, TABLE + 29, list, '', 12, 0, 'start') + T(10, FLOOR + 20, 'sums', '', 12, 0, 'start');
    const soFar = [`${count(c)} so far`, AMB];
    const note = s.note || (!x ? null : !c ? [`limit ${x} per ${one}`, AMB] : out < n ? out || act === 'call' ? soFar : null : judged || s.done ? [`${count(c)}: ${verdict(c, people)}`, over ? 'var(--text-danger)' : 'var(--text-success)'] : soFar);
    if (note) base += T(AX + AW, V.TOP, note[0], note[1], 12, 1, 'end');
    values.forEach((v, i) => {
      const on = s.i === i;
      base += `<rect x="${X(i) - 22}" y="${TABLE + 12}" width="44" height="26" rx="6" style="fill:var(--${on ? 'bg-accent' : 'surface-2'});stroke:var(--${on ? 'border-accent' : 'border-strong'})"/>` + T(X(i), TABLE + 30, v, 'var(--text-primary)', 15, 1) + (free ? '' : T(X(i), TABLE + 55, `[${i}]`, '', 11));
      if (on) base += `<path d="M${X(i) - 4} ${TABLE + 65}h8l-4 -6z" style="fill:var(--text-accent)"/>` + T(X(i), TABLE + 77, 'i', 'var(--text-accent)', 12, 1);
    });
    jars.forEach((r, j) => {
      if (!r.length) return;
      const l = X(r[0]) - 28, w = X(r[r.length - 1]) + 28 - l;
      base += `<rect x="${l}" y="${TABLE + 7}" width="${w}" height="36" rx="10" style="fill:none;stroke:${j >= people ? 'var(--text-danger)' : AMB};stroke-width:1.5"/>`;
    });

    let under = `<rect x="${AX}" y="${TABLE}" width="${AW}" height="5" rx="2" fill="${WOOD}"/><rect x="${AX}" y="${FLOOR}" width="${AW}" height="5" rx="2" fill="${WOOD}"/>`, top = '';
    const present = Math.max(people, c);
    for (let j = 0; j < present; j++) {
      const m = mid(j), w = wide / 2 + 6, late = j >= people, on = late ? ` data-on="kid${j}"` : '';
      (jars[j] || []).reduce((b, i) => { owner[i] = j; pose[i] = [m, FLOOR - b * U - values[i] * U / 2]; return b + values[i]; }, 0);
      under += `<path${on} d="${box(m - w, m + w, FLOOR - TALL - 4, FLOOR)}" style="fill:var(--surface-2);fill-opacity:.55;stroke:${late ? 'var(--text-danger)' : 'var(--border-strong)'};stroke-width:1.5"/>`;
      if (sum(j)) top += `<g data-on="r${jars[j][jars[j].length - 1]}">${T(m, FLOOR + 20, x ? `${sum(j)}/${x}` : sum(j), late ? 'var(--text-danger)' : s.i !== undefined && j === c - 1 ? AMB : 'var(--text-primary)', 12, 1)}</g>`;
    }
    values.forEach((v, i) => {
      const h = v * U, t = tries[i], dealt = owner[i] !== undefined, [px, py] = pose[i] || [X(i), TABLE - h / 2];
      if (dealt) under += `<rect x="${X(i) - wide / 2}" y="${TABLE - h}" width="${wide}" height="${h}" rx="4" style="fill:none;stroke:var(--border-strong);stroke-dasharray:3 3;opacity:.7"/>`;
      let via;
      if (t !== undefined) {
        // Where it did not fit: its outline on that pile, over the limit. The dry run words it like the code.
        const m = mid(t), b = sum(t), y = FLOOR - b * U - h / 2;
        via = [[m, y, true]];
        top += `<g data-on="r${i}"><rect x="${m - wide / 2}" y="${y - h / 2}" width="${wide}" height="${h}" rx="4" style="fill:var(--bg-danger);stroke:var(--text-danger);stroke-dasharray:4 3"/>${T(m, y + 4, tight(free ? `${b + v} &gt; ${x}` : `${b} + ${v}`), 'var(--text-danger)', 11, 1)}${free ? '' : T(m, y - h / 2 - 5, `${b + v} &lt;= ${x} ✗`, 'var(--text-danger)', 11, 1)}</g>`;
      }
      // Without a thing in hand they are dealt in one go, each a little before the last one has landed.
      things.push({ id: `r${i}`, x: px, y: py, art: art(i, { v, h, U, wide, owner: owner[i] }), via, tilt: 8, after: i && dealt && (free || !s.tries && s.i === undefined) ? `r${i - 1}` : undefined, wait: i && dealt && s.i === undefined ? -280 : 0, hop: act === 'big' && v === most ? 16 : 0 });
    });
    // The limit slides up and down, and lights up when a thing goes over it.
    if (x) things.push({ id: 'limit', x: AX, y: FLOOR - x * U, lift: 0, calm: true, art: `<line data-flash="${values.map((_, i) => `r${i}`).join(' ')}" x1="0" y1="0" x2="${AW}" y2="0" style="stroke:${AMB};stroke-width:2;stroke-dasharray:7 4"/>` + T(10 - AX, -5, 'limit', AMB, 11, 0, 'start') + T(10 - AX, 12, x, AMB, 13, 1, 'start') });
    for (let j = 0; j < present; j++) {
      const late = j >= people, turn = s.i !== undefined && j === c - 1, none = act === 'none' && j >= c, told = judged && act !== 'count';
      const mood = none || told && over && late ? 'sad' : won && j < c || told && !over && j < c ? 'happy' : turn ? 'act' : j < c ? '' : 'asleep';
      things.push({ id: `kid${j}`, x: mid(j) - wide / 2 - 30, y: FLOOR, art: prop(j) + G.actor(who[j % who.length], mood, 30), op: mood === 'asleep' ? 0.55 : 1, bad: late || none, from: [AX + AW + 30, FLOOR], lift: 0, wait: late ? 450 : 0, hop: act === 'call' && !j || act === 'count' && j < c ? 9 : 0 });
    }
    top += `<line data-flash="${jars.map((_, j) => `kid${j}`).join(' ')}" x1="${LX}" y1="${FLOOR - TALL}" x2="${LX}" y2="${FLOOR + 8}" style="stroke:var(--text-pro);stroke-width:2"/>` + T(Math.min(LX, AX + AW - 14), FLOOR - TALL - 6, `${cap} = ${people}`, 'var(--text-pro)', 12, 1);
    const v = G({ key: V.view + values.join(), under, things, over: top, hop: act === 'wave' ? values.map((_, i) => `r${i}`) : undefined, party: won && V.picked === undefined });
    return { svg: base + v.svg, play: v.play };
  }

  // A small face that worries while its thing shakes, and the number beside it.
  const face = (v, h) => { const f = Math.min(1, h / 17); return `<g transform="translate(-9 ${-1.6 * f}) scale(${f})"><g class="tk-smile">${Sprites.face('', { white: true })}</g><g class="tk-worry" opacity="0">${Sprites.face('sad', { white: true })}</g></g><text x="11" y="4" text-anchor="middle" style="fill:#fff;font-size:12px;font-weight:600">${v}</text>`; };
  return { draw, take, deal, need, count, verdict, face, below: svg => `<g transform="translate(0 ${ROWS})">${svg}</g>`, HEIGHT: 372 + ROWS };
}
