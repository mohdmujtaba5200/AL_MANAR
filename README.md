# MANĀR website

Next.js + AWS (Cognito login, DynamoDB articles, S3 photos). Pages are built once when you publish and served as plain files, so the bill stays close to zero.

## Where things are (edit here later)

| To change… | Edit |
|---|---|
| Colours, fonts, spacing | `app/globals.css` (top: `:root`) |
| AWS names (tables, bucket, pool IDs, media address) | `lib/config.js` |
| Home page layout | `app/(site)/page.js` |
| Category / article / author / search pages | `app/(site)/…` |
| Header, menu bar, footer | `components/Header.js`, `Nav.js`, `Footer.js` |
| Article text formatting rules | `lib/render.js` |
| Admin screens (login, articles, editor, site, media) | `components/admin/` |
| What the admin does to AWS | `lib/admin-api.js` |
| Default site text (before the client edits it) | `lib/defaults.js` |
| AWS permissions (copy-paste into IAM / S3) | `aws/` |

Things the client edits himself in **/admin → Site**: site name, tagline, menu bar (rename, reorder, hide, add sections and sub-sections), About / Contact / Support pages, social links, footer, rebuild link.

## First-time setup

1. **Put the project on its own branch.** On GitHub, in repo `AL_MANAR`, create branch `nextjs-dev`. Upload everything in this folder to it (Add file → Upload files, drag the *contents*, not the zip). `main` stays the live site.
2. **AWS permissions (IAM).** Roles → `manar-editor-role` → replace the `manar-editor-access` inline policy with `aws/editor-policy.json`. Roles → `iammanar` should already match `aws/guest-policy.json`.
3. **Photo storage (S3).** Bucket `manar-media-2026` → Permissions: untick *Block all public access* → Bucket policy: paste `aws/s3-bucket-policy.json` (only `public/*` becomes readable) → CORS: paste `aws/s3-cors.json`.
4. **Amplify test link.** Amplify → your app → Hosting → *Connect branch* → `nextjs-dev`. It reads `amplify.yml` by itself. When the build says Deployed, open its `amplifyapp.com` link.
5. **Test.** Open `/admin`, sign in with the Cognito email, set a new password, write an article, Publish. Wait ~2 minutes after the build finishes; it appears on the site.
6. **Automatic going-live.** Amplify → Hosting → Build settings → *Incoming webhooks* → create one for `nextjs-dev` → copy the URL → paste it in **/admin → Site → Going live automatically**.
7. **Switch the real domain.** Only when everything works: Amplify → Domain management → point `manar.in` to the `nextjs-dev` branch (or merge `nextjs-dev` into `main`).

## Costs

- DynamoDB: set each table to *On-demand*. Visitors never read it; only builds and admin actions do.
- Amplify: one build per publish (about 1 minute). Check the free build minutes on the Amplify pricing page.
- S3: photos are resized in the browser before upload. Use YouTube/Vimeo links for long videos.

## Not included yet (needs a small AWS Lambda backend)

Comments with moderation, writer self-sign-up and approval, scheduled posts, sending newsletters by email (emails are collected now), analytics, paid membership.
