# Status

Updated 2027-01-02. This file is public once pushed.

## Goal

Get real people using Hanzi Lens regularly. It is free by design, so judge it by
installs, ratings and feedback, not revenue. No numeric target is set yet.

## Priorities

1. **Get users.** This comes before new features. Put the demo GIF and Store link
   in front of Chinese learners, one channel at a time, and measure each one.
2. **Finish the 1.0.4 Store update.** The Store has 1.0.1, where language-pack
   downloads are broken. Don't promote the app before this is live.
3. **Automate Store updates,** then keep them rare.

Later: translation accuracy, and a check that the branding is distinct from
HanziKey (raised in `docs/claude-handoff.md`).

## State

- `main` is 1.0.4, released on GitHub 2027-01-02 (Actions run 53322355890).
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

- Waiting for the user's approval: a launch post for Chinese learners on Reddit,
  to go out once 1.0.4 is live in the Store. Baseline: 3 Store installs, 6 views.

## Decisions

- Keep updates rare: after 1.0.4, at most one a month unless something users rely
  on is broken, or until Store submissions are fully automatic.
- The app stays free: no paid features or API keys.
- Windows only. No Mac version is planned.
- The PM decides when to merge tested work to `main` and release it on GitHub,
  without asking each time (user, 2027-01-02). Workers still don't merge or push
  unless asked. Store submissions, public posts, messages, spending and pricing
  still need the user's approval.

## Next step

In Partner Center, submission 3 is a saved draft with the new listing text and
screenshots. Upload the 1.0.4 package (from Actions run 53322355890), make it the
offered version, save, and get the user's OK to submit. Once it is live, run the
launch post.
