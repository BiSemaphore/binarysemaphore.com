# 0004. Every font is hosted with the site

- Status: accepted
- Area: performance, design

## Problem

Fonts fetched from a third party add an origin, a privacy leak and a build
that fails when that origin is unreachable. Preloading every accent face also
slowed the pages that never used them.

## Decision

Every face is self-hosted, under `src/fonts` apart from Mynerve, which lives
in `src/components/desk/fonts` (latin only: the content has no latin-ext
letters), loaded through `next/font/local`. A test forbids
`next/font/google`. Accent faces (brush, hand, doodle) use `preload: false`.

## Why

Preloading all six accent files once took thread pages to a 3.7 s largest
contentful paint on mobile (#113). Hosting them ourselves (#131, #132) removed
the build's last network dependency.

## Trade-offs

A new face means adding its files to the repository and a line to the font
module, not one import.
