import type { Metadata } from "next";
import { Kicker } from "@/components/ui";
import NewPasswordForm from "./NewPasswordForm";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default function NewPasswordPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <Kicker>Your account</Kicker>
      <h1 className="mt-2 font-serif text-3xl text-ink">Choose a new password</h1>
      <NewPasswordForm />
    </main>
  );
}
