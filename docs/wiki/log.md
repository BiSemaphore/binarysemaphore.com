# Log

Every change, in order, newest at the bottom. One entry per pull request, and
one for anything that changes the site without a commit (content published
from the admin, a database or Discord change, an incident).

    ## [YYYY-MM-DD] kind | area | what changed (#PR)

    What changed and where, and why, in a few plain lines.

`kind` is one of feat, fix, content, docs, decision, release, ops. `area` is
the part of the site (ai-stack, threads, admin, ci, ...). The heading line is
the format: it greps.

    grep '^## \[' docs/wiki/log.md | tail -20      # the latest changes
    grep '| ai-stack |' docs/wiki/log.md            # one area's history

## Before this log

Everything up to 0.5.0 (2026-09-07) is in `CHANGELOG.md`. The entries from
0.5.0 to 2026-12-06 were backfilled from the merged pull requests, which hold
the detail; they have a heading and no body.

## [2026-09-13] feat | team | redesign team profiles, trim the team, reorder the navbar (#99)

## [2026-09-13] feat | team | show product screenshots on studio build cards (#102)

## [2026-09-13] feat | team | generate a share image for each team profile (#101)

## [2026-09-13] feat | team | rework education and certifications on team profiles (#103)

## [2026-09-13] feat | team | add events and community to team profiles, correct inode copy (#104)

## [2026-09-13] feat | tools | add a local Discord admin MCP server (#105)

## [2026-09-14] feat | seo | sitemap, robots, structured data, and security headers (#107)

## [2026-09-14] feat | discord | announce published threads and production deploys (#106)

## [2026-09-14] fix | ci | build without the database, and report every run to Discord (#109)

## [2026-09-14] feat | privacy | add a privacy page and a 12-month inbox purge (#110)

## [2026-09-14] fix | site | address code review findings on the weekend's changes (#111)

## [2026-09-14] feat | forms | spam protection and a per-address cap on the inbox forms (#112)

## [2026-09-14] fix | fonts | stop preloading the six accent font files (#113)

## [2026-09-14] fix | a11y | raise tertiary text contrast and fix list and heading structure (#114)

## [2026-09-14] fix | team | profile back links go to /team, not the home page (#115)

## [2026-09-14] feat | team | redesign the team page as one editorial row per person (#116)

## [2026-09-14] feat | team | fill in Sanny's profile from his LinkedIn export (#117)

## [2026-09-14] feat | terms | add a terms of use page (#118)

## [2026-09-14] feat | engineers | the team page is now /engineers (#120)

## [2026-09-14] feat | copy | frame the site as a platform, not a company (#119)

## [2026-09-14] feat | engineers | first-name profile URLs and a real carousel for builds and events (#122)

## [2026-10-17] feat | engineers | put a profile's other projects in the carousel (#123)

## [2026-11-30] feat | site | the desk look across home, threads, products, engineers, and a new AI stack page (#124)

## [2026-11-30] fix | desk | the ground is white again, with no grain and no cream (#125)

## [2026-11-30] feat | ai-stack | a guide to follow, chapters with diagrams, read at your own pace (#126)

## [2026-11-30] fix | ai-stack | review fixes from #126, and a pointer cursor on every control (#127)

## [2026-11-30] feat | site | the guide in the header and under the home hero, renamed 'AI, from the ground up' (#128)

## [2026-12-02] feat | ai-stack | a table of contents, and numbered sections (#129)

## [2026-12-02] feat | ai-stack | the memory diagram, for chapter 6 (#130)

## [2026-12-04] feat | desk | the hand voice becomes Mynerve, hosted with the site (#131)

## [2026-12-04] fix | ci | host every font with the site, and run CI's checks before push (#132)

## [2026-12-04] fix | desk | code with no language is readable on the ink slip (#133)

## [2026-12-05] feat | home | the app shell and a new home page (#134)

## [2026-12-05] fix | theme | desk pages ignore a saved dark theme (#136)

## [2026-12-05] feat | ai-stack | the guide in the new look, and ask an AI about any chapter (#135)

## [2026-12-05] feat | footer | an app list on phones (#137)

## [2026-12-05] feat | products | /projects becomes /products, and the products pages in the new look (#138)

## [2026-12-05] feat | ai-stack | ask-an-AI prompts name Binary Semaphore and link the page (#139)

## [2026-12-05] feat | ai-stack | diagrams for part two, the kit in the new look, a copy icon (#140)

## [2026-12-05] feat | ai-stack | diagrams for part three (#141)

## [2026-12-05] feat | ai-stack | chapter figures from the new references (#142)

## [2026-12-05] feat | ai-stack | more chapter figures in the reference style (#143)

## [2026-12-05] fix | site | engineers photo loads, learn labels pass contrast (#144)

## [2026-12-05] feat | site | no native selects left (#145)

## [2026-12-05] feat | ai-stack | a figure for every section, starting with chapter 7 (#146)

## [2026-12-05] feat | ai-stack | section figures for chapters 9 to 11 (#147)

## [2026-12-05] content | ai-stack | all seventeen chapters published

Every chapter body is now a published row in `documents` (collection
`chapter`, scope `ai-stack`). Written and upserted outside git, so this entry
is the only trace of it in the repository.

## [2026-12-06] feat | ai-stack | section figures for chapters 12 to 17 (#148)

## [2026-12-06] feat | ai-stack | section figures for chapters 1 to 6 (#149)

## [2026-12-06] fix | ai-stack | python is part of our stack, not just the lab (#150)

## [2026-12-06] feat | threads | the threads pages in the new look (#151)

## [2026-12-06] feat | ai-stack | the contents as a tree (#152)

## [2026-12-06] feat | about | the about page in the new look (#153)

## [2026-12-06] ops | ci | smoke test timed out on /threads after a deploy

