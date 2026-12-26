import { useState } from "react";
import { useVisibility, VISIBILITY_ITEMS, type VisibilityKey } from "../lib/visibility";

export function VisibilityAdminTab() {
  const { visibility, setVisible } = useVisibility();
  const [busy, setBusy] = useState<VisibilityKey | null>(null);
  const [message, setMessage] = useState("");

  const toggle = async (key: VisibilityKey) => {
    setBusy(key);
    setMessage("");
    try {
      setMessage(await setVisible(key, !visibility[key]));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save. Check that the site_visibility table exists.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="max-w-3xl space-y-4">
      <p className="text-sm text-zinc-400">
        A hidden item is removed from the menus, cards, forms and search listings. You can still preview its page while signed in.
      </p>
      {VISIBILITY_ITEMS.map((item) => (
        <div key={item.key} className="flex flex-wrap items-center gap-4 border border-white/10 bg-zinc-950/60 p-5">
          <div className="flex-1 min-w-[220px]">
            <div className="text-sm font-semibold uppercase tracking-wider text-white">{item.label}</div>
            <p className="text-xs text-zinc-500 mt-1">{item.note}</p>
            <a href={item.preview} target="_blank" rel="noreferrer" className="inline-block mt-2 text-xs text-purple-400 hover:text-purple-300">
              Preview page
            </a>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={visibility[item.key]}
            aria-label={`Show ${item.label}`}
            disabled={busy !== null}
            onClick={() => toggle(item.key)}
            className={`w-28 py-3 text-xs font-semibold uppercase tracking-wider border transition-colors cursor-pointer disabled:opacity-50 ${
              visibility[item.key] ? "bg-purple-600 border-purple-600 text-white" : "border-white/20 text-zinc-400 hover:text-white"
            }`}
          >
            {busy === item.key ? "Saving" : visibility[item.key] ? "Shown" : "Hidden"}
          </button>
        </div>
      ))}
      {message ? <p role="status" className="text-sm text-zinc-300">{message}</p> : null}
    </div>
  );
}
