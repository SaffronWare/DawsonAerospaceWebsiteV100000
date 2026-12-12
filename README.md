# DAC — Dawson Aerospace Club website

Live at https://dawson-aerospace-website-v100000.vercel.app — deployed by Vercel
from the `main` branch. Plain HTML/CSS/JS, no build step.

## Files

```
index.html           Homepage: hero, About, Programs, Partners, Get involved, Contact
documentation.html   Club documents table (PDFs in assets/)
games.html           Club games (pygbag games in assets/games/<slug>/)
admin.html           Photo manager — upload photos into slots on the site
css/styles.css       All styles. Type scale, spacing steps and colours are listed at the top.
js/main.js           Header, photo slots, sponsors, games overlay, admin manager
api/upload.js        Vercel serverless function that commits uploads to this repo
assets/              Logo, hero photo, PDFs, uploaded photos, photo-manifest.json
```

The header and footer are repeated in each HTML page — if you change a nav link,
change it in all four.

## Design rules

Keep new additions consistent with these:
- Fonts: Archivo (headings), IBM Plex Sans (body), IBM Plex Mono (small labels only).
- One accent colour (`--accent`). No gradients, shadows, emoji or icon-card grids.
- Square corners (2px), thin grey rules instead of boxes.
- Plain, factual copy. Dates and numbers must be real; avoid "next year".
- Only one animation: the homepage header filling in on scroll.

## Editing text

All text is written directly in the HTML. Edit it, commit, push to `main`, and
Vercel redeploys within a minute.

## Photos

**Hero photo** — the big photo at the top of the homepage is `assets/photo1.jpg`.
Replace that file to change it (wide landscape photo, ideally ~2000px wide).

**Everything else is a photo slot**, managed from `admin.html` on the live site.
Pick a slot, choose a file, click Upload. The image is committed to
`assets/uploads/` and recorded in `assets/photo-manifest.json`, which every
visitor's browser reads from `raw.githubusercontent.com` — so uploads are live for
everyone immediately. Remove clears the slot (the file stays in the repo).

Sponsors have six slots (logo + name + website link). Empty sponsor slots are
hidden on the public site.

To add a new slot: add it to `SLOT_REGISTRY` in `js/main.js`, then put an element
with `data-photo-slot="<id>"` in the page. The admin page picks it up automatically.

Uploads only work on Vercel (not when opening the files locally).

## Vercel environment variables

| Variable | Required | Value |
|---|---|---|
| `gurt` | yes | GitHub personal access token scoped to this repo with **Contents: Read and write** |
| `ADMIN_PASSWORD` | recommended | Password typed into admin.html. If unset, anyone can change the site's photos. |
| `GITHUB_REPO` | no | Override the target repo (`owner/repo`). Also update `MANIFEST_REPO` in `js/main.js`. |
| `GITHUB_BRANCH` | no | Defaults to `main`. |

## Adding documents and games

Each page has a commented template inside it: copy a card, change the text, and
point it at the file in `assets/`.
