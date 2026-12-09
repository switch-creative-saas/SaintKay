import { fileToCompressedDataUrl } from "./imageUpload";
import { getSupabase } from "./supabase/client";

export async function uploadImage(file: File, maxDimension: number, bucket: "profile-images" | "brand-assets") {
  const compressed = await fileToCompressedDataUrl(file, maxDimension);
  const blob = await (await fetch(compressed)).blob();
  const path = crypto.randomUUID() + (blob.type === "image/png" ? ".png" : ".jpg");
  const client = getSupabase();
  const { data, error } = await client.storage.from(bucket).upload(path, blob, { contentType: blob.type, upsert: false });
  if (error) throw new Error(error.message);
  return client.storage.from(bucket).getPublicUrl(data.path).data.publicUrl;
}
