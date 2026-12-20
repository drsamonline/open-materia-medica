# The `remedies/` directory at the repository root is a stale copy

**Recorded 2026-12-20 by the fleet's integration plan (P2-17). Owner: DR SOHIL MOMIN.**
**Nothing has been deleted. This is a finding, not a change.**

## What was found

Running `gate-kit links` over the repository reported **15,140 broken references**, and every one of
them is inside the `remedies/` directory at the repository root.

| | |
|---|---|
| `remedies/` (root) | **344** files |
| `docs/play/remedies/` | **344** files |
| The published site | `docs/index.html` (landing) and `docs/play/index.html` (app), per `PAGES.json` |
| What `docs/play/index.html` links | `remedies/abies-canadensis.html` — i.e. **`docs/play/remedies/`**, which exists and resolves |
| What the root copy's pages link | `../index.html`, `../search.html`, `../tools.html` — **none of which exist at the repository root** |

So the root `remedies/` is a duplicate of the live copy, and its navigation points at a site root
that was never committed there. It is not reachable from the published site.

## Why it was not deleted

Deleting 344 files is irreversible, and whether they are a leftover or the working copy of a build
that has not been re-run is a question about how this repository is built. **An agent should not
answer that one with `rm`.**

## What to do, when you decide

1. If the site is built into `docs/play/`, the root copy is a leftover: delete it, and add the build
   step to `scripts/` so it cannot reappear.
2. If the root copy is the source and `docs/play/` is the build, then the **build** should copy it
   into place, and the root copy needs `index.html`, `search.html` and `tools.html` beside it.
3. Either way, a check belongs in CI: `node gate-kit.js links` currently fails on this repository
   for this reason alone, and it will keep failing until one of the two answers is chosen.
