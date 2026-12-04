# Roadmap

keel's goal is one engineering loop that runs on any project. A project brings its facts (its `CLAUDE.md`) and its
own know-how (skills in `.claude/skills/`); the method, the agents and the guardrails come from keel.

## Next

- Add the Codex review lane to `arena`, not only `interrogate`.
- Try Claude Code's `/goal` for autopilot runs, the way pstack uses it in Cursor.
- Make `watch-pr` count review passes from any review bot, not only Bugbot, and teach `worktree-audit.sh` to read
  Claude Code transcripts instead of Cursor's.
- Write a "use keel on a new project" guide: a facts-only `CLAUDE.md`, project skills, and a generated verify skill.
- Pull pstack updates as they land, re-applying the tables in `UPSTREAM.md`.

## Known gaps

- No full daily cycle has run against a bindings file yet.
- The pull request playbooks and `watch-pr` still need GitHub and `gh`.
- A night run that dies before it writes its brief has no restart step. The operator starts a new night run by hand
  from the evening session.
- When carried-over tickets fill the day, the night run drafts nothing new. The brief names the promoted items and
  named tickets it left out, and the operator has to name them again.
- A fresh session that takes over a dead run treats every In Progress ticket in that run's log as the dead session's
  claim. It can take a ticket that someone claimed by hand after the brief was written.
- The cycle assumes one evening session for a project at a time. Two that start a night run in the same minute can
  give both runs one name.
- The build deadline stops new work, not work in hand. A builder finishes the commit it is on. The lead learns that
  the deadline has passed only when a builder reports, so a builder that hangs keeps the run alive until the operator
  has its session stopped. Tickets that a "Go" just before the deadline creates can be created just after it.
- Planning starts when the evening session ends. The cycle has no way to start it at a later time.
- The private-name check reads commit messages and pull request titles and descriptions. It does not read comments,
  issues or release notes, and it compares whole words.

## Decided

- "Go" builds to open, ready pull requests. Merging happens only under "autopilot" or when asked to land or ship.
- The lead is a skill loaded by the main session, kept sticky by a reminder hook on every prompt.
- ponytail inherits the lead's model, may spawn its own subagents, and never bypasses a review or check the forge
  enforces.
- Subagents live only as long as their session: move a session to the background with `/bg` before closing it.
- Subagent concurrency stays at Claude Code's default of 20, because keel fans out in layers.
- keel names no tracker, decision store or person. Each project binds its own in `.claude/keel-bindings.md`.
- A Backlog ticket moves to Ready only through the operator's "Go" on a morning brief. Naming it at the evening
  session puts it in that brief.
- The daily cycle has no fixed hours. The operator sets a build deadline at each evening session, and each night run
  is named after the date and time it starts.
