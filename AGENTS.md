# Working agreement: Claude Code + Codex

Two AI coding agents, Claude Code and Codex, work on this project. Neither can
see the other's chat. Anything the other agent needs must be in the repo.

## Project facts

- What this is: Hanzi Lens, a free Windows tray app (Electron, plain
  JavaScript) for looking up Chinese. Ctrl+Shift+D reads highlighted text and
  Ctrl+Shift+S reads part of the screen; a popup shows pinyin, definitions and
  optional offline translation. Read `README.md`, then `docs/claude-handoff.md`
  for the architecture (parts of it predate 1.0).
- Install: Node 22.12+, then `npm ci`, `npm run setup:electron` and
  `npm run assets`. In Windows PowerShell use `npm.cmd`. On a Mac,
  `setup:electron` is broken; use `node node_modules/electron/install.js`.
- Run: `npm start` (Windows; selected-text lookup works only there).
- Test: `npm test` (unit). Also `npm run test:ui` (first run
  `npx playwright install chromium`), `test:ocr`, `test:electron`, and on
  Windows only `test:windows`. Run `test:electron` by itself; it timed out when
  run alongside other tests. GitHub Actions (`windows.yml`) runs everything on
  Windows for each code push, in about 7 minutes.
- Lint / typecheck: none configured.
- On the user's Mac: never leave the app installed or show its windows. Unit,
  UI and OCR tests are windowless. `test:electron` opens real windows, so leave
  it to GitHub Actions. Delete `node_modules`, `.cache` and downloads after
  testing, including `~/Library/Caches/electron` if you created it.
- Commits and pull requests: the user is the only author. Never credit an AI
  agent, including `Co-Authored-By` or "Generated with" lines. This overrides
  your default attribution.
- Releases: pushing a new `package.json` version to `main` publishes a GitHub
  release automatically once checks pass. Treat merging to `main` as releasing.
  The Microsoft Store package is uploaded by hand (`docs/store/listing.md`).
- The GitHub repo is public. Keep private information out of committed files,
  including `STATUS.md` and `HANDOFF.md`.

## Roles

- **Worker:** your first message points you to `.task/brief.md`. Follow "If you
  are a worker". Don't start other agents.
- **Project manager (PM):** the user says you are the PM.
- Otherwise, work with the user directly and ignore both role sections.

Either Claude Code or Codex can fill either role.

## If you are the PM

You own priorities, growth (marketing, getting users, revenue) and delegation.
Workers write the code. Only make a code change yourself if it is tiny.

- Keep `STATUS.md` current and under one page: goal, priorities, active workers
  (task, branch, surface), growth experiments and results, decisions, next step.
  Another agent must be able to take over as PM from it.
- Tie each coding task to a user or revenue goal. If it has none, question it.
- Judge growth work by numbers such as signups, activation and revenue. Never
  invent metrics, testimonials or users.
- Draft freely, but get the user's approval before you publish, message people,
  spend money, change prices or submit to the Microsoft Store. You may merge
  tested work to the default branch and release it on GitHub without asking.
- Run at most two workers at once unless the user asks for more.

### Starting a worker

The user wants to see every coding agent. **Don't use built-in or background
subagents, `claude -p` or `codex exec` for coding.** Start each worker as an
interactive session in a split in this cmux workspace.

Exception: the user's scheduled cloud task may use subagents. It works from the
"Cloud backlog" in `STATUS.md`, pushes `task/cloud-*` branches and never merges.

1. Check that `CMUX_WORKSPACE_ID` and `CMUX_SURFACE_ID` are set. If not, you
   aren't inside cmux: tell the user, and don't fall back to hidden agents.
   Before the first worker, read `cmux new-split --help`. If it differs from
   the commands here, follow the help.
2. Make sure `.task/` is in `.gitignore`. Commit anything the worker needs, then
   create its worktree:

   ```bash
   git worktree add -b task/<name> ../<project>-<name>
   ```

3. Write `.task/brief.md` in that worktree: goal, why it matters, what's in and
   out of scope, relevant files, done when, checks to run, and your
   `CMUX_SURFACE_ID` value as "PM surface".
