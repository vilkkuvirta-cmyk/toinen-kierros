import { readyText } from "@/data/descriptions";
import type { Product } from "./types";

/** Tuonnin yhteydessä kaikille tuotteille annetut yleistekstit */
const DEFAULTS = ["Käytettyjä palloja erinomaisessa kunnossa", "Hyväkuntoisia pelipalloja (3A)", "Ehjiä palloja harjoitteluun"];

/** Tuotteella on vielä yleisteksti, kuvaus puuttuu ja sille on valmis teksti. */
export const missingText = (p: Product) =>
  !p.description.trim() && (!p.short_description.trim() || DEFAULTS.some((d) => p.short_description.startsWith(d))) && readyText(p) !== null;
