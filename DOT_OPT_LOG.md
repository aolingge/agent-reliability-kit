# Dot optimization log

## 2026-12-24 — ignore-directory matching and history validation

- Baseline: `b72bbb54c5ababfd4817a1b8dc64d5748e23409c` (main; isolated optimization branch).
- Changes: Fix two independent local correctness issues: a directory/** exclusion must not hide similarly named sibling directories; malformed historical team-audit snapshots must not crash or pollute subsequent reports. Three synthetic regression cases cover both path separators, invalid shape, preservation of bad files and retention of chronological valid snapshots.
- Verification in Dot cloud:
  - Fresh clone of main at b72bbb54c5ababfd4817a1b8dc64d5748e23409c (no dot-opt branch). Node v24.24.0, npm 11.21.3; npm ci --ignore-scripts --no-audit --no-fund succeeded. No remote writes or external model calls.
  - Baseline: npm run check (lint, TypeScript, 34/34 tests, build), npm run smoke (100/100), npm run launch:check all passed.
  - Red on unchanged implementation: 3 regression cases failed: POSIX and Windows separator forms of docs/examples/** incorrectly hid both peer directories, and a past JSON snapshot missing generatedAt raised TypeError at localeCompare during a team audit.
  - Green after two local source fixes: npm run check passed (lint, TypeScript, 37/37 tests in four files, build); npm run smoke passed (100/100, zero findings); npm run launch:check and git diff --check passed.
- Reviewed all nine open PRs; no overlap with this patch. Earlier cost parsing issue already covered by #16 and is intentionally not repeated. Next: review the isolated diff, consider additional testable issues only with synthetic local inputs. No deployment, release, CI modification, deletion or main update.

## 2026-12-25 — Unique audit history snapshots
- Exclusive history-file creation and collision suffixes preserve same-millisecond snapshots; latest-summary replacement unchanged.
- 38/38 tests, lint/typecheck/build, smoke 100/100, launch and 130-file local pack passed. Eight same-instant isolated real CLI audit processes now retain eight distinct snapshots instead of one; original first file bytes unchanged. No real usage history or live integration.