The production smoke run for #151 timed out loading /threads twice, on the
first requests after the deploy. The page loaded in 2.6 s when measured
straight after, and a rerun passed. A slow first request, not a broken page.
See lessons.

## [2026-12-06] decision | process | releases resume, and every change is logged

Releases had stopped at 0.5.0: the rule fired on staging to main merges, and
staging has been dormant since #58. From now on every pull request adds an
entry here, CI checks it, and a release gathers the entries since the last
tag. See decisions/0005.

## [2026-12-06] docs | wiki | the wiki log starts (#154)

`docs/wiki/`: this log, `now.md`, `decisions/` and `lessons.md`, with a CI
check that a pull request touching the code adds a log entry.

## [2026-12-06] ops | profile | the GitHub profile in the new look

The profile README at github.com/shahid-io (its own repository,
shahid-io/shahid-io#3): a banner in the site's look rendered from the site's
fonts, the engineers profile link, the AI guide, and Learn described as it is
now. Outside this repository, so this entry is its trace here.

## [2026-12-06] release | process | 0.6.0

The 52 changes since 0.5.0 plus the wiki log, gathered into `CHANGELOG.md`;
`package.json` at 0.6.0, tagged `v0.6.0` on merge.

## [2026-12-06] ops | ci | the Wiki log check is required on main

A repository ruleset ("main: wiki log required") makes the Wiki log job a
required check, so a pull request cannot merge without a new log entry.
Branch rules only: tags and releases are not affected. Set through the API,
so this entry is its trace in the repository.

## [2026-12-06] feat | ai-stack | the contents as a map (#156)

A third view beside Cards and Tree: the same tree drawn left to right with
curved branches (tree refs 02, 04, 06). Every part starts open, the reader's
chapter opens to its sections, and the branches down to their place are in
full ink. A part folds with a click; a chapter has its own +/- where its
branches leave. Phones get a narrower grid that, once the reader has a place,
opens on the chapters, with the parts a swipe away. Opening and folding move (tree ref 04): new
children grow out of the +/- and glide to their rows as they fade in, folded
ones slide back into it, and the rest of the map moves to make room. It
interpolates between two layouts with transform and opacity only, and is
instant under reduced motion; a node still fading in cannot be pressed, and a
change that interrupts a motion never leaves it half drawn. Labels are clamped to their row's lines, so a
long title never spills into the next row. Open state lives in one hook
(`guide/folding.ts`) that the tree and the map share.

## [2026-12-06] release | process | 0.7.0

The map view (#156) and the required Wiki log check, gathered into
`CHANGELOG.md`; `package.json` at 0.7.0, tagged `v0.7.0` on merge.

## [2026-12-06] feat | contact | the contact page in the new look (#158)

`/contact` moves to the white ground: the hero in two voices, the form on a
white card, and the other ways to reach us (email, GitHub) as soft colour
tiles, with one line on how a message is kept and a link to the privacy page.
The form now shows the route's own reason when it refuses a message (a rate
limit, a bad address) and offers the email address only when the failure is
ours. The old dark photo band (`components/contact.tsx`, `notes-dark.jpg`) is
gone.

## [2026-12-06] incident | discord | the site's Discord invite is dead (#158)

Discord answers "Unknown Invite" for `site.discord` (the TODO beside it said
it would expire on 2026-09-30), so `/discord` and every Discord icon lead
nowhere. The discord-admin tools cannot create invites; a new invite that
never expires has to be made in the Discord app and put in `site.discord`.
Until then the contact page leaves Discord out.

## [2026-12-06] content | ai-stack | chapter 2 rewritten to the new depth (#159)

The pilot for filling the guide's gaps in depth before breadth. Foundation
models went from about 2,100 words to about 6,700 (11 to 33 minutes by the
generated reading time): the cross-entropy loss, byte-pair encoding run on
real words, embeddings with cosine numbers, attention pushed through by hand
with NumPy, the rest of the block (feed-forward, residuals, normalisation),
GPT-2's parameters counted to the exact 124,439,808, training compute as
6ND, scaling laws, mixture of experts, instruction and preference tuning,
reasoning models, why outputs drift at temperature zero, and a cost worked
in numbers. Build it is now real code: a bigram model trained by counting,
attention by hand, and a provider comparison harness. Every Python block was
run and its printed output pasted as is. Same eleven sections and figures;
published by updating the `documents` row, the old body kept outside the
repository.

## [2026-12-06] feat | ai-stack | the contents switch as a segmented control (#160)

Shahid found the Cards, Tree and Map switch weak: three words with a dot read
as links, "Show every section" sat beside them like a fourth option, and the
row floated below the search field. It is now one segmented switch with a
label, on the search field's line and at its height: a soft track, three
equal segments each with a small line drawing, and a white tile that slides
under the current one (instant with reduced motion). Opening every section is
a separate quiet control under it. Phones get the switch full width.

## [2026-12-06] content | ai-stack | chapters 1 and 3 rewritten to the new depth (#161)

Following chapter 2. Python and ML (about 5,500 words, from 10 to 27 minutes):
asyncio measured three ways with a semaphore, broadcasting, a Pandas
evaluation summary, cross-entropy, gradient descent stepped by hand, Adam,
precision and recall, a network trained on XOR with backpropagation written
out in NumPy, a gradient check, the same network in PyTorch, and a classifier
build that compares against a baseline and shows overfitting live. Compute and
inference (about 5,250 words, from 10 to 26 minutes): bf16 and fp16,
quantization measured with and without groups and outliers, real GPU figures,
training memory per parameter, arithmetic intensity, KV cache sizes for three
real models and what they mean for concurrency, a roofline for batching,
speculative decoding, FlashAttention and PagedAttention, and a build measured
on a base M4 laptop with Ollama (prefill against decode, quantization, prompt
length, and a server that queued concurrent requests). Every code block was
run; measured outputs are pasted as they came.

## [2026-12-06] feat | ai-stack | tips on diagram parts (#161)

Shahid asked for hover detail on the figures. A dotted part now opens a short
note: hover or keyboard focus on a desktop, tap on a phone, closed by a second
tap, a tap elsewhere, Escape or scrolling. One component (`diagrams/tip.tsx`)
serves all five section-figure kinds; tips live in the figure data
(`section-figures.ts`), and the text versions screen readers get include them.
A hint line under the title appears only on figures that have tips. Chapters
1 to 3 have tips on every figure; the rest follow chapter by chapter as each
is deepened.

## [2026-12-06] content | ai-stack | chapters 4 and 5 rewritten, Part I complete (#162)

Prompts and model APIs (about 5,300 words, 11 to 26 minutes): streaming
parsed from the wire, constrained decoding shown in miniature, validate and
retry with Pydantic, a tool-calling loop, a context packer (with the greedy
packing trap it exposed), prompt caching worked in dollars, temperature,
top-k and top-p implemented, backoff with jitter, log-probability routing and
an evaluation harness. Data and retrieval (about 7,000 words, 17 to 35
minutes): a structure-aware chunker, an IVF index measured against exact
search, BM25 from its formula, and a real experiment with nomic-embed-text in
Ollama over a 27-chunk help centre and 19 labelled questions. Dense search
scored a perfect recall at 1; equal RRF fusion with BM25 dropped it to 0.79;
fusing only for queries with identifiers restored 1.00. The chapter now says
so instead of repeating that hybrid search always helps. All five chapters of
Part I are at the new depth.

## [2026-12-06] feat | ai-stack | tips on chapter 4 and 5 figures (#162)

Every figure in Part I now has tips, including the first overlap figure
(ch5-private). Several figures were brought in line with the rewritten
chapters (ch5-architectures, ch5-build and ch5-wrong no longer recommend
hybrid search unmeasured).

## [2026-12-06] content | ai-stack | Part II rewritten from papers and specs (#163)

Chapters 6 to 10 at the new depth, each now ending with further reading.
Shahid asked for no local models, so the code is plain Python with stand-ins
and illustrative values, and the depth comes from published sources:
memory from Generative Agents and MemGPT (a SQLite store using the recency,
importance and relevance score, which reproduced the chapter's opening
failure until only events were allowed to fade); agents from Anthropic's
"Building effective agents", ReAct and the MCP specification (a checkpointed
agent loop and a spec-shaped MCP server); guardrails from the OWASP Top 10
for LLM applications, Greshake and colleagues on indirect injection and
Willison's lethal trifecta (redaction with Luhn and Verhoeff checksums, an
image-exfiltration guard, an SSRF guard, a trifecta check, Wilson
intervals); routing and caching from FrugalGPT and RouteLLM (a cascade
simulation, a semantic-cache threshold test in which no threshold was safe, a
circuit breaker through an outage); multimodal from ViT, CLIP, Whisper and
LLaVA (patches, CLIP's contrastive loss, a voice latency budget, scene-change
sampling). Reading times went from 10 to 13 minutes to 21 to 25.

