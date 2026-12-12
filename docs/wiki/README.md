# The wiki log

What changed, why, and where things stand, kept in the repository next to the
code it describes. The code says what the site does; this says why it is that
way and how it got here.

| Page                         | What it holds                                             | How it changes                  |
| ---------------------------- | --------------------------------------------------------- | ------------------------------- |
| [`log.md`](./log.md)         | Every change, dated, one entry per pull request           | Append only                     |
| [`now.md`](./now.md)         | What is live, in flight, next, and waiting                | Rewritten in place              |
| [`decisions/`](./decisions/) | Why we chose what we chose: problem, decision, trade-offs | One file per decision, numbered |
| [`lessons.md`](./lessons.md) | Bugs that taught us something                             | Append under its heading        |
| [`todo.md`](./todo.md)       | Every piece of website work, done or not, to check        | Tick when merged and live       |

## The rules

1. **Every pull request updates `todo.md`** in the same pull request: tick
   what it finishes (with its number), add what it finds. The list is how
   Shahid checks the work, so it is never allowed to drift. No exemptions:
   a docs-only or test-only change that finishes or finds work updates it
   too. Nothing in CI checks this one; the code review does. Its "In
   progress" and "Up next" sections are rewritten at every merge to match
   what is still in flight, so Shahid can see what is moving.
2. **Every pull request adds a log entry**, in the same pull request. CI
   fails one that changes code without touching `log.md` (docs-only and
   test-only changes are exempt).
3. **Changes made outside git get an entry too:** content published from the
   admin, a migration applied by hand, a Discord change, an incident.
4. **`now.md` changes when the state does**: something goes live, starts, or
   stops.
5. **A decision that changes how we build gets a record** in `decisions/`,
   numbered in order: `0006-short-title.md`. A record is never edited to say
   something else; a later decision supersedes it and says so.
6. **A release** is a `chore/release-vX.Y.Z` pull request that turns the log
   entries since the last tag into a `CHANGELOG.md` section, bumps
   `package.json`, and is tagged on merge. Cut one whenever shipped entries
   are waiting, at the latest at the end of every working session.

`CHANGELOG.md` is for people who use the site: what is new in each version.
This log is for people who work on it: every change, including the ones a
visitor never sees.

## How the parts work

The wiki does not repeat these; it links them.

- [`docs/database.md`](../database.md): the schema, row-level security, slugs.
- [`docs/admin.md`](../admin.md): the admin and its gate.
- [`docs/learn.md`](../learn.md) and [`docs/topics.md`](../topics.md): learn
  and the topic shell.
- [`docs/brand.md`](../brand.md) and
  [`docs/design-principles.md`](../design-principles.md): voice and look.
- `AGENTS.md`: commands, file layout, tokens, deploys.
