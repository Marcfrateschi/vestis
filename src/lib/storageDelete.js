import { supabase } from "./supabase.js";
import { DEMO_MODE } from "./config.js";
import { storagePathFromUrl } from "./storagePath.js";

export async function removeStorageObject(bucket, pathOrUrl) {
  if (!pathOrUrl || DEMO_MODE) return;
  const path = storagePathFromUrl(pathOrUrl, bucket);
  if (!path) return;
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) throw error;
}
