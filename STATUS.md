# Status

Updated 2027-01-02. This file is public once pushed.

## Goal

Get real people using Hanzi Lens regularly. It is free by design, so judge it by
installs, ratings and feedback, not revenue. No numeric target is set yet.

## Priorities

1. **Get 1.0.3 into the Microsoft Store.** Language-pack downloads are broken for
   new installs of 1.0.2, because the model's license listing changed upstream on
   2026-12-28. 1.0.3 fixes it and is live on GitHub. Store users still need the
   user to upload the package in Partner Center.
2. **Hear from users.** The app has no way to rate it or report a problem.
3. **Get found.** Use the new demo GIF and screenshots to reach Chinese learners.

Later: translation accuracy, and a check that the branding is distinct from
HanziKey (raised in `docs/claude-handoff.md`).

## State

- `main` is 1.0.3, released on GitHub 2027-01-02 (Actions run 53233036509).
- Microsoft Store: 1.0.3 not submitted yet.
- `task/about-links` is pushed and ready for 1.0.4.
- `pm-setup` has the latest `AGENTS.md` and this file. Not pushed.

## Active workers

| Task | Tool | Branch | Worktree | Surface | State |
|---|---|---|---|---|---|
| Rate and report buttons in About (for 1.0.4) | Claude Code | `task/about-links` | `../Translate-about-links` | `surface:1000070037` | Done and reviewed by the PM. Unit 36/36 and UI 7/7 pass. All Windows checks pass (Actions run 53230752682). Ready to merge; needs a 1.0.4 version bump to release |

## Numbers (2027-01-01)

| Measure | Value |
|---|---|
| Microsoft Store ratings | 0 (listed 2026-12-24) |
| Microsoft Store installs | 3, from the US and Hong Kong; none are the owner's (Partner Center, 2027-01-02) |
| Microsoft Store page views | 6 |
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

User: upload the `Hanzi-Lens-Store` artifact from Actions run 53233036509 in
Partner Center, using `docs/store/listing.md`. Then PM: prepare 1.0.4 with the
About buttons and ask for approval to release it.
