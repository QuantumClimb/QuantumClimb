import { useState } from "react";
import { ArrowUp, Plus, Trash2, Upload } from "lucide-react";
import { useSiteContent, type AboutContent } from "../lib/siteContent";
import { inputClass, labelClass, moveItem, smallButton } from "./AdminProjects";

type Props = Readonly<{ onUploadImage: (file: File) => Promise<string> }>;
type Row = Record<string, string>;

/** A list of people or awards, each with two text fields and one picture. */
function Rows({ title, rows, first, second, imageLabel, onChange, onUploadImage, onError }: Readonly<{
  title: string;
  rows: Row[];
  first: [key: string, label: string];
  second: [key: string, label: string];
  imageLabel: [key: string, label: string];
  onChange: (rows: Row[]) => void;
  onError: (message: string) => void;
}> & Props) {
  const set = (index: number, key: string, value: string) => onChange(rows.map((row, i) => (i === index ? { ...row, [key]: value } : row)));
  const upload = async (index: number, file?: File) => {
    if (!file) return;
    onError("Uploading…");
    try {
      set(index, imageLabel[0], await onUploadImage(file));
      onError("Uploaded. Press Save to publish it.");
    } catch (cause) {
      onError(cause instanceof Error ? cause.message : "Upload failed.");
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className={labelClass}>{title}</span>
        <button type="button" className={smallButton} onClick={() => onChange([...rows, { [first[0]]: "", [second[0]]: "", [imageLabel[0]]: "" }])}>
          <Plus className="h-4 w-4" /> Add
        </button>
      </div>
      {rows.map((row, index) => (
        <div key={index} className="flex flex-wrap items-center gap-2 border border-white/10 bg-black/30 p-3 md:flex-nowrap">
          {[first, second].map(([key, label]) => (
            <input key={key} className={inputClass} placeholder={label} value={row[key] ?? ""} onChange={(event) => set(index, key, event.target.value)} />
          ))}
          {row[imageLabel[0]] ? <img src={row[imageLabel[0]]} alt="" data-theme="dark" className="h-12 w-12 shrink-0 bg-black object-contain" /> : null}
          <label className={`${smallButton} shrink-0 cursor-pointer`}>
            <Upload className="h-4 w-4" /> {imageLabel[1]}
            <input type="file" accept="image/*" className="hidden" onChange={(event) => { void upload(index, event.target.files?.[0]); event.target.value = ""; }} />
          </label>
          <button type="button" aria-label="Move up" className={smallButton} onClick={() => onChange(moveItem(rows, index, -1))}>
            <ArrowUp className="h-4 w-4" />
          </button>
          <button type="button" aria-label="Remove" className={smallButton} onClick={() => onChange(rows.filter((_, i) => i !== index))}>
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function AboutEditor({ onUploadImage }: Props) {
  const { content, saveContent } = useSiteContent();
  // Keyed by the saved value, so the form refreshes when new data arrives.
  return <AboutForm key={JSON.stringify(content.about)} saved={content.about} onSave={(value) => saveContent("about", value)} onUploadImage={onUploadImage} />;
}

function AboutForm({ saved, onSave, onUploadImage }: Readonly<{ saved: AboutContent; onSave: (value: AboutContent) => Promise<string> }> & Props) {
  const [draft, setDraft] = useState(saved);
  const [message, setMessage] = useState("");
  const set = (patch: Partial<AboutContent>) => setDraft((current) => ({ ...current, ...patch }));

  const save = async () => {
    try {
      // Empty rows never reach the public page.
      setMessage(await onSave({ ...draft, crew: draft.crew.filter((p) => p.name.trim()), awards: draft.awards.filter((a) => a.title.trim()) }));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save.");
    }
  };

  return (
    <section className="border border-white/10 bg-zinc-950/60 p-6 space-y-4">
      <h3 className="text-lg font-semibold uppercase tracking-wider text-white">About us page</h3>
      <label className="block">
        <span className={labelClass}>Heading</span>
        <input className={inputClass} value={draft.title} onChange={(event) => set({ title: event.target.value })} />
      </label>
      <label className="block">
        <span className={labelClass}>Introduction</span>
        <textarea className={inputClass} rows={3} value={draft.intro} onChange={(event) => set({ intro: event.target.value })} />
      </label>
      <label className="block">
        <span className={labelClass}>Experience (separate paragraphs with a blank line)</span>
        <textarea className={inputClass} rows={6} value={draft.experience} onChange={(event) => set({ experience: event.target.value })} />
      </label>
      <Rows title="Awards" rows={draft.awards} first={["title", "Award"]} second={["detail", "Festival, project, year"]} imageLabel={["image", "Laurel"]}
        onChange={(rows) => set({ awards: rows as AboutContent["awards"] })} onUploadImage={onUploadImage} onError={setMessage} />
      <Rows title="Crew" rows={draft.crew} first={["name", "Name"]} second={["role", "Role"]} imageLabel={["photo", "Photo"]}
        onChange={(rows) => set({ crew: rows as AboutContent["crew"] })} onUploadImage={onUploadImage} onError={setMessage} />
      <p className="text-xs text-zinc-500">Laurels show on a dark tile: use a white or gold PNG with a transparent background.</p>
      {message ? <p role="status" className="text-sm text-purple-300">{message}</p> : null}
      <button type="button" className={smallButton} onClick={() => void save()}>Save About us</button>
    </section>
  );
}
