# Status

Updated 2027-01-01. This file is public once pushed.

## Goal

Get real people using Hanzi Lens regularly. It is free by design, so judge it by
installs, ratings and feedback, not revenue. No numeric target is set yet.

## Priorities

1. **Release 1.0.3.** Language-pack downloads are broken for new installs of
   1.0.2. The model's license listing changed upstream on 2026-12-28 and 1.0.2
   rejects it. Confirmed 2027-01-01 by running both versions' license check on
   the live data: 1.0.2 fails, 1.0.3 passes. Dictionary and OCR don't use it.
2. **Hear from users.** The app has no way to rate it or report a problem.
3. **Get found.** Use the new demo GIF and screenshots to reach Chinese learners.

Later: translation accuracy, and a check that the branding is distinct from
HanziKey (raised in `docs/claude-handoff.md`).

## State

- `main` is 1.0.2, the latest GitHub release.
- `claude/awesome-goodall-4ezg31` is 1.0.3: `main` plus one commit. Windows
  checks passed (Actions run 53174210499). Not merged or released.
- `pm-setup` adds this file and `AGENTS.md` on top of 1.0.3. Not pushed.

## Active workers

| Task | Tool | Branch | Worktree | Surface | State |
|---|---|---|---|---|---|
| Rate and report buttons in About (for 1.0.4) | Claude Code | `task/about-links` | `../Translate-about-links` | `surface:1000070037` | Done and reviewed by the PM. Unit 36/36 and UI 7/7 pass. All Windows checks pass (Actions run 53230752682). Ready to merge after 1.0.3 ships; needs a 1.0.4 version bump to release |

## Numbers (2027-01-01)

| Measure | Value |
|---|---|
| Microsoft Store ratings | 0 (listed 2026-12-24) |
| Microsoft Store installs | Unknown; only in the owner's Partner Center |
| GitHub installer downloads, all versions | 7 (may include our own) |
| GitHub page views, last 14 days | 17 from 8 visitors |
| GitHub stars / issues | 0 / 0 |

GitHub also shows 286 clones from 104 cloners in 14 days. Our own CI clones the
repo on every run, so don't read that as users.

## Growth experiments

None run yet.

## Decisions

- The app stays free: no paid features or API keys.
- Windows only. No Mac version is planned.
- Merging to `main`, releasing, Store submissions and public posts need the
  user's approval.

## Next step

User: try 1.0.3 on a Windows PC (installer is in the Actions run above), then
approve merging it to `main` and upload its Store package in Partner Center.
