// Debug logger for every dry-run page. Loaded by shared/dry-run.js only when debugging is on:
//   turn on   open a page with ?debug (or ?debug=1, which also remembers it in localStorage)
//   turn off  open a page with ?debug=0
// Then open the browser console. Each step logs one collapsed group: step number, highlighted
// code line(s), the message, the variable cards and the page's raw step snapshot (S[step]).
// It also warns about drawing bugs it can spot from the page alone:
//   - a step that highlights no code line, or a blank or comment line
//   - an empty message
//   - "undefined" / "NaN" in the variables or the diagram, or a NaN svg coordinate
//   - diagram text drawn outside the svg (clipped labels, like a pointer at x = NaN)
// Pages need no code for this. In the console, DryRunDebug.dump() prints every step as a table.
(() => {
  const root = document.querySelector('[data-dry-run]');
  if (!root) return;
  const p = root.dataset.prefix;
  const $ = id => document.getElementById(`${p}-${id}`);
  const TAG = `%c[dry-run:${p}]`, CSS = 'color:#7F77DD;font-weight:600';
  const log = (...a) => console.log(TAG, CSS, ...a);
  const warn = (...a) => console.warn(TAG, CSS, ...a);

  // The page's step list, when it keeps one in a top-level S (every page does today).
  const steps = () => { try { return Function('return typeof S !== "undefined" ? S : null')(); } catch { return null; } };
  const counter = $('count') || $('cnt');
  const stepNo = () => {
    const t = counter ? counter.textContent : '', m = t.match(/step\s+(\d+)\s*(?:\/|of)\s*(\d+)/i) || t.match(/(\d+)\s*(?:\/|of)\s*(\d+)/);
    return m ? { n: +m[1], total: +m[2] } : null;
  };
  // A code line's text without its line-number span.
  const lineText = el => [...el.childNodes].filter(n => !(n.nodeType === 1 && n.classList.contains('n'))).map(n => n.textContent).join('');
  const isComment = el => el.classList.contains('cm') || !!el.querySelector('.cm') || /^\s*(\/\/|\/\*|\*)/.test(lineText(el));
  const BAD = /\b(undefined|NaN)\b/;

  function readVars() {
    const box = $('vars');
    if (!box) return null;
    const out = {};
    for (const card of box.children) {
      const k = card.firstElementChild, v = card.lastElementChild;
      if (k && v && k !== v) out[k.textContent.trim()] = v.textContent.trim();
    }
    return out;
  }

  function checkSvg(svg, problems) {
    const vb = svg.viewBox && svg.viewBox.baseVal;
    for (const el of svg.querySelectorAll('*')) {
      for (const a of el.attributes) {
        if (/NaN|undefined/.test(a.value)) problems.push(`svg <${el.tagName} ${a.name}="${a.value}">`);
      }
      if (el.tagName === 'text' && el.children.length === 0 && BAD.test(el.textContent)) problems.push(`svg text "${el.textContent}"`);
    }
    if (!vb || !vb.width) return;
    for (const t of svg.querySelectorAll('text')) {
      if (!t.textContent.trim() || t.closest('[data-own]')) continue; // that layer is moved with transforms, which getBBox ignores
      let b; try { b = t.getBBox(); } catch { continue; }
      if (!b.width) continue;
      if (b.x < vb.x - 1 || b.y < vb.y - 1 || b.x + b.width > vb.x + vb.width + 1 || b.y + b.height > vb.y + vb.height + 1) {
        problems.push(`svg text "${t.textContent.trim()}" is drawn outside the svg (x ${b.x.toFixed(0)}, y ${b.y.toFixed(0)})`);
      }
    }
  }

  let lastKey = '';
  function report() {
    const at = stepNo(), msg = $('msg'), code = $('code');
    const on = code ? [...code.querySelectorAll('.on')] : [];
    const lines = on.map(el => lineText(el).trim());
    const text = msg ? msg.textContent.trim() : '';
    const key = `${at && at.n}|${lines.join('\n')}|${text}`;
    if (key === lastKey) return;
    lastKey = key;

    const problems = [];
    if (code && code.offsetParent && !on.length) problems.push('no code line is highlighted');
    for (const el of on) {
      if (!lineText(el).trim()) problems.push('highlighted line is blank');
      else if (isComment(el)) problems.push(`highlighted line is a comment: "${lineText(el).trim()}"`);
    }
    if (msg && !text) problems.push('message is empty');
    const vars = readVars();
    if (vars) for (const [k, v] of Object.entries(vars)) if (BAD.test(v)) problems.push(`variable ${k} shows "${v}"`);
    for (const svg of root.querySelectorAll('svg')) checkSvg(svg, problems);

    const S = steps(), snap = S && at ? S[at.n - 1] : null;
    console.groupCollapsed(`${TAG} step ${at ? `${at.n} / ${at.total}` : '?'}${problems.length ? `  ⚠ ${problems.length}` : ''}  ${lines[0] || ''}`, CSS);
    if (lines.length) console.log('line', lines.length > 1 ? lines : lines[0]);
    console.log('msg ', text);
    if (vars) console.table(vars);
    if (snap) console.log('snapshot', snap);
    console.groupEnd();
    for (const pr of problems) warn(`step ${at ? at.n : '?'}: ${pr}`);
  }

  // Pages redraw by replacing innerHTML. Report once the page stops redrawing for a moment, so a page
  // that animates its own drawing (gas station binary search zooms its axis) is checked at rest.
  let timer = 0;
  new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(report, 200);
  }).observe(root, { subtree: true, childList: true, characterData: true });

  addEventListener('error', e => warn('page error:', e.message, `${e.filename || ''}:${e.lineno || ''}`));

  window.DryRunDebug = {
    report,
    // Every step of the page's S as a table: message plus the line(s) it highlights.
    dump() {
      const S = steps();
      if (!S) return warn('this page keeps no top-level S');
      console.table(S.map((s, i) => ({ step: i + 1, line: s.line ?? s.lines ?? s.hl ?? s.l, msg: s.msg })));
    },
  };

  const S = steps(), at = stepNo();
  log(`debug on: problem "${root.dataset.dryRun}", ${S ? S.length : at ? at.total : '?'} steps. ?debug=0 turns it off.`);
  report();
})();
