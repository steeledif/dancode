# Best in Class

A working build of the "Best in Class" design: a monthly learning magazine with six screens.

- **Home → This Month's Editorial**: the issue, the 3-minute Doorway video, four weekly chapters, the Classroom banner and the Community Margin.
- **Home → The Living Library**: every lecture in a 4 topics × 6 pillars grid, with topic and pillar filters.
- **Lecture**: player (3-min intro or full lecture), "Before anything else" reflection at the end, and the notebook beside it (write, poem, sketch photo, voice note).
- **The Classroom**: the live seminar, its running order, and "Submit a Thoughtful Question".
- **Open Folios**: members' shared work, filter by format, cite a piece.
- **My Notebook**: everything you've kept and the works you've cited.

Videos are striped stand-ins, as in the design. Nothing is saved yet: a page refresh starts fresh.

## Run it

```bash
npm install
npm run dev
```

Testing settings from the design, in the address: `?speed=60` plays lectures 60× faster; `?publish=2` lowers the number of entries needed before Open Folios unlocks (default 5).

## Code

React + TypeScript + Vite. `src/data.ts` holds all the content, `src/store.ts` the state and actions, `src/components/` one file per screen, `src/styles.css` the colours and shared looks.
