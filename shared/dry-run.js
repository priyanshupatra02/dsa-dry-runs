// Shared behaviour for every dry-run page. Needs shared/problems.js loaded first.
//
// A page opts in by marking its root element:
//   <div class="gp" data-dry-run="gas-station" data-prefix="gp">
// data-dry-run is the problem id from problems.js. data-prefix is the prefix of the page's
// control ids (gp-prev, gp-next, gp-play). Pages that need custom behaviour can call
// DryRun.mount({ root, problem, controls, code, onNext, onPrev, onPlay }) themselves instead.
(() => {
  const HERE = document.currentScript.src;

  // Site logo as the tab icon, so pages don't each need a <link rel="icon">.
  if (!document.querySelector('link[rel~="icon"]')) {
    const icon = document.createElement('link');
    icon.rel = 'icon'; icon.type = 'image/svg+xml'; icon.href = new URL('logo.svg', HERE).href;
    document.head.append(icon);
  }

  const findProblem = id => (window.DRY_RUNS_FLAT ? window.DRY_RUNS_FLAT() : []).find(p => p.id === id) || null;

  const el = (tag, attrs = {}, text) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (text) n.textContent = text;
    return n;
  };

  const SITE = new URL('../', HERE).href, pageOf = url => new URL(url).pathname.split('/').pop();

  // The page before this one in the browser's history, when it belongs to this site: its URL, or null.
  function previousPage() {
    const nav = window.navigation;
    if (nav && nav.currentEntry) {
      const url = nav.entries()[nav.currentEntry.index - 1]?.url;
      return url && url.startsWith(SITE) ? url : null;
    }
    return history.length > 1 && document.referrer.startsWith(SITE) ? document.referrer : null;
  }

  // Arrow that pops the browser's own history, so it always agrees with the browser's back button.
  // Opened from a bookmark or another site there is nothing to pop, so it goes to the home page.
  function buildBack() {
    const prev = previousPage(), page = prev && pageOf(prev);
    const from = page && window.DRY_RUNS_FLAT().find(p => p.approaches.some(a => a.href === page));
    const label = `Back to ${from ? from.name : 'all dry runs'}`;
    const back = el('a', { href: './', class: 'dr-back', 'aria-label': label, title: label });
    back.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
    back.addEventListener('click', e => {
      if (!prev || !plainClick(e)) return;
      e.preventDefault();
      history.back();
    });
    return back;
  }
  const plainClick = e => e.button === 0 && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

  // Search over every page of the site: one result per approach, names that match come first.
  function findPages(query) {
    const norm = s => s.toLowerCase().replace(/\s+/g, ' ').trim(), terms = norm(query).split(' ').filter(Boolean);
    const has = s => terms.every(t => norm(s).includes(t));
    const all = window.DRY_RUNS_FLAT().flatMap(p => p.approaches.map(a => ({ p, a })))
      .filter(({ p, a }) => has([p.topic, p.group, p.name, p.input, a.label, a.time, a.input].join(' ')));
    return [...all.filter(r => has(r.p.name)), ...all.filter(r => !has(r.p.name))];
  }

  function buildSearch() {
    const mac = /mac|iphone|ipad/i.test(navigator.userAgentData?.platform || navigator.platform || '');
    const box = el('div', { class: 'dr-search', role: 'search' });
    const input = el('input', {
      type: 'search', placeholder: 'Search problems', autocomplete: 'off', spellcheck: 'false', role: 'combobox', 'aria-label': 'Search dry runs',
      'aria-expanded': 'false', 'aria-controls': 'dr-results', 'aria-autocomplete': 'list', 'aria-keyshortcuts': 'Meta+K Control+K /',
    });
    const list = el('div', { class: 'dr-results', id: 'dr-results', role: 'listbox', 'aria-label': 'Dry runs', hidden: '' });
    box.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
    box.append(input, el('kbd', {}, mac ? '⌘K' : 'Ctrl K'), list);
    const here = pageOf(location.href);
    let active = -1;
    const pick = i => {
      const rows = [...list.querySelectorAll('a')];
      active = rows.length ? (i + rows.length) % rows.length : -1;
      rows.forEach((r, j) => r.setAttribute('aria-selected', j === active));
      if (rows[active]) { input.setAttribute('aria-activedescendant', rows[active].id); rows[active].scrollIntoView({ block: 'nearest' }); }
      else input.removeAttribute('aria-activedescendant');
    };
    const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
    const open = () => {
      list.replaceChildren(...findPages(input.value).map(({ p, a }, i) => {
        const row = el('a', { href: a.href, id: `dr-result-${i}`, role: 'option', tabindex: '-1' });
        if (a.href === here) row.setAttribute('aria-current', 'page');
        row.append(el('b', {}, p.name), el('span', {}, `${a.tab} · ${a.time}${a.href === here ? ' · this page' : ''}`));
        return row;
      }));
      if (!list.children.length) list.append(el('p', {}, 'No dry runs match.'));
      list.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      list.scrollTop = 0;
      pick(0);
    };
    // Leaves nothing typed behind, so coming back to this page finds it as it was.
    const leave = () => { input.value = ''; close(); input.blur(); };
    input.addEventListener('focus', open);
    input.addEventListener('click', () => { if (list.hidden) open(); });
    input.addEventListener('input', open);
    input.addEventListener('blur', close);
    input.addEventListener('keydown', e => {
      if (e.isComposing) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (list.hidden) open(); else pick(active + (e.key === 'ArrowDown' ? 1 : -1)); }
      else if (e.key === 'Enter') { e.preventDefault(); if (!list.hidden) list.querySelector('[aria-selected=true]')?.click(); }
      else if (e.key === 'Escape') { e.preventDefault(); leave(); }
    });
    // Keep the focus in the field while a result is pressed, or the list would close before the click.
    list.addEventListener('mousedown', e => e.preventDefault());
    list.addEventListener('click', e => {
      const row = e.target.closest('a');
      if (!row || !plainClick(e)) return;
      if (row.hasAttribute('aria-current')) e.preventDefault(); // already here: don't stack the page on itself
      leave();
    });
    document.addEventListener('keydown', e => {
      const typing = e.target.matches('input:not([type=range]), textarea, select, [contenteditable]');
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' || e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        input.focus();
        input.select();
      }
    });
    return box;
  }

  // Back arrow, home link and search, plus approach tabs when the problem has more than one approach.
  function buildNav(problem) {
    const nav = el('nav', { class: 'dr-nav', 'aria-label': 'Dry run navigation' });
    const home = el('a', { href: './', class: 'dr-home' }, 'All dry runs');
    home.prepend(el('img', { src: new URL('logo.svg', HERE).href, alt: '' }));
    nav.append(buildBack(), home, buildSearch());
    if (problem && problem.approaches.length > 1) {
      const here = location.pathname.split('/').pop();
      const tabs = el('span', { class: 'dr-tabs', role: 'group', 'aria-label': 'Approach' });
      for (const a of problem.approaches) {
        const link = el('a', { href: a.href, title: `${a.label}, ${a.time}` }, a.tab);
        if (a.href === here) link.setAttribute('aria-current', 'page');
        tabs.append(link);
      }
      // Approaches are tabs of one problem, so switching replaces the page: back leaves the problem.
      tabs.addEventListener('click', e => {
        const link = e.target.closest('a');
        if (!link || !plainClick(e)) return;
        e.preventDefault();
        if (!link.hasAttribute('aria-current')) location.replace(link.href);
      });
      nav.append(tabs);
    }
    return nav;
  }

  // Arrow keys step, Space plays. Skipped while typing, on the slider, and for Space on a focused button.
  function bindKeys({ onNext, onPrev, onPlay }) {
    const actions = { ArrowRight: onNext, ArrowLeft: onPrev, ' ': onPlay };
    document.addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t.matches('input, textarea, select, [contenteditable]')) return;
      if (e.key === ' ' && t.closest('button, [role="button"]')) return;
      const fn = actions[e.key];
      if (!fn) return;
      e.preventDefault();
      fn();
    });
  }

  // Drag handle between the columns (wide screens only, hidden otherwise by dry-run.css).
  // It sets the left column's width; the code column takes the rest. Remembered across pages.
  const GRIP_KEY = 'dr-main-width', MIN_MAIN = 360, MIN_CODE = 320;
  function bindGrip(root, main, grip) {
    const set = w => {
      const max = root.clientWidth - grip.offsetWidth - MIN_CODE;
      w = Math.round(Math.max(MIN_MAIN, Math.min(max, w)));
      root.style.setProperty('--dr-main', `${w}px`);
      grip.setAttribute('aria-valuenow', w);
      return w;
    };
    const save = w => { try { localStorage.setItem(GRIP_KEY, w); } catch {} };
    const reset = () => { root.style.removeProperty('--dr-main'); try { localStorage.removeItem(GRIP_KEY); } catch {} };
    let saved = null;
    try { saved = +localStorage.getItem(GRIP_KEY) || null; } catch {}
    const wide = matchMedia('(min-width: 1100px)');
    const restore = () => { if (wide.matches && saved) set(saved); };
    restore();
    wide.addEventListener('change', restore);

    grip.addEventListener('pointerdown', e => {
      e.preventDefault();
      try { grip.setPointerCapture(e.pointerId); } catch {}
      root.classList.add('dr-dragging');
      const left = main.getBoundingClientRect().left;
      const move = ev => { saved = set(ev.clientX - left - grip.offsetWidth / 2); };
      const up = () => {
        root.classList.remove('dr-dragging');
        grip.removeEventListener('pointermove', move);
        if (saved) save(saved);
      };
      grip.addEventListener('pointermove', move);
      grip.addEventListener('pointerup', up, { once: true });
      grip.addEventListener('pointercancel', up, { once: true });
    });
    grip.addEventListener('dblclick', () => { saved = null; reset(); });
    // Keyboard: ← / → move the divider by 24px (Shift: 96px). Stop them reaching the step shortcuts.
    grip.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault(); e.stopPropagation();
      const d = (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 96 : 24);
      saved = set(main.getBoundingClientRect().width + d);
      save(saved);
    });
  }

  // Split the page into a main column (message, diagram, variables) and a side column for the
  // code. dry-run.css puts them side by side on wide screens and stacks them otherwise.
  // Code as plain text: one line per child of the code panel, without line-number spans.
  // Pages draw an empty line as a single space so it keeps its height; copy it as empty.
  const codeText = code => [...code.children].map(line => {
    const copy = line.cloneNode(true);
    copy.querySelectorAll('.n').forEach(n => n.remove());
    const t = copy.textContent;
    return t.trim() ? t : '';
  }).join('\n') + '\n';

  async function writeClipboard(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch {}
    // Older browsers, and pages opened from file://, may not allow the Clipboard API.
    const ta = el('textarea', { readonly: '', style: 'position:fixed;opacity:0;pointer-events:none' });
    ta.value = text;
    document.body.append(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch {}
    ta.remove();
    return ok;
  }

  const ICON_COPY = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/></svg>';
  const ICON_DONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  const ICON_INFO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5v.01"/></svg>';
  const CODE_NOTE = 'This code is plain on purpose. In an interview, you will be writing it in Google Docs, not in a colorful code editor that sets the indentation and spacing for you.';

  // Info button: shows why the code is plain while it is hovered or focused (dry-run.css). Escape hides it.
  function infoButton() {
    const wrap = el('div', { class: 'dr-info' });
    const btn = el('button', { type: 'button', class: 'dr-code-btn', 'aria-label': 'Why is the code plain?', 'aria-describedby': 'dr-info-tip' });
    const tip = el('div', { class: 'dr-info-tip', id: 'dr-info-tip', role: 'tooltip' });
    btn.innerHTML = ICON_INFO;
    tip.append(el('div'));
    tip.firstChild.textContent = CODE_NOTE;
    wrap.append(btn, tip);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') wrap.classList.add('closed'); });
    for (const type of ['pointerenter', 'focusin']) wrap.addEventListener(type, () => wrap.classList.remove('closed'));
    return wrap;
  }

  // Copy and info buttons pinned to the top-right corner of the code panel, staying in view while it scrolls.
  function addCodeButtons(side, code) {
    const bar = el('div', { class: 'dr-code-bar' });
    const btn = el('button', { type: 'button', class: 'dr-code-btn', 'aria-label': 'Copy code', title: 'Copy code' });
    const status = el('span', { class: 'dr-copy-status', role: 'status' });
    btn.innerHTML = ICON_COPY;
    let timer;
    btn.addEventListener('click', async () => {
      const ok = await writeClipboard(codeText(code));
      btn.innerHTML = ok ? ICON_DONE : ICON_COPY;
      btn.classList.toggle('done', ok);
      status.textContent = ok ? 'Copied' : 'Copy failed';
      clearTimeout(timer);
      timer = setTimeout(() => { btn.innerHTML = ICON_COPY; btn.classList.remove('done'); status.textContent = ''; }, 1600);
    });
    bar.append(status, btn, infoButton());
    side.prepend(bar);
  }

  function splitColumns(root, code) {
    const host = code.parentElement;
    // Pages used to fit code and variables side by side in one grid; the code now has its own column.
    if (host !== root && getComputedStyle(host).display === 'grid') host.style.gridTemplateColumns = 'minmax(0, 1fr)';
    const main = el('div', { class: 'dr-main' }), side = el('div', { class: 'dr-side' });
    main.append(...root.childNodes);
    side.append(code);
    addCodeButtons(side, code);
    const grip = el('div', {
      class: 'dr-grip', role: 'separator', 'aria-orientation': 'vertical', tabindex: '0',
      'aria-label': 'Resize code panel', title: 'Drag to resize the code. Double-click to reset.',
    });
    root.append(main, grip, side);
    root.classList.add('dr-split');
    bindGrip(root, main, grip);
    // When the code column scrolls on its own (wide screens), keep the highlighted line in view.
    // Only the column scrolls, never the page.
    new MutationObserver(() => {
      const on = code.querySelector('.on');
      if (!on || side.scrollHeight <= side.clientHeight) return;
      const top = on.getBoundingClientRect().top - side.getBoundingClientRect().top + side.scrollTop;
      if (top < side.scrollTop + 24 || top > side.scrollTop + side.clientHeight - 48) side.scrollTop = top - side.clientHeight / 3;
    }).observe(code, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });
  }

  function mount({ root, problem, controls, code, onNext, onPrev, onPlay }) {
    if (code) splitColumns(root, code);
    root.prepend(buildNav(typeof problem === 'string' ? findProblem(problem) : problem));
    if (controls) {
      controls.classList.add('dr-controls');
      // Leave room at the end of the page for the fixed bottom bar, whose height changes when it wraps.
      const pad = () => { document.body.style.paddingBottom = `${controls.offsetHeight + 16}px`; };
      pad();
      new ResizeObserver(pad).observe(controls);
    }
    bindKeys({ onNext, onPrev, onPlay });
  }

  // Default wiring: callbacks click the page's own Prev / Next / Play buttons.
  function autoMount() {
    const root = document.querySelector('[data-dry-run]');
    if (!root) return;
    const p = root.dataset.prefix;
    const btn = name => document.getElementById(`${p}-${name}`);
    const hints = { prev: 'Previous step (←)', next: 'Next step (→)', play: 'Play / pause (Space)' };
    for (const [name, hint] of Object.entries(hints)) btn(name)?.setAttribute('title', hint);
    mount({
      root,
      problem: root.dataset.dryRun,
      controls: btn('next')?.parentElement,
      code: btn('code'),
      onNext: () => btn('next')?.click(),
      onPrev: () => btn('prev')?.click(),
      onPlay: () => btn('play')?.click(),
    });
    // Step animations. Loaded last, once the page is in its final layout.
    document.head.append(el('script', { src: new URL('motion.js', HERE).href }));
    // Debug logger, only when asked for: ?debug turns it on, ?debug=1 remembers it, ?debug=0 forgets it.
    if (debugOn()) document.head.append(el('script', { src: new URL('debug.js', HERE).href }));
  }

  function debugOn() {
    const q = new URLSearchParams(location.search).get('debug');
    try {
      if (q === '1') localStorage.setItem('dr-debug', '1');
      if (q === '0') localStorage.removeItem('dr-debug');
      return (q !== null && q !== '0') || localStorage.getItem('dr-debug') === '1';
    } catch { return q !== null && q !== '0'; }
  }

  window.DryRun = { mount, findProblem };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoMount);
  else autoMount();
})();
