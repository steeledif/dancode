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
5. **Three marks on the same scale** (owner, 4 Dec 2026; §4a): the maker's label, the community's rating and, for some
   posts, a moderator's grade. Readers also say how it landed for them. Private: only totals are shown, never who.
6. **Mislabelling is counterfeit.** A label that lies (an advert labelled story, persuasion labelled fact) is the only
   thing that costs a creator standing. It is decided by moderators (§4a), never by votes alone.
7. **Removal only for law and safety.** Illegal or dangerous content is hidden or removed by the editor. Low value is
   never a reason.
8. **Relabelling is allowed but logged**, and the log is public on the post ("relabelled once, from fact to opinion").

## 3a. The frames are a draft until locked (owner, 4 Dec 2026)

The eight frames were drawn up quickly and need more thought, both what they are and how they are derived. They live in
one place in the code (src/lib/reading.ts, shared by Best in Class and CM), so **until real ratings exist, changing
them is easy** (cm.sql names them in its check rules; a two-minute edit before it is in use).

- **Before the public opens:** change them freely, including during a private test. Nothing is lost.
- **At launch:** lock them as **frames version 1**.
- **After that:** a change makes version 2. Every label, rating and grade stores the version it was made against, and a
  written mapping says how the old frames map to the new ones, so old and new data can still be compared honestly
  (changing the scale mid-test would otherwise break the comparison CM exists to make).
- **How to test a set of frames:** have people sort a pile of real posts without talking to each other. A frame people
  keep disagreeing on isn't clear enough; one hardly ever used may not be needed; posts that fit nowhere mean one is
  missing.

## 4a. Three marks: maker, community, moderator (owner, 4 Dec 2026)

One label from the maker is a claim. Three marks on the same scale (the eight frames) make it checkable, the way
engineering checks a design value against a measured value and an inspector's verdict.

| Mark | Who | The question | Like |
|---|---|---|---|
| **Made as** | The maker | "What did I make?" | The design value |
| **Readers say** | The community | "What is this?" | The measured value |
| **Checked** | A moderator | "What is this, judged against the standard?" | The inspector's verdict |

All three agree: the label can be trusted. They disagree: the gap is the story.

**Two different questions for readers.** "What is it?" (the community rating; checks the label is honest) is not the same
as "How did it land for me?" (reception; measures context leaks: someone can take satire as fact by mistake, yet say it
*is* satire when asked). The main one-tap question becomes **"What is it?"**; **"How did it land for you?"** stays as an
optional second tap, with the me test, the everyone test and the dose after it.

**Moderator grading**
- **Not every post.** Moderators grade a random sample (so the numbers stay honest) plus posts that are flagged: a big gap
  between the maker and the community, a "the label lies" report, or a post that reaches many people (the further it
  reaches, the higher the standard).
- **Trained and checked.** The qualification is Best in Class's reading practice (reaching "Careful reader"), plus CM's
  own short course on the frames. Moderators also grade some of the same posts without seeing each other's grades, so
  their agreement is measured; a moderator who drifts is re-trained. This is "interpretation as a taught, graded skill"
  doing a real job.
- **Named and appealable.** A grade shows which moderator made it (a moderator name, not a private identity). A maker can
  appeal once; a second, different moderator decides.
