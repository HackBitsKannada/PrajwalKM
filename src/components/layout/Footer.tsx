import { contactChannels } from "../../config/contact";
import { navItems, profile } from "../../config/profile";
import Icon from "../ui/Icon";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-white/10 bg-void/60">
      <div className="container-page py-12">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <p className="font-display text-lg font-bold tracking-[0.3em] text-ink">
              PRAJWAL <span className="text-gradient-neon">KM</span>
            </p>
            <p className="mt-3 max-w-xs text-sm">{profile.tagline}</p>
            <p className="mt-3 font-mono text-xs text-mist-dim">{profile.location}</p>
          </div>

          <nav aria-label="Footer">
            <p className="eyebrow">Navigate</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
              <li>
                <a href="#home" className="inline-block py-1.5 hover:text-ink">
                  Home
                </a>
              </li>
              {navItems.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className="inline-block py-1.5 hover:text-ink">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="eyebrow">Connect</p>
            <ul className="mt-4 flex flex-wrap gap-3">
              {contactChannels.map((channel) => (
                <li key={channel.id}>
                  <a
                    href={channel.href}
                    {...(channel.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    aria-label={`${channel.label}: ${channel.value}${channel.external ? " (opens in a new tab)" : ""}`}
                    title={`${channel.label}: ${channel.value}`}
                    className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-mist transition-colors duration-200 hover:border-neon-purple/60 hover:text-ink"
                  >
                    <Icon name={channel.icon} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row">
          <p className="font-mono text-xs text-mist-dim">© {year} PRAJWAL KM. All rights reserved.</p>
          <a href="#home" className="btn-ghost !min-h-[40px] !px-4 !py-2 text-xs">
            <Icon name="arrow-up" className="h-4 w-4" />
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
