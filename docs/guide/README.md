# The keel guide

> **Adapted from pstack's guide** by Lauren Tan ([poteto](https://x.com/poteto)), MIT. The teaching is hers, apart from material pstack itself credits to others (see [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md)); keel changed the tool names and install steps for Claude Code.
> Claude Code namespaces plugin skills, so each `/name` in this guide runs as `/keel:name`, for example `/keel:lead`. [Set up keel](./01-setup.md) covers the install.

keel works best when you stop micromanaging the agent. You describe what you want and how you'll know it's done. `/lead` picks the playbook, runs the other skills as the steps need them, and shows you the evidence. This guide teaches that habit with realistic prompts.

Here's what you'll learn:

1. [Set up keel](./01-setup.md). Install the plugin and pick your models.
2. [Route work through `/lead`](./02-lead.md). Give it a goal and watch it pick a playbook.
3. [Understand the code](./03-understand.md). A read-only investigation, then `/how`, `/why`, `/teach`, and `/recall` before you edit anything.
4. [Design the change](./04-design.md). `/architect`, `/arena`, `/swarm`, `/interrogate`, prototypes, and plans before code locks in a shape.
5. [Build and clean the change](./05-build-and-clean.md). The build playbooks, `/tdd`, `/unslop`, and `/no-comments`.
6. [Verify and ship](./06-verify-and-ship.md). Prove behavior on the real app, formally verify what tests rarely reach, vet numbers with `/benchmark-checklist`, then open a focused PR and drive it to merged.
7. [Run work while you sleep](./07-overnight.md). Trust before loops, an overnight contract, a decision log you can audit, and background sessions and automations that scale past one agent.
8. [Steer with principle names](./08-principles.md). The 24 names that redirect an agent mid-task.
9. [Make it yours](./09-make-it-yours.md). Your own mode, `/correct` for repeated mistakes, and how to test a skill change.
10. [Recipes and pitfalls](./10-recipes-and-pitfalls.md). Prompts to copy and mistakes to skip.
11. [The daily cycle](./11-daily-cycle.md). Plan at night and build by day, or choose your own hours, and land what is verified in one session.

Read the pages in order the first time. After that, each page stands alone.

## If you only remember one thing

Give the agent a goal and a way to check it, in your own words:

```text
/lead the export writes duplicate rows when a retry lands mid-run. repro first, then fix and verify.
```

You don't need to name a playbook or list skills. "repro first" and a checkable outcome are all the routing signal `/lead` needs. It matches the Bug fix playbook, copies the steps into a todo list, and calls the right skills as each step fires.

Next: [Set up keel](./01-setup.md).
