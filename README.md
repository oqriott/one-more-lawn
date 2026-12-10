# One More Lawn

Browser lawn-mowing game. Static site — no build step.

## Live

| Host | URL |
|---|---|
| Cloudflare Workers (primary) | https://one-more-lawn.riottlawson.workers.dev |
| GitHub Pages (mirror) | https://oqriott.github.io/one-more-lawn/ |

## Layout

```text
index.html          game entry point
workshop.html       map editor
styles.css
game/               all game JavaScript (ES modules)
media/              audio, textures, UI art, radio tracks
lib/                vendored Three.js (import-mapped as "three")
wrangler.jsonc      Cloudflare Workers config (static assets only)
.assetsignore       files that must not be published as assets
```

## Deploy

Cloudflare Workers (static assets, no Worker script):

```sh
npx wrangler@latest deploy
```

GitHub Pages redeploys automatically on every push to `main`
(Settings → Pages → Deploy from a branch → `main` / root).

## Notes

- No absolute paths are used, so the site works from a subdirectory such as
  `/one-more-lawn/` as well as from a domain root.
- `media/radio/` holds third-party music; check its licensing before
  redistributing this repository publicly.
- `.git`, config files and markdown are excluded from the Workers upload via
  `.assetsignore`; do not remove that file.
