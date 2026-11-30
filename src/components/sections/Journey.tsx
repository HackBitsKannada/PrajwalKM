import { journey } from "../../config/journey";
import { useReveal } from "../../hooks/useReveal";
import { ACCENT, ACCENT_CYCLE } from "../../lib/accent";
import HoloCard from "../ui/HoloCard";
import Icon from "../ui/Icon";
import SectionHeading from "../ui/SectionHeading";

export default function Journey() {
  const ref = useReveal<HTMLElement>();

  return (
    <section id="journey" ref={ref} aria-labelledby="journey-title" className="section">
      <div className="container-page">
        <SectionHeading
          id="journey-title"
          eyebrow="06 · Journey"
          title="My Journey"
          lead="How my learning and building has unfolded, in sequence."
          center
        />

        <ol className="relative mx-auto mt-14 max-w-4xl">
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-5 top-0 w-px bg-gradient-to-b from-neon-purple via-neon-blue to-neon-green/30 md:left-1/2"
          />
          {journey.map((item, index) => {
            const accent = ACCENT_CYCLE[index % ACCENT_CYCLE.length];
            const a = ACCENT[accent];
            const onLeft = index % 2 === 0;
            return (
              <li
                key={item.id}
                data-reveal
                className="relative pb-10 pl-14 last:pb-0 md:grid md:grid-cols-2 md:gap-16 md:pl-0"
              >
                <span
                  className={`absolute left-5 top-6 z-10 grid h-10 w-10 -translate-x-1/2 place-items-center rounded-full border bg-void md:left-1/2 ${a.border} ${a.text}`}
                >
                  <Icon name={item.icon} className="h-4 w-4" />
                </span>
                <div className={onLeft ? "md:col-start-1 md:text-right" : "md:col-start-2"}>
                  <HoloCard accent={accent} className="p-5">
                    <p className="font-mono text-[0.65rem] uppercase tracking-[0.25em] text-neon-green">
                      Chapter {String(index + 1).padStart(2, "0")}
                    </p>
                    <h3 className="mt-2 !text-xl">{item.title}</h3>
                    <p className="mt-2 text-sm">{item.description}</p>
                  </HoloCard>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
