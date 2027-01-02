import { useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Plus, Trash2, Upload } from "lucide-react";
import { aiProjectPath, EMPTY_AI_PROJECT, type AIProject } from "../lib/aiProjects";

type Props = Readonly<{
  projects: AIProject[];
  onSave: (project: AIProject) => Promise<string>;
  onDelete: (id: string) => Promise<string>;
  onUploadImage: (file: File, onProgress?: (progress: number) => void) => Promise<string>;
}>;

export const inputClass = "w-full border border-white/10 bg-black px-3 py-2 text-sm text-white placeholder:text-zinc-600";
export const labelClass = "mb-1 block text-[10px] font-mono uppercase tracking-widest text-zinc-500";
export const smallButton = "inline-flex items-center gap-1.5 border border-white/15 px-3 py-2 text-xs uppercase tracking-wider text-zinc-300 hover:border-white hover:text-white transition-colors disabled:opacity-40";

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Drops blank lines/entries so empty rows never reach the public page. */
function cleanProject(project: AIProject): AIProject {
  const lines = (values: string[]) => values.map((value) => value.trim()).filter(Boolean);
  return {
    ...project,
    videos: project.videos.map((v) => ({ url: v.url.trim(), title: v.title.trim() })).filter((v) => v.url),
    apps: project.apps
      .map((a) => ({ name: a.name.trim(), text: a.text.trim(), url: a.url.trim(), images: lines(a.images) }))
      .filter((a) => a.name),
    meta: lines(project.meta),
    awards: project.awards
      .map((a) => ({ ...a, event: a.event.trim(), year: a.year.trim(), result: a.result.trim(), category: a.category.trim() }))
      .filter((a) => a.event && a.result),
    synopsis: lines(project.synopsis),
    tools: lines(project.tools),
    gallery: lines(project.gallery),
    process: project.process
      .map((step) => ({ title: step.title.trim(), text: step.text.trim(), image: step.image?.trim() || undefined }))
      .filter((step) => step.title || step.text),
    facts: project.facts.map((f) => ({ label: f.label.trim(), value: f.value.trim() })).filter((f) => f.label && f.value),
    credits: project.credits.map((c) => ({ role: c.role.trim(), name: c.name.trim() })).filter((c) => c.role && c.name),
  };
}

