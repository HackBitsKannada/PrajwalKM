import { useState } from "react";
import { featureStatusLabels, sanna, type FeatureStatus } from "../../config/sanna";
import { useReveal } from "../../hooks/useReveal";
import { ACCENT } from "../../lib/accent";
import HoloCard from "../ui/HoloCard";
import Icon from "../ui/Icon";
import SectionHeading from "../ui/SectionHeading";
import StatusBadge, { type BadgeTone } from "../ui/StatusBadge";

const STATUS_TONE: Record<FeatureStatus, BadgeTone> = {
  working: "green",
  "in-development": "blue",
  planned: "purple",
};

const WAVE = [30, 55, 40, 75, 50, 90, 65, 45, 80, 35, 60, 85, 50, 70, 40, 60, 30, 55, 45, 70];

export default function Sanna() {
  const ref = useReveal<HTMLElement>();
  const [activeId, setActiveId] = useState<string>(sanna.personalities[0]?.id ?? "");
  const active = sanna.personalities.find((p) => p.id === activeId) ?? sanna.personalities[0];
  const a = ACCENT[active.accent];
  const statuses = Object.keys(featureStatusLabels) as FeatureStatus[];

  return (
    <section id="sanna" ref={ref} aria-labelledby="sanna-title" className="section">
      <div className="container-page">
        <SectionHeading id="sanna-title" eyebrow={`04 · ${sanna.eyebrow}`} title={sanna.name} lead={sanna.tagline} />

        <div data-reveal className="mt-6 flex flex-wrap items-center gap-3">
          <StatusBadge tone={STATUS_TONE[sanna.overallStatus]}>{featureStatusLabels[sanna.overallStatus]}</StatusBadge>
          <p className="max-w-2xl text-sm">{sanna.statusNote}</p>
        </div>

        {/* Product presentation */}
        <div className="mt-12 grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div data-reveal>
            <HoloCard accent={active.accent} tilt={false} className="p-6 sm:p-8">
              <div className="relative mx-auto aspect-square w-full max-w-xs" aria-hidden="true">
                <div className={`absolute inset-[4%] animate-spin-slow rounded-full border border-dashed ${a.border}`} />
                <div className="absolute inset-[14%] rounded-full border border-white/10" />
                <div
                  className="absolute inset-[22%] rounded-full"
                  style={{
                    background: `radial-gradient(circle at 35% 30%, rgba(${a.rgb},0.75), rgba(0,183,255,0.25) 55%, rgba(5,5,8,0.92) 80%)`,
                    boxShadow: `0 0 70px rgba(${a.rgb},0.45)`,
                  }}
                />
                <div className="absolute inset-0 grid place-items-center">
                  <span className="font-display text-lg font-bold tracking-[0.3em] text-ink sm:text-xl">
                    {active.name}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex h-14 items-end justify-center gap-1" aria-hidden="true">
                {WAVE.map((height, index) => (
                  <span
                    key={index}
                    className={`w-1 animate-glow-pulse rounded-full ${a.dot}`}
                    style={{ height: `${height}%`, animationDelay: `${(index % 7) * 0.15}s` }}
                  />
                ))}
              </div>

              <div role="group" aria-label="Choose a personality" className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {sanna.personalities.map((personality) => {
                  const style = ACCENT[personality.accent];
                  const selected = personality.id === active.id;
                  return (
                    <button
                      key={personality.id}
                      type="button"
                      onClick={() => setActiveId(personality.id)}
                      aria-pressed={selected}
                      className={`min-h-[44px] touch-manipulation rounded-xl border px-3 font-mono text-xs uppercase tracking-[0.18em] transition-colors duration-200 ${
                        selected
                          ? `${style.border} ${style.bg} text-ink`
                          : "border-white/10 text-mist hover:text-ink"
                      }`}
                    >
                      {personality.name}
                    </button>
                  );
                })}
              </div>
            </HoloCard>
          </div>

          <div data-reveal className="space-y-6">
            <div aria-live="polite">
              <p className={`font-mono text-[0.7rem] uppercase tracking-[0.25em] ${a.text}`}>
                Personality {sanna.personalities.indexOf(active) + 1} of {sanna.personalities.length}
              </p>
              <h3 className="mt-2 !text-3xl">{active.name}</h3>
              <p className="mt-3 leading-relaxed">
                {active.description || `One of the four personalities of ${sanna.name}.`}
              </p>
            </div>

            <div>
              <p className="eyebrow">Languages</p>
              <ul className="mt-3 grid grid-cols-2 gap-3">
                {sanna.languages.map((language) => (
                  <li
                    key={language.id}
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3"
                  >
                    <Icon name="message" className="mt-0.5 h-4 w-4 shrink-0 text-neon-blue" />
                    <div>
                      <p className="text-sm text-ink">{language.label}</p>
                      <p className="text-xs text-mist">{language.note}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Capabilities */}
        <h3 data-reveal className="mt-16 !text-xl">
          Capabilities
        </h3>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sanna.capabilities.map((capability, index) => (
            <div key={capability.id} data-reveal>
              <HoloCard accent={index % 2 === 0 ? "purple" : "blue"} className="h-full p-6">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/5 text-neon-blue">
                    <Icon name={capability.icon} />
                  </span>
                  <StatusBadge tone={STATUS_TONE[capability.status]}>
                    {featureStatusLabels[capability.status]}
                  </StatusBadge>
                </div>
                <h4 className="mt-5 font-display text-lg font-semibold text-ink">{capability.title}</h4>
                <p className="mt-2 text-sm">{capability.description}</p>
              </HoloCard>
            </div>
          ))}
        </div>

        {/* Screenshots (only when real ones are supplied) */}
        <div data-reveal className="mt-10">
          {sanna.screenshots.length > 0 ? (
            <ul className="grid gap-4 sm:grid-cols-3">
              {sanna.screenshots.map((src, index) => (
                <li key={src} className="overflow-hidden rounded-2xl border border-white/10">
                  <img
                    src={src}
                    alt={`${sanna.name} screenshot ${index + 1}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-mist-dim">Screenshots will be added here once they are available.</p>
          )}

          <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2" aria-label="Status legend">
            {statuses.map((status) => (
              <li key={status}>
                <StatusBadge tone={STATUS_TONE[status]}>{featureStatusLabels[status]}</StatusBadge>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
