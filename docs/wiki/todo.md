# To do

Everything on the website, done or not, in one list Shahid can check. Tick a
box only when the change is merged and live; give the pull request. `now.md`
says where things stand in a sentence; this is the full list.

Last checked: 2026-12-13, against `main` (every `page.tsx` inspected for the
new look, not from memory).

## In progress

What is being built right now, with its pull request or branch. Every merge
rewrites this section to match what is still in flight at that moment, so
the copy on `main` is never more than one merge out of date.

- The Instagram carousel about the revamped site: briefed to the inode-studio
  session on 2026-12-13; it shows Shahid drafts before anything is posted.
- The navigation as plain icons with very tiny names (#193,
  `feat/capsule-nav`).

## Up next, in order

1. Waiting on Shahid: the "ask about this chapter" panel
2. Shahid reviews the carousel drafts from inode-studio

## Pages in the new look

The new look: white ground, headings in two voices, soft colour blocks,
`DeskPage` or `FieldPage`.

- [x] Home `/` (#134)
- [x] AI guide `/ai-stack`, every chapter (#135, #140)
- [x] Products `/products` and each product (#138)
- [x] Threads `/threads` and each thread (#151)
- [x] About `/about` (#153)
- [x] Contact `/contact` (#158)
- [x] Engineers `/engineers` and each profile (#166, #167)
- [x] Privacy `/privacy` and terms `/terms` (#168)
- [x] Services `/services`, `/services/applied-ai`,
      `/services/distributed-systems`, `/services/developer-tools` (#168)
- [x] Service pages with visuals: a working figure beside the overview,
      offerings as colour tiles, the products that show the work, guide
      chapters to go deeper (#172)
- [x] Sign in `/login`, which now returns you to the page that asked (#177)
- [x] Account `/account` (#177)
- [x] Not found and error pages in the new look (#178); `global-error.tsx`
      stays plain and inline on purpose, since it replaces the whole document
      when the root layout itself fails
- [ ] Learn, `learn.binarysemaphore.com` (its own look; decide whether it
      moves)
- [ ] Resume app, `resume.binarysemaphore.com` (its own look; decide
      whether it moves)
- [ ] Admin, `root.binarysemaphore.com` (internal; lowest priority)

## Site-wide

- [x] The logo in new colours (ink, coral dot), played once on a visit in the
      header, landing at the end of the hero figure's line (#195)
- [x] The favicon, home-screen icon and thread share image in the new logo
      colours (#197)
- [x] A custom cursor: an ink arrow with the coral dot, mouse only (#196)

- [x] Home hero from Shahid's references: "We build" solid and shadowed, the
      areas in a thin sans in one ink, `wait(); signal(); ship();`, the
      crayon figure on a raised panel, its token ending in the signal node
      (#191)
- [x] Soft UI on the launcher tiles: raised, lift on hover, sink on tap, the
      arrow a round key (#192)
- [x] The navigation as plain line icons with very tiny names, the current
      place darker, nothing around any item; a plain floating bar on phones
      (#193)
- [x] Every page in the home hero's look: solid shadowed statements, thin
      second lines, raised cards and tiles, solid buttons (#197)
- [ ] Learn, Resume and Admin in the same look (not started)

- [x] Header redesign: three zones, Inter, the current place in brand blue,
      a round account button (#171)
- [x] The phone tab bar marks the current place in brand blue (#171)
- [x] Theme switch: a dark palette for the new look, the switch shown again
      (#179)
- [x] Home closing heading in the logo's navy instead of black (#171)
- [x] Product covers: the old cover photos replaced by each product's
      drawing on its colour (service pages, engineer profiles), with a new
      drawing for Learn (#172)
- [x] Thread covers: every thread drawn as the idea it explains, on its own
      colour, in place of the stock photos; a new thread gets a generic
      drawing until it has its own (#180)
- [x] Discord: a new invite that never expires and has no use limit, opening
      in #welcome (#190)
- [x] Discord back on the contact page's "other ways", linked through
      `/discord` so a changed invite is one edit (#190)

## The AI guide

- [x] The Links view: a calm start, a card beside the picked chapter, arrows
      for direction, and a read-first path (#194)

- [x] All 17 chapters rewritten in depth, with verified code (#159 to #164,
      content in Postgres)
- [x] Further reading on every chapter
- [x] Tips on every part of every figure (#161 to #164)
- [x] Reading progress as one record in the browser, no database or
      sign-in: chapters by slug, old keys moved over once, saved only when
      the section changes (#173)
- [x] Inode logo on the site: the pointers mark beside its name on the
      product page and the products list, its tile on engineer profiles, and
      the tab icon on its page (#174)
- [ ] Inode logo in the inode repo (README, its own site)
- [x] Code blocks: the copy button shows above the block on touch screens
      (it only appeared on hover); `shoot.mjs` no longer measures text
      against an invisible overlay (#175)
- [x] The contents as cards, tree and map, behind one switch (#152, #156,
      #160)
- [x] Learning tree phase 3: a where-you-are trail inside a chapter, on
      narrow screens (#183)
- [x] Learning tree phase 4: the chapters' cross-references as a hub chart,
      a fourth contents view, Links (#184)
- [x] Part IV, "Under the hood", for the new chapters: numbered 18 to 22
      at the end, so no citation or checklist number moves (#185)
- [x] Chapter 18: neural networks and training (#185; body published to
      Postgres, live)
- [x] Chapter 19: inference serving (#186; body published, live)
- [x] Chapters 20 to 22: context engineering, agents in depth, image and
      audio generation (#187; bodies published, live)
- [ ] An "ask about this chapter" side panel (waiting on Shahid: model, who
      may ask, a spending cap, whose API key)

## Security

- [x] The sign-in callback could send a signed-in reader to another site
      through `next` (an open redirect); one shared check now (#176)

## Project process

- [x] Wiki log, decisions, lessons, a required CI check (#154)
- [x] A to-do list, kept current by every pull request (#170, #172)
- [x] Smoke tests that do not flake on image loading, and traces kept for
      failures (#169)
- [x] Releases from the log: 0.6.0, 0.7.0, 0.8.0, 0.9.0, 0.10.0 (#188)
- [x] Skills for the work done most lately: `guide-chapter` (write, verify
      and publish a chapter, with its scripts), `figure-tips`, `wiki-release`
      (#181)
- [x] Release 0.9.0 (#182)
- [ ] Screenshots for Ascent and Booking.go (their cards show a colour tile
      until then)
- [x] Remove the local Ollama models: five models, 3.8 GB, deleted
      2026-12-13 with Shahid's go-ahead; the app stays installed

## Last, after everything above

- [x] Brief the inode-studio session to make an Instagram carousel about the
      revamped website (Shahid, 2026-12-12: only when everything else is
      done). Sent 2026-12-13, after 0.10.0 went live (#189)
