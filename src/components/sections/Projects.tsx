import { useState } from "react";
import { projectFilterLabels, projectFilters, projects, type ProjectFilter } from "../../config/projects";
import { useReveal } from "../../hooks/useReveal";
import ProjectCard from "../ui/ProjectCard";
import SectionHeading from "../ui/SectionHeading";

export default function Projects() {
  const [filter, setFilter] = useState<ProjectFilter>("all");
  const visible = projects.filter((project) => filter === "all" || project.collection === filter);

  const sectionRef = useReveal<HTMLElement>();
  const gridRef = useReveal<HTMLDivElement>({ selector: "[data-card]", deps: [filter] });

  return (
    <section id="projects" ref={sectionRef} aria-labelledby="projects-title" className="section">
      <div className="container-page">
        <SectionHeading
          id="projects-title"
          eyebrow="03 · Projects"
          title="Project Showcase"
          lead="Things I'm building, with honest status labels. Links appear on a card once a demo or repository is published."
        />

        <div data-reveal role="group" aria-label="Filter projects" className="mt-10 flex flex-wrap gap-2">
          {projectFilters.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              aria-pressed={filter === item}
              className={`inline-flex min-h-[44px] touch-manipulation items-center rounded-full border px-4 font-mono text-xs uppercase tracking-[0.16em] transition-colors duration-200 ${
                filter === item
                  ? "border-neon-blue/70 bg-neon-blue/10 text-ink"
                  : "border-white/10 text-mist hover:text-ink"
              }`}
            >
              {projectFilterLabels[item]}
            </button>
          ))}
        </div>

        <p role="status" className="sr-only">
          Showing {visible.length} {visible.length === 1 ? "project" : "projects"}
        </p>

        <div ref={gridRef} className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