## [2026-12-06] feat | ai-stack | tips on every Part II figure (#163)

45 figures across chapters 6 to 10, applied by script from a table of tips
so the figure data was not retyped. Every figure in Parts I and II now has
tips.

## [2026-12-12] content | ai-stack | Part III rewritten; every chapter has further reading (#164)

Chapters 11 to 17 at the new depth, from papers, specs and laws, with
plain-Python code (no local models): LoRA built from scratch, the memory
arithmetic for full fine-tuning, LoRA and QLoRA, DPO by hand and dataset
checks (LoRA, QLoRA, DPO, InstructGPT); judge calibration with Cohen's kappa,
a position-bias check, Wilson intervals, McNemar and a paired bootstrap, and
a CI gate with must-pass cases (Zheng and colleagues on model judges); a
tracer using the OpenTelemetry gen_ai conventions, tail latency, a burn-rate
alert and tail sampling; a release manifest, a canary z-test with the traffic
it needs, shadow comparison and availability; idempotency keys, per-tenant
token buckets, a crash-safe outbox and an M/M/1 simulation; a streaming relay
that cancels when the user leaves, resumable jobs, feedback per prompt
version and cost-based usage limits; erasure across every derived store, a
purpose check, and a fairness audit that passes the 0.8 ratio while failing
equal opportunity, with the EU AI Act and DPDP Rules dates as of December 2026. Chapters 1 to 5 gained further reading lists, so every chapter now
ends with its sources.

## [2026-12-12] feat | ai-stack | tips on every Part III figure (#164)

59 figures across chapters 11 to 17, so every part of every figure in the
guide now opens a note. The test now checks every part of every figure in
every chapter.

## [2026-12-12] release | process | 0.8.0

