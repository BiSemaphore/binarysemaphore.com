# 0002. Postgres is the source of truth for content

- Status: accepted
- Area: admin, threads, ai-stack, learn

## Problem

Content in git meant every typo fix was a pull request and a deploy, and only
someone with the repository could write.

## Decision

Threads, the topic tree, the notebook catalog and the guide's chapters live in
Postgres, written from the admin at `root.binarysemaphore.com`. Their files
were moved in one-way syncs and deleted. Schema lives in
`supabase/migrations/`; content is never seeded by a migration.

## How it works

`docs/database.md` and `docs/admin.md`. Chapters are rows in `documents`
(collection `chapter`, scope `ai-stack`); their number, part and order stay
configuration in `src/lib/ai-stack.ts`.

## Trade-offs

- MDX is compiled at request time, so an admin compromise is a code-execution
  problem. That is why `private.admins` stays tiny and signing in never
  implies being an admin.
- A content change leaves no trace in git. The wiki log records it instead,
  as a `content` entry.
