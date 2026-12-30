import { ArrowRight } from "lucide-react";
import { useSiteContent } from "../lib/siteContent";

/** The one closing call to action, shown above the footer. Wording is edited in admin. */
export function SiteCTA({ onStart }: Readonly<{ onStart: () => void }>) {
  const cta = useSiteContent().content["home.cta"];

  return (
    <section className="relative z-10 border-t border-white/5 bg-black py-12 md:py-16">
      <div className="container mx-auto px-6 text-center space-y-5">
        <h2 className="text-3xl sm:text-5xl font-medium tracking-tighter text-white leading-tight uppercase">
          {cta.title} <span className="text-zinc-500 italic font-serif">{cta.accent}</span>
        </h2>
        <p className="text-base text-zinc-400 max-w-xl mx-auto font-light leading-relaxed">{cta.text}</p>
        <button
          type="button"
          onClick={onStart}
          className="inline-flex items-center gap-2 px-10 py-4 bg-white text-black font-semibold uppercase text-xs tracking-wider border border-white hover:bg-purple-600 hover:text-white transition-colors cursor-pointer"
        >
          {cta.button} <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
