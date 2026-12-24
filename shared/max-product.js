// Maximum product subarray: the drawing its three pages share, and the brute force and better pages.
// The triangle holds the product of every subarray: row = first index, column = last index. So the
// top row holds the products from the left edge and the last column the ones up to the right edge.
// Load in <head> after observe.js.
window.MaxProduct = (() => {
  const MAIN = [-1, 3, -2, -4], EX1 = [4, 5, 3, 7, 1, 2], EX2 = [-5, 0, -2];
  const LEFT = 136, TOP = 42, GRID = 116;
  const width = n => Math.min(96, 520 / n), height = n => Math.min(44, 192 / n), mid = (n, c) => LEFT + (c + 0.5) * width(n) - 2;
  const list = a => `[${a.join(', ')}]`, product = (a, i, j) => a.slice(i, j + 1).reduce((x, y) => x * y, 1);
  // A negative number turns the face upside down, the next one turns it back.
  const face = p => p > 0 ? '🙂' : p < 0 ? '🙃' : '😵';
  const over = (n, c, dx = 0) => [mid(n, c) + dx, 20];
  const ink = p => `var(--text-${p > 0 ? 'success' : p < 0 ? 'danger' : 'warning'})`;
  const chain = (a, i, j) => a.slice(i, j + 1).join(' × ') + (j > i ? ` = ${product(a, i, j)}` : '');

  // { a, cells: { 'row-column': times computed }, now: [row, column], best: 'row-column', done, bars: [[from, to, name, colour]],
  //   cur: indices in use, pick: cells can be clicked, times: show how often a cell was computed, line: [text, colour], hint, skip: name of the empty cells }
  function draw(V, o) {
    const { text: T, AMB } = V, { a, cells } = o, n = a.length, W = width(n), H = height(n);
    let g = T(10, TOP + 26, 'nums', '', 12, 0, 'start');
    a.forEach((v, i) => {
      const on = (o.cur || []).includes(i);
      if (!(o.crowd || []).includes(i)) g += T(mid(n, i), TOP - 8, i, 'var(--text-muted)', 11);
      g += `<rect x="${LEFT + i * W}" y="${TOP}" width="${W - 4}" height="40" rx="7" style="fill:var(--bg-${on ? 'warning' : v < 0 ? 'danger' : v ? 'neutral' : 'warning'});stroke:${on ? AMB : 'var(--border-strong)'};stroke-width:${on ? 2 : 1}"/>`
        + T(mid(n, i) - (v > 0 ? 0 : 11), TOP + 26, v, 'var(--text-primary)', 16, 1) + (v > 0 ? '' : V.emoji(mid(n, i) + 15, TOP + 26, v ? '🔄' : '🕳️', 14));
    });
    (o.bars || []).forEach(([from, to, name, color], q) => {
      const y = TOP + 45 + q * 12;
      g += `<rect x="${LEFT + from * W + 2}" y="${y}" width="${(to - from + 1) * W - 8}" height="4" rx="2" style="fill:${color}"/>` + T(LEFT - 10, y + 6, name, color, 11, 1, 'end');
    });
    for (let r = 0; r < n; r++) {
      const y = GRID + r * H;
      g += T(LEFT - 10, y + H / 2 + 3, `from ${r}`, 'var(--text-muted)', 11, 0, 'end');
      for (let c = r; c < n; c++) {
        const id = `${r}-${c}`, known = cells[id], best = known && o.best === id, now = o.now && o.now[0] === r && o.now[1] === c, p = product(a, r, c);
        g += `<g${o.pick ? ` data-k="${r * n + c}" role="button" tabindex="0" aria-label="Multiply nums[${r}..${c}]"` : ''} style="opacity:${o.done && !best ? 0.4 : 1}"><rect${o.done && best ? ' data-answer' : ''} x="${LEFT + c * W}" y="${y}" width="${W - 4}" height="${H - 4}" rx="6" style="fill:${best ? 'var(--bg-success)' : known ? 'var(--surface-2)' : 'transparent'};stroke:${now ? AMB : best ? 'var(--text-success)' : 'var(--border-strong)'};stroke-width:${now || best ? 2 : 1}${known ? '' : ';stroke-dasharray:3 3'}"/>`
          + (known ? `<g data-h="${id}">${T(mid(n, c), y + H / 2 + 3, p, ink(p), 15, 1)}</g>` : o.pick ? T(mid(n, c), y + H / 2 + 3, '?', 'var(--text-muted)', 12) : '')
          + (o.times && known > 1 ? T(LEFT + (c + 1) * W - 9, y + 12, `${known}×`, 'var(--text-warning)', 10, 1, 'end') : '') + '</g>';
      }
    }
    if (o.line) g += T(LEFT, 330, o.line[0], o.line[1] || 'var(--text-secondary)', 14, 1, 'start');
    else if (o.hint) g += T(LEFT, 330, o.hint, 'var(--text-muted)', 12, 0, 'start');
    return g + [['fill:var(--bg-success);stroke:var(--text-success)', 'largest so far'], ['fill:transparent;stroke:var(--border-strong);stroke-dasharray:2 2', o.skip || 'not known yet']].map(([style, t], i) => `<rect x="${LEFT + i * 130}" y="352" width="10" height="10" rx="2" style="${style}"/>` + T(LEFT + 15 + i * 130, 361, t, '', 11, 0, 'start')).join('');
  }

  const show = m => m === -Infinity ? 'INT_MIN' : m, INT = 'maxi = INT_MIN, the smallest int. Any product beats it, even a negative one.';
  const calls = { brute: n => n * (n + 1) * (n + 2) / 6, better: n => n * (n + 1) / 2 };

  // The two pages that try every subarray. redo: multiply each one from its start again (the k loop).
  function nested({ prefix, code, redo }) {
    function build(a) {
      const n = a.length, S = [], st = { a, cells: {}, mults: 0 }, all = calls.better(n);
      const P = (lines, msg, x) => S.push({ ...st, cells: { ...st.cells }, lines, msg, ...x });
      P([L('int maxProduct(')], `nums = ${list(a)}. Return the largest product of neighbouring numbers. In the triangle, the row is where a subarray starts and the column is where it ends, so there are ${all} subarrays to try.`);
      st.maxi = -Infinity; P([L('int maxi = INT_MIN;')], INT);
      st.n = n; P([L('int n = nums.size();')], `n = ${n}.`);
      // One multiplication, and maxi after it.
      const step = (i, c) => {
        const id = `${i}-${c}`, before = st.product, old = st.maxi;
        st.product *= a[c]; st.mults++; st.cells[id] = (st.cells[id] || 0) + 1;
        if (st.product > st.maxi) { st.maxi = st.product; st.best = id; }
        const flip = a[c] < 0 && before ? ` ${a[c]} is negative, so the sign flips.` : !a[c] ? ' Times 0: the product is 0, and it stays 0 for every longer subarray from here.' : '';
        return { mul: `product = ${before} * ${a[c]} = ${st.product}.${flip}`, max: `maxi = max(${show(old)}, ${st.product}) = ${st.maxi}${st.maxi === old ? '.' : ': a new largest product.'}`, now: [i, c], old,
          pills: V.pill(`${before} * ${a[c]} = ${st.product}`, 'a'), test: V.pill(`max(${show(old)}, ${st.product}) = ${st.maxi}`, st.maxi === old ? '' : 't') };
      };
      for (let i = 0; i < n; i++) {
        st.i = i; st.j = st.k = st.product = undefined;
        const loop = [[`i &lt; n → ${i} &lt; ${n}`, true]];
        if (redo) P([L('for(int i = 0;')], `i = ${i}: try every subarray that starts at index ${i}. That is row ${i} of the triangle.`, { loop });
        else { st.product = 1; P([L('for(int i = 0;'), L('long long product = 1;')], `i = ${i}: row ${i}, every subarray that starts at index ${i}. product starts at 1.${i ? '' : ' It is a long long, so the multiplication has room. The (int) later is only safe while the product fits an int.'}`, { loop }); }
        for (let j = i; j < n; j++) {
          st.j = j;
          if (!redo) {
            const before = { ...st, cells: { ...st.cells } }, r = step(i, j);
            S.push({ ...before, cells: { ...st.cells }, product: st.product, mults: st.mults, lines: [L('for(int j = i;'), L('product *= nums[j];')], msg: `j = ${j}: ${r.mul} ${j > i ? `One multiplication is enough, because product already holds nums[${i}..${j - 1}].` : ''}`, now: r.now, pills: r.pills });
            P([L('maxi = max(')], r.max, { now: r.now, pills: r.test });
            continue;
          }
          st.k = undefined; st.product = 1;
          P([L('for(int j = i;'), L('long long product = 1;')], `j = ${j}: the subarray nums[${i}..${j}] = ${list(a.slice(i, j + 1))}. product goes back to 1${j > i ? `, so the product of nums[${i}..${j - 1}] is thrown away and multiplied again.` : '.'}${i + j ? '' : ' It is a long long, so the multiplication has room. The (int) later is only safe while the product fits an int.'}`, { now: [i, j], loop: [[`j &lt; n → ${j} &lt; ${n}`, true]] });
          for (let k = i; k <= j; k++) {
            st.k = k;
            const r = step(i, k), again = st.cells[`${i}-${k}`];
            P([L('for(int k = i;'), L('product *= nums[k];'), L('maxi = max(')], `k = ${k}: ${r.mul} ${r.max}${again > 1 ? ` nums[${i}..${k}] was already known: this is the ${again}${['nd', 'rd'][again - 2] || 'th'} time.` : ''}`, { now: r.now, pills: r.pills + r.test });
          }
        }
      }
      st.i = n; st.j = st.k = st.product = undefined;
      P([L('for(int i = 0;')], `i = ${n}: the loop ends. Every subarray was tried.`, { loop: [[`i &lt; n → ${n} &lt; ${n}`, false]] });
      const [r, c] = st.best.split('-').map(Number);
      P([L('return maxi;')], `return ${st.maxi}, the product of nums[${r}..${c}] = ${list(a.slice(r, c + 1))}. `
        + (redo ? `${st.mults} multiplications for only ${all} subarrays: the k loop starts over each time. Three nested loops take O(n³) time and O(1) space. Without the k loop it would be ${all} multiplications: that is the better approach.`
          : `${st.mults} multiplications, one per subarray. The brute force needs ${calls.brute(n)}. Two nested loops take O(n²) time and O(1) space.`), { done: true, res: st.maxi });
      return S;
    }
    const V = Observe.create({ prefix, code,
      views: [{ key: 'code', tab: 'Dry run', a: MAIN }, { key: 'ex1', tab: 'Example 1', a: EX1 }, { key: 'ex2', tab: 'Example 2', a: EX2 }].map(v => ({ ...v, build: () => build(v.a), pace: 1500 })),
      draw(s) {
        const n = s.a.length, inside = s.i < n && s.j !== undefined, end = redo ? s.k : s.j, at = end === undefined ? s.i < n ? s.i : s.done ? +s.best.split('-')[1] : s.i === n ? n - 1 : 0 : end, on = s.now && end !== undefined && s.product !== undefined;
        return { svg: draw(V, { ...s, times: redo, cur: end === undefined ? [] : [end], crowd: [at], bars: inside ? [[s.i, s.j, 'i to j', 'var(--text-accent)']] : [], line: s.done ? [chain(s.a, ...s.best.split('-').map(Number)), 'var(--text-success)'] : on ? [chain(s.a, s.i, end), ink(s.product)] : null }),
          actor: { at: over(n, at), faces: ['🙂', '🙂', on ? face(s.product) : s.done ? face(s.res) : '🙂'] } };
      },
      cond: s => s.pills || '<i>every start i, every end j</i>',
      vars: s => [['n', s.n], ['i', s.i], ['j', s.j], ...(redo ? [['k', s.k], ['nums[k]', s.k === undefined ? undefined : s.a[s.k]]] : [['nums[j]', s.j === undefined ? undefined : s.a[s.j]]]), ['product', s.product], ['maxi', s.maxi === undefined ? undefined : show(s.maxi)], ['multiplications', s.mults]] });
    const L = V.line;
    V.start();
    return V;
  }
  return { MAIN, EX1, EX2, INT, draw, nested, product, chain, list, face, over, ink, show, calls };
})();
