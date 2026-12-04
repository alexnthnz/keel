# Cycle conventions

Shared reference for `to-spec`, `to-tickets`, `wayfinder`, `domain-modeling` and the three playbooks of the daily cycle. It names roles and never products. A project's own tools, names and fields live in its bindings file, described under [Bindings](#bindings).

## Roles

- **The tracker** holds the tickets.
- **The operator** is the person the cycle works for. Only the operator makes the calls an agent must not, such as promoting Backlog work or answering a handed-back ticket.
- **The hand-back label** marks a ticket that waits on the operator.
- **The decision store** holds terms, decisions and research facts, each marked agreed or proposed.
- **The document home** holds the cycle's documents.

The bindings file says which tool or place plays each role in a project.

## Operations

Every file in the cycle describes a tracker, document or decision-store step as a verb. The verbs are list tickets, read a ticket's comments, create a ticket, update a ticket (state, assignee, labels, blocked-by links, phase), comment on a ticket, list states, list labels, list phases, create a label, create a project, create a phase, find a document, create a document, update a document, search the decision store and write to the decision store. The bindings file names the tool or command that performs each one, in its `Reached through` lines and its `Operations` line.

## States

At the start of a run, read the tracker's real states and map them by meaning to these roles, using the bindings' `States` line.

| Role | Meaning |
|---|---|
| Backlog | The ticket is not ready, and nobody builds it. |
| Ready | The ticket is complete and unclaimed. |
| In Progress | Claimed. A builder is working on it. |
| In QA | A verified PR exists and waits for the operator. |
| Done | The PR has landed. |
| Closed without work | Canceled or a duplicate. The ticket will not be built. |

If a state that a mapping needs is missing, report that to the lead and stop. Never create states.

Backlog is promoted only by the operator, and never automatically. A Backlog ticket moves to Ready only through the operator's "Go" on a brief that lists `promote <id> from Backlog`. The night run lists a ticket that way when its plan matches the ticket, or when the operator named the ticket at the evening session.

## Classification

Classification is optional. Use it only when the bindings name it.

**Area.** When the bindings' `Area` line names a field, every ticket carries exactly one of its values. `to-tickets` picks the value whose description best matches the slice's area. When the pick is unclear, it lists the pick as an assumption in the brief. When the line says `none`, tickets carry no area.

**Phase.** When the bindings' `Phase` line names a field, the current phase is the earliest phase that is not complete, found as that line describes. When the project has phases, each new ticket gets the current one. When it has none, the ticket gets none, and the brief notes that.

## The hand-back label

The hand-back label marks a ticket handed back after two fix rounds, or one that holds a question only the operator can answer. Its name is the bindings' `Hand-back label` line. The lead adds it to a ticket, and a builder never does. The lead creates it once, on the operator's go. If it is missing from the tracker, leave the ticket In Progress and write one comment, `needs the operator: <reason>`, in place of the label and of the step's own comment, with what failed or the question as the reason. That comment stands in for the label until a later `fix rounds reset by the operator` comment. Every step that reads the label treats such a ticket as carrying it. No subagent ever asks a person.

## Documents

Documents belong to the project, or to the Initiative when there is no project, and never to a single ticket. The bindings' `Document home` section says where they live and how to find, create and update them.

| Title | Written by | Holds |
|---|---|---|
| `Spec: <objective>` | `to-spec` | The one-page spec for a Feature or Initiative objective. |
| `Chart: <initiative>` | `wayfinder` | The open-decision chart for an Initiative. |
| `Discovered work: <project>` | the lead | Findings that surfaced during a run and belong to no ticket. One document per project, appended to. |

## The claim rule

Before work starts on a ticket, set its state to In Progress and its assignee. Skip every ticket that is already In Progress or already has an assignee. Claim first, then spawn the builder, so two lanes never take the same ticket.

## Blocking

Order uses the tracker's own blocked-by relation, named by the bindings' `Blocked-by relation` line. Never set a parent link. One slice is one ticket, and one ticket is one PR.

The tracker's blocked-by data can go stale during a run. If a ticket looks blocked by a ticket that is already Done, or looks free while its blocker is open, trust the PR state, and track blocking in `keel-store` for the rest of the run.

## The two-layer contract

A ticket has two layers.

**The durable ticket** stays true for days. It holds the outcome, the link to the spec, current and desired behaviour, interfaces and data shape, pass predicates that fail at the base commit, what is out of scope, and the verification surface. It holds no file paths. `to-tickets` writes it.

**The kickoff** is written by the lead when it dispatches the builder, and ends with the run. It adds the following.

- File paths, found by reading the code at dispatch time.
- The base branch.
- The merge policy. Stop at verified and never merge.
- The fix cap. Do the one assigned fix and report. The kickoff says how many of the two fix rounds remain. The lead counts the rounds and adds the hand-back label when the second one fails, and the builder does neither. Every fix round gets a ticket comment `fix round n of 2: <reason>`, written by the lead. The count is read from those comments, so it survives a restart.
- The build deadline. Once it has passed, the builder finishes the commit it is on, pushes it and reports what is left.
- The discovered-work rule. Report anything found outside the ticket to the lead, which appends it to the discovered-work document. Never open a PR for it.
- A note that tracker writes on this project (claim, state moves, comments) count as part of the run, so `worker.md`'s stop before "a message to someone outside the run" does not apply to them.

## Comment markers

