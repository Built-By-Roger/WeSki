# Marketing source links

Built 2026-12-19 (issue #604). One short link per place we post or advertise, so we can see which ones bring people to
the app, for free and without tracking anyone.

## In short

- **The link:** `https://skiwithme.builtbyroger.app/get/<source>`, for example `/get/tiktok` in the TikTok bio or
  `/get/ad-ig-stowe` in an Instagram ad for Stowe. A source is 1 to 32 lowercase letters, digits and dashes, not
  starting or ending with a dash. A new source needs no code change: just use a new name.
- **What it does** (`worker/links.js`): adds one tap for that source to the day's usage totals, then sends the person on:
  - **iPhone and iPad** → the App Store page, with Apple's campaign fields `pt=<provider token>&ct=<source>&mt=8`, so
    App Store Connect shows page views, downloads and sales per source.
  - **Android** → Google Play, with `referrer=utm_source=<source>&utm_medium=social` (encoded), so the Play Console shows
    installs per source (Statistics → acquisition reports, "UTM" tracking).
  - **Anything else** (a computer) → the about page's "Get the app" section, with both store links.
- **Not counted:** link previews (the app that shows the post fetches the link once to draw its card), `HEAD` requests,
  and names that break the rules above (those still redirect, without campaign fields).
- An iPad that asks for the desktop version of sites looks like a Mac, so it gets the about page, which links the store.

## What is kept, and what is not

Only a number per source per day, in the existing `usage` table of the Accounts store (`worker/stores.js`, kept 60
days), next to the Worker's other daily counts (`docs/USAGE_ALERTS.md`): for example `get:tiktok` = 14 on 2026-12-19.
No address, cookie, id, browser name or time is stored. The browser name is read once to pick the store and dropped.
So the privacy policy needs nothing new: nothing about a person is collected (`docs/PRIVACY_DATA.md`).

Limits, so made-up names cannot fill the store: at most 40 different sources wait in memory per running copy of the
Worker (up to a minute), and at most 200 different sources are stored per day; taps for further new names that day
count as `get:other` (`MAX_LINK_KEYS` in `worker/usage.js`, `MAX_LINK_SOURCES` in `worker/stores.js`).

## Reading the numbers

- **Every Monday**, the "Usage: weekly summary" issue on GitHub has a table "Marketing links: taps per source": taps
  yesterday and over the last 7 full days (UTC), most first. The daily usage-alert issue shows the same table when it
  is open. Both need `USAGE_SECRET` (step 3 of "One-time steps for the owner" in `docs/USAGE_ALERTS.md`).
- **Any day:** `GET /api/admin/usage?days=60` with the header `x-admin-key: <USAGE_SECRET>` lists every counter per day;
  the `get:` ones are the links.
- **Downloads per source**, which our count cannot see: App Store Connect → Analytics → Acquisition → Campaigns (after the
  provider token is set, below), and Play Console → Statistics, grouped by UTM source. Our count says how many people
  tapped; the stores say how many of them installed. Apple Ads (Search Ads) needs no link from us: it reports its own
  installs in the Apple Ads dashboard.

## One-time step for the owner: Apple's provider token

Apple counts a campaign only when the link carries the developer account's **provider token** (`pt`). It is not a
secret (it is in every campaign link anyone shares), but it is not in the repository yet. Until it is set the links
work, and Apple simply does not split the App Store figures by source.

1. App Store Connect → **Analytics** (or **Apps** → SkiWithMe → **Analytics**) → **Acquisition** → **Campaigns** →
   **Generate a campaign link** (the wording moves now and then; it is near the campaign list).
2. Type any campaign name. The link it makes ends in `?pt=123456&ct=...&mt=8`: the number after `pt=` is the token.
3. Give that number to a Claude session (it is safe in a chat): it goes in `APPLE_PROVIDER_TOKEN` under `vars` in
   `wrangler.assets.jsonc` (and the same key, empty, stays in `wrangler.jsonc`), through a normal pull request. It takes
   effect with the next release. A value set only in the Cloudflare dashboard would be lost at the next deploy.

## Ready-made links

| Where | Link |
| --- | --- |
| TikTok bio | https://skiwithme.builtbyroger.app/get/tiktok |
| Instagram bio | https://skiwithme.builtbyroger.app/get/instagram |
| Reddit posts | https://skiwithme.builtbyroger.app/get/reddit |
| Facebook posts | https://skiwithme.builtbyroger.app/get/facebook |
| TikTok ads | https://skiwithme.builtbyroger.app/get/ad-tiktok |
| Instagram ads | https://skiwithme.builtbyroger.app/get/ad-instagram |
| The mountains' public pages (below) | https://skiwithme.builtbyroger.app/get/mountains |
| First creator | https://skiwithme.builtbyroger.app/get/creator-1 |
| Second creator | https://skiwithme.builtbyroger.app/get/creator-2 |

Name more as needed: `ad-<platform>-<mountain>` for one ad, `creator-<name>` for a creator (lowercase, dashes).
Keep a list of who got which creator number outside the repository (the repository is public).

## On the test site

`/get/<source>` works on the test site too (`tools/preview/worker.js`), counted in the test site's own store, and
without the provider token. The links only work from the release that includes them (they are not live before).

## Mountain pages, for people who search for a trail map

Built 2026-12-29 (issue #1022). Every mountain in `public/data/index.json` has a public page that search engines can read:
`https://skiwithme.builtbyroger.app/mountains/<id>`, for example `/mountains/stowe`. `/sitemap.xml` lists them all and
`public/robots.txt` points to it. No page is made or kept by hand (`worker/mountainpage.js`):

- **What is on it:** name, country, the mountain's card picture, summit, base and vertical, named runs by rating, the lifts,
  "Open in 3D", the forecast link, the credits and "not an official product of the resort". Runs and lifts are counted as
  on the mountain's card: hidden ones are left out, and runs with no rating are listed as a guess.
  Runs that are not on the resort's trail map are counted too, with a line saying how many and that their ratings are
  unconfirmed. `robots.txt` keeps search engines off `/?skip=` and `/get/`.
- **Where it comes from:** runs, lifts and credits from the mountain's live `resort.json`; name, heights and the two notes
  (ratings not checked, coarse terrain) from `index.json`; the picture from `public/photos/`.
- **How fresh it is:** a pushed map changes the runs and lifts at once (a browser may keep the old page for 5 minutes).
  The name, heights, notes and picture change with the next release, as in the app: until then the totals written in the
  picture can differ from the text. A new mountain gets its page, and its
  line in the sitemap, with the release that adds it. A held mountain has none (404), even when its files are in R2.
- **Computing time:** the facts taken from a map are kept in Cloudflare's cache under the map file's version, so the
  large file is read again only when it changed or the cache dropped it. Visits are counted per day as `req:page`
  (`docs/USAGE_ALERTS.md`).
- **Addresses in the app:** `/?skip=<id>` opens the app on that mountain, and `&forecast=1` also opens its forecast. Someone
  still in a group lands on the group's mountain.
- **Language:** English only.

**After the release that brings them (owner, once):** add the site in Google Search Console and hand in
`https://skiwithme.builtbyroger.app/sitemap.xml` there, so the pages are found sooner.
