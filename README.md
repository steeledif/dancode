# Best in Class

A free living library and thinking studio for modern Renaissance thinkers. Effort over attention.

The plan of record is **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

## This build (Phase 1, first part)

The main pages with **sample content** (from the second Claude Design version, marked as sample on the site):

| Page | Address |
|---|---|
| This Issue's Editorial (home) | `/` |
| The Living Library ("By pillar" / "By topic", pillar filter, date sort, search) | `/library` |
| A work's page (player, mechanism, evidence, key passages, pairing, prompt, previous/next, My Studio beside it) | `/work/[id]` |
| The Classroom: Live classes and Classes | `/classroom` |
| A class's page | `/class/[id]` |
| The Commons (shared notes, pillar tints, flagging) | `/commons` |
| A member's page | `/members/[id]` |
| My Studio (notes, sharing, Mind Map, citations, Citation Ledger) | `/studio` |
| Join: the four-tier growth journey (sign-up form switched off until accounts exist) | `/join` |
| Become a patron, Editorial Standard | `/patron`, `/standard` |

**Highlight to cite** works on any citable text: select a passage and choose Cite.
Saving happens only in the viewer's own browser for now (accounts come in Phase 2).
Not in this part yet: the proper phone design, the Curator's Bench, Letters, real video hosting.

Testing tip: add `?speed=60` to a work's address to play its video 60 times faster.

## Run it

```bash
npm install
npm run dev
```

Next.js 15, React 19, TypeScript, Tailwind CSS 4.
