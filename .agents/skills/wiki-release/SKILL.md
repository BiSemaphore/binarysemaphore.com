---
name: wiki-release
description: Keep the binarysemaphore wiki true and cut releases. Use in every pull request (the log entry and todo.md), when something goes live, starts or stops (now.md), when a bug teaches something (lessons.md), when a decision changes how we build (decisions/), and at the end of a working session to cut a release (chore/release-vX.Y.Z, CHANGELOG, tag, GitHub release).
---

# Wiki and releases

`docs/wiki/` is the record of what changed and why. Its rules are in
`docs/wiki/README.md`; this is how to follow them without CI failing.

## In every pull request

1. **A log entry** at the end of `docs/wiki/log.md`:
   `## [YYYY-MM-DD] kind | area | what changed (#PR)`, then a few lines on
   what and why, quoting Shahid's ask when he made one. Kinds: feat, fix,
   refactor, content, docs, chore, ci. CI's "Wiki log" job fails a code
   change without a new heading. Open the PR first if you need its number,
   or use the next number (`gh pr list --state all --limit 1`) and check it.
2. **`todo.md`:** tick what the PR finishes, with its number; add what it
   finds. Rewrite **"In progress"** to what will still be in flight after
   this PR merges (other open PRs, the item starting next) and **"Up next"**
   to the order of what follows. A PR's own in-progress line never reaches
   `main` on its own, so each merge refreshes the section (Shahid,
   2026-12-13: he reads it to see what is moving).
3. **`now.md`** when something goes live, starts or stops; **`lessons.md`**
   for a bug that taught something; a numbered record in **`decisions/`** for
   a choice that changes how we build (never edited later; a new one
   supersedes it).

Content published outside git (a chapter to Postgres, a hand-applied
migration, a Discord change, an incident) gets a log entry too.

## Two pull requests, one log

Every PR appends to the end of `log.md`, so two open at once conflict there,
and **GitHub runs no CI on a conflicting PR**: a merge loop waiting for
checks waits forever. After one merges, rebase the other and keep both
entries in order, then check that no conflict markers are left
(`check.sh` fails on them):

```bash
git fetch -q && git rebase origin/main
# Resolve every conflicted wiki file (git diff --name-only --diff-filter=U):
# in log.md keep main's entries first, then this branch's; in todo.md keep
# both sides' ticks by hand.
git add docs/wiki/log.md docs/wiki/todo.md && GIT_EDITOR=true git rebase --continue
git push --force-with-lease
```

Resolve each conflicted file on its own. The shell is zsh, which does not
split an unquoted variable into words, so `for f in $files` runs once with
every name in one string; use `git diff --name-only --diff-filter=U | while
read -r f; do ...; done`. `todo.md` needs a person's eye: keep main's ticks
and this branch's, and the "In progress" that will be true after the merge.

Merge only when every check is SUCCESS or SKIPPED, read from
`gh pr checks <n> --json state`, after waiting for the new head SHA.
"Finished" is not "passed".

## Cutting a release

Whenever shipped log entries are waiting, at the latest at the end of a
working session:

1. Branch `chore/release-vX.Y.Z` from `main`. Minor for features, patch for
   fixes only (pre-1.0).
2. `CHANGELOG.md`: a new `## [X.Y.Z] - YYYY-MM-DD` section above the last
   one, built from the log entries since the last tag (`git tag` shows it):
   two or three plain sentences on what the release is about, then Added /
   Changed / Fixed, each line with its PR number. No marketing.
3. Bump the version in `package.json` and both places in
   `package-lock.json` (the top level and `packages[""]`).
4. A log entry for the release itself; `todo.md` ticks the release.
5. PR, code review, merge on green. Then tag the merge commit and publish:
   `git tag vX.Y.Z <sha> && git push origin vX.Y.Z` and
   `gh release create vX.Y.Z --title vX.Y.Z --notes-file <section.md>`.

No AI attribution anywhere: no co-author trailers, no "generated with"
lines, in commits, PR bodies, release notes or the changelog. PRs are
assigned with `--assignee shahid-io`.
