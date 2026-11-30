const STORAGE_URL =
  "https://xkvlpbxsahrgadbhrbge.supabase.co/storage/v1/object/public/product-images";

const WEBP_IMAGES = new Set([
  "ap_royal_oak.png",
  "patek_nautilus.png",
  "rolex_daytona.png",
]);

export function getProductImageUrl(image: string): string {
  const normalizedFilename = image.replace(/\.(jpg|jpeg)$/i, ".png");

  const filename = WEBP_IMAGES.has(normalizedFilename)
    ? normalizedFilename.replace(/\.png$/i, ".webp")
    : normalizedFilename;

  return `${STORAGE_URL}/${filename}`;
}