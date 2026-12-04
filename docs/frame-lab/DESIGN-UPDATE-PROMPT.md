# Update the designs: The Frame Lab and the Sorting Room

Please update the existing design canvas **"The Frame Lab and the Sorting Room"** (17 screens: 8 Frame Lab, 5 Sorting
Room, 4 Curator's Bench). Keep everything that works: the two moods (dark "lab" screens with the lime accent for
sorting, light Best in Class paper for learning), the fonts, the wording style, and the Bench's ruling → gold set →
lesson loop. Change only what's listed below, and add the missing screens.

## Background, in short

- **The Frame Lab** (Part 1, research): members sort short clips so the frames CM uses come from how people actually
  sort things. Nothing has a right answer yet. Parts: A make your own piles (done once, before anyone sees our frames),
  B1 same kind or different?, B2 what does it want from you?, C the frame game.
- **The Sorting Room** (Part 2): once frames version 1 is locked, moderators learn the standard, practise against gold
  answers, qualify (pass mark about 80%, plus "Careful reader" in the Reading practice) and use the case book.
- **The eight draft frames**, lightest to heaviest: Play, Story, Satire, Opinion, Persuasion, Advert, Instruction,
  Fact. They're a draft and may change, so the frame buttons must work for any set of about 6 to 10.
- **Decided:** adults only (18+), open to every Best in Class member. At first only the owner moderates.
- Phones first, good from 360 to 1440 px, touch targets at least 44 px, WCAG 2.1 AA, plain UK English in short full
  sentences. No streaks, scores, leaderboards or pressure.

## 1. Fixes to the existing screens

1. **Hold the reveal until the end of the round** (Reveal, Game, Finished screens). Showing "62% said Satire" after
   every clip teaches people to copy the crowd, which spoils the research. Instead:
   - After each clip: a short "Got it" confirmation (and the optional "why?" box on borderline clips only), then the
     next clip.
   - At the end of the round: a reveal for each clip in the round, with your answer beside how everyone sorted it.
   - Show percentages only once a clip has at least **10** sorts; before that, "Too few sorts to show yet."
2. **Split age and consent** (Welcome). Two separate ticks: "I'm 18 or over." and "I'm happy for my answers to be
   used, without my name, to design CM." Remove the "[16 OR 18]" placeholder. Start stays disabled until both are
   ticked.
3. **Complete the frame game** (Game). All eight frames (replace "[FRAME 7]" and "[FRAME 8]" with Persuasion and
   Instruction). Keep the buttons neutral (no frame colours, which could steer answers). Note on the design that the
   order is **shuffled for every clip**, so no button gets picked more for being first. Show how the grid works with
   6 and with 10 frames too.
4. **Add a Frame Lab home screen** and stop chaining the parts. After consent, a home screen lists the four parts as
   cards (name, one line, rough time, "Start" or "✓ Done · do it again"). Part A sits first and is marked "Do this one
   first, before you see our frames." Each part has its own progress count ("3 of 8 pairs", "2 of 6 clips"), never one
   counter across different tasks. "Stop" returns to the home screen.
5. **Make the piles screen work by tapping** (Piles):
   - Tap a clip to pick it up, then tap a pile or "Start a new pile". Dragging can stay as an extra, never the only way.
   - Each clip in a pile shows a small picture and its title, not a blank striped box.
   - A clip in a pile can be picked up again and moved, or put back.
   - Tapping a clip opens it to watch or read, then returns you to the piles.
   - "Done" only when every clip is sorted and every pile has a name; say which is missing.
   - Fully usable by keyboard and screen reader.
6. **Make the end-of-round figures quiet** (Finished). "Clips sorted" and "sorted like most people" stay, but small and
   calm (not huge lime numbers), with the line: "This isn't a score. When you see something differently from most
   people, that's often the most useful answer." Keep "Helped design CM" and "Delete my answers".
7. **Show the written-post clip properly.** At least one screen in the frame game shows a written post (made-up text
   with a title, maker and "Paid for by…" where relevant), not only videos.

## 2. Missing states to add (phone; light or dark as fits)

- **Not signed in:** what the Frame Lab is, with "Sign in" and "Create your free account".
- **Under 18:** a kind "The Frame Lab is for adults" message, pointing to the Reading practice instead.
- **Clip won't play** (a YouTube video was removed): "This clip isn't available any more. Skip it" (it doesn't count).
- **Loading and empty:** loading the next clip; "No clips to sort right now. Thank you, come back soon."
- **Frame Lab closed:** once frames version 1 is locked: "The frames are settled. Thank you for helping." with a link
  to the results summary and to the learning version.
- **Sorting Room, not invited:** what it is, that it's by invitation, and how invitations are chosen (the most reliable
  sorters), with a link to the learning version.
- **Sorting Room, didn't pass:** score, the pass mark, the clips missed with the gold answer and reason, and when a
  retake opens ("You can try again in [N] days").
- **Report a clip:** on every clip, a small "Report" (offensive, illegal, dangerous, or won't play). A confirmation
  that the owner will look.
- **Captions and transcript:** show where the captions toggle and a "Read the transcript" link sit on a video clip.

## 3. Missing screens to add

1. **The learning version for everyone** (Interpretation School → Practise). The Sorting Room course is invite-only,
   but every member can practise against the gold set once frames version 1 is locked. Design its overview (light
   screen): practise with the gold answer and reason after each clip, counts towards your reading level (Starting out,
   Finding your feet, Steady reader, Careful reader). Make clear how it differs from the Sorting Room.
2. **Bench · Results, two more panels:**
   - **"What it wants" against the frames:** for each frame, the most common answers to "It wants me to…", "Is it
     claiming to be true?" and "Did someone pay?". This shows whether the frames are really built from a few simple
     questions.
   - **Answer quality:** how many sorts were set aside and why (always tapped the same button, too fast to have watched,
     didn't finish), shown as totals, never names. Results shown both with and without them.
3. **Bench · Typed answers queue:** the "None of these fit" names and "why?" notes waiting for the owner to read, each
   with "Show", "Keep private" and "Group with…" (merge into an existing name).
4. **Bench · Decide the frames** (where "Ready to lock frames version 1?" leads): the draft frames listed with their
   agreement, top mix-ups and "None of these fit" candidates; for each frame Keep / Rename / Merge with… / Remove; a
   button to add a new frame from a candidate name; a required "Why" box; a summary of the changes and "Lock frames
   version 1" with a confirm step ("This opens the Sorting Room and can't be undone without a new version").
5. **Bench · Drift checks** (later, for when moderators exist): each moderator's agreement on the hidden gold clips
   over time, with "Send a refresher". Design for one moderator first (the owner).

## 4. Layouts

- **Desktop** versions (1280 px wide) of: the Frame Lab home, the frame game, the end-of-round reveal, the Sorting
  Room course overview and the case book.
- **Dark mode** for the light screens (Welcome, course, lesson, practice, result, case book).

## 5. Please keep

- The dark/light split between sorting and learning.
- Neutral frame buttons in the Frame Lab (frame colours are fine in the Sorting Room, where the answer is known).
- The ruling screen's one-line test ("If …, it's Advert. If not, it's Opinion.") and its "add to the gold set" and
  "show as the borderline example in the lesson" ticks.
- "A miss in practice costs nothing", "Yours to stop", "refresher, not punishment" and the other plain wording.
- Placeholders in [SQUARE BRACKETS] for anything still to be written by the owner (definitions, rulings, reasons).

## Still open (leave as placeholders)

- The Sorting Room pass mark (suggested 80%).
- The retake wait.
- Clip sources (YouTube clips, our own made-up posts, Best in Class videos, or all three).
