// Single source of truth for every dry run on the site.
// The home page cards and the approach tabs on each dry-run page are built from this list.
// List approaches slowest first.
//
// Problem fields:   id (matches data-problem on the page), name, input, approaches
// Approach fields:  href, label (home page), tab (short label for page tabs), time
window.DRY_RUNS = [
  {
    topic: 'Binary search on arrays',
    problems: [
      {
        id: 'find-peak-element',
        name: 'Find peak element',
        input: 'arr = [1, 1013, 7, 6, 5, 4, 2, 1, 0]',
        approaches: [
          { href: 'find-peak-element.html', label: 'Binary search', tab: 'Binary search', time: 'O(log n)' },
        ],
      },
    ],
  },
  {
    topic: 'Binary search on answers',
    problems: [
      {
        id: 'gas-station',
        name: 'Minimise max distance to gas station',
        input: 'arr = [1, 13, 17, 23], k = 5',
        approaches: [
          { href: 'gas-station-brute.html', label: 'Brute Force Approach', tab: 'Brute Force', time: 'O(k·n)' },
          { href: 'gas-station-priority-queue.html', label: 'Better Approach (Priority Queue)', tab: 'Better (Priority Queue)', time: 'O(n log n + k log n)' },
        ],
      },
      {
        id: 'aggressive-cows',
        name: 'Aggressive cows',
        input: 'stalls = [0, 3, 4, 7, 9, 10], cows = 4',
        approaches: [
          { href: 'aggressive-cows.html', label: 'Binary search', tab: 'Binary search', time: 'O(n log n + n log(max - min))' },
        ],
      },
      {
        id: 'median-two-sorted-arrays',
        name: 'Median of two sorted arrays',
        input: 'A = [1, 2, 4], B = [2, 6, 9]',
        approaches: [
          { href: 'median-two-sorted-arrays.html', label: 'Binary search', tab: 'Binary search', time: 'O(log min(n1, n2))' },
        ],
      },
    ],
  },
];
