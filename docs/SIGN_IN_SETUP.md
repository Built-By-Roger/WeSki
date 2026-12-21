# Setting up Sign in with Apple, Google and the backup email sender (#625)

The owner's one-time steps. The code is already in the app (`docs/PAID_TIER.md`, "Sign in with Apple and Google"). Until
a step is done, its button simply does not show and email sign-in works as before; nothing breaks half-way.

**Ids and secrets.** Some values below are **ids**: they are not secret (anyone can see them in the app). Send those to
Claude in the issue or chat, and Claude puts them in `wrangler.assets.jsonc` (live site) and `tools/preview/wrangler.jsonc`
(test site). Others are **secrets**: never paste them in a chat, an issue or a file. Add each in Cloudflare → Workers &
Pages → the Worker (`skiwithme` for the live site, `skiwithme-preview` for the test site) → Settings → Variables and
secrets → Add → type **Secret**.

Addresses used below:
- Live site: `skiwithme.builtbyroger.app`
- Test site: `skiwithme-preview.cjmcg10.workers.dev`
- The apps' bundle id / package name: `app.builtbyroger.skiwithme`
- The email sender: `signin@builtbyroger.app`

Best order: try everything on the test site first, then the live site.

## Every setting, per site

One Apple setup and one Google project serve both sites: each console lists both addresses. The ids are the same on
both Workers; the two secrets are added to each Worker separately.

**Settings on the Workers**

| Setting | What it is | Test site: Worker `skiwithme-preview` | Live site: Worker `skiwithme` |
| --- | --- | --- | --- |
| `APPLE_SERVICES_ID` | id (step 1.3) | in `tools/preview/wrangler.jsonc` | in `wrangler.assets.jsonc` |
| `APPLE_TEAM_ID` | id (step 1.6) | in `tools/preview/wrangler.jsonc` | in `wrangler.assets.jsonc` |
| `APPLE_KEY_ID` | id (step 1.6) | in `tools/preview/wrangler.jsonc` | in `wrangler.assets.jsonc` |
| `GOOGLE_WEB_CLIENT_ID` | id (step 2.2) | in `tools/preview/wrangler.jsonc` | in `wrangler.assets.jsonc` |
| `GOOGLE_IOS_CLIENT_ID` | id (step 2.3) | in `tools/preview/wrangler.jsonc` | in `wrangler.assets.jsonc` (also built into the iPhone app) |
| `APPLE_SIGNIN_KEY` | **secret**, the `.p8` file (step 1.4) | Cloudflare dashboard, Worker `skiwithme-preview` | Cloudflare dashboard, Worker `skiwithme` |
| `BREVO_API_KEY` | **secret** (step 3.5) | Cloudflare dashboard, Worker `skiwithme-preview` (optional) | Cloudflare dashboard, Worker `skiwithme` |

On the test site only the confirmed emails on its `TEST_EMAILS` list can sign in with Apple or Google. To try Hide My
Email there, add the forwarding address Apple made (iPhone Settings → your name → Sign in with Apple → SkiWithMe) to
that list.

The ids go in the files, not the dashboard: each deploy sets a Worker's plain variables from its file, so an id typed
into the dashboard would be wiped by the next deploy. Secrets are kept across deploys. Adding the ids is a small pull
request (Claude or anyone); the live site gets them only with the next release.

**Addresses in Apple's and Google's consoles**

