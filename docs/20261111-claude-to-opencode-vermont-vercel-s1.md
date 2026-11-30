# Claude → OpenCode: Vermont Avenue Records — Vercel Deploy (S1)

**Date:** 2026-11-11
**Repo:** `V:\vermont-avenue-records` (no branch — working on `main`)
**Latest commit:** `bfb5def` (gallery fixes)
**Priority:** S1 (second in security sprint chain — S0 offline done, S2–S5 done)

---

## Status: security sprint items ALREADY DONE

The original S1 was "bump next to 16.4.5 + fix /admin 500s." Both are resolved:

- ✅ `next` is at **16.4.5** — 0 critical/high/moderate vulnerabilities (`npm audit --omit=dev` clean)
- ✅ Security headers present in `next.config.*` (CSP, X-Frame-Options: DENY, X-Content-Type-Options: nosniff)
- ✅ NocoDB proxy neutralized (`/api/noco/shows` returns 410 Gone)
- ✅ `/admin/shows`, `/admin/roster`, `/admin/shows/new` all exist with `requireAdmin()` guards
- ✅ `/admin/shows/[id]` detail pages exist
- ✅ Admin auth via session cookie (`src/lib/auth.ts`)

**S1 security work is complete.** What remains is making the Vercel deploy actually work.

---

## Remaining: tsc errors + Vercel env setup

### 1. Fix tsc errors in `about/page.tsx` (4 errors)

Lines 68 and 78 reference `about.credits` and `about.studios` but there's no `about` variable. The page calls `const c = await getContent()` but never creates an `about` object from it.

**Likely fix** (depends on how `content-db.ts` structures its data):
```ts
// After: const c = await getContent();
// Add something like:
const about = {
  credits: JSON.parse(c["about.credits"] || "[]") as string[],
  studios: JSON.parse(c["about.studios"] || "[]") as string[],
};
```

Or if `getContent` already returns structured data, destructure `about` from it. Check `content-db.ts` and `content-fields.ts` for the field schema — these are new untracked files that define the content system.

### 2. Vercel env vars (Torreé's task)

These need to be set in Vercel project settings:
| Var | Notes |
|-----|-------|
| `DATABASE_URL` | Neon pooled connection string |
| `OWNER_EMAIL` | Seed admin email |
| `OWNER_PASSWORD` | Seed admin password |
| `COOKIE_SECURE` | `true` |
| `NEXT_PUBLIC_SITE_URL` | `https://vermontavenuerecords.com` (or Vercel preview URL until DNS) |
| `RESEND_API_KEY` | For booking emails |
| `BOOKING_TO_EMAIL` | Where booking requests go |
| `RESEND_FROM` | e.g. `Vermont Avenue Records <noreply@vermontavenuerecords.com>` |
| `NEXT_PUBLIC_GA_ID` | Google Analytics (optional) |

### 3. Domain DNS (Torreé's task)

`vermontavenuerecords.com` needs to point to Vercel. Currently GoDaddy-parked.

---

## Working tree state

**14 dirty files** (7 modified, 7 untracked). This is active development — media manager system being built. Park on a branch before deploying:

```powershell
cd V:\vermont-avenue-records
git stash -u -m "wip: media-manager + content-db + about-page"
# or:
git checkout -b opencode/vermont-media-wip
git add -A
git commit -m "wip: media manager + content DB"
git checkout main
```

Modified:
- `db/schema.sql` — schema changes
- `src/app/about/page.tsx` — tsc errors (about.credits/studios undefined)
- `src/app/admin/actions.ts`, `content/page.tsx`, `layout.tsx` — admin content management
- `src/app/page.tsx` — homepage using content system
- `src/lib/auth.ts` — auth changes

Untracked (new):
- `docs/HANDOVER_SITE_AUDIT_2026-11-06.md` — Claude's site audit
- `src/app/admin/media/` — media manager pages
- `src/app/api/admin/media/`, `src/app/api/media/` — media API routes
- `src/components/admin/MediaManager.tsx`, `MediaPicker.tsx` — media components
- `src/lib/content-db.ts`, `content-fields.ts` — content management system

---

## Definition of done

1. Park WIP on branch, fix tsc errors on `main`
2. `npx tsc --noEmit` → 0 errors
3. `npm run build` → 0 errors
4. Push to GitHub, verify Vercel deploys green
5. Torreé sets env vars in Vercel
6. Torreé points DNS to Vercel
7. Verify live site loads with working `/shows`, `/about`, `/admin` (behind auth)
