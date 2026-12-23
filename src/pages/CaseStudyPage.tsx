import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "../components/Reveal";
import { TechCanvas } from "../components/TechCanvas";
import { FinalCTA } from "../sections/ClosureSections";
import { caseStudyPath, type CaseStudy } from "../lib/caseStudies";

type CaseStudyPageProps = Readonly<{
  study: CaseStudy;
  others: CaseStudy[];
  onOpenContactModal: () => void;
  onBack: () => void;
  onOpenStudy: (slug: string) => void;
}>;

function Eyebrow({ children }: Readonly<{ children: string }>) {
  return <span className="mb-4 block text-[10px] font-mono uppercase tracking-[0.3em] text-purple-400">{children}</span>;
}

function Paragraphs({ items }: Readonly<{ items: string[] }>) {
  return (
    <div className="space-y-5 text-base font-light leading-relaxed text-zinc-300 sm:text-lg">
      {items.map((text, index) => (
        <p key={index}>{text}</p>
      ))}
    </div>
  );
}

export function CaseStudyPage({ study, others, onOpenContactModal, onBack, onOpenStudy }: CaseStudyPageProps) {
  const meta = [study.client, study.sector, study.year].filter(Boolean);

  return (
    <div className="relative overflow-x-hidden bg-[var(--bg-primary)] text-zinc-300">
      <section data-theme="dark" className="relative flex min-h-[60vh] items-end overflow-hidden border-b border-white/5 bg-black pb-14 pt-28">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/80 via-black/40 to-black" />
          {study.heroImage ? <img src={study.heroImage} alt="" className="h-full w-full object-cover opacity-35" /> : null}
          <TechCanvas />
        </div>
        <div className="container relative z-20 mx-auto px-6">
          <div className="max-w-5xl space-y-6">
            <button onClick={onBack} className="inline-flex cursor-pointer items-center gap-2 text-[10px] font-mono uppercase tracking-[0.25em] text-zinc-400 transition-colors hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5" /> OUR WORK
            </button>
            {meta.length > 0 ? (
              <span className="inline-block border border-purple-600/20 bg-purple-600/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.3em] text-purple-400">{meta.join("  /  ")}</span>
            ) : null}
            <h1 className="text-5xl font-medium uppercase leading-[0.9] tracking-tighter text-white sm:text-7xl lg:text-[96px]">{study.title}</h1>
            {study.tagline ? <p className="max-w-3xl text-xl font-light leading-relaxed text-zinc-200">{study.tagline}</p> : null}
            {study.services.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {study.services.map((service) => (
                  <span key={service} className="border border-white/15 px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-zinc-300">
                    {service}
                  </span>
                ))}
              </div>
            ) : null}
            {study.liveUrl ? (
              <a href={study.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-white px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-purple-500 hover:text-white">
                Visit live site <ArrowUpRight className="h-4 w-4" />
              </a>
            ) : null}
          </div>
        </div>
      </section>

      {study.results.length > 0 ? (
        <section className="border-b border-white/5 bg-zinc-950/60">
          <div className="container mx-auto grid grid-cols-2 gap-px px-6 py-10 md:grid-cols-4">
            {study.results.map((result) => (
              <div key={result.label} className="px-4 py-3">
                <div className="text-4xl font-medium tracking-tight text-white sm:text-5xl">{result.value}</div>
                <div className="mt-2 text-[11px] font-mono uppercase tracking-widest text-zinc-500">{result.label}</div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <div className="container mx-auto space-y-16 px-6 py-16 sm:space-y-24 sm:py-24">
        {study.overview.length > 0 ? (
          <Reveal type="fade-up">
            <div className="max-w-3xl">
              <Eyebrow>OVERVIEW</Eyebrow>
              <Paragraphs items={study.overview} />
            </div>
          </Reveal>
        ) : null}

        {study.challenge.length > 0 || study.solution.length > 0 ? (
          <div className="grid gap-12 lg:grid-cols-2">
            {study.challenge.length > 0 ? (
              <Reveal type="fade-up">
                <Eyebrow>THE CHALLENGE</Eyebrow>
                <Paragraphs items={study.challenge} />
              </Reveal>
            ) : null}
            {study.solution.length > 0 ? (
              <Reveal type="fade-up">
                <Eyebrow>THE SOLUTION</Eyebrow>
                <Paragraphs items={study.solution} />
              </Reveal>
            ) : null}
          </div>
        ) : null}

        {study.capabilities.length > 0 ? (
          <div>
            <Eyebrow>WHAT WE BUILT</Eyebrow>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {study.capabilities.map((capability) => (
                <div key={capability.title} className="border border-white/10 bg-zinc-950/60 p-5">
                  <div className="text-sm font-bold uppercase tracking-wider text-white">{capability.title}</div>
                  {capability.text ? <p className="mt-2 text-sm font-light leading-relaxed text-zinc-400">{capability.text}</p> : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {study.gallery.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {study.gallery.map((url, index) => (
              <img key={url + index} src={url} alt={`${study.title} screenshot ${index + 1}`} loading="lazy" className="w-full border border-white/10 object-cover" />
            ))}
          </div>
        ) : null}

        {study.stack.length > 0 ? (
          <div>
            <Eyebrow>TECHNOLOGY</Eyebrow>
            <div className="flex flex-wrap gap-2">
              {study.stack.map((item) => (
                <span key={item} className="border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-mono uppercase tracking-wider text-zinc-300">
                  {item}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {study.quote ? (
          <figure className="max-w-3xl border-l-2 border-purple-500 pl-6">
            <blockquote className="text-2xl font-light leading-relaxed text-white">“{study.quote}”</blockquote>
            {study.quoteAuthor ? (
              <figcaption className="mt-4 text-sm text-zinc-400">
                {study.quoteAuthor}
                {study.quoteRole ? `, ${study.quoteRole}` : ""}
              </figcaption>
            ) : null}
          </figure>
        ) : null}

        {others.length > 0 ? (
          <div>
            <Eyebrow>MORE CASE STUDIES</Eyebrow>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((other) => (
                <a
                  key={other.slug}
                  href={caseStudyPath(other.slug)}
                  onClick={(event) => {
                    event.preventDefault();
                    onOpenStudy(other.slug);
                  }}
                  className="group border border-white/10 bg-zinc-950/60 p-5 transition-colors hover:border-purple-500/40"
                >
                  <div className="text-lg font-medium uppercase tracking-tight text-white">{other.title}</div>
                  {other.tagline ? <p className="mt-2 line-clamp-2 text-sm font-light text-zinc-400">{other.tagline}</p> : null}
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-mono uppercase tracking-wider text-purple-400">
                    Read <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <FinalCTA onContactClick={onOpenContactModal} />
    </div>
  );
}