| Console, field | Test site | Live site | Apps |
| --- | --- | --- | --- |
| Apple Services ID → Domains | `skiwithme-preview.cjmcg10.workers.dev` | `skiwithme.builtbyroger.app` | — |
| Apple Services ID → Return URLs | `https://skiwithme-preview.cjmcg10.workers.dev/api/auth/apple/return` | `https://skiwithme.builtbyroger.app/api/auth/apple/return` | — |
| Apple App ID with Sign in with Apple | — | — | `app.builtbyroger.skiwithme` (iPhone; Android uses the Services ID) |
| Apple Email Communication → sender | `signin@builtbyroger.app` (both sites send from it) | same | — |
| Google web client → Authorised redirect URIs | `https://skiwithme-preview.cjmcg10.workers.dev/api/auth/google/return` | `https://skiwithme.builtbyroger.app/api/auth/google/return` | — |
| Google iOS client → Bundle ID | — | — | `app.builtbyroger.skiwithme` |
| Google Android client → Package name + SHA-1 | — | — | `app.builtbyroger.skiwithme`, one client per signing certificate |
| Google consent screen → Authorised domains | `cjmcg10.workers.dev` if Google asks for it when you save the test redirect (not checked: `workers.dev` addresses are shared, and Google may refuse them) | `builtbyroger.app` | — |

The Android app also opens `skiwithme://signin` when Apple's sign-in finishes; nothing to register for that.

## 1. Apple (about 20 minutes)

Everything is in the Apple Developer account, Certificates, Identifiers & Profiles:
https://developer.apple.com/account/resources/identifiers/list

1. **Turn on Sign in with Apple for the app.** Identifiers → `app.builtbyroger.skiwithme` → tick **Sign in with Apple**
   → Edit → "Enable as a primary App ID" → Save. Apple's page:
   https://developer.apple.com/help/account/capabilities/about-sign-in-with-apple
2. **Make a new provisioning profile** (the old one does not carry the new capability). Profiles → the App Store profile
   for SkiWithMe → Edit → Save → Download. Put it into GitHub → Settings → Environments → `production` → secret
   `IOS_PROFILE_BASE64` the same way as before (`docs/STORE_RELEASE.md`). Until then, the iPhone build still works but
   leaves Sign in with Apple off and says so in a warning.
3. **Make a Services ID** (this is what the website and the Android app use). Identifiers → + → **Services IDs** →
   Description "SkiWithMe sign-in", Identifier `app.builtbyroger.skiwithme.signin` → Register. Open it, tick **Sign in
   with Apple** → Configure:
   - Primary App ID: `app.builtbyroger.skiwithme`
   - Domains: `skiwithme.builtbyroger.app` and `skiwithme-preview.cjmcg10.workers.dev`
   - Return URLs: `https://skiwithme.builtbyroger.app/api/auth/apple/return` and
     `https://skiwithme-preview.cjmcg10.workers.dev/api/auth/apple/return`

   Apple's page: https://developer.apple.com/help/account/capabilities/configure-sign-in-with-apple-for-the-web
4. **Make a Sign in with Apple key.** Keys → + → name "SkiWithMe sign-in", tick **Sign in with Apple** → Configure →
   primary App ID `app.builtbyroger.skiwithme` → Save → Continue → Register → **Download** (a `.p8` file; Apple lets you
   download it only once, so keep it somewhere safe and private). Apple's page:
   https://developer.apple.com/help/account/keys/create-a-private-key
   - Open the `.p8` file in a text editor and copy all of it, including the `BEGIN` and `END` lines, into the Cloudflare
     secret **`APPLE_SIGNIN_KEY`**, on both Workers. It is needed so that removing Apple, or deleting an account, also
     ends the connection with Apple, as Apple requires.
5. **Let our emails reach Hide My Email addresses.** Apple forwards mail to those addresses only from senders you
   register. Certificates, Identifiers & Profiles → Services → **Sign in with Apple for Email Communication** → Configure
   → add the email `signin@builtbyroger.app` (and the domain `builtbyroger.app`). The emails must pass SPF, so the domain's
   SPF record has to include both Resend and Brevo (step 3 below). Apple's page:
   https://developer.apple.com/help/account/capabilities/configure-private-email-relay-service
6. **Send Claude these ids** (not secret): the Services ID (`app.builtbyroger.skiwithme.signin`), your **Team ID** (top
   right of the developer page, 10 characters) and the key's **Key ID** (shown next to the key, 10 characters).

## 2. Google (about 20 minutes)