export function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function AIProjectsAdminTab({ projects, onSave, onDelete, onUploadImage }: Props) {
  const [draft, setDraft] = useState<AIProject | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);

  const update = (patch: Partial<AIProject>) => setDraft((current) => (current ? { ...current, ...patch } : current));

  const openProject = (project: AIProject | null) => {
    setStatus(null);
    setSlugTouched(Boolean(project));
    setDraft(project ? { ...project } : { ...EMPTY_AI_PROJECT, sortOrder: (projects.at(-1)?.sortOrder ?? 0) + 10 });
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
      const cleaned = cleanProject(draft);
      const message = await onSave(cleaned);
      // A new project has no id until it is reloaded, so return to the list; edits stay open.
      setDraft(draft.id ? cleaned : null);
      return message;
    });

  const remove = () =>
    run(async () => {
      if (!draft?.id) return "";
      if (!globalThis.confirm(`Delete the project page "${draft.title}"? This cannot be undone.`)) return "Delete cancelled.";
      const message = await onDelete(draft.id);
      setDraft(null);
      return message;
    });

  /** Opens a file picker and uploads the chosen images, one URL per file. */
  const pickImages = (label: string, multiple: boolean, onUrls: (urls: string[]) => void, accept = "image/*") => {
    const input = globalThis.document.createElement("input");
    input.type = "file";
    input.accept = accept;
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
          <h2 className="text-xl font-semibold text-white">Project Pages</h2>
          <button onClick={() => openProject(null)} className={smallButton}>
            <Plus className="h-4 w-4" /> New project page
          </button>
        </div>
        <p className="mb-6 text-sm text-zinc-400">
          Project pages at <span className="text-purple-300">/projects/your-slug</span>. A page only goes live when{" "}
          <span className="text-purple-300">Enabled</span> is on. It then gets a card in the Projects list on the AI Video page, ongoing projects first.
        </p>

        {status ? <p className={`mb-4 text-sm ${status.kind === "error" ? "text-red-400" : "text-emerald-400"}`}>{status.text}</p> : null}

        <div className="space-y-3">
          {projects.length === 0 ? (
            <div className="border border-dashed border-white/10 p-5 text-sm text-zinc-500">No project pages yet.</div>
          ) : (
            projects.map((project) => (
              <article key={project.id ?? project.slug} className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-black/30 p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-white">{project.title}</h3>
                    <span className={`px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider ${project.enabled ? "bg-emerald-500/15 text-emerald-300" : "bg-zinc-800 text-zinc-400"}`}>
                      {project.enabled ? "Live" : "Draft"}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500">{aiProjectPath(project.slug)}</p>
                </div>
                <div className="flex gap-2">
                  {project.enabled ? (
                    <a href={aiProjectPath(project.slug)} target="_blank" rel="noopener noreferrer" className={smallButton}>
                      <ExternalLink className="h-4 w-4" /> View
                    </a>
                  ) : null}
                  <button onClick={() => openProject(project)} className={smallButton}>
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
        <h2 className="text-xl font-semibold text-white">{isNew ? "New project page" : `Edit: ${draft.title || "Untitled"}`}</h2>
        <button onClick={() => setDraft(null)} className={smallButton}>
          ← All projects
        </button>
      </div>

      {/* Basics */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className={labelClass}>Title</label>
          <input
            className={inputClass}
            value={draft.title}
            onChange={(event) => update({ title: event.target.value, ...(slugTouched ? {} : { slug: slugify(event.target.value) }) })}
          />
        </div>
        <div>
          <label className={labelClass}>Page address</label>
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500">/projects/</span>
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
        <div className="md:col-span-2">
          <label className={labelClass}>Tagline</label>
          <input className={inputClass} value={draft.tagline} onChange={(event) => update({ tagline: event.target.value })} />
        </div>
        <div>
          <label className={labelClass}>Main video (YouTube link, optional)</label>
          <input className={inputClass} value={draft.videoUrl} placeholder="https://youtu.be/…" onChange={(event) => update({ videoUrl: event.target.value })} />
        </div>
        <div>
          <label className={labelClass}>Status</label>
          <select className={inputClass} value={draft.status} onChange={(event) => update({ status: event.target.value === "ongoing" ? "ongoing" : "completed" })}>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>Sort order (lower = first)</label>
          <input
            type="number"
            className={inputClass}
            value={draft.sortOrder ?? 0}
            onChange={(event) => update({ sortOrder: Number(event.target.value) || 0 })}
          />
        </div>
        <div>
          <label className={labelClass}>Header tags (one per line, e.g. Animated Short)</label>
          <textarea className={inputClass} rows={4} value={draft.meta.join("\n")} onChange={(event) => update({ meta: event.target.value.split("\n") })} />
        </div>
        <div>
          <label className={labelClass}>Hero image (optional, falls back to the YouTube thumbnail)</label>
          <div className="space-y-2">
            <input className={inputClass} value={draft.heroImage ?? ""} placeholder="Image URL" onChange={(event) => update({ heroImage: event.target.value })} />
            <button type="button" className={smallButton} onClick={() => pickImages("Hero image", false, ([url]) => update({ heroImage: url }))}>
              <Upload className="h-4 w-4" /> Upload image
            </button>
            {draft.heroImage ? <img src={draft.heroImage} alt="" className="h-24 w-44 object-cover" /> : null}
          </div>
        </div>
      </div>

      {/* Story */}
      <div className="space-y-4">
        <div>
          <label className={labelClass}>Logline (one or two sentences)</label>
          <textarea className={inputClass} rows={2} value={draft.logline} onChange={(event) => update({ logline: event.target.value })} />
        </div>
        <div>
          <label className={labelClass}>About the project (separate paragraphs with a blank line)</label>
          <textarea
            className={inputClass}
            rows={10}
            value={draft.synopsis.join("\n\n")}
            onChange={(event) => update({ synopsis: event.target.value.split("\n\n") })}
          />
        </div>
      </div>

      {/* Videos */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Videos and episodes</h3>
          <button type="button" className={smallButton} onClick={() => update({ videos: [...draft.videos, { url: "", title: "" }] })}>
            <Plus className="h-4 w-4" /> Add video
          </button>
        </div>
        <p className="text-xs text-zinc-500">Shown in this order. A youtube.com/shorts/ link shows upright.</p>
        {draft.videos.map((video, index) => {
          const setVideo = (patch: Partial<typeof video>) => update({ videos: draft.videos.map((v, i) => (i === index ? { ...v, ...patch } : v)) });
          return (
            <div key={index} className="flex flex-wrap items-center gap-2 md:flex-nowrap">
              <input className={inputClass} placeholder="YouTube link" value={video.url} onChange={(event) => setVideo({ url: event.target.value })} />
              <input className={inputClass} placeholder="Title" value={video.title} onChange={(event) => setVideo({ title: event.target.value })} />
              <button type="button" aria-label="Move up" className={smallButton} onClick={() => update({ videos: moveItem(draft.videos, index, -1) })}>
                <ArrowUp className="h-4 w-4" />
              </button>
              <button type="button" aria-label="Move down" className={smallButton} onClick={() => update({ videos: moveItem(draft.videos, index, 1) })}>
                <ArrowDown className="h-4 w-4" />
              </button>
              <button type="button" aria-label="Remove video" className={smallButton} onClick={() => update({ videos: draft.videos.filter((_, i) => i !== index) })}>
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Awards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Awards and selections</h3>
          <button type="button" className={smallButton} onClick={() => update({ awards: [...draft.awards, { event: "", year: "", result: "", category: "", laurel: "", certificate: "" }] })}>
            <Plus className="h-4 w-4" /> Add award
          </button>
        </div>
        <p className="text-xs text-zinc-500">Shown on this project's page and on About. Festival and result are required. Upload, then press Save. The certificate is public.</p>
        <datalist id="award-results">
          {["Winner", "Honorable Mention", "Nominee", "Official Selection"].map((value) => <option key={value} value={value} />)}
        </datalist>
        {draft.awards.map((award, index) => {
          const setAward = (patch: Partial<typeof award>) =>
            setDraft((current) => (current ? { ...current, awards: current.awards.map((a, i) => (i === index ? { ...a, ...patch } : a)) } : current));
          return (
            <div key={index} className="space-y-2 border border-white/10 bg-black/30 p-3">
              <div className="flex flex-wrap items-center gap-2 md:flex-nowrap">
                <input className={inputClass} placeholder="Festival" value={award.event} onChange={(event) => setAward({ event: event.target.value })} />
                <input className={inputClass} placeholder="Year" value={award.year} onChange={(event) => setAward({ year: event.target.value })} />
                <input className={inputClass} placeholder="Result (e.g. Winner)" list="award-results" value={award.result} onChange={(event) => setAward({ result: event.target.value })} />
                <input className={inputClass} placeholder="Category" value={award.category} onChange={(event) => setAward({ category: event.target.value })} />
                <button type="button" aria-label="Move up" className={smallButton} onClick={() => update({ awards: moveItem(draft.awards, index, -1) })}>
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button type="button" aria-label="Move down" className={smallButton} onClick={() => update({ awards: moveItem(draft.awards, index, 1) })}>
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button type="button" aria-label="Remove award" className={smallButton} onClick={() => update({ awards: draft.awards.filter((_, i) => i !== index) })}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" className={smallButton} onClick={() => pickImages("Laurel", false, ([url]) => setAward({ laurel: url }))}>
                  <Upload className="h-4 w-4" /> {award.laurel ? "Replace laurel" : "Upload laurel"}
                </button>
                {award.laurel ? (
                  <>
                    <img src={award.laurel} alt="" className="h-14 w-24 object-contain bg-zinc-800" />
                    <button type="button" className="text-xs text-zinc-400 hover:text-white" onClick={() => setAward({ laurel: "" })}>Remove laurel</button>
                  </>
                ) : null}
                <button type="button" className={smallButton} onClick={() => pickImages("Certificate", false, ([url]) => setAward({ certificate: url }), "image/*,application/pdf")}>
                  <Upload className="h-4 w-4" /> {award.certificate ? "Replace certificate" : "Upload certificate"}
                </button>
                {award.certificate ? (
                  <>
                    <a href={award.certificate} target="_blank" rel="noopener noreferrer" className="text-xs text-purple-300 hover:text-white">View certificate</a>
                    <button type="button" className="text-xs text-zinc-400 hover:text-white" onClick={() => setAward({ certificate: "" })}>Remove certificate</button>
                  </>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {/* Apps */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Apps built for this project</h3>
          <button type="button" className={smallButton} onClick={() => update({ apps: [...draft.apps, { name: "", text: "", url: "", images: [] }] })}>
            <Plus className="h-4 w-4" /> Add app
          </button>
        </div>
        {draft.apps.map((app, index) => {
          const setApp = (patch: Partial<typeof app>) => update({ apps: draft.apps.map((a, i) => (i === index ? { ...a, ...patch } : a)) });
          return (
            <div key={index} className="space-y-2 border border-white/10 bg-black/30 p-3">
              <div className="flex items-center gap-2">
                <input className={inputClass} placeholder="App name" value={app.name} onChange={(event) => setApp({ name: event.target.value })} />
                <button type="button" aria-label="Remove app" className={smallButton} onClick={() => update({ apps: draft.apps.filter((_, i) => i !== index) })}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea className={inputClass} rows={3} placeholder="What it does" value={app.text} onChange={(event) => setApp({ text: event.target.value })} />
              <input className={inputClass} placeholder="Link (optional, shown publicly)" value={app.url} onChange={(event) => setApp({ url: event.target.value })} />
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" className={smallButton} onClick={() => pickImages("App pictures", true, (urls) => setApp({ images: [...app.images, ...urls] }))}>
                  <Upload className="h-4 w-4" /> Add pictures
                </button>
                {app.images.map((url, i) => (
                  <button key={url + i} type="button" title="Remove picture" onClick={() => setApp({ images: app.images.filter((_, n) => n !== i) })}>
                    <img src={url} alt="Remove picture" className="h-14 w-24 object-cover" />
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Process */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">How we made it (steps)</h3>
          <button type="button" className={smallButton} onClick={() => update({ process: [...draft.process, { title: "", text: "" }] })}>
            <Plus className="h-4 w-4" /> Add step
          </button>
        </div>
        {draft.process.map((step, index) => {
          const setStep = (patch: Partial<typeof step>) => update({ process: draft.process.map((s, i) => (i === index ? { ...s, ...patch } : s)) });
          return (
            <div key={index} className="space-y-2 border border-white/10 bg-black/30 p-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-purple-400">{String(index + 1).padStart(2, "0")}</span>
                <input className={inputClass} placeholder="Step title" value={step.title} onChange={(event) => setStep({ title: event.target.value })} />
                <button type="button" aria-label="Move up" className={smallButton} onClick={() => update({ process: moveItem(draft.process, index, -1) })}>
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button type="button" aria-label="Move down" className={smallButton} onClick={() => update({ process: moveItem(draft.process, index, 1) })}>
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button type="button" aria-label="Remove step" className={smallButton} onClick={() => update({ process: draft.process.filter((_, i) => i !== index) })}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea className={inputClass} rows={3} placeholder="What happened in this step" value={step.text} onChange={(event) => setStep({ text: event.target.value })} />
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" className={smallButton} onClick={() => pickImages("Step image", false, ([url]) => setStep({ image: url }))}>
                  <Upload className="h-4 w-4" /> {step.image ? "Replace image" : "Add image"}
                </button>
                {step.image ? (
                  <>
                    <img src={step.image} alt="" className="h-14 w-24 object-cover" />
                    <button type="button" className="text-xs text-zinc-400 hover:text-white" onClick={() => setStep({ image: undefined })}>
                      Remove image
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tools + facts + credits */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <label className={labelClass}>Tools &amp; craft (one per line)</label>
          <textarea className={inputClass} rows={6} value={draft.tools.join("\n")} onChange={(event) => update({ tools: event.target.value.split("\n") })} />
        </div>

        <PairList
          title="Key facts"
          addLabel="Add fact"
          keyPlaceholder="Label (e.g. Runtime)"
          valuePlaceholder="Value"
          rows={draft.facts.map((f) => [f.label, f.value] as [string, string])}
          onChange={(rows) => update({ facts: rows.map(([label, value]) => ({ label, value })) })}
        />
      </div>

      <PairList
        title="Credits (shown publicly)"
        addLabel="Add credit"
        keyPlaceholder="Role"
        valuePlaceholder="Name"
        rows={draft.credits.map((c) => [c.role, c.name] as [string, string])}
        onChange={(rows) => update({ credits: rows.map(([role, name]) => ({ role, name })) })}
      />

      {/* Gallery */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Gallery</h3>
          <button type="button" className={smallButton} onClick={() => pickImages("Gallery", true, (urls) => update({ gallery: [...draft.gallery, ...urls] }))}>
            <Upload className="h-4 w-4" /> Upload images
          </button>
        </div>
        {draft.gallery.length === 0 ? (
          <p className="text-xs text-zinc-500">No images. The gallery section stays hidden until you add some.</p>
        ) : (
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
        )}
      </div>

      {/* SEO + publish */}
      <div>
        <label className={labelClass}>Search / link description (one or two sentences)</label>
        <textarea className={inputClass} rows={2} value={draft.seoDescription} onChange={(event) => update({ seoDescription: event.target.value })} />
      </div>

      <label className="flex items-center gap-3 text-sm text-white">
        <input type="checkbox" checked={draft.enabled} onChange={(event) => update({ enabled: event.target.checked })} className="h-4 w-4" />
        Enabled (live at {aiProjectPath(draft.slug || "your-slug")} and listed on the AI Video page)
      </label>

      {uploading ? <p className="text-sm text-purple-300">{uploading}</p> : null}
      {status ? <p className={`text-sm ${status.kind === "error" ? "text-red-400" : "text-emerald-400"}`}>{status.text}</p> : null}

      <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
        <button
          type="button"
          disabled={busy || Boolean(uploading)}
          onClick={() => void save()}
          className="bg-white px-6 py-3 text-xs font-semibold uppercase tracking-wider text-black hover:bg-purple-600 hover:text-white transition-colors disabled:opacity-40"
        >
          {busy ? "Saving…" : "Save project page"}
        </button>
        {draft.id && draft.enabled ? (
          <a href={aiProjectPath(draft.slug)} target="_blank" rel="noopener noreferrer" className={smallButton}>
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

export function PairList({
  title,
  addLabel,
  keyPlaceholder,
  valuePlaceholder,
  rows,
  onChange,
}: Readonly<{
  title: string;
  addLabel: string;
  keyPlaceholder: string;
  valuePlaceholder: string;
  rows: [string, string][];
  onChange: (rows: [string, string][]) => void;
}>) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-white">{title}</h3>
        <button type="button" className={smallButton} onClick={() => onChange([...rows, ["", ""]])}>
          <Plus className="h-4 w-4" /> {addLabel}
        </button>
      </div>
      {rows.map(([key, value], index) => (
        <div key={index} className="flex items-center gap-2">
          <input className={inputClass} placeholder={keyPlaceholder} value={key} onChange={(event) => onChange(rows.map((r, i) => (i === index ? [event.target.value, r[1]] : r)))} />
          <input className={inputClass} placeholder={valuePlaceholder} value={value} onChange={(event) => onChange(rows.map((r, i) => (i === index ? [r[0], event.target.value] : r)))} />
          <button type="button" aria-label="Remove row" className={smallButton} onClick={() => onChange(rows.filter((_, i) => i !== index))}>
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
