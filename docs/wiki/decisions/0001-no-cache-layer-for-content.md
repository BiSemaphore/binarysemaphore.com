# 0001. No cache layer for content

- Status: accepted
- Area: threads, ai-stack, learn

## Problem

Threads, chapters and the topic tree are read from Postgres on every request.
Caching those reads looks like free speed.

## Decision

No cache layer. Every content read goes to Postgres.

## Why

`unstable_cache` with `revalidateTag` was built, measured, and found never to
invalidate: an edit took an hour to reach a reader. A cache that cannot be
proven to invalidate turns "publish" into "publish, eventually", which is
worse for a site edited from an admin than a slower read.

## How it works

`src/lib/threads.ts`, `src/lib/chapters.ts` and `src/lib/learn/topics.ts`
query on each request with the public client. The note at the top of
`src/lib/threads.ts` records the measurement method.

## Trade-offs

Each page view costs a database round trip (about a second to first byte on
/threads today). Reintroduce caching only with a probe that proves an edit
reaches a reader within a stated time.
