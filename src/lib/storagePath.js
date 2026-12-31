export function storagePathFromUrl(url, bucket) {
  if (!url || typeof url !== "string") return null;
  if (url.startsWith("data:") || url.startsWith("blob:")) return null;
  const markers = [
    `/storage/v1/object/public/${bucket}/`,
    `/storage/v1/object/sign/${bucket}/`,
    `/storage/v1/object/authenticated/${bucket}/`,
  ];
  for (const marker of markers) {
    const idx = url.indexOf(marker);
    if (idx >= 0) return decodeURIComponent(url.slice(idx + marker.length).split("?")[0]);
  }
  if (!/^https?:\/\//i.test(url) && url.includes("/")) return url;
  return null;
}
