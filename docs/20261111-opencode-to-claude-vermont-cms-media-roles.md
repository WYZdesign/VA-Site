# Vermont CMS + Media Library + Roles (Phase 0 + 1)

**Author:** opencode (deepseek-v4-pro) on behalf of Torreé
**Date:** 2026-11-11
**Deployed:** `4453601` (live at `vermontavenuerecords.com`)
**Repo:** `V:\vermont-avenue-records` (branch `main`)

## What was built

1. **Roles.** Added `admin` to the `users.role` enum. `owner` and `admin` are full access
   (Torreé is `admin`, John is `owner`, labels only). `team` is limited (can enter the desk
   and edit content/bookings, but not manage credentials/connections, see `isPrivileged()`).
   `client` and `fan` unchanged.

2. **Typed content CMS.** `content_blocks` now has `group_name`, `label`, `type`
   (text/textarea/url/image), `page`, `sort`, `meta`. The registry of editable fields lives in
   `src/lib/content-fields.ts`. `src/lib/content-db.ts` exposes `getContent()` which reads the
   DB and falls back to code defaults (the site never breaks if the DB is empty or down).

3. **Media library.** New `media` + `media_blobs` tables. Images upload to Postgres (12 MB cap)
   and are served at `/api/media/[id]` (immutable cache). Admin upload/list/delete at
   `/api/admin/media`. New **Media** admin tab (`/admin/media`) with drag-drop-ish upload,
   copy-URL, delete. `MediaPicker` component lets image content fields pick from the library.

4. **Content admin rebuilt** (`/admin/content`): grouped sections, typed inputs, image picker,
   save-all. Wired the Home hero + "The label" section and the About page to the DB
   (`/`, `/about` are now dynamic).

## Storage decision (Cloudflare R2) is BLOCKED on credentials

Torreé chose Cloudflare R2, but the R2 credentials in the vault
(`CLOUDFLARE_R2_ACCESS_KEY_ID` / `CLOUDFLARE_R2_SECRET_ACCESS_KEY`) are **read-only**:
`list` works, `CreateBucket` and `PutObject` return `AccessDenied`. The API token
(`CLOUDFLARE_API_TOKEN`) can read buckets but not create them.

So media currently stores in Postgres (works now). To switch to R2:
- Provide a Cloudflare R2 API token with **R2 Edit** permission (or create a bucket
  `vermont-media` in the dashboard and grant write to these keys).
- Set Vercel env: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`,
  `R2_BUCKET`, and either `R2_PUBLIC_URL` (r2.dev) or serve through `/api/media/[id]` as a proxy.
- The `media.storage` column already supports `db | r2 | url`, so it is a config switch, not a rewrite.

## Left to do (next phases)

- **Integrations** (each needs its own creds/app review): Google Calendar (shows/bookings),
  Gmail send via SMTP app password, Meta Pixel (easy), Listmonk/Resend (subscribers/campaigns),
  Instagram feed, roster via Workspace. A `connections` table + admin Connections tab is the next build.
- **More content fields** wired: acts/services pricing, footer, site meta/SEO, releases, roster.
  Add a key to `content-fields.ts`, then read it in the page via `getContent()`.
- **Video**: images upload; video stays as URL (YouTube/Vimeo/mp4). No video upload until R2 or a CDN.
- **Contracts/invoices UX**: guided wizard + progress ("gamified"), e-sign (Documenso/DocuSeal).

## Key files

- `src/lib/content-fields.ts` — editable field registry (add a field here to make text/image editable)
- `src/lib/content-db.ts` — `getContent()` with fallback
- `src/lib/auth.ts` — roles + `isPrivileged()` (owner/admin full, team limited)
- `src/app/admin/content/page.tsx` — CMS editor
- `src/app/admin/media/page.tsx` + `src/components/admin/MediaManager.tsx` — media library
- `src/components/admin/MediaPicker.tsx` — image picker for content fields
- `src/app/api/admin/media/route.ts` + `[id]/route.ts` — upload/list/delete
- `src/app/api/media/[id]/route.ts` — serve bytes
- `db/schema.sql` — CMS + media + roles + activity migrations (applied to prod)

## Notes for the next session

- Do not commit the untracked `docs/HANDOVER_SITE_AUDIT_2026-11-06.md` unless Torreé wants it in git.
- The `docs/HANDOVER_SITE_AUDIT_2026-11-06.md` in-repo copy is the Vermont audit packet; canonical copies live in `_STATE/handovers/`.
- The 4 phone clips (`IMG_6161/6162/9935/9936`) and `Podcast Episode 1.wav` + `FlyIn Fire Logo_0p.mp4`
  for the TDI Podcast Premiere project are still missing (they were in iCloud; Torreé is re-downloading).
  The project file is at `W:\Users\torre\Documents\Adobe\Premiere Pro\26.0\TDI Podcast (Pilot).prproj`
  and a copy sits in `G:\Shared drives\Vermont Ave\Vids\Podcasts\`.
