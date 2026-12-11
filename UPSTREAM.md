# Upstream

keel is a fork of pstack by Lauren Tan (poteto), MIT. keel first made its own Claude Code port of pstack (the translation table below), then renamed and reorganized it (the rename table).

- Upstream: <https://github.com/cursor/plugins>, directory `pstack/`.
- Base: `cursor/plugins@8b41f68`, pstack 0.15.51. This is the last upstream commit synced into keel.
- The first commit in this repository is an unmodified copy of `pstack/` at `cursor/plugins@12d587d`, pstack 0.15.5. Everything after it is keel, including the syncs that applied later upstream changes.

Removed as Cursor-only or pstack branding: `.cursor-plugin/`, `assets/` (pstack's logo), `docs/guide/images/` (pstack's illustrations), `docs/harness/` (pstack's own Claude Code install notes), `automations/benny/`, `skills/make-bot-ui/`, `skills/poteto-help/`, `skills/ketchup-video/`, and the root `plugin.json`. Also skipped, but deferred rather than Cursor-only: `skills/statechart/`. `bin/upstream-diff.sh --apply` skips all of them on every sync. [Not ported](#not-ported) gives the reasons.

Every change after the first commit applies two tables and nothing else. The translation table turns Cursor into Claude Code. The rename table then turns pstack into keel. **Re-apply both on every upstream sync, translation first, then rename.** poteto's content, voice, rules, and structure stay as they are.

## Rename table

| Upstream | Claude Code port | keel |
|---|---|---|
| plugin `pstack` | `pstack`, marketplace `pstack-local` | `keel`, marketplace `keel` |
| `skills/poteto-mode/`, `name: Poteto Mode`, `/poteto-mode` | `poteto-mode`, `/pstack:poteto-mode` | `skills/lead/`, `name: lead`, `/keel:lead`. No `disable-model-invocation`, so the main session loads it with the Skill tool. Its opening makes the main session the lead. Its Subagents section adds the `isolation: "worktree"` rule, the critic rule, and the session-lifetime (`/bg`) rule |
| `agents/poteto-agent.md` | `pstack:poteto-agent` | `agents/ponytail.md`, `keel:ponytail`. The builder and owner, with `model: inherit` and `memory: user`. It may spawn its own subagents, plus Working method, subagent and merging sections. keel differs from upstream on landing, because upstream owners merge their own PRs, while a keel owner merges only under autopilot or when its brief says to land it, and otherwise stops at merge-ready and reports |
| `agents/comment-sicko.md`, `name: Comment Sicko` | `pstack:comment-sicko` | `agents/critic.md`, `keel:critic`. A read-only reviewer with a named lens and `disallowedTools: Edit, Write, NotebookEdit, Agent`. Comment Sicko's text is its default comments lens |
| `skills/setup-pstack/`, `/setup-pstack` | `/pstack:setup-pstack` | `skills/setup/`, `/keel:setup` |
| `~/.cursor/rules/pstack-models.mdc` | `~/.claude/pstack-models.md` | `${CLAUDE_CONFIG_DIR:-$HOME/.claude}/keel-models.md` |
| the agent's store | `~/.claude/pstack-store/<project-slug>/` | `${CLAUDE_CONFIG_DIR:-$HOME/.claude}/keel-store/<project-slug>/` |
| `~/.cursor/projects/`, user skills, plugin cache | `~/.claude/projects/`, `~/.claude/skills/`, `~/.claude/plugins/cache/*/pstack/*/` | the same under `${CLAUDE_CONFIG_DIR:-$HOME/.claude}`, cache glob `*/keel/*/` |
| `/<name>` | `/pstack:<name>` | `/keel:<name>` |
| "pstack" naming this plugin in prose, `pstack/...` paths | "pstack", `<pstack>/...` | "keel", `<keel>/...` |
| `docs/guide/02-poteto-mode.md` | same | `docs/guide/02-lead.md` |
| interrogate adversaries on `generalPurpose` | `general-purpose` | `general-purpose` with `isolation: "worktree"`, one per configured model. `keel:critic` cannot do the job, because it has `disallowedTools: Edit, Write` and adversaries write repros. The `codex` lane has its own scratch worktree |
| no-comments spawns Comment Sicko, which deletes comments itself | same, as `pstack:comment-sicko` | spawns `keel:critic` with the comments lens. critic only reports, and no-comments carries out the kills |

Every `~/.claude/...` path keel writes uses `${CLAUDE_CONFIG_DIR:-$HOME/.claude}`, so each Claude Code profile keeps its own model file, store, and transcripts. Project paths such as `.claude/skills/` stay as they are.

keel additions with no upstream counterpart: `hooks/git-guard.py` (adapted from Matt Pocock's MIT-licensed git guardrails), `hooks/lead-reminder.sh`, `hooks/hooks.json`, `THIRD_PARTY_NOTICES.md`, `ROADMAP.md`, `bin/upstream-diff.sh` and `bin/check-docs.mjs`. The last follows the idea of upstream's `scripts/check-pstack-docs.mjs`, which lives outside `pstack/`, so syncs don't carry it.

The daily cycle adds these keel-only files, which a sync never touches: `skills/lead/playbooks/evening-session.md`, `skills/lead/playbooks/night-plan.md`, `skills/lead/playbooks/day-build.md` and `docs/guide/11-daily-cycle.md`. The cycle's planning skills (`skills/grilling/`, `skills/domain-modeling/`, `skills/to-spec/`, `skills/to-tickets/`, `skills/wayfinder/`) and `skills/lead/conventions.md` are keel-only too. The three playbooks override pstack rules inside each builder's kickoff instead of editing the pstack files.

## keel edits to upstream text, re-apply on every sync

The plan names the first three of these edits. The fourth is a count that follows from them, and the fifth is an index line. Each changes pstack's own text, so each can conflict with a sync. After a sync, check that each one is still present, and re-apply it if the sync reverted it.

1. `skills/lead/SKILL.md`, the routing lines. The first-message bullet adds four rules after its first sentence. It proposes a mode (Quick, Feature or Initiative) only for an objective in the daily cycle, which it defines as one named in the Evening session. It sends a request to plan work overnight, or to start the daily cycle at any hour, to the Evening session playbook, and that session proposes the mode once the objective is confirmed. The sentence stays after upstream's "pick ... and let the user confirm it" sentence. It sends any other request, such as one for work "now, in this session", straight to its playbook. It runs an unclear request in this session without blocking, with a one-line mention of the daily cycle only if the work looks Initiative-sized. A bullet routes product and preference calls to `grilling`, with `domain-modeling` recording each decision. The playbook paragraph adds one sentence before upstream's `figure-it-out` sentence, which stays word for word. The added sentence says Initiative work in the daily cycle reaches Night plan with `wayfinder` through an Evening session kickoff, overriding the next sentence. The playbook list ends with Evening session, Night plan and Day build. `codex/skills/lead/SKILL.md` adds one paragraph under the lead loop's first step. It proposes a mode only for an objective in the daily cycle, runs the Evening session playbook for a request to plan work overnight or to start the daily cycle at any hour, and has that session propose the mode once the objective is confirmed. It says Initiative work in the daily cycle reaches Night plan with `wayfinder` through an Evening session kickoff, routes Initiative work run in this session to `figure-it-out`, and points to keel's lead skill for both cases. It takes product and preference calls with `grilling`, and runs the three cycle playbooks only where background sessions, tracker writes and their approvals exist.
2. `docs/guide/02-lead.md`, the sentence "You don't write a spec." The line now points to chapter 11.
3. `docs/guide/04-design.md`, the sentence "keel has no planning skill, on purpose." The line now points to chapter 11.
4. `docs/guide/02-lead.md`, line 3. The playbook count "twenty-two" is now "twenty-five", which `bin/check-docs.mjs` enforces.
5. `docs/guide/README.md`, the index line "11. [The daily cycle](./11-daily-cycle.md)". Upstream's index stops at chapter 10.

Also keel's: the README section "the daily cycle", which replaces "why are there no planning skills?", and the playbook counts of 25 in the README.

Kept on purpose:

- "pstack" and "poteto" where they credit or describe upstream: the README, `THIRD_PARTY_NOTICES.md`, the guide's credit line, source notes in a few skills and agents, and this file.
- The upstream `pstack/` path and the upstream file names in `bin/upstream-diff.sh`, which turns them into keel's.
- The bun scripts' code under `skills/lead/scripts/`, apart from the package name (now `keel-lead-tools` in `package.json` and `bun.lock`) and the install-key file name in `bootstrap.ts`.

## Translation table

The Claude Code column shows the port's names. The rename table above maps them to keel's.

| Cursor | Claude Code |
|---|---|
| Task tool, `Task` call | Agent tool, Agent call |
| `subagent_type: generalPurpose` | `general-purpose`, or `Explore` for read-only explorers |
| `subagent_type: "poteto-agent"`, `"Comment Sicko"` | `"pstack:poteto-agent"`, `"pstack:comment-sicko"` |
| `readonly: true/false`, agent mode | Removed. Subagents inherit MCP tools. Read-only work says "read-only: do not edit files" in the prompt or uses `Explore` |
| `run_in_background: true` | Removed. Subagents run in the background and the parent is notified on completion, so never poll or sleep-wait |
| `is_background: true` (agent frontmatter) | Removed |
| `AskQuestion` | `AskUserQuestion` (1 to 4 questions, 2 to 4 options each) |
| `name: Poteto Mode`, `name: Comment Sicko`, `name: Make Bot UI` | `poteto-mode`, `comment-sicko`, `make-bot-ui` (persona text unchanged) |
| Frontmatter `mode`, `reminder`, `icon`, `color` | Removed. The `reminder` text moved into the poteto-mode body as the stay-on rule |
| `/poteto-mode`, `/how`, and other pstack slash references | `/pstack:poteto-mode`, `/pstack:how`, and so on |
| pstack skill invocation | pstack skills set `disable-model-invocation`, so the Skill tool refuses them. Agents read `<pstack>/skills/<name>/SKILL.md` instead. poteto-mode names the directory through `${CLAUDE_SKILL_DIR}` |
| `claude-opus-5-5-xhigh-fast` (code delegates, prose, judgment) | `inherit` |
| `claude-opus-5-5-high-fast` (trivial mechanical edits, swarm workers, verification) | `opus` at `effort: "high"`, which is how pstack's own Claude Code notes (`docs/harness/claude-code.md`) map the slug |
| `claude-opus-5-5-medium-fast` (eval agents that only dispatch, poll, or pack results) | `model` omitted at `effort: "medium"` |
| `claude-fable-5-2-high`, `claude-opus-5-5-high-fast`, `gemini-4-neon-xhigh` (arena runners, the diverse panels) | `opus, fable, sonnet`, each at `effort: "high"`. Sonnet takes the seat of the other-vendor Gemini, as it took Grok's. Upstream runs the Gemini seat at `xhigh`, Gemini's top slug, and keeps its Claude seats at `high`, so the `sonnet` seat stays at `high`. "Different vendor" becomes "a different model from the parent" |
| `claude-opus-5-5-high-fast`, `gemini-4-neon-xhigh` (arena cross-judge pool) | `opus, sonnet`. Upstream's pool leaves Fable out, so keel's does too. The judge is never the parent's model |
| interrogate reviewers (the adversaries) | `opus, fable, sonnet, codex`, each at `effort: "high"`. `codex` runs `codex exec --sandbox workspace-write` from Bash in its own `git worktree add` under a scratch `$tmp`, with the shared adversary brief, and is skipped when `command -v codex` fails. upstream has no such lane |
| `inherit-parent`, `auto` | Kept, plus `inherit`. All omit `model` |
| Effort suffixes (`-xhigh`, `-high`, `-medium`), the budget step, and fast mode | The Agent tool's `effort` parameter (`low`, `medium`, `high`, or `xhigh`), per the lead skill's Match the effort to the job rule. keel has no budget step, so a role's usual work omits `effort`. The Agent tool has no per-subagent fast flag, so fast mode is dropped |
| No role above `xhigh`. The hardest or subtlest work raises a role one step, up to `xhigh` | The same rule, with `max` removed from the lead skill's effort list and from `codex/skills/lead/SKILL.md`. keel's setup and every skill reject `max` |
| Fable outside a panel only when the user named it or two runs of the same brief on the role's model failed their check | The same rule, as `model: "fable"`. Difficulty alone never qualifies |
| `worker.md`, and the kickoff line `Read <path>/worker.md before anything else.` for "any agent, whether a Task subagent or a Project worker" | `skills/lead/worker.md`. The lead's kickoff line is `Read ${CLAUDE_SKILL_DIR}/worker.md before anything else.` for every agent it starts, `keel:critic` and `Explore` included. "A Task subagent or a Project worker" becomes "an Agent subagent or a `claude --bg` session". `agents/ponytail.md` tells a ponytail to put the same line, with `<skills dir>/lead/worker.md`, first in any kickoff it writes, and the Codex adapter passes the resolved absolute path |
| The `# defaults: 3` marker in the model rule, with its Grok and budget migration | Dropped. keel never wrote Cursor slugs, and `/keel:setup` drops any role line or `# budget` or `# defaults` line it does not know |
| Retired roles `hardest tasks`, `how explorer`, `how explainer`, `why investigators`, `why synthesizer`, `reflect tooling`, `reflect judgment, divergent, synthesizer`, and `architect runners` | Removed everywhere. `/keel:setup` drops their lines from an existing `keel-models.md` |
| A second opinion on "another vendor's model" | "A different model from the one that did the work" |
| Model family prefixes (`claude-*`, `gpt-*`, `grok-*`) | The aliases `opus`, `sonnet`, `haiku`, `fable`, plus `codex` |
| `~/.cursor/rules/pstack-models.mdc` (always applied) | `~/.claude/pstack-models.md`, a plain file. Each skill says "Read `~/.claude/pstack-models.md` if it exists; use the role's line, else the default." |
| `deslop` from `cursor-team-kit` | Claude Code's built-in `/simplify`, plus pstack's `unslop` for prose |
| `control-cli` | Drive the CLI or TUI directly through Bash, with tmux for interactive TUIs |
| `control-ui` | `anthropic-skills:chrome-browser`, `anthropic-skills:built-in-browser`, or `anthropic-skills:computer-use` when available, else Playwright via Bash |
| `create-skill` | `anthropic-skills:skill-creator` when available, else the Authoring a skill playbook |
| `/visualize` charts, Mermaid diagrams, and generated images (ketchup's visuals) | A small box diagram or a text chart in a fenced code block, or a screenshot or recording that already exists, linked by its path. ketchup stays read-only and posts nothing, so it publishes no Artifact |
| Cursor's built-in `/babysit` | Dropped. pstack's Babysit playbook is the only one |
| `/loop` in dynamic mode, cloud-sleeper wake chain | `/loop` with no interval (self-paced), or `/loop 1h <tick prompt>` for an audit tick |
| Cursor cloud agent, `environment: "cloud"`, `cloud_base_branch` | A background subagent with `isolation: "worktree"`, or a separate `claude --worktree` session. "Assume the VM dies" becomes "assume the session dies" |
| Origin forge, `origin pr ...`, and the run's built-in PR tool | `gh` only |
| Bugbot | Automated PR review bots (Bugbot, Claude Code review, CodeRabbit, etc.). `references/bugbot-triage.md` keeps its filename |
| The agent's store (path in the system prompt) | `~/.claude/pstack-store/<project-slug>/`. `<project-slug>` is the directory name of the repository's main checkout, so every worktree of the repository resolves the same slug. Print it with `basename "$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")"` |
| `agent-transcripts/` under `~/.cursor/projects/<slug>/` | `~/.claude/projects/<cwd-slug>/<session-id>.jsonl`, one event per line, subagents under `<session-id>/subagents/`. `<cwd-slug>` replaces every non-alphanumeric character of the path with `-` |
| Cursor Projects, a coordinator thread whose cloud subagents keep working with the laptop closed | A background session started with `claude --bg`, whose subagents work in their own worktrees |
| A Custom Mode (picking `/poteto-mode` from the `/` menu with Option+Enter) | Dropped. The lead skill stays on across turns by its own rule |
| Cursor restart | Session restart or context compaction |
| Cursor as the product the user runs | Claude Code |
| `pstack/skills/...` monorepo paths, `git show origin/main:pstack/...` | The installed plugin's own files, `<pstack>/skills/...` |
| `.cursor/skills/`, `.cursor/worktrees/`, project rules under `.cursor/rules/` | `.claude/skills/`, `.claude/worktrees/`, `.claude/rules/` |

## Not ported

- `automations/benny/` runs on Cursor automations and Slack. Removed.
- `skills/make-bot-ui/` drives Cursor's bot routines (`update_state`, `SendToUser`, `api2.cursor.sh`). Removed.
- `skills/poteto-help/` answers questions about pstack in Cursor. keel's README and guide cover the same ground. Removed.
- `skills/ketchup-video/` renders an mp4 to embed in chat. keel's ketchup stays read-only and shows only fenced diagrams or linked paths, so the skill, its README row and the guide 10 sentence that names it are left out. Removed.
- `skills/statechart/` draws TLA+ models and Lean 4 proofs as charts. It brings about 19,700 lines under `scripts/`, nearly all TypeScript plus one Lean file of about 1,500 lines (measured at cursor/plugins@8b41f68, test corpora excluded, about 10,200 of them the compiler and the rest tests). It needs a TLA+ toolchain, and Lean `v4.34.1` for proofs, and it only pays off once a project uses formal verification. Deferred, not rejected. Upstream added it in cursor/plugins@eb4db2b, before the current base, so no sync brings it in. To take it, run `git -C <kept clone> archive <base> pstack/skills/statechart | tar -x --strip-components=1` from the repository root, apply both tables to the new `skills/statechart/`, and remove `skills/statechart` from the `removed` list in `bin/upstream-diff.sh`. Add its README row and guide section in the same PR. Until then, each sync must drop the paragraph that upstream's `skills/create-formal-verification-skill/SKILL.md` gains, which sends the next agent to `/statechart`. The script can only exclude whole paths, so it applies that paragraph and the sync removes it by hand.
- `docs/harness/` explains how to run pstack's Cursor names inside Claude Code. keel translates the text itself, so the doc does not apply. The README and guide lines that describe pstack's own Claude Code install, its generated `harness/pstack/` tree, or `~/.claude/rules/pstack-models.md` are left out for the same reason. keel's install and model-file text stays as it is.
- The paragraph that `skills/setup-pstack/SKILL.md` gained in pstack 0.15.44 turns an old Gemini entry in a panel role into the current default. pstack 0.15.45 raised that default from `gemini-4-neon-high` to `gemini-4-neon-xhigh`. keel's model file holds no vendor slugs, so the paragraph and the Gemini effort sentences in the lead and setup skills stay out. Each new slug only changes the translation table's upstream column.
- `plugin.json` at the root is the Agent Plugins v1 manifest. Claude Code reads `.claude-plugin/plugin.json`, and `codex/scripts/validate-package.py` rejects a root manifest. Removed.
- `docs/guide/` got a light pass only: install, the model file, `/simplify`, `/loop`, background sessions for cloud agents and Cursor Projects, and `.claude/skills/` paths. Its sections on Custom Modes, `/poteto-help`, `/make-bot-ui`, the benny automation pack, and the reasoning budget are cut. Its `/name` examples keep upstream spelling under a note that they run as `/keel:name`. The `/ketchup` passages in guides 07 and 10 are keel's own, written to match keel's read-only ketchup. A sync keeps them and drops the ketchup passages upstream adds to those guides. A guide section on `/statechart` and the lines about pstack's own Claude Code install stay out too, per the bullets above.

## Scripts left as upstream wrote them

`skills/lead/scripts/` is unchanged apart from the package name. Upstream deleted `orch/` and `check-plan.mjs`, so keel has neither. Its Cursor-specific parts:

- `worktree-audit.sh` reads chat transcripts from `~/.cursor/projects/<slug>/agent-transcripts`, so its `LAST_CHAT` column is always `-` on Claude Code. The Worktree cleanup playbook tells the agent to scan `${CLAUDE_CONFIG_DIR:-$HOME/.claude}/projects/` itself and to treat every `safe` row as `verify-recent-chat` until that scan clears it.
- `worktree-audit.sh` fills its PR column from `origin pr list` when the Origin CLI can read the repository, and from `gh` otherwise. keel uses `gh` only, so without Origin installed the script takes the `gh` path.
- `watch-pr` treats a completed `Code Review Gate` check run whose conclusion is `ACTION_REQUIRED` as the owner-approval gate. That check name comes from Cursor's own review setup.
- `watch-pr/github.ts` counts review passes only for Bugbot, detected by the author `bugbot` or the `cursor` app with `CURSOR_AUTOMATION_ID` markers. Other review bots show no pass count. The Babysit playbook counts their passes from review history.
- The package was named `@cursor-skill/poteto-mode-tools`; keel renamed it `keel-lead-tools`.

## Sync with upstream

A sync applies upstream's diff to keel rather than merging an import. The repository squash-merges every PR, so an import commit on a sync branch never reaches `main`, and the next `git merge` would fall back to the first import as its merge base. A 3-way apply needs only the base blobs, and the script copies in any that keel's history lacks.

1. See what changed since the base. The script lists upstream's commits and a diff stat for `pstack/`, from the base to upstream's `main` or to the ref you pass. `KEEP=1` keeps the clone and prints its path, so you can read full diffs and reuse it. `BASE=<commit>` diffs from another upstream commit instead of the base, here and with `--apply`.

   ```bash
   KEEP=1 bin/upstream-diff.sh
   ```

2. Apply the change on a branch from `main`. With `--apply`, the script diffs `pstack/` from the base to the upstream ref (`main` unless you pass one), moves renamed paths per the rename table, skips the removed paths, copies any missing base blobs into this repository, removes every file the diff deletes with `git rm`, and runs `git apply --3way` on the rest. `CLONE=<dir>` reuses the kept clone. The ref must be one `git fetch` accepts: a branch, a tag, or a full SHA.

   ```bash
   git switch -c sync/pstack-<version> origin/main
   CLONE=<kept clone> bin/upstream-diff.sh --apply <full upstream SHA>
   ```

   When upstream changed nothing outside the removed paths, the script prints `nothing to apply` and exits 0. A `D <path> (keel had edits)` line means upstream deleted a file that keel had changed. The script has already removed it, so the resolver moves any keel-only text it must keep into another file before committing. A rerun no longer prints a `D <path> (keel had edits)` line for a file the first run already removed, so keep the first run's `D` lines until the keel-only text is moved. Files that apply cleanly come out staged. A conflict leaves markers in the file, a `U <path>` line in the output, and exit status 1. If the output says `does not exist in index`, the apply wrote nothing, because the diff changes a file keel lacks. Add its path to the rename table and the script's `awk` program, or to the script's `removed` list, then run the script again.

3. Resolve every conflict by re-applying the translation table, then the rename table, to the new upstream text, and `git add` the file. A new upstream file under a renamed directory already lands at its keel path.

4. Re-apply both tables to the upstream lines that applied cleanly. Start from the two residual scans, which should print only the lines listed as deliberate.

   ```bash
   grep -rnIE --exclude-dir=node_modules 'Task tool|generalPurpose|AskQuestion\b|\.cursor/|cursor-team-kit|deslop|grok|gpt-5\.6|claude-opus-5-5|is_background|readonly:|origin pr|/goal' skills agents README.md
   grep -rnIE --exclude-dir=node_modules 'poteto-mode|poteto-agent|comment-sicko|setup-pstack|pstack-models|/pstack:|pstack:(poteto|comment)|~/\.claude/' skills agents docs README.md
   ```

5. Validate, then record the new base: `base` in `bin/upstream-diff.sh`, the base line at the top of this file, and the source lines in `README.md` and `THIRD_PARTY_NOTICES.md`. Update the count of pstack's skills that keel keeps, near the top of `README.md`, because the docs check skips counts of pstack's skills. Bump keel's version in a separate release commit, which changes the three manifests `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` and `.codex-plugin/plugin.json`. `codex/scripts/validate-package.py` requires them to match.

   ```bash
   claude plugin validate .
   claude plugin validate .claude-plugin/plugin.json
   claude --plugin-dir . plugin details keel
   node bin/check-docs.mjs
   ```

Deliberate residual-scan hits. The first scan prints the model mapping table and the differences list in `README.md`, and the Origin and Cursor-path lines in `skills/lead/scripts/worktree-audit.sh`. The second prints the differences list and the make-it-yours line in `README.md`.

A third scan checks that the retired concepts are gone.

```bash
grep -rnIE --exclude-dir=node_modules 'orchestrate|check-plan|hardest tasks|how explorer|how explainer|why investigators|why synthesizer|reflect tooling|architect runners|twenty-three|23 playbooks' README.md UPSTREAM.md ROADMAP.md THIRD_PARTY_NOTICES.md docs skills agents codex hooks
```

Its deliberate hits are the history rows in this file, the retired role names that step 2 of `skills/setup/SKILL.md` tells the setup to drop, and the word `orchestrates` in `skills/automate-me/SKILL.md`, which has nothing to do with the retired playbook.
