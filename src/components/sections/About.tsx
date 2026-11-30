import { aboutFacts, aboutFocus } from "../../config/about";
import { profile } from "../../config/profile";
import { useReveal } from "../../hooks/useReveal";
import { ACCENT, ACCENT_CYCLE } from "../../lib/accent";
import HoloCard from "../ui/HoloCard";
import Icon from "../ui/Icon";
import SectionHeading from "../ui/SectionHeading";

export default function About() {
  const ref = useReveal<HTMLElement>();
  const [lead, ...rest] = profile.about.paragraphs;

  return (
    <section id="about" ref={ref} aria-labelledby="about-title" className="section">
      <div className="container-page">
        <SectionHeading id="about-title" eyebrow="01 · About" title={profile.about.title} lead={profile.summary} />

        <div className="mt-12 grid gap-10 lg:grid-cols-5 lg:gap-12">
          <div className="space-y-6 lg:col-span-3">
            <p data-reveal className="text-body-lg text-ink/90">
              {lead}
            </p>
            {rest.map((paragraph) => (
              <p key={paragraph} data-reveal className="leading-relaxed">
                {paragraph}
              </p>
            ))}

            <div className="grid gap-4 pt-4 sm:grid-cols-3">
              {aboutFocus.map((item, index) => {
                const a = ACCENT[ACCENT_CYCLE[index % ACCENT_CYCLE.length]];
                return (
                  <div key={item.id} data-reveal>
                    <HoloCard accent={ACCENT_CYCLE[index % ACCENT_CYCLE.length]} className="h-full p-5">
                      <span
                        className={`grid h-10 w-10 place-items-center rounded-xl border ${a.border} ${a.bg} ${a.text}`}
                      >
                        <Icon name={item.icon} />
                      </span>
                      <h3 className="mt-4 !text-base">{item.title}</h3>
                      <p className="mt-2 text-sm">{item.description}</p>
                    </HoloCard>
                  </div>
                );
              })}
            </div>
          </div>

          <div data-reveal className="lg:col-span-2">
            <HoloCard accent="blue" className="p-6 sm:p-8">
              <div className="relative mx-auto h-28 w-28" aria-hidden="true">
                <span className="absolute inset-0 animate-spin-slow rounded-full border border-dashed border-neon-blue/50" />
                <span className="absolute inset-3 rounded-full border border-neon-purple/50" />
                <span className="absolute inset-0 grid place-items-center font-display text-2xl font-bold">
                  <span className="text-gradient-neon">PK</span>
                </span>
              </div>

              <dl className="mt-8 space-y-5">
                {aboutFacts.map((fact) => (
                  <div key={fact.id} className="flex items-start gap-4">
                    <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5 text-neon-blue">
                      <Icon name={fact.icon} className="h-4 w-4" />
                    </span>
                    <div>
                      <dt className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-mist-dim">{fact.label}</dt>
                      <dd className="mt-1 text-sm text-ink">{fact.value}</dd>
                      {fact.detail && <dd className="text-xs text-mist">{fact.detail}</dd>}
                    </div>
                  </div>
                ))}
              </dl>
            </HoloCard>
          </div>
        </div>
      </div>
    </section>
  );
}
