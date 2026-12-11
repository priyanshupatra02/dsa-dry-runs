// Shared behaviour for every dry-run page. Needs shared/problems.js loaded first.
//
// A page opts in by marking its root element:
//   <div class="gp" data-dry-run="gas-station" data-prefix="gp">
// data-dry-run is the problem id from problems.js. data-prefix is the prefix of the page's
// control ids (gp-prev, gp-next, gp-play). Pages that need custom behaviour can call
// DryRun.mount({ root, problem, controls, onNext, onPrev, onPlay }) themselves instead.
(() => {
  const findProblem = id => {
    for (const section of window.DRY_RUNS || []) {
      const p = section.problems.find(p => p.id === id);
      if (p) return p;
    }
    return null;
  };

  const el = (tag, attrs = {}, text) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (text) n.textContent = text;
    return n;
  };

  // Back link, plus approach tabs when the problem has more than one approach.
  function buildNav(problem) {
    const nav = el('nav', { class: 'dr-nav', 'aria-label': 'Dry run navigation' });
    nav.append(el('a', { href: './' }, '← All dry runs'));
    if (problem && problem.approaches.length > 1) {
      const here = location.pathname.split('/').pop();
      const tabs = el('span', { class: 'dr-tabs', role: 'group', 'aria-label': 'Approach' });
      for (const a of problem.approaches) {
        const link = el('a', { href: a.href, title: `${a.label}, ${a.time}` }, a.tab);
        if (a.href === here) link.setAttribute('aria-current', 'page');
        tabs.append(link);
      }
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
      if (e.key === ' ' && t.matches('button')) return;
      const fn = actions[e.key];
      if (!fn) return;
      e.preventDefault();
      fn();
    });
  }

  function mount({ root, problem, controls, onNext, onPrev, onPlay }) {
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
      onNext: () => btn('next')?.click(),
      onPrev: () => btn('prev')?.click(),
      onPlay: () => btn('play')?.click(),
    });
  }

  window.DryRun = { mount, findProblem };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoMount);
  else autoMount();
})();
