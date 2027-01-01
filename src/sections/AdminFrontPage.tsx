import { useState } from "react";
import { Upload } from "lucide-react";
import { useSiteContent, type ContentKey, type SiteContent } from "../lib/siteContent";
import { SERVICES } from "../lib/services";
import { inputClass, labelClass, smallButton } from "./AdminProjects";
import { AboutEditor } from "./AdminAbout";
import { PageImagesEditor } from "./AdminPageImages";
import { extractYouTubeVideoId } from "../lib/supabase";

type Props = Readonly<{ onUploadImage: (file: File, onProgress?: (progress: number) => void) => Promise<string> }>;

type SectionProps<K extends ContentKey> = Readonly<{
  saved: SiteContent[K];
  busy: boolean;
  onSave: (value: SiteContent[K]) => void;
}>;

function Field({ label, value, onChange, rows }: Readonly<{ label: string; value: string; onChange: (value: string) => void; rows?: number }>) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      {rows ? (
        <textarea className={inputClass} rows={rows} value={value} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input className={inputClass} value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </label>
  );
}

function Panel({ title, busy, onSave, children }: Readonly<{ title: string; busy: boolean; onSave: () => void; children: React.ReactNode }>) {
  return (
    <section className="border border-white/10 bg-zinc-950/60 p-6 space-y-4">
      <h3 className="text-lg font-semibold uppercase tracking-wider text-white">{title}</h3>
      {children}
      <button type="button" className={smallButton} disabled={busy} onClick={onSave}>
        Save {title}
      </button>
    </section>
  );
}

