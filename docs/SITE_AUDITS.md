# Site audits: index (Claude Code → opencode)

One fix packet per site, written by Claude Code after a live-browser audit (mobile 375×812 + desktop 1440×900, computed-style root-causing, source read). opencode applies the fixes, then replies with `YYYYMMDD-opencode-to-claude-<site>-fixes-done.md`.

**Repo copies:** each packet is also dropped untracked in its repo (`HANDOVER_SITE_AUDIT_2026-11-06.md`; Vermont: `docs/`; Muse: `CLAUDE_PUBLIC_SITE_AUDIT_2026-11-06.md`) so a session opened in that repo finds it. The `_STATE/handovers/` copy is canonical. Don't commit repo copies unless Torreé wants them in git.

**Workflow for each packet**
1. Read the packet's section 0 (working-tree state). Park uncommitted work on `opencode/<site>-wip-<date>`.
2. Fix on `opencode/<site>-audit-fixes` (or a Windows-created worktree under `W:\WYZ_Command_Center\_worktrees\`).
3. Do P0 first, then P1, then P2. Skip anything under "Confirmed NOT bugs".
4. Build → tsc → lint → commit specific files → push → PR → `wyz_deploy_check.py` → `wyz_web_shoot.py` at 375 and 1440.
5. Reply handover with the SHA and anything skipped. Update the status column below.

| Order | Site | Repo | Packet | Status |
|---|---|---|---|---|
| 1 | Anastasia Antoinette | `W:\WYZ_Command_Center\anastasia-antoinette-site` | `20261106-claude-to-opencode-anastasia-site-audit.md` | ✅ DONE `ba99038` (Next 16.4.5, P0/P1 applied, deploy live) — see `20261106-opencode-to-claude-anastasia-fixes-done.md` |
| 2 | Ricky | `W:\WYZ_Command_Center\ricky-site` | `20261106-claude-to-opencode-ricky-site-audit.md` | **FIXES DONE** `f93b0de` — P0-2/P0-3/P1-1..9/P2 applied; next@16.4.5+lockfile; reply `20261107-opencode-to-claude-ricky-fixes-done.md`; only domain/env/testimonials-content remain (Torreé) |
| 3 | Vermont Avenue Records | `V:\vermont-avenue-records` | `20261106-claude-to-opencode-vermont-site-audit.md` | **self-hosted :3211 OFFLINE**; next already at 16.4.5 + 0 vulns; Vercel deploy handover: `20261111-claude-to-opencode-vermont-vercel-s1.md`; DNS + env vars remain (Torreé) |
| 4 | WYZ Design | `V:\wyzdesign` | `20261106-claude-to-opencode-wyzdesign-site-audit.md` (+ copy `V:\wyzdesign\HANDOVER_SITE_AUDIT_2026-11-06.md`) | packet ready (SEO-only; no P0) |
| 5 | Muse | `V:\Muse` (W:\Muse is a stale Aug-14 copy) | `20261106-claude-to-opencode-muse-site-audit.md` (+ `V:\Muse\CLAUDE_PUBLIC_SITE_AUDIT_2026-11-06.md`) | packet ready (public SEO; don't touch NEXT_PUBLIC_APP_URL) |

**Painting check (lesson from 2026-11-06):** before reporting any "invisible"/opacity-0 element, confirm the browser is painting (screenshot succeeds, or CSS animations reach progress 1). A covered or background browser pane freezes animations and produces false "invisible section" reports.

## Deep pass (2026-11-06 17:30–18:00 PT): every packet now has an ADDENDUM section

Cross-reference (local vs GitHub vs live), code gates (install/tsc/eslint/tests/build on a clean copy of HEAD), `npm audit`, full git-history secret scan for the 3 public repos, API-route auth map, security headers, and a re-rendered visual pass.

**Do these first (security), in this order:**
1. **Vermont: take the self-hosted copy (vermont.wyzmind.tech, :3211 on the Windows box) offline**, then bump `next` to 16.4.5. `next@16.3.1` has critical unauthenticated RCE advisories, including one specific to Windows-hosted servers (GHSA-p293-qw3h-jr36). PowerShell in the Vermont addendum. Needs Torreé's OK.
2. **WYZ Design: `next` 16.2.6 → 16.4.5, `next-auth` beta.31 → latest, `dompurify`**: 4 critical, including the Auth.js fail-open (GHSA-8fpg) and homoglyph-email bypass, which matters because admin is email-allowlisted.
3. **Anastasia: `next` 14.2.5 → 16.4.5** (critical middleware-auth bypass; the 14.x line has no fix for the 2026 RCEs). Commit `package-lock.json`.
4. **Ricky: stable `next` 16.4.5, commit a lockfile** (none is tracked), add security headers.
5. Muse: `npm audit fix` (6 moderate). Otherwise healthy: 1,669/1,669 tests, tsc and build green.

| Site | Local = GitHub? | tsc | lint | tests | build | npm audit (prod) | headers |
|---|---|---|---|---|---|---|---|
| Anastasia | private, not verifiable (local origin ref = HEAD) | ✅ | no config | none | ✅ | 1 crit / 1 high | partial |
| Ricky | private, not verifiable (moved to `7d8e4e1`) | ✅ | no config | none | ✅ | 3 high | none |
| Vermont | ✅ `b696326` | ✅ | no config | none | ✅ | **1 crit (5 RCE advisories)** | **none** |
| WYZ Design | ✅ `30f8374` | ✅ | ✅ 0 err | **4 failing (CI red)** | env-only fail | **4 crit / 11 high** | ✅ (no HSTS) |
| Muse | ✅ `1b6fda75` | ✅ | ✅ 0 err | ✅ 1669 | ✅ | 6 moderate | ✅ full |

Secrets: full history of the public repos (Vermont 33, WYZ 766, Muse 1,702 commits) is **clean**. Current trees of all 5 are clean, with no `.env` committed.

## Final pass (2026-11-06 evening)
- READ FIRST, in this order: `20261106-claude-to-opencode-SECURITY-SPRINT.md` (priority order across all sites), then per-site packets, then `20261106-claude-to-opencode-ADDENDA-admin-perf-browsers.md` (Vermont /admin/shows+roster 500s, WYZ home perf, browsers/templates/private-repo checks that need opencode).
- Torreé-only items: `20261106-claude-to-torree-MANUAL_TASKS.md`.
- Not testable by Claude: logged-in WYZ/Muse admin, Firefox/WebKit, private-repo GitHub diff.

## Pending (2026-11-10)
- WYZ Design theme red remnants: full visual audit + fix requested from Claude -> `20261110-opencode-to-claude-wyzdesign-red-remnants-audit.md` (107 non-theme red usages + dark-mode `#FF5252` block; keep YouTube/Instagram/case-study brand reds).
  - **FIX HANDOVER WRITTEN:** `20261110-claude-to-opencode-wyzdesign-red-remnants-fix.md` — 67 changes across 6 steps: add `--wyz-primary-rgb` CSS var, replace all literal rgba/hex reds with theme vars, CSS remap rules for Tailwind classes. Brand colors (YouTube/Instagram/Artfinix/semantic) preserved.
- Muse security S5: 12 moderate vulns (glob via Sentry + minimatch via typescript-eslint).
  - **FIX HANDOVER WRITTEN:** `20261110-claude-to-opencode-muse-security-s5.md` — bump eslint-config-next@latest + @sentry/nextjs@10 (or @11 with migration). Expect 1669/1669 tests green.

## Security sprint status (2026-11-10)
| Sprint | Site | Status |
|--------|------|--------|
| S0 | Vermont self-hosted | ✅ DONE — taken offline |
| S1 | Vermont on Vercel | ⏳ PENDING — needs `V:\vermont-avenue-records` mount + Next 16.4.5 bump + /admin 500s fix |
| S2 | WYZ Design | ✅ DONE — Next 16.4.5, next-auth, dompurify all bumped (`d041d36`) |
| S3 | Anastasia | ✅ DONE — Next 16.4.5 (`ba99038`) |
| S4 | Ricky | ✅ DONE — Next 16.4.5, lockfile, headers (`f93b0de`) |
| S5 | Muse | 📝 HANDOVER WRITTEN — `20261110-claude-to-opencode-muse-security-s5.md` |

## Archive cleanup (2026-11-10)
Temp scripts and old audit JSONs copied to `_ARCHIVE/` (140 scripts + 96 JSONs). Originals still in place — **awaiting Torreé's deletion approval**.


## Vercel cost (2026-11-10)
Binding rules: `.opencode/rules/10-vercel-cost.md`. Runbook: `_STATE/VERCEL_COST_RUNBOOK.md`. Work: `handovers/20261110-claude-to-opencode-vercel-cost-guard.md` (do alongside the security sprint, one push per repo).

## Update (2026-11-10)
- WYZ Design theme red remnants: opencode applied the bulk in commit `43c8ff1` (globals raw reds, dark `#FF5252` block, `--wyz-primary-rgb`, design-tokens, hover reds, inline gradients, /wyzmind canvas, nav/footer video hue-rotate, deleted 2 dead files). DEPLOY IS LIVE. Remaining for Claude (visual audit + data/brand decisions) is in `20261110-opencode-to-claude-wyzdesign-red-remnants-audit.md` (also mirrored as `HANDOVER_RED_REMNANTS_AUDIT_2026-11-10.md` in V:\wyzdesign).

