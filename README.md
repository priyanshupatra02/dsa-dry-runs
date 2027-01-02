# DSA Dry Runs

Interactive, step-by-step dry runs of data structures and algorithms problems. Each page walks through the code one line at a time. Arrows show the active pointers, and every step explains what changed and why.

**Live site:** https://priyanshupatra02.github.io/dsa-dry-runs/

## Dry runs

### Arrays

| Problem | Input | Approaches |
| --- | --- | --- |
| Left Rotate Array by K Places | Ex 1: `nums = [1, 2, 3, 4, 5, 6], k = 2`<br>Ex 2: `nums = [3, 4, 1, 5, 3, -5], k = 8`<br>k = n: `nums = [1, 2, 3], k = 3` | [Optimal Approach (Reversal)](https://priyanshupatra02.github.io/dsa-dry-runs/left-rotate-array-by-k-places.html), O(n), with an Observe view before the dry run |
| Intersection of two sorted arrays | Ex 1: `nums1 = [1, 2, 2, 3, 5], nums2 = [1, 2, 7]`<br>2 is twice in both: `nums1 = [1, 2, 2, 3, 5], nums2 = [2, 2, 5]`<br>Nothing in common: `nums1 = [1, 4, 6], nums2 = [2, 3, 5]` | [Optimal Approach (Two Pointers)](https://priyanshupatra02.github.io/dsa-dry-runs/intersection-of-two-sorted-arrays.html), O(n + m), with an Observe view before the dry run |
| Set difference of two arrays | `nums1 = [1, 1, 4, 6], nums2 = [2, 4, 4, 7]`<br>Ex 1: `nums1 = [1, 5, 7, 9], nums2 = [1, 3, 4, 7]`<br>Ex 2: `nums1 = [1, 2, 6, 6], nums2 = [-2, 2, 3, 4, 6]`<br>Doubles at the end (optimal): `nums1 = [1, 3, 3], nums2 = [3, 5]` | 1. [Brute Force Approach](https://priyanshupatra02.github.io/dsa-dry-runs/set-difference-of-two-arrays-brute-force.html), O(n·m)<br>2. [Optimal Approach (Two Pointers)](https://priyanshupatra02.github.io/dsa-dry-runs/set-difference-of-two-arrays.html), O(n + m) and a final sort that changes nothing, with an Observe view before the dry run |
| Majority Element - II | Ex 1: `nums = [1, 2, 1, 1, 3, 2]`<br>Ex 2: `nums = [1, 2, 1, 1, 3, 2, 2]`<br>New fruit in a bowl: `nums = [1, 2, 2, 3, 2, 4, 4]`<br>No answer: `nums = [1, 2, 3]` | [Optimal Approach (Moore's Voting)](https://priyanshupatra02.github.io/dsa-dry-runs/majority-element-ii.html), O(n), with an Observe view before the dry run |
| Find the repeating and missing number | `nums = [1, 2, 3, 6, 7, 5, 7]`<br>Ex 1: `nums = [3, 5, 4, 1, 1]` | [Optimal Approach (Math)](https://priyanshupatra02.github.io/dsa-dry-runs/find-the-repeating-and-missing-number.html), O(n), with an Observe view before the dry run |
| Reverse Pairs | Ex 1: `nums = [6, 4, 1, 2, 7]`<br>Ex 2: `nums = [5, 4, 4, 3, 3]` | 1. [Brute Force Approach](https://priyanshupatra02.github.io/dsa-dry-runs/reverse-pairs-brute-force.html), O(n²), with an Observe view<br>2. [Optimal Approach (Merge Sort)](https://priyanshupatra02.github.io/dsa-dry-runs/reverse-pairs.html), O(n log n), with an Observe view on 8 fish and the recursion tree |
| Maximum Product Subarray | `nums = [-1, 3, -2, -4]`<br>Ex 1: `nums = [4, 5, 3, 7, 1, 2]`<br>Ex 2: `nums = [-5, 0, -2]`<br>Zeros at both ends (optimal): `nums = [0, 3, 4, 0]` | 1. [Brute Force Approach](https://priyanshupatra02.github.io/dsa-dry-runs/maximum-product-subarray-brute-force.html), O(n³)<br>2. [Better Approach (Running Product)](https://priyanshupatra02.github.io/dsa-dry-runs/maximum-product-subarray-running-product.html), O(n²)<br>3. [Optimal Approach (Prefix and Suffix)](https://priyanshupatra02.github.io/dsa-dry-runs/maximum-product-subarray.html), O(n), with an Observe view before the dry run |
| Merge two sorted arrays without extra space | Ex 1: `nums1 = [-5, -2, 4, 5, 0, 0, 0], nums2 = [-3, 1, 8]`<br>Ex 2: `nums1 = [0, 2, 7, 8, 0, 0, 0], nums2 = [-7, -3, -1]`<br>Equal numbers (three pointers): `nums1 = [1, 4, 4, 0, 0], nums2 = [4, 6]`<br>Equal numbers (shell sort): `nums1 = [2, 2, 5, 0, 0], nums2 = [1, 2]` | 1. [Optimal Approach 1 (Copy and Sort)](https://priyanshupatra02.github.io/dsa-dry-runs/merge-two-sorted-arrays-without-extra-space-copy-and-sort.html), O((m + n) log(m + n))<br>2. [Optimal Approach 2 (Three Pointers)](https://priyanshupatra02.github.io/dsa-dry-runs/merge-two-sorted-arrays-without-extra-space.html), O(m + n), with an Observe view before the dry run<br>3. [Optimal Approach 3 (Shell Sort)](https://priyanshupatra02.github.io/dsa-dry-runs/merge-two-sorted-arrays-without-extra-space-shell-sort.html), O((m + n) log(m + n)), needs no free places to sort, with an Observe view before the dry run |
| Number of Jumps | Ex 1: `nums = [3, 1, 10, 6, 5], k = 2`<br>Ex 2: `nums = [1, 4, 5, 1, 7], k = 3`<br>Worst case: `nums = [1, 2, 3, 4, 5], k = 0` | [Optimal Approach (Multiset)](https://priyanshupatra02.github.io/dsa-dry-runs/number-of-jumps.html), O(n log n + jumps), worst O(n²), with an Observe view before the dry run |
| Count subarrays with given sum | Ex 1: `nums = [1, 1, 1], k = 2`<br>Ex 2: `nums = [1, 2, 3], k = 3` | [Optimal Approach (Prefix Sum)](https://priyanshupatra02.github.io/dsa-dry-runs/count-subarrays-given-sum.html), O(n log n), with an Observe view |

### Binary Search: Logic Building

| Problem | Input | Approaches |
| --- | --- | --- |
| Floor and ceil in sorted array | Ex 1: `nums = [3, 4, 4, 7, 8, 10], x = 5`<br>Ex 2: `nums = [3, 4, 4, 7, 8, 10], x = 8` | [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/floor-ceil-sorted-array.html), O(log n), with an Observe view |
| Search in rotated sorted array - I | Ex 1: `nums = [4, 5, 6, 7, 0, 1, 2], k = 0`<br>Ex 2: `nums = [4, 5, 6, 7, 0, 1, 2], k = 3`<br>Ex 3: `nums = [2, 3, 4, 5, 6, 7, 1], k = 1` | [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/search-rotated-sorted-array-i.html), O(log n), with an Observe view |
| Search in rotated sorted array - II | Ex 1: `nums = [7, 8, 1, 2, 3, 3, 3, 4, 5, 6], k = 3`<br>Ex 2: same nums, `k = 10`<br>Ex 3: same nums, `k = 7`<br>Duplicates: `nums = [3, 1, 2, 3, 3, 3, 3], k = 1` | [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/search-rotated-sorted-array-ii.html), O(log n), worst O(n), with an Observe view |
| Find out how many times the array is rotated | Ex 1: `nums = [4, 5, 6, 7, 0, 1, 2, 3]`<br>Ex 2: `nums = [3, 4, 5, 1, 2]`<br>Ex 3: `nums = [4, 5, 1, 2]`<br>Right half sorted: `nums = [5, 1, 2, 3, 4]` | [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/find-out-how-many-times-the-array-is-rotated.html), O(log n), with an Observe view |
| Single element in sorted array | Ex 1: `nums = [1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6]`<br>Ex 2: `nums = [1, 1, 3, 5, 5]`<br>Single is last: `nums = [1, 1, 2, 2, 3]`, with a [buggy version](https://priyanshupatra02.github.io/dsa-dry-runs/single-element-sorted-array.html#last-bug) to compare | [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/single-element-sorted-array.html), O(log n), with an Observe view |
| Neighbours within k distance | `nums = [1, 5, 9, 12, 15], k = 4`<br>Ex 1: `nums = [1, 4, 7, 8, 9], k = 3`<br>Ex 2: `nums = [10, 3, 6, 9, 4], k = 4` | 1. [Brute Force Approach (Linear Search)](https://priyanshupatra02.github.io/dsa-dry-runs/neighbours-within-k-distance-linear-search.html), O(n²), with an Observe view<br>2. [Optimal Approach (Sorting + Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/neighbours-within-k-distance.html), O(n log n), with an Observe view |

### Binary Search: On answers

| Problem | Input | Approaches |
| --- | --- | --- |
| Find square root of a number | Ex 1: `n = 36`<br>Ex 2: `n = 28`<br>Big: `n = 100000`, with an [int overflow version](https://priyanshupatra02.github.io/dsa-dry-runs/find-square-root-of-a-number.html#big-bug) to compare | [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/find-square-root-of-a-number.html), O(log n), with an Observe view |
| Find Nth root of a number | Ex 1: `N = 3, M = 27`<br>Ex 2: `N = 4, M = 69` | [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/find-nth-root-of-a-number.html), O(log m), with an Observe view |
| Find the smallest divisor | Ex 1: `nums = [1, 2, 3, 4, 5], limit = 8`<br>Unsorted: `nums = [8, 4, 2, 3], limit = 10`<br>No answer: `nums = [2, 3, 5], limit = 2` | [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/find-the-smallest-divisor.html), O(n log(max)), with an Observe view |
| Koko eating bananas | `nums = [7, 15, 6, 3], h = 8` | [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/koko-eating-bananas.html), O(n log(max)), with an Observe view before the dry run |
| Minimum days to make M bouquets | Ex 1: `nums = [7, 7, 7, 7, 13, 11, 12, 7], m = 2, k = 3`<br>Too few roses: `nums = [1, 10, 3, 10, 2], m = 3, k = 2` | [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/minimum-days-to-make-m-bouquets.html), O(n log(max)), with an Observe view before the dry run |
| Capacity to ship packages within D days | `weights = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], days = 5` | [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/capacity-to-ship-packages.html), O(n log(sum)), with an Observe view before the dry run |
| Kth missing positive number | Ex 1: `arr = [2, 3, 4, 7, 11], k = 5`<br>After the array: `arr = [1, 2, 3, 4], k = 2`<br>Before the array (brute force only): `arr = [5, 7, 9], k = 3` | 1. [Brute Force Approach](https://priyanshupatra02.github.io/dsa-dry-runs/kth-missing-positive-number-brute-force.html), O(n), with an Observe view<br>2. [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/kth-missing-positive-number.html), O(log n), with an Observe view before the dry run |
| Z-Score | `marks = [45, 60, 70, 80, 90, 95], k = 10`<br>Ex 1: `marks = [62, 69, 79, 85, 45], k = 20`<br>Ex 2: `marks = [93, 64, 91, 85], k = 45` | 1. [Linear Search 1 (x up to max / k)](https://priyanshupatra02.github.io/dsa-dry-runs/z-score-linear-search.html), O(n · max / k), with an Observe view<br>2. [Linear Search 2 (x up to n)](https://priyanshupatra02.github.io/dsa-dry-runs/z-score.html), O(n²), with an Observe view<br>3. [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/z-score-binary-search.html), O(n log n), with an Observe view |
| Cleaning Windows | Ex 1: `windows = [5, 7, 1, 8], h = 8`<br>One hour per floor: `windows = [2, 4, 3], h = 3`<br>No answer: `windows = [2, 3, 1], h = 2` | 1. [Brute Force Approach (Linear Search)](https://priyanshupatra02.github.io/dsa-dry-runs/cleaning-windows-linear-search.html), O(n · max), with an Observe view<br>2. [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/cleaning-windows.html), O(n log(max)), with an Observe view |

### Binary Search: FAQs

| Problem | Input | Approaches |
| --- | --- | --- |
| Aggressive cows | `stalls = [0, 3, 4, 7, 9, 10], cows = 4`, with a [buggy version](https://priyanshupatra02.github.io/dsa-dry-runs/aggressive-cows.html#bug) to compare<br>Ex 2: `stalls = [4, 2, 1, 3, 6], cows = 2`<br>Your turn: `stalls = [10, 1, 2, 7, 5], cows = 3` | 1. [Brute Force Approach](https://priyanshupatra02.github.io/dsa-dry-runs/aggressive-cows-brute-force.html), O(n log n + n·(max - min)), on `stalls = [0, 3, 4, 7, 10, 9], cows = 4`, with an Observe view<br>2. [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/aggressive-cows.html), O(n log n + n log(max - min)), with an Observe view |
| Book allocation problem | `nums = [25, 46, 28, 49, 24], m = 4` | 1. [Brute Force Approach](https://priyanshupatra02.github.io/dsa-dry-runs/book-allocation-brute-force.html), O(n · (sum - max)), with an Observe view<br>2. [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/book-allocation.html), O(n log(sum - max)) |
| Painter's partition | `A = 2, B = 5, C = [10, 20, 30, 40]`<br>Ex 1: `A = 2, B = 5, C = [1, 10]` | [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/painters-partition.html), O(n log(sum)), with an Observe view before the dry run |
| Split array - largest sum | Ex 1: `a = [1, 2, 3, 4, 5], k = 3`<br>Ex 2: `a = [3, 5, 1], k = 3`<br>k > n: `a = [3, 5], k = 3` | [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/split-array-largest-sum.html), O(n log(sum)), with an Observe view before the dry run |
| Find peak element | Ex 1: `arr = [1, 1013, 7, 6, 5, 4, 2, 1, 0]`<br>Ex 2: `arr = [1, 2, 1, 3, 5, 6, 4]` | 1. [Brute Force Approach](https://priyanshupatra02.github.io/dsa-dry-runs/find-peak-element-brute-force.html), O(n), with an Observe view<br>2. [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/find-peak-element.html), O(log n), with an Observe view |
| Median of two sorted arrays | Odd: `A = [2, 4], B = [1, 3, 4]`<br>Even: `A = [7, 12, 14, 15], B = [1, 2, 3, 4, 9, 11]` | [Binary search](https://priyanshupatra02.github.io/dsa-dry-runs/median-two-sorted-arrays.html), O(log min(n1, n2)), with an Observe view |
| Kth element of two sorted arrays | Ex 1: `a = [2, 3, 6, 7, 9], b = [1, 4, 8, 10], k = 5`<br>Ex 2: `a = [100, 112, 256, 349, 770], b = [72, 86, 113, 119, 265, 445, 892], k = 7` | [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/kth-element-two-sorted-arrays.html), O(log min(k, n1)), with an Observe view |
| Minimise max distance to gas station | `arr = [1, 13, 17, 23], k = 5`<br>Ex 1: `arr = [1, 2, 3, 4, 5], k = 4`<br>Ex 2: `arr = [2, 12], k = 4` | 1. [Brute Force Approach](https://priyanshupatra02.github.io/dsa-dry-runs/gas-station-brute.html), O(k·n), with an Observe view<br>2. [Better Approach (Priority Queue)](https://priyanshupatra02.github.io/dsa-dry-runs/gas-station-priority-queue.html), O(n log n + k log n), with an Observe view<br>3. [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/gas-station-binary-search.html), O(n log(range / ε)), on `arr = [1, 2, 3, 4, 5], k = 5`, with an Observe view |

### Binary Search: 2D Arrays

| Problem | Input | Approaches |
| --- | --- | --- |
| Find row with maximum 1's | 4 × 5 matrix, answer row 2<br>Ex 1: `mat = [[1, 1, 1], [0, 0, 1], [0, 0, 0]]`<br>Ex 2: `mat = [[0, 0], [0, 0]]`<br>Tie: `mat = [[0, 0, 1], [0, 1, 1], [0, 1, 1]]` | 1. [Brute Force Approach](https://priyanshupatra02.github.io/dsa-dry-runs/row-with-max-1s-brute-force.html), O(n·m)<br>2. [Better Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/row-with-max-1s-binary-search.html), O(n log m)<br>3. [Optimal Approach (Staircase Search)](https://priyanshupatra02.github.io/dsa-dry-runs/row-with-max-1s.html), O(n + m)<br>All three with an Observe view before the dry run |
| Search in a 2D matrix | Ex 1: `mat = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]], target = 8`<br>Ex 2: `mat = [[1, 2, 4], [6, 7, 8], [9, 10, 34]], target = 78` | [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/search-2d-matrix.html), O(log(n * m)), with an Observe view before the dry run |
| Search in 2D matrix - II | Ex 1: `matrix = [[1, 4, 7, 11, 15], [2, 5, 8, 12, 19], [3, 6, 9, 16, 22], [10, 13, 14, 17, 24], [18, 21, 23, 26, 30]], target = 5`<br>Ex 2: same matrix, `target = 20`<br>Extra: `target = 13` | [Optimal Approach (Staircase Search)](https://priyanshupatra02.github.io/dsa-dry-runs/search-2d-matrix-ii.html), O(n + m), with an Observe view before the dry run |
| Find peak element - II | `mat = [[4, 2, 5, 1, 4, 5], [2, 9, 3, 2, 3, 2], [1, 7, 6, 0, 1, 3], [3, 6, 2, 3, 7, 2]]`<br>Ex 2 of the brute force, Ex 1 of the optimal page: `mat = [[10, 20, 15], [21, 30, 14], [7, 16, 32]]`<br>Goes right (optimal): `mat = [[5, 2, 9, 11], [1, 6, 7, 4], [3, 4, 8, 12]]` | 1. [Brute Force Approach](https://priyanshupatra02.github.io/dsa-dry-runs/find-peak-element-ii-brute-force.html), O(n·m), with an Observe view<br>2. [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/find-peak-element-ii.html), O(n log m), with an Observe view before the dry run |
| Matrix median | `matrix = [[1, 3, 5], [2, 6, 9], [3, 6, 9]]` | 1. [Brute Force Approach](https://priyanshupatra02.github.io/dsa-dry-runs/matrix-median-brute-force.html), O(n·m log(n·m)), with an Observe view, also on an even count: `matrix = [[1, 4, 9], [2, 5, 6], [3, 7, 8], [10, 11, 12]]`<br>2. [Optimal Approach (Binary Search)](https://priyanshupatra02.github.io/dsa-dry-runs/matrix-median.html), O(n log m · log(max - min)), with an Observe view, also on `matrix = [[1, 2, 3, 4, 5], [8, 9, 11, 12, 13], [21, 23, 25, 27, 29]]` |

## Using a dry run

- **Next / Prev** step through the code one line at a time.
- **Play** runs the steps automatically. The slider jumps to any step.
- The controls bar is fixed to the bottom of the screen, so you can step through long code without scrolling back up. Keyboard: <kbd>→</kbd> next, <kbd>←</kbd> previous, <kbd>Space</kbd> play or pause.
- The highlighted line in the code panel is the line being executed, and the variable cards show current values.
- On wide screens, drag the handle between the diagram and the code to resize them (or focus it and use <kbd>←</kbd> <kbd>→</kbd>). Double-click it to reset. The width is remembered across pages.
- **← All dry runs** at the top of each page goes back to the home page. When a problem has more than one approach, tabs next to it switch between them.

On the home page, press <kbd>⌘</kbd> <kbd>K</kbd> (or <kbd>Ctrl</kbd> <kbd>K</kbd>, or <kbd>/</kbd>) to search by problem name, approach, topic or input. <kbd>Enter</kbd> opens the first match, the arrow keys move through results, and <kbd>Esc</kbd> clears the search.

## Project structure

```
index.html                     Home page: collapsible topic > group > problem tree built from shared/problems.js, with search
<problem-name>.html            One dry-run page per approach
shared/problems.js             Single list of topics, groups, problems, inputs and approaches
shared/theme.css               Design tokens, colours, fonts and base element styles for every dry-run page
shared/dry-run.css             Shared page styles: width cap, code column on wide screens, top bar, bottom controls bar
shared/dry-run.js              Shared page behaviour: back link, approach tabs, keyboard shortcuts, copy-code and info buttons
shared/motion.js               Step animations for every page: compares each redraw with the last one and animates the changes
shared/debug.js                Debug logger, loaded only with ?debug: logs each step and warns about drawing bugs
shared/logo.svg                Site logo (array with lo / mid / hi pointers): home page mark and tab icon on every page
shared/sprites.{js,css}        The site's own drawings: objects and characters with moods. Pages name them by emoji, nothing is shown as emoji
shared/book-shelf.js           Animated books, desks and limit strip of the book allocation problem, used by both of its pages. Painter's partition uses the strip too
shared/gas-road.js             Animated road, stations, car and measuring tapes of the gas station problem, used by its three pages
shared/track.js                Flights, landings, shakes and hops for the animated scenes: used by book-shelf.js, gas-road.js and cow-field.js
shared/tape.js                 Measuring tape for the scenes drawn to scale: gas-road.js and cow-field.js
shared/stage.js                Animated scenes from a list of things: they fly, land, shake and hop between steps. Used by most Observe pages and by the seven files below
shared/stairs.js               An array as a staircase with a character that jumps from step to step: rotated arrays, floor and ceil, single element
shared/mountain.js             An array as a mountain range with a goat and flags, used by both Find peak element pages
shared/two-cuts.js             Two sorted rows of cards cut at one wall, used by the median and the kth element of two sorted arrays
shared/grid.js                 A matrix with things and a character moving on it, used by both Matrix median pages
shared/tiles.js                A plain matrix with state colours, arrows, gliding low / mid / high pointers and cells that fly out to be compared, used by both Find peak element II pages
shared/acorn-rows.js           Matrix of acorns and leaves with a squirrel, trays and a flag, used by the three Find row with maximum 1's pages
shared/share-out.js            Things shared out to people under a limit line: split array (candy rolls) and painter's partition (boards)
shared/number-strip.js         Strip of the numbers 1 to n with a ruler and low / mid / high, used by the square root, Nth root and matrix median pages
shared/observe.{js,css}        Observe view, four observations and animated characters, with the dry run around it
shared/bug-switch.{js,css}     "With the bug / Fixed" switch with cause, symptom and result buttons, for pages that show a common bug
shared/cow-field.js            Animated field, pen, stalls and cows of the aggressive cows problem, used by both of its pages
shared/two-arrays.js           Two arrays under each other with their pointers, used by set difference, intersection and merge
shared/drink-shelf.js          Fridge shelf and basket of Merge two sorted arrays, used by its three pages
shared/fish-school.js          Fish row, hunting fish and count box of Reverse pairs, used by both of its pages
shared/ghost-street.js         Houses and ghosts of Kth missing positive number, used by both of its pages
shared/cells.js                Plain cells, frame and pointers for a 1D array, used by the neighbours and Z-Score pages
shared/mark-bars.js            Marks as bars with the line x * k, used by the three Z-Score pages
shared/window-floors.js        Building of Cleaning Windows with one frame per hour, its inputs and inner loop, used by both of its pages
shared/max-product.js          Maximum product subarray triangle, used by its three pages, and the steps of the two slower ones
.nojekyll                      Tells GitHub Pages to serve files as-is
```

There's no build step and there are no dependencies. GitHub Pages serves `main` from the repository root.

Each dry-run page keeps its own visualisation and step logic. Everything around it lives once in `shared/`. A page opts in by marking its root element and including the shared files:

```html
<div class="gp" data-dry-run="gas-station" data-prefix="gp">   <!-- problem id, control id prefix -->
...
<link rel="stylesheet" href="shared/theme.css">                 <!-- in <head>, before dry-run.css -->
<link rel="stylesheet" href="shared/dry-run.css">
<script src="shared/problems.js"></script>                      <!-- before </body> -->
<script src="shared/dry-run.js"></script>
```

`shared/dry-run.js` then wires the keyboard callbacks to the page's own `<prefix>-prev`, `<prefix>-next` and `<prefix>-play` buttons, and moves `<prefix>-code` into its own column: beside the diagram on screens 1100px and wider (sticky, scrolling to the active line, with a drag handle between the columns), below it on narrower ones. A page that needs different behaviour can call `DryRun.mount({ root, problem, controls, code, onNext, onPrev, onPlay })` with its own callbacks instead.

## Debugging a page

Open any dry-run page with `?debug` in the URL, for example `book-allocation.html?debug`, and open the browser console. `shared/debug.js` then logs one collapsed group per step: the highlighted code line, the message, the variable cards and the page's step snapshot. It warns when a step highlights no line or a blank or comment line, when the message is empty, when `undefined` or `NaN` shows in the variables or the diagram, and when diagram text is drawn outside the svg. `DryRunDebug.dump()` prints every step as a table.

`?debug=1` keeps debugging on for later visits (stored in localStorage) and `?debug=0` turns it off. Without it, the file is never loaded.

## Adding a dry run

1. Save the page in the repository root with a lowercase, hyphenated name, for example `koko-eating-bananas.html`.
2. Mark the page's root `<div>` with `data-dry-run="<problem id>"` and `data-prefix="<control id prefix>"`, and add the three include lines shown above. On the step that returns the answer, put `data-answer` on the box that holds it (an svg `rect` or an HTML card): `shared/motion.js` gives it one small pulse. Leave it out when nothing was found.
3. Add the page to `shared/problems.js`:
   - **New problem:** add an entry with `id`, `name`, `input` and one approach under the matching topic and group (for example Binary Search > FAQs), or add a new group `{ name, problems }` or topic. A topic can also list `problems` directly, without groups.
   - **New approach to an existing problem:** add one entry to that problem's `approaches`, in order from slowest to fastest.

   The home page row, the folder counts, the numbering and the tabs on every page of that problem all update from this one change.
4. Add a row to the matching table in this README.
5. Commit and push. The site updates within about a minute.

## Running locally

Open `index.html` directly in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.
