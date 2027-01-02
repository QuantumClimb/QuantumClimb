/** Longest side kept on upload: sharp enough to read a certificate full screen. */
const MAX_SIDE = 2560;
const QUALITY = 0.85;

/**
 * Shrinks a PNG or JPEG to WebP in the browser before upload; transparency is kept.
 * Anything else (PDF, GIF, SVG, video…) is returned untouched, and so is the original
 * if the browser cannot do the conversion or the result would not be smaller.
 */
export async function toWebp(file: File): Promise<File> {
  if (file.type !== "image/png" && file.type !== "image/jpeg") return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", QUALITY));
    // A browser that cannot write WebP answers with a PNG instead.
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;
    return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.webp`, { type: "image/webp" });
  } catch {
    return file;
  }
}
