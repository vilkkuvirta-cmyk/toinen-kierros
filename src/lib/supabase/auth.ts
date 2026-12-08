import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SUPABASE_KEY, SUPABASE_URL } from "../env";

export async function authClient() {
  const store = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          /* Server Component – proxy päivittää evästeet */
        }
      },
    },
  });
}

/** Palauttaa ylläpitäjän Supabase-asiakkaan tai ohjaa kirjautumiseen. */
export async function requireAdmin() {
  const supabase = await authClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/admin/kirjaudu");
  const { data: admin } = await supabase.from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (!admin) redirect("/admin/kirjaudu?virhe=oikeudet");
  return { supabase, user: data.user };
}
