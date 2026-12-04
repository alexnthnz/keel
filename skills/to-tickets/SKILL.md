---
name: to-tickets
description: "Break a spec or objective into one-PR tickets in the project's tracker as tracer-bullet slices with blocking links, with the whole plan sized to the build window. Draft mode writes nothing; create mode runs only after the operator says Go."
disable-model-invocation: true
---

# To Tickets

> Adapted from `to-tickets` and `triage/AGENT-BRIEF.md` in [mattpocock/skills](https://github.com/mattpocock/skills) (MIT, commit `6f7f783`). Local edits: one tracker named by a bindings file, two modes, one ticket per PR with no sub-tickets, a plan sized to the build window, a numbered preview before any write, and a ticket body built from the agent brief with no file paths. See [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md).

Break an objective into **tickets**: tracer-bullet vertical slices, each with the tickets that block it. One slice is one ticket and one ticket is one PR. Cycle conventions are in [`../lead/conventions.md`](../lead/conventions.md). Read `.claude/keel-bindings.md` first, as that file says, and take every tool name, state, label and relation from it, including the calls its `Operations` line spells out.

## Modes

- **Draft.** For the night run and any run without the operator. Do every step up to the numbered list. Write nothing to the tracker. Return the list.
- **Create.** Runs only after the operator says "Go" to a list you showed. Create exactly what the list said.

Without a clear mode, use draft.

## Process

### 1. Gather context

When the bindings' `Area` line names a field, list its values. For each slice, choose the value whose description best matches the slice's area. Put every unclear pick in the assumptions. When the bindings' `Phase` line names a field, list the project's phases and find the current one as `conventions.md` says.

Read the spec document (`Spec: <objective>`) from the document home, or the objective itself for Quick work with no spec. If a Feature or Initiative has no `Spec:` document, stop and report it. Do not create tickets with a dead link. List the tickets already in the project, every page, so the plan reuses or edits a matching ticket instead of duplicating it.

### 2. Explore and prefactor

Read the code the work touches. Look for a change that makes the real one easy ("make the change easy, then make the easy change") and put it first.

### 3. Draft vertical slices

- Each slice cuts a narrow but complete path through every layer: vertical, not one layer.
- A finished slice is demoable or verifiable on its own and fits one PR.
- Size the whole plan to the build window, which is the time the build has before its deadline, as `conventions.md` says. The plan holds five slices at most for a window of eight hours or more, and in proportion for a shorter one, rounded down and never less than one. Within that limit, start at 3 to 5 slices for eight hours. When nobody names a window, size the plan as for eight hours. When the caller says how many slices the plan already holds, draft only what is left. These numbers are a guess to tune: the review at the next Evening session shows whether they were right.
- Prefactoring goes first.
- Give each slice its blocking edges. Use the blocked-by relation only for a real gate: the blocked ticket cannot be built or verified without the other.
- Quick work is one ticket and no spec.

**Wide refactors** are the exception to vertical slicing: one mechanical change that fans across the whole codebase. Follow **principle-migrate-callers-then-delete-legacy-apis**: migrate the callers and delete the legacy API in one wave. Use expand and contract (add the new form, migrate callers in batches, delete the old form) only when callers cannot change in one deploy. The ticket then states that reason.

### 4. Show the list

Present a numbered list. For each slice:

- **Title**
- **Outcome**: one line
- **Blocked by**: slice numbers, or none
- **Area**: the area value, only when the bindings name an area field

When an existing ticket is bigger than one slice, narrow it to one slice and list the rest as new slices. A matched ticket that sits in Backlog is marked `promote <id> from Backlog`: it moves to Ready only if the operator approves the list. Then the counts: new tickets, narrowed or otherwise edited tickets, promotions from Backlog, and the size of the backlog afterwards. The counts show every narrowing. In draft mode, stop here and return it. In create mode, wait for "Go". Revise on any answer other than "Go". Only the lead shows the list and waits for "Go". A subagent runs create mode only when the approved list is pasted into its kickoff, and it creates exactly that list.

### 5. Create

Only after "Go". Create tickets in dependency order, so each blocker has its identifier before the ticket it blocks.

- Read the tracker's states and find Ready by the mapping in `conventions.md`. If it is missing, report that and stop.
- Create each ticket in the project, in the Ready state, with the relation named by the bindings' `Blocked-by relation` line set to the blocker identifiers. Also set the area value when the bindings name an area field and, when the project has phases, the current phase, as `conventions.md` says. On an existing ticket, add the area value to its labels and never replace them.
- Never set a parent link. Never apply the hand-back label.
- Edit a matching existing ticket instead of creating a duplicate. Bring its body to the form under [Ticket body](#ticket-body), with pass predicates that fail at the base commit. Editing does not change an existing ticket's state. After "Go", move exactly the tickets the list marked `promote <id> from Backlog` to Ready, and no other Backlog ticket.
- Do not close or modify any other ticket.

Report the identifiers and the blocking edges you set.

## Ticket body

The body stays true for days while the code changes. Describe interfaces, types and behaviour. Leave out file paths, line numbers and the current code structure. Paths belong to the lead's kickoff.

```markdown
**Outcome:** one line.

**Spec:** link to the `Spec: <objective>` document.

**Current behaviour:** what happens now, or the status quo this builds on.

**Desired behaviour:** what happens after, including edge cases and errors.

**Interfaces and data shape:** the types, signatures, config or schema that change, and why.

**Pass predicates**
- [ ] Each checkable, and each failing at the base commit. Run it before you write it.

**Out of scope**
- Adjacent work this ticket must not touch.

**Verification surface:** where and how the builder proves it, and the scenario.
```

A prototype snippet that states a decision better than prose may go in the interfaces section. Say that it came from a prototype.

## Reply

The numbered list and counts, then the assumptions you made. In create mode, the identifiers instead of the list.
