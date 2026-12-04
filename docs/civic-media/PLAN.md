# CM (Civic Media): the plan

**Value everything, we sort everything.** Short form: **Value everything.** Said aloud and shared as: **CM.**

Owner's idea, 4 December 2026. The sister platform to Best in Class. Plan written 4 December 2026; draft for the owner.

---

## 1. What CM is, in one paragraph

CM is an open platform where anyone can post anything, at any level, from jokes and junk to instructions and facts.
Nothing is silenced for being low-brow. In return for that freedom, **every creator labels what they made** (which of the
eight frames it is) and **owns how it travels**. The label stays on screen the whole time the post is being read or
watched. **Every reader can say how they actually took it.** The gap between the creator's label and the readers' readings
is shown openly. That gap is what CM measures, and it is the test of the theory in docs/ideas/concepts-and-context.md.

## 2. Why it exists (the theory it tests)

- Words travel and land somewhere. The frame decides where they are meant to land (play lands in the moment; fact lands
  in your picture of reality). Trouble starts when words made in one frame are taken in another: a **context leak**.
- Best in Class ("A civil medium") is the curated library: we choose what goes in. It can't show what happens in the
  wild. CM is the wild, with instruments fitted.
- If the theory is right, three things should show up in CM's numbers:
  1. Labelled content leaks less than unlabelled content would (readers' readings match the label more often).
  2. Some frames leak much more than others (we expect satire and persuasion to be taken as fact; play to be carried
     into life).
  3. Readers who practise reading (the Best in Class reading practice) match labels more often and take smaller doses.

## 3. The names

| Use | Wording |
|---|---|
| Name | **CM** (in full: Civic Media) |
| Tagline, long | **Value everything, we sort everything.** |
| Tagline, short | **Value everything.** |
| Best in Class's line | A civil medium. (Kept; the two sit side by side as sister sites.) |

"Value everything" = nothing is thrown away or silenced. "We sort everything" = everything goes on the right shelf (its
frame), so a reader always knows what kind of thing they are taking in, and can choose how much of each.

Open point for the owner: whether to show "Civic Media" in full anywhere, or only "CM" (as "BBC" does).

## 4. The rules (short)

1. **Post anything legal.** Any frame, any quality.
2. **Label it.** One of the eight frames, plus who it is for (all ages, 13+, 18+). Adverts and anything sponsored also say
   who paid. The label is required; there is no "unlabelled".
3. **Own it.** Posting means ticking: "I made this as ⟨frame⟩, and I take responsibility for how it travels."
4. **The label stays on.** It is pinned to the post while it is on screen (a rating plate, not a warning you click past).
5. **Readers say how they took it.** One tap for the frame they took it as; optionally the me test, the everyone test and
   the dose. Private: only totals are shown, never who.
6. **Mislabelling is counterfeit.** A label that lies (an advert labelled story, persuasion labelled fact) is the only
   thing that costs a creator standing. It is decided by the editor on a report, not by votes.
7. **Removal only for law and safety.** Illegal or dangerous content is hidden or removed by the editor. Low value is
   never a reason.
8. **Relabelling is allowed but logged**, and the log is public on the post ("relabelled once, from fact to opinion").

## 5. What people see

### For a reader
- **The shelves.** The feed is sorted by frame, never by an engagement score. Eight shelves (Play … Fact), each its own
  colour and rung. Newest first within a shelf. No likes, no follower counts, no recommendations engine.
- **The dose dial.** Each reader sets how much of each frame they want a day (e.g. Play up to 10, Advert none). CM stops
  showing a shelf when its dose is reached and says so. "Value everything" includes your time.
- **The pinned label** on every post: frame, audience, who paid (if any), and the creator's label record.
- **"How did you take it?"** under each post: the frame you took it as (one tap), then optional me test (better / same /
  worse for me), everyone test (yes / a correction, with the correction written), and dose (once / sometimes / often).
- **After answering, the gap:** a bar of how readers took it against the label ("62% took this as Play, as labelled;
  30% as Opinion; 8% as Fact"). Shown only after you answer, so you aren't steered.
- **Report:** illegal, unsafe, or counterfeit label.

### For a creator
- **Post:** title, words, an optional link (https only), the frame picker (each frame with where it lands and how it
  should be taken), audience, who paid, and the pledge tick.
- **Counterfeit check before posting:** if the words look like a different frame (sales words in a "story", "studies
  show" in a "play" post), CM asks "Is this really ⟨frame⟩?" (a nudge, never a block). Loaded words get the "Which sense
  do you mean?" prompt from Best in Class.
- **Label record:** across all your posts, how often readers took them as you labelled them. This is the creator's only
  public score. It rewards honest labelling, not attention.

### For the owner (the editor)
- Reports queue (counterfeit, illegal, unsafe), hide/remove with a reason, label history.
- The research view: leak rates per frame, per audience, over time; how practised readers differ. Totals only.

## 5a. The look (owner, 4 Dec 2026)

"More welcoming to all genres and aspects of life… similar-ish to YouTube, with our own twist." CM looks and feels like
a current video platform, not like Best in Class: white page, Roboto, a top bar with search and Create, a side menu on
computers and tabs along the bottom on phones, topic chips (Music, Comedy, Gaming, Food, Sport, News, Learning, DIY,
Pets, Nature, Travel, Style, Life), thumbnail cards with round avatars, and a watch page with more from the same shelf
down the side. YouTube links play inside a post.

**Our twist:** the frame badge sits on every thumbnail (where others show the length); the label is pinned under the
top bar while a post is open; "How did you take it?" sits where like buttons would be; the home page is rows sorted
by shelf, never by popularity; no likes, views, subscriber counts or trending. The only shared parts with Best in
Class are the eight frames and their colours.

## 6. How it fits with Best in Class

- **Same code, its own database.** The owner made CM its own Supabase project (4 Dec 2026), so CM's posts, readers and
  sign-ins are kept apart from Best in Class's. supabase/cm.sql sets it up on its own (it makes a small `profiles`
  table of its own). Its keys go into Vercel under CM's own names: `CM_SUPABASE_URL`, `CM_SUPABASE_ANON_KEY` and
  (marked Sensitive) `CM_SUPABASE_SERVICE_ROLE_KEY`, so they never mix with Best in Class's. One sign-in for both sites
  can come later if wanted. Note: Supabase's free plan allows two active projects per organisation; ProBits and CM
  now use both, so Best in Class's own project will need a paid plan, a second organisation, or to share CM's.
- **Its own look and address.** CM has its own header, colours and footer; Best in Class's menus never appear inside it.
  At first it lives at `/cm` on the Best in Class site; once the owner buys a domain, the domain points at the same
  site and is sent to `/cm` (a small rewrite). No second Vercel project needed.
- **Links both ways.** Best in Class's reading pages point to CM as "see the theory tested in the open"; CM points to
  "How to read anything" and the reading practice.
- **Shared parts:** the eight frames, the six steps, the grading words, the sense prompt (src/lib/reading.ts).

## 7. Build stages

| Stage | What | Needs | Status |
|---|---|---|---|
| **0** | Plan (this file) and database rules (supabase/cm.sql, tested on Postgres 16) | — | Done |
| **1** | **Front end that works in the browser alone:** shelves, pinned labels, dose dial, post form with pledge and counterfeit nudge, "How did you take it?", the gap bar, label record, the rules page. Posts and readings are kept in this browser only; the starter posts and the "other readers" totals are clearly marked as samples. | — | Building now |
| **2** | **Accounts and real saving:** sign-in, posts, readings and reports saved; the gap from real readers; label records from real data. | CM's Supabase keys in Vercel | Project made 4 Dec; waits for cm.sql to be run and the keys |
| **3** | **Editor tools:** reports queue, hide/remove, label history, research view. | Stage 2 | |
| **4** | **Safety and law before opening to the public** (below). | Owner decisions | |
| **5** | **Own domain**, launch to a small invited group first, then open. | Domain, stage 4 | |
| Later | Images and video (storage + moderation), creator profiles, reading-skill badges from Best in Class shown beside readings, open research exports. | | |

## 8. Safety and the law (must be done before CM opens to the public)

CM lets the public post, so it is a "user-to-user service" under the UK **Online Safety Act 2023**. Before opening:

- **Illegal content risk assessment** and a written process for finding and removing illegal content quickly.
- **Children's risk assessment**: CM will allow 13–17s, so the children's safety duties apply. The 18+ shelf needs proper
  **age assurance** (self-declared age is not enough for adult content). Simplest safe start: no 18+ shelf at launch.
- **Reporting and complaints** that work and get answered (the report button and the editor's queue).
- **Terms of service** that say all this plainly, and a privacy notice (UK GDPR: readings are personal data; keep totals
  only in public, let people take back readings and delete their account).
- Advertising: adverts must say who paid (CAP Code / ASA). CM's advert label does this.
- Check with Ofcom's current codes and guidance, and ideally a solicitor, before launch. (None of this is legal advice.)

## 9. Decisions for the owner

1. Show "Civic Media" in full anywhere, or only "CM"?
2. Allow an 18+ shelf at all? (Recommended: not at launch.)
3. Minimum age: 13, as Best in Class, or 16 for an open platform? (Recommended: 16 at launch.)
4. Text and links only at launch, or images too? (Recommended: text and links; images later, with moderation.)
5. The domain to buy.
6. Who decides counterfeit reports at first: only the owner, or trusted Best in Class curators too?

## 10. What we will not build

Likes, follower counts, view counts, "trending", infinite scroll, notifications that call you back, recommendation by
engagement, paid boosting. Sorting is by frame and time only. That is what "we sort everything" means.
