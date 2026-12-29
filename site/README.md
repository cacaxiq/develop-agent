# The site

The landing page of Develop Agent: what the [README](../README.md) says, with the board running live at the top, a gate you can fail yourself, the five stops of a product and an install picker.

It is plain HTML, CSS and one script in `public/`. Nothing to install.

## See it

```bash
sh site/build.sh
```

```bash
python3 -m http.server 8765 --directory site/public
```

Then open `http://localhost:8765`. `build.sh` only copies `board/index.html` to `public/mine/`, so the hero can run the real board in `#demo` mode. Without it the page still works and keeps the picture.

## Publish it on Cloudflare

`wrangler.jsonc` describes a Worker that serves `public/` as static assets, named `develop-agent-site`.

From a machine signed in to Cloudflare:

```bash
cd site && npx wrangler deploy
```

Or connect the repository in the Cloudflare dashboard (Workers & Pages, Create, Import a repository) with the root directory `site` and the deploy command `npx wrangler deploy`. Wrangler runs `build.sh` first by itself.

## What is where

| | |
|---|---|
| `public/index.html` | the page; every panel is visible with scripting off |
| `public/styles.css` | tokens first, then the page; every colour and font goes through a token |
| `public/app.js` | tabs, the gate, copy buttons, the live board |
| `public/assets/img/` | pictures taken from the board itself (`station-*.webp`, `mine-poster.webp`) and the Bank Classifier screens |
| `public/assets/fonts/` | Barlow, Barlow Condensed and JetBrains Mono, all under the SIL Open Font License |

When the README changes, change the page with it: the words here are the README's.
