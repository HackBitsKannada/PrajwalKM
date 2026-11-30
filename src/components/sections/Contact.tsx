import { collaboration, contactChannels } from "../../config/contact";
import { profile } from "../../config/profile";
import { useReveal } from "../../hooks/useReveal";
import ContactForm from "../ui/ContactForm";
import HoloCard from "../ui/HoloCard";
import Icon from "../ui/Icon";
import SectionHeading from "../ui/SectionHeading";

export default function Contact() {
  const ref = useReveal<HTMLElement>();

  return (
    <section id="contact" ref={ref} aria-labelledby="contact-title" className="section">
      <div className="container-page">
        <SectionHeading
          id="contact-title"
          eyebrow="07 · Contact"
          title={profile.contact.title}
          lead={profile.contact.lead}
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-5 lg:gap-10">
          <div className="space-y-6 lg:col-span-2">
            <ul className="space-y-3">
              {contactChannels.map((channel) => (
                <li key={channel.id} data-reveal>
                  <a
                    href={channel.href}
                    {...(channel.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex min-h-[56px] items-center gap-4 rounded-xl border border-white/10 bg-deep/70 p-4 transition-colors duration-200 hover:border-neon-blue/60"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5 text-neon-blue">
                      <Icon name={channel.icon} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-mono text-[0.65rem] uppercase tracking-[0.2em] text-mist-dim">
                        {channel.label}
                      </span>
                      <span className="block truncate text-sm text-ink">{channel.value}</span>
                    </span>
                    {channel.external && (
                      <>
                        <Icon name="external" className="h-4 w-4 shrink-0 text-mist group-hover:text-ink" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </>
                    )}
                  </a>
                </li>
              ))}
            </ul>

            <div data-reveal>
              <HoloCard accent="green" tilt={false} className="p-6">
                <h3 className="!text-lg">{collaboration.title}</h3>
                <p className="mt-2 text-sm">{collaboration.intro}</p>
                <ul className="mt-3 space-y-2">
                  {collaboration.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-ink/90">
                      <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-neon-green" />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs text-mist">{collaboration.note}</p>
              </HoloCard>
            </div>
          </div>

          <div data-reveal className="lg:col-span-3">
            <HoloCard accent="blue" tilt={false}>
              <ContactForm />
            </HoloCard>
          </div>
        </div>
      </div>
    </section>
  );
}
