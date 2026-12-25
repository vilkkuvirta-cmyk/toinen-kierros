import { browserClient } from "@/lib/supabase/browser";
import { slugify } from "@/lib/format";
import { frameBall } from "@/lib/frame-ball";

const MAX_SIDE = 1600;
export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/avif";

const toJpeg = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob>((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error("toBlob"))), "image/jpeg", quality));

/**
 * Pallo valkoisella taustalla sovitetaan kaupan tyyliin. Muut kuvat vain pienennetään verkkokokoon.
 * Samalla poistuvat kuvan sijaintitiedot.
 */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const framed = frameBall(bmp, bmp.width, bmp.height);
  if (framed) {
    bmp.close();
    return toJpeg(framed.canvas, 0.9);
  }
  const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * k);
  canvas.height = Math.round(bmp.height * k);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return toJpeg(canvas, 0.86);
}

async function store(blob: Blob, name: string): Promise<{ url: string; error?: undefined } | { url?: undefined; error: string }> {
  const bucket = browserClient().storage.from("product-images");
  const path = `${slugify(name) || "tuote"}/${crypto.randomUUID()}.jpg`;
  const r = await bucket.upload(path, blob, { cacheControl: "31536000", contentType: "image/jpeg" });
  return r.error ? { error: `Kuvan lataus epäonnistui: ${r.error.message}` } : { url: bucket.getPublicUrl(path).data.publicUrl };
}

export async function uploadImages(files: File[], name: string): Promise<{ urls: string[]; error: string }> {
  const urls: string[] = [];
  let error = "";
  for (const file of files) {
    let blob: Blob;
    try {
      blob = await shrink(file);
    } catch {
      error = `Kuvaa ${file.name} ei voitu avata. Kokeile JPG- tai PNG-kuvaa.`;
      continue;
    }
    const r = await store(blob, name);
    if (r.url) urls.push(r.url);
    else error = r.error ?? "";
  }
  return { urls, error };
}

/** Sovittaa jo ladatut kuvat kaupan tyyliin. Alkuperäiset tiedostot jäävät talteen, ja valmiit kuvat jätetään rauhaan. */
export async function fitImages(urls: string[], name: string): Promise<{ urls: string[]; changed: number }> {
  const next: string[] = [];
  let changed = 0;
  for (const url of urls) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Kuvaa ei voitu avata: ${name}`);
    const bmp = await createImageBitmap(await res.blob());
    const framed = frameBall(bmp, bmp.width, bmp.height);
    bmp.close();
    if (!framed || framed.same) { next.push(url); continue; }
    const r = await store(await toJpeg(framed.canvas, 0.9), name);
    if (!r.url) throw new Error(r.error);
    next.push(r.url);
    changed++;
  }
  return { urls: next, changed };
}