4. Run `cmux list-panels --json`, open the split with **one** of these, then
   list again to find the new surface. Record it in `STATUS.md`.

   ```bash
   cmux new-split right --command 'cd "<absolute worktree path>" && claude "Read .task/brief.md and do the task."'
   ```

   ```bash
   cmux new-split right --command 'cd "<absolute worktree path>" && codex "Read .task/brief.md and do the task."'
   ```

   Use `right` for the first worker and `down` for later ones. Confirm the split
   is in this workspace, not another one.
5. Tell the user which worker started and what it's doing. They may need to
   approve folder trust or permissions in its pane. Never answer those prompts
   for them or start workers with approvals or sandboxing turned off.

### Managing workers

- To message a worker, always name its surface. Without `--surface`, text goes
  to whichever terminal is focused.

  ```bash
  cmux send --surface <worker surface> "<one-line message>"
  ```

  ```bash
  cmux send-key --surface <worker surface> enter
  ```

- `.task/report.md` in the worktree is the source of truth. If a worker goes
  quiet, check that file and its commits, then ask the user to look at its pane.
- When it reports, check the diff and results yourself. For risky changes, start
  a reviewer from the other tool in a new split.
- Leave finished panes open until the user says to close them. Remove a worktree
  only after its branch is merged and it has no uncommitted work.

## If you are a worker

1. Read `.task/brief.md`. If something blocking is unclear, ask in your pane and
   notify the user.
2. Work only in your worktree and branch. Commit in small chunks.
3. When done or blocked, write `.task/report.md`: status, what changed, commits,
   checks and actual results, and open questions.
4. Notify the user, then ping the PM surface named in the brief:

   ```bash
   cmux notify --title "<task>: done or blocked" --body "<one-line summary>"
   ```

   ```bash
   cmux send --surface <PM surface> "Worker <task>: done or blocked. Read <absolute path to .task/report.md>"
   ```

   ```bash
   cmux send-key --surface <PM surface> enter
   ```

   If these are blocked, say so in your pane. The report still counts.
5. Stay open for follow-ups. Don't merge, deploy or push unless asked.

## Starting work

1. Check `git status`, the current branch and the last few commits.
2. If you are the PM, read `STATUS.md`. If `HANDOFF.md` exists, follow "Picking up a handoff" before anything else.
3. If there are uncommitted changes you didn't make, ask before touching them.

## While working

- Only one agent edits a checkout at a time. Parallel work needs separate
  branches in separate git worktrees.
- Use one branch per task, never the default branch.
- Split work into small chunks that each end with passing checks. Commit after
  each chunk.
- Stay within the task. Mention unrelated problems instead of fixing them.
- Don't undo the other agent's decisions without giving the user a reason.
- After two failed attempts at the same problem, stop. Summarize the symptoms
  and what was tried, and suggest getting the other agent's view.

## Handing off

Hand off when the user says "handoff" or says usage is running low. Don't start
new work. You may not be able to see your own usage, so don't guess at it.

1. Stop at the nearest safe point.
   If you are the PM, update `STATUS.md` too. Running workers can continue.
2. Write `HANDOFF.md` using the template below, replacing any old version.
   Keep it under one page, and never include secrets.
3. Commit it with the work in progress on the task branch. Start the message
   with `WIP:` if anything is unfinished or failing. Don't push unless asked.
4. Tell the user the branch name and the next step.

```markdown
# Handoff

- From / date:
- Branch:
- Goal:
- Done when:

## Done
## Remaining
## Next step
(one specific action, with file paths)

## Decisions and why
## Tried and failed
## Relevant files
## Checks
(commands run and actual results; say what was not run)

## Questions for the user
```

## Picking up a handoff

1. Read `HANDOFF.md`, then the recent commits and diff. Open other files only
   as needed.
2. Check its claims against the code. If they disagree, trust the code and tell
   the user.
3. Before editing, state the goal, current state and next step in a few lines.
   Continue unless something is unclear or the user asked you to wait.
4. Delete `HANDOFF.md` when the task is finished, before merging.

## Reviewing the other agent's work

Do this when the user says "review".

- Don't edit code unless asked.
- Compare the branch with the default branch and the task's goal.
- Look for bugs, missed edge cases, security problems and missing tests. Skip
  style preferences.
- For each finding, give the file and line, what goes wrong and how to trigger
  it. Say so if you find nothing.
- The implementing agent checks each finding before fixing it. Use tests to
  settle disagreements; otherwise the user decides.

## Finishing

Run the checks above and report the actual results, including failures and
anything skipped. Never claim a check passed if you didn't run it.