- **Who (decided by the owner, 4 Dec 2026):** only the owner at first. Trained volunteers (as Best in Class's curators) come
  later, when the owner decides. Until there are two or more moderators, blind double-grading and agreement scores wait,
  and an appeal goes back to the owner for a second look.

**Protecting the community rating from a mob** (convergence, not majority)
- **Reading score:** each reader's ratings are compared with moderator grades on checked posts. Careful readers count for
  more; a reader's score is private to them.
- **Bridging:** a community rating only counts as settled when people who usually disagree with each other agree (the
  method behind X's Community Notes), so a group can't gang up on a post.
- **Show the count:** "Readers say Advert (84% of 74)". Under 10 ratings (decided by the owner, 4 Dec 2026) it shows "Not enough
  ratings yet", so three votes never look like a verdict.

**When the marks disagree**
- The maker's label always stays: it is their claim and their responsibility.
- When the moderator's grade and the settled community rating both differ from the label, the post shows **"Label
  disputed"** beside it. The maker can relabel (shown in the label's history) or appeal.
- Disputed labels that are upheld, again and again, count as counterfeit: the only thing that lowers a maker's standing.
  Relabelling straight away never counts against them.
- **Label match** (the maker's public score) becomes: of their checked or settled posts, how many held their label.

**On screen:** the label becomes a three-part mark, e.g. **Made as Story · Readers say Advert (84%) · Checked: Advert**,
visible the whole time the post is open (design brief §4.1).

**Later, not in version 1:** the same three marks could grade *how words are used* (precise, loose, stretched, inflated,
weaponised), as on Best in Class. Version 1 sticks to the eight frames.

**Database changes needed (stage 2/3, not yet written):** readers' "What is it?" rating beside "How did it land?" in
`cm_readings`; a `cm_grades` table (post, moderator, frame, note, blind, at); `cm_moderators` (who, qualified on, agreement
score); `cm_appeals`; reading scores and a bridging calculation for the settled community rating; `cm_post_stats` returning
all three marks.

## 5. What people see

### For a reader
- **The shelves.** The feed is sorted by frame, never by an engagement score. Eight shelves (Play … Fact), each its own
  colour and rung. Newest first within a shelf. No likes, no follower counts, no recommendations engine.
- **The dose dial.** Each reader sets how much of each frame they want a day (e.g. Play up to 10, Advert none). CM stops
  showing a shelf when its dose is reached and says so. "Value everything" includes your time.
- **The pinned label** on every post: frame, audience, who paid (if any), and the creator's label record.
- **"What is it?"** under each post: the frame you think it is (one tap). Then optional: "How did it land for you?" (the
  frame you took it as), the me test (better / same / worse for me), the everyone test (yes / a correction, with the
  correction written) and the dose (once / sometimes / often).
- **After answering, the three marks:** the maker's label, what readers say ("84% of 74 say Advert") and the moderator's
  grade if it has one. Shown only after you answer, so you aren't steered. "Label disputed" when the marks disagree.
  (The browser preview still asks "How did you take it?"; it changes with stage 2.)
- **Report:** illegal, unsafe, or counterfeit label.

### For a creator
- **Post:** title, words, an optional link (https only), the frame picker (each frame with where it lands and how it
  should be taken), audience, who paid, and the pledge tick.
- **Counterfeit check before posting:** if the words look like a different frame (sales words in a "story", "studies
  show" in a "play" post), CM asks "Is this really ⟨frame⟩?" (a nudge, never a block). Loaded words get the "Which sense
  do you mean?" prompt from Best in Class.
- **Label match:** of your checked or settled posts, how many held their label (§4a). This is the creator's only public
  score. It rewards honest labelling, not attention.
- **Disputes and appeals:** see which posts are disputed, relabel, or appeal once to a different moderator.

### For the owner (the editor)
- Reports queue (counterfeit, illegal, unsafe), hide/remove with a reason, label history.
- **Grading queue:** the sample, the flagged posts and appeals; grade blind (without seeing other grades); moderators'
  agreement scores; training and qualifying moderators.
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

## 6a. Before CM opens: the Frame Lab and the Sorting Room (owner, 4 Dec 2026)

Best in Class opens first. Inside it, the **Frame Lab** has members sort real clips so the frames come from evidence
(frames version 1 is locked from it), and the **Sorting Room** trains and qualifies moderators on the gold set and case
book. Then Best in Class members are invited to CM with one-tap join. Full plan: docs/frame-lab/PLAN.md; brief:
docs/frame-lab/BRIEF.md. All sites share one Supabase project and one account per person, with a memberships list.

## 7. Build stages

| Stage | What | Needs | Status |
|---|---|---|---|
| **0** | Plan (this file) and database rules (supabase/cm.sql, tested on Postgres 16) | — | Done |
| **1** | **Front end that works in the browser alone:** shelves, pinned labels, dose dial, post form with pledge and counterfeit nudge, "How did you take it?", the gap bar, label record, the rules page. Posts and readings are kept in this browser only; the starter posts and the "other readers" totals are clearly marked as samples. | — | Building now |
| **2** | **Accounts and real saving:** sign-in, posts, readings and reports saved; the gap from real readers; label records from real data. | CM's Supabase keys in Vercel | Project made 4 Dec; waits for cm.sql to be run and the keys |
| **3** | **Moderators and the three marks:** grading queue (sample, flagged, appeals), blind double-grading and agreement scores, moderator qualification, readers' reading scores, bridging for settled community ratings, "Label disputed", reports queue, hide/remove, label history, research view. | Stage 2 | |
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
6. ~~Who decides counterfeit reports at first?~~ **Decided 4 Dec 2026: only the owner.**
7. ~~Who moderates at first?~~ **Decided 4 Dec 2026: only the owner.** Still open for later: when volunteers join, whether they are
   ever paid, and the qualification level.
8. ~~Minimum ratings before a community rating shows?~~ **Decided 4 Dec 2026: 10.**

## 10. What we will not build

Likes, follower counts, view counts, "trending", infinite scroll, notifications that call you back, recommendation by
engagement, paid boosting. Sorting is by frame and time only. That is what "we sort everything" means.
