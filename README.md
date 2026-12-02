# forest.foundation

The landing page for Forest, with its privacy notice and terms.

The page is four short scenes on one dark green, played as you scroll: the story, for people who offer, for people who look, and the invitation to start. Below the last one sits a small footer. There are no cookies, no trackers and no outside requests: the fonts and the 3D library are served from this repo.

## Where things live

- **page.html** is the page's markup: the four scenes, the footer and a short fallback for people without scripts. The build adds the `<head>`.
- **privacy.md** and **terms.md** hold the text of forest.foundation/privacy and forest.foundation/terms, word for word. Edit the file and push; the page follows. They are plain markdown: `#` the title, `##` sections (each gets an id from its text, so `/terms#telling-us-about-a-problem` works), paragraphs, `- ` bullet lists, `1. ` numbered lists, `| tables |` (a header row, a `---` row, then rows), `[links](https://...)`, `**bold**` and `*italic*`.
- **assets/site.css** is all the styling, for the page and for the two notices.
- **assets/js/** is everything that moves. Each scene is its own file (`scene1.js` to `scene4.js`). `deck.js` turns scrolling, keys and swipes into "one gesture, one step" and decides which scene is playing; `main.js` wires them together; `util.js` holds the small shared helpers.
- **assets/fonts/** are Figtree and Fraunces (with its soft axis fixed), each with its licence.
- **assets/vendor/three.min.js** is three.js, release r149, for scene 4. It is pinned on purpose: later releases rename parts of the lighting and colour code the scene uses. It is only fetched when a visitor gets close to scene 4.
- **assets/og.png** is the picture shown when the link is shared (1200 by 630). **assets/icon.svg** and **icon-180.png** are the icons.
- **build.mjs** turns all of this into `dist/`. Vercel runs it on every push (see `vercel.json`). It has no dependencies.

## How the scenes work

- Every scene is drawn for a 16:9 frame and scales with it. A phone (a tall, narrow screen) gets its own arrangement; the CSS decides which, and the scripts read the same answer.
- Scene 1 advances one line per scroll gesture, and scrolling fast only fast-forwards. Scenes 2 and 3 just play (they loop while you are on them). Scene 4 plays once, then Replay plays it again.
- A scene only runs while it is on screen. Leaving pauses it; coming back resumes it. Scrolling back up into scene 1 shows its finished closing.
- With reduced motion switched on, each scene shows its finished frame and nothing moves.
- The scrolling is not the browser's: the page itself never scrolls. Arrow keys, Page Up and Down and Space do the same as a scroll gesture.

## To preview locally

```bash
node build.mjs
python3 -m http.server -d dist
```

Then open http://localhost:8000. (Scene 4 draws with WebGL, so open it in a real browser.)

## Rules the build enforces

- The build stops if the page, the notices or any script or style contains an em dash.
- The Content-Security-Policy in `vercel.json` allows only this site's own files, so scripts and styles cannot be inline: put styles in `site.css` and scripts under `assets/js/`.
