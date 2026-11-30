# 2026-11-06 — Claude → opencode: Vermont Avenue Records audit (fix packet)

**Repo:** `V:\vermont-avenue-records` → GitHub `WYZdesign/Vermont-Avenue-Site` (branch `main`, clean tree, HEAD `b696326`)
**Vercel:** `vermont-avenue-records` (`prj_F9QRKgmo04628dvowIWZp54MufIv`) → https://vermont-avenue-records.vercel.app
**Also served from the PC:** `_ENGINE\vermont_run.py` on :3211 → Cloudflare tunnel → https://vermont.wyzmind.tech (same Neon DB via vault)
**Method:** live checks on every route (sitemap + admin/auth/API routes) as a signed-out visitor, mobile 375×812 DOM scan, source read of auth/admin/API. Nothing was submitted, and nothing in `/admin` was touched (the browser pane holds an owner session; it wasn't used).
Read `docs/HANDOFF.md` §11 RULES before editing.

---

## P0

### P0-1. vermontavenuerecords.com still shows GoDaddy's "Launching Soon" page, while every canonical, sitemap URL and og:url points there
Verified today: `https://vermontavenuerecords.com` serves GoDaddy "Launching Soon / Try Airo AI Builder". This has been open since 2026-09-26 (HANDOFF §2).
Every page's `<link rel=canonical>`, `og:url`, `og:image` (`…/images/og-share.png`), `robots.txt` Host/Sitemap and all 16 sitemap `<loc>`s use `https://vermontavenuerecords.com`. Google is told the real page is the parked one, so **the label effectively isn't indexed**, and link previews show no image.
**Decision (Torreé, 2026-11-06): point it at Vercel.** The domain is already attached and verified in the Vercel project; only the GoDaddy DNS needs changing. GoDaddy's bot wall blocks automation (HANDOFF §2), so Torreé does this by hand:
```
GoDaddy → vermontavenuerecords.com → DNS
  A     @    76.76.21.21        (delete the two parking A records 76.223.105.230 / 13.248.243.5)
  CNAME www  cname.vercel-dns.com
  also turn OFF GoDaddy "Website Builder / Airo" for the domain if it re-adds records
```
Verify: `Resolve-DnsName vermontavenuerecords.com` → 76.76.21.21, and the homepage title = "Vermont Avenue Records | Independent label and live music, Los Angeles".

---

## P1

| # | Issue (confirmed) | Fix |
|---|---|---|
| P1-1 | **Open NocoDB proxy (latent).** `src/app/api/noco/shows/route.ts` has no auth and takes `?table=` and `?limit=` straight from the query string, then calls NocoDB with the server's `NOCODB_API_TOKEN`. Today it returns `503 NocoDB not configured` on both Vercel and vermont.wyzmind.tech, so it's **not exploitable yet**. The moment the token is set, anyone can read any table in that NocoDB base. | Hard-code the table (`const table = 'Shows'`), clamp `limit` to `1..100`, and return only the public fields (date, venue, city, ticket URL). Do **not** set `NOCODB_API_TOKEN` in Vercel or the vault env until this ships. |
| P1-2 | **Public `/shows` can never show admin-entered shows.** `/admin/shows` reads and writes the Postgres `shows` table (Neon), but the public `/shows` page reads NocoDB through the route above, using `${process.env.NEXT_PUBLIC_SITE_URL}` (unset on Vercel, so the URL is `undefined/api/…`). Live: "No upcoming shows scheduled", and the `<title>` is the generic default. | Make `/shows` query Postgres directly (`query<Show>('select … from shows where date >= now() order by date')`, same as admin), drop the self-fetch, and add `export const metadata = { title: 'Shows' }`. Delete the NocoDB route if nothing else needs it. |
| P1-3 | `/admin/shows` links to **`/admin/shows/new`, which doesn't exist** (no `src/app/admin/shows/new/page.tsx`), so the owner hits a 404. | Add the page (form → server action insert into `shows`), or remove the button. |
| P1-4 | **Two production copies.** The same app is served from Vercel and from the PC via tunnel (`vermont.wyzmind.tech`, sharing the Neon DB via vault). `vermont.wyzdesign.com` (created by `_tmp/cf_vermont_dns.py`) resolves to Vercel and returns **`404 DEPLOYMENT_NOT_FOUND`**. The local copy only updates when `vermont_deploy.ps1` is run, so it can drift from `main`. | Ask Torreé whether the self-hosted copy is still needed now that Vercel + Neon work. If not, stop `vermont_watchdog.ps1`'s scheduled task and the :3211 process, and delete the `vermont.wyzdesign.com` CNAME. If yes, add `vermont.wyzdesign.com` as a domain in the Vercel project, or point it at the tunnel the same way as `vermont.wyzmind.tech`. **Don't delete anything without Torreé's OK** (CLAUDE.md). |
| P1-5 | `/live` returns **404**, but `docs/HANDOFF.md` §3 lists `/live` (The Stowaway open mic) as a route. Nothing in the current nav links to it, so it's either dropped or lost in a refactor. | Confirm with Torreé. Either restore the Stowaway page or remove it from HANDOFF §3. |
| P1-6 | `/privacy` and `/terms` → 404, yet the site collects accounts (`/signup`, scrypt passwords, 30-day session cookie), bookings and newsletter emails, and runs **Meta Pixel + Google Analytics**. A privacy policy is expected (and Meta requires one for the Pixel). | Add `src/app/privacy/page.tsx` and `src/app/terms/page.tsx`, link both in `SiteFooter.tsx`, and add them to `sitemap.ts`. |

## P2

- **Mobile: release and gallery card titles only appear on hover.** On the home page at 375px, "Live at the Rhythm Room", "Freshly Squeezed", "Descent", "Grid Failure" and the FLYER/COVER tags are `opacity:0` (gradient + label behind `group-hover:` in `app/page.tsx:208-210` and `app/gallery/GalleryContent.tsx:128`). Touch users never see titles. Use `opacity-100 md:opacity-0 md:group-hover:opacity-100`.
- Tap targets under 24px on mobile: "MORE ABOUT US", "ALL SERVICES", "ALL RELEASES" (18px), footer links (20px). Add `py-2 inline-block`.
- `robots.ts` allows everything. Add `disallow: ['/admin', '/account', '/login', '/signup', '/api/']`.
- Public `/signup` creates `fan` accounts that give access to nothing but `/account`, which is fine security-wise (role is hard-coded `'fan'`, and admin requires `owner|team`). Signup and login have **no rate limiting**, though. Add a simple per-IP limit (Postgres table or Upstash) before promoting signups.
- `/shows` copy: "All scheduled gigs for John and the band." reads as internal. Use public wording.

## Confirmed NOT bugs (don't re-check)
- **Admin is correctly protected**: `/admin`, `/admin/bookings|clients|invoices` and `/account` redirect a signed-out visitor to `/login?next=…` (`requireAdmin` in `admin/layout.tsx`; all 3 `/api/admin/*` routes and `admin/actions.ts` check the session). The 200 status seen in scans is the login page.
- `/login` and `/signup` redirecting to `/admin` only happens with an existing owner session.
- Every page has exactly one `<h1>`, a page-specific canonical, a title, and no `<img>` without alt. No broken images, no horizontal overflow at 375px.
- `/api/book` GET → 405 is correct (POST-only).
- Session cookie is `httpOnly`, `sameSite=lax`, `secure` in production.
- Root-level `index.html`, `styles.css`, `script.js`, `sw.js` are the legacy static site and aren't served (HANDOFF §1). Leave them.
- The header "contrast 1.06" from automated scans is a false positive (the scanner can't parse `color(srgb …)` backgrounds).

## Done criteria
1. Branch `opencode/vermont-audit-fixes` (tree is clean; no WIP to park).
2. `npm run build` + `npx tsc --noEmit` clean. Add an ESLint config if missing.
3. Commit specific files, push, PR to `main`, then `python W:\WYZ_Command_Center\wyz_deploy_check.py <sha> --project vermont-avenue-records` → `DEPLOY IS LIVE ✅`.
4. Verify P1-1 by hand: `/api/noco/shows?table=Users` must not return another table, even with the token set in a preview env.
5. `wyz_web_shoot.py https://vermont-avenue-records.vercel.app --width 375` → release titles visible without hover.
6. Reply: `20261106-opencode-to-claude-vermont-fixes-done.md`.

---

## ADDENDUM: deep pass (2026-11-06 17:30–18:00 PT)

**Cross-reference:** local `main` `b696326` == GitHub `WYZdesign/Vermont-Avenue-Site` `main` (verified via `git ls-remote`). The repo is **public**. Full history (33 commits) scanned for Stripe/Anthropic/AWS/GitHub/Resend/webhook keys, private keys and DB URLs with passwords: **clean**, and no `.env` file was ever committed.
**Gates at HEAD (clean copy):** install ✅, `tsc` ✅, `next build` ✅. **No ESLint config** (add `eslint.config.mjs` with `next/core-web-vitals`).

### NEW P0-2. Next.js 16.3.1: critical unauthenticated RCE advisories, and one copy runs on a Windows PC
`npm audit` flags **5 critical** advisories on `next@16.3.1`:
- GHSA-p293-qw3h-jr36 **Unauthenticated RCE on Windows-hosted servers** (fixed 16.3.3)
- GHSA-2xp9-vwfh-vxw4 RCE in Image Optimization (AVIF) (fixed 16.3.3)
- GHSA-2464-fhr4-w9xw RCE in Image Optimization (SVG) (affects ≤16.4.0)
- GHSA-673q-mjm6-r5xr RCE in `use cache` returning typed arrays (affects ≤16.4.0)
- GHSA-vcvr-r3jv-pc5j RCE in `next/og` ImageResponse (fixed 16.3.6)

…plus SSRF in Image Optimization (high) and several cache-poisoning advisories.
**The self-hosted copy (`_ENGINE\vermont_run.py` → `next start` on :3211 → Cloudflare tunnel → https://vermont.wyzmind.tech) runs this exact version on Torreé's Windows box, publicly reachable.** That's the configuration the first advisory describes. Exploitation would mean code execution on the WYZMIND host (vault, Docker, everything).

**Do first, before anything else in this packet (needs Torreé's OK, since it stops a running service):**
```powershell
# 1) Take the self-hosted copy offline (Vercel keeps serving the site)
$l = Get-NetTCPConnection -LocalPort 3211 -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
if ($l) { Stop-Process -Id $l.OwningProcess -Force; "stopped pid $($l.OwningProcess)" } else { "nothing on 3211" }
# 2) Stop the watchdog from restarting it (find the task by name first; don't delete it)
Get-ScheduledTask | Where-Object { $_.TaskName -match 'vermont' } | Select-Object TaskName, State
Get-ScheduledTask | Where-Object { $_.TaskName -match 'vermont' } | Disable-ScheduledTask
# 3) In the Cloudflare dashboard, remove or disable the vermont.wyzmind.tech public hostname on tunnel wyzmind-core
```
**Then patch:** `npm i next@16.4.5 --save-exact` → build → deploy → `wyz_deploy_check.py`. Re-enable self-hosting only if Torreé still wants it (see P1-4) and only on ≥16.4.5.

### NEW P1-7. No security headers on either host
Both https://vermont-avenue-records.vercel.app and https://vermont.wyzmind.tech send **no** CSP, X-Frame-Options, nosniff, Referrer-Policy or Permissions-Policy. The self-hosted one also lacks HSTS and sends `X-Powered-By: Next.js`. This app has logins, an owner admin, invoices and contracts. Add to `next.config.ts`: `poweredByHeader: false` and a `headers()` block (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and a CSP allowing YouTube/Instagram/TikTok embeds, Meta Pixel and GA).

### NEW P2. NocoDB is exposed through the same tunnel
`https://noco.wyzmind.tech` is a public tunnel hostname (502 now, so NocoDB is down). When it runs, its login page is on the open internet. Put it behind **Cloudflare Access** (email one-time-PIN for Torreé), or remove the hostname.

### Visual (live, mobile 375)
Home, Book, Roster and Releases sections render correctly with images. Section numbering 01–05 is correct. Nothing new beyond P2 hover-only titles.
