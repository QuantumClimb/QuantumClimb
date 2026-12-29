import { useRef, useState } from "react";
import { X } from "lucide-react";

const isPhoneShot = (url: string) => /mobile\.\w+$/i.test(url);

/** Project screenshots: wide shots in a grid, phone shots in a narrow column. Click to enlarge. */
export function ScreenshotGallery({ title, images }: Readonly<{ title: string; images: string[] }>) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<{ url: string; alt: string } | null>(null);
  const wide = images.filter((url) => !isPhoneShot(url));
  const phone = images.filter(isPhoneShot);

  const shot = (url: string, alt: string, className = "") => (
    <button
      key={url}
      type="button"
      aria-label={`Enlarge: ${alt}`}
      onClick={() => {
        setOpen({ url, alt });
        dialog.current?.showModal();
      }}
      className={`block w-full cursor-zoom-in self-start border border-white/10 transition-colors hover:border-purple-500/50 ${className}`}
    >
      <img src={url} alt={alt} loading="lazy" className="w-full" />
    </button>
  );

  return (
    <>
      <div className={`grid items-start gap-4 ${wide.length > 0 && phone.length > 0 ? "md:grid-cols-[3fr_1fr]" : ""}`}>
        {wide.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {wide.map((url, index) => shot(url, `${title} screenshot ${index + 1}`, index === 0 && wide.length % 2 === 1 ? "sm:col-span-2" : ""))}
          </div>
        ) : null}
        {phone.length > 0 ? (
          <div className="mx-auto grid w-full max-w-[260px] gap-4">{phone.map((url) => shot(url, `${title} on a phone`))}</div>
        ) : null}
      </div>

      {/* Escape closes a modal dialog by itself; a click anywhere closes it too. */}
      <dialog ref={dialog} onClick={() => dialog.current?.close()} className="m-auto max-h-[92vh] max-w-[94vw] cursor-zoom-out bg-transparent p-0 backdrop:bg-black/90">
        {open ? <img src={open.url} alt={open.alt} className="max-h-[92vh] max-w-[94vw] object-contain" /> : null}
        <span className="fixed right-4 top-4 bg-black/70 p-2 text-[#fff]">
          <X className="h-5 w-5" />
        </span>
      </dialog>
    </>
  );
}
