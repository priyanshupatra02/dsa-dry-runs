// Kth missing positive number as a street, used by both of its pages. The numbers 1, 2, 3, ... stand on
// a line: the ones in arr have a house 🏠, the missing ones are ghosts 👻, and a detective 🕵️ counts them.
// Load in <head> after observe.js.
//   const G = ghostStreet({ arr, k });   // the numbers of one example
//   G.draw(V, { ... });                  // the street and the slots for the ghosts found
function ghostStreet({ arr, k }) {
  const n = arr.length, idx = arr.map((_, i) => i);
  const all = Array.from({ length: arr[n - 1] + k + 2 }, (_, i) => i + 1).filter(v => !arr.includes(v));
  // The line runs a little past both the array and the answer; ghosts are the numbers not in arr.
  const end = Math.max(arr[n - 1] + 2, all[k - 1] + 1), line = Array.from({ length: end }, (_, i) => i + 1), ghosts = all.filter(v => v <= end);
  const miss = i => i < 0 ? 0 : arr[i] - (i + 1);

  // One step of the drawing:
  //   i        index being looked at, may be undefined
  //   from     index the counting starts from; -1 means in front of the first house. Once counted, it has the outline
  //   counted  the ghosts before arr[from] are known and lie in the slots
  //   walkOn   go on from there to the k-th ghost, which is the answer
  //   jump     count them in one go, as the code does; without it the Observe view walks past each one
  //   idle     number the detective waits at while nothing is counted (default 1)
  //   done     mark the answer
  function draw(V, { i, from = i, counted, walkOn, jump, idle = 1, done }) {
    const { text: T, AX, AW, AMB } = V, CW = AW / line.length, X = v => AX + (v - 1) * CW, C = v => X(v) + CW / 2, on = i !== undefined, spot = on && counted && from >= 0 ? from : i;
    const base = counted ? miss(from) : 0, got = walkOn ? k : base, stand = walkOn ? ghosts[k - 1] : counted ? arr[from] : idle;
    let g = T(10, V.TOP, 'line', '', 12, 0, 'start') + (on ? T(AX + AW, V.TOP, `arr[${spot}] = ${arr[spot]}, with nothing missing it would be ${spot + 1}`, AMB, 12, 1, 'end') : '');
    const EY = 54;
    line.forEach(v => {
      const a = arr.indexOf(v), house = a >= 0, q = ghosts.indexOf(v), hit = walkOn && v === ghosts[k - 1], here = on && a === spot;
      g += `<rect${done && hit ? ' data-answer' : ''} x="${X(v) + 2}" y="${EY}" width="${CW - 4}" height="56" rx="8" style="fill:${hit ? 'var(--bg-success)' : house ? 'var(--surface-2)' : 'none'};stroke:${hit ? 'var(--text-success)' : here ? AMB : 'var(--border-strong)'};stroke-width:${hit || here ? 2 : 1};${house || hit ? '' : 'stroke-dasharray:3 3'}"/>`
        + V.emoji(C(v), EY + 29, house ? '🏠' : '👻', 21, v, !house && q < got && !hit ? 0.25 : 1)
        + T(C(v), EY + 48, v, hit ? 'var(--text-success)' : house ? 'var(--text-primary)' : 'var(--text-secondary)', 13, house || hit)
        + (house ? T(C(v), EY + 71, `arr[${a}]`, here ? AMB : 'var(--text-muted)', 10, here) : '');
    });
    // Observe walks past every ghost. The code counts them in one jump. The last step walks on from arr[from].
    const at = v => [C(v), 36], goal = (a, b) => ({ take: ghosts.slice(a, b), into: [AX + (a + b) / 2 * 44, 190], slot: Array.from({ length: b - a }, (_, j) => a + j) });
    const each = (a, b) => ghosts.slice(a, b).map((v, j) => ({ at: at(v), ...goal(a + j, a + j + 1) }));
    const stops = walkOn ? each(base, k) : V.free && on ? [...each(0, base), { at: at(arr[i]) }] : jump ? [{ at: at(arr[from]), ...(base ? goal(0, base) : {}) }] : [];
    const full = got >= k;
    g += V.slots({ label: 'found', items: ghosts.slice(0, got), limit: k, name: `k = ${k}`, w: 44, kind: () => full ? 'success' : 'warning',
      sum: !counted ? '' : walkOn ? `${base} before ${from < 0 ? 'the first house' : `arr[${from}]`}, then ${k - base} more: ${ghosts[k - 1]}` : `${got} missing before ${arr[from]}: ${full ? 'k or more' : 'fewer than k'}`, sumColor: full ? 'var(--text-success)' : AMB });
    return { svg: g, actor: { at: at(stand), faces: ['🕵️', '🕵️', done ? '🥳' : '🕵️'], stops } };
  }
  return { arr, k, n, idx, ghosts, miss, draw, before: i => ghosts.slice(0, miss(i)).join(', ') || 'none' };
}
ghostStreet.nth = c => c + (['th', 'st', 'nd', 'rd'][c % 100 > 10 && c % 100 < 14 ? 0 : c % 10] || 'th');
