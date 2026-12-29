// Subtle step animations for every dry-run page. Loaded by shared/dry-run.js.
//
// Pages redraw a step by replacing innerHTML, so the old elements are gone and CSS transitions
// have nothing to run on. Instead, this file keeps a snapshot of the last step, compares it with
// the new one after each redraw (before the browser paints), and animates only what changed:
//   diagram   pointers and labels spring to their new place, bars resize, colours fade, new shapes
//             fade in, a cell that lights up pops, discarded cells recede one after another
//   values    variable cards with a new value pulse
//   code      the highlight glides from the old line to the new one
//   the rest  changed text and new rows fade
//   answer    the cell or card marked data-answer gives one small pulse when it appears
// Pages need no animation code. They only put data-answer on the answer's box, on the step that
// returns it, and leave it out when nothing was found. A layer marked data-own is animated by the
// page itself (the monkey in Koko eating bananas), so everything here ignores it. Shapes in data-under are covered by others, and nothing starts from them in the next step. Skipped for prefers-reduced-motion and while dragging the slider.
(() => {
  // A damped spring (stiffness 400, damping 28) sampled into a CSS easing: about 5% overshoot, then rest.
  const spring = (() => {
    const w = 20, z = 0.7, wd = w * Math.sqrt(1 - z * z), secs = 0.45, n = 30;
    const at = t => 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
    const css = `linear(${Array.from({ length: n + 1 }, (_, i) => (i === n ? 1 : at(secs * i / n)).toFixed(3)).join(', ')})`;
    return CSS.supports('transition-timing-function', css) ? css : 'cubic-bezier(.3, .7, .3, 1)';
  })();
  const MOVE = { duration: 450, easing: spring };
  const POP = { duration: 320, easing: 'ease-out' };
  const STAGGER = 35; // ms between discarded cells
  const FADE = { duration: 240, easing: 'ease-out' };
  const PULSE = { duration: 650, easing: 'ease-out' };
  const FOUND = { duration: 560, delay: 180, easing: 'ease-in-out' };
  const SHAPES = 'rect, circle, line, text, polygon, path, g, use'; // use: a drawing from shared/sprites.js
  const GEO = { rect: ['x', 'y', 'width', 'height'], circle: ['cx', 'cy', 'r'], text: ['x', 'y'], use: ['x', 'y'], line: ['x1', 'y1', 'x2', 'y2'] };
  const SVG_STYLE = ['fill', 'stroke', 'opacity', 'fillOpacity', 'strokeWidth'];
  const HTML_STYLE = ['backgroundColor', 'color', 'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor', 'opacity'];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const pick = (cs, props) => Object.fromEntries(props.map(p => [p, cs[p]]));
  const same = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 0.01);
  const sameStyle = (a, b) => Object.keys(b).every(k => a[k] === b[k]);
  const ownText = n => [...n.childNodes].filter(c => c.nodeType === 3).map(c => c.data).join('').trim();

  // Numbers that place a shape. Polygon points and path data are read as a flat list.
  function geometry(n, tag) {
    if (GEO[tag]) return GEO[tag].map(a => parseFloat(n.getAttribute(a)) || 0);
    if (tag === 'g') return n.firstElementChild ? geometry(n.firstElementChild, n.firstElementChild.localName) : [];
    return ((n.getAttribute(tag === 'path' ? 'd' : 'points') || '').match(/-?\d*\.?\d+(?:e-?\d+)?/gi) || []).map(Number);
  }

  function readSvg(svg) {
    return [...svg.querySelectorAll(SHAPES)].filter(n => !n.closest('defs, [data-own]')).map(n => {
      const tag = n.localName, cs = getComputedStyle(n);
      return { n, tag, geo: geometry(n, tag), text: tag === 'text' ? n.textContent.trim() : tag === 'use' ? n.getAttribute('href') + (n.dataset.key || n.dataset.b || '') : '', style: pick(cs, SVG_STYLE), dash: cs.strokeDasharray };
    });
  }

  // Flat maps of the whole root: HTML elements by position in the tree, and the shapes of each svg.
  function snapshot(root) {
    const html = new Map(), svgs = new Map(), paths = new Map();
    const walk = (n, path) => {
      if (n.matches('button, input, script, style, .dr-nav, .dr-controls, .dr-grip, .dr-code-bar, [data-own]')) return;
      if (n.localName === 'svg') { svgs.set(path, readSvg(n)); paths.set(path, n); return; }
      html.set(path, { n, tag: n.localName, text: ownText(n), style: pick(getComputedStyle(n), HTML_STYLE) });
      [...n.children].forEach((c, i) => walk(c, `${path}/${i}`));
    };
    walk(root, '');
    return { html, svgs, paths };
  }

  // Constant offset between two point lists, or null when the shape itself changed.
  function shift(tag, a, b) {
    if (!b.length || a.length !== b.length || a.length % 2) return null;
    const dx = a[0] - b[0], dy = a[1] - b[1];
    return a.every((v, i) => Math.abs(v - b[i] - (i % 2 ? dy : dx)) < 0.5) ? [dx, dy] : null;
  }

  // Highlight fills are tinted; resting cells are plain grey.
  const tinted = c => { const [r, g, b] = (c.match(/[\d.]+/g) || []).map(Number); return /^rgb/.test(c) && Math.max(r, g, b) - Math.min(r, g, b) > 6; };
  const isCell = ([, , w, h]) => w >= 20 && w <= 90 && h >= 20 && h <= 90;

  function animateSvg(before, after) {
    let olds = before.filter(a => !a.n.closest('[data-under]')), news = after.slice();
    const pairs = [];
    // Pair leftovers that `test` accepts, nearest first choice, and take them off both lists.
    const match = test => {
      news = news.filter(b => {
        let best = null, dist = Infinity;
        for (const a of olds) {
          if (a.tag !== b.tag || !test(a, b)) continue;
          const d = Math.hypot((a.geo[0] || 0) - (b.geo[0] || 0), (a.geo[1] || 0) - (b.geo[1] || 0));
          if (d < dist) { best = a; dist = d; }
        }
        if (!best) return true;
        olds.splice(olds.indexOf(best), 1);
        pairs.push([best, b]);
        return false;
      });
    };
    const label = t => t.replace(/[-\d.,\s]+/g, ' ').trim();
    const look = (a, b) => a.dash === b.dash && sameStyle(a.style, b.style);
    match((a, b) => same(a.geo, b.geo) && a.text === b.text && look(a, b)); // unchanged
    match((a, b) => (b.tag === 'use' || b.tag === 'text' && label(b.text) !== '') && a.text === b.text); // same label or drawing, moved
    match((a, b) => b.tag === 'text' && label(b.text) !== '' && label(a.text) === label(b.text)); // "mid 4" -> "mid 7"
    match((a, b) => same(a.geo, b.geo)); // same place, new colour or text
    match((a, b) => b.tag !== 'text' && b.tag !== 'use' && b.tag !== 'g' && look(a, b)); // same look, moved or resized

    const lit = [];
    let dropped = 0;
    for (const [a, b] of pairs) {
      // A cell group that dims has left the search range.
      if (b.tag === 'g' && b.style.opacity < 0.5 && a.style.opacity > 0.9) {
        const wait = { delay: STAGGER * Math.min(dropped++, 12), fill: 'backwards' };
        b.n.animate([{ opacity: a.style.opacity }, { opacity: b.style.opacity }], { ...FADE, ...wait });
        b.n.animate([{ transform: 'translateY(0px)' }, { transform: 'translateY(5px)' }, { transform: 'translateY(0px)' }], { ...MOVE, easing: 'ease-out', ...wait });
        continue;
      }
      if (b.tag === 'rect' && a.style.fill !== b.style.fill && tinted(b.style.fill) && same(a.geo, b.geo) && isCell(b.geo) && !b.n.hasAttribute('data-answer')) lit.push(b.n);
      const from = {}, to = {};
      for (const k of SVG_STYLE) if (a.style[k] !== b.style[k]) { from[k] = a.style[k]; to[k] = b.style[k]; }
      if (Object.keys(from).length) b.n.animate([from, to], FADE);
      if (b.tag === 'g') continue;
      if (!same(a.geo, b.geo)) {
        if (b.tag === 'rect' || b.tag === 'circle') {
          const frame = g => Object.fromEntries(GEO[b.tag].map((k, i) => [k, `${g[i]}px`]));
          b.n.animate([frame(a.geo), frame(b.geo)], MOVE);
        } else {
          const d = shift(b.tag, a.geo, b.geo);
          if (d) b.n.animate([{ transform: `translate(${d[0]}px, ${d[1]}px)` }, { transform: 'translate(0px, 0px)' }], MOVE);
          else b.n.animate([{ opacity: 0 }, { opacity: b.style.opacity }], FADE);
        }
      } else if (a.text !== b.text) b.n.animate([{ opacity: 0.2 }, { opacity: b.style.opacity }], FADE);
    }
    if (lit.length <= 8) for (const n of lit) grow(n, 0.07, POP);
    for (const b of news) if (b.tag !== 'g') b.n.animate([{ opacity: 0 }, { opacity: b.style.opacity }], FADE);
  }

  // Highlighted code lines as runs of neighbours: [[first, last], ...] by position in the panel.
  function runs(code) {
    const out = [];
    if (code) [...code.children].forEach((line, i) => {
      if (!line.classList.contains('on')) return;
      const run = out[out.length - 1];
      if (run && run[1] === i - 1) run[1] = i; else out.push([i, i]);
    });
    return out;
  }

  // Slide a temporary bar from each old run to its new one, behind the text. The lines' own
  // highlight hides meanwhile and takes over when the bar arrives, so nothing stays behind.
  // Returns the lines whose background the bar is standing in for.
  function glide(code, olds, news) {
    const covered = new Set(), side = code && code.closest('.dr-side'), lines = code ? [...code.children] : [];
    if (!side) return covered;
    const origin = side.getBoundingClientRect();
    const box = ([i, j]) => {
      const a = lines[i].getBoundingClientRect(), b = lines[j].getBoundingClientRect();
      return { top: a.top - origin.top - side.clientTop + side.scrollTop, left: a.left - origin.left - side.clientLeft + side.scrollLeft, width: a.width, height: b.bottom - a.top };
    };
    news.slice(0, olds.length).forEach((to, k) => {
      const from = olds[k];
      if (from[1] >= lines.length || (from[0] === to[0] && from[1] === to[1])) return;
      const look = getComputedStyle(lines[to[0]]), a = box(from), b = box(to);
      const bar = document.createElement('div');
      bar.className = 'dr-glide';
      bar.style.cssText = `top:${b.top}px;left:${b.left}px;width:${b.width}px;height:${b.height}px;background:${look.backgroundColor};border-radius:${look.borderRadius}`;
      side.append(bar);
      bar.animate([{ transform: `translateY(${a.top - b.top}px)`, height: `${a.height}px` }, { transform: 'translateY(0px)', height: `${b.height}px` }], MOVE).onfinish = () => bar.remove();
      for (const [run, hide] of [[from, false], [to, true]]) for (let i = run[0]; i <= run[1]; i++) {
        covered.add(lines[i]);
        if (hide) lines[i].animate([{ backgroundColor: 'transparent' }, { backgroundColor: 'transparent' }], MOVE);
      }
    });
    return covered;
  }

  function animateHtml(before, after, vars, covered) {
    const fresh = new Set(), pulsed = new Set();
    for (const [path, b] of after) {
      const a = before.get(path), parent = path.slice(0, path.lastIndexOf('/'));
      if (path && fresh.has(parent)) { fresh.add(path); continue; } // the new ancestor already fades in
      if (!a || a.tag !== b.tag) {
        fresh.add(path);
        // Table rows ignore transforms in some browsers, so only fade them.
        const rise = b.tag === 'tr' || b.tag === 'td' ? {} : { transform: 'translateY(4px)' };
        b.n.animate([{ opacity: 0, ...rise }, { opacity: b.style.opacity }], FADE);
        continue;
      }
      if (a.text !== b.text) {
        let card = vars && vars.contains(b.n) ? b.n : null;
        while (card && card !== vars && card.parentElement !== vars) card = card.parentElement;
        if (card && card !== vars) {
          // A value cleared back to "–" is not news, so it changes quietly.
          if (!pulsed.has(card) && b.text !== '–') card.animate([{ boxShadow: 'inset 0 0 0 1.5px var(--text-accent)' }, { boxShadow: 'inset 0 0 0 1.5px transparent' }], PULSE);
          pulsed.add(card);
        } else b.n.animate([{ opacity: 0.25 }, { opacity: b.style.opacity }], FADE);
      }
      const from = {}, to = {};
      for (const k of HTML_STYLE) if (a.style[k] !== b.style[k] && !(k === 'backgroundColor' && covered.has(b.n))) { from[k] = a.style[k]; to[k] = b.style[k]; }
      if (Object.keys(from).length) b.n.animate([from, to], FADE);
    }
  }

  const answers = root => [...root.querySelectorAll('[data-answer]')];

  // Scale a cell up and back once. In a diagram, the shapes sitting on it (its text, a ring around
  // it) grow with it about the same centre.
  function grow(cell, most, timing) {
    const size = (w, h) => 1 + Math.min(most, 12 / Math.max(w, h)); // wide cards grow by fewer percent
    const beat = (n, frame, s) => n.animate([1, s, 1].map(k => ({ transform: frame(k) })), { ...timing, composite: 'add' });
    const svg = cell.ownerSVGElement;
    if (!svg) { beat(cell, k => `scale(${k})`, size(cell.offsetWidth, cell.offsetHeight)); return; }
    const box = cell.getBBox(), cx = box.x + box.width / 2, cy = box.y + box.height / 2;
    for (const n of svg.querySelectorAll('rect, circle, text')) {
      if (n.closest('defs, [data-own]')) continue;
      const b = n.getBBox(), dx = Math.abs(b.x + b.width / 2 - cx), dy = Math.abs(b.y + b.height / 2 - cy);
      if (dx > box.width / 2 || dy > box.height / 2 || b.width > box.width * 1.4 || b.height > box.height * 1.4) continue;
      beat(n, k => `translate(${cx}px, ${cy}px) scale(${k}) translate(${-cx}px, ${-cy}px)`, size(box.width, box.height));
    }
  }

  // The answer gets a bigger, slower beat than a cell that merely lights up.
  const pulse = cell => grow(cell, 0.16, FOUND);

  function watch(root) {
    const vars = document.getElementById(`${root.dataset.prefix}-vars`), code = document.getElementById(`${root.dataset.prefix}-code`);
    // Finish anything still running, so snapshots hold final colours and fast stepping never piles up.
    const settle = () => {
      root.querySelectorAll('.dr-glide').forEach(bar => bar.remove());
      for (const a of root.getAnimations({ subtree: true })) {
        if (!a.effect.target.closest('button, .dr-nav, .dr-controls, .dr-grip, .dr-code-bar, [data-own]')) a.cancel();
      }
    };
    let last = snapshot(root), lastRuns = runs(code), lastTime = 0, scrubbing = false, answered = answers(root).length > 0;
    document.addEventListener('input', e => {
      if (!e.target.matches('input[type="range"]')) return;
      scrubbing = true;
      setTimeout(() => { scrubbing = false; });
    }, true);
    new MutationObserver(records => {
      const chrome = '.dr-nav, .dr-controls, .dr-grip, .dr-code-bar, [data-own]';
      if (records.every(r => r.target === root || r.target.classList?.contains('dr-side') || (r.target.nodeType === 1 ? r.target : r.target.parentElement)?.closest(chrome))) return;
      // A page that redraws only its svg frame after frame is running its own animation (gas station
      // binary search zooms its axis). Keep the snapshot current and leave the drawing alone.
      const time = performance.now(), gap = time - lastTime;
      lastTime = time;
      if (gap < 80 && records.every(r => r.target.nodeType === 1 && r.target.closest('svg'))) {
        for (const svg of new Set(records.map(r => r.target.closest('svg')))) {
          for (const path of last.svgs.keys()) if (last.paths.get(path) === svg) last.svgs.set(path, readSvg(svg));
        }
        return;
      }
      settle();
      const found = answers(root), arrived = found.length > 0 && !answered;
      answered = found.length > 0;
      const now = snapshot(root), before = last, nowRuns = runs(code), oldRuns = lastRuns;
      last = now;
      lastRuns = nowRuns;
      if (scrubbing || reduced.matches) return;
      animateHtml(before.html, now.html, vars, glide(code, oldRuns, nowRuns));
      for (const [path, shapes] of now.svgs) if (before.svgs.has(path)) animateSvg(before.svgs.get(path), shapes);
      if (arrived) found.forEach(pulse);
    }).observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'style'] });
  }

  const root = document.querySelector('[data-dry-run]');
  if (root && root.animate && root.getAnimations) watch(root);
})();
