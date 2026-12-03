// Where the lecture finder looks (owner, 3–4 Dec 2026). One place for the list of free university and lecture
// channels used by "Universities only"; the Bench can change it. Matched against the channel's name on YouTube.
export const UNIVERSITY_CHANNELS = [
  "MIT OpenCourseWare", "YaleCourses", "Stanford", "Stanford Online", "Harvard University", "Harvard Online",
  "Gresham College", "The Royal Institution", "University of Oxford", "Oxford University", "Cambridge University",
  "University of Cambridge", "UC Berkeley", "Princeton University", "Columbia University", "UCTV",
  "University of California Television (UCTV)", "The University of Chicago", "Khan Academy", "Wellcome Collection",
  "London School of Economics", "LSE", "Imperial College London", "UCL", "King's College London", "The Open University",
];
export const isUniversity = (channel: string, list: string[]) => {
  const c = channel.trim().toLowerCase();
  return list.some((n) => { const x = n.trim().toLowerCase(); return !!x && (c === x || c.startsWith(x + " ") || c.includes(x)); });
};

export type SourceId = "youtube" | "archive" | "commons";
export const SOURCES: { id: SourceId; name: string; note: string }[] = [
  { id: "youtube", name: "YouTube", note: "The largest. Needs the YouTube key." },
  { id: "archive", name: "Internet Archive", note: "Old lectures, talks and recordings. Only clearly free-to-use items unless you say otherwise." },
  { id: "commons", name: "Wikimedia Commons", note: "Smaller, every video free to use with a clear licence." },
];
