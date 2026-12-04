import type { Metadata } from "next";
import BookView from "./BookView";

export const metadata: Metadata = { title: "My commonplace book", robots: { index: false } };
export default function BookPage() { return <BookView />; }
