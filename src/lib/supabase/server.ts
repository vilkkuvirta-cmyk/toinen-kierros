import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "../env";

/**
 * Palvelimen luotettu asiakas. Tunnistautuu x-shop-key -otsakkeella,
 * jonka tiiviste on tietokannan private.server_keys -taulussa.
 */
export function serverClient() {
  const key = process.env.SHOP_SERVER_KEY;
  if (!key) throw new Error("SHOP_SERVER_KEY puuttuu");
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: { "x-shop-key": key },
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
}
