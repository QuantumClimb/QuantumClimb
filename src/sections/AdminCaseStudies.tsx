import { useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Plus, Trash2, Upload } from "lucide-react";
import { caseStudyPath, EMPTY_CASE_STUDY, type CaseStudy } from "../lib/caseStudies";
import { inputClass, labelClass, moveItem, PairList, slugify, smallButton } from "./AdminProjects";

type Props = Readonly<{
  studies: CaseStudy[];
  onSave: (study: CaseStudy) => Promise<string>;
  onDelete: (id: string) => Promise<string>;
  onUploadImage: (file: File, onProgress?: (progress: number) => void) => Promise<string>;
}>;

const lines = (values: string[]) => values.map((value) => value.trim()).filter(Boolean);

function cleanStudy(study: CaseStudy): CaseStudy {
  return {
    ...study,
    services: lines(study.services),
    overview: lines(study.overview),
    challenge: lines(study.challenge),
    solution: lines(study.solution),
    stack: lines(study.stack),
    gallery: lines(study.gallery),
    capabilities: study.capabilities.map((c) => ({ title: c.title.trim(), text: c.text.trim() })).filter((c) => c.title),
    results: study.results.map((r) => ({ value: r.value.trim(), label: r.label.trim() })).filter((r) => r.value && r.label),
  };
}

const paragraphs = (value: string) => value.split("\n\n");

