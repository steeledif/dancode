import type { Metadata } from "next";
import { Suspense } from "react";
import PostForm from "./PostForm";
export const metadata: Metadata = { title: "Post" };
export default function Page() { return <Suspense><PostForm /></Suspense>; }
