# Status

Updated 2027-01-02. This file is public once pushed.

## Goal

Get real people using Hanzi Lens regularly. It is free by design, so judge it by
installs, ratings and feedback, not revenue. No numeric target is set yet.

## Priorities

1. **Get 1.0.4 into the Microsoft Store.** Language-pack downloads are broken for
   new installs of 1.0.2 and earlier, because the model's license listing changed upstream on
   2026-12-28. 1.0.3 and later fix it.
2. **Hear from users.** 1.0.4 adds Rate and Report a problem buttons to About.
   Watch ratings and GitHub issues after it ships.
3. **Get found.** Use the new demo GIF and screenshots to reach Chinese learners.

Later: translation accuracy, and a check that the branding is distinct from
HanziKey (raised in `docs/claude-handoff.md`).

## State

- 1.0.4 is the fix from 1.0.3 plus the About buttons. Pushing it to `main`
  publishes the GitHub release once checks pass.
- Microsoft Store: still on 1.0.1. 1.0.4 goes in as one update. Its listing text
  and screenshots are saved as a draft; the package still has to be uploaded.

## Active workers

None. The About buttons worker finished; its work is in 1.0.4.

## Cloud backlog

A cloud task runs every 5 hours, checks the project and works on the first item
here that has no branch. It pushes `task/cloud-*` branches and never merges. The
PM reviews, merges and batches them into the next update.

1. **Stop upstream edits from breaking the language pack.** `src/model-pack.cjs`
   reads the model's live listing on every install, so a license edit broke 1.0.2.
   Pin the revisions already verified in `VALIDATION.md` and keep the checksum,
   size and license checks.
2. **Keep capture errors visible.** In `src/renderer.js`, a failed capture's
   message in Settings is erased by the next background update, like the link
   error fixed in 1.0.4.
3. **Join wrapped lines from screen capture before translating.** OCR line breaks
   split sentences and hurt translation. Keep real paragraphs and headings apart.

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

- Batch changes into fewer updates. Only broken features get a quick release.
- The app stays free: no paid features or API keys.
- Windows only. No Mac version is planned.
- The PM decides when to merge tested work to `main` and release it on GitHub,
  without asking each time (user, 2027-01-02). Workers still don't merge or push
  unless asked. Store submissions, public posts, messages, spending and pricing
  still need the user's approval.

## Next step

Submit 1.0.4 in Partner Center using `docs/store/listing.md`; the user approves
the final submission. Then set up automated Store submissions (needs a Microsoft
Entra tenant) and batch further changes into one larger update.