The guide rewritten in depth with tips on every figure, the contents switch,
and the contact page in the new look (#158 to #164), gathered into
`CHANGELOG.md`; `package.json` at 0.8.0, tagged `v0.8.0` on merge.

## [2026-12-12] feat | engineers | the list and profiles in the new look (#166)

`/engineers` and each profile move from the desk look to the new one. The
list: the hero in two voices, then one card per person with a portrait on a
soft tile, the summary, their numbers large, builds and the latest event as
plain lines, and the social links. The tilted ID card, tape, sticker and
sticky note are gone (`engineers/id-card.tsx` deleted, `engineer-card.tsx`
added). A profile: the role and focus as the setup line, the name and its
one-line description in two voices, filled and outlined pill buttons, a
number strip in the punch voice, section headings in the punch voice, the
section components without shadows, tilt or desk fonts, skills and each job's
stack as plain lines instead of chip clouds, and the coral band replaced by a
quiet "Need a hand with something?" card that links to `/contact` and
`/products`. On a phone the portrait comes first and small, so the screen
opens on who this is.
Review fixes: the number strip stays two columns until the card is wide,
hover lift respects reduced motion, the name alone is the h1 (the
description is its own paragraph), and the disclosure toggles underline on
hover. Shahid's profile gains his current role: Software Engineer II at
UsefulBI Corporation since September 2026 (full stack: backend code, code
review, system design; Python, FastAPI, React, Kubernetes, AWS). Only the
public stack is listed, nothing about the employer's internal systems.

## [2026-12-12] content | engineers | Shahid's current role, written in full (#167)

His UsefulBI Corporation role becomes Software Engineer II (SDE 2), a
full-stack role on an AI product on AWS: a rewritten summary, five
highlights and the stack (FastAPI and Python, React and TypeScript, EKS with
Helm, Bedrock, SQS, S3, SES, Lambda, CloudWatch, Secrets Manager, GitHub
Actions with OIDC), written from his own description of the stack. It missed
#166 because its commit subject started with a capital letter and the hook
refused it.

## [2026-12-12] feat | site | privacy, terms and services in the new look (#168)

The last pages in the older look move over. `PageIntro` becomes the
two-voice hero shared with about, contact and the engineers; privacy and
terms keep their text under punch-voice headings on the white desk ground;
`/services` shows its areas as soft colour tiles numbered `// 01` (design
ref 04), the tech stack keeps its logos and turns its chip cloud into one
plain line, and each service page's offerings become plain bordered cards.
Both legal pages called Binary Semaphore "a software studio", which
contradicts the positioning (not a company), so that phrase now says what
the site is: two engineers showing what they build.

## [2026-12-12] fix | ci | the engineer profile smoke test no longer flakes, and failures keep their traces (#169)

The profile test waited for the full load event, every image included, and
timed out on #167 and #168 while passing on main, on a rerun and locally. It
now waits for the document, which is all it checks. Failed smoke runs upload
their Playwright traces for a week. #167 had been merged on that red run;
lessons.md records both mistakes (merging without reading results, a
refused commit going unnoticed).

## [2026-12-12] feat | header | the header redesigned, and two accent colours (#171)

Shahid found the bar generic: a crowded left cluster, a long empty middle,
a Sign in pill that took space for little, and a current item marked only by
a dot. Now three zones after design ref 03 (the mark left, the places
centred, round controls right), the nav in Inter (the headline face), the
current place in brand blue with a blue dot (header and phone tab bar
alike), and the account as one round button with a tooltip. Two accent
tokens join the palette: `--brand` (#0072b5, the logo's azure deepened to
5.15:1 for small text, for where you are and what you can act on) and
`--warm` (#e2531f, large headline emphasis only), plus `--brand-deep` (the
logo's navy). The home page's closing heading, "Building something? Bring
the problem.", moves from black to the logo's navy (4.59:1 on coral), with
its button to match. AGENTS.md and the app-feel skill now describe the
coloured current place. Review fixes: the phone tab bar renders outside
the header (the header's backdrop blur had become its containing block and
pinned it to the top), the centred grid uses minmax(0, 1fr) and shows the
mark alone between md and lg so seven places fit, the brand blue has a dark
value (#5cb8f5) for pages outside the new look, and Inter applies to the
nav only inside it (`desk:font-punch`), so no face jumps while a page
loads.

## [2026-12-12] feat | services | service pages with something to look at (#172)

Shahid: the three service pages were blank text. Each now has a working
figure beside its overview (the guide's retrieval pipeline for applied AI,
its queue and capacity simulator for distributed systems, a "tool that
disappears" path figure with tips for developer tools), its offerings as
numbered colour tiles, the products that show the work, and three guide
chapters to go deeper.
One product runs full width with its picture beside its words. The mapping
lives with each service in `site.ts`. Also: `todo.md` ticks the header
(#171) and gains a rule, in the wiki README and AGENTS.md, that every pull
request keeps it current.

Shahid also asked for the old cover photos to go: product cards on the
service pages and the engineer profiles now show each product's drawing on
its colour (`product-art.tsx`), the same as the home page and `/products`.
Learn gained a drawing (an open notebook, one line marked). `cover` is gone
from projects, and the unused `components/projects.tsx` with it; the files
stay in `public/` because published threads may link them. Review fixes: a
service's figure is typed to a real diagram name or a non-empty path, and a
test checks every product, chapter and diagram a service names. Thread
covers are next, separately.

## [2026-12-12] refactor | ai-stack | reading progress as one record in the browser (#173)

Shahid: tracking progress as a pile of localStorage keys was bad practice,
and it must not need a database or an account. The guide kept 20 or more
keys: `ai-stack:done` held chapter numbers (so a new chapter would move every
tick onto its neighbour), each chapter had its own `ai-stack:read:<slug>`,
and the place was rewritten on every frame of a scroll. Now it is one
versioned record, `ai-stack:progress` (`components/ai-stack/progress.ts`):
chapters by slug (the number looked up), the place with the title its
page showed (an admin edit can change it), anything that no longer names a
real chapter or checklist item dropped on read, read marks for headings a
chapter no longer has forgotten, and a write only when something changed (5
writes for 40 scroll steps, measured). Every read goes to storage, never a
cached copy, so one tab cannot write over another's ticks. The old keys are
merged in when the module loads (numbers turned into slugs) and removed; it
runs on every load, so a tab still on the old code loses nothing. Reverting
this would lose progress saved since, because the old code reads only the
old keys. It stays in the browser on purpose: Safari clears it after seven
days without a visit, an accepted cost for something this light.

## [2026-12-12] feat | products | inode gets its own logo (#174)

inode never had a mark of its own; only Binary Semaphore's. Shahid chose the
pointers mark from several rounds of drawings: a coral square (the index
node) joined by thin lines to three soft dots (the blocks it points at), on
the ink tile the Binary Semaphore mark also uses, after the dots joined by
one line in the illustration references. It is
`public/products/inode/mark.svg`, named by a new `mark` field on a project:
shown above the name on the product page, beside it in the products list, in
place of the letter tile on engineer profiles, and as the tab icon on its
page. Products without a mark keep their letter. Also: two unused constants
in `home/art.tsx` that warned on every push are gone, and a lesson on dev
servers serving stale CSS (the current nav item looked black locally while
the live site was blue).

## [2026-12-12] fix | auth | the sign-in callback no longer redirects off the site (#176)

Found while moving `/login` to the new look. `/auth/callback` redirected to
`${base}${next}` with `next` straight from the URL, so `next=@evil.com`
gave `https://binarysemaphore.com@evil.com`, whose host is evil.com. Anyone
could start a sign-in with that value and send the provider link to someone:
after signing in they would land on the other site (phishing; the session
cookies stay on ours). `src/lib/safe-next.ts` now accepts only a path on this
site, used by the callback and the learn sign-in page, which had its own
copy of a weaker check. The check runs again after parsing, because
resolving dot segments turns `/.//evil.com` into `//evil.com` (the review
caught that), and a repeated `next` (an array) falls back instead of
crashing the learn sign-in page. Tests cover `@`, `//`, `/\`, dot segments,
control characters, arrays and full URLs. The forwarded host the callback puts in
front is accepted only when it is one of ours.

## [2026-12-12] fix | code | the copy button on phones, and a false contrast report (#175)

The copy button on code blocks floated over the top right corner at opacity
0 and appeared on hover, so on a phone it was never seen (and a tap on the
first line's end could copy by surprise). On a coarse pointer it now sits
above the block, always shown, a 44px target. The same invisible button was
why `shoot.mjs` kept reporting code tokens as low contrast on white: it
measured them against the button's background. The checker now skips
elements that paint nothing; the lesson that blamed clipping is corrected.

## [2026-12-12] feat | auth | sign in and account in the new look (#177)

Shahid: the login page was still the older look. `/login` now has a
two-voice heading ("Sign in, and keep what you make here."), the two ways
in on one soft blue block (GitHub filled as the one primary action, Google
white), and what an account is for: the resume builder keeps your resumes,
and the study notebooks are free to read today. Nothing else is claimed,
because nothing else uses an account. `/account` matches: a greeting, who
you are signed in as, sign out, and tiles to the two places. `/login` now
honours `?next=` through `safeNext` (#176), so the account page's own link
back works; it ignored it before. `SignInButtons` gains a `desk` look; the
learn, resume and admin sign-in pages keep theirs, though every page's
waiting label is now "One moment" (from `site.ts`, where the copy lives).
Review fixes: `/login?next=/login` no longer loops for a signed-in visitor;
a failed sign-in keeps `next`; and the copy no longer says one sign-in
covers the subdomains, because the session cookie is per host. Sharing it
would mean a cookie domain in `utils/supabase`, an access change of its
own.

## [2026-12-12] feat | site | the 404 and the error page in the new look (#178)

The last public pages in the older look. The 404 has the header and footer,
a two-voice heading ("Nothing here, but plenty one tap away.") and four
ways out as colour tiles. It serves every host, so on a subdomain (learn,
resume, a product) the header, footer and tiles point at the apex with the
same `linkBase` the product pages use; a path like /threads means nothing on
learn. The error boundary is a client component and cannot render the header
(a server component that reads the session), so it draws its own frame: the
wordmark home, the message, the reference, Try again and Go home.
`global-error.tsx` is unchanged on purpose. Copy is in `site.ts`. Review
fixes: the error boundary is bundled into every route, so it no longer
imports `site.ts` or `DeskPage` (that shipped the whole copy file and the
desk fonts to every page); its copy is `site/error-copy.ts`, which `site.ts`
re-exports. On learn and resume the 404 leads with a tile back to that app.

## [2026-12-12] feat | site | dark mode for the new look, and the switch back (#179)

Shahid: the theme switch was gone since the revamp. The new look now has a
dark palette (`:root.dark:has(.desk)` in `styles/desk.css`), chosen by the
visitor; white stays the default ground. The hard part was paper: white
figures, pastel tiles, coral blocks, grey ink tiles and the sticky quote
must stay light with ink type on a dark desk. Each re-declares the light
tokens for what is drawn on it, and `--ink`/`--paper-white` swap on the dark
page itself, so a mark straight on the page (the chapter rail's read
circles, the home page's semaphore figure, filled buttons) turns light.
Code blocks get their own ground (`--code-ground`) instead of
`--foreground`, which made them light in dark. Prose moved from `--ink` to
`--foreground`. `shoot.mjs` gains `--dark`, and measures text in a box that
scrolls sideways where it is visible (a long code line's midpoint can sit
past the edge). Checked: 17 routes clean in dark at both widths, and light
still clean. `todo.md` gains an "In progress" and an "Up next" section,
rewritten at every merge (Shahid: he wants to see what is moving). Review
fixes: a pale pastel shown on hover or when open (the home FAQ, guide search
results) mixed with the dark ground into a mid grey under light text, so
those states take `bg-inset` in dark; and the checker now clips text both
ways, through nested boxes.

## [2026-12-12] feat | threads | drawn covers in place of the stock photos (#180)

Shahid: the old cover photos looked odd in the new look. Each of the nine
threads now has a drawing of the idea it explains, in the product art's
language (few marks, flat colour, one ink line): a token and a gate for the
semaphore, a query and its three nearest for semantic search, notes and a
model joined by one plug for MCP, data inside the machine for running on
your own device, a long bar and a short one for the Go port, a ticked
upgrade list, a clock and the runs it starts, JSX becoming a call, and a
strong and a weak reference for WeakRef. A thread without its own drawing
gets a generic one, so none ships bare. `components/threads/thread-art.tsx`
replaces `lib/thread-covers.ts`; the eight photos and their credits are
gone, and the mdx-thread skill says how to add a drawing. The wide covers
are shorter (3:1 on the index, 5:2 on a thread) so a drawing is not blown
up. Also: `shoot.mjs` lists text painted through `background-clip: text`
(the `<Bold>` pen mark) for a check by eye, instead of failing it as white
on white. And `check.sh` fails on merge conflict markers in a changed file: a
conflicted stash pop put markers in `shoot.mjs` and only the pre-push lint
caught them (lessons.md). Review fixes: the marker check reads only changed files, catches every
marker shape, and cannot hang on empty input; the cover test fails when a
thread is coloured but not drawn; the content-editing skill points at the
new file; and AGENTS.md says the short labels inside a drawing live with it.

## [2026-12-13] docs | skills | skills for chapters, figure tips, and the wiki and releases (#181)

Shahid asked why the project had so few skills for the work done most. Three
new ones, under `.agents/skills/` and linked from `.claude/skills/`:
`guide-chapter` (where a chapter lives, the house rules for its prose, and
the scripts that were living in a session scratchpad: `assemble.py` stitches
real code and its real output into a chapter, `verify.sh` runs every block
with plain Python and counts dashes and clock words, `compile.mjs` compiles
the body with the chapter plugins, `publish.sh` backs up the live row and
writes the new one); `figure-tips` (the figure kinds, the tip rules, the test
that holds them); and `wiki-release` (the log, `todo.md`'s In progress, the
rebase two open pull requests need, and cutting a release). AGENTS.md points
at them. Review fixes, all tested: a `run.py` step writes the output files
`assemble.py` needs (the order was circular); `verify.sh` and every script
exit non-zero on failure and work from outside the repo; `compile.mjs`
mirrors the site's chapter plugins exactly and fails on a formula KaTeX
cannot set (runtime.tsx points back to it); `publish.sh` validates the slug,
backs up drafts through the management API, and checks one row changed.
Publishing the live foundation-models body back left its checksum the same. A second review's fixes, tested the same way: the assembled chapter lands
where the next step looks; `verify.sh` checks every `<Diagram name>` against
the registry, runs blocks in chapter order (not pycon transcripts, no
duplicate names), and leaves a hash that `publish.sh` requires; publish reads
the token from the environment or through zsh, never by sourcing a zsh file
in bash.

## [2026-12-13] release | process | 0.9.0

The rest of the site in the new look and dark mode (#166 to #181): sign in
and account, engineers, services, privacy, terms, the 404 and the error page;
dark mode with the switch back; drawn thread covers and inode's logo; reading
progress rebuilt on one record; the sign-in redirect fix; and skills for
chapters, figure tips and releases. Gathered into `CHANGELOG.md`;
`package.json` at 0.9.0, tagged `v0.9.0` on merge (#182).

## [2026-12-13] feat | ai-stack | a trail that names the section you are in (#183)

The learning tree, phase 3 (Shahid's idea: every part of the guide has a
parent, siblings and children, and a reader should know where they are). On
screens too narrow for the rail beside the text, a slim bar sticks under the
header once the first section is reached and names it ("7.3 Choosing well
and failing well, 3 of 12"); a tap opens a sheet of every section in the
chapter, read ones ticked and the current one marked, with the way back to
the chapter's start. The rail works out where the reader is and publishes
it (`useHere`), so the two never disagree. A link in the sheet closes it
before scrolling (the open sheet locks the page), and headings leave room
for the trail when jumped to. Also: the header is solid. Its translucent
background let page text ghost through, unblurred, because the blur never
reached the isolated page layer. Review fixes: the trail is fixed under the header
rather than sticky in the text column, so it takes no room while hidden and
spans a tablet's width; "back to the start" leaves focus on the breadcrumb;
the larger heading margin applies to chapters only; read time is measured
under the trail; and the sheet closes if the screen grows past lg.

## [2026-12-13] feat | ai-stack | the chapters' links, drawn as a hub chart (#184)

The learning tree, phase 4, after reference 09 (categories as hubs, items on
an arc). The contents switch gains a fourth view, Links: the three parts as
coloured hubs, the seventeen chapters on an arc, and a line from a part to
every chapter its chapters cite, coloured by the citing part. Picking a
chapter (click, tap, Enter or Space) lights its links and lists what it
leans on and what leans on it, with links to read them; with nothing picked
it names the most leaned-on chapter (today chapter 5, by 13 chapters). On a
phone the drawing would be too small to tap, so the same facts are a list.
The links come from the chapters' own "(chapter 5)" citations, parsed by
`lib/guide-links.ts` (tested) from the same read of the bodies that builds
the contents (`getGuideIndex`), so it costs no extra query: 130 links today. Review fixes: a citation in code, in the
further reading list ("chapter 3 of" another book) or a section number
("chapter 5.3") is not a link; the picked chapter's own links start at it;
the spoken update follows a pick, never a hover; a separate focus ring;
"Show every section" hides in this view; `getContents` is gone.

## [2026-12-13] feat | ai-stack | Part IV, and chapter 18: neural networks and training (#185)

The five new chapters (from the gaps found when the guide was deepened) go
in a new Part IV, "Under the hood", as chapters 18 to 22. They go at the end
on purpose: chapters cite each other by number (130 links) and the checklist
points at numbers, so inserting one in the middle would quietly break both.
A test now holds every part to one unbroken run of numbers. The guide says
"Twenty-two chapters in four parts"; the unwritten ones show as being
written. Part IV has a project, a pear tone, an olive line in the links
chart (5.4:1 on white), and the chart is taller so 22 chapters fit.

Chapter 18 (neural networks and training, 4,635 words, ten figures with
tips): a neuron, gradient descent on one hill at three learning rates (0.1
converges, 0.9 bounces, 1.1 diverges), one step of backpropagation by hand,
a 40-line autograd engine that reproduces it exactly, a 33-parameter network
trained on two moons in plain Python (a plateau at 81%, then 99% on
validation), overfitting made on purpose (training loss 0.001 while
validation loss climbs from 0.599 to 1.201), and the step to billions of
parameters (Adam, 16-bit training, 6ND, about 20 tokens per parameter).
Every number came from running the code or from a cited paper; the body was
verified with the guide-chapter skill and is published to Postgres once
this merges (its own log entry records it).
Glossary: ten new terms. Review fixes: the home page's number and
the guide's copy count chapters a reader can open, not the plan ("the last
few being written"); a chapter's "Next chapter" card appears only when the
next one is written; the new glossary terms go at the end.

## [2026-12-13] content | ai-stack | chapter 18 published

Chapter 18, neural networks and training, published to Postgres after #185
merged and its production deploy finished, so the figures it names existed
first: a new draft row, the body written by the guide-chapter skill's
`publish.sh` (verified hash, backup, one row changed), then marked
published. 28,311 characters, 23 minutes. The home page's count of readable
chapters went from 17 to 18.

## [2026-12-13] feat | ai-stack | chapter 19: inference serving (#186)

Ten figures with tips and three glossary terms (batch, grouped-query
attention, time to first token) for chapter 19, whose body (3,528 words) is
published once this merges. What it teaches, every number from a run of its
plain-Python simulations or a cited source: why a batch shares the weight
read; static against continuous batching on the same 64 requests (4.45
against 7.60 tokens a step, the median finish from step 1,364 to 781); the
KV cache of Llama 3 8B from its real config (128 KiB a token, 1 GiB for
8,192 tokens, so 59 long sequences beside 16-bit weights and only 70 with
4-bit ones); paging (62% of memory wasted by reserving the maximum, 1% in
pages of 16; vLLM's reported 2 to 4 times the throughput); speculative
decoding's expected tokens per pass, checked by simulation (3.36 at
acceptance 0.8 with four guesses); quantization by workload; and latency as
percentiles. Review fixes: the KV figure names KV heads (8 of 32), the
latency tail says it is mostly queueing in the 64-at-once run, the
quantization grid puts weights first for small batches, and "batch" is
defined for training and serving alike.

## [2026-12-13] content | ai-stack | chapter 19 published

Chapter 19, inference serving, published to Postgres after #186 merged and
deployed, the same way as chapter 18: a draft row, the verified body through
`publish.sh`, then marked published. 21,330 characters, 17 minutes; the
live page shows the chapter, not the being-written stub.

## [2026-12-13] feat | ai-stack | chapters 20 to 22: context, agents, generation (#187)

The last three chapters of Part IV in one pull request, because each adds
its figures at the top of the same file and three in a row would have
conflicted: 29 figures with tips and four glossary terms (compaction,
trajectory, durable execution, diffusion). The bodies (3,500, 3,465 and
3,382 words, each verified with the guide-chapter skill) are published
once this merges and deploys.

- Chapter 20, context engineering: packing a window by priority, order and
  "lost in the middle" (Liu and others), compaction (123,000 input tokens
  for forty turns without it, 50,100 with), retrieval against putting a
  whole manual in (2.5% against 98% relevant), tool results trimmed from
  4,633 tokens to 47, and Anthropic's long-task patterns.
- Chapter 21, agents in depth: pass@k against pass^k (τ-bench), scoring
  trajectories, resuming after a crash, idempotency keys so a retry sends
  one email, when several agents pay (Anthropic's 4 and 15 times the tokens
  of a chat), and screen-using agents.
- Chapter 22, image and audio generation: diffusion in one dimension with
  the DDPM schedule (noise back to the data's shape: spread 2.03 against
  2.04), classifier-free guidance, latents 48 times smaller than pixels,
  speech, and judging and labelling generated media.

Review fixes: √ᾱ at the last step is 0.0064, under 1% of the signal (the
run prints it rounded as 0.01), not "about 0.0066"; and a caption named four
methods where the figure draws three. The review also caught "an agent
working for hours" against the guide's rule of no weeks or hours anywhere.
A search of all five new chapters found six more such phrases, figures of
speech rather than schedules ("the first week you take wrong turns", "cups
an hour", "for a week"); all are reworded, and chapters 18 and 19, already
live, were republished. The guide-chapter skill's check now lists any such
time word for a check by eye (and still fails on a real schedule), because
the old pattern caught "week 2" but not "the first week".

## [2026-12-13] content | ai-stack | chapters 20 to 22 published

Context engineering, agents in depth, and image and audio generation,
published to Postgres after #187 merged and deployed (a draft row each, the
verified body through `publish.sh`, then marked published): 21,044, 21,015
and 20,200 characters; 17, 17 and 16 minutes. All 22 chapters are live and
the home page counts 22. Chapters 18 and 19 were republished with the
reworded time phrases. The production pages were checked in light and dark.

## [2026-12-13] release | process | 0.10.0

Part IV and its five chapters, the chapter trail on narrow screens, the
Links view, a solid header, and honest chapter counts (#183 to #187),
gathered into `CHANGELOG.md`; `package.json` at 0.10.0, tagged `v0.10.0`
on merge (#188). The guide's copy no longer says the fourth part is being
written, now that it is all live.

## [2026-12-13] ops | social | carousel brief sent to inode-studio (#189)

With 0.10.0 live and nothing else of ours left, the inode-studio session got
the brief for an Instagram carousel and a LinkedIn PDF about the revamped
site: what changed, the brand rules, real screenshots only, honest numbers.
It makes drafts for Shahid and posts nothing itself.

## [2026-12-13] feat | contact | a Discord invite that never expires, Discord back on contact (#190)

The old invite had expired, so every Discord link on the site (the footer,
learn, `/discord`) led to "Unknown Invite". Shahid made a new one in #welcome
with no expiry and no use limit, checked against Discord's API before it went
in `site.discord`. The contact page lists Discord again among the other ways,
linked through `/discord` rather than the invite, so the next change is one
edit. Also recorded: the local Ollama models (five, 3.8 GB) were deleted.

## [2026-12-13] feat | home | the hero reworked from Shahid's references (#191)

Shahid asked for a new font and colour in the hero, then sent references
(soft UI, font pairings, crayon drawings). What ships:

- Copy: the setup line is `wait(); signal(); ship();` in mono, and the
  heading reads "We build / AI systems, / distributed systems / and the tools
  to build them." (`site.hero`, lines of parts so each area keeps its ink).
- "We build" is solid black and shadowed (`.soft-emboss`: a short stepped
  extrusion and a soft drop). The areas sit under it in a thin sans (Inter
  300), in the same ink, copied from Shahid's "Clarity / before you build"
  reference. Hand, serif, italic, bold caps and per-area colours were tried
  and rejected.
- The figure is a crayon line (an SVG turbulence filter) that loops over flat
  shapes on a raised sage panel, straightens and ends at signal(); the
  travelling token now comes to rest in the centre of the end node.
- `.soft-raised` and `.soft-pressed` hold the soft UI recipe for the next
  items on the home page. `shoot.mjs` measures outlined type by its edge.

## [2026-12-14] feat | home | the launcher tiles raised and pressable (#192)

The first soft UI item after the hero, copied from Shahid's references (the
raised squircle cards and the round keys). The four tiles under the hero
keep their colours, text and layout and become raised solid cards: a soft
shade down-right, a glow up-left on the face. On hover they lift a little,
on tap they sink in (`.soft-tap`). The arrow circle is a raised round key
that presses in while its card is hovered (`.soft-key`).

## [2026-12-14] feat | header | the navigation as plain icons with very tiny names (#193)

From the icons of Shahid's navbar reference, and confirmed with him before
this build: on desktop every place is a plain line icon with a very tiny
name under it, straight in the header with nothing around or behind it; the
current place is a heavier icon with its name in full ink. The theme and
account controls are plain icons too. On phones the same icons sit in a
plain floating white bar (`.nav-bar`, a rounded rectangle, not a pill), dark
in dark mode. The guide's place is "AI" with a coloured bar mark copied from his reference (`AiMarkIcon`, `ai-mark-*` tokens) and products a box; five icons are
new (engineers, learn, resume, about), and `src/components/nav-icons.ts`
maps every place to its icon. Tried and rejected on the way: a raised
capsule, a pressed pill, a keycap for the current place, raised round keys.
||||||| parent of 5717c1e (feat(ai-stack): the links view easier to use)
## [2026-12-14] feat | ai-stack | the Links view easier to use (#194)

Shahid found the Links view impressive but hard to use, and picked four
changes. It opens calm, the lines barely there, with a line above the
drawing saying what picking does. Picking a chapter opens a card beside it
(what it leans on, what leans on it, open the chapter; Escape or the close
button shuts it) in place of the panel under the drawing. The picked
chapter's own lines carry an arrow, solid to what it leans on and dashed
from what leans on it, and the legend says so. "What to read first" numbers
the earlier chapters it leans on, and theirs, in chapter order, on the
drawing and in the card; only citations back to an earlier chapter count,
since following every citation pulled in nearly the whole guide.
||||||| parent of 5c6b4e8 (feat(brand): the logo recoloured and played once on a visit)

## [2026-12-14] feat | brand | the logo recoloured and played once on a visit (#195)

Shahid wanted the logo in new colours with the same shapes, animated once
when someone visits or refreshes, and on the hero; he left the choices to
us. The logo is now drawn inline (`components/brand-logo.tsx`, shapes in
`brand-shapes.ts`) in the `logo-*` tokens: a black tile and wordmark with
the logo's own azure dot (light on the dark desk). A coral dot was tried and
rejected: the logo's dot is never red. In the header it plays
once per page load: the tile pops, the b rises, the dot drops with a small
bounce, the wordmark types in, its dot lands last; moving between pages
does not replay it, and with reduced motion it is still. A version that put
the "b." tile at the end of the hero figure's line was rejected; the line
ends at its plain node. The footer, learn and resume bars and the files in
`public/brand/` use the same colours. The favicon and share images are not
changed yet.

## [2026-12-14] feat | brand | a custom cursor (#196)

Shahid asked whether the site could have its own cursor; he left the design
to us. On a mouse the pointer is an ink arrow with a white edge (so it reads
on light and dark pages) and the logo's azure dot beside it
(`public/cursor/arrow.svg`, rules in globals.css). Links and buttons keep
the system hand and text fields the text cursor; touch screens never see it.

## [2026-12-14] feat | site | every page in the home hero's look (#197)

Shahid asked for the whole site to follow the references the home hero
was built from. Every page heading now reads the same way: a small mono
setup line with the coral dot, the statement solid and shadowed
(`.soft-emboss`), and the second line in a thin sans in the same ink, no
serif and no italic (`TwoVoiceHeading`, `PageIntro` and each page's own
hero). Large intro lines (thread descriptions, chapter summaries, product
ledes, profile taglines) moved from the serif italic to the thin sans, and
prose headings in threads and chapters to the solid sans. Coloured tiles and
panels are raised (`.soft-raised`, lifting and pressing where they move),
bordered white cards lost the border for the same depth, and the primary
black buttons are solid (`.soft-btn`). Learn, Resume and Admin keep their own
look; the chapter diagrams are unchanged.

## [2026-12-14] feat | brand | the favicon and share images in the new logo colours (#197)

The favicon (`src/app/icon.svg`, `public/brand/icon.svg`) and the home-screen
icon (`apple-icon.png`, rendered again from the svg) now use the new logo
colours: a black b with the azure dot.
