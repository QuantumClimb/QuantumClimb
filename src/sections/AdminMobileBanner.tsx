import { useState } from "react";
import { Upload } from "lucide-react";
import { useSiteContent } from "../lib/siteContent";
import { labelClass, smallButton } from "./AdminProjects";

type Props = Readonly<{
  /** Featured slide the banner belongs to. */
  slideKey: string;
  onUploadImage: (file: File) => Promise<string>;
}>;

/** Tall picture a home page slide uses on phones instead of the wide one. Saved as soon as it is uploaded. */
export function MobileBannerField({ slideKey, onUploadImage }: Props) {
  const { content, saveContent } = useSiteContent();
  const banners = content["home.mobileBanners"];
  const current = banners[slideKey];
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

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

  const upload = (file?: File) => {
    if (!file) return;
    void run(async () => {
      setStatus("Uploading");
      return saveContent("home.mobileBanners", { ...banners, [slideKey]: await onUploadImage(file) });
    });
  };

  const remove = () =>
    run(() => {
      const next = { ...banners };
      delete next[slideKey];
      return saveContent("home.mobileBanners", next);
    });

  return (
    <div>
      <span className={labelClass}>Mobile banner (phones only, tall 1080 × 1920)</span>
      <div className="flex flex-wrap items-center gap-2">
        {current ? <img src={current} alt="" className="h-24 w-[54px] object-cover" /> : null}
        <label className={`${smallButton} cursor-pointer`}>
          <Upload className="h-4 w-4" /> {current ? "Replace" : "Upload"}
          <input type="file" accept="image/*" className="hidden" disabled={busy} onChange={(event) => { upload(event.target.files?.[0]); event.target.value = ""; }} />
        </label>
        {current ? (
          <button type="button" className={smallButton} disabled={busy} onClick={() => void remove()}>
            Remove
          </button>
        ) : null}
        {status ? <p role="status" className="text-xs text-zinc-300">{status}</p> : null}
      </div>
    </div>
  );
}
