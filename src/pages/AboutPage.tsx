import { AwardList } from "../components/AwardList";
import { listedAIProjects, type AIProject } from "../lib/aiProjects";
import { useSiteContent } from "../lib/siteContent";

const headingClass = "text-3xl font-medium tracking-tight text-white uppercase";

/** Wins first; anything else not listed here goes last. */
const RESULT_ORDER = ["winner", "honorable mention", "nominee", "official selection"];
const resultRank = (result: string) => (RESULT_ORDER.indexOf(result.toLowerCase()) + 1) || RESULT_ORDER.length + 1;

/** Sections without content are left out until they are filled in from admin. */
export function AboutPage({ aiProjects }: Readonly<{ aiProjects: AIProject[] }>) {
  const { title, intro, experience, crew, awards } = useSiteContent().content.about;
  // Entered once on each project; awards added in the About editor (not tied to a project) follow.
  const projectAwards = listedAIProjects(aiProjects).flatMap((project) => project.awards.map((award) => ({ ...award, project: project.title })))
    .sort((a, b) => resultRank(a.result) - resultRank(b.result));
  const paragraphs = experience.split(/\n\s*\n/).filter((text) => text.trim());

  return (
    <div className="min-h-[60vh] bg-[var(--bg-primary)] text-zinc-300 pt-[84px] sm:pt-[96px]">
      <div className="container mx-auto px-6 py-10 md:py-14">
        <div className="max-w-6xl mx-auto space-y-12 md:space-y-16">
          <header className="max-w-3xl space-y-4">
            <h1 className="text-4xl md:text-6xl font-medium tracking-tighter text-white uppercase">{title}</h1>
            <p className="text-lg text-zinc-400 font-light leading-relaxed">{intro}</p>
          </header>

          {projectAwards.length + awards.length > 0 ? (
            <section className="space-y-6">
              <h2 className={headingClass}>Awards</h2>
              {projectAwards.length > 0 ? <AwardList awards={projectAwards} /> : null}
              <ul className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {awards.map((award) => (
                  // Dark tiles in both themes, so light-coloured laurels stay visible.
                  <li key={award.title + award.image} data-theme="dark" className="border border-white/10 bg-black p-5 text-center space-y-3">
                    {award.image ? <img src={award.image} alt="" loading="lazy" className="h-24 w-full object-contain" /> : null}
                    <h3 className="text-sm font-semibold text-white">{award.title}</h3>
                    {award.detail ? <p className="text-xs text-zinc-400">{award.detail}</p> : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {paragraphs.length > 0 ? (
            <section className="space-y-6">
              <h2 className={headingClass}>Experience</h2>
              <div className="max-w-3xl space-y-4">
                {paragraphs.map((text) => (
                  <p key={text} className="text-sm text-zinc-400 leading-relaxed">{text}</p>
                ))}
              </div>
            </section>
          ) : null}

          {crew.length > 0 ? (
            <section className="space-y-6">
              <h2 className={headingClass}>Crew</h2>
              <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                {crew.map((person) => (
                  <li key={person.name + person.role} className="space-y-2">
                    {person.photo ? <img src={person.photo} alt={person.name} loading="lazy" className="aspect-square w-full object-cover border border-white/10" /> : null}
                    <h3 className="text-sm font-semibold text-white">{person.name}</h3>
                    <p className="text-xs text-zinc-500">{person.role}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
