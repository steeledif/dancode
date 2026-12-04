// Who may use the Frame Lab and the Sorting Room (18+; the Sorting Room by invitation). While accounts are switched
// off (the preview), everyone sees the screens, and ?as= shows the other states for the owner to check.
import { serverAuth } from "./auth/supabase";

export type Who = { accounts: boolean; signedIn: boolean; adult: boolean; invited: boolean };

export async function whoIsHere(): Promise<Who> {
  const sb = await serverAuth();
  if (!sb) return { accounts: false, signedIn: false, adult: true, invited: true };
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { accounts: true, signedIn: false, adult: false, invited: false };
  const [{ data: p }, { data: m }] = await Promise.all([
    sb.from("profiles").select("age_band, is_editor").eq("id", user.id).maybeSingle(),
    sb.from("memberships").select("status").eq("member_id", user.id).eq("site", "sorting-room").maybeSingle(),
  ]);
  return { accounts: true, signedIn: true, adult: p?.age_band === "18+", invited: !!p?.is_editor || m?.status === "invited" || m?.status === "joined" };
}
