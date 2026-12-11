# keel

keel is an engineering loop for [Claude Code](https://code.claude.com) and Codex. The main session you talk to is the lead, `ponytail` builds, and `critic` reviews.

> **keel is adapted from [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan ([poteto](https://x.com/poteto)).**
> pstack's method, skills, playbooks, principles and writing are hers, released under the MIT license, apart from material pstack itself adapted from others, which [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) credits. keel ports them from Cursor to Claude Code and Codex and reorganizes the agents around them, so the credit for how keel works belongs to pstack first. keel is an independent project and is not affiliated with or endorsed by Lauren Tan, Cursor, Anthropic or OpenAI. See [credits and license](#credits-and-license).
> In this README, lowercase passages are pstack's original text, lightly adapted. Sentence-case passages are keel's.

## what it is

- **The lead** is the main session. For real engineering work it loads the [Claude Code](./skills/lead/SKILL.md) or [Codex](./codex/skills/lead/SKILL.md) lead skill, routes the task to one of 25 playbooks, and owns the design, plan, review and verification. Small asks it just does.
- **ponytail** ([Claude agent](./agents/ponytail.md)) owns one slice or pull request end to end: build, test, prove it on the real artifact, commit. In Codex, the lead gives that brief to a worker. A ponytail owner merges only under autopilot or when its brief says to land it.
- **critic** ([Claude agent](./agents/critic.md)), generalized from pstack's comment-review persona, Comment Sicko, reviews a diff through one lens: comments by default, or correctness, security, simplicity, tests or user impact. Codex gives the same brief to an independent reviewer.

keel has 61 skills: 56 of pstack's 60 (its 24 principles are among them) and 5 planning skills adapted from Matt Pocock's. It keeps all 22 of pstack's playbooks and adds 3 of its own for the [daily cycle](./docs/guide/11-daily-cycle.md). [Differences from pstack](#differences-from-pstack) lists what changed.

## install

### Claude Code

keel needs Claude Code, `git`, the GitHub CLI `gh` (signed in), `python3` for the git guard and `bun` for the playbook scripts. Optional: the Codex CLI for the cross-model review lane and `tmux` for driving interactive terminal apps.

```bash
claude plugin marketplace add alexnthnz/keel
claude plugin install keel@keel
```

To try it for one session without installing, clone the repository and run `claude --plugin-dir ./keel`.

Claude Code leaves auto-update off for third-party marketplaces, so keel stays on the version you installed. To turn it on, run `/plugin`, open the **Marketplaces** tab, select `keel`, and choose **Enable auto-update**. To update once by hand, run `claude plugin update keel@keel`.

Skills run as `/keel:<name>`, and the agents are `keel:ponytail` and `keel:critic`. The main session loads `lead` on its own when a task needs it, or you type `/keel:lead`. The other keel skills are user-invoked, except `typescript-best-practices`, which loads on its own for `.ts` and `.tsx` files. `lead` reads the user-invoked ones by path when a step needs one.

### Codex

Codex needs its CLI with plugin support, `git`, and `bun` for Keel's playbook scripts. Playbooks that use GitHub also need the GitHub CLI `gh` signed in. Add the keel marketplace, then install the plugin:

```bash
codex plugin marketplace add alexnthnz/keel
codex plugin add keel@keel
```

Start a new Codex session after installation. Ask for nontrivial engineering work or invoke `$keel:lead` directly. The Codex lead reads the same playbooks and principles from the installed plugin. It delegates scoped work to Codex workers and uses independent reviewers with keel's critic brief. Codex does not install Claude Code's named agents or model aliases.

Codex's workspace-write sandbox blocks the network, allows writes only in the workspace and temporary directories, and keeps the repository's `.git` read-only. The lead asks you to approve each command that needs more:

- Network calls, such as `git fetch`, `git push`, `gh`, and each `watch-pr` run.
- Writes outside the workspace, such as the first run of keel's playbook scripts, which installs their dependencies into the plugin.
- Git writes, such as commits and `git worktree add`.

To allow git writes for a whole session, start or resume Codex with `--add-dir` and the repository's `.git` directory. Sandboxed commands can then also change that repository's Git config and hooks. The Autopilot-full playbook keeps its state in `keel-store/` in your Codex home (`~/.codex` by default). To let the lead write there, add `--add-dir "${CODEX_HOME:-$HOME/.codex}/keel-store"`, or add that directory's absolute path to `sandbox_workspace_write.writable_roots` in the home's `config.toml`. Otherwise the lead keeps that state in a temporary directory.

Codex asks you to review the lead reminder in `/hooks` before it runs. The Codex plugin does not load Claude Code's Git guard. That guard is a best-effort check of the command text, so do not rely on it as a Codex safety check.

For Claude Code, keel ships two hooks:

- [`hooks/git-guard.py`](./hooks/git-guard.py), adapted from Matt Pocock's [git guardrails](https://github.com/mattpocock/skills) (MIT), blocks force-pushes, deleting a protected branch on the remote, `reset --hard`, `clean -f`, `filter-branch`, `filter-repo`, and commands that discard the whole working tree, such as `git checkout .` and `git checkout -f`. The protected branches are `main`, `master`, `trunk`, `develop` and `release*`. The one exception is `--force-with-lease` onto a branch that the command names and that is not protected, so an owner can publish its own rebased branch with `git push --force-with-lease origin <branch>`. The guard catches the common forms an agent types by accident, including commands wrapped in `bash -c`, `eval`, `$(...)`, subshells, heredocs fed to a shell, launchers such as `sudo` or `xargs`, and abbreviated options. It skips quoted text, so a commit message that mentions `git push --force` still runs, but it blocks an unquoted mention such as `echo git reset --hard`. It is not a sandbox. Deliberate constructions get past it, such as brace or glob expansion in the command name, git-core helper paths, plumbing commands, inline `-c` config, and pathspec magic. A git alias, a script file, a heredoc piped into a shell, a flag built at run time, and a command string passed to `ssh` or another language also get past it. To protect a branch, turn on your forge's branch protection. On GitHub, add a ruleset that blocks force pushes and deletion. Set `KEEL_BLOCK_AI_TRAILERS=1` to also block commits whose message carries an AI attribution trailer.
- [`hooks/lead-reminder.sh`](./hooks/lead-reminder.sh) re-injects one line on every prompt, as pstack's sticky reminder does in Cursor: a new task that needs rigor loads `keel:lead`. Set `KEEL_REMINDER=off` to silence it.

## get started

For Claude Code:

1. Run [`/keel:setup`](./skills/setup/SKILL.md) to choose models. It writes `keel-models.md` in the active Claude config directory, `${CLAUDE_CONFIG_DIR:-$HOME/.claude}`, so each profile keeps its own.
2. Give the main session real engineering work, or start with [`/keel:lead`](./skills/lead/SKILL.md). Once entered, lead mode stays on across turns.

Subagents live only as long as their session. Before you close the terminal on running work, type `/bg` to move the session to the background. Start unattended work with `claude --bg`. keel runs subagents inside subagents, so don't cap `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` below its default of 20.

New here? The [keel guide](./docs/guide/README.md), adapted from pstack's guide, walks through a first real task.

### models

Claude Code subagents take a model alias, not a vendor slug. keel's defaults:

| role | pstack default (Cursor) | keel default |
|---|---|---|
| code delegates (feature, refactoring, bug fix, perf, hillclimb), judgment, prose | `claude-opus-5-5-xhigh-fast` | `inherit` (the lead's model) |
| swarm workers, verification, trivial mechanical edits | `claude-opus-5-5-high-fast` | `opus` (at effort `high`) |
| arena runners | `claude-fable-5-2-high`, `claude-opus-5-5-high-fast`, `gemini-4-neon-xhigh` | `opus, fable, sonnet` (each at effort `high`) |
| arena cross-judge pool | `claude-opus-5-5-high-fast`, `gemini-4-neon-xhigh` | `opus, sonnet` |
| interrogate reviewers | `claude-fable-5-2-high`, `claude-opus-5-5-high-fast`, `gemini-4-neon-xhigh` | `opus, fable, sonnet, codex` (each at effort `high`) |

No role runs above `xhigh`. Outside a review panel, Fable runs only when you name it or after two runs of the same brief on the role's model fail its check. [`/keel:setup`](./skills/setup/SKILL.md) changes any of it.

`codex` is not a subagent: `interrogate` runs `codex exec --sandbox workspace-write` from bash in its own scratch worktree with the same brief as the other adversaries, and skips that lane when the Codex CLI is not installed.

## usage

The examples below use Claude Code slash commands. In Codex, use `$keel:lead` or give the lead a nontrivial engineering task.

use [`/keel:lead`](./skills/lead/SKILL.md) at the start of a task. it reads your request, picks from a set of playbooks, and runs the other skills as the steps need them.

### just use [`/keel:lead`](./skills/lead/SKILL.md)

this skill is the main shortcut. use it whenever you need the agent to do rigorous engineering work. it comes with twenty-five playbooks:

```
/keel:lead this pr has a subtle bug where the scroll drifts every 750ms even when idle. repro
first, then fix and verify.
```

```
/keel:lead i'm going to bed. land the stack even if ci flakes. i want everything merged by
morning.
```

<details>
<summary>the twenty-five playbooks</summary>

| playbook | for |
|---|---|
| [investigation](./skills/lead/playbooks/investigation.md) | a read-only question. how does x work, why was y built this way, are we sure. |
| [bug fix](./skills/lead/playbooks/bug-fix.md) | reproduce a defect, root-cause it, and fix with runtime evidence. |
| [perf](./skills/lead/playbooks/perf-issue.md) | trace a measured slowness and improve it against a baseline. |
| [hillclimb](./skills/lead/playbooks/hillclimb.md) | sustained, scientific improvement of one metric against a target, looping hypotheses with before/after measurement and one commit per accepted win. |
| [runtime forensics](./skills/lead/playbooks/runtime-forensics.md) | diagnose a live symptom (leak, idle-cpu spin, glitch) from instrumentation. |
| [trace forensics](./skills/lead/playbooks/trace-forensics.md) | diagnose a captured profiling artifact (cpuprofile, trace, spindump, heap snapshot). |
| [feature](./skills/lead/playbooks/feature.md) | new or changed behavior, built from a named data shape. |
| [refactoring](./skills/lead/playbooks/refactoring.md) | a behavior-preserving change to structure or shape. |
| [prototype](./skills/lead/playbooks/prototype.md) | a throwaway sketch to make a design or behavioral decision cheaply, or to settle an empirical fork by observing it. |
| [visual parity](./skills/lead/playbooks/visual-parity.md) | pixel-exact ui equivalence between two implementations. |
| [authoring a skill](./skills/lead/playbooks/authoring-a-skill.md) | writing or editing a SKILL.md. |
| [eval](./skills/lead/playbooks/eval.md) | test how a skill or prompt change affects agent behavior, blinded. |
| [babysit](./skills/lead/playbooks/babysit.md) | drive a pr or a stack to merge-ready: conflicts, review threads, ci. |
| [shipping](./skills/lead/playbooks/shipping.md) | independently verify a green stack, then land the contiguous verified run bottom-up through github. |
| [autonomous run](./skills/lead/playbooks/autonomous-run.md) | drive a long task to completion without stopping. |
| [autopilot-full](./skills/lead/playbooks/autopilot-full.md) | run independent prs to merged with one owner per pr. a swarm verifies each code-ready head, and every later change to the patch gets a fresh check. |
| [autopilot-stack](./skills/lead/playbooks/autopilot-stack.md) | autopilot-full without the merge. build and verify prs for the operator to review and land, stacking a pr only on a pr it builds on. |
| [session pickup](./skills/lead/playbooks/session-pickup.md) | resume or take over a prior agent's in-flight work. |
| [pause safely](./skills/lead/playbooks/pause-safely.md) | suspend in-flight work cleanly so it can be resumed later. |
| [multi-phase plan](./skills/lead/playbooks/multi-phase-plan.md) | work that spans phases or stacked PRs. |
| [worktree cleanup](./skills/lead/playbooks/worktree-cleanup.md) | reclaim disk by pruning merged or abandoned worktrees and stale ios simulators, safety-gated. |
| [evening session](./skills/lead/playbooks/evening-session.md) | the session with you, at any hour: qa the verified prs and land them, show tickets handed back to you and discovered work, pick the next objective, grill it, set the build deadline, and start the night run. |
| [night plan](./skills/lead/playbooks/night-plan.md) | an unattended run, overnight or at any other hours: research, prototype, write the spec, draft a ticket plan sized to the build window, and end with a one-screen brief. creates no tickets. |
| [day build](./skills/lead/playbooks/day-build.md) | after your go: create the tickets, build each in its own worktree until the build deadline, review the prs in one pass, and leave verified prs for the next evening session. never merges. |
| [opening a pr](./skills/lead/playbooks/opening-a-pr.md) | open a ready pr from small ordered commits with a conventional commits title and a briefing-style body. invoked at the end of every other playbook. |

</details>

when invoked it:

1. matches your task to a [playbook](./skills/lead/playbooks/) and opens a todo list whose first items are its steps, copied in verbatim.
2. routes to the other skills as the steps fire.
3. writes unslopped replies framed for the consumer and the maintainer.

the full rules and playbooks live in [`skills/lead/SKILL.md`](./skills/lead/SKILL.md).

[`/keel:lead`](./skills/lead/SKILL.md) is also a sticky mode: once entered it stays on across turns, applying itself when a playbook matches or the task needs rigor and staying out of the way otherwise. opt out any time by saying so.

[`/keel:lead`](./skills/lead/SKILL.md) works extremely well with claude code's `/loop` command. you can make claude code work for many hours without sacrificing rigor.

## skills

[`/keel:lead`](./skills/lead/SKILL.md) runs most of these for you when a step needs them (`why`, `architect`, `arena`, `swarm`, `interrogate`, `unslop`, `no-comments`, `technical-writing`, `tdd`, and the principles). the table below is for when you want one directly:

```
/keel:how do we cancel runs? do we have an n+1 when we look up every run to cancel?
```

```
/keel:interrogate review this pr.
```

<details>
<summary>all skills</summary>

| skill | use it when |
|---|---|
| [`/keel:lead`](./skills/lead/SKILL.md) | default entry point for any non-trivial task. the main session also loads it on its own. |
| [`/keel:in-your-own-words`](./skills/in-your-own-words/SKILL.md) | you want the agent to play back your goal and the problem before it starts. runs only when you type `/keel:in-your-own-words`. |
| [`/keel:sharpen`](./skills/sharpen/SKILL.md) | you want a prompt made deeper, not bigger, before you send it: what a top professional would do that you didn't ask for, the raw material they'd start from, their methods and tools, and an outside check that the result is right. hands back the rewritten prompt, which asks the agent to prototype any choice an experiment can settle and leaves product and preference choices to you. doesn't do the task. runs only when you type `/keel:sharpen`. |
| [`/keel:reframe`](./skills/reframe/SKILL.md) | you can't name what you're building, so you can't ask an agent for it clearly. starts from your files and your own words. if they could describe more than one problem, it lists the two or three it could be, with the sign that tells each apart, and picks the likeliest. then it gives 8 to 12 expert terms ranked by how much they'd change what you build, each tied to the part of your description it names and to a real project whose link it checked. borrows terms from 2 or 3 neighboring fields that solved the same problem under other names, says where each analogy breaks, then rewrites your description with the new words. runs only when you type `/keel:reframe`. |
| [`/keel:how`](./skills/how/SKILL.md) | you want a walkthrough of how a subsystem works. |
| [`/keel:why`](./skills/why/SKILL.md) | you want to know why something was built this way. answers from the record, not the code: the commits and pr discussions that introduced it and each later change, and other sources when that trail is thin. cites what the authors wrote, marks its own inferences, and says what the record does not answer. |
| [`/keel:recall`](./skills/recall/SKILL.md) | you're starting or resuming work and want your recent context on a topic rebuilt from your own chat history and the shared record, handed back as a tight current-state brief. |
| [`/keel:ketchup`](./skills/ketchup/SKILL.md) | you want what changed in this chat since your last message, in plain words and small visuals, with every item waiting on you listed and decidable from the reply alone, even when that makes the reply long. |
| [`/keel:blast-radius`](./skills/blast-radius/SKILL.md) | you have a small-looking change and want to know what else it could break, with the one fact it's safe because of proven by running code, not asserted. |
| [`/keel:architect`](./skills/architect/SKILL.md) | you're about to write code that crosses a function boundary and want the caller's usage, types, and module shape settled first. |
| [`/keel:arena`](./skills/arena/SKILL.md) | you want N parallel attempts at the same thing, then to grab the best parts of each. |
| [`/keel:swarm`](./skills/swarm/SKILL.md) | you want N parallel workers across different slices or races, then one aggregated report. |
| [`/keel:interrogate`](./skills/interrogate/SKILL.md) | you have a diff and want different models to try to break it, keeping only findings a run proves. |
| [`/keel:automate-me`](./skills/automate-me/SKILL.md) | you want your own `-mode` skill, drafted from how you've actually worked. |
| [`/keel:setup`](./skills/setup/SKILL.md) | you want to pick which models keel uses per role. checks for the codex cli and writes `${CLAUDE_CONFIG_DIR:-$HOME/.claude}/keel-models.md`. |
| [`/keel:reflect`](./skills/reflect/SKILL.md) | a long task landed and you want the recipe captured as a skill edit. |
| [`/keel:correct`](./skills/correct/SKILL.md) | you keep correcting agents for the same mistakes. mines history for mistake classes, fixes each at the highest level that works (architecture, then types, lint, and ci, then tests, with docs last), and keeps a table pairing each rule with what enforces it. |
| [`/keel:no-prose`](./skills/no-prose/SKILL.md) | you want to cut agent-facing markdown bloat. inventories docs, rules, and skills, replaces enforceable claims with code, types, lints, or tests, deletes dead prose, and drops surviving text that fails blinded ablation. |
| [`/keel:teach`](./skills/teach/SKILL.md) | you want to actually understand a change or subsystem, not just have it summarized. runs how + why and weaves one plain explanation, built up diagram by diagram. |
| [`/keel:tdd`](./skills/tdd/SKILL.md) | you're fixing a bug and there's a cheap local test path. write the failing test first, then the fix. |
| [`/keel:benchmark-checklist`](./skills/benchmark-checklist/SKILL.md) | you ran a benchmark or measured a speedup or regression. vets the number (limiter, tuning, errors, repeat runs, end-to-end relevance) before you report or act on it. |
| [`/keel:no-comments`](./skills/no-comments/SKILL.md) | strip comments before review; spawns critic with the comments lens, carries out accepted kills, fixes accepted findings, offers encodings for claimed constraints. |
| [`/keel:typescript-best-practices`](./skills/typescript-best-practices/SKILL.md) | you're reading or editing typescript. grounds the type-system-discipline principle in syntax. |
| [`/keel:to-spec`](./skills/to-spec/SKILL.md) | you have a Feature or Initiative objective and want its one-page spec (outcome, out of scope, pass predicates that fail on trunk, verification surface) as a document in the project's document home. doesn't interview you. |
| [`/keel:to-tickets`](./skills/to-tickets/SKILL.md) | you want an objective or spec broken into tickets in the project's tracker, one pr each, ordered by blocked-by links, with the whole plan sized to the build window. draft mode writes nothing. create mode waits for your "Go". |
| [`/keel:grilling`](./skills/grilling/SKILL.md) | you want your plan or decision stress-tested. asks you rounds of numbered questions, each with a recommended answer you can accept with "yes". asks only product and preference questions and sends facts to subagents. adapted from Matt Pocock's skill. |
| [`/keel:domain-modeling`](./skills/domain-modeling/SKILL.md) | you're sharpening the project's terms or recording a hard-to-reverse decision. reads the project's decision store first, then writes the term or decision there as an agent note. creates glossary or adr files only when the bindings name files in the repo as the decision store. adapted from Matt Pocock's skill. |
| [`/keel:wayfinder`](./skills/wayfinder/SKILL.md) | an initiative is too big for one session and the route is unclear. charts the open decisions in one document, each marked grilling, research or prototype, resolves one per session, then hands the cleared chart to `to-spec`. plans and never builds. adapted from Matt Pocock's skill. |
| [`/keel:figure-it-out`](./skills/figure-it-out/SKILL.md) | no bundled playbook fits. designs a rigorous, auditable playbook for the task. |
| [`/keel:show-me-your-work`](./skills/show-me-your-work/SKILL.md) | you want a reviewable decision trail. logs decisions to a tsv you can commit. |
| [`/keel:create-verification-skill`](./skills/create-verification-skill/SKILL.md) | your project has no scripted way to prove app behavior. generates a project-local verify skill with a feature map, for any language or platform. |
| [`/keel:maintain-verification-skill`](./skills/maintain-verification-skill/SKILL.md) | your verify skill's feature map has drifted from the app. source wave + one live pass, at most one PR of proven corrections. |
| [`/keel:create-formal-verification-skill`](./skills/create-formal-verification-skill/SKILL.md) | tests can't reach the case that breaks a race, retry, state machine, parser, or unsafe code. verifies one property with the tool that fits and generates a project-local skill to recheck it on every change. |
| [`/keel:maintain-formal-verification-skill`](./skills/maintain-formal-verification-skill/SKILL.md) | code your formal verification covers has changed since it was last checked. updates the model, harness, or properties to match the code, reruns, and says whether each failure is drift in the verification or a bug in the code. |
| [`/keel:unslop`](./skills/unslop/SKILL.md) | you're cleaning up writing. removes AI tells. |
| [`/keel:bro`](./skills/bro/SKILL.md) | you want the last message restated in plain human language, no jargon. |
| [`/keel:technical-writing`](./skills/technical-writing/SKILL.md) | layered doc standard (Diátaxis + Google developer style + STE + Global English) for docs, RFCs, readmes, PR descriptions, commit messages. |

</details>

### examples

mostly you give the lead a task, or type [`/keel:lead`](./skills/lead/SKILL.md) at its start, and let it route to a playbook. the other skills fire as the steps need them. a few are worth reaching for directly.

<details>
<summary>all the examples</summary>

```
bug fix:           /keel:lead this pr has a subtle bug where the scroll drifts every 750ms even
                   when idle. repro first, then fix and verify.
perf:              /keel:lead a big list takes a second or two to load even though we virtualize.
                   run a cpu trace and tell me why.
feature:           /keel:lead build a small feature behind a feature flag. verify it really works.
prototype:         /keel:lead build two prototypes of the markdown renderer so we can compare.
                   spawn an agent for each.
multi-phase:       /keel:lead open source these skills as a plugin. nothing internal leaks, work
                   in a temp dir, show me the dependency graph first.
overnight run:     /keel:lead i'm going to bed. land the stack even if ci flakes. i want
                   everything merged by morning.
babysit:           /keel:lead check on pr 123. anything outstanding?
visual parity:     /keel:lead the row spacing is too tall when this flag is on. the second image
                   is correct. repro and fix until it matches.
figure it out:     /keel:lead i'm stepping away. migrate every caller from the synchronous store
                   to the new async one, keeping behavior identical. i want to trust it was done
                   right when i'm back.
how:               /keel:how do we cancel runs? do we have an n+1 when we look up every run to cancel?
why:               /keel:why is this feature flag not on yet?
architect:         design this instrumentation to be high signal with no false positives. /keel:architect
                   this first.
arena:             /keel:arena take my prompt to the arena verbatim. i want to compare their proposals
                   with yours.
swarm:             /keel:swarm check every package under packages/ against its check.sh. one worker per
                   package. one report.
interrogate:       /keel:interrogate review this pr.
tdd:               /keel:tdd implement
unslop:            can we unslop and tighten the new changes?
reflect:           /keel:reflect that took too long. capture what we learned so the next run doesn't
                   repeat it.
correct:           /keel:correct
no-prose:          /keel:no-prose
show-me-your-work: /keel:show-me-your-work keep a decision trail i can review when i'm back.
automate-me:       /keel:automate-me
```

</details>

## ponytail and critic

The lead delegates code-writing to [`keel:ponytail`](./agents/ponytail.md). ponytail reads `lead` in full, including its principles index, before any work, so the lead and its builders share one set of rules. It runs on the lead's model unless the lead passes another, keeps user-scope memory, may spawn its own subagents within Claude Code's depth limit, and merges its own pull request only under autopilot, after a clean review with CI green on a freshly rebased head, or when its brief says to land it. It never bypasses a review or check the forge enforces. The lead passes `isolation: "worktree"` when two or more builders share a repository.

[`keel:critic`](./agents/critic.md) is the read-only reviewer, one lens per spawn. Its default comments lens keeps poteto's comment-hating persona from pstack. Use it through [`/keel:no-comments`](./skills/no-comments/SKILL.md), which carries out the deletions critic recommends. [`/keel:interrogate`](./skills/interrogate/SKILL.md) does not use critic: it runs Claude adversaries as `general-purpose` agents in their own worktrees, plus the Codex lane.

## principles

twenty-four short skills, one principle each. `lead` indexes them inline and reads that index at task start. the standalone files are there so other skills can reference a principle by name, and so the index can point at the full rule for each.

<details>
<summary>all twenty-four principles</summary>

| principle | group | rule |
|---|---|---|
| [laziness-protocol](./skills/principle-laziness-protocol/SKILL.md) | core | Bias toward deletion and the smallest change that solves the problem. |
| [foundational-thinking](./skills/principle-foundational-thinking/SKILL.md) | core | Apply before writing logic: choosing core types and data structures, sequencing scaffold-vs-feature work, asking what concurrent actors share. Get the data structures right so downstream code becomes obvious. |
| [redesign-from-first-principles](./skills/principle-redesign-from-first-principles/SKILL.md) | core | Redesign as if the requirement had been a foundational assumption from day one, instead of bolting it on. |
| [attack-the-premise](./skills/principle-attack-the-premise/SKILL.md) | core | Apply when two or more fixes that share one premise have failed the same gate. Write the premise down and test it directly before you write another fix that assumes it. |
| [subtract-before-you-add](./skills/principle-subtract-before-you-add/SKILL.md) | core | Remove dead weight, redundant validators, and stub references first, then build on the simpler base. |
| [minimize-reader-load](./skills/principle-minimize-reader-load/SKILL.md) | core | Count layers between question and answer, and hidden state in the reader's head; collapse one-caller wrappers and shrink mutable scope. |
| [outcome-oriented-execution](./skills/principle-outcome-oriented-execution/SKILL.md) | core | Apply during planned rewrites and migrations with explicit phase boundaries. Converge on the target architecture; don't preserve smooth intermediate states with throwaway compatibility code. |
| [experience-first](./skills/principle-experience-first/SKILL.md) | core | Choose user delight over implementation convenience; ship fewer polished features over more rough ones. |
| [exhaust-the-design-space](./skills/principle-exhaust-the-design-space/SKILL.md) | core | Build 2-3 competing prototypes and compare side by side before committing. |
| [build-the-lever](./skills/principle-build-the-lever/SKILL.md) | core | Apply to any non-trivial work, not just bulk work: edits, migrations, analyses, checks. Build the tool that does it or proves it (codemod, script, generator, or a skill your subagents follow) instead of working by hand. The tool is the artifact a reviewer can rerun. |
| [model-the-domain](./skills/principle-model-the-domain/SKILL.md) | architecture | Encode the domain in a structure instead of scattered conditionals. |
| [boundary-discipline](./skills/principle-boundary-discipline/SKILL.md) | architecture | Concentrate guards at system boundaries (CLI, config, network, external APIs); trust internal types and keep business logic in pure functions. |
| [type-system-discipline](./skills/principle-type-system-discipline/SKILL.md) | architecture | Make illegal states unrepresentable, brand semantic primitives, parse external data at boundaries, exhaust variants, derive from authoritative schemas. |
| [make-operations-idempotent](./skills/principle-make-operations-idempotent/SKILL.md) | architecture | Converge to the same end state regardless of partial prior runs. |
| [migrate-callers-then-delete-legacy-apis](./skills/principle-migrate-callers-then-delete-legacy-apis/SKILL.md) | architecture | Migrate callers and delete the old API in the same wave instead of preserving compatibility layers. |
| [separate-before-serializing-shared-state](./skills/principle-separate-before-serializing-shared-state/SKILL.md) | architecture | Eliminate the sharing first; serialize structurally only when one shared writer is a real invariant. |
| [prove-it-works](./skills/principle-prove-it-works/SKILL.md) | verification | Apply after completing a task, before declaring done. Verify against the real artifact (run the feature, read the actual value, inspect the diff), not a proxy, self-report, or 'it compiles'. |
| [fix-root-causes](./skills/principle-fix-root-causes/SKILL.md) | verification | Trace each symptom back to the first place the system went wrong and fix it there. A guard is a fix only when the state it handles is legitimate. |
| [sequence-verifiable-units](./skills/principle-sequence-verifiable-units/SKILL.md) | verification | Apply to multi-step work (sweeps, migrations, runs of similar edits) and to how you stack commits and PRs. Break work into small units that each end in a verifiable state, check each before the next, and order delivery so the sequence proves itself to a reviewer. |
| [test-behavior-not-implementation](./skills/principle-test-behavior-not-implementation/SKILL.md) | verification | Apply when you write, change, or keep a test. Assert what the code's users can observe, so the test fails when that behavior breaks and keeps passing when only the internals change. |
| [explain-the-number](./skills/principle-explain-the-number/SKILL.md) | verification | Apply before you trust, report, or act on a number you measured: a speedup, a regression, a throughput, a latency, or an eval result. Find what limits it, and rule out that it measured something other than the work you think. |
| [guard-the-context-window](./skills/principle-guard-the-context-window/SKILL.md) | delegation | Route bulk to subagents; keep summaries in the main thread, not raw payloads. |
| [never-block-on-the-human](./skills/principle-never-block-on-the-human/SKILL.md) | delegation | Proceed, present the result, let the human course-correct after the fact; reserve confirmation for irreversible actions. |
| [encode-lessons-in-structure](./skills/principle-encode-lessons-in-structure/SKILL.md) | meta | Encode the rule as a lint, metadata flag, runtime check, or script instead of more text. |

</details>

## differences from pstack

keel changes how pstack runs, not what it teaches.

- **Platform.** Cursor's tools become their Claude Code equivalents. The Task tool becomes the Agent tool, Cursor cloud agents become background subagents in worktrees, and pull request operations go through `gh`. cursor-team-kit's slop and control skills become Claude Code's `/simplify`, Bash (tmux for interactive TUIs) and the browser skills, and Cursor's `create-skill` becomes `anthropic-skills:skill-creator`.
- **Names.** `poteto-mode`, `poteto-agent`, Comment Sicko and `setup-pstack` become `lead`, `ponytail`, `critic` and `setup`.
- **Models.** Claude Code has no grok or Gemini. Review panels use Opus, Fable and Sonnet, with Sonnet in the seat that holds Gemini upstream, and `interrogate` adds a Codex lane. Swarm workers and trivial edits default to `opus` at `high`, as pstack's own Claude Code notes map them. Subagent effort uses the Agent tool's `effort` parameter instead of model-slug suffixes, and pstack's fast mode does not carry over.
- **Shape.** The lead is a skill loaded by the main session, because running a session as an agent replaces Claude Code's own instructions. critic is read-only, ponytail keeps memory, and keel adds the git guard and the lead reminder.
- **Removed.** The benny Slack automation pack, the `make-bot-ui` and `poteto-help` skills, Cursor's plugin manifest and the root Agent Plugins manifest, and pstack's logo and illustrations. They are Cursor-only or pstack's own branding. pstack's `docs/harness/` notes on running its Cursor names inside Claude Code are removed too, because keel translates its own text.
- **Not yet ported.** pstack's `statechart` skill, which draws TLA+ models and Lean 4 proofs as charts. It needs a TLA+ toolchain, and Lean 4 for proofs, and pays off only once a project uses formal verification, so [UPSTREAM.md](./UPSTREAM.md) defers it.

[`UPSTREAM.md`](./UPSTREAM.md) has the full translation and rename tables and how to pull future pstack changes.

## the daily cycle

pstack leaves out planning skills on purpose. keel adds five, adapted from Matt Pocock's, and runs them as a daily cycle. you grill the next objective in one session, agents plan and draft a one-screen brief, you say "go", and agents build and verify tickets until the deadline you set. the usual rhythm is an evening session, a night of planning and a day of building, and you choose the hours. nothing merges without you. keel names no tracker, decision store or person: each project binds its own in `.claude/keel-bindings.md`. [the daily cycle](./docs/guide/11-daily-cycle.md) explains it. claude code's plan mode still works alongside it, and the cycle is optional.

## make it yours

`lead` is adapted from poteto-mode and carries much of poteto's style. You may not want exactly that.

when a default changes, a model file written before the change still pins the old default until you run `/keel:setup` again. that run drops the lines for roles keel no longer uses and keeps any other role whose model differs from the default. to drop a pin it does not recognize, delete that role's line or the file first.

type [`/keel:automate-me`](./skills/automate-me/SKILL.md). it mines your recent transcripts, drafts a `<your-name>-mode` skill from how you've actually worked, and routes through keel underneath. you keep keel as the base and end up with your own routing skill alongside `lead`.

models are configurable too. type [`/keel:setup`](./skills/setup/SKILL.md). it checks for the codex cli and writes `${CLAUDE_CONFIG_DIR:-$HOME/.claude}/keel-models.md`, a small file mapping each role (code, judgment, the review panels) to a model. claude code has no always-applied rule outside CLAUDE.md, so every skill that spawns a subagent reads that file itself and falls back to sensible defaults when it is absent. you override only what you want.

pstack's Cursor model rule file does not carry over. Run `/keel:setup` once in Claude Code.

## credits and license

- **pstack** by Lauren Tan ([poteto](https://x.com/poteto)), from [cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack) at commit `8b41f68` (pstack 0.15.51), MIT. keel's skills, playbooks, principles, references, scripts, guide and both agents are adapted from it.
- **Git guardrails** by Matt Pocock, from [mattpocock/skills](https://github.com/mattpocock/skills), MIT. `hooks/git-guard.py` is adapted from it.
- **keel's changes** by [alexnthnz](https://github.com/alexnthnz), MIT.

[`LICENSE`](./LICENSE) keeps Lauren Tan's copyright notice alongside keel's, and [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) reproduces each upstream license. keel is not affiliated with or endorsed by Lauren Tan, Matt Pocock, Cursor or Anthropic.
