import type { Metadata } from "next";
import ClassroomView from "./ClassroomView";

export const metadata: Metadata = { title: "The Classroom" };

export default async function ClassroomPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return <ClassroomView start={tab === "classes" ? "classes" : "live"} />;
}
