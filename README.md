# forest.foundation

The landing page for Forest, with its privacy notice and terms.

## The landing page

The page is seven screens, one scene each, designed on the design canvas "Forest landing page" (page "Second version"). Each scene is a board from that canvas, kept here word for word:

| File | Scene |
| --- | --- |
| `scenes/Scene1e.dc.html` | The story: the web was built to be open |
| `scenes/Scene2e.dc.html` | Offering something? Get found for being good |
| `scenes/Scene3e.dc.html` | Looking for something? Find who's actually good |
| `scenes/Scene4e.dc.html` | Start for free in under 5 minutes |
| `scenes/Scene5e.dc.html` | How can this work? (the film, with sound) |
| `scenes/Scene6e.dc.html` | Where it stands, the seven layers with their code, and the email box for the real launch |
| `scenes/Scene7e.dc.html` | Questions, and the footer with the email box |

**To change a scene:** change its board on the canvas, then copy the board's file over the one here and push. Nothing else needs to change. The canvas's phone boards (the same names ending in `Phone`) are the same files at a phone's size, so they aren't needed here.

**While Forest is a test network,** slide 6 says so, on the board and here alike: its left side is three short paragraphs with fixed line breaks, each line about as long as the first, and the last one ends in a link to the GitHub organisation. The two lines they replaced, in case they are wanted at the real launch: "Only storage and verification charge, enough to keep the foundation running." and "It's still early, but it gets more useful with everyone who joins. Help us by sharing it."

**If a board loads a new file** from the canvas (an address starting `/_blob/`, like a new cut of the film), the build stops and says which. Put the file in `assets/` and add a line for it to `ASSETS` in `build.mjs`.

Each scene starts the first time half of it is on screen, and scrolling moves one screen at a time. The 3D files (three.js for scene 4, the film for scene 5) load only once their scene is a screen away.

## The email box

"Keep me posted" sends the address to `api/subscribe.js`, which adds it to the "Forest updates" list in Resend. It needs one secret in the Vercel project's environment variables: `RESEND_API_KEY`, a Resend key with full access. The list is named in the file.

## Privacy and terms

**privacy.md** and **terms.md** hold the text of forest.foundation/privacy and forest.foundation/terms, word for word. Edit the file and push; the page follows. They are plain markdown: `#` the title, `##` sections (each gets an id from its text, so `/terms#telling-us-about-a-problem` works), paragraphs, `- ` bullet lists (a bullet indented by two spaces sits under the one above it), `1. ` numbered lists, `> ` at the start of each line for a box (like the test network box on top of both pages), `| tables |` (a header row, a `---` row, then rows), `[links](https://...)` and `**bold**`.

## How it's built

- **build.mjs** turns all of this into `dist/`. Vercel runs it on every push (see `vercel.json`): a push to `main` updates forest.foundation, and a push to any other branch makes a preview. It has no dependencies. It also writes `/llms.txt`, the page in plain words for an AI, and `/context.txt`, what "copy this" in the FAQ copies: a short ask, the page in plain words, the GitHub front page, then each part in short (a standard's "What" line; a service's or the app's whole In short) with a link to the whole README, all read from GitHub at build time. It runs about 8,500 tokens as the READMEs stand, well inside a free AI plan; the links carry the rest.
- **assets/js/dc.js** runs the boards on the page; **assets/js/page.js** starts each scene when you reach it.
- **assets/** also holds the fonts (Figtree and Fraunces, under the SIL Open Font License), three.js, the film and its sound, the styles, the icons and the link preview image.
- The page uses no cookies or trackers. Its scripts come only from this site (`vercel.json` sets the rules).
- The build stops if any text contains an em dash.

To preview locally: `node build.mjs`, then serve `dist/`, for example with `python3 -m http.server -d dist`. The email box needs Vercel to work.
