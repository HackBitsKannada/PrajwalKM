import { brand } from "../../config/brand";
import { useReveal } from "../../hooks/useReveal";
import { ACCENT, ACCENT_CYCLE } from "../../lib/accent";
import HoloCard from "../ui/HoloCard";
import Icon from "../ui/Icon";
import SectionHeading from "../ui/SectionHeading";

export default function HackBits() {
  const ref = useReveal<HTMLElement>();

  return (
    <section id="hackbits" ref={ref} aria-labelledby="hackbits-title" className="section">
      <div className="container-page">
        <SectionHeading
          id="hackbits-title"
          eyebrow="05 · Creator brand"
          title={brand.name}
          lead={brand.mission}
        />

        <div data-reveal className="mt-12">
          <HoloCard accent="purple" tilt={false} className="p-6 sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-5">
              <div className="flex justify-center lg:col-span-2">
                <div className="relative grid h-44 w-44 place-items-center sm:h-52 sm:w-52" aria-hidden="true">
                  <span className="absolute inset-0 animate-spin-slow rounded-full border border-dashed border-neon-purple/50" />
                  <span className="absolute inset-4 rounded-full border border-neon-blue/40" />
                  <span
                    className="absolute inset-8 rounded-full"
                    style={{
                      background:
                        "radial-gradient(circle at 35% 30%, rgba(168,85,247,0.55), rgba(0,183,255,0.25) 55%, rgba(5,5,8,0.9) 80%)",
                      boxShadow: "0 0 60px rgba(168,85,247,0.4)",
                    }}
                  />
                  <span className="relative font-display text-3xl font-bold tracking-widest text-ink">HB</span>
                </div>
              </div>

              <div className="lg:col-span-3">
                <p className="font-mono text-xs uppercase tracking-[0.3em] text-neon-green">{brand.tagline}</p>
                <h3 className="mt-3 !text-3xl sm:!text-4xl">{brand.name}</h3>
                <p className="mt-4 leading-relaxed">{brand.description}</p>
                <p className="mt-2 font-mono text-xs text-mist-dim">Language: {brand.language}</p>

                <div className="mt-7 flex flex-wrap gap-3">
                  {brand.links.map((link, index) => (
                    <a
                      key={link.id}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={index === 0 ? "btn-primary" : "btn-ghost"}
                    >
                      <Icon name={link.id === "youtube" ? "youtube" : "instagram"} className="h-4 w-4" />
                      {link.cta}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ))}
                  <a href={`mailto:${brand.email}`} className="btn-hacker">
                    {brand.email}
                  </a>
                </div>
              </div>
            </div>
          </HoloCard>
        </div>

        <h3 data-reveal className="mt-14 !text-xl">
          What I create
        </h3>
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {brand.topics.map((topic, index) => {
            const accent = ACCENT_CYCLE[index % ACCENT_CYCLE.length];
            const a = ACCENT[accent];
            return (
              <li key={topic.id} data-reveal>
                <HoloCard accent={accent} className="h-full p-5">
                  <span className={`grid h-10 w-10 place-items-center rounded-xl border ${a.border} ${a.bg} ${a.text}`}>
                    <Icon name={topic.icon} />
                  </span>
                  <h4 className="mt-4 font-display text-base font-semibold text-ink">{topic.title}</h4>
                  <p className="mt-2 text-sm">{topic.description}</p>
                </HoloCard>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
