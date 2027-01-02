import type { ProjectAward } from "../lib/aiProjects";

const isLink = (url: string) => /^(https:\/\/|\/)/i.test(url);

export type ListedAward = ProjectAward & { project?: string };

/** Laurel tiles. Dark in both themes, so white or gold laurels stay visible. */
export function AwardList({ awards }: Readonly<{ awards: ListedAward[] }>) {
  return (
    <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {awards.map((award) => (
        <li key={`${award.project ?? ""}|${award.event}|${award.result}|${award.category}`} data-theme="dark" className="border border-white/10 bg-black p-5 text-center space-y-2">
          {award.laurel ? <img src={award.laurel} alt="" loading="lazy" className="h-28 w-full object-contain" /> : null}
          <p className="text-xs font-mono font-bold uppercase tracking-wider text-purple-400">{award.result}</p>
          {award.category ? <h3 className="text-sm text-white">{award.category}</h3> : null}
          <p className="text-xs text-zinc-400">{[award.event, award.year].filter(Boolean).join(" ")}</p>
          {award.project ? <p className="text-xs font-semibold text-white">{award.project}</p> : null}
          {isLink(award.certificate) ? (
            <a href={award.certificate} target="_blank" rel="noopener noreferrer" className="inline-block text-[10px] font-mono uppercase tracking-widest text-zinc-400 hover:text-white">
              View certificate ↗
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
