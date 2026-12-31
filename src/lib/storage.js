import { supabase } from "./supabase.js";
import { DEMO_MODE } from "./config.js";
import { storagePathFromUrl } from "./storagePath.js";

const SIGNED_URL_SECONDS = 60 * 60;

export { storagePathFromUrl };

export async function signStorageUrl(bucket, pathOrUrl) {
  if (!pathOrUrl) return "";
  if (DEMO_MODE || pathOrUrl.startsWith("data:") || pathOrUrl.startsWith("blob:")) return pathOrUrl;
  const path = storagePathFromUrl(pathOrUrl, bucket) || pathOrUrl;
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, SIGNED_URL_SECONDS);
  if (error || !data?.signedUrl) return pathOrUrl;
  return data.signedUrl;
}

export async function withSignedWardrobeUrls(items) {
  return Promise.all((items || []).map(async (item) => {
    if (!item?.image_url) return item;
    return { ...item, image_url: await signStorageUrl("wardrobe-photos", item.image_url) };
  }));
}
