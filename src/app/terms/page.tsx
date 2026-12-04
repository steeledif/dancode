import type { Metadata } from "next";
import Link from "next/link";
import { Fill, LH, LList, LegalPage } from "@/components/Legal";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <LegalPage kicker="The agreement" title="Terms" intro="The few rules that keep this a civil medium. Written plainly, so you can read all of it.">
      <LH>Who we are</LH>
      <p>Best in Class is run by <Fill k="operator" label="name of the person or business running the site" /> <Fill k="address" label="postal address" />. Contact: <Fill k="email" label="contact email address" />.</p>

      <LH>Free, for good</LH>
      <p>Best in Class is free to use. It is funded by patrons who give without expecting anything in return; giving never buys influence over what is published.</p>
      <p>The only things we sell are printed copies of your own commonplace book, and later places at some in-person events. When ordering opens, the price, postage, delivery and refund terms will be shown before you pay.</p>

      <LH>Joining</LH>
      <LList items={[
        "You need to be 13 or over. Under-18s have Letters switched off.",
        "One account per person, in your own name or a name you are known by.",
        "Steps on the growth journey are earned as described on the Join page. Fellows, Hosts and curators are approved by the editor, who may also step anyone back.",
      ]} />

      <LH>What you make is yours</LH>
      <p>You keep the rights to everything you write, draw or record here. By sharing something in The Commons, you let Best in Class show it on the site, credited to you, for as long as you leave it shared. Fellows who publish classes give the same permission for their classes. You can stop sharing, or delete your work, at any time.</p>

      <LH>Citing others</LH>
      <p>When you cite someone’s words in your Studio, the citation stays private between the two of you. Quote fairly and keep the person’s words as they wrote them.</p>

      <LH>How to behave</LH>
      <LList items={[
        "Write in good faith. Disagree with ideas, not people.",
        "No harassment, threats, hate, or content that sexualises anyone.",
        "Nothing illegal, and nothing that puts anyone’s safety at risk.",
        "No advertising, spam or mass messaging.",
        "Don’t claim expertise or credentials you don’t have.",
        "Don’t upload what you don’t have the right to share.",
      ]} />
      <p>Anything can be reported. Reports go to the editor and curators, who may hide content, pause Letters or close an account. See our <Link href="/standard" className="text-green underline underline-offset-4">Civil Standards</Link>.</p>

      <LH>Works by others</LH>
      <p>Lectures and texts by other people stay theirs. Videos play through their own sites’ players, with credit, and every work links back to its source. If you own something shown here and want it changed or removed, write to <Fill k="email" label="contact email address" /> and we will act quickly.</p>

      <LH>Information, not advice</LH>
      <p>Works are chosen and checked with care, and each says how strong its evidence is. They are for learning, not personal medical, legal or financial advice. Speak to a qualified professional about your own situation.</p>

      <LH>Changes and ending</LH>
      <p>We may change the site or these terms; if a change matters, we will say so on the site before it applies. You can leave at any time and take your data with you.</p>

      <LH>The law</LH>
      <p>These terms are governed by the law of England and Wales.</p>

      <p className="text-[15px]">See also how we handle your data: <Link href="/privacy" className="text-green underline underline-offset-4">Privacy</Link>.</p>
    </LegalPage>
  );
}
