// Reverse pairs as a school of fish, used by both of its pages. A fish is as big as its number, and
// nums[i] > 2 * nums[j] with i < j means: fish i can turn around and eat fish j, which swims behind it.
// Load in <head> after observe.js and call it with the page's V: const F = fishSchool(V).
function fishSchool(V) {
  const { text, emoji, AX, AW } = V;
  const F = {
    eats: (a, b) => a > 2 * b,
    x: (i, n) => AX + (i + 0.5) * AW / n,
    size: (v, max, big = 44) => Math.round(12 + (big - 12) * v / max),

    // One fish per column: { fish: [{ id, v }], y: middle, max: biggest number, big: its font size,
    // fade: i => opacity, mark: i => outline colour, note: i => [text, colour] under the number }.
    // Shapes are f<id> (the fish) and n<id> (its number), so the actor can take or slide them.
    // The number of a fish that is away (opacity below 0.3) stays, so its place can be read.
    row({ fish, y, max, big = 44, fade = () => 1, mark = () => '', note = () => '' }) {
      const w = AW / fish.length;
      return fish.map(({ id, v }, i) => {
        const x = F.x(i, fish.length), z = F.size(v, max, big), c = mark(i), [t, tc] = [].concat(note(i));
        return (c ? `<rect x="${x - w / 2 + 6}" y="${y - big / 2 - 4}" width="${w - 12}" height="${big + 38}" rx="10" style="fill:none;stroke:${c};stroke-width:1.5"/>` : '')
          + emoji(x, y + z * 0.36, '🐟', z, `f${id}`, fade(i))
          + `<g data-b="n${id}" style="opacity:${fade(i) < 0.3 ? 1 : fade(i)}">${text(x, y + big / 2 + 14, v, c.includes('success') ? c : 'var(--text-primary)', 13, 1)}</g>`
          + (t ? text(x, y + big / 2 + 30, t, tc, 11) : '');
      }).join('');
    },

    // The fish that hunts. It leaves its place at `home`, looks the other way and stops above others.
    hunter: (v, max, big, looksBack) => ({ faces: ['🐟', '🐟', '🐟'], size: F.size(v, max, big), mirror: [1, 1, looksBack ? 1 : 0] }),

    // Where the hunter stops to have its mouth above column i, and where the prey goes.
    above: (i, n, y, size) => ({ at: [F.x(i, n) - size * 0.4, y], into: [F.x(i, n) + size * 0.05, y + 4] }),

    // The number of pairs found so far. It is the answer when the code returns.
    total: (count, y, done) => text(626, y - 9, 'count', 'var(--text-pro)', 12, 1)
      + `<rect${done ? ' data-answer' : ''} x="586" y="${y}" width="80" height="30" rx="8" style="fill:var(--bg-${done ? 'success' : 'pro'});stroke:var(--${done ? 'text-success' : 'border-pro'});stroke-width:${done ? 2 : 1}"/>`
      + text(626, y + 20, count, `var(--text-${done ? 'success' : 'pro'})`, 15, 1),
  };
  return F;
}
