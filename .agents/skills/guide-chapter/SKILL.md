---
name: guide-chapter
description: Write, verify and publish a chapter of the AI guide (/ai-stack) for binarysemaphore. Use when writing a new chapter, deepening or correcting one, adding further reading, or checking a chapter's code and numbers. Covers where chapters live (Postgres, not git), the house rules for chapter prose, running every code block with plain Python, the MDX compile check, the backup-then-publish step, and the wiki entry that records it.
---

# Guide chapter: write, verify, publish

A chapter's **structure** (part, number, slug, title, the "what you learn"
line, its checklist items) is code in `src/lib/ai-stack.ts`. Its **prose** is
a row in Postgres: `public.documents`, `collection = 'chapter'`,
`scope = 'ai-stack'`, read by `src/lib/chapters.ts` on every request and
edited at Chapters in the admin. `reading_minutes` is a generated column.
There is no file for a chapter body in git.

Scripts live next to this file. Everything they write goes to a scratch
directory you pass in (the session scratchpad), never the repo.

```
run.py        runs every .py in the chapter folder, saves <name>.out; fails if one fails
assemble.py   template.mdx + the .py files + their .out -> chapter.mdx; a missing file stops it
verify.sh     dashes, clock words, every python block runs, compiles; exits 1 on any failure
compile.mjs   the compile the site does (runtime.tsx's chapter plugins); fails on any message
publish.sh    checks the slug, backs up the row, writes the body, checks one row changed
```

Every script finds the repo from its own location, so run them from the
scratch folder by their full path; below, `K` is
`<repo>/.agents/skills/guide-chapter`. Each exits non-zero when something
is wrong. `verify.sh` leaves `<chapter>.verified` (the file's hash) only on
success, and `publish.sh` refuses any body that does not match it.

## Rules for chapter prose

- **No clocks.** No weeks, hours, schedules or "day 1" anywhere in the guide
  (Shahid's rule; a test enforces it on the structure, `verify.sh` counts it
  in prose).
- **No em or en dashes, no emojis.** Plain, concrete, engineer's voice; "we".
- **Nothing invented.** Every number, version, date, price, benchmark and
  quote comes from a source you read (a paper, official docs, the project's
  own repo) or from code you ran. Cite it in "Further reading". If you cannot
  check a number, leave it out.
- **Code that runs.** Every python block runs as printed and its output is
  the real output. Stand-ins are plain Python or NumPy. **Never run or pull a
  local language model** (Ollama or otherwise) to verify a chapter: it uses
  Shahid's machine for something he did not ask for (memory:
  feedback-no-local-llm).
- **Figures explain, never decorate.** `<Diagram name="..." />` names a
  registered diagram (`src/components/ai-stack/diagrams/index.tsx`) or a
  section figure (`src/lib/section-figures.ts`, see the `figure-tips` skill).
  Every figure uses real values.
- **Terms and maths.** `<Term t="...">` for a word in the glossary; `$...$`
  for maths (KaTeX, chapters only). A literal dollar is written `\$`.
- **Sections are `##` headings**; their ids come from the text, and the
  chapter rail, the contents tree and reading progress key on them. Renaming
  a heading drops its read marks for readers who had it, so rename on
  purpose.
- Every chapter ends with "Where people go wrong" and "Further reading".

## The loop

1. **Read the live chapter first.** Back it up even if you only change a
   word (`publish.sh` also does this, but read before you write).
2. **Write in a scratch folder.** Prose in `template.mdx`; each runnable
   block as its own `.py` file whose first line is `# file: name.py`, pulled
   in with `{{file:name.py}}`, and its output with `{{out:name.out}}`.
3. **Run the code and save its output**, then assemble, from the scratch
   folder: `python3 $K/run.py <dir> <venv>/bin/python`, then
   `python3 $K/assemble.py <dir> chapter.mdx` (the chapter lands where you
   are, not inside `<dir>`). A venv with numpy, if Shahid agrees to the
   download: `python3 -m venv venv && venv/bin/pip install numpy`.
4. **Verify:** `bash $K/verify.sh chapter.mdx . venv/bin/python`. It must
   end with "verified": no dashes, no study clock ("week 2", "day 3", "two
   weeks", "hours a day"; other time words, such as "the first week" or "for
   hours", are listed to check by eye: the rule is no weeks or hours anywhere
   in the guide, but "what the user said last week" can be content), every `<Diagram name>` is a real diagram or
   section figure, every python block runs in chapter order (a ```pycon
   transcript is shown, not run; two blocks may not share a `# file:` name),
   and the body compiles as the site compiles it.
5. **Review the numbers** with a second pass (a code-review agent on the
   chapter file works): wrong arithmetic in a worked example is the most
   common defect this guide has shipped.
6. **Publish:** `bash $K/publish.sh <slug> chapter.mdx .`. It refuses a slug
   that is not one and a body that is not the verified one, compiles it
   again, backs up the row (drafts too: it reads through the management API,
   not the public key), writes the body and checks exactly one row changed,
   printing the new `reading_minutes` and length. The token is
   `SUPABASE_ACCESS_TOKEN`, or the one `~/.zshenv` exports.
7. **Look at it** on the site (`/ai-stack?chapter=<slug>`) with `shoot.mjs`,
   light and `--dark`, at both widths.
8. **Log it.** Content published to Postgres leaves no trace in git, so add
   an entry to `docs/wiki/log.md` in the next pull request
   (`## [YYYY-MM-DD] content | ai-stack | what changed (#PR)`), and keep
   `todo.md` current (see `wiki-release`).

## Rolling back

The backup is the live row as JSON (`<scratch>/backups/<slug>.<time>.json`).
To restore, write its `body_mdx` to a file, run `verify.sh` on it, then
`publish.sh`.
