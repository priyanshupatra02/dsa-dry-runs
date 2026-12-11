# DSA Dry Runs

Interactive, step-by-step dry runs of data structures and algorithms problems. Each page walks through the code one line at a time. Arrows show the active pointers, and every step explains what changed and why.

**Live site:** https://priyanshupatra02.github.io/dsa-dry-runs/

## Dry runs

### Binary search on arrays

| Problem | Input | Approaches |
| --- | --- | --- |
| Find peak element | `arr = [1, 1013, 7, 6, 5, 4, 2, 1, 0]` | [Binary search](https://priyanshupatra02.github.io/dsa-dry-runs/find-peak-element.html) |

### Binary search on answers

| Problem | Input | Approaches |
| --- | --- | --- |
| Minimise max distance to gas station | `arr = [1, 13, 17, 23], k = 5` | 1. [Brute Force Approach](https://priyanshupatra02.github.io/dsa-dry-runs/gas-station-brute.html), O(k·n)<br>2. [Better Approach (Priority Queue)](https://priyanshupatra02.github.io/dsa-dry-runs/gas-station-priority-queue.html), O(n log n + k log n) |
| Aggressive cows | `stalls = [0, 3, 4, 7, 9, 10], cows = 4` | [Binary search](https://priyanshupatra02.github.io/dsa-dry-runs/aggressive-cows.html) |
| Median of two sorted arrays | `A = [1, 2, 4], B = [2, 6, 9]` | [Binary search](https://priyanshupatra02.github.io/dsa-dry-runs/median-two-sorted-arrays.html) |

## Using a dry run

- **Next / Prev** step through the code one line at a time.
- **Play** runs the steps automatically. The slider jumps to any step.
- The controls bar stays pinned to the top of the screen while you scroll, so you can step through long code without scrolling back up. Keyboard: <kbd>→</kbd> next, <kbd>←</kbd> previous, <kbd>Space</kbd> play or pause.
- The highlighted line in the code panel is the line being executed, and the variable cards show current values.
- **← All dry runs** at the top of each page goes back to the home page. When a problem has more than one approach, tabs next to it switch between them.

On the home page, press <kbd>⌘</kbd> <kbd>K</kbd> (or <kbd>Ctrl</kbd> <kbd>K</kbd>, or <kbd>/</kbd>) to search by problem name, approach, topic or input. <kbd>Enter</kbd> opens the first match, the arrow keys move through results, and <kbd>Esc</kbd> clears the search.

## Project structure

```
index.html                     Home page: list of dry runs with search
<problem-name>.html            One self-contained page per dry run
.nojekyll                      Tells GitHub Pages to serve files as-is
```

There's no build step and there are no dependencies. Every page is a single static HTML file, and GitHub Pages serves `main` from the repository root.

## Adding a dry run

1. Save the page in the repository root with a lowercase, hyphenated name, for example `koko-eating-bananas.html`.
2. Cap the content width so diagrams don't stretch on wide screens. Each page has a root class rule near the top of the file, such as `.ac{padding:1rem 0;font-size:14px}`. Add `max-width:550px;margin:0 auto` to it.
3. Add the page to `index.html` inside the matching `<section>`. A problem with one approach is a single link card:
   ```html
   <a class="problem" href="koko-eating-bananas.html"><span class="name">Koko eating bananas</span><span class="input">piles = [3, 6, 7, 11], h = 8</span></a>
   ```
   A problem with several approaches is one card with a button per approach, slowest first. Copy the gas station card in `index.html` and set the `N approaches` count. If no section fits the topic, add a new `<section>` with an `<h2>`. Search picks up new cards automatically.
4. Add a back link at the top of the new page, just inside its root `<div>`: copy the `<nav class="dr-nav">` line and the `<style>` before it from an existing page. For a problem with several approaches, add the same approach tabs to every one of its pages, and mark the current page with `aria-current="page"`.
5. Add a row to the matching table in this README.
6. Commit and push. The site updates within about a minute.

## Running locally

Open `index.html` directly in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.