Later steps parse these ticket comments, so write them exactly. The lead writes each one.

| Comment | Written when | Effect |
|---|---|---|
| `fix round n of 2: <reason>` | A fix round starts, whether a critic found a problem or the operator failed a PR at QA. Include the PR link and its branch name. | The count of these comments is the number of rounds used. |
| `fix rounds reset by the operator: <answer>` | The operator answers a handed-back ticket at the evening session. | The count starts again. Only rounds written after the latest reset count. |
| `released at evening session: <reason>` | The evening session frees a ticket that the day build left In Progress, or marks one that the day build never started and that links no `Spec:` document. Include its PR link or branch name when there is one. | The ticket is Ready and unassigned, the next night run carries it over, and the next day build reuses its branch. It is not a fix round. |
| `needs the operator: <reason>` | The lead hands a ticket back and the hand-back label is missing from the tracker. | The ticket counts as carrying the hand-back label, until a later reset comment. |

## Hours and night runs

The cycle has no fixed hours. Evening session, Night plan, morning brief and Day build name roles in the cycle, and "the day" means one Day build. The operator chooses the hours each time, by opening the Evening session, by saying "Go", and by setting the build deadline.

Each night run has one name, `night-<YYYY-MM-DD>-<HHMM>`, taken from the local date and the 24-hour local time at which the Evening session starts it. The background session carries that name, and so does the run's decision log, `night-<YYYY-MM-DD>-<HHMM>.tsv`. Two runs on one date never share a session or a log. The Day build that follows the operator's "Go" uses the same session and the same log.

The last run is the one whose log has the latest `ts` in its first row after the header. Do not pick it by file name or by file time. Older logs carry other names, and a log is appended to for as long as its Day build runs.

A project has one run at a time. The Evening session starts a new run only when the last one has stopped, as step 3 of `playbooks/evening-session.md` defines it. A fresh session that takes over a dead run's Day build writes a `day build taken over` row into that run's log before it creates or claims anything, so the Evening session knows that the run still works.

The operator sets one build deadline for each run, at the Evening session. It is when the operator will next review. After it, the Day build dispatches no builder and moves no ticket, and each builder finishes only the commit it is on. Write it as the local date and time with the UTC offset in force at that moment, followed by the same moment in epoch seconds, such as `2026-03-14 18:00 +0100 (epoch 1773507600)`. People read the first part. Every comparison uses the epoch, against `date +%s`. Night plan writes the deadline into the decision log as a row whose decision cell is `build deadline: <deadline>`. Each change is a new row, so the last such row is the deadline. The build window is the time the build has before the deadline.

Only the operator sets or changes the deadline, in the Evening session or in a reply to the brief, and no agent ever chooses one. Each time the operator gives one, work out its epoch seconds, print that epoch back as a local time with `date`, and show the operator the printed line. A time given without a date means its next occurrence, and the printed line shows which date that is. The operator's confirmation accepts the deadline, and so does a "Go" on a brief that shows that line. Do not accept a deadline that is not in the future.

Later steps find these rows by their decision cell: the session name in the first row after the header, `build deadline: <deadline>`, `day build taken over` and `day build stopped`.

## Reading from the tracker

List operations return one page at a time. Read every page, following the continuation the tool returns until it reports no more.

## Writing to the tracker

Check for an existing ticket or document with the same title before creating one. Send markdown with real newlines. Put long agent-only detail in an `Agent notes` section at the end of the description, collapsed where the tracker supports that.

## Bindings

A project's specifics live in one committed file in the target repo, `.claude/keel-bindings.md`. keel ships this contract and a blank template, and no example for any vendor.

**Read the file before any tracker, document home or decision-store work.** Every playbook and skill of the cycle opens that way, and takes every tool name, state name, label and scope from it.

**When the file is missing** and the operator is present, write it by the procedure below. In an unattended run, stop and report that it is missing. Never guess a binding.

**When a line is missing or still holds its placeholder**, treat it the same way. Fill it with the operator by the procedure below, or in an unattended run stop and report which line is missing. `Area` and `Phase` are the exception, because a missing line there means none.

### Binding a project

1. Discover which tracker and decision-store tools the session has, whether as tools or as commands. List them for the operator.
2. Read the tracker's real states, labels, phases and blocked-by relation types, and the places a document can live.
3. Propose the mapping, one line for each field of the template, with your pick and the evidence for it.
4. Let the operator confirm or change each line.
5. Write the file at `.claude/keel-bindings.md` from the template below, and tell the operator it is ready to commit.

### Template

```markdown
# keel bindings

## Operator
- Name: <who the cycle works for>
- Hand-back label: <label or tag name, default needs-operator>

## Tracker
- Reached through: <the tools or CLI agents use>
- Team and project: <where the tickets live>
- States: Backlog = <state>, Ready = <state>, In Progress = <state>, In QA = <state>, Done = <state>, closed without work = <states>
- Blocked-by relation: <the relation or link type>
- Area: <the field that classifies a ticket, or none>
- Phase: <the field that holds the current phase and how to find it, or none>
- Operations: <one line for each operation whose tool call is not obvious>

## Document home
- Where: <tracker documents, a wiki, or a folder in the repo>
- Find, create, update: <how>

## Decision store
- Reached through: <tools, CLI, or files in the repo>
- Scopes: terms and research facts at <where>, decisions at <where>
- Search and write: <how>
```
