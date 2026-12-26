import { useState } from "react";
import { Upload } from "lucide-react";
import { useSiteContent } from "../lib/siteContent";
import { DEFAULT_PAGE_IMAGES, PAGE_IMAGES, type ImageSlot } from "../lib/pageImages";
import { smallButton } from "./AdminProjects";

type Props = Readonly<{ onUploadImage: (file: File, onProgress?: (progress: number) => void) => Promise<string> }>;

/** Re-encodes a built-in PNG as WebP, which is far smaller. Falls back to the original. */
async function fetchAsWebp(url: string, name: string): Promise<File> {
  const response = await fetch(url);
  const blob = await response.blob();
  if (!response.ok || !blob.type.startsWith("image/")) throw new Error(`Could not read ${url}`);
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0);
  const webp = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.85));
  return webp && webp.type === "image/webp" && webp.size < blob.size
    ? new File([webp], `${name}.webp`, { type: "image/webp" })
    : new File([blob], `${name}.png`, { type: blob.type });
}

export function PageImagesEditor({ onUploadImage }: Props) {
  const { content, saveContent } = useSiteContent();
  const images = content["page.images"];
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const builtIn = PAGE_IMAGES.filter((image) => images[image.slot] === image.file);

  const run = async (task: () => Promise<string>) => {
    setBusy(true);
    try {
      setStatus(await task());
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const replace = (slot: ImageSlot, file?: File) => {
    if (!file) return;
    void run(async () => {
      setStatus("Uploading");
      return saveContent("page.images", { ...images, [slot]: await onUploadImage(file) });
    });
  };

  // Saved after each picture, so an interrupted run keeps what was already copied.
  const moveAll = () =>
    run(async () => {
      const next = { ...images };
      for (const [index, image] of builtIn.entries()) {
        setStatus(`Moving ${index + 1} of ${builtIn.length}: ${image.label}`);
        next[image.slot] = await onUploadImage(await fetchAsWebp(image.file, image.slot.replace(".", "-")));
        await saveContent("page.images", { ...next });
      }
      return "All pictures are now stored in Supabase.";
    });

  return (
    <section className="border border-white/10 bg-zinc-950/60 p-6 space-y-4">
      <h3 className="text-lg font-semibold uppercase tracking-wider text-white">Page pictures</h3>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={smallButton} disabled={busy || builtIn.length === 0} onClick={() => void moveAll()}>
          <Upload className="h-4 w-4" /> Move pictures to Supabase ({builtIn.length})
        </button>
        {status ? <p role="status" className="text-sm text-zinc-300">{status}</p> : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PAGE_IMAGES.map((image) => (
          <div key={image.slot} className="border border-white/10 p-3 space-y-2">
            <img src={images[image.slot]} alt="" loading="lazy" className="aspect-video w-full object-cover" />
            <div className="text-xs text-white">{image.label}</div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
              {image.page} · {images[image.slot] === image.file ? "built in" : "in Supabase"}
            </div>
            <div className="flex flex-wrap gap-2">
              <label className={`${smallButton} cursor-pointer`}>
                Replace
                <input type="file" accept="image/*" className="hidden" disabled={busy} onChange={(event) => { replace(image.slot, event.target.files?.[0]); event.target.value = ""; }} />
              </label>
              {images[image.slot] !== image.file ? (
                <button type="button" className={smallButton} disabled={busy} onClick={() => void run(() => saveContent("page.images", { ...images, [image.slot]: DEFAULT_PAGE_IMAGES[image.slot] }))}>
                  Use original
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
