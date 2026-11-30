import { memo } from "react";
import { projectStatusLabels, type Project, type ProjectStatus } from "../../config/projects";
import { ACCENT } from "../../lib/accent";
import HoloCard from "./HoloCard";
import Icon from "./Icon";
import StatusBadge, { type BadgeTone } from "./StatusBadge";

const STATUS_TONE: Record<ProjectStatus, BadgeTone> = {
  live: "green",
  "in-development": "blue",
};

const LINK_CLASS = "btn-ghost !min-h-[40px] !px-4 !py-2 text-xs";

function ProjectCard({ project }: { project: Project }) {
  const a = ACCENT[project.accent];
  const hasLinks = Boolean(project.demoUrl || project.repoUrl || project.sectionLink);

  return (
    <div data-card className="h-full">
      <HoloCard accent={project.accent} className="flex h-full flex-col">
        <div className="relative aspect-[16/9] overflow-hidden border-b border-white/10">
          {project.image ? (
            <img
              src={project.image}
              alt={`${project.title} screenshot`}
              width={1280}
              height={720}
              sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 grid place-items-center"
              style={{
                background: `radial-gradient(70% 90% at 50% 0%, rgba(${a.rgb},0.28), transparent 70%), linear-gradient(180deg, #0B0B14, #050508)`,
              }}
            >
              <div className="absolute inset-0 bg-grid-lines opacity-60 [background-size:28px_28px]" />
              <span
                className={`relative grid h-16 w-16 place-items-center rounded-2xl border ${a.border} ${a.bg} ${a.text}`}
              >
                <Icon name={project.icon} className="h-8 w-8" />
              </span>
            </div>
          )}
          <div className="absolute left-4 top-4">
            <StatusBadge tone={STATUS_TONE[project.status]}>{projectStatusLabels[project.status]}</StatusBadge>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <p className={`font-mono text-[0.65rem] uppercase tracking-[0.2em] ${a.text}`}>{project.category}</p>
          <h3 className="mt-2">{project.title}</h3>
          <p className="mt-1 text-sm text-ink/80">{project.tagline}</p>
          <p className="mt-3 flex-1 text-sm leading-relaxed">{project.description}</p>

          {project.stack.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Technologies">
              {project.stack.map((tech) => (
                <li key={tech} className="chip">
                  {tech}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {project.demoUrl && (
              <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
                <Icon name="external" className="h-4 w-4" />
                Live demo<span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            {project.repoUrl && (
              <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
                <Icon name="github" className="h-4 w-4" />
                GitHub<span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            {project.sectionLink && (
              <a href={`#${project.sectionLink}`} className={LINK_CLASS}>
                <Icon name="arrow-right" className="h-4 w-4" />
                View showcase
              </a>
            )}
            {!hasLinks && (
              <p className="font-mono text-[0.7rem] text-mist-dim">Demo and source links: not published yet</p>
            )}
          </div>
        </div>
      </HoloCard>
    </div>
  );
}

export default memo(ProjectCard);
