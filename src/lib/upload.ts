import { browserClient } from "@/lib/supabase/browser";
import { slugify } from "@/lib/format";

const MAX_SIDE = 1600;
export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/avif";

/** Pienentää puhelimen kuvan verkkokokoon. Samalla poistuvat kuvan sijaintitiedot. */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * k);
  canvas.height = Math.round(bmp.height * k);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return new Promise((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error("toBlob"))), "image/jpeg", 0.86));
}

export async function uploadImages(files: File[], name: string): Promise<{ urls: string[]; error: string }> {
  const bucket = browserClient().storage.from("product-images");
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
    const path = `${slugify(name) || "tuote"}/${crypto.randomUUID()}.jpg`;
    const r = await bucket.upload(path, blob, { cacheControl: "31536000", contentType: "image/jpeg" });
    if (r.error) error = `Kuvan lataus epäonnistui: ${r.error.message}`;
    else urls.push(bucket.getPublicUrl(path).data.publicUrl);
  }
  return { urls, error };
}