function ServicesEditor({ saved, busy, onSave, onUploadImage }: SectionProps<"home.services"> & Props) {
  const [draft, setDraft] = useState(saved);
  const [uploading, setUploading] = useState<string | null>(null);
  const [error, setError] = useState("");

  const updateCard = (id: (typeof SERVICES)[number]["id"], patch: Partial<SiteContent["home.services"]["cards"]["ai-video"]>) =>
    setDraft((current) => ({ ...current, cards: { ...current.cards, [id]: { ...current.cards[id], ...patch } } }));

  const upload = async (id: (typeof SERVICES)[number]["id"], file?: File) => {
    if (!file) return;
    setUploading(id);
    setError("");
    try {
      updateCard(id, { image: await onUploadImage(file) });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Upload failed.");
    } finally {
      setUploading(null);
    }
  };

  return (
    <Panel title="Services" busy={busy || uploading !== null} onSave={() => onSave(draft)}>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Main heading" value={draft.title} onChange={(title) => setDraft({ ...draft, title })} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {SERVICES.map(({ id }) => {
          const card = draft.cards[id];
          return (
            <div key={id} className="border border-white/10 p-4 space-y-3">
              <Field label="Card title" value={card.title} onChange={(title) => updateCard(id, { title })} />
              <Field label="Card text" rows={4} value={card.description} onChange={(description) => updateCard(id, { description })} />
              <p className="text-xs text-zinc-500">The home page shows the service's intro video. This picture is used only if there is none.</p>
              {card.image ? <img src={card.image} alt="" className="aspect-video w-full object-cover border border-white/10" /> : null}
              <div className="flex flex-wrap gap-2">
                <label className={`${smallButton} cursor-pointer`}>
                  <Upload className="h-4 w-4" /> {uploading === id ? "Uploading" : card.image ? "Replace image" : "Upload image"}
                  <input type="file" accept="image/*" className="hidden" disabled={uploading !== null} onChange={(event) => { void upload(id, event.target.files?.[0]); event.target.value = ""; }} />
                </label>
                {card.image ? (
                  <button type="button" className={smallButton} onClick={() => updateCard(id, { image: "" })}>Remove image</button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
      {error ? <p role="alert" className="text-sm text-red-400">{error}</p> : null}
    </Panel>
  );
}

function CtaEditor({ saved, busy, onSave }: SectionProps<"home.cta">) {
  const [draft, setDraft] = useState(saved);
  const set = (patch: Partial<SiteContent["home.cta"]>) => setDraft((current) => ({ ...current, ...patch }));
  return (
    <Panel title="Closing call to action (all pages)" busy={busy} onSave={() => onSave(draft)}>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Button" value={draft.button} onChange={(button) => set({ button })} />
        <Field label="Heading" value={draft.title} onChange={(title) => set({ title })} />
        <Field label="Heading, italic part" value={draft.accent} onChange={(accent) => set({ accent })} />
      </div>
      <Field label="Text" rows={3} value={draft.text} onChange={(text) => set({ text })} />
    </Panel>
  );
}

function FooterEditor({ saved, busy, onSave }: SectionProps<"footer">) {
  const [draft, setDraft] = useState(saved);
  const updateOffice = (index: number, patch: Partial<SiteContent["footer"]["offices"][number]>) =>
    setDraft((current) => ({ ...current, offices: current.offices.map((office, i) => (i === index ? { ...office, ...patch } : office)) }));
  return (
    <Panel title="Footer" busy={busy} onSave={() => onSave(draft)}>
      <Field label="Tagline" rows={2} value={draft.tagline} onChange={(tagline) => setDraft({ ...draft, tagline })} />
      <div className="grid gap-4 lg:grid-cols-2">
        {draft.offices.map((office, index) => (
          <div key={index} className="border border-white/10 p-4 space-y-3">
            <Field label="Office name" value={office.heading} onChange={(heading) => updateOffice(index, { heading })} />
            <Field label="Company (optional)" value={office.company} onChange={(company) => updateOffice(index, { company })} />
            <Field label="Registration (optional)" value={office.registration} onChange={(registration) => updateOffice(index, { registration })} />
            <Field label="Address, one line per row" rows={4} value={office.address.join("\n")} onChange={(value) => updateOffice(index, { address: value.split("\n") })} />
            <Field label="Phone" value={office.phone} onChange={(phone) => updateOffice(index, { phone })} />
          </div>
        ))}
      </div>
    </Panel>
  );
}

function VideosEditor({ saved, busy, onSave }: SectionProps<"page.videos">) {
  const [draft, setDraft] = useState(saved);
  const isBad = (url: string) => url.trim() !== "" && !extractYouTubeVideoId(url);
  return (
    <Panel title="Intro videos" busy={busy || Object.values(draft).some(isBad)} onSave={() => onSave(draft)}>
      <p className="text-xs text-zinc-500">Paste a YouTube link (public or unlisted). Leave a box empty to show the header picture instead.</p>
      {SERVICES.map(({ id, title }) => (
        <div key={id}>
          <Field label={title} value={draft[id]} onChange={(url) => setDraft({ ...draft, [id]: url.trim() })} />
          {isBad(draft[id]) ? <p role="alert" className="mt-1 text-xs text-red-400">That is not a YouTube video link.</p> : null}
        </div>
      ))}
    </Panel>
  );
}

function HeroesEditor({ saved, busy, onSave }: SectionProps<"page.heroes">) {
  const [draft, setDraft] = useState(saved);
  const update = (id: (typeof SERVICES)[number]["id"], patch: Partial<SiteContent["page.heroes"]["ai-video"]>) =>
    setDraft((current) => ({ ...current, [id]: { ...current[id], ...patch } }));
  return (
    <Panel title="Page headers" busy={busy} onSave={() => onSave(draft)}>
      <div className="grid gap-4 lg:grid-cols-3">
        {SERVICES.map(({ id, title }) => (
          <div key={id} className="border border-white/10 p-4 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-white">{title}</div>
            <Field label="Title" value={draft[id].title} onChange={(value) => update(id, { title: value })} />
            <Field label="Title, italic part" value={draft[id].accent} onChange={(accent) => update(id, { accent })} />
            <Field label="Text" rows={6} value={draft[id].text} onChange={(text) => update(id, { text })} />
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function FrontPageAdminTab({ onUploadImage }: Props) {
  const { content, saveContent } = useSiteContent();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const save = async <K extends ContentKey>(key: K, value: SiteContent[K]) => {
    setBusy(true);
    setMessage("");
    try {
      setMessage(await saveContent(key, value));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save. Check that the site_content table exists.");
    } finally {
      setBusy(false);
    }
  };

  // Each editor is keyed by its saved value, so it refreshes when new data arrives.
  return (
    <div className="space-y-6">
      <p className="text-sm text-zinc-400">
        About us, home page and footer text, plus the pictures on service pages. The top carousel is edited in the Featured tab.{" "}
        <a href="/" target="_blank" rel="noreferrer" className="text-purple-400 hover:text-purple-300">Open the home page</a>
      </p>
      {message ? <p role="status" className="sticky top-24 z-10 border border-purple-500/40 bg-black px-4 py-2 text-sm text-white">{message}</p> : null}
      <AboutEditor onUploadImage={onUploadImage} />
      <ServicesEditor key={JSON.stringify(content["home.services"])} saved={content["home.services"]} busy={busy} onSave={(value) => save("home.services", value)} onUploadImage={onUploadImage} />
      <CtaEditor key={JSON.stringify(content["home.cta"])} saved={content["home.cta"]} busy={busy} onSave={(value) => save("home.cta", value)} />
      <FooterEditor key={JSON.stringify(content.footer)} saved={content.footer} busy={busy} onSave={(value) => save("footer", value)} />
      <HeroesEditor key={JSON.stringify(content["page.heroes"])} saved={content["page.heroes"]} busy={busy} onSave={(value) => save("page.heroes", value)} />
      <VideosEditor key={JSON.stringify(content["page.videos"])} saved={content["page.videos"]} busy={busy} onSave={(value) => save("page.videos", value)} />
      <PageImagesEditor onUploadImage={onUploadImage} />
    </div>
  );
}
