// "With the bug / Fixed" switch for a dry-run page: the same input run through a broken version of
// the code, with buttons that jump to where the bug starts, where it shows and how it ends.
// Load this file and shared/bug-switch.css in the page's <head>.
//
//   const sw = BugSwitch.create({ before, onSwitch, onJump })
//     before      element the switch is placed in front of (the message box)
//     onSwitch()  the version changed: rebuild the steps, reading sw.bug
//     onJump(i)   show step i
//   sw.bug                   true while the broken version is shown
//   sw.base                  the URL hash the page was opened with, minus the bug part (a test case key)
//   sw.code(fixed, edits)    lines of the current version. edits = [[fixed text, buggy text], ...]
//   sw.mark(lineEls)         put a red (bug) or green (fix) edge on the lines that differ
//   sw.show({ cur, trail, choice })   call from render()
//     trail   [{ step, text, tone }] for Cause, Symptom and Result. tone 'ok' is amber: no harm done.
//             Leave step out when that part never happens.
//     choice  optional { label, options: [[value, text], ...], value, onPick }: a second switch
//   sw.hash(key, isDefault)  keep the URL in step: #key, #key-bug or #bug
(() => {
  const el = (cls, label) => {
    const n = document.createElement('div');
    n.className = cls;
    if (label) { n.setAttribute('role', 'group'); n.setAttribute('aria-label', label); }
    return n;
  };
  const NAMES = ['1. Cause', '2. Symptom', '3. Result'];

  function create({ before, onSwitch, onJump }) {
    const start = location.hash.slice(1), edited = new Set();
    const row = el('dr-bug-row'), versions = el('dr-bug-pick', 'Code version');
    const extra = el('dr-bug-row'), choices = el('dr-bug-pick'), extraLabel = document.createElement('span');
    const trailEl = el('dr-bug-trail', 'Jump to where the bug shows');
    versions.innerHTML = '<button data-bug="1">With the bug</button><button data-bug="">Fixed</button>';
    choices.setAttribute('role', 'group');
    row.append('Code:', versions);
    extra.append(extraLabel, choices);
    before.before(row, extra, trailEl);
    let pick;

    const sw = {
      bug: /(^|-)bug$/.test(start),
      base: start.replace(/(^|-)bug$/, ''),
      code(fixed, edits) {
        edited.clear();
        return fixed.map((text, i) => {
          const edit = edits.find(([a]) => text.includes(a));
          if (!edit) return text;
          edited.add(i);
          return sw.bug ? text.replace(...edit) : text;
        });
      },
      mark(lines) {
        lines.forEach((line, i) => {
          line.classList.toggle('dr-edit', edited.has(i));
          line.classList.toggle('dr-edit-bug', edited.has(i) && sw.bug);
          if (edited.has(i)) line.title = sw.bug ? 'The bug' : 'The fix';
        });
      },
      show({ cur, trail, choice }) {
        versions.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', !!b.dataset.bug === sw.bug));
        extra.hidden = !sw.bug || !choice;
        if (choice) {
          pick = choice.onPick;
          extraLabel.textContent = choice.label;
          choices.setAttribute('aria-label', choice.label);
          choices.innerHTML = choice.options.map(([v, text]) => `<button data-v="${v}" aria-pressed="${v === choice.value}">${text}</button>`).join('');
        }
        trailEl.hidden = !sw.bug;
        if (!sw.bug) return;
        const end = trail[trail.length - 1].step;
        trailEl.innerHTML = trail.map(({ step, text, tone }, i) => {
          const at = step === undefined ? end : step;
          return `<button data-step="${at}" class="${cur >= at ? 'seen' : ''}${tone === 'ok' ? ' ok' : ''}"><small>${NAMES[i]}${step === undefined ? '' : ` · step ${step + 1}`}</small>${text}</button>`;
        }).join('');
      },
      hash(key, isDefault) {
        const h = sw.bug ? `#${key ? `${key}-` : ''}bug` : isDefault ? location.pathname + location.search : `#${key}`;
        history.replaceState(null, '', h);
      },
    };
    versions.onclick = e => {
      const b = e.target.closest('button');
      if (!b || !!b.dataset.bug === sw.bug) return;
      sw.bug = !sw.bug;
      onSwitch();
    };
    choices.onclick = e => {
      const b = e.target.closest('button');
      if (b && b.getAttribute('aria-pressed') !== 'true') pick(+b.dataset.v);
    };
    trailEl.onclick = e => {
      const b = e.target.closest('button');
      if (b) onJump(+b.dataset.step);
    };
    return sw;
  }

  window.BugSwitch = { create };
})();
