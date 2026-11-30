import { skillFocusLabels, skillGroups } from "../../config/skills";
import { useReveal } from "../../hooks/useReveal";
import { ACCENT } from "../../lib/accent";
import HoloCard from "../ui/HoloCard";
import Icon from "../ui/Icon";
import SectionHeading from "../ui/SectionHeading";
import StatusBadge from "../ui/StatusBadge";

export default function Skills() {
  const ref = useReveal<HTMLElement>();

  return (
    <section id="skills" ref={ref} aria-labelledby="skills-title" className="section">
      <div className="container-page">
        <SectionHeading
          id="skills-title"
          eyebrow="02 · Skills"
          title="Technical Skills"
          lead="The technologies I work with and what I'm doing in each area. The badges show my current focus, not proficiency scores."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((group) => {
            const a = ACCENT[group.accent];
            return (
              <div key={group.id} data-reveal>
                <HoloCard accent={group.accent} className="h-full p-6">
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`grid h-11 w-11 place-items-center rounded-xl border ${a.border} ${a.bg} ${a.text}`}
                    >
                      <Icon name={group.icon} />
                    </span>
                    <StatusBadge tone={group.accent}>{skillFocusLabels[group.focus]}</StatusBadge>
                  </div>

                  <h3 className="mt-5">{group.title}</h3>
                  <p className="mt-2 text-sm">{group.description}</p>

                  <div className="mt-5 flex items-center gap-3">
                    <div className="flex flex-1 gap-1.5" aria-hidden="true">
                      {group.items.map((item) => (
                        <span key={item} className={`h-1 max-w-[2rem] flex-1 rounded-full opacity-80 ${a.dot}`} />
                      ))}
                    </div>
                    <span className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-mist-dim">
                      {group.items.length} {group.items.length === 1 ? "technology" : "technologies"}
                    </span>
                  </div>

                  <ul className="mt-4 flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="chip transition-colors duration-200 hover:border-neon-blue/60 hover:text-ink"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </HoloCard>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
