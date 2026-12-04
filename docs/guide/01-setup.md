# Set up keel

In this page you install the plugin, pick which models keel uses, and run your first task. Once the tools below are on your machine, setup is one command plus a short conversation.

## Before you install

keel needs these tools on your machine:

- Claude Code and `git`.
- The GitHub CLI `gh`, signed in. Opening, babysitting, and shipping a PR all go through it.
- `python3`, which runs keel's git guard before each Bash command.
- `bun`, which runs the playbook scripts, such as the PR watcher that Babysit and Shipping use.

Two more are optional. The OpenAI Codex CLI adds a cross-vendor reviewer to `/interrogate`, as [Pick your models](#pick-your-models) explains. `tmux` lets agents drive interactive terminal apps.

This guide covers Claude Code. keel also runs in Codex, and the [README](../../README.md#codex) has the Codex install commands and sandbox notes.

## Install the plugin

Add the repository as a plugin marketplace and install keel from it:

```bash
claude plugin marketplace add alexnthnz/keel
claude plugin install keel@keel
```

To try keel for one session without installing, clone the repository and start Claude Code with the plugin directory:

```bash
git clone https://github.com/alexnthnz/keel
claude --plugin-dir ./keel
```

`/plugin` inside Claude Code lists keel once it is loaded. Every keel skill runs as `/keel:<name>`.

Claude Code leaves auto-update off for third-party marketplaces, so keel stays on the version you installed. To update by hand, run `claude plugin update keel@keel`, then restart Claude Code. To turn auto-update on, run `/plugin`, open the **Marketplaces** tab, select `keel`, and choose **Enable auto-update**.

The plugin also installs two hooks. A git guard reads each Bash command an agent runs and blocks the ones that destroy work, such as a force-push, `git reset --hard` and `git clean -f`. It allows `--force-with-lease` onto a named branch that is not protected. The guard checks the command text and is not a sandbox, so turn on branch protection in your forge too. The second hook adds one line to every prompt, so a new task that needs rigor loads `/lead` without you typing it. Set `KEEL_REMINDER=off` to silence that line. The [README](../../README.md#install) lists everything the guard blocks.

## Pick your models

Run:

```text
/keel:setup
```

[`/keel:setup`](../../skills/setup/SKILL.md) checks whether the OpenAI Codex CLI is installed, shows you each role (code delegates, judgment, the review panels) with its model alias (`opus`, `sonnet`, `haiku`, or `fable`), and asks what you want. Answer the questions. It writes `${CLAUDE_CONFIG_DIR:-$HOME/.claude}/keel-models.md`, a small file every keel skill reads before it spawns a subagent.

By default, code, prose, and judgment run on your session's model, and the review panels and swarm workers run at `high`. No role runs above `xhigh`. Outside a review panel, Fable runs only when you name it for a task or after two runs of the same brief on the role's model fail their check.

You only override what you care about. A role with no line in the file keeps the skill's default. To restore a default, delete that role's line. A rerun of `/keel:setup` keeps any role whose model differs from the default. When a default changes, a file written before the change still pins the old default, so delete those role lines, or delete the file, then run `/keel:setup` again.

You might be wondering how to keep the model you picked for the session. Set a role to `inherit` and keel omits the subagent `model` field, so the subagent inherits your parent model. `inherit-parent` and `auto` mean the same thing. When the Codex CLI is installed, the `interrogate reviewers` panel also gets a `codex` entry, a cross-vendor reviewer that runs from Bash rather than as a subagent. For a panel role the value is a list, and one subagent runs per entry, so the list length sets the panel size. Setup also configures `swarm workers`, the default model for every `/swarm` worker unless a race names a model for each arm.

## Accept the verification offers, or don't

At the end of setup, `/setup` looks for a way to prove app behavior in your project, either a `verify-*` skill or an existing harness. If it finds neither, it offers once to generate one with [`/create-verification-skill`](../../skills/create-verification-skill/SKILL.md).

Say yes and it writes `.claude/skills/verify-<app>/`, a project-local skill that teaches agents to drive your app the way a user does. It proves the skill works once before handing it over. Say no and setup moves on. You can run `/create-verification-skill` yourself any time. [Verify and ship](./06-verify-and-ship.md#create-a-project-verification-skill) covers it in depth.

If you're new to keel, say yes. An agent that can check its own work keeps going until the check passes. An agent that can't hands every result back to you to check by hand. Of everything in this guide, the verification skill pays off the most.

Then setup offers once to generate a formal verification skill with [`/create-formal-verification-skill`](../../skills/create-formal-verification-skill/SKILL.md), unless the project already has one. Tests check the cases someone thought to write. A formal verification skill checks one key property of your code, such as "a job never runs twice at once", in every case within a stated scope. Say yes when your code has concurrency, retries, a state machine, or a parser, where a bug is costly and tests rarely reach the case that breaks. Otherwise say no, and run it later if that changes. [Verify and ship](./06-verify-and-ship.md#prove-a-property-with-a-formal-verification-skill) covers it.

keel skills read the model file each time they spawn a subagent, so the new choices apply right away.

## Keep the cost in check

keel spends extra tokens on subagents and review panels. That's the price of the rigor. To spend fewer:

- Rerun `/keel:setup` and pick cheaper models. A strong model in the main session with cheaper, faster models such as `sonnet` or `haiku` in the code roles is a good split.
- Shorten a panel list. Each entry runs one subagent.
- Save `/lead` for work that needs rigor. A small, obvious edit doesn't.

## Run your first task

Pick something real but small, and describe it the way you'd describe it to a colleague:

```text
/lead add a --json flag to this command. text output stays byte-identical. verify both.
```

Watch the todo list. Its first items are the matched playbook's steps copied in, the Feature playbook for this prompt.

From here you can type normal follow-ups. `/lead` is sticky. It stays on for the conversation until you opt out by saying so.

Everyday work needs no more setup. The [daily cycle](./11-daily-cycle.md#what-the-cycle-needs) needs one more file in each project, `.claude/keel-bindings.md`, and the first evening session writes it with you.

Next: [Route work through `/lead`](./02-lead.md).