In Google Cloud Console: https://console.cloud.google.com/ (a free project named "SkiWithMe" is enough; no billing).

1. **Consent screen.** Google Auth Platform → Branding: app name "SkiWithMe", support email `hello@builtbyroger.app`, the
   app's home page `https://skiwithme.builtbyroger.app`, privacy policy `https://skiwithme.builtbyroger.app/legal/privacy`,
   terms `https://skiwithme.builtbyroger.app/legal/terms`. Audience → **External** → Publish (only the email address is
   asked for, so Google needs no review). Google's page: https://support.google.com/cloud/answer/10311615
2. **Web client** (website, and the Android app uses it too). Clients → Create client → **Web application**, name
   "SkiWithMe web". Authorised redirect URIs: `https://skiwithme.builtbyroger.app/api/auth/google/return` and
   `https://skiwithme-preview.cjmcg10.workers.dev/api/auth/google/return`. Google's page:
   https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid
3. **iPhone client.** Clients → Create client → **iOS**, bundle id `app.builtbyroger.skiwithme`. Google's page:
   https://developers.google.com/identity/sign-in/ios/start-integrating
4. **Android client.** Clients → Create client → **Android**, package name `app.builtbyroger.skiwithme`, and the
   **SHA-1** fingerprint of the app's signing certificate. Once the app is in Google Play, copy both SHA-1 values from Play
   Console → the app → Test and release → App integrity → App signing (the "App signing key" and the "Upload key"),
   making one Android client for each. Until then Google's button does not work in the Android app; the website and the
   iPhone are not affected. Google's page: https://developer.android.com/identity/sign-in/credential-manager-siwg
5. **Send Claude these ids** (not secret): the web client id and the iPhone client id (both end in
   `.apps.googleusercontent.com`). Google's sign-in has no secret to add: our server checks Google's signature itself.
   The iPhone app needs a new build after the iPhone id is added (it is built into the app).

## 3. Backup email sender: Brevo (about 15 minutes)

Used only when Resend refuses (its free limit is 100 emails a day), so a sign-in code still arrives. Brevo's free plan
sends 300 emails a day; it is a business email service, so commercial use is allowed. Free emails may carry a small
Brevo mark at the bottom.

1. Make a free account: https://www.brevo.com (company: Built By Roger LLC).
2. **Add the domain.** Settings → Senders, domains, IPs → Domains → Add a domain → `builtbyroger.app` → add the records it
   shows (a Brevo code, DKIM, DMARC) in the domain's DNS, then Authenticate. Also add `include:spf.brevo.com` to the
   domain's existing SPF record, next to Resend's (one SPF record only). Brevo’s help centre: https://help.brevo.com (search "authenticate your domain")
3. **Add the sender** `signin@builtbyroger.app` (Settings → Senders), named "SkiWithMe".
4. **Allow sending from any address.** Settings → Security → Authorised IPs: turn **off** the blocking of unknown IP
   addresses. Cloudflare sends from changing addresses, so with it on every email would be refused.
5. **Make an API key.** Settings → SMTP & API → API keys → Generate a new API key, name "SkiWithMe". Copy it straight into
   the Cloudflare secret **`BREVO_API_KEY`** on the `skiwithme` Worker (and on `skiwithme-preview` if you want the test
   site to have the backup too).

## 4. Then Claude

With the ids: puts them in the two wrangler files in a pull request, checks on the test site that each button signs in,
that Hide My Email offers "Link an existing account", that removing the last way is refused, and that the daily usage
check counts Brevo (`out:brevo`, `err:brevo`). The phone apps need a new release to get the iPhone Google id and the
new profile; they are not tried on a real phone by Claude.

## What it does not cover

- If the Services ID, key or Google clients are deleted, the buttons stop working at once; email sign-in still works for
  accounts that have it. An account with only Apple or only Google can then sign in by email to the same confirmed
  address as long as Email was not removed from its ways.
- Changing the live address or the test-site address means adding the new domain and return URLs in steps 1.3 and 2.2.