export function CaseStudiesAdminTab({ studies, onSave, onDelete, onUploadImage }: Props) {
  const [draft, setDraft] = useState<CaseStudy | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);

  const update = (patch: Partial<CaseStudy>) => setDraft((current) => (current ? { ...current, ...patch } : current));

  const openStudy = (study: CaseStudy | null) => {
    setStatus(null);
    setSlugTouched(Boolean(study));
    setDraft(study ? { ...study } : { ...EMPTY_CASE_STUDY, sortOrder: (studies.at(-1)?.sortOrder ?? 0) + 10 });
  };

  const run = async (action: () => Promise<string>) => {
    setBusy(true);
    setStatus(null);
    try {
      setStatus({ kind: "ok", text: await action() });
    } catch (error) {
      setStatus({ kind: "error", text: error instanceof Error ? error.message : "Something went wrong." });
    } finally {
      setBusy(false);
    }
  };

  const save = () =>
    run(async () => {
      if (!draft) return "";
      const cleaned = cleanStudy(draft);
      const message = await onSave(cleaned);
      setDraft(draft.id ? cleaned : null);
      return message;
    });

  const remove = () =>
    run(async () => {
      if (!draft?.id) return "";
      if (!globalThis.confirm(`Delete the case study "${draft.title}"? This cannot be undone.`)) return "Delete cancelled.";
      const message = await onDelete(draft.id);
      setDraft(null);
      return message;
    });

  const pickImages = (label: string, multiple: boolean, onUrls: (urls: string[]) => void) => {
    const input = globalThis.document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = multiple;
    input.onchange = async () => {
      const files = Array.from(input.files ?? []);
      if (files.length === 0) return;
      setStatus(null);
      try {
        const urls: string[] = [];
        for (const [i, file] of files.entries()) {
          setUploading(`${label}: uploading ${i + 1} of ${files.length}…`);
          urls.push(await onUploadImage(file));
        }
        onUrls(urls);
      } catch (error) {
        setStatus({ kind: "error", text: error instanceof Error ? error.message : "Upload failed." });
      } finally {
        setUploading(null);
      }
    };
    input.click();
  };

  if (!draft) {
    return (
      <div className="border border-white/10 bg-zinc-950/50 p-6">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-white">Case Studies</h2>
          <button onClick={() => openStudy(null)} className={smallButton}>
            <Plus className="h-4 w-4" /> New case study
          </button>
        </div>
        <p className="mb-6 text-sm text-zinc-400">
          Client stories at <span className="text-purple-300">/work/your-slug</span>. A page goes live when <span className="text-purple-300">Enabled</span> is on. If the{" "}
          <span className="text-purple-300">Live site</span> address matches a website in the Websites tab, that project gets a <span className="text-purple-300">Read case study</span> button.
        </p>
        {status ? <p className={`mb-4 text-sm ${status.kind === "error" ? "text-red-400" : "text-emerald-400"}`}>{status.text}</p> : null}
        <div className="space-y-3">
          {studies.length === 0 ? (
            <div className="border border-dashed border-white/10 p-5 text-sm text-zinc-500">No case studies yet.</div>
          ) : (
            studies.map((study) => (
              <article key={study.id ?? study.slug} className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-black/30 p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-white">{study.title}</h3>
                    <span className={`px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider ${study.enabled ? "bg-emerald-500/15 text-emerald-300" : "bg-zinc-800 text-zinc-400"}`}>
                      {study.enabled ? "Live" : "Draft"}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500">{caseStudyPath(study.slug)}</p>
                </div>
                <div className="flex gap-2">
                  {study.enabled ? (
                    <a href={caseStudyPath(study.slug)} target="_blank" rel="noopener noreferrer" className={smallButton}>
                      <ExternalLink className="h-4 w-4" /> View
                    </a>
                  ) : null}
                  <button onClick={() => openStudy(study)} className={smallButton}>
                    Edit
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    );
  }

  const isNew = !draft.id;

  return (
    <div className="space-y-6 border border-white/10 bg-zinc-950/50 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-white">{isNew ? "New case study" : `Edit: ${draft.title || "Untitled"}`}</h2>
        <button onClick={() => setDraft(null)} className={smallButton}>
          ← All case studies
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className={labelClass}>Title</label>
          <input className={inputClass} value={draft.title} onChange={(event) => update({ title: event.target.value, ...(slugTouched ? {} : { slug: slugify(event.target.value) }) })} />
        </div>
        <div>
          <label className={labelClass}>Page address</label>
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500">/work/</span>
            <input
              className={inputClass}
              value={draft.slug}
              onChange={(event) => {
                setSlugTouched(true);
                update({ slug: slugify(event.target.value) });
              }}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Client</label>
          <input className={inputClass} value={draft.client} onChange={(event) => update({ client: event.target.value })} />
        </div>
        <div>
          <label className={labelClass}>Sector (e.g. Hospitality)</label>
          <input className={inputClass} value={draft.sector} onChange={(event) => update({ sector: event.target.value })} />
        </div>
        <div className="md:col-span-2">
          <label className={labelClass}>One-line summary</label>
          <input className={inputClass} value={draft.tagline} onChange={(event) => update({ tagline: event.target.value })} />
        </div>
        <div>
          <label className={labelClass}>Year</label>
          <input className={inputClass} value={draft.year} onChange={(event) => update({ year: event.target.value })} />
        </div>
        <div>
          <label className={labelClass}>Live site (https://…, optional)</label>
          <input className={inputClass} value={draft.liveUrl} placeholder="https://client.example.com" onChange={(event) => update({ liveUrl: event.target.value })} />
        </div>
        <div>
          <label className={labelClass}>Service chips (one per line, e.g. CMS, Database, Security)</label>
          <textarea className={inputClass} rows={4} value={draft.services.join("\n")} onChange={(event) => update({ services: event.target.value.split("\n") })} />
        </div>
        <div>
          <label className={labelClass}>Hero image</label>
          <div className="space-y-2">
            <input className={inputClass} value={draft.heroImage ?? ""} placeholder="Image URL" onChange={(event) => update({ heroImage: event.target.value })} />
            <button type="button" className={smallButton} onClick={() => pickImages("Hero image", false, ([url]) => update({ heroImage: url }))}>
              <Upload className="h-4 w-4" /> Upload image
            </button>
            {draft.heroImage ? <img src={draft.heroImage} alt="" className="h-24 w-44 object-cover" /> : null}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {(
          [
            ["overview", "Overview"],
            ["challenge", "The challenge"],
            ["solution", "The solution"],
          ] as const
        ).map(([key, label]) => (
          <div key={key}>
            <label className={labelClass}>{label} (separate paragraphs with a blank line)</label>
            <textarea className={inputClass} rows={6} value={draft[key].join("\n\n")} onChange={(event) => update({ [key]: paragraphs(event.target.value) })} />
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <PairList
          title="What we built (CMS, database, security…)"
          addLabel="Add item"
          keyPlaceholder="Title"
          valuePlaceholder="Detail"
          rows={draft.capabilities.map((c) => [c.title, c.text] as [string, string])}
          onChange={(rows) => update({ capabilities: rows.map(([title, text]) => ({ title, text })) })}
        />
        <PairList
          title="Results (only real, verifiable numbers)"
          addLabel="Add result"
          keyPlaceholder="Value (e.g. 3x)"
          valuePlaceholder="Label (e.g. faster publishing)"
          rows={draft.results.map((r) => [r.value, r.label] as [string, string])}
          onChange={(rows) => update({ results: rows.map(([value, label]) => ({ value, label })) })}
        />
      </div>

      <div>
        <label className={labelClass}>Technology (one per line)</label>
        <textarea className={inputClass} rows={4} value={draft.stack.join("\n")} onChange={(event) => update({ stack: event.target.value.split("\n") })} />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Screenshots</h3>
          <button type="button" className={smallButton} onClick={() => pickImages("Screenshots", true, (urls) => update({ gallery: [...draft.gallery, ...urls] }))}>
            <Upload className="h-4 w-4" /> Upload images
          </button>
        </div>
        {draft.gallery.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {draft.gallery.map((url, index) => (
              <div key={url + index} className="space-y-1">
                <img src={url} alt="" className="aspect-video w-full object-cover" />
                <div className="flex gap-1">
                  <button type="button" aria-label="Move earlier" className={smallButton} onClick={() => update({ gallery: moveItem(draft.gallery, index, -1) })}>
                    <ArrowUp className="h-3.5 w-3.5 -rotate-90" />
                  </button>
                  <button type="button" aria-label="Move later" className={smallButton} onClick={() => update({ gallery: moveItem(draft.gallery, index, 1) })}>
                    <ArrowDown className="h-3.5 w-3.5 -rotate-90" />
                  </button>
                  <button type="button" aria-label="Remove image" className={smallButton} onClick={() => update({ gallery: draft.gallery.filter((_, i) => i !== index) })}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-zinc-500">No images. The section stays hidden until you add some.</p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-3">
          <label className={labelClass}>Client quote (only with the client's permission)</label>
          <textarea className={inputClass} rows={2} value={draft.quote} onChange={(event) => update({ quote: event.target.value })} />
        </div>
        <div>
          <label className={labelClass}>Quote author</label>
          <input className={inputClass} value={draft.quoteAuthor} onChange={(event) => update({ quoteAuthor: event.target.value })} />
        </div>
        <div>
          <label className={labelClass}>Author role</label>
          <input className={inputClass} value={draft.quoteRole} onChange={(event) => update({ quoteRole: event.target.value })} />
        </div>
        <div className="md:col-span-3">
          <label className={labelClass}>Search / link description</label>
          <textarea className={inputClass} rows={2} value={draft.seoDescription} onChange={(event) => update({ seoDescription: event.target.value })} />
        </div>
        <div>
          <label className={labelClass}>Sort order (lower = first)</label>
          <input type="number" className={inputClass} value={draft.sortOrder ?? 0} onChange={(event) => update({ sortOrder: Number(event.target.value) || 0 })} />
        </div>
      </div>

      <label className="flex items-center gap-3 text-sm text-white">
        <input type="checkbox" checked={draft.enabled} onChange={(event) => update({ enabled: event.target.checked })} className="h-4 w-4" />
        Enabled (live at {caseStudyPath(draft.slug || "your-slug")})
      </label>

      {uploading ? <p className="text-sm text-purple-300">{uploading}</p> : null}
      {status ? <p className={`text-sm ${status.kind === "error" ? "text-red-400" : "text-emerald-400"}`}>{status.text}</p> : null}

      <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
        <button
          type="button"
          disabled={busy || Boolean(uploading)}
          onClick={() => void save()}
          className="bg-white px-6 py-3 text-xs font-semibold uppercase tracking-wider text-black transition-colors hover:bg-purple-600 hover:text-white disabled:opacity-40"
        >
          {busy ? "Saving…" : "Save case study"}
        </button>
        {draft.id && draft.enabled ? (
          <a href={caseStudyPath(draft.slug)} target="_blank" rel="noopener noreferrer" className={smallButton}>
            <ExternalLink className="h-4 w-4" /> View live page
          </a>
        ) : null}
        {draft.id ? (
          <button type="button" disabled={busy} onClick={() => void remove()} className={`${smallButton} ml-auto text-red-300`}>
            <Trash2 className="h-4 w-4" /> Delete
          </button>
        ) : null}
      </div>
    </div>
  );
}
