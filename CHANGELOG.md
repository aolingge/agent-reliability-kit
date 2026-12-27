# Changelog

## Unreleased

- Make prompt-lint and text-audit HTML reports readable on mobile screens, wrapping long paths and table content; identify the text-audit document language.
- Encode SARIF file locations correctly for repository-relative and native absolute paths, including Unicode, spaces, percent signs and URI delimiters, across scan, prompt-lint and text-audit reports.
- Preflight n8n backup filename collisions, exclude custom backup output from source discovery, and reject output at the repository root or its ancestor.
- Count nested snake_case usage tokens, support case-insensitive JSONL exports and UTF-8 BOMs, and warn when malformed JSON records leave partial cost totals.
- Add an exact-head dependency/Action review guide and replace stale maintenance and pre-release response placeholders with usable public documentation.

## 0.1.0

- Added the first productized CLI: `scan`, `doctor`, and `init`.
- Added Markdown, JSON, HTML, SARIF, and GitHub Actions annotation outputs.
- Added scanners for agent instructions, verification commands, README quality, secret hygiene, GitHub Actions, and AI-agent tooling risk.
- Added fixtures, tests, product README, visual assets, and static product page.

