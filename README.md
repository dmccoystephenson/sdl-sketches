# SDL Sketches

[![Play in your browser](https://img.shields.io/badge/Play-in%20your%20browser-2ea44f)](https://danielstephenson.dev/play/sdl-sketches)

Three small programs written by Daniel Stephenson in C++ with [SDL2](https://www.libsdl.org) in January 2020, built for the browser with [Emscripten](https://emscripten.org) and served together as one site.

| Sketch | Source repository | What it does |
| --- | --- | --- |
| Controllable Rectangle | [dmccoystephenson/Controllable-Rectangle](https://github.com/dmccoystephenson/Controllable-Rectangle) | Move a square with the arrow keys, diagonals included. |
| Rectangle Changing Size | [dmccoystephenson/Rectangle-Changing-Size](https://github.com/dmccoystephenson/Rectangle-Changing-Size) | Grow the square with the up arrow and shrink it with the down arrow. |
| Bouncing Rectangle | [dmccoystephenson/Bouncing-Rectangle-Using-SDL](https://github.com/dmccoystephenson/Bouncing-Rectangle-Using-SDL) | A square bounces around the window, changing colour at the edges. |

The sketches themselves live in their own repositories; this repository vendors each one as a git submodule under `sketches/`, pinned to a commit, and holds only the browser build around them.

## Play in your browser
- https://sdl-sketches.play.danielstephenson.dev
- more games: https://danielstephenson.dev/play

The first page lists the three sketches, and each sketch's page links to the other two. On a keyboard the arrow keys work as in the desktop programs. On a phone or tablet, on-screen buttons appear under the sketch: an eight-way pad for Controllable Rectangle (the corners move diagonally) and Grow / Shrink buttons for Rectangle Changing Size; hold one to keep going, or tap it for a short step (activating one from a keyboard or a screen reader also gives a short step). Bouncing Rectangle needs no input; a Pause button under it stops it where it is and starts it again, and it starts paused when the device asks for reduced motion (`prefers-reduced-motion: reduce`).

Each sketch's page announces the first time it is worked (`moved-square`, `resized-square`, `paused-bounce`) as an `arcade:reached` event, which only arcade listens for (`test/milestones.cjs`).

## Building
Install and activate the [Emscripten SDK](https://emscripten.org/docs/getting_started/downloads.html) (the workflow uses 6.0.10), then:

```
git submodule update --init
web/build.sh
python3 -m http.server 8000 --directory web/build
```

and open http://localhost:8000. `web/build.sh` writes `index.html` (a copy of `web/index.html`) and `<sketch>.html`, `<sketch>.js` and `<sketch>.wasm` for each sketch to `web/build/`, which is not committed. Each sketch page is made from `web/shell.html`.

The sketches are compiled unchanged. Each one runs its own `while (running)` loop, which would never give control back to the browser, so `web/build.sh` builds with `-sASYNCIFY` and force-includes `web/frame.h`, which makes every `SDL_RenderPresent` call also wait for the browser's next animation frame. A sketch therefore draws once per display refresh, as it does on the desktop with a vsynced renderer. While the page sets `Module['sketchPaused']` (the Pause button), that wait carries on from frame to frame, so the sketch holds its last frame until it is resumed. Bouncing Rectangle also waits 10 ms per frame (its own `SDL_Delay(10)`), so it moves a little slower than an unsynced desktop window.

## Continuous integration
`.github/workflows/browser.yml` builds the site on every pull request and every push to `main` and checks that every page, script and module was produced, that each sketch page has its placeholders filled in, a meta description naming its sketch, names its sketch on `<body data-sketch>` with a hint for it, its on-screen control groups (with `role="group"`, and buttons that also answer the click a keyboard or screen reader sends), its Pause toggle (with `aria-pressed`, setting the flag every sketch's frame wait reads, and starting paused under reduced motion), its canvas (with an accessible name, and the width and height the sketch's own source opens its window at), its loading/error status line (announced to screen readers, listening for a script that cannot be fetched and for a rejected promise as well as for a thrown error, and hidden in favour of a `<noscript>` message without JavaScript), a viewport that still allows pinch-zoom, its script, the play link and links to the index and to every sketch, and that `index.html` links to it and carries the play link. It also checks that the sketches it checks are exactly the submodules in `.gitmodules` and the pages `web/build.sh` built, that `index.html` and this README link each sketch's repository as `.gitmodules` names it, and that each sketch's title (the page heading `web/build.sh` gives it) is also its nav link, its entry in `index.html` and its row in the table above. On a manual run (`workflow_dispatch`), or on a push to `main` once the repository variable `ARCADE_ENABLED` is `true`, it deploys `web/build/` to [arcade](https://github.com/Stephenson-Software/arcade) with [arcade-deploy](https://github.com/Stephenson-Software/arcade-deploy) as slug `sdl-sketches`, version `<version.txt>+g<short commit>`; the upload token is the `ARCADE_TOKEN` secret.

## License
The browser build in this repository is licensed under the Stephenson Software Non-Commercial License (Stephenson-NC); see [LICENSE](LICENSE). The sketches are in their own repositories.
