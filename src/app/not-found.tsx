import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-[760px] px-4 py-24 text-center sm:px-8">
      <h1 className="font-serif text-4xl font-normal">This page isn’t on the shelves</h1>
      <p className="mt-3 text-muted">It may have moved, or it hasn’t been written yet.</p>
      <Link href="/" className="mt-6 inline-block text-green underline underline-offset-4">Back to this issue</Link>
    </main>
  );
}
