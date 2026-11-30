import type { Metadata } from "next";
import Link from "next/link";
import { Fill, LH, LList, LegalPage } from "@/components/Legal";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <LegalPage kicker="Your data" title="Privacy" intro="Private by default. We keep as little as we can, we never sell it, and you can take it with you or delete it whenever you like.">
      <LH>This preview</LH>
      <p>Until accounts arrive, everything you make here (notes, citations, settings) is kept only in this browser, on this device. Nothing is sent to us. Clearing your browser’s data, or using <Link href="/studio" className="text-green underline underline-offset-4">Download and delete my data</Link> in My Studio, removes it.</p>

      <LH>Who we are</LH>
      <p>Best in Class is run by <Fill k="operator" label="name of the person or business running the site" />. For anything about your data, write to <Fill k="email" label="privacy email address" />.</p>

      <LH>What we will keep, once accounts arrive</LH>
      <LList items={[
        "Your name, email address and a short bio, if you write one.",
        "Your age band (13–17 or 18 and over), so we can keep Letters off for under-18s. Not your date of birth.",
        "What you make: notes, sketches, voice notes, citations and letters.",
        "What you have finished, so your Mind Map and the growth journey work.",
        "Reports you make or receive, so the editor and curators can look after the community.",
      ]} />

      <LH>What we never do</LH>
      <LList items={[
        "No advertising and no selling or sharing your data with advertisers.",
        "No tracking across other websites, and no counts of views, likes or followers.",
        "No public profile of what you read or watch.",
        "Patrons who fund the site never see member data.",
      ]} />

      <LH>Who can see what</LH>
      <LList items={[
        "Your notes are private unless you choose to share one in The Commons.",
        "A citation of your words is seen only by you and the person who cited them.",
        "Letters are seen only by the two people writing them, unless one of you reports a letter: then the editor reads it.",
        "Lectures from other sites play through those sites’ own players, which load only when you press play. Their own privacy rules apply then.",
      ]} />

      <LH>Where it is kept</LH>
      <p>Once accounts arrive, data will be stored in the United Kingdom (London) by our database provider, under UK data protection law. Emails, video and AI help each use a service of their own; each will be named here before it is switched on.</p>

      <LH>AI</LH>
      <p>AI may suggest things to the editor, such as summaries of lectures. It is never used to read your private notes or letters, and nothing it suggests is published without a person checking it.</p>

      <LH>Your rights</LH>
      <LList items={[
        "See and download everything we hold about you.",
        "Correct it, or delete it all. Deleting is permanent.",
        "Object to anything we do with it, or ask us to stop.",
        "Complain to the Information Commissioner’s Office (ico.org.uk) if you are unhappy with how we handled your data.",
      ]} />

      <LH>Cookies</LH>
      <p>We use only what the site needs to work, such as remembering your Quiet or Vibe choice and keeping you signed in. No advertising or analytics cookies.</p>

      <LH>Children</LH>
      <p>You need to be 13 or over to join. Under-18s have Letters switched off.</p>

      <p className="text-[15px]">See also our <Link href="/terms" className="text-green underline underline-offset-4">Terms</Link> and <Link href="/standard" className="text-green underline underline-offset-4">Civil Standards</Link>.</p>
    </LegalPage>
  );
}
