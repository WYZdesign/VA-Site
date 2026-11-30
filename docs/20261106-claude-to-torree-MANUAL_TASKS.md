# Torreé — things only you can do (2026-11-06)

1. **DONE (2026-11-10): Vermont self-hosted copy is OFFLINE.** opencode disabled task `WYZMIND_Vermont_Site` (runs `vermont_watchdog.ps1`) and killed the `next start -p 3211` process; :3211 now refuses. `next@16.3.1` RCE no longer exposed. Still TODO before re-enabling: bump to next 16.4.5, then re-enable the task. (Also: decide whether noco.wyzmind.tech goes behind Cloudflare Access.)
2. **GoDaddy DNS** (bot wall blocks automation):
   - anastasiaantoinette.com: `A @ 76.76.21.21`, `CNAME www cname.vercel-dns.com`
   - vermontavenuerecords.com: same two records; delete the parking A records 76.223.105.230 / 13.248.243.5; turn off Website Builder/Airo.
   - erickahmack.com: confirm you own/registered it; if yes, same records + add it in Vercel → ricky-site → Domains.
3. **Vercel env vars** (Anastasia + Ricky contact forms): `CONTACT_TO_EMAIL`, `RESEND_API_KEY`. Without them the forms return 503 by design.
4. **Real inboxes** for Anastasia and Ricky (hello@ addresses don't exist yet).
5. **Ricky testimonials**: the six in the site look invented and name PCC / Better Youth. Send real quotes with permission or leave the section hidden.
6. **Vermont**: delete the two test bookings ("Prod Verify", verify@example.com, 10/27) in /admin/bookings; I did not touch them. Decide: restore the Stowaway `/live` page or drop it from HANDOFF.
7. **WYZ Design**: set branded merch names and rounded prices in the Printful dashboard (currently $29.16 / $22.85 / $20.79 / $21.83).
8. **Logins I could not test** (I won't create accounts on live sites): WYZ Design /admin and Muse /muse/admin were signed out in the pane. If you want those admin panels audited, sign in in the browser pane and tell me; I'll do read-only.
9. **Private repos** DONE (2026-11-10): `git fetch` works on both now. Anastasia `master` in sync with `origin/master` (`abfdc03`), only the untracked audit packet present. Ricky `main` in sync (`64b8a24`) but **4 uncommitted studio image swaps** (`public/images/studio/studio-0{1..4}.jpg`) left untouched (yours/in-progress).
10. **Cleanup**: DONE (2026-11-10) — deleted `_tmp\*.tgz` + `addendum-*.md` (11 audit-scratch files, ~7 MB).
