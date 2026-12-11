# Forest's design system

A small one, from the landing page, whose look is done: `tokens.css`, plain CSS variables, each noting where on the page it comes from. Any plain page can copy it, from a pinned commit, and look like Forest. The site itself doesn't load it yet, so nothing on forest.foundation changes.

## The variables

| Kind | Variables |
| --- | --- |
| Colours | `--tint-coral` `--tint-sky` `--tint-lavender` `--green` `--green-2` `--green-veil` `--ink` `--ink-2` `--ink-soft` `--ink-muted` `--ink-faint` `--mint` `--mint-select` `--mint-underline` `--line` `--line-strong` `--wash` `--gold` `--gold-struck` |
| Fonts | `--font-display` (Fraunces) `--font-text` (Figtree) `--display-soft` |
| Weights | `--weight-regular` `--weight-medium` `--weight-bold` `--weight-heavy` |
| Sizes | `--size-title` `--size-heading` `--size-subheading` `--size-text` `--size-small` `--size-table` `--size-fine` |
| Line height, spacing of letters | `--leading-*` `--tracking-*` |
| Space | `--measure` `--gutter` `--space-1` to `--space-7` `--space-page-top` `--space-page-end` |
| Shape | `--radius-pill` `--radius-round` `--radius-card` `--radius-focus` `--shadow-lift` |
| Motion | `--fast` `--fade` `--move` `--slow` `--ease-settle` `--ease-glide` `--ease-pop` `--ease-standard` |
| Screens | `--phone-max` `--stage-phone` `--stage-laptop` |

`--ink-faint` is too faint for words people must read (3.7 to 1 on the green; text needs 4.5).

## Four plain styles

```css
body { background: var(--green); color: var(--ink-2); font: var(--weight-regular) var(--size-text)/var(--leading-text) var(--font-text); }
h1, h2 { color: var(--ink); font-family: var(--font-display); font-variation-settings: var(--display-soft); }

a { color: var(--mint); text-decoration-color: var(--mint-underline); text-underline-offset: 0.18em; }
a:focus-visible { outline: 2px solid var(--mint); outline-offset: 2px; border-radius: var(--radius-focus); }

.button { display: inline-block; padding: 0.85em 2.1em; border-radius: var(--radius-pill); background: var(--mint); color: var(--green); font-weight: var(--weight-heavy); text-decoration: none; box-shadow: var(--shadow-lift); }

.card { padding: var(--space-3); border: 1px solid var(--line); border-radius: var(--radius-card); background: var(--green-2); }
```

The words for a price, a date or a place will sit beside this, not in it: one short rule each for how Forest writes them. They are not written yet.

## Left open

- **Where it lives for good.** Here, its own small repository, or the standards. Pages copy it from a pinned commit either way: GitHub serves a raw file as plain text, so a browser won't load it straight from there.
- **Light mode.** The page is one green everywhere (`color-scheme: dark`). A light set would be the same names with other values.
- **How the app and the index read it.** Copy the file at a pinned commit, or load it from forest.foundation. Copying is simpler and can't break them.
- **Merging near copies.** The notes in `tokens.css` name values that differ by a hair (four shadows, three curves, several see-through inks). Folding them is a small look change, so it waits for a yes.
