import { useMemo, useState } from "react";
import type { CaseStudy } from "../lib/caseStudies";
import { ServiceHero } from "../components/ServiceHero";

const WHAT_WE_DO = [
  { title: "Security review", desc: "Exposed keys, open data, weak access rules and unprotected forms." },
  { title: "Compliance readiness", desc: "Privacy policy, cookie consent and data handling." },
  { title: "Sign-in providers", desc: "Email, Google and other logins, with roles." },
  { title: "Database setup", desc: "Structured, backed up and protected." },
  { title: "Content management", desc: "Edit pages, products and media without code." },
  { title: "App development", desc: "Web and mobile apps on the same foundations." },
  { title: "Managed and monitored", desc: "Updates, backups and reviews after launch." },
];

type WebDevPageProps = Readonly<{
  onOpenContactModal: () => void;
  caseStudies?: CaseStudy[];
  onOpenCaseStudy?: (slug: string) => void;
}>;

export function WebDevPage({ onOpenContactModal, caseStudies = [], onOpenCaseStudy }: WebDevPageProps) {
  const liveStudies = useMemo(() => caseStudies.filter((study) => study.enabled), [caseStudies]);
  const [showAll, setShowAll] = useState(false);
  const shownStudies = showAll ? liveStudies : liveStudies.slice(0, 6);

  return (
    <div className="relative overflow-x-hidden bg-[var(--bg-primary)] text-zinc-300">
      <ServiceHero service="web-dev" onStart={onOpenContactModal} />

      {/* CASE STUDIES + CLIENT QUOTES: only appear once real, enabled case studies exist */}
      {liveStudies.length > 0 && (
        <section className="py-10 md:py-14 border-b border-white/5 bg-black">
          <div className="container mx-auto px-6">
            <div className="max-w-6xl mx-auto space-y-10">
              <div className="space-y-2">
                <h2 className="text-3xl font-medium tracking-tight text-white uppercase">Our work</h2>
              </div>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {shownStudies.map((study) => (
                  <button
                    key={study.slug}
                    type="button"
                    onClick={() => onOpenCaseStudy?.(study.slug)}
                    className="group text-left border border-white/10 bg-zinc-950/60 hover:border-purple-500/40 transition-colors cursor-pointer overflow-hidden"
                  >
                    {study.heroImage ? <img src={study.heroImage} alt="" loading="lazy" className="aspect-video w-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" /> : null}
                    <div className="p-5 space-y-2">
                      <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">{[study.client, study.sector].filter(Boolean).join(" / ")}</div>
                      <h3 className="text-xl font-medium uppercase tracking-tight text-white">{study.title}</h3>
                      {study.tagline ? <p className="text-xs font-light leading-relaxed text-zinc-400 line-clamp-3">{study.tagline}</p> : null}
                      <span className="inline-block pt-2 text-xs font-mono uppercase tracking-wider text-purple-400">Read case study →</span>
                    </div>
                  </button>
                ))}
              </div>
              {liveStudies.length > shownStudies.length ? (
                <div className="text-center">
                  <button type="button" onClick={() => setShowAll(true)} className="border border-white/20 px-8 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:border-white transition-colors cursor-pointer">
                    See all {liveStudies.length}
                  </button>
                </div>
              ) : null}
              {liveStudies.some((study) => study.quote) ? (
                <div className="grid gap-6 md:grid-cols-2 pt-6">
                  {liveStudies
                    .filter((study) => study.quote)
                    .map((study) => (
                      <figure key={study.slug} className="border-l-2 border-purple-500 pl-5">
                        <blockquote className="text-lg font-light leading-relaxed text-white">“{study.quote}”</blockquote>
                        <figcaption className="mt-3 text-xs text-zinc-400">
                          {[study.quoteAuthor, study.quoteRole].filter(Boolean).join(", ") || study.client}
                        </figcaption>
                      </figure>
                    ))}
                </div>
              ) : null}
            </div>
          </div>
        </section>
      )}

      <section className="py-10 md:py-14 border-b border-white/5 bg-zinc-950/20">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto space-y-8">
            <h2 className="text-3xl font-medium tracking-tight text-white uppercase">What we do</h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-5">
              {WHAT_WE_DO.map((item) => (
                <li key={item.title} className="border-t border-white/10 pt-3 space-y-1">
                  <h3 className="text-xs font-semibold text-white uppercase tracking-wider">{item.title}</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">{item.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
