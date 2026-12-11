# DSA Dry Runs

Interactive, step-by-step dry runs of data structures and algorithms problems. Each page walks through the code one line at a time. Arrows show the active pointers, and every step explains what changed and why.

**Live site:** https://priyanshupatra02.github.io/dsa-dry-runs/

## Dry runs

### Binary search on arrays

| Problem | Input | Link |
| --- | --- | --- |
| Find peak element | `arr = [1, 1013, 7, 6, 5, 4, 2, 1, 0]` | [Open](https://priyanshupatra02.github.io/dsa-dry-runs/find-peak-element.html) |

### Binary search on answers

| Problem | Input | Link |
| --- | --- | --- |
| Minimise max distance to gas station (brute force) | `arr = [1, 13, 17, 23], k = 5` | [Open](https://priyanshupatra02.github.io/dsa-dry-runs/gas-station-brute.html) |
| Aggressive cows | `stalls = [0, 3, 4, 7, 9, 10], cows = 4` | [Open](https://priyanshupatra02.github.io/dsa-dry-runs/aggressive-cows.html) |
| Median of two sorted arrays | `A = [1, 2, 4], B = [2, 6, 9]` | [Open](https://priyanshupatra02.github.io/dsa-dry-runs/median-two-sorted-arrays.html) |

## Using a dry run

- **Next / Prev** step through the code one line at a time.
- **Play** runs the steps automatically. The slider jumps to any step.
- The highlighted line in the code panel is the line being executed, and the variable cards show current values.

On the home page, press <kbd>⌘</kbd> <kbd>K</kbd> (or <kbd>Ctrl</kbd> <kbd>K</kbd>, or <kbd>/</kbd>) to search by problem name, topic or input. <kbd>Enter</kbd> opens the first match, the arrow keys move through results, and <kbd>Esc</kbd> clears the search.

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
3. In `index.html`, add a link inside the matching `<section>`:
   ```html
   <a href="koko-eating-bananas.html">Koko eating bananas<span>piles = [3, 6, 7, 11], h = 8</span></a>
   ```
   If no section fits the topic, add a new one:
   ```html
   <section>
     <h2>Topic name</h2>
     <a href="...">...</a>
   </section>
   ```
   Search picks up new links automatically.
4. Add a row to the matching table in this README.
5. Commit and push. The site updates within about a minute.

## Running locally

Open `index.html` directly in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.
