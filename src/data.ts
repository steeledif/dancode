// Content for Best in Class, copied from the design.

export type Pillar = { k: string; n: string; d: string };
export type Topic = { k: string; n: string; blurb: string; why: string; reflect: string };
export type Lecture = {
  id: string; p: string; t: string; pillar: string; topic: string; title: string; speaker: string;
  role: string; mins: number; dur: string; take: string; why: string; reflect: string; link: string;
};
export type Chapter = { w: string; title: string; pillars: string; desc: string; ids: string[]; status: string };
export type MarginPiece = {
  id: string; type: "sketch" | "poem" | "voice"; who: string; meta: string; title: string;
  caption?: string; body?: string; len?: string;
};
export type Folio = {
  id: string; fmt: string; who: string; pillar: string; lecture: string; date: string; title: string;
  excerpt: string; body: string; caption?: string; img?: string; len?: string;
};
export type Entry = {
  id: string; fmt: string; pillar: string; lecture: string; stamp: string; date: string;
  vis: "private" | "public"; body: string; img?: string; audio?: string | null; len?: string;
};

export const PILLARS: Pillar[]=[{k:'bio',n:'Biology',d:'How life works'},{k:'med',n:'Medicine',d:'How we heal'},{k:'psy',n:'Psychology',d:'How minds move'},{k:'phi',n:'Philosophy',d:'How to live'},{k:'his',n:'History',d:'What we built'},{k:'fro',n:'The Frontier',d:'Verified breakthroughs'}];
export const TOPICS: Topic[]=[
{k:'end',n:'Endurance & Resilience',blurb:'How bodies, minds, and civilizations learn to keep going.',why:'Endurance is rarely about one heroic push. Across every field, things that last are built from small efforts repeated with care — and from knowing when to rest.',reflect:'What is one principle from this talk you want to test or practice this week?'},
{k:'sleep',n:'Sleep & Restoration',blurb:'Rest as an active, intelligent process — not the absence of effort.',why:'Rest is when the body repairs and the mind sorts what it learned. Understanding it turns sleep from lost time into part of the work.',reflect:'What would one truly restful evening look like for you this week — and what would you need to set down?'},
{k:'att',n:'Attention & Craft',blurb:'How focus becomes skill, and skill becomes something made.',why:'What we pay attention to, we slowly become. Craft is attention made visible — and it can be learned by anyone willing to practice.',reflect:'Which small skill could you give twenty unhurried, focused minutes to this week?'},
{k:'mem',n:'Memory & Legacy',blurb:'What we keep, what we pass on, and how knowledge survives us.',why:'Memory connects who we were to who we are becoming. Legacy is memory shared — the knowledge we choose to hand forward.',reflect:'What is something you know that you would like to pass on — and to whom?'}];
const L: [string, string, string, string, string, number, string][]=[
['bio','end','How Muscles Learn to Last','Dr. Amara Okafor','Exercise physiologist',52,'Ask a little more of your body, consistently, and its cells build more energy factories in response.'],
['med','end','The Long Road Back','Dr. Tomas Lindqvist','Rehabilitation physician',47,'Recovery is a skill: patient, graded effort teaches injured tissue to trust movement again.'],
['psy','end','Grit Without Grinding','Prof. Helena Marsh','Behavioral psychologist',44,'Persistence holds best when it is tied to meaning and paired with real rest.'],
['phi','end','The Stoic Workshop','Dr. Julian Reyes','Philosopher',39,'Separate what you can shape from what you cannot — then pour your effort into the first.'],
['his','end','Building Cathedrals Across Generations','Dr. Imogen Hartley','Architectural historian',58,'Some builders laid stones for walls they would never see finished, and planned for that on purpose.'],
['fro','end','Proteins That Survive the Extreme','Dr. Kenji Watanabe','Structural biologist',41,'Studying how tardigrades protect their cells is inspiring new ways to keep medicines stable without refrigeration.'],
['bio','sleep','What Your Brain Does at Night','Dr. Priya Raman','Neuroscientist',49,'During deep sleep, fluid washes through the brain and helps clear the day’s waste.'],
['med','sleep','Prescribing Rest','Dr. Samuel Adeyemi','Sleep medicine physician',36,'A steady wake-up time does more for sleep quality than almost any gadget.'],
['psy','sleep','The Quiet Mind Before Sleep','Dr. Lena Fischer','Clinical psychologist',33,'Writing tomorrow’s list before bed gives busy thoughts somewhere to land.'],
['phi','sleep','In Praise of Leisure','Prof. Ottilie Brandt','Philosopher',42,'For many thinkers, rest was not the absence of work — it was where understanding happened.'],
['his','sleep','Before the Lightbulb','Dr. Marcus Bell','Social historian',38,'Old diaries suggest many people once slept in two parts, with a quiet waking hour between.'],
['fro','sleep','Watching Memories Replay in Sleep','Dr. Ana Sofia Costa','Systems neuroscientist',45,'New recording methods let researchers see the sleeping brain rehearse what it learned that day.'],
['bio','att','The Hand–Brain Loop','Dr. Rafael Moreno','Neurobiologist',40,'Skilled hands reshape the brain areas that guide them. Practice leaves a physical trace.'],
['med','att','The Surgeon’s Focus','Dr. Grace Liu','Surgeon & educator',46,'Simple checklists free a mind’s attention for the moments that truly need judgment.'],
['psy','att','Deep Practice','Prof. David Ansel','Cognitive scientist',51,'Growth happens at the edge of your ability — slightly hard, with quick, honest feedback.'],
['phi','att','Attention as Generosity','Dr. Clara Venn','Philosopher',37,'To attend fully to something — a person, a problem, a poem — is a form of care.'],
['his','att','The Guild Apprentice','Dr. Henrik Sørensen','Historian of craft',43,'Apprenticeships lasted years because mastery was passed from hand to hand, not page to page.'],
['fro','att','Teaching Machines to Fold Proteins','Dr. Nia Thompson','Computational biologist',48,'Decades of patient lab measurements made it possible for AI to predict the shapes of proteins.'],
['bio','mem','How a Memory Becomes Permanent','Dr. Yusuf Kaya','Molecular neuroscientist',45,'Each time you recall something, you rebuild it. Remembering is a kind of making.'],
['med','mem','Caring for the Aging Brain','Dr. Elise Martin','Geriatric physician',41,'Movement, sleep, and friendship are among the best-supported ways to protect memory as we age.'],
['psy','mem','The Stories We Keep','Prof. Naomi Clarke','Narrative psychologist',35,'How we tell our own story shapes how we meet what comes next.'],
['phi','mem','Letters to the Future','Dr. Ibrahim Saleh','Philosopher',40,'Thinking about people not yet born can widen the circle of who we act for.'],
['his','mem','The Library of Alexandria, Reconsidered','Dr. Sofia Marchetti','Classicist',50,'Knowledge survived not in one great building but in many copies, carried by many hands.'],
['fro','mem','Writing Books in DNA','Dr. Leo Park','Bioengineer',39,'Scientists have stored text and images in DNA — a medium that could keep them readable for thousands of years.']];
const TI: Record<string, number> = {};
TOPICS.forEach((t, i) => (TI[t.k] = i));
export const LIB: Lecture[] = L.map(([p, t, title, speaker, role, mins, take]) => ({
  id: p + "-" + t, p, t, pillar: PILLARS.find((x) => x.k === p)!.n, topic: TOPICS[TI[t]].n,
  title, speaker, role, mins, dur: mins + " min", take, why: TOPICS[TI[t]].why, reflect: TOPICS[TI[t]].reflect,
  link: p !== "fro" ? "fro-" + t : "fro-" + TOPICS[(TI[t] + 1) % 4].k,
}));
export const BY: Record<string, Lecture> = {};
LIB.forEach((e) => (BY[e.id] = e));
export const CHAPTERS: Chapter[]=[
{w:'Week 1',title:'The Body That Adapts',pillars:'Biology · Medicine',desc:'We begin in the body: how muscle, bone, and healing tissue respond to steady, patient demand.',ids:['bio-end','med-end'],status:'Revisit'},
{w:'Week 2',title:'The Mind That Persists',pillars:'Psychology · Philosophy',desc:'Why some people keep going when things get hard — and why the answer is gentler than “try harder.”',ids:['psy-end','phi-end'],status:'Revisit'},
{w:'Week 3',title:'Builders Across Generations',pillars:'History',desc:'Cathedrals, libraries, and the people who worked on projects longer than their own lives.',ids:['his-end','his-mem'],status:'Revisit'},
{w:'Week 4',title:'What Endures Next',pillars:'The Frontier',desc:'Verified discoveries that borrow from nature’s toughest survivors to make knowledge and medicine last.',ids:['fro-end','fro-mem'],status:'This week'}];
export const MARGIN: MarginPiece[]=[
{id:'m1',type:'sketch',who:'Mara Lindgren',meta:'Sketch · History',title:'Buttress Study, After Chartres',caption:'Plate III. Pencil on cotton paper. The weight travels outward before it comes down.'},
{id:'m2',type:'poem',who:'Theo Banks',meta:'Poem · Biology',title:'Sediment',body:'Every layer\nwas once a surface\nsomeone walked on,\nthinking it was the end.\n\nNow it holds the house.'},
{id:'m3',type:'voice',who:'Ines Duarte',meta:'Voice Note · Psychology',title:'My Grandmother’s Garden',len:'1:42',body:'She never planted for one summer. She planted for the next ten. I think that’s what grit looked like for her — just showing up with a trowel.'}];
export const FOLIOS: Folio[]=[
{id:'f1',fmt:'Essay',who:'Odile Fontaine',pillar:'History',lecture:'Building Cathedrals Across Generations',date:'Nov 21',title:'On Repairing Things',excerpt:'A year of mending my father’s chairs taught me that durability is a relationship, not a property.',body:'My father built six chairs the winter I was born. Four survive. For a year I have been repairing them — regluing joints, replacing one spindle, learning which wood he chose and why.\n\nWhat I keep discovering is that nothing lasts on its own. The chairs lasted because someone kept noticing them. A loose joint caught early is an afternoon; ignored, it is a new chair.\n\nThe cathedral builders understood this. They didn’t only build — they left instructions, guilds, and habits of care. Durability, it turns out, is less a property of material than a relationship between a thing and the people who tend it.'},
{id:'f2',fmt:'Poem',who:'Theo Banks',pillar:'Biology',lecture:'How Muscles Learn to Last',date:'Nov 18',title:'Mitochondria',excerpt:'Small engines, multiplying / because I asked them to.',body:'Small engines,\nmultiplying\nbecause I asked them to —\n\nnot once, not loudly,\nbut every morning\non the hill by the school.\n\nThe body keeps\nits quiet ledger.\nIt believes in returns.'},
{id:'f3',fmt:'Sketch',who:'Mara Lindgren',pillar:'History',lecture:'Building Cathedrals Across Generations',date:'Nov 15',title:'Buttress Studies, I–IV',excerpt:'Four plates tracing how force moves through stone.',caption:'Plates I–IV. Pencil and wash.',body:'I drew the same flying buttress four times, each time following the force a little further down. By the fourth plate I could almost feel the push of the vault in my own shoulders.'},
{id:'f4',fmt:'Voice Note',who:'Ines Duarte',pillar:'Psychology',lecture:'Grit Without Grinding',date:'Nov 12',title:'Walking Reflections, Week 2',len:'4:18',excerpt:'Recorded on a long walk after the lecture on persistence and rest.',body:'I used to think rest was where I failed. Today Professor Marsh said persistence needs recovery the way a field needs fallow years. I walked an extra loop thinking about that. I’m going to try a real day off this week — no catching up — and see if Monday feels different.'},
{id:'f5',fmt:'Essay',who:'Samir Haddad',pillar:'The Frontier',lecture:'Proteins That Survive the Extreme',date:'Nov 9',title:'What the Tardigrade Taught Me About Patience',excerpt:'A creature smaller than a grain of sand, and a lesson in waiting well.',body:'When conditions turn harsh, a tardigrade doesn’t fight. It dries out, curls up, and waits — sometimes for years — protected by proteins that hold its cells in a kind of glassy stillness.\n\nI teach chemistry to sixteen-year-olds. Some years are harsh. This lecture gave me a new picture: endurance as protected waiting, ready to unfold when the rain returns.'},
{id:'f6',fmt:'Poem',who:'June Okonkwo',pillar:'History',lecture:'The Library of Alexandria, Reconsidered',date:'Nov 6',title:'Copies',excerpt:'Nothing survived in one place. / Everything survived in many hands.',body:'Nothing survived in one place.\nEverything survived\nin many hands —\n\na merchant’s satchel,\na student’s careful copy,\na mother reciting\nwhat her mother said.\n\nSo: tell someone.\nThat is the library.'}];
export const SEED: Entry[]=[
{id:'s1',fmt:'Write',pillar:'Biology',lecture:'How Muscles Learn to Last',stamp:'12:40',date:'Nov 4',vis:'private',body:'Adaptation isn’t a reward for suffering — it’s a response to a signal, repeated. I’m going to take the long way to the station every day this month and notice whether the hill feels different by week three.'},
{id:'s2',fmt:'Poem',pillar:'Philosophy',lecture:'The Stoic Workshop',stamp:'21:05',date:'Nov 11',vis:'private',body:'What is mine:\nthe next step,\nthe tone of my answer,\nthe hour I give to this.\n\nWhat is not:\nthe weather,\nthe ending.'},
{id:'s3',fmt:'Write',pillar:'Psychology',lecture:'Grit Without Grinding',stamp:'08:12',date:'Nov 13',vis:'private',body:'Meaning first, then effort. When I lose the thread on the violin, it’s usually because I’ve forgotten why I started — playing for my sister’s wedding.'}];
