# The daily cycle

keel can run planning and building as a daily cycle. You spend one session deciding, agents plan while you are away, and agents build until a deadline you set. The usual rhythm is an evening session, a night of planning and a day of building, and the names come from it. You choose the hours. This chapter explains how the cycle works and why it is shaped that way. It also gives the prompts that [start each part of the cycle](#starting-each-part-of-the-cycle) and that [run keel without it](#running-keel-without-the-cycle). For more prompts to copy, see [Recipes and pitfalls](./10-recipes-and-pitfalls.md).

The cycle is optional. Bug fixes, quick changes and investigations still go straight through [`/lead`](./02-lead.md) to a playbook. The cycle is for objectives that need a plan.

## The four shifts

| Shift | When | Who | What happens |
|---|---|---|---|
| Evening | When you open the session | You and the lead | You QA the PRs that the last build verified and land them. You pick the next objective, answer the product questions about it, and set the build deadline. |
| Night | Right after the evening session | Agents alone | Agents research, design and prototype. They write the spec and draft a slice plan sized to the build window. They create no tickets. |
| Morning | When you read the brief | You | You read a one-screen brief and answer "Go". The lead then creates the tickets. |
| Day | From your "Go" to the build deadline | Agents | Agents build each ticket and verify the work. They leave verified PRs for the next evening session. |

The shifts repeat. The evening session reads what the day produced and feeds the next night. The evening session starts when you open it, and it stops once the night run has started or you end it. The day build stops at the build deadline, or earlier once its queue is empty and every PR it started is verified or handed back.

## Choosing the hours

The shift names describe the usual rhythm, not the clock. Each shift starts from something you do, so you choose the hours every time you start a cycle.

- **Planning starts when the evening session ends.** Open that session at any hour. It starts the night run as its last step.
- **Building starts at your "Go".** The brief waits until you read it.
- **Building stops at the build deadline.** The evening session asks when you will next review. It proposes a deadline, such as `2026-03-14 18:00 +0100`, and you confirm it. There is no default. The night run sizes the slice plan to the time it has before the deadline, starting at three to five slices for eight hours or more. A "Go" that comes after the deadline creates nothing: the lead waits for a new deadline and a new "Go". You can also change the deadline in your reply to the brief. The lead then shows the brief again with the new deadline and waits for your "Go". After the deadline the lead starts nothing and moves no ticket, and a builder finishes only the commit it is on.

A cycle can be an evening, a night and a day. It can also be a session in the morning and a build that ends the same afternoon. A project has one run at a time, so open the next evening session at the deadline or later, when the build has stopped. Each night run is named after the date and time it starts, so two cycles on one date keep separate sessions and logs.

## Where you are in the loop

You touch the cycle at three points, and nowhere else.

1. **The evening session.** You decide what lands, what goes back for a fix, and what the next objective is. This is the only time agents ask you questions.
2. **The morning "Go".** You read the brief and approve the ticket list. Before you say it, the night run creates no ticket, adds no label and changes no state. It writes nothing to the tracker except the `Spec:` and `Chart:` documents. Only "Go" starts Day build. Any other reply, including a "Go" that asks for a change, changes the plan and creates nothing. The night session revises the list, saves the revision in its decision log, shows the brief again and waits. A reply that replaces the objective waits for the evening session.
3. **Promotion.** Backlog tickets are never promoted automatically. Only your Go on a morning brief that lists `promote <id> from Backlog` moves those tickets to Ready. The brief lists a ticket that way when the night's plan matches it, or when you named it in the evening session. A Ready ticket that someone made by hand is built only when you name it in the evening session. The night run then drafts it as a slice, and the ticket keeps its state.

Everything between those points runs without you. Agents that need a human decision during the night or the day do not ask. The night run applies the recommended answer and lists it as an assumption in the brief. During the day, the lead puts the hand-back label on a ticket whose second fix round fails, and you see it at the next evening session. The lead also puts the label on a ticket whose builder stops on a block that no agent can clear, such as missing access, a cost, or a product call that the ticket and its spec leave open.

## The three playbooks

Three [playbooks](../../skills/lead/playbooks/) run the cycle, one each for the evening, the night and the day. The morning has none, because your "Go" starts Day build in the night session. The lead reads each playbook and follows its steps.

**[Evening session](../../skills/lead/playbooks/evening-session.md).** The lead lists the day's verified PRs and each verifier's verdict as `ketchup` action items: land, fix, or hand back. It lands the passes you approve with the [Shipping](../../skills/lead/playbooks/shipping.md) playbook. A PR that fails your QA counts as a fix round. Its ticket goes back to Ready, unassigned, unless two rounds are already recorded. In that case the ticket gets the hand-back label instead. The lead also shows the tickets that carry the hand-back label, and you reshape each one, answer its question or drop it. An answer sends the ticket back to Ready with a fresh two fix rounds, and a dropped ticket is closed without work. Once the day build has stopped, the lead also releases any ticket it left In Progress with nobody working on it, such as one the build deadline cut off or one whose session died. Only tickets listed in the last day build's decision log are released, so a ticket you claimed by hand stays as it is. The ticket goes back to Ready and unassigned, so the next day build reuses its branch. The lead reads the last run's `night-*.tsv` log under `keel-store` for the repo, which is the one that started latest, and treats the day build as stopped when it holds a `day build stopped` row or the session is no longer listed. When a fresh session took the build over, only a `day build stopped` row written after the takeover counts. If the day build is still working, the lead leaves those tickets alone and checks again just before it starts the night run. A project has one run at a time, so the lead starts no new night run while the last run still builds or still waits for your "Go". You then come back later, or you tell the lead to stop that session. With no decision log, it releases nothing. The lead then shows the project's `Discovered work` document, where you promote items into the next objective or drop them. You then name the next objective, and you may name existing tickets to build with it. The lead proposes a mode and you confirm it. It grills the decisions and starts the night run with `claude --bg`.

**[Night plan](../../skills/lead/playbooks/night-plan.md).** A background lead session runs with nobody present and keeps its decision log at `night-<YYYY-MM-DD>-<HHMM>.tsv` under `keel-store`. It researches with `Explore` subagents and writes facts to the decision store. It designs the change and prototypes the technical choices. For an Initiative it charts the open decisions. It writes the spec, drafts the slice plan, and ends with the morning brief. It creates no tickets.

**[Day build](../../skills/lead/playbooks/day-build.md).** After your "Go", the lead creates the tickets. It then runs the [Autopilot-stack](../../skills/lead/playbooks/autopilot-stack.md) playbook over the brief's tickets that are Ready and not blocked. Those include the carried-over tickets, which [Night plan](../../skills/lead/playbooks/night-plan.md) step 6 defines. Carried-over tickets count toward the day's size, which is five slices at most while that guess is being tuned, so a full day gets no new slices. When the day stops, at the build deadline or earlier, the lead writes a `day build stopped` row into the night run's decision log. The lead leaves any other Ready ticket alone and names it in the reply. Each ticket gets its own `keel:ponytail` builder in its own worktree, and the lead claims it first. A claim sets the ticket to In Progress with an assignee. The lead skips any ticket that is already In Progress or assigned, so two lanes never take the same ticket. One batched `keel:critic` pass reviews all of the day's PRs together. A verified PR moves its ticket to In QA. Nothing merges.

### Overrides the day build applies

Autopilot-stack and the playbooks under it were written for a different setting, so the day build changes some of their rules. Each builder's kickoff states six overrides in so many words. `worker.md` says that "the bar in your kickoff is the whole bar", and that is what makes an override work without editing the original file.

- **Stop at verified.** A builder opens its PR ready, babysits it to green and stops. It never merges.
- **Discovered work goes to the lead.** A builder never opens a PR for something it finds outside its ticket, and never fixes it. It reports the finding, and the lead alone appends it to the discovered-work document. You decide in the evening whether it becomes a ticket.
- **Two fix rounds, then a hand-back.** A ticket gets at most two fix rounds. A builder does its one assigned fix and reports. The lead counts the rounds. When the second one fails re-review, the lead adds the hand-back label, leaves the ticket In Progress and takes it off the queue.
- **Tracker writes are part of the run.** Claiming a ticket, moving its state and commenting are not messages to someone outside the run.
- **The ticket is the whole job.** A builder works to the ticket's pass predicates and its out-of-scope list, and to nothing else.
- **Stop at the deadline.** A builder checks the time before each commit and each wait, and lets no wait run past the deadline. Once the build deadline has passed, it finishes the commit it is on, pushes it and reports what is left.

The lead also changes two rules on its own side. The queue comes from the tracker, not from GitHub, and one critic pass covers every PR instead of one verifier swarm per PR.

## Ticket states and comments

Every tracker names its states differently, so the cycle works in six state roles. The [bindings file](#what-the-cycle-needs) maps your tracker's states to them.

| State | Meaning | What moves a ticket into it |
|---|---|---|
| Backlog | The ticket is not ready, and nobody builds it. | Nothing in the cycle. Only your approval moves a ticket out. |
| Ready | The ticket is complete and unclaimed. | Your "Go", which creates the new tickets and moves the approved promotions. In the evening session, a failed QA with a fix round left, your answer to a handed-back ticket, or a release. |
| In Progress | The ticket is claimed, and a builder is working on it. | The day build's claim, before it starts the builder. In the evening session, a PR you fail after both fix rounds are used. |
| In QA | A verified PR waits for you. | The day build, once the ticket's pass predicates pass at the PR's current head and its CI is green. |
| Done | The PR has landed. | The evening session, after it lands the PR. |
| Closed without work | The ticket is canceled or a duplicate. | The evening session, when you drop a ticket. |

No agent creates a state. If your tracker lacks one that the mapping needs, the run reports that and stops.

The lead writes four comments on tickets. Later steps parse them, so leave them as they are.

| Comment | The lead writes it when | Effect |
|---|---|---|
| `fix round n of 2: <reason>` | A fix round starts, after a critic finding or after you fail a PR at QA. | The number of these comments is the number of rounds used. |
| `fix rounds reset by the operator: <answer>` | You answer a handed-back ticket in the evening session. | The count starts again. Only rounds written after it count. |
| `released at evening session: <reason>` | The evening session frees a ticket that the day build left In Progress, or marks one that it never started and that has no spec. | The ticket is Ready and unassigned, and the next night run carries it over. A release is not a fix round. |
| `needs the operator: <reason>` | The lead hands a ticket back and the hand-back label is missing from your tracker. | The ticket counts as carrying the label, until your answer resets it. |

The hand-back label marks a ticket that waits on you. The lead creates the label once, on your go. If the label is missing from the tracker, the ticket stays In Progress and gets the `needs the operator` comment. That comment stands in for the label, so the evening session shows you the ticket and does not release it.

## Choosing a mode

When you name an objective in the evening session, the lead proposes one of three modes and you confirm it. The test is how many agent sessions it takes to hold the whole objective.

| Mode | Test | What the night produces |
|---|---|---|
| Quick | One small change, one ticket. | One ticket in the brief, with no spec. |
| Feature | One session can hold it, and it needs several tickets. | A one-page spec and a slice plan sized to the build window. |
| Initiative | It takes more than one session, or the route is unclear. | A chart of open decisions, resolved research items, and a spec once the chart clears. |

## The five planning skills

keel adapts five planning skills from [Matt Pocock's skills](https://github.com/mattpocock/skills). The playbooks call them at fixed points. You can also run each one yourself.

- **[`/keel:grilling`](../../skills/grilling/SKILL.md)** interviews you in rounds. Each question comes with a recommended answer, so you can approve a round quickly. It runs in the evening session, and it never runs overnight.
- **[`/keel:domain-modeling`](../../skills/domain-modeling/SKILL.md)** records confirmed terms and decisions in the project's decision store, so the night run starts from what you settled.
- **[`/keel:wayfinder`](../../skills/wayfinder/SKILL.md)** charts an Initiative's open decisions in one document. Research items resolve overnight. Questions for you wait for the evening.
- **[`/keel:to-spec`](../../skills/to-spec/SKILL.md)** writes the one-page spec: the outcome, what is out of scope, the pass predicates that fail on today's trunk, and where to verify.
- **[`/keel:to-tickets`](../../skills/to-tickets/SKILL.md)** splits the spec into slices and sizes the whole plan to the build window, starting at three to five slices for eight hours or more. Each slice is one ticket and one PR, and no ticket has a parent. It drafts at night and creates tickets only after your "Go".

## Starting each part of the cycle

Start every session from the target repo, the repo that the tickets change.

- **The evening session.** At any hour, open Claude Code and type `/keel:lead evening session for <project>`, with the tracker project's name. The lead runs the Evening session playbook, and it asks you for the build deadline before it starts the night run. Asking the lead to plan something overnight, for example "plan the export feature overnight", also starts an evening session. So does asking it to start the daily cycle, for example "start the daily cycle for the export feature".
- **The night run.** You do not start it yourself. The evening session starts it as its last step, in a background session named `night-<YYYY-MM-DD>-<HHMM>` after the local date and time it starts, and gives you the two morning commands.
- **The morning.** Read the brief with `claude logs night-<YYYY-MM-DD>-<HHMM>`. Open the session with `claude attach night-<YYYY-MM-DD>-<HHMM>` and type "Go". That session then runs Day build.
- **A day build after the night session is gone.** Open a new lead session and give it the decision log path from the brief, for example `/keel:lead day build for <project> from the decision log at <path>. Go.` It reads the saved list from that log, and it writes a `day build taken over` row there, so the next evening session waits for this build.
- **A night run that died before its brief.** Night plan has no restart step. Reopen the evening session with `claude --resume`, which lists past sessions, and ask the lead to start a new night run. The new run is named after the time it starts, so use that name in the morning commands. The new run updates any `Spec:` or `Chart:` document the first run wrote instead of creating a second one.
- **Stopping a session.** `claude stop` takes the session id, not its name, and `claude agents` lists the ids. A stopped session keeps its conversation, and `claude attach <id>` resumes it. `claude attach` and `claude logs` also accept part of the session name.

## Running keel without the cycle

Everything in keel also runs by hand, in the session you are in. Only an objective for the cycle gets a [mode proposal](#choosing-a-mode), and any other request goes straight to its playbook. When the lead cannot tell which you mean, it runs the work by hand. If that work looks Initiative-sized, it also mentions the cycle in one line.

To ask for work now, end the request with "now, in this session":

```text
/keel:lead add a --json flag to this command, now, in this session
```

Initiative-sized work that you run by hand goes to [`/keel:figure-it-out`](../../skills/figure-it-out/SKILL.md), which designs the run's phases and keeps a decision log. For a plan of small PRs that you approve before anything is built, ask for the [Multi-phase plan](../../skills/lead/playbooks/multi-phase-plan.md) playbook. It writes a plan file and stops, and building starts on your go.

```text
/keel:lead move every service to the new config loader, now, in this session
/keel:lead write a multi-phase plan for moving billing to the new ledger
```

Each planning skill also runs on its own:

- `/keel:grilling the retry policy for the webhook sender` interviews you in rounds until every decision is settled. It needs only you. It writes nothing but throwaway prototypes in a scratch directory, which settle technical forks. Run domain-modeling next to it to record the answers.
- `/keel:domain-modeling settle what "refund" means in <project>` needs the decision store that the bindings file names. It writes terms and decisions to the scopes the file gives. It creates files only when the bindings name files in the repo as the decision store.
- `/keel:wayfinder chart the move to multi-region for <project>` needs a project or Initiative, the document home and the decision store. It grills you for the destination and the first open decisions, then writes one `Chart: <initiative>` document. It creates no tickets and no code.
- `/keel:to-spec for <objective> in <project>` needs decisions that are already settled, because it asks you nothing. It writes or updates the `Spec: <objective>` document in the project's document home, or on the Initiative when there is no project.
- `/keel:to-tickets create the tickets for Spec: <objective> in <project>` needs the `Spec:` document, except for a Quick change. It shows a numbered list of slices and, only after you reply "Go", creates the new ones as Ready tickets with their blocking links. On any other reply it revises the list. An existing ticket it edits keeps its state, unless the list marked it `promote <id> from Backlog`. Without "create", it drafts the list and writes nothing.

## Why it is shaped this way

The cycle puts the human's attention where it is scarce. Judgment calls, such as what to build and whether the result is right, cost you the most and happen in one session. Reading code, trying options and writing tickets cost agents little and happen while you are away.

The morning brief is the other design choice. It fits one screen, about 25 lines, so a "Go" is a light decision. It holds the outcome, a link to the spec, the numbered slices and their counts, the carried-over tickets, at most three assumptions and anything blocked. If the brief runs longer, the night run decided too much without you.

The two-fix-round cap, the no-PR rule for discovered work and the single "Go" gate are guesses about what keeps a day's work reviewable. The evening review is how you measure them. If a day regularly leaves more than you can QA, shrink the slice plan.

## What the cycle needs

keel names no tracker, no decision store and no person. It speaks in roles, and each project says who plays them in one committed file, `.claude/keel-bindings.md`. The file has four parts.

- **Operator.** Your name, and the name of the hand-back label, which is `needs-operator` unless you choose another.
- **Tracker.** The tools agents use to reach it, the project where the tickets live, how its states map to Backlog, Ready, In Progress, In QA, Done and closed without work, and the relation that means "blocked by". Two optional lines name a field that classifies a ticket (the area) and the field that holds the current phase. A last line spells out any operation whose tool call is not obvious.
- **Document home.** Where the `Spec:`, `Chart:` and `Discovered work:` documents live, and how to find, create and update them.
- **Decision store.** The tools or files that hold terms, decisions and research facts, the places for each, and how to search and write.

The first evening session writes the file with you. The lead lists the tracker and decision-store tools it can reach, reads the tracker's real states and labels, proposes each line, and writes the file once you confirm. Commit it. The night and day runs never write it. When it is missing they stop and report, because they cannot guess a binding. A line that is missing or still holds its placeholder gets the same treatment. The lead fills it with you when you are present, and an unattended run stops and names the line. The area and phase lines are the exception, because a missing line there means none. The [cycle conventions](../../skills/lead/conventions.md#bindings) hold the procedure and the blank template.

The cycle also needs a repo you can start `claude --bg` sessions from.

Next: back to the [guide index](./README.md).
