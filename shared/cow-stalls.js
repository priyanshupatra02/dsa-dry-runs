// Stall row + to-scale number line for the aggressive cows dry runs.
// The cows are drawn (shared/sprites.js) and keep their place in line, so a cow that is too close to the
// last one shakes its head and tries the next stall. Load in <head> after cast.js.
// Written once here; each page calls CowStalls.render(el, state) from its own render().
//
// state fields (all optional except nums):
//   title    heading, e.g. 'With sort: [0, 3, 4, 7, 9, 10]'
//   nums     stall positions in the order the page holds them
//   cows     indices into nums that have a cow, in placement order
//   skip     indices that were checked and skipped (too close)
//   cur      index being checked now (blue border, filled dot on the line)
//   count, k cowsCount pill: "cowsCount = count / k" (hidden when count is undefined)
//   cmp      { from, to, gap, ok }: last_cow_placed, nums[i], max_gap, whether it fits.
//            Draws a dashed span from -> to and writes the comparison under the line.
//   done     the answer is returned: the cows cheer
//   caption  text under the line when there is no cmp
(() => {
  const COW = '🐮';
  const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  function line({ nums, cur, cmp }) {
    const W = 520, P = 16, lo = Math.min(...nums), hi = Math.max(...nums);
    const X = v => P + (hi === lo ? (W - 2 * P) / 2 : ((v - lo) / (hi - lo)) * (W - 2 * P));
    const AY = 88; // axis y
    let h = `<line x1="${X(lo)}" y1="${AY}" x2="${X(hi)}" y2="${AY}" class="cs-axis"/>`;
    if (cmp) {
      const a = X(cmp.from), b = X(cmp.to), cls = cmp.ok ? 'ok' : 'bad';
      h += `<line x1="${a}" y1="${AY - 58}" x2="${b}" y2="${AY - 58}" class="cs-span ${cls}"/>`;
      h += `<text x="${(a + b) / 2}" y="${AY - 63}" text-anchor="middle" class="cs-d ${cls}">${cmp.to - cmp.from}</text>`;
    }
    const curV = cur !== undefined && cur >= 0 ? nums[cur] : undefined;
    [...new Set(nums)].sort((x, y) => x - y).forEach(v => {
      h += `<circle cx="${X(v)}" cy="${AY}" r="6" class="cs-dot${v === curV ? ' cur' : ''}"/>`;
      h += `<text x="${X(v)}" y="${AY + 24}" text-anchor="middle" class="cs-lab">${v}</text>`;
    });
    return `<svg viewBox="0 0 ${W} 120" width="100%" class="cs-line" aria-hidden="true">${h}</svg>`;
  }

  // Placed cows stand at their stalls. The next one tries the stall that is being checked.
  function herd(el, { nums, cows, cur, cmp, k, count, done }) {
    const W = 520, P = 16, lo = Math.min(...nums), hi = Math.max(...nums), X = v => P + (hi === lo ? (W - 2 * P) / 2 : ((v - lo) / (hi - lo)) * (W - 2 * P));
    const next = count !== undefined && cur >= 0 && cur < nums.length && !cows.includes(cur) && cows.length < (k ?? Infinity) ? [cur] : [];
    const short = count !== undefined && k !== undefined && cur === undefined && cows.length > 1 && cows.length < k;
    cast(el.id, el.querySelector('.cs-line'), { party: done, actors: [...cows, ...next].map((j, i) => ({ id: i, who: COW, feet: [X(nums[j]), 80], size: 24,
      mood: done ? 'happy' : j === next[0] && cmp && !cmp.ok || short ? 'sad' : '', act: j === cur && !!cmp && cmp.ok })) });
  }

  function render(el, s) {
    const cows = s.cows || [], skip = s.skip || [];
    const cells = s.nums.map((v, j) => {
      const cls = ['cs-cell', cows.includes(j) && 'cow', skip.includes(j) && 'skip', j === s.cur && 'cur'].filter(Boolean).join(' ');
      return `<div class="cs-slot"><div class="cs-emoji">${cows.includes(j) ? Sprites.inline(COW) : ''}</div><div class="${cls}"><b>${v}</b><small>${j}</small></div></div>`;
    }).join('');
    const pill = s.count === undefined ? '' :
      `<span class="cs-pill${s.k !== undefined && s.count >= s.k ? ' done' : ''}">cowsCount = ${s.count}${s.k !== undefined ? ` / ${s.k}` : ''}</span>`;
    let cap = s.caption || '';
    if (s.cmp) {
      const { from, to, gap, ok } = s.cmp, d = to - from;
      cap = `${to} − ${from} = ${d} ${ok ? '≥' : '<'} ${gap} → ${ok ? `place a cow ${COW} at ${to}.` : `too close, skip ${to}.`}`;
    }
    el.innerHTML =
      `<div class="cs-head"><span class="cs-title">${esc(s.title || '')}</span>${pill}</div>` +
      `<div class="cs-row">${cells}</div>` + line({ ...s, cows }) +
      `<div class="cs-cap">${Sprites.inline(esc(cap)) || '&nbsp;'}</div>`;
    herd(el, { ...s, cows });
  }

  window.CowStalls = { render };
})();
