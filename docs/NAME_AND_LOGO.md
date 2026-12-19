# Name, trademark and logo

## The name

- **Name:** the app is called **SkiWithMe**, written as one word (owner's instruction, 2026-11-17). Renamed from WeSki,
  which clashes with weski.com and the "We Ski" app at weski.app. The owner checked app stores, domains, handles and
  trademark registers and found the name clear. The trademark is to be filed as SKIWITHME, one word (owner's decision,
  2026-11-17).
- **Company:** Built By Roger LLC
  (exact registered name), a Connecticut LLC; the terms use Connecticut law. Contact hello@builtbyroger.app, domain
  builtbyroger.app (registered at Cloudflare). skiwithme.app belongs to someone else. The app's address is
  https://skiwithme.builtbyroger.app (custom domain in `wrangler.assets.jsonc` `routes`, owner's choice 2026-11-20); the
  workers.dev address still works. Phone storage (saved days, favourites) is per address, so the two do not share it.

The name SkiWithMe is in the app screens, manifest, README, package and both wrangler configs. The Cloudflare Worker is
now `skiwithme`, so the live address is https://skiwithme.cjmcg10.workers.dev. Left as they were on purpose: the
repository name, the `weski-build` User-Agent, the cloud environment name `weski`, and the on-device storage labels
(`weski:` settings, the `weski` database, the `weski-map` cache), which users never see. The old Worker `weski` is no
longer in the owner's Cloudflare account (checked 2026-11-30). A Worker named `ski-app-worker` (last changed
2026-11-12) is there and is not used by this project: ask the owner before touching it. The icons show the owner's logo.

## Trademark

- Why not WeSki: weski.com is an established ski-holiday company; "We Ski & Snowboard Tracker" (weski.app) is a direct
  competitor app; a WESKI filing at the USPTO by another company was seen on an aggregator site (status unverified).
- Ski With Me: the owner checked app stores, domains, handles and the trademark registers and found it clear. Found in
  research: an old US registration SKI WITH ME was cancelled in 1998; a ski-instruction business appears to use
  "SkiWithMe" informally. Neither was judged a blocker, but say so if asked. This is not legal advice.
- The filing plan given to the owner (they file in the USPTO Trademark Center; Claude only drafts):
  - Mark: SKIWITHME (one word), standard characters. The logo is a separate, later application once final.
  - Owner: the person, or their company if one is formed first.
  - Class 42 (the one to pay for if only one): "Providing online non-downloadable software for viewing ski resort
    maps, sharing location among members of a group, and obtaining navigation directions at ski resorts."
  - Class 9 (when the store apps exist): the same as "Downloadable mobile application software for ...".
  - Basis: intent to use if filed before the paid launch; in use after it.
  - Specimen: a screenshot of the live app or its web page showing the name, a sign-up or buy button, the web address
    and the date. The rename must be live first.
  - Fee: about $350 per class, from memory. Check uspto.gov for the current fee before telling the owner a number.
  - Main risk: a "merely descriptive" refusal. Planned answer: the phrase is an invitation, not a description of
    software. Fallback: the Supplemental Register. Until filing, the owner can use the TM symbol.

## The logo

- **Logo:** replaced by the owner on 2026-11-17 with a new image: three skiers in helmets and goggles (blue, white,
  orange) in front of three snowy peaks, with a white S-shaped run and blue and orange slopes, on dark navy. The original
  upload is `design/logo-original.png`; `design/logo.png` is the rounded square cropped out and made square (squeezed
  about 3% vertically). The app icons in `public/icons/` are made from it (the maskable one is the same image at 74% on
  the background colour #010c1b). The earlier peaks-and-dots logo is in git history; the concepts below are history.
- Logo concepts page: https://claude.ai/artifact/R58WwJVZZNDCQLJAUZ2oLS

## The earlier logo concepts

- Source: `design/logo-options.html` (the page published at the logo concepts link; publish that same content to the
  same artifact URL to update it). `design/lshot.js` renders it to a PNG for checking: run it from a folder holding a
  copy of the html and a `shots/` folder.
- How it is drawn: each icon is an SVG `<symbol>` on a 240 by 240 grid, clipped to a rounded square, built from shared
  pieces (`#mtn` twin peaks, `#foreground`, `#clouds`, `#pine`, `#skier`, `#pin`, three track paths `#tA #tB #tC`).
  Each card shows the icon large and at phone size.
- Limits to be honest about: these are vector drawings. A photographic or painted look needs an illustrator; the chosen
  composition becomes the brief. Check every version at phone size (about 46 px) before showing it.
- After the pick: export the app icons (192, 512, maskable, Apple touch icon), update `public/` and the manifest.
