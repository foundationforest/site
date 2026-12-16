# forest.foundation

The landing page for Forest, with its privacy notice and terms.

## The landing page

The page is seven screens, one scene each, designed on the design canvas "Forest landing page" (page "Second version"). Each scene is a board from that canvas, kept here word for word:

| File | Scene |
| --- | --- |
| `scenes/Scene1e.dc.html` | The story: the web was meant to be open |
| `scenes/Scene2e.dc.html` | Offering something? Get found for being good |
| `scenes/Scene3e.dc.html` | Looking for something? Find who's actually good |
| `scenes/Scene4e.dc.html` | Start for free in under 5 minutes |
| `scenes/Scene5e.dc.html` | How can this work? (the film, with sound) |
| `scenes/Scene6e.dc.html` | Where it stands, and the seven layers with their code |
| `scenes/Scene7e.dc.html` | Questions, and the footer with the email box |

**To change a scene:** change its board on the canvas, then copy the board's file over the one here and push. Nothing else needs to change. The canvas's phone boards (the same names ending in `Phone`) are the same files at a phone's size, so they aren't needed here.

**While Forest is a test network,** `scenes/Scene6e.dc.html` differs from its board in two places, changed here and not on the canvas. Its second line on the left says what the test network is (the board's line is "Only storage and verification charge, enough to keep the foundation running."). And its Ranking layer links `services/tree/main/index` (the board links the front of the services repo). When the test ends, fix that link on the board, then copy the board over the file again.

**If a board loads a new file** from the canvas (an address starting `/_blob/`, like a new cut of the film), the build stops and says which. Put the file in `assets/` and add a line for it to `ASSETS` in `build.mjs`.

Each scene starts the first time half of it is on screen, and scrolling moves one screen at a time. The 3D files (three.js for scene 4, the film for scene 5) load only once their scene is a screen away.

## The email box

"Keep me posted" sends the address to `api/subscribe.js`, which adds it to the "Forest updates" list in Resend. It needs one secret in the Vercel project's environment variables: `RESEND_API_KEY`, a Resend key with full access. The list is named in the file.

## Privacy and terms

**privacy.md** and **terms.md** hold the text of forest.foundation/privacy and forest.foundation/terms, word for word. Edit the file and push; the page follows. They are plain markdown: `#` the title, `##` sections (each gets an id from its text, so `/terms#telling-us-about-a-problem` works), paragraphs, `- ` bullet lists (a bullet indented by two spaces sits under the one above it), `1. ` numbered lists, `> ` at the start of each line for a box (like the test network box on top of both pages), `| tables |` (a header row, a `---` row, then rows), `[links](https://...)` and `**bold**`.

## How it's built

- **build.mjs** turns all of this into `dist/`. Vercel runs it on every push (see `vercel.json`): a push to `main` updates forest.foundation, and a push to any other branch makes a preview. It has no dependencies.
- **assets/js/dc.js** runs the boards on the page; **assets/js/page.js** starts each scene when you reach it.
- **assets/** also holds the fonts (Figtree and Fraunces, under the SIL Open Font License), three.js, the film and its sound, the styles, the icons and the link preview image.
- The page uses no cookies or trackers. Its scripts come only from this site (`vercel.json` sets the rules).
- The build stops if any text contains an em dash.

To preview locally: `node build.mjs`, then serve `dist/`, for example with `python3 -m http.server -d dist`. The email box needs Vercel to work.
