// Single source of truth for every dry run on the site.
// The home page cards and the approach tabs on each dry-run page are built from this list.
// List approaches slowest first.
//
// Layout:          topic > groups > problems, as in the course sheet. A topic may list
//                   problems directly instead of groups. Only add groups that have pages.
//
// Problem fields:   id (matches data-dry-run on the page), name, input, approaches
// Approach fields:  href, label (home page), tab (short label for page tabs), time,
//                   input (optional: only when this approach's page uses a different input)
window.DRY_RUNS = [
  {
    topic: 'Arrays',
    problems: [
      {
        id: 'left-rotate-array-by-k-places',
        name: 'Left Rotate Array by K Places',
        input: 'nums = [1, 2, 3, 4, 5, 6], k = 2; [3, 4, 1, 5, 3, -5], k = 8; [1, 2, 3], k = 3',
        approaches: [
          { href: 'left-rotate-array-by-k-places.html', label: 'Optimal Approach (Reversal)', tab: 'Optimal (Reversal)', time: 'O(n)' },
        ],
      },
      {
        id: 'intersection-of-two-sorted-arrays',
        name: 'Intersection of two sorted arrays',
        input: 'nums1 = [1, 2, 2, 3, 5], nums2 = [1, 2, 7]; [1, 2, 2, 3, 5], [2, 2, 5]; [1, 4, 6], [2, 3, 5]',
        approaches: [
          { href: 'intersection-of-two-sorted-arrays.html', label: 'Optimal Approach (Two Pointers)', tab: 'Optimal (Two Pointers)', time: 'O(n + m)' },
        ],
      },
      {
        id: 'set-difference-of-two-arrays',
        name: 'Set difference of two arrays',
        input: 'nums1 = [1, 1, 4, 6], nums2 = [2, 4, 4, 7]; [1, 5, 7, 9], [1, 3, 4, 7]; [1, 2, 6, 6], [-2, 2, 3, 4, 6]',
        approaches: [
          { href: 'set-difference-of-two-arrays-brute-force.html', label: 'Brute Force Approach', tab: 'Brute Force', time: 'O(n·m)' },
          { href: 'set-difference-of-two-arrays.html', label: 'Optimal Approach (Two Pointers)', tab: 'Optimal (Two Pointers)', time: 'O(n + m) + an extra sort' },
        ],
      },
      {
        id: 'majority-element-ii',
        name: 'Majority Element - II',
        input: 'nums = [1, 2, 1, 1, 3, 2]; [1, 2, 1, 1, 3, 2, 2]; [1, 2, 2, 3, 2, 4, 4]; [1, 2, 3]',
        approaches: [
          { href: 'majority-element-ii.html', label: "Optimal Approach (Moore's Voting)", tab: "Optimal (Moore's Voting)", time: 'O(n)' },
        ],
      },
      {
        id: 'find-the-repeating-and-missing-number',
        name: 'Find the repeating and missing number',
        input: 'nums = [1, 2, 3, 6, 7, 5, 7]; [3, 5, 4, 1, 1]',
        approaches: [
          { href: 'find-the-repeating-and-missing-number.html', label: 'Optimal Approach (Math)', tab: 'Optimal (Math)', time: 'O(n)' },
        ],
      },
      {
        id: 'reverse-pairs',
        name: 'Reverse Pairs',
        input: 'nums = [6, 4, 1, 2, 7]; [5, 4, 4, 3, 3]',
        approaches: [
          { href: 'reverse-pairs-brute-force.html', label: 'Brute Force Approach', tab: 'Brute Force', time: 'O(n²)' },
          { href: 'reverse-pairs.html', label: 'Optimal Approach (Merge Sort)', tab: 'Optimal (Merge Sort)', time: 'O(n log n)' },
        ],
      },
      {
        id: 'maximum-product-subarray',
        name: 'Maximum Product Subarray',
        input: 'nums = [-1, 3, -2, -4]; [4, 5, 3, 7, 1, 2]; [-5, 0, -2]; [0, 3, 4, 0]',
        approaches: [
          { href: 'maximum-product-subarray-brute-force.html', label: 'Brute Force Approach', tab: 'Brute Force', time: 'O(n³)' },
          { href: 'maximum-product-subarray-running-product.html', label: 'Better Approach (Running Product)', tab: 'Better (Running Product)', time: 'O(n²)' },
          { href: 'maximum-product-subarray.html', label: 'Optimal Approach (Prefix and Suffix)', tab: 'Optimal (Prefix and Suffix)', time: 'O(n)' },
        ],
      },
      {
        id: 'merge-two-sorted-arrays-without-extra-space',
        name: 'Merge two sorted arrays without extra space',
        input: 'nums1 = [-5, -2, 4, 5, 0, 0, 0], nums2 = [-3, 1, 8]; [0, 2, 7, 8, 0, 0, 0], [-7, -3, -1]; [1, 4, 4, 0, 0], [4, 6]',
        // Numbered as in the solution notes, so not slowest first.
        approaches: [
          { href: 'merge-two-sorted-arrays-without-extra-space-copy-and-sort.html', label: 'Optimal Approach 1 (Copy and Sort)', tab: 'Optimal 1 (Copy and Sort)', time: 'O((m + n) log(m + n))' },
          { href: 'merge-two-sorted-arrays-without-extra-space.html', label: 'Optimal Approach 2 (Three Pointers)', tab: 'Optimal 2 (Three Pointers)', time: 'O(m + n)' },
          { href: 'merge-two-sorted-arrays-without-extra-space-shell-sort.html', label: 'Optimal Approach 3 (Shell Sort)', tab: 'Optimal 3 (Shell Sort)', time: 'O((m + n) log(m + n))', input: 'nums1 = [0, 2, 7, 8, 0, 0, 0], nums2 = [-7, -3, -1]; [-5, -2, 4, 5, 0, 0, 0], [-3, 1, 8]; [2, 2, 5, 0, 0], [1, 2]' },
        ],
      },
      {
        id: 'number-of-jumps',
        name: 'Number of Jumps',
        input: 'nums = [3, 1, 10, 6, 5], k = 2; [1, 4, 5, 1, 7], k = 3; [1, 2, 3, 4, 5], k = 0',
        approaches: [
          { href: 'number-of-jumps.html', label: 'Optimal Approach (Multiset)', tab: 'Optimal (Multiset)', time: 'O(n log n + jumps), worst O(n²)' },
        ],
      },
      {
        id: 'count-subarrays-given-sum',
        name: 'Count subarrays with given sum',
        input: 'nums = [1, 1, 1], k = 2; nums = [1, 2, 3], k = 3',
        approaches: [
          { href: 'count-subarrays-given-sum.html', label: 'Optimal Approach (Prefix Sum)', tab: 'Optimal (Prefix Sum)', time: 'O(n log n)' },
        ],
      },
    ],
  },
  {
    topic: 'Binary Search',
    groups: [
      {
        name: 'Logic Building',
        problems: [
          {
            id: 'floor-ceil-sorted-array',
            name: 'Floor and ceil in sorted array',
            input: 'nums = [3, 4, 4, 7, 8, 10], x = 5; x = 8',
            approaches: [
              { href: 'floor-ceil-sorted-array.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(log n)' },
            ],
          },
          {
            id: 'search-rotated-sorted-array-i',
            name: 'Search in rotated sorted array - I',
            input: 'nums = [4, 5, 6, 7, 0, 1, 2], k = 0; k = 3; nums = [2, 3, 4, 5, 6, 7, 1], k = 1',
            approaches: [
              { href: 'search-rotated-sorted-array-i.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(log n)' },
            ],
          },
          {
            id: 'search-rotated-sorted-array-ii',
            name: 'Search in rotated sorted array - II',
            input: 'nums = [7, 8, 1, 2, 3, 3, 3, 4, 5, 6], k = 3; k = 10; k = 7; nums = [3, 1, 2, 3, 3, 3, 3], k = 1',
            approaches: [
              { href: 'search-rotated-sorted-array-ii.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(log n), worst O(n)' },
            ],
          },
          {
            id: 'array-rotation-count',
            name: 'Find out how many times the array is rotated',
            input: 'nums = [4, 5, 6, 7, 0, 1, 2, 3]; [3, 4, 5, 1, 2]; [4, 5, 1, 2]; [5, 1, 2, 3, 4]',
            approaches: [
              { href: 'find-out-how-many-times-the-array-is-rotated.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(log n)' },
            ],
          },
          {
            id: 'single-element-sorted-array',
            name: 'Single element in sorted array',
            input: 'nums = [1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6]; [1, 1, 3, 5, 5]; [1, 1, 2, 2, 3]',
            approaches: [
              { href: 'single-element-sorted-array.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(log n)' },
            ],
          },
          {
            id: 'neighbours-within-k-distance',
            name: 'Neighbours within k distance',
            input: 'nums = [1, 5, 9, 12, 15], k = 4; [1, 4, 7, 8, 9], k = 3; [10, 3, 6, 9, 4], k = 4',
            approaches: [
              { href: 'neighbours-within-k-distance-linear-search.html', label: 'Brute Force Approach (Linear Search)', tab: 'Brute Force (Linear Search)', time: 'O(n²)' },
              { href: 'neighbours-within-k-distance.html', label: 'Optimal Approach (Sorting + Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(n log n)' },
            ],
          },
        ],
      },
      {
        name: 'On answers',
        problems: [
          {
            id: 'find-square-root-of-a-number',
            name: 'Find square root of a number',
            input: 'n = 36; n = 28; n = 100000',
            approaches: [
              { href: 'find-square-root-of-a-number.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(log n)' },
            ],
          },
          {
            id: 'find-nth-root-of-a-number',
            name: 'Find Nth root of a number',
            input: 'N = 3, M = 27; N = 4, M = 69',
            approaches: [
              { href: 'find-nth-root-of-a-number.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(log m)' },
            ],
          },
          {
            id: 'find-the-smallest-divisor',
            name: 'Find the smallest divisor',
            input: 'nums = [1, 2, 3, 4, 5], limit = 8; nums = [8, 4, 2, 3], limit = 10; nums = [2, 3, 5], limit = 2',
            approaches: [
              { href: 'find-the-smallest-divisor.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(n log(max))' },
            ],
          },
          {
            id: 'koko-eating-bananas',
            name: 'Koko eating bananas',
            input: 'nums = [7, 15, 6, 3], h = 8',
            approaches: [
              { href: 'koko-eating-bananas.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(n log(max))' },
            ],
          },
          {
            id: 'minimum-days-to-make-m-bouquets',
            name: 'Minimum days to make M bouquets',
            input: 'nums = [7, 7, 7, 7, 13, 11, 12, 7], m = 2, k = 3; nums = [1, 10, 3, 10, 2], m = 3, k = 2',
            approaches: [
              { href: 'minimum-days-to-make-m-bouquets.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(n log(max))' },
            ],
          },
          {
            id: 'capacity-to-ship-packages',
            name: 'Capacity to ship packages within D days',
            input: 'weights = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], days = 5',
            approaches: [
              { href: 'capacity-to-ship-packages.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(n log(sum))' },
            ],
          },
          {
            id: 'kth-missing-positive-number',
            name: 'Kth missing positive number',
            input: 'arr = [2, 3, 4, 7, 11], k = 5; arr = [1, 2, 3, 4], k = 2',
            approaches: [
              { href: 'kth-missing-positive-number-brute-force.html', label: 'Brute Force Approach', tab: 'Brute Force', time: 'O(n)', input: 'arr = [2, 3, 4, 7, 11], k = 5; arr = [1, 2, 3, 4], k = 2; arr = [5, 7, 9], k = 3' },
              { href: 'kth-missing-positive-number.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(log n)' },
            ],
          },
          {
            id: 'z-score',
            name: 'Z-Score',
            input: 'marks = [45, 60, 70, 80, 90, 95], k = 10; [62, 69, 79, 85, 45], k = 20; [93, 64, 91, 85], k = 45',
            approaches: [
              { href: 'z-score-linear-search.html', label: 'Linear Search 1 (x up to max / k)', tab: 'Linear Search 1', time: 'O(n · max / k)' },
              { href: 'z-score.html', label: 'Linear Search 2 (x up to n)', tab: 'Linear Search 2', time: 'O(n²)' },
              { href: 'z-score-binary-search.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(n log n)' },
            ],
          },
          {
            id: 'cleaning-windows',
            name: 'Cleaning Windows',
            input: 'windows = [5, 7, 1, 8], h = 8; windows = [2, 4, 3], h = 3; windows = [2, 3, 1], h = 2',
            approaches: [
              { href: 'cleaning-windows-linear-search.html', label: 'Brute Force Approach (Linear Search)', tab: 'Brute Force (Linear Search)', time: 'O(n · max)' },
              { href: 'cleaning-windows.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(n log(max))' },
            ],
          },
        ],
      },
      {
        name: 'FAQs',
        problems: [
          {
            id: 'aggressive-cows',
            name: 'Aggressive cows',
            input: 'stalls = [0, 3, 4, 7, 9, 10], cows = 4',
            approaches: [
              { href: 'aggressive-cows-brute-force.html', label: 'Brute Force Approach', tab: 'Brute Force', time: 'O(n log n + n·(max - min))', input: 'stalls = [0, 3, 4, 7, 10, 9], cows = 4' },
              { href: 'aggressive-cows.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(n log n + n log(max - min))' },
            ],
          },
          {
            id: 'book-allocation',
            name: 'Book allocation problem',
            input: 'nums = [25, 46, 28, 49, 24], m = 4',
            approaches: [
              { href: 'book-allocation-brute-force.html', label: 'Brute Force Approach', tab: 'Brute Force', time: 'O(n · (sum - max))' },
              { href: 'book-allocation.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(n log(sum - max))' },
            ],
          },
          {
            id: 'painters-partition',
            name: "Painter's partition",
            input: 'A = 2, B = 5, C = [10, 20, 30, 40]; A = 2, B = 5, C = [1, 10]',
            approaches: [
              { href: 'painters-partition.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(n log(sum))' },
            ],
          },
          {
            id: 'split-array-largest-sum',
            name: 'Split array - largest sum',
            input: 'a = [1, 2, 3, 4, 5], k = 3; a = [3, 5, 1], k = 3; a = [3, 5], k = 3',
            approaches: [
              { href: 'split-array-largest-sum.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(n log(sum))' },
            ],
          },
          {
            id: 'find-peak-element',
            name: 'Find peak element',
            input: 'arr = [1, 1013, 7, 6, 5, 4, 2, 1, 0]',
            approaches: [
              { href: 'find-peak-element-brute-force.html', label: 'Brute Force Approach', tab: 'Brute Force', time: 'O(n)' },
              { href: 'find-peak-element.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(log n)' },
            ],
          },
          {
            id: 'median-two-sorted-arrays',
            name: 'Median of two sorted arrays',
            input: 'odd: A = [2, 4], B = [1, 3, 4]; even: A = [7, 12, 14, 15], B = [1, 2, 3, 4, 9, 11]',
            approaches: [
              { href: 'median-two-sorted-arrays.html', label: 'Binary search', tab: 'Binary search', time: 'O(log min(n1, n2))' },
            ],
          },
          {
            id: 'kth-element-two-sorted-arrays',
            name: 'Kth element of two sorted arrays',
            input: 'a = [2, 3, 6, 7, 9], b = [1, 4, 8, 10], k = 5; a = [100, 112, 256, 349, 770], b = [72, 86, 113, 119, 265, 445, 892], k = 7',
            approaches: [
              { href: 'kth-element-two-sorted-arrays.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(log min(k, n1))' },
            ],
          },
          {
            id: 'gas-station',
            name: 'Minimise max distance to gas station',
            input: 'arr = [1, 13, 17, 23], k = 5',
            approaches: [
              { href: 'gas-station-brute.html', label: 'Brute Force Approach', tab: 'Brute Force', time: 'O(k·n)' },
              { href: 'gas-station-priority-queue.html', label: 'Better Approach (Priority Queue)', tab: 'Better (Priority Queue)', time: 'O(n log n + k log n)' },
              { href: 'gas-station-binary-search.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(n log(range / ε))', input: 'arr = [1, 2, 3, 4, 5], k = 5' },
            ],
          },
        ],
      },
      {
        name: '2D Arrays',
        problems: [
          {
            id: 'row-with-max-1s',
            name: "Find row with maximum 1's",
            input: 'mat = [[0,0,0,1,1], [0,0,0,0,1], [0,1,1,1,1], [0,0,1,1,1]]; [[1,1,1], [0,0,1], [0,0,0]]; [[0,0], [0,0]]; [[0,0,1], [0,1,1], [0,1,1]]',
            approaches: [
              { href: 'row-with-max-1s-brute-force.html', label: 'Brute Force Approach', tab: 'Brute Force', time: 'O(n · m)' },
              { href: 'row-with-max-1s-binary-search.html', label: 'Better Approach (Binary Search)', tab: 'Better (Binary Search)', time: 'O(n log m)' },
              { href: 'row-with-max-1s.html', label: 'Optimal Approach (Staircase Search)', tab: 'Optimal (Staircase Search)', time: 'O(n + m)' },
            ],
          },
          {
            id: 'search-2d-matrix',
            name: 'Search in a 2D matrix',
            input: 'mat = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]], target = 8; mat = [[1, 2, 4], [6, 7, 8], [9, 10, 34]], target = 78',
            approaches: [
              { href: 'search-2d-matrix.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(log(n * m))' },
            ],
          },
          {
            id: 'search-2d-matrix-ii',
            name: 'Search in 2D matrix - II',
            input: 'matrix = [[1, 4, 7, 11, 15], [2, 5, 8, 12, 19], [3, 6, 9, 16, 22], [10, 13, 14, 17, 24], [18, 21, 23, 26, 30]], target = 5; target = 20; target = 13',
            approaches: [
              { href: 'search-2d-matrix-ii.html', label: 'Optimal Approach (Staircase Search)', tab: 'Optimal (Staircase Search)', time: 'O(n + m)' },
            ],
          },
          {
            id: 'find-peak-element-ii',
            name: 'Find peak element - II',
            input: 'mat = [[4, 2, 5, 1, 4, 5], [2, 9, 3, 2, 3, 2], [1, 7, 6, 0, 1, 3], [3, 6, 2, 3, 7, 2]]; mat = [[10, 20, 15], [21, 30, 14], [7, 16, 32]]; mat = [[5, 2, 9, 11], [1, 6, 7, 4], [3, 4, 8, 12]]',
            approaches: [
              { href: 'find-peak-element-ii-brute-force.html', label: 'Brute Force Approach', tab: 'Brute Force', time: 'O(n·m)' },
              { href: 'find-peak-element-ii.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(n log m)' },
            ],
          },
          {
            id: 'matrix-median',
            name: 'Matrix median',
            input: 'matrix = [[1, 3, 5], [2, 6, 9], [3, 6, 9]]',
            approaches: [
              { href: 'matrix-median-brute-force.html', label: 'Brute Force Approach', tab: 'Brute Force', time: 'O(n·m log(n·m))' },
              { href: 'matrix-median.html', label: 'Optimal Approach (Binary Search)', tab: 'Optimal (Binary Search)', time: 'O(n log m · log(max - min))', input: 'matrix = [[1, 2, 3, 4, 5], [8, 9, 11, 12, 13], [21, 23, 25, 27, 29]]' },
            ],
          },
        ],
      },
    ],
  },
];

// Every problem with its topic and group name, flattened.
window.DRY_RUNS_FLAT = () => window.DRY_RUNS.flatMap(t =>
  (t.groups || [{ name: '', problems: t.problems }]).flatMap(g => g.problems.map(p => ({ ...p, topic: t.topic, group: g.name }))));
