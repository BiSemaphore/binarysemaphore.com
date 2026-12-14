# Lessons

Bugs and surprises that taught us something, so nobody rediscovers them. Newest
at the bottom. Each: what happened, the cause, what we do now.

## Process

- **A rule tied to a branch died with the branch.** Releases fired on staging
  to main merges; staging went quiet after #58 and no release was cut for three
  months. Process that matters lives in CI, not in memory (decisions/0005).
- **commitlint wants a lowercase subject.** "Part II ..." and "Python ..."
  were refused. Reword so the subject starts lowercase.
- **A merge script that waits for checks must also read their results.**
  #167 merged on a red smoke run because the loop only waited for the checks
  to finish. Merge only when every check is success or skipped.
- **A commit refused by a hook can go unnoticed in a chain of commands.** The
  SDE 2 change missed #166 because commitlint refused its capital first
  letter and the next commands ran anyway. Check the commit landed before
  pushing.
- **A smoke test that waits for the full load event can time out on a busy
  CI runner.** The engineer profile timed out twice on #167 and #168, passed
  on main and on a rerun, and passed locally in 139 ms. Smoke tests wait for
  `domcontentloaded`, and every failed test keeps its trace and screenshot,
  uploaded per attempt.
- **macOS sed has no `\b`.** Use perl or a short Python script for word
  boundaries.

## Content in Postgres

- **CRLF line endings broke a text match** in the weakref thread body. Normalise
  to LF, make the edit, restore CRLF, so the stored body keeps its shape.
- **An escaped dollar breaks KaTeX in chapters.** `\$` in prose opened inline
  maths. Write amounts in words or cents; the chapter checker flags escaped
  dollars.
- **A figure after a lead-in ending in a colon splits the sentence from its
  list.** Put a section figure before "How it works" or at the section end.

- **A conflicted stash pop can reach a commit.** Popping work onto a rebased
  branch conflicted in `shoot.mjs`; the markers were committed, and only the
  pre-push lint caught them, because it happens to parse that file. Look at
  `git status` after every pop and rebase; `check.sh` now fails on markers
  in any changed file.

## Styling

- **Desk pages force `rounded-2xl` and `rounded-xl` to 2px.** Use an explicit
  radius such as `rounded-[1rem]` for app surfaces on desk pages.
- **A font variable can resolve as invalid at the root.** `.chapter-numbered h2`
  with `var(--font-punch)` fell back to the default face; it now names
  `var(--font-inter-punch)` directly.
- **shoot.mjs reported code tokens as low contrast on white.** The cause was
  not clipping, as first thought: the code block's copy button sat over the
  top right at opacity 0 (it showed on hover only), and the checker measured
  the text against its white background. The checker now skips elements that
  paint nothing (#175). The same button was invisible on phones, which have
  no hover; it now sits above the block there.
- **A long-running dev server can miss new utilities.** After #171 added
  the `brand` colour, both local dev servers kept serving CSS without
  `.text-brand`, so the current nav item showed near-black while the live
  site was right. Restart the dev server after adding a token; in the
  worktree, also delete `.next`. Check the live CSS before assuming the
  code is wrong.
- **A grid without `grid-cols-1` overflowed on phones** (the agent-loop
  diagram), and its harness `main` needed `min-w-0`.

## Deploys

- **The first requests after a deploy can be slow.** The production smoke test
  timed out on /threads twice right after #151 went live; the page loaded in
  2.6 s minutes later and the rerun passed. Rerun once before treating a smoke
  timeout as a broken page.
- **A three-way conflict leaves a base section.** With `merge.conflictStyle`
  set to diff3 or zdiff3, a conflict has a `|||||||` line and the base text
  between the two sides. A script that keeps "ours and theirs" must drop it,
  or the marker line reaches `main` (it did, in the log, with #194). The gate
  in `check.sh` catches it; run it after every rebase.
