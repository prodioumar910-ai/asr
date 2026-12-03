import { ASR_CONTACT_CONFIG } from '../config/asrConfig';

const FOOTER_NAV = [
  { label: 'ACCUEIL', href: '#accueil' },
  { label: 'À PROPOS', href: '#apropos' },
  { label: 'NOS VÉHICULES', href: '#vehicules' },
  { label: 'COMMANDER', href: '#commander' },
  { label: 'LOCALISATION', href: '#localisation' },
];

export function Footer() {
  const scrollToSection = (href: string) => {
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-white/85 backdrop-blur-sm border-t-2 border-[#65B9F2] text-[#18212B]">
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <a
              href="#accueil"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('#accueil');
              }}
              className="font-display text-xl tracking-[0.26em] text-[#18212B]"
            >
              {ASR_CONTACT_CONFIG.brandName}
            </a>
            <p className="mt-4 font-sans-body text-sm leading-[1.7] text-[#18212B]/75 max-w-sm">
              Mercedes-Benz, Toyota et 4x4 adaptés au marché africain.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3">
            <h3 className="font-heading text-xs font-semibold tracking-[0.18em] text-[#1675C5] mb-5">
              NAVIGATION
            </h3>
            <ul className="space-y-3">
              {FOOTER_NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.href);
                    }}
                    className="font-heading text-xs font-medium tracking-[0.12em] text-[#18212B]/80 hover:text-[#1675C5] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Editable Contact Placeholders */}
          <div className="md:col-span-3">
            <h3 className="font-heading text-xs font-semibold tracking-[0.18em] text-[#1675C5] mb-5">
              COORDONNÉES
            </h3>
            <ul className="space-y-3 font-sans-body text-sm text-[#18212B]/80">
              <li>{ASR_CONTACT_CONFIG.phoneDisplay}</li>
              <li>{ASR_CONTACT_CONFIG.emailDisplay}</li>
              <li>{ASR_CONTACT_CONFIG.addressDisplay}</li>
            </ul>
          </div>

          {/* Social Media Placeholders */}
          <div className="md:col-span-2">
            <h3 className="font-heading text-xs font-semibold tracking-[0.18em] text-[#1675C5] mb-5">
              RÉSEAUX
            </h3>
            <ul className="space-y-3 font-sans-body text-sm">
              {ASR_CONTACT_CONFIG.socialLinks.map((social) => (
                <li key={social.id}>
                  {social.url ? (
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#18212B]/80 hover:text-[#1675C5] transition-colors"
                    >
                      {social.label}
                    </a>
                  ) : (
                    <span className="text-[#18212B]/60 text-xs block">
                      {social.label} · {social.placeholder}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#E8EDF1] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="font-sans-body text-xs text-[#18212B]/65">
            © {new Date().getFullYear()} ASR. Tous droits réservés.
          </p>
          <p className="font-heading text-[11px] tracking-[0.16em] text-[#12518A]">
            ASR AUTOMOBILES
          </p>
        </div>
      </div>
    </footer>
  );
}
