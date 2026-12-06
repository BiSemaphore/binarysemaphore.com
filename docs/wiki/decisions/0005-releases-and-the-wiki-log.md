# 0005. Releases, and a log entry for every change

- Status: accepted, 2026-12-06
- Area: process

## Problem

The last release was 0.5.0, on 2026-09-07. Fifty-two pull requests shipped
after it with no version, no changelog entry and no tag. The release rule
fired on a staging to main merge, staging went dormant after #58, and nothing
noticed the rule had stopped applying. Decisions and lessons lived in people's
heads and in an assistant's notes outside the repository.

## Decision

1. Every pull request adds an entry to `docs/wiki/log.md` in the same pull
   request. Changes made outside git (content published from the admin, a
   database or Discord change, an incident) get an entry too.
2. CI fails a pull request that changes code without touching the log.
3. A release is a `chore/release-vX.Y.Z` pull request that turns the log
   entries since the last tag into a `CHANGELOG.md` section, bumps
   `package.json`, and is tagged `vX.Y.Z` on merge. One is cut whenever
   shipped entries are waiting, and at the latest at the end of every working
   session.
4. A decision that changes how we build gets a record in `decisions/`; a bug
   that taught us something gets a line in `lessons.md`.

## Why

A rule that depends on remembering it fails silently. A check in CI does not.
Keeping the log per pull request makes a release a summary of what is already
written, not an archaeology job.

## Trade-offs

One more file to touch in every pull request. Docs-only and test-only changes
are exempt from the check.
