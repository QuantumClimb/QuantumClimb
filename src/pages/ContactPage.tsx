import { useState, type FormEvent } from "react";
import { ArrowRight, Check } from "lucide-react";
import { useVisibility, type VisibilityKey } from "../lib/visibility";

type ContactPageProps = Readonly<{
  onNavigateHome: () => void;
  onSubmitInquiry: (data: InquirySubmissionData) => Promise<void>;
  /** Service ids to pre-select (e.g. ["web"]). */
  initialServices?: string[];
}>;

export type InquirySubmissionData = {
  name: string;
  email: string;
  phone: string;
  selectedServices: string[];
  description: string;
};

const SERVICES: { id: string; label: string; visibilityKey: VisibilityKey }[] = [
  { id: "video", label: "AI Video", visibilityKey: "ai-video" },
  { id: "dubbing", label: "AI Dubbing", visibilityKey: "ai-dubbing" },
  { id: "web", label: "Security, CMS & Apps", visibilityKey: "web-dev" },
];

const fieldClass = "w-full border border-white/10 bg-black px-4 py-3 text-sm text-white focus:border-purple-500 focus:outline-none";
const labelClass = "block text-[10px] font-mono uppercase tracking-widest text-zinc-400";

export function ContactPage({ onNavigateHome, onSubmitInquiry, initialServices }: ContactPageProps) {
  const { visibility } = useVisibility();
  const [form, setForm] = useState({ name: "", email: "", phone: "", description: "" });
  const [selected, setSelected] = useState<string[]>(() => (initialServices ?? []).filter((id) => SERVICES.some((s) => s.id === id)));
  const [state, setState] = useState<"editing" | "sending" | "sent">("editing");
  const [error, setError] = useState("");

  const set = (field: keyof typeof form) => (event: { target: { value: string } }) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const data = { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), description: form.description.trim(), selectedServices: selected };
    if (!data.name || !data.email || !data.description) {
      setError("Please add your name, email and a short message.");
      return;
    }
    setError("");
    setState("sending");
    try {
      await onSubmitInquiry(data);
      setState("sent");
    } catch (failure) {
      console.error("Submission failed:", failure);
      setError("Your message was not sent. Please try again.");
      setState("editing");
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] pt-28 md:pt-36 pb-16 text-zinc-300">
      <div className="container mx-auto px-6 max-w-2xl space-y-8">
        {state === "sent" ? (
          <div role="status" className="py-16 text-center space-y-5">
            <Check className="w-10 h-10 mx-auto text-purple-400" />
            <h1 className="text-3xl sm:text-4xl font-medium tracking-tighter text-white uppercase">Message received.</h1>
            <p className="text-sm text-zinc-400">We usually respond within 1 to 2 business days.</p>
            <button type="button" onClick={onNavigateHome} className="px-8 py-4 bg-white text-black font-semibold text-xs uppercase tracking-wider hover:bg-purple-600 hover:text-white transition-colors cursor-pointer">
              Return home
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              <h1 className="text-4xl md:text-5xl font-medium tracking-tighter text-white uppercase">Start a project</h1>
              <p className="text-sm text-zinc-400">Tell us what you need. We usually respond within 1 to 2 business days.</p>
            </div>

            <form onSubmit={submit} className="space-y-5">
              <fieldset className="flex flex-wrap gap-2">
                <legend className={`${labelClass} mb-2`}>Service</legend>
                {SERVICES.filter((service) => visibility[service.visibilityKey]).map((service) => {
                  const isOn = selected.includes(service.id);
                  return (
                    <button
                      key={service.id}
                      type="button"
                      aria-pressed={isOn}
                      onClick={() => setSelected((current) => (isOn ? current.filter((id) => id !== service.id) : [...current, service.id]))}
                      className={`border px-4 py-2.5 text-xs uppercase tracking-wider transition-colors cursor-pointer ${isOn ? "border-purple-600 bg-purple-600/10 text-white" : "border-white/10 text-zinc-400 hover:border-white/30"}`}
                    >
                      {service.label}
                    </button>
                  );
                })}
              </fieldset>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="space-y-2">
                  <span className={labelClass}>Name*</span>
                  <input required autoComplete="name" value={form.name} onChange={set("name")} className={fieldClass} />
                </label>
                <label className="space-y-2">
                  <span className={labelClass}>Email*</span>
                  <input required type="email" autoComplete="email" value={form.email} onChange={set("email")} className={fieldClass} />
                </label>
              </div>
              <label className="block space-y-2">
                <span className={labelClass}>Phone / WhatsApp (with country code)</span>
                <input type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} className={fieldClass} />
              </label>
              <label className="block space-y-2">
                <span className={labelClass}>Message*</span>
                <textarea required rows={5} value={form.description} onChange={set("description")} className={fieldClass} />
              </label>

              {error ? <p role="alert" className="text-sm text-red-400">{error}</p> : null}

              <button
                type="submit"
                disabled={state === "sending"}
                className="w-full inline-flex items-center justify-center gap-2 py-4 bg-white text-black font-semibold text-xs uppercase tracking-wider hover:bg-purple-600 hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
              >
                {state === "sending" ? "Sending…" : "Send"} <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-xs text-zinc-500 leading-relaxed">
                We use these details only to reply to you. They are never sold or shared for marketing.
              </p>
            </form>

            <p className="border-t border-white/10 pt-5 text-xs text-zinc-500">
              Prefer email? <a href="mailto:qc@quantum-climb.com" className="text-purple-400 hover:text-purple-300">qc@quantum-climb.com</a>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
